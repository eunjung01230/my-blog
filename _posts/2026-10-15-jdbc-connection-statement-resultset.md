---
layout: post
title: "Java는 어떻게 MySQL과 대화할까? — JDBC 연결부터 DTO까지"
description: "드라이버 연결부터 조회 결과를 DTO에 담기까지 따라갔다. 파일로 옮긴 DB 비밀번호가 콘솔에 다시 찍히는 문제도 발견했다."
date: 2026-10-15 20:00:00 +0900
categories: backend
learningOrder: 110
tags:
  - java
  - jdbc
  - mysql
  - dto
---

지금까지 SQL은 MySQL 창에서, Java는 IntelliJ에서 따로 실행했다. 10월 15일에 둘을 처음 연결했다. 필기 첫 줄은 "자바랑 데이터 연결?"이었다.

## Q1. 둘 사이에는 무엇이 있을까?

![Java 코드가 JDBC API로 드라이버를 거쳐 MySQL과 통신하는 구조]({{ site.baseurl }}/assets/images/lecture/jdbc/fig-jdbc.png)

JDBC는 Java가 정해 둔 약속(인터페이스)이고, 드라이버는 MySQL 쪽이 그 약속을 구현한 것이다. 그래서 `new Connection()`을 할 수 없고 `DriverManager`에서 받아 온다.

준비는 `build.gradle`에 드라이버를 추가하는 것부터다. 적기만 하고 **Gradle 동기화를 누르지 않으면** 드라이버가 내려오지 않는다. 필기에 "코끼리 눌러서 무조건 동기화 필수"라고 적어 둔 부분이다.

## Q2. 접속 정보를 코드에 적어도 될까?

첫 예제에는 아이디와 비밀번호가 클래스에 그대로 있었다. 다음 예제에서 `.properties` 파일로 옮겼다.

```java
Properties prop = new Properties();
prop.load(new FileReader("src/main/java/com/wanted/a_connection/jdbc-config.properties"));

String url = prop.getProperty("url");   // 키도 값도 String
```

그런데 글을 쓰며 다시 실행하니 콘솔에 이 줄이 있었다.

![연결 정보를 출력해 비밀번호 항목까지 콘솔에 나온 실행 결과. 값은 가렸다]({{ site.baseurl }}/assets/images/lecture/jdbc/run-props.png)

확인용 `System.out.println("prop = " + prop)` 때문에 파일로 숨긴 비밀번호가 **로그로 다시 나왔다.** 숨기는 일은 파일을 나누는 데서 끝나지 않는다. 출력하지 않는 것과 Git에 올리지 않는 것까지가 한 묶음이다.

## Q3. 조회 한 번에 무엇이 필요할까?

![Connection, Statement, ResultSet, DTO, close로 이어지는 조회 순서]({{ site.baseurl }}/assets/images/lecture/jdbc/fig-flow.png)

```java
stmt = con.createStatement();
rset = stmt.executeQuery("SELECT * FROM TBL_MENU");

while (rset.next()) {
    System.out.println(rset.getString("MENU_NAME"));
}
```

`rset.next()`는 다음 줄이 있으면 그 줄로 이동하고 `true`를 돌려준다. 여러 줄이면 `while`, 한 줄이면 `if`를 썼다.

## Q4. SQL이 틀리면 Java가 알려 줄까?

메뉴 이름을 입력받는 실습에서 실제로 틀렸다. 컬럼을 골라 적으면서 앞의 `*`이 그대로 남았다.

```java
"SELECT * MENU_CODE, MENU_PRICE, ORDERABLE_STATUS FROM TBL_MENU WHERE ..."
```

![SELECT 뒤에 남은 별표 때문에 SQLSyntaxErrorException이 난 실행 결과]({{ site.baseurl }}/assets/images/lecture/jdbc/run-star.png)

컴파일은 통과한다. Java에게 SQL은 **그냥 문자열**이라서, 실행해야 MySQL이 틀렸다고 알려 준다. 메시지의 `near` 바로 앞이 의심할 자리다.

## Q5. 출력하면 끝일까?

출력만 하면 그 값으로 다른 일을 할 수 없다. 그래서 한 행을 `MenuDTO` 객체 하나에 옮겨 담았다.

| DB | Java |
|---|---|
| 테이블의 한 행 | `MenuDTO` 객체 하나 |
| 여러 행 | `List<MenuDTO>` |
| `ORDERABLE_STATUS` | `getString(...).charAt(0)`으로 `char` |

목록을 담을 때는 `new MenuDTO()`를 **반복문 안에서** 만들어야 한다. 밖에서 한 번만 만들면 리스트의 모든 칸이 같은 객체를 가리켜 마지막 메뉴만 반복된다.

## 정리

연결하고, 묻고, 받고, 옮겨 담고, 닫는다. 이 다섯 단계가 조회의 기본이다. 하지만 이름을 `'" + menuName + "'`로 이어 붙이는 부분이 계속 불편했다. 불편한 데서 그치지 않고 위험하기까지 하다는 것은 [PreparedStatement 글]({{ site.baseurl }}{% post_url 2026-10-19-jdbc-preparedstatement-service-transaction %})에서 확인했다.
