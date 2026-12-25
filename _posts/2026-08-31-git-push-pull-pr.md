---
layout: post
title: "Git push-pull"
description: "수정한 파일이 로컬과 원격 사이에서 어디로 이동하는지 따라가며 push, pull, PR의 역할을 구분했다."
date: 2026-08-31 14:50:35 +0900
categories: git
learningOrder: 20
mermaid: true
tags:
  - git
  - github
  - pull-request
---

Git으로 커밋까지는 익숙해졌는데, `push`, `pull`, `pull request(PR)`이 각각 무엇을 하는 명령이고 왜 필요한지는 헷갈렸다. 그래서 수정한 파일이 어디로 이동하는지를 따라가며 오늘 정리해봤다.

```mermaid
flowchart LR
    A[작업 파일 수정] --> B[git add]
    B --> C[git commit]
    C --> D[git push]
    D --> E[원격 저장소]
    E -->|다른 브랜치 작업| F[Pull Request]
    F --> G[리뷰 후 merge]
    G --> H[git pull로 로컬 반영]
```

## Q1. 커밋했는데 push는 왜 또 필요할까?

커밋은 내 컴퓨터 안에 남는 기록이다. push를 하기 전까지는 내 컴퓨터에만 존재해서, 팀원이나 다른 기기에서는 볼 수 없다. `push`는 로컬에만 있던 커밋 이력을 GitHub 같은 **원격 저장소로 올리는** 단계다.

```bash
git push origin 브랜치명
```

올린 뒤에는 나만 보는 기록이 아니게 된다. 이미 push해서 남과 공유된 커밋을 강제로 되돌리는 작업(`--force`)은 다른 사람의 작업 이력을 깨뜨릴 수 있어 신중해야 한다.

## Q2. 반대로 다른 사람이 올린 내용은 어떻게 받을까?

다른 사람이 push한 내용을 내 로컬 브랜치에도 반영하고 싶을 때는 `pull`을 사용한다.

```bash
git pull origin 브랜치명
```

명령 하나처럼 보이지만, `git pull`은 사실 아래 두 명령을 합친 것이다.

| 명령 | 하는 일 |
|------|---------|
| `git fetch` | 원격 변경사항을 로컬로 받아오기만 함 (merge는 안 함) |
| `git merge` | 받아온 변경사항을 현재 브랜치에 합침 |
| `git pull` | 위 두 개를 한 번에 수행 |

## Q3. 그럼 아무 때나 pull해도 괜찮을까?

받아오는 것에서 끝나지 않고 합치는 것까지 하기 때문에 조심할 점이 있다. 로컬에 커밋하지 않은 변경사항이 받아올 내용과 겹치면 pull이 중단될 수 있다. 그래서 pull 전에 `git status`로 상태를 먼저 확인하는 습관을 들이기로 했다.

## Q4. push하면 이미 올라갔는데 PR은 왜 만들까?

PR은 단순히 push하는 것과 달리, **코드 리뷰와 논의를 거친 뒤 병합**할 수 있게 해주는 GitHub 기능이다. push는 내 작업 브랜치를 올리는 것이고, 그 내용을 main에 합쳐도 되는지는 PR에서 이야기한다.

```mermaid
sequenceDiagram
    participant Dev as 작업 브랜치
    participant GH as GitHub
    participant Main as main 브랜치
    Dev->>GH: git push origin 작업브랜치
    GH->>GH: PR 생성 (작업브랜치 → main)
    GH->>GH: 코드 리뷰 / 코멘트
    GH->>Main: 승인 시 Merge
```

그러면 혼자 하는 프로젝트에는 필요 없을까? 개인 프로젝트라도 PR을 만들어두면 "이 변경을 왜 했는지"가 기록으로 남아서, 나중에 되짚어보기 좋다는 걸 알게 됐다.

## 정리

헷갈렸던 것들을 범위와 방향으로 나란히 놓으니 차이가 보였다.

| 개념 | 범위 | 방향 |
|------|------|------|
| Commit | 로컬 | 작업 파일 → 로컬 저장소 |
| Push | 로컬 → 원격 | 로컬 → GitHub |
| Pull | 원격 → 로컬 | GitHub → 로컬 |
| PR | 원격 브랜치 간 | 작업 브랜치 → main (리뷰 포함) |

## 더 학습하면 좋은 개념

- **Merge conflict (병합 충돌)** — pull이나 PR 병합 중 같은 파일의 같은 부분을 서로 다르게 고쳤을 때 발생한다. 직접 충돌을 해결해봐야 pull/merge의 동작 원리가 명확해진다.
- **Fetch vs Pull 차이** — `git pull`이 편하긴 하지만 자동으로 merge까지 해버려서 예상치 못한 충돌이 생길 수 있다. `git fetch`로 먼저 확인하는 습관을 들이면 더 안전하게 작업할 수 있다.
- **Rebase** — merge 대신 커밋 이력을 한 줄로 정리하는 방법. PR을 깔끔하게 유지하고 싶을 때 알아두면 좋다.
- **브랜치 전략 (Git Flow, GitHub Flow)** — push와 PR을 어떤 브랜치 구조로 운영할지에 대한 규칙. 협업 규모가 커질수록 중요해진다.

## 참고 자료

- [Git 공식 문서 - git-push](https://git-scm.com/docs/git-push)
- [Git 공식 문서 - git-pull](https://git-scm.com/docs/git-pull)
- [Git 공식 문서 - git-fetch](https://git-scm.com/docs/git-fetch)
- [GitHub 공식 문서 - About pull requests](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests)
