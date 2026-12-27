---
layout: post
title: "JOIN이 있는데 왜 UNION을 쓸까? — 결과를 아래로 붙이기"
description: "JOIN은 옆으로, UNION은 아래로 붙인다. 중복 제거의 비용과, 오류 없이 이름과 이메일이 뒤바뀐 결과를 확인했다."
date: 2026-10-13 21:00:00 +0900
categories: database
learningOrder: 47
tags:
  - mysql
  - sql
  - union
  - join
---

활동 중인 회원과 정지된 회원에게 이메일을 보내고, 탈퇴한 회원은 빼려고 한다. 실습에서는 조회 두 개를 `UNION`으로 합쳤다. 실습 파일에는 이런 메모를 남겼다.

> 실무에서는 상황에 따라 사용하지만 JOIN보다 사용 빈도는 낮은 편 왜?

이 "왜?"에 답해 본다. 결과는 작은 예시 테이블을 만들어 MySQL 8.0.46에서 글을 쓰며 실행한 것이다.

## Q1. JOIN과 무엇이 다를까?

| | JOIN | UNION |
|---|---|---|
| 붙이는 방향 | 옆으로 (컬럼이 늘어난다) | 아래로 (행이 늘어난다) |
| 필요한 것 | 두 테이블을 잇는 조건 | 같은 모양의 결과 |
| 예 | 주문 옆에 회원 이름 | 회원 목록 아래에 다른 회원 목록 |

```sql
select name, email, status from users where status = 'active'
union
select name, email, status from users where status = 'suspended';
```

첫 번째 `select` 뒤에는 `;`을 쓰지 않는다. 거기서 문장이 끝나 버린다.

## Q2. 그런데 이 문제에 UNION이 필요했을까?

같은 테이블에서 조건만 다르다면 한 번에 물을 수 있다.

```sql
select name, email, status from users
where status in ('active', 'suspended');
```

결과가 같았다. 이 실습은 `UNION`을 익히기 위한 문제였다. `UNION`이 정말 필요한 때는 **서로 다른 테이블의 결과를 한 목록으로 보여 줄 때**다. 이를테면 댓글 알림과 좋아요 알림을 시간순으로 섞는 화면이다. 사용 빈도가 낮은 이유도 여기에 있다. 한 테이블 안에서는 대부분 조건으로 해결된다.

## Q3. 같은 사람이 양쪽에 있으면?

활동 중인 회원(2명)과 번호가 3 이하인 회원(3명)을 합쳤다. 두 명이 겹친다.

| | 나온 행 |
|---|---|
| `UNION` | 3행 (홍길동, 유관순, 장보고) |
| `UNION ALL` | 5행 (홍길동과 유관순이 두 번) |

`UNION`은 겹치는 행을 찾아 지워야 한다. `EXPLAIN`을 보면 `UNION`에만 `UNION RESULT` 단계와 `Using temporary`가 있었다. 결과를 임시로 모아 두고 비교한다는 뜻이다.

겹칠 수 없는 결과라면 `UNION ALL`로 이 일을 덜 수 있다. 중복이 있을 수 있는데 `ALL`을 쓰면 같은 사람에게 메일이 두 번 간다. **속도보다 중복이 가능한지를 먼저 확인한다.**

## Q4. 컬럼이 안 맞으면 항상 오류가 날까?

개수가 다르면 바로 알려 준다.

```text
ERROR 1222: The used SELECT statements have a different number of columns
```

순서를 바꾸면 달랐다. 두 번째 조회에서 이름과 이메일의 자리를 바꿔 봤다.

| name | email |
|---|---|
| 홍길동 | hong@a.com |
| yu@a.com | 유관순 |

오류가 없다. MySQL은 컬럼 이름이 아니라 **몇 번째인지**만 본다. 숫자인 회원 번호와 문자인 이름을 합쳐도 그대로 나왔다. 필기에는 "순서와 타입이 다 똑같아야 오류가 안 난다"고 적었는데, 실제로는 틀려도 조용히 지나갈 수 있었다. 오류가 나는 것보다 이쪽이 더 위험하다.

## 정리

| 상황 | 고를 것 |
|---|---|
| 같은 테이블, 조건만 다름 | `IN`이나 `OR` |
| 다른 테이블을 한 목록으로 | `UNION` 계열 |
| 겹칠 수 없음 | `UNION ALL` |
| 겹칠 수 있고 하나만 필요 | `UNION` |

옆으로 붙이는 방법은 [JOIN과 외래키 글]({{ site.baseurl }}{% post_url 2026-10-13-sql-join-foreign-key %})에 있다.
