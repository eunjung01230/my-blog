---
title: "내용이 같은데 왜 22개 파일이 충돌했을까? — Squash 머지와 PR 검사"
description: "Squash 머지로 끊어진 이력을 머지 커밋으로 연결해 릴리스 충돌을 없애고, 이슈 연결을 잘못 통과시키던 PR 검사도 고쳤다."
date: 2026-11-30 21:00:00 +0900
project: chagok
learningOrder: 50
mermaid: true
tags:
  - project
  - git
  - squash-merge
  - github-actions
  - regex
---

`develop`을 `main`으로 올리는 릴리스 PR에서 22개 파일이 충돌했다. 그런데 비교해 보니 **main의 내용은 develop의 지난 상태와 완전히 같았다.** 내용이 같은데 왜 충돌이 났을까?

## Q1. Git은 무엇을 보고 충돌을 판단할까?

Git은 두 브랜치의 내용만 비교하지 않는다. 마지막으로 갈라진 지점(merge-base)을 찾고, 거기서부터 양쪽이 무엇을 바꿨는지 본다.

지난 릴리스 PR은 **Squash**로 머지돼 있었다. Squash는 여러 커밋을 새 커밋 하나로 뭉친다. 내용은 옮겨지지만 "develop에서 왔다"는 연결은 남지 않는다.

```mermaid
gitGraph
    commit id: "갈라진 지점"
    branch develop
    commit id: "A"
    commit id: "B"
    checkout main
    commit id: "A+B (squash)"
    checkout develop
    commit id: "C"
```

그림에서 main으로 돌아가는 선이 없다. Git이 보기에는 main과 develop이 **같은 곳을 각자 고친 것**이다.

## Q2. 충돌을 하나씩 풀면 되지 않을까?

22개를 손으로 고를 수는 있다. 하지만 다음 릴리스에서 또 같은 일이 생긴다. 고쳐야 할 것은 파일 내용이 아니라 **끊어진 이력**이었다.

| 방법 | 결과 |
|---|---|
| 파일마다 충돌 해결 | 잘못 고를 위험이 있고 다음에 반복된다 |
| develop을 main으로 강제 덮어쓰기 | 보호된 브랜치의 이력을 잃는다 |
| **이력만 연결하는 머지 커밋** | 파일 변경 0, 연결만 생긴다 |

```bash
git merge -s ours origin/main
```

`-s ours`는 상대 내용을 받지 않고 "합쳤다"는 기록만 남긴다. main에만 있는 변경이 있으면 버려지는 방법이라, 먼저 main의 내용이 develop에 모두 들어 있는지 확인했다.

## Q3. 고치는 PR을 또 Squash하면?

이력 연결이 다시 사라진다. 그래서 PR 본문 맨 위에 **"이 PR은 Squash가 아니라 Merge commit으로 머지해야 한다"**고 적었다. 머지 뒤 릴리스 PR의 충돌이 없어졌고, 11월 30일에 릴리스를 마쳤다. ([PR #100](https://github.com/OneMonthproJect/chagok-frontend/pull/100))

| 어디로 | 머지 방식 | 이유 |
|---|---|---|
| 작업 브랜치 → develop | Squash | 작업 하나가 커밋 하나로 보인다 |
| develop → main | Merge commit | 두 브랜치가 계속 이어져야 한다 |

## Q4. "Prefix #12"는 왜 이슈를 닫으려 했을까?

11월 27일에는 PR 자동 검사에서도 구멍을 찾았다. PR 본문에 `Closes #12`처럼 이슈가 연결됐는지 정규식으로 확인하는데, `Prefix #12`도 통과했다. `Prefix` 안에 `fix`가 들어 있기 때문이다.

```text
수정 전:                fix #12   →  Pre[fix #12]  통과해 버림
수정 후: (^|[^A-Za-z0-9_])fix #12  →  앞이 글자면 인정하지 않음
```

닫지 않은 주석도 문제였다. `<!--` 뒤는 GitHub 화면에 보이지 않는데 검사는 그 안의 이슈 번호를 읽었다.

- [PR #79](https://github.com/OneMonthproJect/chagok-frontend/pull/79): 이슈 연결 검사와 주석 처리
- [PR #87](https://github.com/OneMonthproJect/chagok-frontend/pull/87): 이슈를 자동으로 닫는 쪽의 같은 문제

입력 21개로 기대 결과를 확인하고, 세 저장소의 기존 PR 본문 205건으로 회귀도 확인했다.

## Q5. 관리하는 사람의 PR은 누가 확인할까?

11월 30일부터 형상관리를 대행했다. 다른 사람의 PR을 승인하는 위치가 되자 내 PR이 문제가 됐다.

```mermaid
flowchart LR
    A[팀원의 PR] --> B[내가 확인] --> C[머지]
    D[내 PR] --> E[PM이 확인] --> C
    D -.자기 승인 금지.-x B
```

그래서 **자기 승인은 하지 않는다**는 규칙을 문서에 먼저 적고 시작했다. ([docs PR #270](https://github.com/OneMonthproJect/chagok-docs/pull/270))

## 정리

이전 프로젝트에서는 [브랜치를 나누고 합치는 것]({{ site.baseurl }}{% link _project_posts/tanchunrun/04-git-github-workflow.md %})부터 배웠다. 이번에는 한 걸음 더 들어가, **머지 방식이 다음 머지의 결과까지 바꾼다**는 것을 알게 됐다.
