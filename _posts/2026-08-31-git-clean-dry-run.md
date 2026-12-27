---
layout: post
title: "AI가 만든 파일을 한 번에 지워도 될까? — git clean은 먼저 보기만"
description: "git clean이 지운 파일은 Git으로 되돌릴 수 없다. -n, -d, -x가 고르는 범위를 비교하고 지우기 전 순서를 정했다."
date: 2026-08-31 22:30:00 +0900
categories: git
learningOrder: 25
tags:
  - git
  - git-clean
  - untracked
---

실습 자료에 이런 문장이 있었다. "나중에 AI가 파일을 잔뜩 만들어 놨을 때 어느 명령을 써야 하는지가 여기서 갈립니다." 무슨 말인지 몰라 ChatGPT에 아주 쉽게 설명해 달라고 했다.

## Q1. restore로 되돌리면 되지 않을까?

`git restore`는 Git이 알고 있는 파일을 예전 모습으로 돌린다. 새로 생긴 파일은 돌아갈 예전 모습이 없다.

| 하고 싶은 일 | 명령 |
|---|---|
| 고친 파일을 되돌린다 | `git restore` |
| 새로 생긴 파일을 지운다 | `git clean` |

그래서 반대도 성립한다. 글을 쓰며 기존 파일을 고친 뒤 `git clean -fd`를 실행했는데 고친 내용은 그대로 남아 있었다.

## Q2. 그냥 git clean만 치면?

```text
fatal: clean.requireForce is true and -f not given: refusing to clean
```

거절한다. 지우라는 뜻의 `-f`나, 보기만 하겠다는 `-n`을 붙여야 한다. 한 번 더 생각하게 하는 장치다.

## Q3. 무엇이 지워지는지 어떻게 알까?

새 파일 하나, 새 폴더 하나, `.gitignore`에 적어 둔 로그 파일 하나를 만들고 비교했다.

| 명령 | 지워질 것 |
|---|---|
| `git clean -n` | `new.txt` |
| `git clean -nd` | `new.txt`, `out/` |
| `git clean -ndx` | `new.txt`, `out/`, **`x.log`** |

- `-n`은 보기만 한다. `-f`가 진짜로 지운다.
- `-d`를 붙여야 폴더까지 본다.
- `-x`는 `.gitignore`에 적은 것까지 고른다.

## Q4. -x는 왜 특히 조심해야 할까?

`.gitignore`에는 버려도 되는 파일만 있는 것이 아니다. 비밀번호를 담은 `.env`처럼 **일부러 Git에 올리지 않은 파일**도 있다. `-x`는 이것도 지운다. Git에 기록이 없으니 되돌릴 곳도 없다.

`git clean`으로 지운 파일은 `git restore`로도, 이전 커밋으로도 돌아오지 않는다. 커밋한 적이 없기 때문이다.

## Q5. 그럼 어떤 순서로 할까?

1. `git status`로 새 파일을 본다.
2. 남길 파일은 먼저 `git add`한다. 담아 둔 파일은 `clean`이 건드리지 않는다.
3. `git clean -nd`로 지워질 목록을 읽는다.
4. 목록이 맞을 때만 `git clean -fd`를 실행한다.

작업을 맡기기 **전에 커밋해 두면** 더 쉽다. 무엇이 새로 생겼는지가 분명해진다.

## 정리

| 옵션 | 뜻 |
|---|---|
| `-n` | 보기만 |
| `-f` | 진짜 지움 |
| `-d` | 폴더까지 |
| `-x` | 무시하던 파일까지, 웬만하면 쓰지 않는다 |

커밋한 것을 되돌리는 방법은 [충돌과 되돌리기 글]({{ site.baseurl }}{% post_url 2026-12-11-git-conflict-and-undo %})에 따로 정리했다.
