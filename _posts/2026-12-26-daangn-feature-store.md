---
layout: post
title: "당근 - 추천 기준을 하나 바꿀 때마다 서비스 전체를 배포해야 할까?"
date: 2026-12-26 10:53:00 +0900
categories: case-studies
kind: 설계 및 의사결정
learningOrder: 130
tags: [daangn, recommendation, feature-store]
---

## 서비스와 문제

중고거래 추천에서 클릭 이력 외에 최근 검색어 같은 입력값을 실험하려 했다. 기존 구조에서는 추천 변경이 중고거래 서버에 묶여 있었다.

## 내가 정할 것

추천을 만드는 팀과 서비스 팀이 나뉜 상황에서 누가 입력값의 의미, 갱신, 오류 처리를 책임질지 정한다.

<details markdown="1">
<summary>기업의 선택과 이어지는 질문 보기</summary>

**원문에서 확인할 내용**　당근은 추천에 쓰는 입력값인 피처를 관리하는 피처 스토어를 구축하고 추천 로직과 피처 관리를 분리한 과정을 소개한다.

**다시 생각할 점**　만약 홈 피드 하나에서 입력값 두 개만 쓴다면 별도의 피처 스토어가 필요할까? 계산 규칙을 한 곳에 모으는 정도로도 충분한 조건을 정한다.

**선택 활동**　최근 7일 검색 키워드를 예시로 기준 시각, 중복 처리, 보관 범위, 검색 기록이 없는 사람의 기본값을 정의한다.

</details>

**원문**　[추천 시스템의 심장, Feature Store 이야기 (1) — 혼란 속의 질서 찾기](https://medium.com/daangn/%EC%B6%94%EC%B2%9C-%EC%8B%9C%EC%8A%A4%ED%85%9C%EC%9D%98-%EC%8B%AC%EC%9E%A5-feature-store-%EC%9D%B4%EC%95%BC%EA%B8%B0-1-75ffee8ccacd)
