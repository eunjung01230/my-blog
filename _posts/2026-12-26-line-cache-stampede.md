---
layout: post
title: "LINE - 캐시가 끝나는 순간 같은 값을 몇 번이나 다시 만들까?"
date: 2026-12-26 10:50:00 +0900
categories: case-studies
kind: 설계 및 의사결정
learningOrder: 100
tags: [line, cache, redis]
---

## 서비스와 문제

LINE 게임 플랫폼에서는 많은 요청이 같은 캐시의 만료를 만나면 원본 조회와 캐시 재계산이 한꺼번에 몰릴 수 있다.

## 내가 정할 것

첫 요청 한 개가 갱신하는 동안 나머지 사용자를 기다리게 할까, 이전 값을 잠깐 보여 줄까? 순위와 보상 지급에 각각 답한다.

<details markdown="1">
<summary>기업의 선택과 이어지는 질문 보기</summary>

**원문에서 확인할 내용**　Redis Lua 스크립트로 여러 작업을 원자적으로 처리한 사례와 캐시 만료 전 확률적으로 미리 갱신하는 방식을 소개한다.

**다시 생각할 점**　평균 응답 시간만 재면 어느 순간의 문제가 사라져 보일까? 갱신을 미리 하면 평소 계산량은 어떻게 달라질까?

**선택 활동**　만료 직전과 직후의 요청 수, 원본 조회 수, 가장 느린 응답을 구분한 시험 계획을 쓴다.

</details>

**원문**　[Atomic 처리와 cache stampede 대책을 위해 Redis Lua script를 활용한 이야기](https://engineering.linecorp.com/ko/blog/atomic-cache-stampede-redis-lua-script)
