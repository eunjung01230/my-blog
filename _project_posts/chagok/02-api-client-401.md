---
title: "서버 응답을 해석하는 곳은 왜 하나여야 할까? — 공통 client와 늦게 온 401"
description: "모든 요청을 client 하나로 모아 시간 초과와 오류를 같은 방식으로 다루고, 늦게 온 401이 돌아올 화면을 지우던 버그를 고쳤다."
date: 2026-12-03 21:00:00 +0900
project: chagok
learningOrder: 30
mermaid: true
tags:
  - project
  - react
  - fetch
  - authentication
  - error-handling
---

프론트엔드 화면을 나눠 만들기 전에 공통 `client.ts`부터 만들었다. 모든 HTTP 요청이 이 파일 하나를 지나간다.

이 글은 그 파일을 만들고 고치면서 만난 실패 상황을 순서대로 정리한 기록이다.

## Q1. 화면마다 fetch를 쓰면 안 될까?

동작은 한다. 문제는 **실패했을 때의 행동이 화면마다 달라진다**는 점이다. 어떤 화면은 로그인으로 보내고, 어떤 화면은 빈 목록을 보여 줄 수 있다.

```mermaid
flowchart LR
    P[화면들] --> C["client.ts<br/>요청 한 곳"]
    C --> S[(서버)]
    S --> C
    C -->|성공| D[data 반환]
    C -->|실패| E["ApiError<br/>상태·코드·문구"]
    C -->|401| L[로그인 화면으로]
```

[첫 PR](https://github.com/OneMonthproJect/chagok-frontend/pull/13)에서 성공이면 `data`, 실패면 `ApiError` 하나로 정리했다. 화면은 오류 코드만 보고 무엇을 보여 줄지 정한다.

## Q2. 서버가 아예 대답하지 않으면?

처음 만든 client에는 **시간 초과가 없었다.** 서버가 응답하지 않으면 화면은 계속 불러오는 중으로 남는다. 응답 본문을 읽다가 끊기는 경우도 `ApiError`가 아니라 다른 예외로 새어 나갔다.

```ts
const controller = new AbortController()
const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS) // 10초
```

처음에는 15초를 제안했고, 팀에서 10초로 정했다. 새로 쓴 시험 7개 중 6개가 고치기 전 코드에서 실패하는 것도 확인했다. ([PR #49](https://github.com/OneMonthproJect/chagok-frontend/pull/49))

## Q3. 실패하면 자동으로 다시 보내면 되지 않을까?

조회라면 괜찮을 수 있다. 하지만 예약 등록은 다르다. 응답을 받지 못했다고 해서 **서버가 처리하지 않았다는 뜻은 아니기 때문이다.**

```mermaid
sequenceDiagram
    participant C as 화면
    participant S as 서버
    C->>S: 예약 등록
    S->>S: 저장 완료
    S--xC: 응답이 끊김
    Note over C: 자동으로 다시 보내면?
    C->>S: 예약 등록 (또)
```

그래서 자동 재전송은 넣지 않았다. 저장됐는지 확인하고 다시 시도하는 것은 사람이 한다.

## Q4. 401이 두 번 오면 어떻게 될까?

토큰이 만료된 상태에서 화면이 요청 두 개를 동시에 보내면 401도 두 번 온다. 여기서 버그가 나왔다.

```mermaid
sequenceDiagram
    participant P as 고객 검색 화면
    participant L as 로그인 화면
    P->>L: 첫 번째 401 → 이동 (돌아올 곳 = 고객 검색)
    Note over L: 이미 로그인 화면
    P-->>L: 늦게 온 두 번째 401
    Note over L: "로그인 화면에서 난 401"로 판단<br/>돌아올 곳이 지워짐
```

결과적으로 다시 로그인하면 보던 화면이 아니라 홈으로 갔다.

| 시점 | 로그인 화면에 남은 정보 |
|---|---|
| 첫 번째 401 뒤 | 만료 안내 + 돌아올 곳 |
| 늦은 401 뒤 (수정 전) | 만료 안내만 |
| 늦은 401 뒤 (수정 후) | 만료 안내 + 돌아올 곳 |

이미 로그인 화면이고 앞선 401이 남긴 정보가 있으면 그대로 두도록 바꿨다. 401 두 개를 동시에 보내는 시험이 수정 전에는 실패하고 수정 뒤에 통과하는 것을 확인했다. 실제 브라우저와 서버로는 확인하지 못했다. ([PR #186](https://github.com/OneMonthproJect/chagok-frontend/pull/186))

## Q5. 계정 조회가 실패하면 로그아웃시켜야 할까?

새로 고침하면 내 계정 정보를 먼저 조회한다. 이 요청이 500으로 실패했을 때 로그아웃시키면 간단하지만, **서버가 잠깐 아픈 것과 로그인이 풀린 것은 다른 문제**다.

| 상황 | 하는 일 |
|---|---|
| 401 | 토큰을 지우고 로그인 화면으로 |
| 500·네트워크 오류 | 토큰은 그대로, 다시 불러오기 버튼과 로그아웃 버튼 |

같은 작업에서 새로 고침할 때마다 계정 조회가 2번 나가던 것도 1번으로 줄였다. 이미 받은 값을 아래 화면에 넘겨 주면 되는 일이었다. ([PR #227](https://github.com/OneMonthproJect/chagok-frontend/pull/227))

## 정리

공통 client의 장점은 코드가 짧아지는 것보다 **실패를 한 가지 방식으로 다룰 수 있다는 것**이었다. 시간 초과를 넣을 때도 화면을 하나씩 고칠 필요가 없었다.

요청이 서버까지 가는 전체 흐름은 [백엔드 요청·응답 글]({{ site.baseurl }}{% post_url 2026-09-21-backend-request-response %})에 정리해 두었다.
