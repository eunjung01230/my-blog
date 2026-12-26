---
layout: post
title: "Uber - 결제가 한 번이라는 사실과 돈의 흐름이 맞다는 사실은 어떻게 확인할까?"
date: 2026-12-26 10:48:00 +0900
categories: case-studies
kind: 설계 및 의사결정
learningOrder: 80
tags: [uber, payment, idempotency, ledger]
---

## 서비스와 문제

여러 사업과 결제 수단을 지원하는 플랫폼에서는 한 거래를 중복 처리하지 않아야 하고 돈의 이동을 사후에 설명할 수도 있어야 한다.

## 내가 정할 것

승객이 1만 원을 내고 기사 몫과 플랫폼 몫이 나뉜다고 가정한다. 거래 번호만으로 어떤 오류를 찾을 수 있고 어떤 오류를 놓칠까?

<details markdown="1">
<summary>기업의 선택과 이어지는 질문 보기</summary>

**원문에서 확인할 내용**　Uber는 결제 플랫폼의 신뢰성을 위해 멱등성과 강한 일관성을, 감사 가능성을 위해 복식부기를 설계 목표에 포함했다.

**다시 생각할 점**　차변과 대변의 합이 맞아도 같은 거래를 두 번 기록할 수 있다. 반대로 거래가 하나여도 배분이 틀릴 수 있다. 각 오류를 어디서 찾을까?

**선택 활동**　가상의 정상·중복·잘못된 배분 3건에 대해 거래 식별, 합계, 배분 규칙을 각각 검사한다.

</details>

**원문**　[Engineering Uber’s Next-Gen Payments Platform](https://www.uber.com/gb/en/blog/payments-platform/)
