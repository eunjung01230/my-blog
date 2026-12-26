---
layout: post
title: "네이버페이 × NAVER D2 - 같은 결제 안에서 잔액과 가격을 같은 시점으로 봐야 할까?"
date: 2026-12-26 10:44:00 +0900
categories: case-studies
kind: 설계 및 의사결정
learningOrder: 40
tags: [naverpay, transaction, isolation-level, mysql]
---

## 서비스와 문제

네이버페이의 결제 시스템 전환 사례에서 트랜잭션 도중 다른 요청이 잔액을 바꿨다. 앞서 조회한 값과 실제로 차감할 때 필요한 값이 다를 수 있다.

## 내가 정할 것

고객에게 이미 보여 준 가격과 현재 사용 가능한 잔액 중 어떤 값을 언제 다시 확인해야 하는지 각각 정한다.

<details markdown="1">
<summary>기업의 선택과 이어지는 질문 보기</summary>

**원문에서 확인할 내용**　네이버페이는 Oracle에서 MySQL로 옮긴 뒤 읽기 시점과 잠금 위치를 분석하고 격리 수준에 따른 차이를 검토했다. D2 글은 별도의 DB 원리 자료로, UNDO·REDO 로그와 복구를 설명한다.

**다시 생각할 점**　다른 거래의 커밋을 언제 볼 수 있는가와 장애 후 어떤 값을 복구할 것인가는 별도 질문이다. 한 설정을 바꾸면 두 문제가 모두 풀릴까?

**선택 활동**　두 세션의 첫 조회, 상대 변경과 커밋, 재조회 순서를 그린다. 별도 칸에는 둘째 거래가 롤백된 경우를 적는다.

</details>

**원문**　[네이버페이 · 실무에서 만나는 DB isolation level](https://medium.com/naverfinancial/%EC%8B%A4%EB%AC%B4%EC%97%90%EC%84%9C-%EB%A7%8C%EB%82%98%EB%8A%94-db-isolation-level-e94a904bbf9d) · [NAVER D2 · DBMS는 어떻게 트랜잭션을 관리할까?](https://d2.naver.com/helloworld/407507)
