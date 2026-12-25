---
layout: post
title: "Git 기초부터 브랜치까지, 버전 관리의 큰 그림 잡기"
description: "따로 외우던 add, commit, push를 작업 폴더에서 GitHub까지 이어지는 하나의 흐름으로 묶고, 브랜치를 나누는 이유를 정리했다."
date: 2026-08-31 14:46:42 +0900
categories: git
learningOrder: 10
mermaid: true
tags:
  - git
  - github
  - branch
---

지금까지 `git add`, `git commit`, `git push` 같은 명령어는 하나씩 따로 배웠지만, 이게 전체적으로 어떤 그림 안에서 움직이는 건지 정리한 적은 없었다. 특히 브랜치(branch)는 명령어는 써봤어도 "왜 나누는지", "언제 합치는지"에 대한 개념이 명확하지 않았다.

그래서 Git의 기초 개념과 시작 방법, 기본 명령어, 브랜치 용어와 과정을 한 번에 묶어서 정리해보기로 했다. 명확히 하고 싶었던 것은 세 가지였다.

- Git이 정확히 무엇을 관리해주는 도구인지
- 저장소를 시작하고 파일을 저장하기까지 명령어가 어떤 흐름으로 이어지는지
- 브랜치가 왜 필요하고, 실제로 어떤 용어와 과정으로 이루어지는지

## Q1. Git은 무엇을 해 주는 도구일까?

Git은 **버전 관리 시스템**(version control system)이다. 파일이 바뀐 기록을 저장하고 되돌릴 수 있게 해 준다. 수정할 때마다 커밋(commit, "여기까지 저장!" 하고 남기는 스냅샷)을 남겨 두면 과거 시점과 비교하거나 되돌아갈 수 있다.

기록을 시작하는 방법은 두 가지다.

| 명령어 | 하는 일 |
|---|---|
| `git init` | 지금 폴더를 새 Git 저장소로 만든다 (처음 1번만) |
| `git clone <URL>` | 원격 저장소(GitHub 등)를 통째로 복사해 온다 |

## Q2. 파일 하나가 GitHub에 올라가기까지 몇 단계를 거칠까?

`add`, `commit`, `push`를 따로 외우고 있을 때는 세 명령어가 각각 무엇을 어디로 옮기는지 잘 그려지지 않았다. 파일은 작업 폴더에서 GitHub까지 네 곳을 차례로 지나고, 명령어는 그 사이를 옮겨주는 역할이었다. 그림으로 정리하니 훨씬 이해가 잘 됐다.

```mermaid
flowchart LR
    A["Working Directory<br/>(작업 폴더)"] -->|git add| B["Staging Area<br/>(스테이징 영역)"]
    B -->|git commit| C["Local Repository<br/>(로컬 저장소)"]
    C -->|git push| D["Remote Repository<br/>(GitHub)"]
    D -->|git pull| C
```

| 명령어 | 하는 일 |
|---|---|
| `git status` | 지금 뭐가 바뀌었는지, 뭐가 저장 대기 중인지 확인 |
| `git add 파일명` | 파일을 스테이징 영역(커밋 전 담아 두는 장바구니)에 담기 |
| `git commit -m "메시지"` | 담아 둔 것을 하나의 스냅샷으로 저장 |
| `git log` | 지금까지 저장된 커밋 목록 보기 |
| `git push` | 로컬 저장소의 기록을 원격 저장소에 올리기 |
| `git pull` | 원격 저장소의 새 기록을 내 컴퓨터로 받아 오기 |

## Q3. 기록이 한 줄로 이어지면 되는데 왜 갈래를 나눌까?

여기까지는 커밋이 한 줄로 쌓이는 이야기였다. 명령어는 써봤으면서도 정작 명확하지 않았던 것이 브랜치를 "왜 나누는지"였다.

브랜치는 커밋이 이어지는 타임라인에서 갈라져 나온 또 다른 줄기다. 원본(main)을 건드리지 않고 따로 실험하거나 새 기능을 만들 때 쓴다.

```mermaid
flowchart LR
    C1[커밋1] --> C2[커밋2]
    C2 --> C3[main: 커밋3]
    C2 --> D1[feature 브랜치: 커밋A]
    D1 --> D2[커밋B]
```

| 나누면 좋은 점 | 이유 |
|---|---|
| 안전함 | main은 정상 작동 상태로 두고 실험은 별도 브랜치에서 한다 |
| 협업 | 여러 사람이 각자 브랜치에서 동시에 작업할 수 있다 |
| 되돌리기 쉬움 | 실패한 시도는 브랜치째로 버리면 된다 |

브랜치를 설명하는 글에는 아래 용어가 계속 나온다.

| 용어 | 쉬운 설명 |
|---|---|
| main (또는 master) | 기본이 되는 대표 브랜치, 보통 완성된 코드가 있는 곳 |
| checkout / switch | 작업할 브랜치를 바꿔서 그쪽으로 옮겨 가는 것 |
| merge (병합) | 다른 브랜치의 변경 내용을 원래 브랜치에 합치는 것 |
| conflict (충돌) | 같은 부분을 서로 다르게 고쳐서 Git이 어느 걸 써야 할지 못 정하는 상황 |
| HEAD | 지금 내가 보고 있는 위치(커밋)를 가리키는 포인터 |

## Q4. 나눈 브랜치는 어떻게 다시 합칠까?

"언제 합치는지"도 처음에 명확하지 않았던 부분이다. 실제 작업 과정을 순서대로 적어보니, 브랜치에서 작업을 커밋한 다음 main으로 돌아와서 합치는 것이었다.

```bash
# 1. 새 브랜치 만들고 그쪽으로 이동
git branch feature-post
git checkout feature-post
# (또는 한 번에) git checkout -b feature-post

# 2. 그 브랜치에서 작업하고 커밋
git add .
git commit -m "새 글 초안 작성"

# 3. main으로 돌아와서 병합
git checkout main
git merge feature-post
```

## Q5. `git branch`와 `git checkout`은 왜 따로 있을까?

위 과정의 첫 단계에서 처음에 헷갈렸던 부분이다. 새 브랜치에서 작업하려는 것뿐인데 왜 명령어가 둘로 나뉘어 있는지 알 수 없었다.

`branch`는 갈래를 **만들기만** 하고, `checkout`은 그 갈래로 **이동**하는 것이었다. 이 둘을 구분하고 나서야 `checkout -b`가 왜 둘을 합친 단축 명령인지 이해가 됐다.

## 정리

명령어를 개별로 외우던 상태에서, "작업 폴더 → 스테이징 → 로컬 저장소 → 원격 저장소"라는 하나의 흐름과 "브랜치는 그 흐름이 갈라졌다가 다시 합쳐지는 것"이라는 큰 그림으로 이해할 수 있게 됐다. 브랜치를 왜 나누는지도 명확해졌다.

## 더 학습하면 좋은 개념

- **rebase** — 브랜치 기록을 병합 전에 정리하는 또 다른 방법이다. merge와 결과물이 다르게 남기 때문에 언제 어떤 걸 써야 하는지 비교해볼 필요가 있다.
- **pull request (PR)** — GitHub에서 "이 브랜치를 main에 합쳐도 될까요?"라고 리뷰를 요청하는 절차다. 실제 협업에서 merge 전에 거치는 단계라 꼭 익혀야 한다.
- **.gitignore** — 커밋에 포함시키지 않을 파일을 지정하는 설정 파일이다. 저장소를 깔끔하게 유지하는 데 필요하다.
- **git diff** — 수정 전후 내용을 자세히 비교해주는 명령어다. `add`하기 전에 뭐가 바뀌었는지 확인하는 습관을 들이는 데 도움이 된다.

## 참고 자료

- [Git 공식 문서 - Git Basics](https://git-scm.com/book/en/v2/Git-Basics-Getting-a-Git-Repository)
- [Git 공식 문서 - Branches in a Nutshell](https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell)
- [GitHub 공식 문서 - About branches](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-branches)
