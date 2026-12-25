---
layout: post
title: "입력값 하나로 조건이 무너진다면? — PreparedStatement와 계층 나누기"
description: "같은 입력을 두 방식에 넣어 SQL Injection을 확인하고, 커밋과 롤백을 DAO가 아닌 Service에 두는 이유를 정리했다."
date: 2026-10-19 20:00:00 +0900
categories: backend
learningOrder: 120
tags:
  - jdbc
  - preparedstatement
  - sql-injection
  - transaction
---

[지난 JDBC 글]({{ site.baseurl }}{% post_url 2026-10-15-jdbc-connection-statement-resultset %})에서는 SQL에 입력값을 따옴표로 이어 붙였다. 10월 19일 수업에서 이 부분을 `?`로 바꿨다. 필기에 "statement와 preparedstatement가 다른 이유"라고 질문을 남겨 두었는데, 답을 직접 확인해 보고 싶었다.

## Q1. 이름 대신 SQL 조각을 입력하면?

글을 쓰며 두 실습에 같은 값을 넣어 봤다.

![같은 입력이 Statement에서는 항상 참인 조건이 되고 PreparedStatement에서는 단순한 이름으로 처리되는 비교]({{ site.baseurl }}/assets/images/lecture/jdbc/fig-injection.png)

![Statement는 열무김치라떼를 조회했고 PreparedStatement는 null을 돌려준 실행 결과]({{ site.baseurl }}/assets/images/lecture/jdbc/run-injection.png)

없는 이름을 넣었는데 메뉴가 나왔다. 입력이 **값이 아니라 SQL의 일부**가 된 것이다. 로그인 조건이었다면 비밀번호 확인이 무너졌을 것이다. 이것이 SQL Injection이다.

```java
pstmt = con.prepareStatement("SELECT * FROM TBL_MENU WHERE MENU_NAME = ?");
pstmt.setString(1, menuName);   // 첫 번째 ?에 값으로 넣는다. 번호는 1부터
```

## Q2. 빨라서 쓰는 것 아니었나?

수업에서는 컴파일해 둔 SQL을 재사용해서 빠르다고 배웠다. 그런데 실행 중 오류 메시지에 `ClientPreparedStatement`라는 이름이 보였다. MySQL 드라이버는 기본 설정에서 서버가 아니라 **드라이버 안에서** `?`를 채운다. 그래서 서버의 재사용 효과는 설정에 따라 달라진다.

| 이유 | 설정과 상관없이 얻는가? |
|---|---|
| 입력을 값으로만 다룬다 | 얻는다 |
| 따옴표를 이어 붙이지 않는다 | 얻는다 |
| 서버가 SQL을 다시 해석하지 않는다 | 설정과 상황에 따라 다르다 |

나에게 첫 번째 이유는 이제 속도가 아니라 안전이다.

## Q3. 조회와 수정은 무엇이 다를까?

| | 조회 | 등록·수정·삭제 |
|---|---|---|
| 메서드 | `executeQuery()` | `executeUpdate()` |
| 돌려주는 것 | `ResultSet` | 바뀐 행의 수 `int` |

없는 메뉴의 가격을 바꾸면 예외가 아니라 `0`이 온다. SQL 수업에서 본 `0 rows affected`와 같다.

## Q4. 파일 하나에 다 쓰면 안 될까?

기능이 늘자 입력, SQL, 연결이 한곳에 섞였다. 그래서 역할을 나눴다.

![View, Controller, Service, DAO로 역할을 나누고 Service가 Connection을 넘겨주는 구조]({{ site.baseurl }}/assets/images/lecture/jdbc/fig-layers.png)

커밋과 롤백은 DAO가 아니라 **Service**에 있다. DAO는 SQL 하나만 알지만, Service는 "어디까지가 한 작업인가"를 알기 때문이다.

![자동 커밋을 끄고 바뀐 행 수에 따라 commit 또는 rollback을 하는 Service 코드]({{ site.baseurl }}/assets/images/lecture/jdbc/code-service.png)

`try (Connection con = ...)`은 블록이 끝나면 `close()`를 대신 호출해 준다.

## Q5. 삭제했는데 왜 "찾을 수 없습니다"라고 할까?

글을 쓰며 메뉴 삭제 기능을 다시 실행해 보니 이상했다.

![1번 메뉴를 지웠는데 찾을 수 없다고 나오고, 목록에서는 1번이 사라진 실행 결과]({{ site.baseurl }}/assets/images/lecture/jdbc/run-delete-bug.png)

목록에는 1번이 없다. **삭제는 됐는데 메시지만 틀렸다.** DAO, Service, Controller가 돌려준 값은 맞았고, 원인은 마지막 출력 부분에 있었다.

![매개변수 deleteResult를 쓰지 않고 새로 만든 result = 0으로 판단하는 코드]({{ site.baseurl }}/assets/images/lecture/jdbc/code-delete-bug.png)

넘겨받은 `deleteResult` 대신 새로 만든 `result = 0`을 검사했으니 언제나 실패로 보인다. `if (deleteResult > 0)`이어야 한다. 실습 코드에는 이 오류가 그대로 남아 있었다. 사용자라면 메시지를 믿고 한 번 더 지우려 했을 것이다.

## 정리

- `?`는 편해서가 아니라 입력을 **값으로 묶어 두기 위해** 쓴다.
- 바뀐 행이 0이면 예외가 없어도 실패다.
- 트랜잭션은 작업의 범위를 아는 Service가 맡는다.
- 데이터가 맞는지와 화면이 맞게 말하는지는 따로 확인해야 한다.

지금까지는 콘솔에 숫자를 입력했다. 브라우저 요청을 Java로 받는 방법은 [Servlet 글]({{ site.baseurl }}{% post_url 2026-10-21-servlet-lifecycle-get-post %})에 이어서 적었다.
