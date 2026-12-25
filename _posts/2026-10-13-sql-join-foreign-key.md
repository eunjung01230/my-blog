---
layout: post
title: "짝이 없는 데이터는 어디로 갈까? — JOIN과 외래키"
description: "짝이 없는 회원까지 보려면 LEFT JOIN을 쓴다. 없는 회원의 강의 등록처럼 잘못된 데이터를 외래키가 막는 것도 확인했다."
date: 2026-10-13 19:00:00 +0900
categories: database
learningOrder: 40
tags:
  - mysql
  - sql
  - join
  - foreign-key
---

10월 13일에는 나뉘어 있는 테이블을 이어 봤다. 회원은 4명인데 소셜 로그인을 연결한 사람은 2명이다. 두 테이블을 이으면 나머지 2명은 어떻게 될까?

> 이 글의 결과는 수업에서 쓴 LMS 구조를 작게 줄인 예시 테이블로 글을 쓰며 다시 실행한 것이다.

## Q1. 짝이 없는 행은 사라질까?

어떤 JOIN을 쓰느냐에 달려 있다.

![INNER JOIN은 짝이 있는 2명만, LEFT JOIN은 짝이 없는 회원까지 4명을 보여 주는 비교]({{ site.baseurl }}/assets/images/lecture/mysql/fig-join.png)

```sql
select u.name, p.provider
from users u
left join user_auth_providers p on u.user_id = p.user_id;
```

| 종류 | 남는 행 | 쓰는 상황 |
|---|---|---|
| `INNER JOIN` | 양쪽에 다 있는 행 | 강의와 강사 이름 |
| `LEFT JOIN` | 왼쪽은 전부 | 회원 전체와 연결 여부 |
| `RIGHT JOIN` | 오른쪽은 전부 | `LEFT`에서 순서만 바꾼 것 |

## Q2. 반대로, 연결하지 않은 사람만 찾으려면?

`LEFT JOIN`에서 짝이 없던 자리는 `NULL`이다. 그 빈자리를 조건으로 쓰면 된다.

```sql
select u.name
from users u
left join user_auth_providers p on u.user_id = p.user_id
where p.user_id is null;   -- 김짱구, 이훈이
```

어제 배운 `IS NULL`이 "없는 것을 찾는" 도구가 됐다.

## Q3. 없는 회원의 강의를 등록하면?

여기서부터는 조회가 아니라 **데이터를 지키는** 이야기다. `courses.author_id`에는 `users`를 가리키는 외래키가 걸려 있다.

![없는 부모를 가리키는 INSERT와 자식이 있는 부모의 DELETE를 외래키가 막는 그림]({{ site.baseurl }}/assets/images/lecture/mysql/fig-fk.png)

![999번 회원의 강의 등록은 1452, 강의가 있는 회원 삭제는 1451 오류로 거부된 결과]({{ site.baseurl }}/assets/images/lecture/mysql/run-fk.png)

막지 않으면 강사가 없는 강의, 즉 고아 데이터가 생긴다. 필기에는 이렇게 외웠다. **"생성은 부모 먼저, 삭제는 자식 먼저."**

## Q4. 다른 제약조건은 무엇을 막을까?

| 제약조건 | 넣어 본 값 | 결과 |
|---|---|---|
| `UNIQUE` | 이미 있는 이메일 | `Duplicate entry` |
| `NOT NULL` | 이름을 빼고 등록 | `Field 'name' doesn't have a default value` |
| (타입) | 이름에 숫자 `123` | **통과.** 문자열 `'123'`으로 저장 |

마지막 줄이 의외였다. `varchar`에 숫자를 넣으면 막지 않고 문자열로 바꿔 넣는다. 이름에 숫자가 들어가면 안 된다는 규칙은 타입만으로 지켜지지 않으므로, 백엔드에서도 검증해야 한다.

## Q5. 지우는 명령은 무엇을 조심해야 할까?

| 명령 | 지워지는 것 | 주의 |
|---|---|---|
| `DELETE ... WHERE` | 조건에 맞는 행 | `WHERE`를 빼면 전체 행 |
| `TRUNCATE` | 모든 행 | MySQL에서는 rollback으로 되돌릴 수 없다 |
| `DROP` | 테이블 자체 | 구조까지 사라진다 |

`UPDATE`도 `WHERE`가 없으면 전체가 바뀐다. 바꾸기 전에 같은 조건으로 `SELECT`부터 해 보는 것이 안전하다.

## 정리

- JOIN을 고르는 기준은 "짝이 없는 행도 필요한가"다.
- 외래키는 불편한 제약이 아니라 잘못된 데이터를 입구에서 막는 장치다.
- DB가 막는 것과 백엔드가 막아야 하는 것은 다르다.

여러 줄을 함께 바꾸다가 중간에 잘못되면 어떻게 할까? [인덱스와 트랜잭션 글]({{ site.baseurl }}{% post_url 2026-10-13-sql-index-transaction %})로 이어진다.
