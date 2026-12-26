---
layout: post
title: "나라면 어떻게 설계했을까?"
description: "기업 기술 블로그로 읽는 서비스와 기술 선택"
date: 2026-12-26 10:40:00 +0900
categories: case-studies
kind: 설계 및 의사결정
learningOrder: 5
mermaid: true
tags: [case-study, system-design, tech-blog]
---

직접 서비스를 운영해 본 경험은 필요 없다. 한 편에서 결정 하나를 다룬다. 독자가 마지막에 알게 될 것은 내가 어떤 조건에서 그 결정을 지지하고, 어떤 조건에서 다른 선택을 하는가이다.

## 읽는 순서

1. 제목과 문제 상황까지만 읽는다. **사용자가 끝내려던 일**과 **서비스가 지켜야 할 약속**을 한 문장씩 적는다.
2. 기술 이름을 지우고 요구를 다시 쓴다. 예를 들어 “Redis로 잠근다”에 앞서 “마지막 한 자리를 두 사람에게 확정해 주면 안 된다”를 적는다. 원문에 없는 수치나 정책에는 가정이라고 표시한다.
3. 내 초안을 먼저 남긴다. “나는 ___을 먼저 지킨다. 그래서 A를 택하고 B를 보류한다. 대신 ___이 불편해진다.” 원문을 이미 봤다면 지금 생각한 대안으로 기록한다.
4. 이어지는 본문과 원문에서 기업의 선택과 검증 결과를 확인한다. 내가 놓친 조건 하나를 찾고, 읽기 전 판단을 유지하거나 바꾼 근거를 쓴다.
5. 미해결 질문 하나를 남긴다. 실제로 실행한 시험, 원문에 나온 결과, 앞으로 확인할 예상 결과를 구분한다.

```mermaid
flowchart TD
    A["1. 문제 상황까지<br/>읽기"] --> B["2. 요구를<br/>다시 쓰기"]
    B --> C["3. 내 초안<br/>남기기"]
    C --> D["4. 기업의 선택과<br/>비교하기"]
    D --> E["5. 질문 하나<br/>남기기"]
```

코드 실습과 프로젝트 경험은 선택 사항이다. 원문에 나온 조건 하나를 바꿔 가며 자기 생각을 설명하는 것만으로도 한 편을 쓸 수 있다.

각 글의 문제 상황은 원문이 다루는 시점과 범위에 한정한다. 본문에 **추론**, **가정**, **예시**, **제안**으로 표시한 내용과 **남은 질문**은 이 노트에서 덧붙인 것이다. 기업의 내부 요구사항이나 작성자의 확정된 의견으로 인용하지 않는다. 글마다 구성이 다르며, 어떤 성격의 글인지는 제목 위 카테고리 이름 옆에 표시한다. 소제목이 질문이면 먼저 답해 본 뒤 아래 내용을 읽는다.

## 처음 세 편을 고르는 법

| 관심사 | 읽는 순서 | 마지막에 남길 것 |
|---|---|---|
| 주문과 재고의 실패 다루기 | [01]({{ site.baseurl }}{% post_url 2026-12-26-kakaopay-payment-timeout %}) → [02]({{ site.baseurl }}{% post_url 2026-12-26-oliveyoung-order-deadlock %}) → [03]({{ site.baseurl }}{% post_url 2026-12-26-woowahan-stock-transfer-lock %}) | 재시도 조건, 함께 저장할 데이터, 취소 허용 시점 |
| 금융 IT 업무 이해 | [01]({{ site.baseurl }}{% post_url 2026-12-26-kakaopay-payment-timeout %}) → [05]({{ site.baseurl }}{% post_url 2026-12-26-tosspayments-payment-ledger %}) → [06]({{ site.baseurl }}{% post_url 2026-12-26-tosspayments-settlement-retry %}) | 결제 상태와 승인·취소 이력, 정산 재처리 기준 |
| 데이터 품질과 추천 | [12]({{ site.baseurl }}{% post_url 2026-12-26-banksalad-test-data-llm %}) → [13]({{ site.baseurl }}{% post_url 2026-12-26-daangn-feature-store %}) → [14]({{ site.baseurl }}{% post_url 2026-12-26-netflix-long-term-satisfaction %}) | 가상 거래 검증 규칙, 추천 입력값, 시청 만족 지표 |
| DB와 운영 심화 | [04]({{ site.baseurl }}{% post_url 2026-12-26-naverpay-isolation-level %}) → [09]({{ site.baseurl }}{% post_url 2026-12-26-kakao-log-alert %}) → [10]({{ site.baseurl }}{% post_url 2026-12-26-line-cache-stampede %}) → [11]({{ site.baseurl }}{% post_url 2026-12-26-meta-cache-consistency %}) | 조회 시점, 알림 조건, 부하와 오래된 값의 구분 |

국내 사례 탐색에는 [Velopers 기업 블로그 목록](https://velopers.kr/blogs)도 참고했다. 각 사례에는 기업 원문을 연결했다. 해외 글은 원문 제목을 유지했다.

## 글에서 내 판단을 드러내는 예시

**상황**　결제 결과를 받지 못한 고객이 같은 주문을 다시 결제하려 한다.

**의견 예시**　“결제할 수 있도록 버튼을 빨리 열어 주자”는 요구에는 조건을 붙이고 싶다. 이미 잔액이 차감됐을 때 새로운 결제로 처리될 위험이 있기 때문이다. 이전 거래 상태를 조회할 수 있다면 먼저 확인하겠다. 반대로 결제 서버가 같은 요청의 첫 결과를 안정적으로 돌려준다면, 같은 키로 재시도하는 방식도 고려하겠다. 어느 쪽이든 사용자가 앱을 닫았을 때 거래를 확인할 경로가 필요하다.

이 문단은 논리를 보여 주는 예시다. 실제 의견을 쓸 때는 어느 실패가 더 비싼지, 내 선택이 불리해지는 조건은 무엇인지부터 정한다.

## 주문·재고와 데이터 정합성

- [01 카카오페이 - 결제한 뒤 응답이 끊겼다. 다시 결제해도 될까?]({{ site.baseurl }}{% post_url 2026-12-26-kakaopay-payment-timeout %})
- [02 올리브영 - 주문에서 상품을 하나씩 처리하면 두 번째 상품이 품절될 때는 어떻게 될까?]({{ site.baseurl }}{% post_url 2026-12-26-oliveyoung-order-deadlock %})
- [03 우아한형제들 - 창고에서 재고를 옮기는 중에도 취소 버튼을 열어 둘까?]({{ site.baseurl }}{% post_url 2026-12-26-woowahan-stock-transfer-lock %})
- [04 네이버페이 × NAVER D2 - 같은 결제 안에서 잔액과 가격을 같은 시점으로 봐야 할까?]({{ site.baseurl }}{% post_url 2026-12-26-naverpay-isolation-level %})

## 결제·정산과 복구

- [05 토스페이먼츠 - 결제를 취소하면 원래 승인 내역을 고쳐도 될까?]({{ site.baseurl }}{% post_url 2026-12-26-tosspayments-payment-ledger %})
- [06 토스페이먼츠 - 정산이 중간에 멈추면 어디서 다시 시작해야 할까?]({{ site.baseurl }}{% post_url 2026-12-26-tosspayments-settlement-retry %})
- [07 포트원 - 고객이 가상계좌에 입금했는데 쇼핑몰이 응답하지 않으면?]({{ site.baseurl }}{% post_url 2026-12-26-portone-webhook-retry %})
- [08 Uber - 결제가 한 번이라는 사실과 돈의 흐름이 맞다는 사실은 어떻게 확인할까?]({{ site.baseurl }}{% post_url 2026-12-26-uber-payment-double-entry %})

## 운영과 성능

- [09 카카오 - 느려진 요청 한 건 때문에 새벽에 담당자를 깨워야 할까?]({{ site.baseurl }}{% post_url 2026-12-26-kakao-log-alert %})
- [10 LINE - 캐시가 끝나는 순간 같은 값을 몇 번이나 다시 만들까?]({{ site.baseurl }}{% post_url 2026-12-26-line-cache-stampede %})
- [11 Meta - 수정이 끝났는데 왜 예전 값이 다시 나타날까?]({{ site.baseurl }}{% post_url 2026-12-26-meta-cache-consistency %})

## 데이터와 추천

- [12 뱅크샐러드 - 그럴듯한 가상 거래 내역이면 테스트에 충분할까?]({{ site.baseurl }}{% post_url 2026-12-26-banksalad-test-data-llm %})
- [13 당근 - 추천 기준을 하나 바꿀 때마다 서비스 전체를 배포해야 할까?]({{ site.baseurl }}{% post_url 2026-12-26-daangn-feature-store %})
- [14 Netflix - 오늘 더 많이 보게 한 추천이 한 달 뒤에도 좋은 추천일까?]({{ site.baseurl }}{% post_url 2026-12-26-netflix-long-term-satisfaction %})

## 꼬리 질문과 다른 기업 사례

- [Redis - 작업보다 락이 먼저 끝나면 무슨 일이 생길까?]({{ site.baseurl }}{% post_url 2026-12-26-redis-lock-expires-early %})
- [우아한형제들·하이퍼커넥트 - 같은 분산 락인데 왜 만드는 방법이 다를까?]({{ site.baseurl }}{% post_url 2026-12-26-distributed-lock-mysql-vs-redis %})
- [Stripe - POST 요청도 여러 번 보내도 안전할까?]({{ site.baseurl }}{% post_url 2026-12-26-stripe-post-idempotency-key %})
- [GitHub - 43초 끊겼는데 왜 복구에 하루가 걸렸을까?]({{ site.baseurl }}{% post_url 2026-12-26-github-43-seconds-outage %})
- [Figma - DB 하나로 버티던 서비스는 언제 나눠야 할까?]({{ site.baseurl }}{% post_url 2026-12-26-figma-database-sharding %})
- [카카오뱅크 - 키보드가 올라오면 왜 입력창이 사라질까?]({{ site.baseurl }}{% post_url 2026-12-26-kakaobank-virtual-keyboard %})

## 한 편을 쓰고 나서

- 회사 이름을 가려도 무엇이 궁금했는지 제목만으로 알 수 있는가?
- 내 제안은 어떤 사용자에게 유리하고 누구에게 부담을 주는가?
- 그대로 따라 하기 어려운 조건이나 추가로 필요한 정보가 있는가?
- 이 글을 읽은 사람이 다음으로 물을 만한 질문은 무엇인가?

**끝맺음 예시**　“결과를 조회하면 해결된다고 생각했는데 조회 자체가 또 실패할 수 있다. 다음에는 결과를 끝까지 알 수 없는 거래를 어떻게 찾아내는지 살펴보고 싶다.” 실제로 그런 생각을 했을 때 자신의 말로 적는다.
