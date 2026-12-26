---
layout: post
title: "Netflix - 오늘 더 많이 보게 한 추천이 한 달 뒤에도 좋은 추천일까?"
date: 2026-12-26 10:54:00 +0900
categories: case-studies
kind: 설계 및 의사결정
learningOrder: 140
tags: [netflix, recommendation, metrics]
---

## 서비스와 문제

시청자가 만족할 콘텐츠를 추천하려 하지만 구독 유지에는 외부 요인이 많고 결과도 늦게 나타난다. 개별 추천 하나의 효과를 직접 읽기 어렵다.

## 내가 정할 것

당장 측정할 수 있는 행동과 장기적으로 원하는 결과를 나눈다. 두 지표가 반대로 움직일 사례를 만든다.

<details markdown="1">
<summary>기업의 선택과 이어지는 질문 보기</summary>

**원문에서 확인할 내용**　Netflix는 장기 만족과 관련 있으면서 개별 추천에도 민감하게 반응할 대리 지표를 찾는 접근을 설명한다. 오프라인 평가와 실제 실험이 다를 수 있음을 짚는다.

**다시 생각할 점**　재생을 시작한 사람은 늘었지만 초반 이탈도 늘었다. 반대로 재생 시간은 짧아도 매주 찾아오는 사람은 어떻게 평가할까?

**선택 활동**　가상 시청자 두 명의 선택과 이탈 기록을 만들고 재생 시작률, 초반 이탈률, 다음 주 재방문 여부가 각각 어떤 행동을 놓치는지 쓴다.

</details>

**원문**　[Recommending for Long-Term Member Satisfaction at Netflix](https://netflixtechblog.com/recommending-for-long-term-member-satisfaction-at-netflix-ac15cada49ef)
