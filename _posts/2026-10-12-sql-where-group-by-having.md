---
layout: post
title: "WHERE와 HAVING은 둘 다 거르는데 왜 나뉘어 있을까? — SQL 조회의 순서"
description: "WHERE는 묶기 전, HAVING은 묶은 뒤에 거른다. 따로 보이던 오류 두 개를 SQL 처리 순서 하나로 설명했다."
date: 2026-10-12 20:00:00 +0900
categories: database
learningOrder: 30
tags:
  - mysql
  - sql
  - group-by
  - having
---

10월 12일은 MySQL 첫 수업이었다. 메뉴 테이블을 조회하면서 가장 헷갈린 것은 `WHERE`와 `HAVING`이었다. 둘 다 "거르는" 문법인데 왜 두 개일까?

## Q1. 비어 있는 값은 왜 `=`로 못 찾을까?

상위 카테고리가 없는 행을 찾으려고 `= null`을 쓰면 오류도 없이 빈 결과가 나온다.

![ref_category_code = null 로 조회하자 Empty set이 나온 MySQL 결과]({{ site.baseurl }}/assets/images/lecture/mysql/run-null.png)

`NULL`은 "값이 비어 있다"가 아니라 **"값을 모른다"**에 가깝다. 모르는 것끼리는 같은지 비교할 수 없으므로 전용 문법을 쓴다.

| 작성 | 결과 |
|---|---|
| `where ref_category_code = null` | 0행 |
| `where ref_category_code is null` | 식사, 음료, 디저트 3행 |

## Q2. 메뉴 이름과 개수를 함께 보고 싶은데 왜 오류가 날까?

![category_code, menu_name, count(*)를 함께 조회하자 1140 오류가 난 결과]({{ site.baseurl }}/assets/images/lecture/mysql/run-group-error.png)

`count(*)`는 여러 행을 **한 줄로** 줄이고, `menu_name`은 **행마다** 값이 다르다. 한 줄에 어떤 이름을 넣어야 할지 정할 수 없어서 거부한 것이다. 무엇을 기준으로 묶을지 `GROUP BY`로 알려 줘야 한다.

## Q3. 그럼 WHERE와 HAVING은 무엇이 다를까?

필기에는 "필터링 전후가 차이점"이라고 적었다. 기준은 **묶기 전이냐, 묶은 후냐**다.

![메뉴를 WHERE로 거른 뒤 카테고리로 묶고, HAVING으로 묶음을 다시 거르는 흐름]({{ site.baseurl }}/assets/images/lecture/mysql/fig-where-having.png)

![10000원 이상 메뉴가 3개 이상인 카테고리로 4번과 6번이 조회된 결과]({{ site.baseurl }}/assets/images/lecture/mysql/run-having.png)

`HAVING count(*) >= 3`을 `WHERE`로 옮기면 `Invalid use of group function` 오류가 난다. `WHERE`가 일하는 시점에는 아직 묶음이 없기 때문이다.

## Q4. 왜 그 시점에는 묶음이 없을까?

작성 순서와 처리 순서가 다르기 때문이다. `SELECT`를 맨 앞에 쓰지만 논리적으로는 뒤쪽에서 처리된다.

![FROM, WHERE, GROUP BY, HAVING, SELECT, ORDER BY와 LIMIT 순으로 처리되는 순서]({{ site.baseurl }}/assets/images/lecture/mysql/fig-select-order.png)

이 그림을 기준으로 보니 앞의 두 오류가 따로 외울 내용이 아니라 **같은 순서에서 나온 결과**로 보였다.

## Q5. 페이지를 나눌 때는?

정렬한 뒤 잘라 낸다. `LIMIT 앞에서 건너뛸 수, 가져올 수`다.

```sql
select menu_name, menu_price
from tbl_menu
order by menu_price desc
limit 3, 3;   -- 앞의 3개를 건너뛰고 다음 3개
```

`ORDER BY` 없이 자르면 어떤 행이 먼저 올지 보장되지 않는다. 자르기 전에 줄부터 세워야 한다.

## 정리

| 질문 | 답 |
|---|---|
| 행을 거른다 | `WHERE` |
| 묶음을 거른다 | `HAVING` |
| 비어 있는 값을 찾는다 | `IS NULL` |
| 일부만 가져온다 | `ORDER BY` + `LIMIT` |

지금까지는 테이블 하나만 봤다. 둘 이상을 이어 보는 방법은 [JOIN과 외래키 글]({{ site.baseurl }}{% post_url 2026-10-13-sql-join-foreign-key %})에 이어서 적었다.
