---
layout: post
title: "Git & GitHub 개발환경 구축하기"
description: "Windows에 Git을 설치하고 사용자 정보를 설정한 뒤, 연습용 저장소에 첫 push를 하기까지의 과정을 정리했다."
date: 2026-09-24 22:27:00 +0900
categories: dev-setup
learningOrder: 20
mermaid: true
tags:
  - git
  - github
  - git-bash
  - windows
---

개발환경 구축의 첫 번째 단계는 **Git과 GitHub를 사용할 수 있는 환경을 만드는 것**이다. 개발 공부를 시작하면 거의 반드시 만나는 단어인데, 이름이 비슷해서 처음에는 둘이 같은 프로그램처럼 느껴질 수 있다.

이번 글에서는 Git 명령어를 깊게 공부하지 않는다. 목표는 딱 하나, **내 컴퓨터에 Git을 설치하고 GitHub와 실제로 연결해서 코드를 올릴 수 있는 상태를 만드는 것**이다. `branch`, `pull`, `merge`, `PR` 같은 기능은 Git & GitHub 카테고리의 학습 글에서 별도로 다룬다.

## Q1. 파일을 복사해서 보관하면 안 될까?

개발을 하다 보면 하나의 파일을 계속 수정하게 된다. 처음에는 `console.log("Hello");`였던 코드가 `console.log("Hello Git");`이 되고, 다시 기능이 추가된다. 이전 상태를 보관하려고 파일을 직접 복사하기 시작하면 이런 일이 생길 수 있다.

```text
project
project_final
project_final2
project_real_final
project_real_final_last
project_real_final_last2
```

어떤 것이 진짜 최신 파일인지 알기 어려워진다. Git은 이런 문제를 해결하기 위해 사용한다. "로그인 화면 추가 → 버튼 디자인 수정 → 오류 수정"처럼 각 시점의 변경 내용을 기록해두기 때문에, 나중에 무엇을 수정했는지 확인할 수 있다. 이런 종류의 프로그램을 **버전 관리 시스템**(Version Control System)이라고 한다.

## Q2. 그럼 GitHub는 왜 또 필요할까?

Git은 내 컴퓨터에서 동작하는 프로그램이고, Git만 사용해도 변경 기록은 남길 수 있다. 하지만 내 컴퓨터에만 프로젝트가 존재하면 문제가 있다. 컴퓨터가 고장날 수도 있고, 다른 컴퓨터에서 쓰고 싶을 수도 있고, 팀원과 코드를 공유해야 할 수도 있다. 그래서 Git으로 관리하는 프로젝트를 인터넷에 저장하는 서비스가 필요하고, 대표적인 것이 GitHub다.

| 구분 | Git | GitHub |
|---|---|---|
| 종류 | 프로그램 | 웹 서비스 |
| 설치 | 컴퓨터에 설치 | 별도 설치 필요 없음 |
| 주요 역할 | 변경 이력 관리 | 프로젝트 저장 및 공유 |
| 인터넷 | 없어도 사용 가능 | 인터넷 필요 |
| 협업 | 가능 | 협업을 훨씬 편하게 만들어줌 |

같이 나오는 단어도 정리해둔다. **Repository**(저장소, `repo`)는 Git으로 관리하는 하나의 프로젝트 공간이다. 개발 블로그는 `my-blog`, CupPick은 `cup-pick`처럼 프로젝트마다 별도의 저장소로 관리한다. **Local**은 지금 쓰고 있는 내 컴퓨터, **Remote**는 GitHub처럼 인터넷에 있는 원격 저장소다.

```mermaid
flowchart LR
    L["내 컴퓨터<br/>Local Repository"] -->|push| R["GitHub<br/>Remote Repository"]
    R -->|"pull / clone"| L
```

이번 글에서는 먼저 내 컴퓨터에서 GitHub로 파일을 올리는 것까지 진행한다.

## Q3. 설치 화면이 이렇게 많은데 뭘 선택해야 하지?

Windows 기준이다. [Git 공식 사이트](https://git-scm.com/downloads/win)에서 Windows용 최신 안정 버전을 다운로드한다. 파일 이름은 `Git-x.xx.x-64-bit.exe` 같은 형태이고, 버전 번호가 이 글과 다르다고 해서 문제가 있는 것은 아니다.

최근 Windows 컴퓨터는 대부분 64비트다. 확인하고 싶다면 `설정 → 시스템 → 정보`(또는 검색창의 `시스템 정보`)에서 `시스템 종류`를 본다. `64비트 운영 체제`라면 64-bit Git을 설치하면 된다.

설치 파일을 실행하면 "이 앱이 디바이스를 변경하도록 허용하시겠습니까?"라는 창이 나타날 수 있다. 공식 설치 파일을 받았다면 `예`를 선택한다. 그다음부터 생각보다 많은 선택 화면이 나와서, 처음 보면 "뭘 선택해야 하지?" 싶을 수 있다. 대부분은 기본 설정 그대로 두어도 된다. 화면과 문구는 설치 버전에 따라 다르고, 안 보이는 옵션은 그냥 넘어가면 된다.

| 화면 | 선택 | 이유 |
|---|---|---|
| 설치 위치 | 기본값 `C:\Program Files\Git` | 특별한 이유가 없다면 바꾸지 않는다 |
| Select Components | 기본값 | Git Bash, Git GUI 등 필요한 구성요소가 함께 설치된다 |
| Start Menu Folder | 기본값 | 바꿀 필요가 없다 |
| 기본 편집기 | 익숙한 편집기 또는 기본값 | 아래 설명 |
| 기본 branch 이름 | `Override the default branch name for new repositories` → `main` | GitHub에서 현재 `main`을 많이 쓴다. `git init`한 저장소가 `main`으로 시작한다 |
| **PATH** | `Git from the command line and also from 3rd-party software` | 아래 설명 |
| SSH | `Use bundled OpenSSH` | Windows의 별도 OpenSSH를 관리하고 있지 않다면 기본값 |
| HTTPS 통신 | 기본값 | 특별한 목적이 없다면 가장 안전하다 |
| 줄바꿈 | 기본값 | Windows와 Linux/macOS의 줄바꿈 차이를 Git이 처리하도록 되어 있다 |
| Git Bash 터미널 | 기본값 | |
| `git pull` 동작 | 기본값 | 아직 `merge`, `rebase`를 배우지 않았다면 그대로 둔다 |
| Credential Manager | 선택된 상태로 유지 | GitHub에 HTTPS로 로그인할 때 쓴다 |

**기본 편집기**는 commit 메시지를 편집하는 경우처럼 특정 상황에서 Git이 여는 텍스트 편집기다. Vim이 기본으로 선택되어 있을 수 있는데, Vim을 처음 쓰면 저장하거나 종료하는 방법부터 낯설다. 이후 VS Code를 설치하면 나중에 바꿀 수도 있으므로, 이 단계 때문에 설치를 멈출 필요는 없다.

**PATH**는 이 과정에서 중요한 부분이다. 위 옵션으로 두면 Git Bash뿐 아니라 Command Prompt, PowerShell, VS Code Terminal에서도 Git 명령어를 사용할 수 있다. 마지막까지 확인하고 `Install`, 끝나면 `Finish`를 누른다.

## Q4. 정말 설치된 게 맞을까?

설치 자체는 끝났지만 아직 끝난 것이 아니다. 정상적으로 설치되었는지 반드시 확인한다. Windows 검색창에서 `Git Bash`를 찾아 실행하면 어두운 배경의 창이 나타난다. 처음 보면 조금 낯설 수 있지만 결국 **명령어를 입력하는 터미널**이다.

```bash
git --version
```

`git version 2.xx.x.windows.x`와 비슷하게 나오면 설치된 것이다. 만약 `git: command not found`나 `'git'은 내부 또는 외부 명령...` 같은 메시지가 나온다면 PATH 설정에 문제가 있을 수 있다.

1. 터미널을 완전히 종료하고 다시 실행한다. Git 설치 전부터 열려 있던 터미널은 새 PATH 설정을 바로 인식하지 못할 수 있다.
2. 그래도 안 되면 Git을 다시 설치하면서 PATH 단계에서 `Git from the command line and also from 3rd-party software`와 비슷한 옵션이 선택되어 있는지 확인한다.

## Q5. 이름과 이메일은 왜 설정할까?

Git은 commit을 남길 때 **누가 이 변경 내용을 기록했는지**를 함께 저장한다. 그래서 사용자 이름과 이메일을 먼저 설정한다.

```bash
git config --global user.name "eunjung01230"
git config --global user.email "example@gmail.com"
```

이름은 꼭 실명일 필요는 없다. 다만 GitHub에서 활동 기록을 관리할 생각이라면 계속 사용할 이름을 정해두는 것이 좋다. 나는 GitHub 사용자 이름을 예로 들었다.

이메일은 조금 더 중요하다. commit 기록과 GitHub 계정을 연결하고 싶다면 **GitHub 계정에 등록된 이메일**을 사용하는 것이 좋다. 이메일 공개 여부가 신경 쓰인다면 GitHub의 이메일 개인정보 설정을 확인하고, GitHub에서 제공하는 `noreply` 이메일을 사용할 수도 있다.

`--global`은 현재 컴퓨터에서 사용하는 Git의 전체 기본 설정이라는 의미다. `project-a`, `project-b`, `project-c`가 모두 같은 사용자 정보를 쓰게 된다. 특정 프로젝트만 다른 이메일을 쓰도록 별도 설정도 가능하지만, 개인 컴퓨터에서 혼자 공부하는 단계라면 `--global`로 시작하면 된다.

값을 빼고 실행하면 설정된 내용이 출력된다. 전체 설정에서는 `user.name=...`과 `user.email=...` 항목을 찾으면 된다.

```bash
git config --global user.name
git config --global user.email
git config --list
```

## Q6. 여기까지 했으면 GitHub와 연결된 걸까?

아직 아니다. Git 설치와 GitHub 로그인은 다른 작업이다. 지금은 내 컴퓨터 쪽 준비만 끝났으므로 이제 GitHub 쪽을 준비한다.

GitHub에 로그인한다. 계정이 없다면 회원가입을 먼저 한다. 주소가 `github.com/eunjung01230`이라면 `eunjung01230` 부분이 **Username**이고, Repository 주소에서도 계속 사용된다. 그다음 `New repository` 또는 `New` 버튼으로 연습용 Repository를 만든다.

- **이름**: `git-test`나 `dev-setup-test`처럼 자유롭게 정한다. 이 글에서는 `git-test`로 한다.
- **공개 범위**: Public은 다른 사람도 볼 수 있어 오픈소스나 포트폴리오에, Private은 허용된 사용자만 볼 수 있어 공개하면 안 되는 프로젝트에 쓴다. 단순한 연습용이라면 어느 쪽이든 상관없다.
- **README, .gitignore, License**: 모두 자동 생성하지 않는다.

README를 함께 만들 수도 있지만, 이번에는 **내 컴퓨터에서 먼저 프로젝트를 만들고 GitHub로 push하는 과정**을 연습한다. 그래서 학습을 단순하게 하기 위해 빈 Repository로 만든다. 만들고 나면 GitHub가 Git 연결 방법을 안내하는 화면을 보여준다.

## Q7. 파일을 만들면 Git에 바로 기록될까?

이제 Git Bash로 돌아와 연습할 폴더와 파일을 만든다.

```bash
cd ~/Desktop
mkdir git-test
cd git-test
pwd
echo "# Git Test" > README.md
ls
```

`pwd`는 현재 위치를, `ls`는 폴더 안의 파일을 보여준다. 경로의 마지막이 `git-test`인지, `README.md`가 보이는지 확인한다. Git 명령어는 **현재 어느 폴더에 있는지**가 굉장히 중요하다. 잘못된 폴더에서 실행하면 엉뚱한 프로젝트를 Git 저장소로 만들 수도 있다.

지금 `git-test`는 그냥 일반 폴더다. `git init`을 실행해야 Git이 관리하는 Repository가 된다.

```bash
git init
git status
```

`git init`은 내부에 `.git`이라는 숨김 폴더를 만들고 여기에서 변경 기록을 관리한다. 내용을 잘 모르는 상태에서 직접 수정하거나 삭제하지 않는 것이 좋다. `git status`를 실행하면 README.md가 아직 기록되지 않은 파일로 표시된다. 파일은 존재하지만 Git 기록에는 들어가지 않은 상태다.

즉 파일을 만든다고 바로 기록되는 것이 아니다. 이번 기록에 포함할 파일을 고르고(`add`), 하나의 기록으로 저장하는(`commit`) 단계를 거친다.

```bash
git add README.md
git status
git commit -m "first commit"
git branch
```

변경된 파일을 모두 추가하고 싶다면 `git add .`도 많이 사용한다. 여기서 `.`은 현재 위치를 의미한다. `add` 뒤에 다시 `git status`를 보면 commit할 준비가 된 상태로 바뀌어 있다.

`-m` 뒤에는 어떤 작업인지 설명하는 메시지를 적는다. 실제 프로젝트에서는 "로그인 기능 추가", "버튼 오류 수정"처럼 무엇을 변경했는지 이해할 수 있게 쓰는 것이 좋다.

`git branch`에서 `* main`이 보이면 된다. 다른 이름이라면 `git branch -M main`으로 맞출 수 있다. branch는 지금은 "Git 프로젝트 안에서 현재 작업하는 기본 작업 공간" 정도로 이해하면 충분하다.

## Q8. commit했으니 GitHub에도 올라갔을까?

매우 많이 헷갈리는 부분이다. commit은 기본적으로 Local Git 기록이고, **push를 해야 GitHub에 올라간다.**

```mermaid
flowchart LR
    A["파일 수정"] -->|git add| B["기록할 파일 선택"]
    B -->|git commit| C["Local에 기록"]
    C -->|git push| D["GitHub에 업로드"]
```

먼저 GitHub Repository 주소를 등록한다. `https://github.com/사용자이름/git-test.git` 형태인데 각자 다르므로, 예제 주소를 그대로 쓰지 말고 자신의 Repository에서 직접 복사하는 것이 가장 안전하다.

```bash
git remote add origin https://github.com/사용자이름/git-test.git
git remote -v
```

`origin`은 특별한 GitHub 기능 이름처럼 보이지만, 원격 Repository에 붙인 **별명**이다. 기본 원격 저장소를 이렇게 부르는 관례가 있다. `git remote -v`에 다음처럼 `fetch`와 `push` 주소가 보이면 등록된 것이다.

```text
origin  https://github.com/사용자이름/git-test.git (fetch)
origin  https://github.com/사용자이름/git-test.git (push)
```

여기까지도 주소만 등록했을 뿐 파일을 올린 것은 아니다. 이제 첫 push를 한다.

```bash
git push -u origin main
```

명령어가 길어 보이지만 나눠보면 어렵지 않다. Local의 commit을(`git push`) origin이라는 원격 저장소의(`origin`) main branch로(`main`) 보낸다는 뜻이다. `-u`는 Local의 `main`과 Remote의 `main`을 연결해서, 이후에는 상황에 따라 `git push`만으로도 올릴 수 있게 해준다.

## Q9. 로그인 창이 나오는데 비밀번호를 입력하면 될까?

처음 push하면 브라우저가 열리면서 GitHub 로그인 화면이 나타날 수 있다. 다른 사람이 내 Repository 주소만 안다고 해서 프로젝트를 마음대로 수정하면 큰 문제가 된다. 그래서 GitHub는 push하려는 사람이 정말 권한을 가진 사용자인지 확인한다.

예전 자료를 보면 터미널에 Username과 Password를 입력하라고 설명하는 글이 있을 수 있다. 하지만 현재 GitHub의 HTTPS Git 작업에서는 계정 비밀번호를 그대로 쓰지 않는다. 설치할 때 유지한 **Git Credential Manager**가 브라우저 로그인으로 인증을 처리해준다. 자신의 계정이 맞는지 확인하고 인증하면, 이후에는 인증 정보가 관리되어 매번 반복하지 않을 수 있다.

다른 방법도 있었지만 이번에는 다음 기준으로 골랐다.

| 방식 | 특징 | 이번 글에서는 |
|---|---|---|
| HTTPS + Credential Manager | `https://github.com/username/repository.git`. 브라우저 로그인으로 인증 | 처음 시작하기 비교적 편해서 사용 |
| HTTPS + Personal Access Token | 토큰을 따로 만들어 사용 | 다루지 않음 |
| SSH | `git@github.com:username/repository.git`. 공개키와 개인키를 만들고 공개키를 GitHub에 등록 | 자주 쓰면 편리하지만, 설치 단계에서 한꺼번에 배우면 복잡할 수 있어 나중으로 |

push가 성공했다면 GitHub Repository 페이지를 새로고침한다. `README.md`와 `first commit` 메시지가 보이면 **Git과 GitHub 연결이 완료된 것**이다. 터미널에서 `git status`를 실행해 `nothing to commit, working tree clean`이 나오면 추가로 기록할 변경 사항이 없다는 뜻이다.

## Q10. 터미널을 끄거나 파일을 지우면 어떻게 될까?

Git Bash를 껐다가 다시 켜도 기록은 사라지지 않는다. 창 안에 임시로 저장되는 것이 아니라 Repository의 `.git`에 저장되기 때문이다. 재부팅한 뒤에도 프로젝트 폴더로 이동해서 `git status`를 실행하면 된다.

그렇다고 GitHub에 올렸으니 컴퓨터 파일을 지워도 된다고 생각하는 것은 좋지 않다. 어느 정도 백업 역할은 하지만, Git과 GitHub를 단순한 파일 백업 서비스로만 보면 안 된다. 실제 개발에서는 Local, Git 기록, Remote Repository를 함께 사용한다. 새로운 컴퓨터에서는 `clone`으로 다시 가져올 수 있고, 이후 글에서 다룬다.

처음에 자주 하는 실수는 이 정도로 모인다.

| 실수 | 확인할 것 |
|---|---|
| 현재 폴더를 확인하지 않고 `git init` 실행 | `pwd`로 위치를, `git status`로 저장소 상태를 먼저 본다 |
| 예제의 Repository 주소를 그대로 사용 | `git remote -v`에 내 주소가 있는지 본다 |
| `add` 없이 commit | 수정 → add → commit 순서 |
| commit만 하고 GitHub에 올라갔다고 생각 | push까지 했는지 확인 |
| GitHub에 파일이 안 보이는데 push 결과를 안 봄 | 터미널의 push 결과 → `git status` → `git branch` → `git remote -v` 순서로 확인 |

## 정리

- [ ] Git Bash가 실행되고 `git --version`이 출력된다
- [ ] `user.name`과 `user.email`을 설정했다
- [ ] GitHub에 로그인하고 Repository를 만들었다
- [ ] `git init` → `git add` → `git commit`을 했다
- [ ] `git remote -v`에 `origin` 주소가 보인다
- [ ] `git push`에 성공했고 GitHub에서 파일을 확인했다

Git을 처음 시작하면 명령어가 많아 보여 어렵게 느껴진다. 지금은 전부 외우기보다 **수정한다 → 선택한다 → 기록한다 → GitHub로 보낸다**는 흐름을 이해하는 것이 더 중요하다. 반복해서 사용하다 보면 익숙해진다.

다음 Dev Setup에서는 commit, push, pull을 버튼으로 할 수 있는 **SourceTree를 설치하고 GitHub Repository와 연결**한다. 그렇다고 Git Bash가 필요 없어지는 것은 아니다. SourceTree는 화면을 제공할 뿐 실제 핵심은 Git이고, 명령어를 알고 있으면 SourceTree에서 어떤 동작이 일어나는지도 이해하기 쉬워진다.
