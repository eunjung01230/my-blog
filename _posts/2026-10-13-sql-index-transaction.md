---
layout: post
title: "인덱스는 많을수록 좋을까? — 실행 계획과 트랜잭션"
description: "1,001행 테이블의 EXPLAIN으로 인덱스 효과와 한계를 확인하고, 없는 계좌로 이체한 뒤 롤백으로 되돌려 봤다."
date: 2026-10-13 21:00:00 +0900
categories: database
learningOrder: 50
tags:
  - mysql
  - index
  - explain
  - transaction
---

10월 13일 수업의 뒷부분은 View, Index, Transaction이었다. 결과가 맞는 SQL 다음 단계, 즉 **빠르고 안전한 SQL**에 대한 이야기였다.

## Q1. 회원 중 "홍길동"을 어떻게 찾을까?

인덱스가 없으면 DB는 모든 행을 확인한다. 책의 찾아보기 없이 한 장씩 넘기는 것과 같다.

![인덱스가 없으면 1001행을 보고, 있으면 정렬된 인덱스에서 1행만 찾는 비교]({{ site.baseurl }}/assets/images/lecture/mysql/fig-index.png)

말로만 들으면 와닿지 않아서 글을 쓰며 1,001행짜리 테이블로 `EXPLAIN`을 비교했다.

![EXPLAIN 결과의 예상 행 수가 인덱스를 만든 뒤 1001에서 1로 줄어든 화면]({{ site.baseurl }}/assets/images/lecture/mysql/run-explain.png)

`rows`는 "이만큼 읽어야 할 것 같다"는 **예상값**이다. 1001이 1로 줄었다.

## Q2. 그럼 모든 컬럼에 만들면 되지 않을까?

인덱스도 저장되고 관리되는 데이터다.

| 작업 | 인덱스가 하는 일 |
|---|---|
| `SELECT` | 찾는 범위를 줄인다 |
| `INSERT` | 정렬된 자리를 찾아 항목을 하나 더 넣는다 |
| `UPDATE` | 그 컬럼이 바뀌면 기존 항목을 지우고 새로 넣는다 |
| `DELETE` | 항목도 함께 정리한다 |

그래서 **자주 조회하고 잘 바뀌지 않는 컬럼**이 좋은 후보다. `PRIMARY KEY`와 `UNIQUE`에는 이미 자동으로 만들어진다.

만들어도 못 쓰는 경우도 있었다. `name like '%길동'`으로 찾으면 앞 글자를 모르니 정렬된 순서를 이용할 수 없다. 실행 계획에도 다시 1001행이 나왔다.

## Q3. View를 만들면 조회가 빨라질까?

처음에는 View도 조회를 빠르게 하는 기능이라고 필기했다. 다시 정리해 보니 아니었다. 일반 View는 결과가 아니라 **SELECT 문에 이름을 붙여 둔 것**이다.

| | View | Index |
|---|---|---|
| 목적 | 긴 SQL을 짧게, 필요한 컬럼만 공개 | 찾는 속도 |
| 저장하는 것 | SELECT 문 | 정렬된 컬럼 값과 위치 |

## Q4. 이체 중에 받는 계좌가 없다면?

홍길동이 3,000원을 보내는데 받는 계좌 번호를 잘못 적었다고 하자. 실습에서는 없는 99번 계좌로 보내 봤다.

![보내는 쪽만 3000원이 빠지고 받는 계좌가 없을 때 커밋하면 돈이 사라지고 롤백하면 복구되는 그림]({{ site.baseurl }}/assets/images/lecture/mysql/fig-transfer.png)

![99번 계좌 UPDATE가 0 rows affected로 끝난 뒤 rollback하자 10000원으로 돌아온 결과]({{ site.baseurl }}/assets/images/lecture/mysql/run-rollback.png)

여기서 중요한 것은 두 번째 `UPDATE`가 **오류가 아니라는 점**이다. `0 rows affected`로 조용히 끝난다. 그대로 `COMMIT`하면 돈이 사라지므로, 바뀐 행 수를 확인하고 되돌릴지 결정하는 일은 개발자의 몫이다.

## 정리

| 도구 | 답하는 질문 |
|---|---|
| `EXPLAIN` | 정말 덜 읽고 있는가? |
| Index | 조회를 빠르게 하는 대신 무엇을 느리게 하는가? |
| Transaction | 둘 다 성공하거나 둘 다 없던 일이 되는가? |

"0행이면 rollback"은 며칠 뒤 Java 코드로 직접 쓰게 된다. [PreparedStatement 글]({{ site.baseurl }}{% post_url 2026-10-19-jdbc-preparedstatement-service-transaction %})로 이어진다.
