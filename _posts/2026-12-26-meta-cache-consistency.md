---
layout: post
title: "Meta - 수정이 끝났는데 왜 예전 값이 다시 나타날까?"
date: 2026-12-26 10:51:00 +0900
categories: case-studies
kind: 설계 및 의사결정
learningOrder: 110
tags: [meta, cache, consistency]
---

## 서비스와 문제

데이터를 읽는 사이 다른 요청이 값을 변경했다. 새 값이 먼저 캐시에 도착한 뒤 과거 조회 결과가 뒤늦게 도착할 수 있다.

## 내가 정할 것

어떤 필드에 옛값을 얼마 동안 허용할지 정한다. 예약 현황 화면과 실제 예약 확정 시점의 판단을 나눈다.

<details markdown="1">
<summary>기업의 선택과 이어지는 질문 보기</summary>

**원문에서 확인할 내용**　Meta는 캐시 갱신 순서가 뒤집히는 사례를 설명하고 버전 정보가 사라지는 경우까지 검토한다. 불일치를 관찰하고 원인을 추적하는 방법도 다룬다.

**다시 생각할 점**　LINE의 만료 직후 부하 문제와 달리 여기서는 캐시가 빠르게 응답해도 틀릴 수 있다. 적중률만으로 이를 알 수 있을까?

**선택 활동**　읽기 시작, DB 변경, 새 값 도착, 이전 조회 완료 순서로 DB와 캐시 두 칸을 채운다.

</details>

**원문**　[Cache made consistent](https://engineering.fb.com/2022/06/08/core-infra/cache-made-consistent/)
