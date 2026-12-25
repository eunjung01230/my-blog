---
title: "차곡 — 정비소 예약 CRM 소개와 내가 맡은 일"
date: 2026-12-09 21:00:00 +0900
project: chagok
learningOrder: 10
mermaid: true
tags:
  - project
  - crm
  - react
  - spring-boot
---

> **프로젝트 기간** 2026.11.19 ~ 2026.12.09 · 5인 팀 프로젝트

차곡은 직원 1~5명인 작은 정비소를 위한 예약 CRM이다. 한 줄로 줄이면 **"정비 이력을 차곡차곡 쌓아, 정비할 때를 알려주는 서비스"**다.

이 글은 차곡 시리즈의 입구다. 무엇을 만들었고, 그중 내가 무엇을 했는지 먼저 정리했다.

## Q1. 예약 프로그램은 이미 많은데 왜 만들었을까?

예약만 받는 프로그램은 방문이 끝나면 할 일도 끝난다. 정비소에는 그다음이 중요하다. 엔진오일을 간 손님은 언젠가 다시 갈아야 하기 때문이다.

그래서 차곡은 예약에서 끝나지 않고 한 바퀴를 돈다.

```mermaid
flowchart LR
    A[예약] --> B[방문·정비 기록]
    B --> C[항목별 주기 계산]
    C --> D[재점검 대상]
    D --> E[사장님이 직접 연락]
    E --> A
```

![재점검 대상 화면. 고객별로 도래·임박 항목과 문자 초안, 결과 기록, 예약 등록 버튼이 보인다]({{ site.baseurl }}/assets/images/chagok/reinspection.png)

화면의 고객 이름과 번호는 모두 시연용 가상 데이터다.

## Q2. 무엇을 만들고, 무엇을 뺐을까?

개발에 쓸 수 있는 시간이 사실상 1주였다. 그래서 원칙을 **"기능 수보다 완성도"**로 잡았다.

| 만든 것 | 일부러 뺀 것 |
|---|---|
| 예약·방문 접수·정비 기록 | 고객용 앱 |
| 항목별 주기 계산과 재점검 대상 | 문자 자동 발송 (초안만 만들고 발송은 사장님이) |
| 운영 브리핑·운영 분석·재고관리 | 결제·매출 분석 |

발표 시점 기준으로 백엔드 API 84개, 화면 13개였고 핵심 MVP는 12월 2일 검증을 통과했다.

## Q3. 5명 중 나는 무엇을 했을까?

```mermaid
flowchart TD
    ME[내가 맡은 일]
    ME --> D["도메인 관리<br/>정비 주기 규칙 검증"]
    ME --> F["프론트엔드 개발<br/>공통 client·예약·정비 기록·운영 분석"]
    ME --> B["백엔드 개발<br/>공통 기반·운영 분석·예약 소요 칸"]
    ME --> G["대행 형상관리 (11/30~)<br/>세 저장소 PR·릴리스·문서 정합성"]
```

| 저장소 | 내가 올린 PR | 머지 |
|---|---|---|
| [chagok-docs](https://github.com/OneMonthproJect/chagok-docs) | 169 | 166 |
| [chagok-frontend](https://github.com/OneMonthproJect/chagok-frontend) | 147 | 147 |
| [chagok-backend](https://github.com/OneMonthproJect/chagok-backend) | 80 | 79 |
| 합계 | **396** | **392** |

릴리스 PR과 문서 PR까지 모두 센 숫자다. 많다고 좋은 것만은 아니었다는 이야기는 [회고]({{ site.baseurl }}{% link _project_posts/chagok/09-retrospective.md %})에 적었다.

## Q4. AI는 어떻게 썼을까?

구현에는 Claude Code를 함께 썼다. 대신 순서를 정해 두었다.

```mermaid
flowchart LR
    A[AI가 계획 보고] --> B[내가 범위·규칙 확인]
    B --> C[구현]
    C --> D[시험·빌드]
    D --> E[팀원 리뷰·CI]
    E --> F[머지]
```

AI가 "완료했다"고 말하는 것과 실제로 동작하는 것은 다르다. 그래서 PR에는 **실행한 시험만 적고, 실행하지 못한 검증은 이유와 함께 따로 적었다.**

## Q5. 바로 앞 프로젝트와 무엇이 달랐을까?

| 구분 | [놀이방]({{ site.baseurl }}{% link _project_posts/nolibang/00-overview.md %}) | 차곡 |
|---|---|---|
| 화면 | 서버가 HTML을 완성 (Thymeleaf) | 브라우저가 그림 (React) |
| 로그인 | 세션 | JWT |
| 저장소 | 하나 | 문서·프론트·백엔드 셋 |

화면과 서버가 나뉘면서 둘 사이의 약속인 API 문서를 맞추는 일이 새로 생겼다.

## 기술 스택

| 구분 | 사용한 것 |
|---|---|
| 프론트엔드 | React, Vite |
| 백엔드 | Java 21, Spring Boot, JPA, JWT |
| 데이터베이스 | MySQL 8, Flyway |
| 협업 | GitHub Issues·PR·Actions |

## 이 시리즈에서 다루는 것

| 주제 | 글 |
|---|---|
| 도메인 | [정비할 때가 됐다는 건 누가 정할까?]({{ site.baseurl }}{% link _project_posts/chagok/01-cycle-rule.md %}) |
| 프론트 공통 | [서버 응답을 해석하는 곳은 왜 하나여야 할까?]({{ site.baseurl }}{% link _project_posts/chagok/02-api-client-401.md %}) |
| 계약 검증 | [Mock에서는 되는데 실서버에서도 될까?]({{ site.baseurl }}{% link _project_posts/chagok/03-preview-and-mock.md %}) |
| Git·CI | [내용이 같은데 왜 22개 파일이 충돌했을까?]({{ site.baseurl }}{% link _project_posts/chagok/04-squash-and-pr-check.md %}) |
| 데이터 | [취소율 0%와 "모름"은 같을까?]({{ site.baseurl }}{% link _project_posts/chagok/05-report-metrics.md %}) |
| DB | [마이그레이션 버전, 왜 계속 늘릴까?]({{ site.baseurl }}{% link _project_posts/chagok/06-flyway-v8.md %}) |
| 동시성·도메인 | [예약 하나가 세 칸을 차지하면?]({{ site.baseurl }}{% link _project_posts/chagok/07-reservation-slots.md %}) |
| 성능 | [점수는 올랐는데 왜 한 지표는 나빠졌을까?]({{ site.baseurl }}{% link _project_posts/chagok/08-frontend-performance.md %}) |
| 회고 | [PR 396개, 많이 한 게 맞을까?]({{ site.baseurl }}{% link _project_posts/chagok/09-retrospective.md %}) |
