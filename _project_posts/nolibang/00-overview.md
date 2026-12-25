---
title: "놀이방 — 취미 LMS 소개와 내가 맡은 일"
description: "4인 팀이 나흘 동안 만든 취미 LMS다. 수강, 과제, 영상 기능과 성능, 검증을 맡아 PR 31개를 올렸고 29개가 머지됐다."
date: 2026-11-12 21:00:00 +0900
project: nolibang
learningOrder: 10
mermaid: true
tags:
  - project
  - lms
  - spring-boot
  - jpa
---

> **개발 기간** 2026.11.09 ~ 2026.11.12 · 4인 팀 프로젝트 · 수강·과제·영상 기능과 성능·검증 담당

놀이방은 취미를 배우는 사람을 위한 학습 관리 서비스(LMS)다. 강의를 찾고, 영상을 보고, 과제를 평가받고, 작품을 공유하는 과정을 하나로 이었다.

## Q1. 어떤 흐름의 서비스일까?

```mermaid
flowchart LR
    A[취미·강의 탐색] --> B{정원이 남았나?}
    B -->|예| C[수강 확정]
    B -->|아니요| D[대기열]
    D -->|자리 발생| C
    C --> E[영상 학습]
    E --> F[최종 과제]
    F --> G{강사 평가}
    G -->|반려| F
    G -->|승인| H[수료·작품 공유]
```

영상만 끝까지 본다고 수료가 되지 않는다. 강사가 과제를 승인해야 한다. 역할은 학습자, 강사, 관리자 셋이다.

## Q2. 나는 무엇을 했을까?

나흘 동안 PR 31개를 올렸고 29개가 머지됐다.

| 날짜 | 맡은 일 |
|---|---|
| 11/9 | 수강 신청·분반 배정·대기열, 최종 과제 제출·재제출, 작품 등록, 강사 계정 |
| 11/10 | 영상 구간 재생·업로드, 이메일 인증 설정, 반복 조회 제거 |
| 11/11 | 원격 DB 속도 개선, 기능 체크리스트 검증과 버그 수정 |
| 11/12 | 시연 데이터·README·실행 화면 정리 |

기능으로 다시 묶으면 이렇다. 화면과 서버를 나누지 않고, 맡은 기능의 화면부터 DB 조회까지 함께 만들었다.

| 분야 | 직접 한 일 | 대표 PR |
|---|---|---|
| 수강 | 수강 신청, 분반 자동 배정, 대기열과 자동 확정, 취소 | [#28](https://github.com/Bug-girllim/Nolibang/pull/28) |
| 과제·작품 | 최종 과제 제출·수정·재제출, 작품 등록과 성장 기록 | [#35](https://github.com/Bug-girllim/Nolibang/pull/35), [#40](https://github.com/Bug-girllim/Nolibang/pull/40) |
| 계정 | 강사 계정 발급과 첫 로그인 비밀번호 변경 | [#25](https://github.com/Bug-girllim/Nolibang/pull/25) |
| 영상 | 구간 재생, 강사·관리자 영상 업로드, 이어보기 | [#81](https://github.com/Bug-girllim/Nolibang/pull/81), [#135](https://github.com/Bug-girllim/Nolibang/pull/135) |
| 성능 | 반복 조회 묶기, 원격 DB 왕복 줄이기 | [#106](https://github.com/Bug-girllim/Nolibang/pull/106), [#116](https://github.com/Bug-girllim/Nolibang/pull/116) |
| 검증 | 기능 체크리스트를 실제 요청으로 확인하고 버그 수정 | [#126](https://github.com/Bug-girllim/Nolibang/pull/126), [#142](https://github.com/Bug-girllim/Nolibang/pull/142), [#150](https://github.com/Bug-girllim/Nolibang/pull/150) |
| 제출 준비 | 시연 계정·데이터, 실행 가이드, README | [#178](https://github.com/Bug-girllim/Nolibang/pull/178), [#179](https://github.com/Bug-girllim/Nolibang/pull/179) |

강사의 과제 평가와 수료 처리, 작품 게시판, 알림과 문의, 캐릭터 성장 요소는 다른 팀원이 만들었다. 차시 영상 화면과 진도 계산의 첫 버전도 팀원이 만들었고, 나는 그 위에 구간 재생과 이어보기를 더했다.

앞의 이틀은 주로 만들고, 11일은 **만든 것이 정말 되는지 확인하고 고치는 데** 썼다. 구현과 검증에는 Claude Code를 함께 사용했다.

## 기술 스택

| 구분 | 사용한 것 |
|---|---|
| 언어·프레임워크 | Java 21, Spring Boot 4.1.2, Spring Data JPA |
| 인증 | Spring Security (세션) |
| 화면 | Thymeleaf, JavaScript |
| 데이터베이스 | MySQL 8 |

## 이 시리즈에서 다루는 것

| 주제 | 글 |
|---|---|
| 동시성 | [마지막 한 자리에 두 명이 신청하면?]({{ site.baseurl }}{% link _project_posts/nolibang/01-enrollment-lock.md %}) |
| 영상 | [영상을 중간부터 보려면 무엇이 필요할까?]({{ site.baseurl }}{% link _project_posts/nolibang/02-video-range-progress.md %}) |
| 화면 | [입력 화면에서 브라우저는 어디까지 맡아야 할까?]({{ site.baseurl }}{% link _project_posts/nolibang/06-form-screens.md %}) |
| 성능 | [쿼리가 적은데 왜 3초나 걸릴까?]({{ site.baseurl }}{% link _project_posts/nolibang/03-db-round-trip.md %}) |
| 검증 | [다 만들었다는 건 어떻게 확인할까?]({{ site.baseurl }}{% link _project_posts/nolibang/04-checklist-bugs.md %}) |
| 시연 | [할 수 있다가 아니라 막는 것을 보여 주기]({{ site.baseurl }}{% link _project_posts/nolibang/05-live-demo.md %}) |
