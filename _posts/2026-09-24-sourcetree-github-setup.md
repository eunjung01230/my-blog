---
layout: post
title: "SourceTree 설치하고 GitHub 연결하기"
description: "Git Bash에서 하던 stage, commit, push가 SourceTree의 어느 화면과 버튼에 해당하는지 짝지어 정리했다."
date: 2026-09-24 22:33:00 +0900
categories: dev-setup
learningOrder: 30
mermaid: true
tags:
  - sourcetree
  - git
  - github
  - git-gui
---

앞선 글에서는 Git을 설치하고 GitHub Repository를 만든 뒤, Git Bash에서 `git add`, `git commit`, `git push`를 직접 입력해 파일을 GitHub에 올려봤다. 그런데 Git을 처음 사용할 때는 이 과정 자체보다 명령어가 더 어렵게 느껴질 수 있다. 현재 어떤 branch에 있는지, 어떤 파일이 변경됐는지, commit이 어디까지 올라갔는지를 터미널의 글자를 보고 판단해야 한다.

Git을 제대로 배우려면 결국 명령어의 의미를 알아야 한다. 하지만 Git에는 명령어만 있는 것은 아니다. 상태를 화면으로 보여주고 버튼으로 조작할 수 있게 해주는 **Git GUI 프로그램**도 있고, 그중 하나가 **SourceTree**다.

이번 글의 목표는 단순히 SourceTree를 설치하는 것이 아니다. **Git Bash에서 했던 Git 작업이 SourceTree에서는 어떻게 보이는지 연결해서 이해하는 것**이 목표다.

## Q1. SourceTree를 쓰면 Git을 몰라도 될까?

SourceTree는 Atlassian에서 제공하는 Git GUI 클라이언트다. [Atlassian 역시](https://www.sourcetreeapp.com/) Windows와 macOS에서 사용할 수 있는 Git GUI 클라이언트로 소개하고 있다.

GUI(Graphical User Interface)는 버튼, 메뉴, 창을 보면서 조작하는 방식이다. 파일을 마우스 오른쪽 버튼으로 눌러 삭제하는 것이 GUI다. 반대로 터미널에 명령어를 입력하는 방식은 CLI(Command Line Interface)라고 한다. Git도 똑같이 두 가지 방식으로 쓸 수 있다.

```mermaid
flowchart LR
    A["Git Bash (CLI)"] --> G["Git"]
    B["SourceTree (GUI)"] --> G
    G --> L["Local Repository (.git)"]
    L -->|push| R["GitHub (Remote)"]
    R -->|pull| L
```

그림에서 보듯 SourceTree가 Git을 대신하는 것은 아니다. 실제 버전 관리는 Git이 담당하고, SourceTree는 그 Git을 조작하는 프로그램이다. SourceTree가 없어도 Git은 사용할 수 있지만, SourceTree가 동작하려면 사용할 Git이 필요하다. 01편에서 Git을 먼저 설치한 이유도 이 때문이다.

그래서 Git을 공부할 필요가 없어지는 것도 아니다. Commit, Push, Fetch, Merge 버튼이 무엇을 하는지 모르면 결국 문제가 발생했을 때 해결하기 어렵다. Push 버튼도 결국 `git push`와 연결된다. 이 시리즈에서는 **Git 개념을 이해하고, SourceTree로 화면에서 확인하는** 방식으로 진행한다.

## Q2. Git Bash로 충분한데 굳이 왜 설치할까?

가장 큰 장점은 Git의 현재 상태를 눈으로 확인하기 쉽다는 것이다.

- **변경된 파일**: `README.md`, `app.js`, `style.css`가 수정됐다면 `git status`를 입력하지 않아도 목록이 화면에 표시된다.
- **바뀐 코드**: 파일을 선택하면 `console.log("Hello");`가 `console.log("Hello Git");`으로 바뀐 것처럼 이전 코드와 현재 코드의 차이, 즉 **diff**를 비교해서 볼 수 있다.
- **Commit 기록**: "회원가입 기능 추가 → 로그인 기능 추가 → 로그인 오류 수정"처럼 쌓인 기록을 Git Bash에서도 확인할 수 있지만, SourceTree는 commit 그래프로 흐름을 보여준다.
- **Branch 구조**: `main`에서 `feat/login`, `feat/signup`, `fix/header`처럼 갈라진 작업을 화면에서 확인할 수 있다.

초보자에게는 특히 이 시각적인 부분이 Git 구조를 이해하는 데 도움이 된다. Git Bash를 버리는 것이 아니라 Git을 사용할 수 있는 방법이 하나 더 생기는 것이다.

## Q3. 어떻게 설치하고, System Git과 Embedded Git 중 무엇을 고를까?

설치하기 전에 앞선 글에서 설치한 Git과 사용자 정보가 정상인지 Git Bash에서 다시 확인한다. `git version 2.xx.x.windows.x`와 설정해둔 이름, 이메일이 출력되면 된다.

```bash
git --version
git config --global user.name
git config --global user.email
```

SourceTree를 사용한다고 해서 이 설정이 사라지는 것은 아니다. 같은 컴퓨터의 Git을 사용한다면 Git Bash에서 설정한 환경을 함께 쓰게 된다.

1. [공식 Atlassian SourceTree 사이트](https://www.sourcetreeapp.com/)에서 Windows용 설치 파일을 다운로드한다. 검색하면 여러 다운로드 사이트가 나타날 수 있지만, 버전이 오래됐거나 파일이 변조됐을지 모르는 비공식 사이트를 굳이 사용할 이유가 없다.
2. 설치 파일을 실행한다. Windows 보안 창이 나타나면 게시자와 파일 출처를 확인한 뒤 진행한다.
3. 약관 동의나 Atlassian 계정과 관련된 화면이 나타날 수 있다. 버전에 따라 구성이 다르므로 실제 화면의 안내를 따른다. [Atlassian 공식 설치 안내](https://confluence.atlassian.com/get-started-with-sourcetree/install-sourcetree-847359094.html)에서도 설치 프로그램을 실행하고 초기 설정을 진행하도록 안내한다.
4. 사용할 Git을 고르는 화면이 나오면 아래 표를 보고 선택한다.
5. 설치를 마치고 실행하면 Repository를 추가할 수 있는 초기 화면이 나타난다.

| 선택지 | 뜻 |
|---|---|
| System Git | 이미 내 Windows에 설치되어 있는 Git. 보통 `C:\Program Files\Git` |
| Embedded Git | SourceTree가 자체적으로 포함하거나 관리하는 Git |

초보자 입장에서는 둘 다 Git이기 때문에 헷갈릴 수 있다. 이번 시리즈에서는 01편에서 이미 Git을 설치했기 때문에, 가능하면 **System Git**을 쓰는 흐름으로 진행한다. [Atlassian 문서](https://support.atlassian.com/sourcetree/kb/using-embedded-git-or-system-git-in-sourcetree/)에도 시스템에 설치된 Git을 찾아 사용하도록 구성할 수 있다는 설명이 있다.

설치가 끝났다면 확인할 것은 세 가지다. Git이 정상적으로 연결되어 있는가, GitHub 계정이 연결되어 있는가, Repository를 SourceTree에서 열 수 있는가. 이 순서대로 진행한다.

먼저 `Tools → Options`의 Git 관련 설정에서 SourceTree가 사용하는 Git 버전이나 위치를 확인한다. 앞서 설치한 Git이 잡혀 있다면 변경할 필요가 없다.

## Q4. 계정이 두 개 나오는데 어떤 계정을 연결할까?

SourceTree를 처음 사용하면 Atlassian 계정과 GitHub 계정이 함께 등장해서 헷갈릴 수 있다. 둘은 같은 것이 아니다. Atlassian은 SourceTree를 만든 회사이고, 초기 설정이나 Atlassian 서비스에서 그 계정을 쓸 수 있다. GitHub는 Repository를 저장하는 별도 서비스다. 지금 연결하려는 것은 `github.com/eunjung01230` 같은 **GitHub 계정**이다.

| 계정 | 무엇인가 | 쓰는 곳 |
|---|---|---|
| Atlassian | SourceTree를 만든 회사의 계정 | 초기 설정이나 Atlassian 서비스 |
| GitHub | Repository를 저장하는 별도 서비스의 계정 | 지금 연결하려는 것 |

Git과 SourceTree만 연결했다고 GitHub Repository 목록이 자동으로 나타나지는 않는다. [Atlassian 공식 가이드](https://confluence.atlassian.com/get-started-with-sourcetree/connect-your-bitbucket-or-github-account-847359096.html)도 원격 Repository를 추가하려면 GitHub나 Bitbucket 같은 호스팅 계정을 연결하도록 안내하고 있다.

1. 설정 화면에서 `Accounts`를 찾고 `Add`를 누른다.
2. Host에서 `GitHub`를 선택한다. Bitbucket 등 다른 선택지도 나올 수 있다.
3. 인증 방식(Authentication)은 기본값을 우선 사용하고, 연결 방식은 `HTTPS`로 한다.
4. `Connect Account` 또는 비슷한 버튼을 누른다. 기본 브라우저가 열릴 수 있다.
5. 브라우저에서 GitHub에 로그인한다. 이미 로그인되어 있다면 권한 확인 화면이 바로 나타날 수도 있다.
6. 서비스 이름과 요청 내용을 확인하고 승인한 뒤 SourceTree로 돌아온다.
7. Accounts 목록에 Host `GitHub`와 내 계정이 표시되는지 확인한다.

Authentication은 우리말로 인증이다. GitHub Repository에는 아무나 코드를 올릴 수 있으면 안 되기 때문에, SourceTree에서 접근하려고 하면 정말 이 계정의 주인이 맞는지 GitHub가 확인하는 것이다.

이 과정에서 **OAuth**라는 단어가 나올 수 있다. 처음 보면 어려워 보이지만, SourceTree 안에 GitHub 비밀번호를 직접 입력하는 대신 브라우저에서 GitHub가 나를 확인하고 접근 권한을 허용해주는 방식이라고 생각하면 된다. 특별한 이유가 없다면 SourceTree가 제공하는 기본 인증 방식을 그대로 쓰는 것이 편하다.

```mermaid
sequenceDiagram
    participant S as SourceTree
    participant B as 브라우저
    participant G as GitHub
    S->>B: 로그인 화면 열기
    B->>G: 로그인과 권한 승인
    G-->>S: 접근 권한 허용
```

HTTPS와 SSH 중에서는 앞선 글과 같은 HTTPS로 진행한다. `https://github.com/username/repository.git` 형태이고 Credential Manager나 브라우저 인증과 함께 쓰기 편하다. SSH(`git@github.com:username/repository.git`)는 SSH Key를 생성하고 GitHub에 등록하는 과정이 별도로 필요해서, 아직 설정하지 않았다면 HTTPS를 쓰면 된다.

개인, 학교, 개발용처럼 GitHub 계정이 여러 개라면 어떤 계정에 연결하고 있는지 특히 주의한다. 잘못 연결하면 나중에 "왜 이 저장소가 안 보이지?", "왜 push 권한이 없다고 하지?" 같은 상황이 생길 수 있다.

## Q5. 계정을 연결했는데 왜 프로젝트가 내 컴퓨터에 없을까?

이 부분도 자주 헷갈린다. 계정 연결은 SourceTree가 내 GitHub 계정에 **접근할 수 있다**는 의미이지, 모든 Repository가 자동으로 다운로드된다는 뜻이 아니다. 실제로 프로젝트를 쓰려면 상황에 맞게 열어야 한다.

| GitHub | 내 컴퓨터 | 할 일 |
|---|---|---|
| 있음 | 있음 | 기존 폴더를 `Add` 또는 `Add Working Copy`로 추가 |
| 있음 | 없음 | `Clone` 또는 `Clone from URL`로 복제 |

앞선 01편에서 `git-test`를 직접 만들었기 때문에 이번에는 첫 번째 방법으로 한다. SourceTree 초기 화면에서 `Add`를 찾고 `git-test`를 선택한다. 이때 파일 하나가 아니라 **Repository 폴더 자체**를 선택한다. 모든 폴더를 추가할 수 있는 것은 아니고, `git init`으로 만들어진 `.git`이 있어야 Git Repository로 인식한다. `.git`은 숨김 폴더이므로 탐색기에서는 보이지 않을 수 있다.

Repository를 열면 버튼과 메뉴가 많아서 복잡하게 느껴질 수 있다. 모든 기능을 지금 알아야 하는 것은 아니므로 Git Bash에서 했던 일이 어디에 보이는지만 찾아본다.

- **File Status**: 현재 변경된 파일. `git status`와 연결해서 생각하면 쉽다.
- **History / Log**: 앞서 만든 `first commit`이 보여야 한다.
- **Branches**: `main`이 보인다. `git branch`와 비슷하다.
- **Remotes**: `origin`이 보인다. 앞에서 `git remote add origin ...`을 했기 때문에 생긴 이름이다.

즉 SourceTree가 새로운 기록을 만든 것이 아니라 **기존 Git Repository에 있던 내용을 읽어서 보여주는 것**이다. `origin`도 GitHub 자체를 뜻하는 특별한 명령어가 아니라, GitHub의 `git-test` Repository에 내가 붙인 이름이라고 연결해서 이해하면 된다.

`origin` 설정을 열면 URL도 볼 수 있다. Git Bash의 `git remote -v` 결과와 같은 주소인지, 내가 만든 Repository가 맞는지 비교한다. 주소가 잘못되어 있으면 엉뚱한 Repository로 push할 수 있다.

## Q6. 새 컴퓨터라서 아무것도 없다면 ZIP으로 받아도 될까?

GitHub에는 `cup-pick`이 있는데 새 PC에는 없다고 해보자. 이때 사용하는 것이 **Clone**이다. [SourceTree 시작 가이드](https://confluence.atlassian.com/get-started-with-sourcetree/clone-a-remote-repository-847359098.html)에서도 Remote Repository의 복사본을 만들 때 Clone을 사용한다.

GitHub에는 ZIP으로 다운로드하는 기능도 있다. 하지만 ZIP은 현재 파일을 내려받는 것에 가깝고, Clone은 Git 기록과 Remote 설정까지 함께 가져온다. 앞으로 계속 개발할 프로젝트라면 Clone해서 사용하는 것이 자연스럽다. `Clone` 메뉴에서는 두 가지를 입력한다.

| 항목 | 의미 | 예 |
|---|---|---|
| Source URL | 어디에서 가져올까? | `https://github.com/사용자이름/git-test.git` |
| Destination Path | 내 컴퓨터 어디에 저장할까? | `C:\Users\사용자이름\Documents\git-test` |

끝나면 폴더가 만들어지고 SourceTree에도 등록된다. 다만 이미 `C:\projects\cup-pick`이 있는데 또 Clone하면 `cup-pick`, `cup-pick2`, `cup-pick-new`처럼 복사본이 생겨 혼란스러워질 수 있다. 먼저 기존 Repository가 있는지 확인하고, 있다면 추가하는 방식을 쓴다.

새 PC에서의 전체 순서는 이렇다. Git 설치 → `git --version` 확인 → `user.name`·`user.email` 설정 → SourceTree 설치 → Git 확인 → GitHub 계정 연결 → Clone → Repository 열기 → GitHub 연결 확인.

## Q7. 정말 연결됐는지 어떻게 확인할까?

파일을 하나 수정해서 GitHub까지 보내본다. `git-test`의 `README.md`를 메모장이나 다른 편집기로 열고 `SourceTree 연결 테스트` 한 줄을 추가한 뒤 저장한다.

```mermaid
flowchart LR
    A["README 수정"] --> B["File Status (Unstaged)"]
    B --> C["Diff 확인"]
    C --> D["Stage (Staged)"]
    D --> E["Commit (Local에 기록)"]
    E --> F["Push (GitHub에 전송)"]
```

1. **변경 확인**: File Status에 `README.md`가 나타나는지 본다. 나타난다면 SourceTree가 변경 사항을 정상적으로 감지하고 있는 것이다.
2. **Diff 확인**: 파일을 선택해 추가한 줄이 표시되는지 본다.
3. **Stage**: 체크박스나 Stage 버튼으로 옮긴다. `git add README.md`와 같은 역할이다.
4. **Commit**: `docs: update README` 같은 메시지를 쓰고 Commit 버튼을 누른다.
5. **Push**: 상단의 Push를 누르고 Remote `origin`, Local branch `main`, Remote branch `main`인지 확인한 뒤 진행한다.
6. **GitHub 확인**: `git-test`를 새로고침해 추가한 내용과 commit 메시지가 보이는지 확인한다.

Unstaged와 Staged는 처음에는 무슨 뜻인지 이해하기 어렵지만 Git Bash와 연결하면 쉽다. 수정했지만 아직 `git add`하지 않은 상태가 Unstaged, `git add`를 해서 다음 commit에 포함할 준비가 된 상태가 Staged다.

Stage할 때의 버튼 모양이나 위치는 버전에 따라 다를 수 있지만 하는 일은 같다. SourceTree는 이 두 상태를 화면으로 나눠 보여준다.

앞선 글에서 다뤘던 부분은 SourceTree에서도 똑같다. **Commit 버튼을 눌렀다고 GitHub에 올라간 것은 아니다.** Commit은 Local 기록이고 Push가 전송이다.

GUI만 보고 끝내지 않고 Git Bash에서도 같은 Repository를 확인한다.

```bash
git status
git branch
git remote -v
git log --oneline
```

`git log --oneline`에는 `a1b2c3d docs: update README`처럼 SourceTree에서 만든 commit이 나온다. 앞의 문자열은 각 commit을 구분하는 식별값이라 commit마다 다르다. 반대로 Git Bash에서 만든 commit도 SourceTree에 나타난다. 둘 다 같은 Git Repository를 보고 있기 때문이다.

## Q8. 버튼이 편한데 그냥 누르면 안 될까?

GUI 도구의 단점 중 하나는 버튼을 쉽게 누를 수 있다는 점이다. 버튼 하나만 수정했다고 생각했는데 실제로는 `app.js`, `style.css`, `.env`, `config.json`이 모두 변경되어 있을 수 있다. 그 상태로 전부 commit하면 원하지 않는 파일까지 기록에 들어간다. 그래서 누르기 전에 최소한 세 가지를 확인한다.

1. **현재 어떤 Repository인가?** `cup-pick`인지, `my-blog`인지, 학교 과제인지 본다.
2. **현재 어떤 Branch인가?** `main`인지, `develop`인지, 내 feature branch인지 본다. 개인 연습이라면 `main`에서 바로 작업해도 되지만, 팀 프로젝트에서는 보통 `feat/login` 같은 별도 branch에서 작업하고 Pull Request로 합친다.
3. **어떤 파일을 Commit하는가?** `.env` 같은 민감한 파일이나 큰 파일이 섞이지 않았는지 File Status와 diff로 확인한다.

특히 `Reset`, `Discard`, `Force Push`, `Rebase`는 작업 내용에 영향을 줄 수 있으므로 의미를 이해한 뒤 사용한다.

연결 문제를 질문하려고 화면을 캡처할 때도 조심한다. Access Token, SSH Private Key, 비밀번호, 인증 코드, Secret이 포함되어 있지 않은지 먼저 확인한다. Private Repository나 회사 내부 주소도 공유에 주의한다.

## Q9. Repository가 안 보이거나 화면이 다르면?

**Repository가 안 보일 때**는 먼저 GitHub 웹사이트에서 실제로 내 계정에 보이는지 확인하고, 그다음 SourceTree에 연결한 계정이 맞는지 본다. SourceTree에는 계정 A를 연결했는데 Repository는 계정 B에 있다면 접근 권한이 없을 수 있다. Private Repository라면 접근 권한과 인증 완료 여부, 팀 Repository라면 조직에서 권한을 받았는지도 확인한다.

**비밀번호를 넣었는데 인증이 안 될 때**는 오래된 자료를 보고 있을 수 있다. 예전 블로그나 영상에는 사용자 이름과 비밀번호를 직접 입력하는 방식이 나오지만 현재 GitHub 인증 방식과 다르다. [Atlassian 공식 자료](https://support.atlassian.com/sourcetree/kb/sourcetree-for-windows-1100-authentication-and-accounts-updates/)에서 설명하는 OAuth나 Windows Credential Manager 기반 인증을 쓰는 것이 편하다.

**화면이 이 글과 다를 때**도 잘못 설치된 것은 아닐 수 있다. 버전에 따라 버튼 위치나 문구가 바뀐다. 화면을 그대로 외우기보다 무슨 작업을 하려는지를 기준으로 찾는 것이 좋다. 계정을 연결하려는 상황이라면 `Accounts`, `Authentication`, `Hosting` 같은 메뉴를 찾아본다.

## Q10. 이제 터미널은 필요 없고, SourceTree를 지우면 기록도 사라질까?

대부분의 Git 작업을 SourceTree로 할 수 있지만 터미널을 완전히 버릴 필요는 없다. 상태를 빠르게 확인할 때는 명령어를 쓰기도 하고, 오류가 났을 때 터미널에 출력되는 메시지가 중요한 단서가 되기도 한다. 그래서 SourceTree만 쓰기보다 Git Bash를 같이 사용하는 것이 좋다.

SourceTree를 종료해도 기록은 사라지지 않는다. 기록은 Repository의 `.git`에 있고 SourceTree는 보여주는 프로그램이기 때문이다. 프로그램을 제거하는 것과 `C:\projects\git-test` 같은 프로젝트 폴더를 삭제하는 것도 일반적으로 별개의 작업이다. 다만 무언가를 삭제할 때는 항상 실제 경로와 대상을 확인한다.

```mermaid
flowchart LR
    A["SourceTree<br/>(보여주는 프로그램)"] -->|읽어서 보여줌| B["Repository의 .git<br/>(기록이 있는 곳)"]
    C["Git Bash"] -->|같은 기록을 봄| B
```

## 정리

- [ ] Git Bash에서 `git --version`, `user.name`, `user.email`이 출력된다
- [ ] SourceTree가 실행되고 내가 설치한 Git을 사용한다
- [ ] 올바른 GitHub 계정을 Accounts에 연결했다
- [ ] `git-test`를 열어 `main`, `origin`, Repository URL을 확인했다
- [ ] 파일을 수정하고 Diff 확인, Stage, Commit, Push까지 했다
- [ ] GitHub에서 변경 사항을 확인했다

여기까지 완료됐다면 SourceTree 환경 구축은 끝났다. Git Bash와 나란히 놓고 보면 다음과 같다.

| 작업 | Git Bash | SourceTree |
|---|---|---|
| 현재 상태 확인 | `git status` | File Status |
| 변경 내용 확인 | `git diff` | Diff 화면 |
| 파일 Stage | `git add` | Stage |
| Commit | `git commit` | Commit |
| Push / Pull | `git push` / `git pull` | Push / Pull |
| Branch 확인 | `git branch` | Branches |
| Remote 확인 | `git remote -v` | Remotes |
| Commit 기록 | `git log` | History / Log |

이 표를 보면 SourceTree가 완전히 새로운 기능을 제공하는 프로그램이 아니라는 것을 알 수 있다. **같은 Git 작업을 다른 인터페이스에서 하는 것이다.** 앞으로 Git을 공부할 때는 "Git Bash에서는 어떤 명령어인가?"와 "SourceTree에서는 어떤 버튼인가?"를 같이 생각하면 좋다.

이제 코드 변경 기록을 관리할 환경은 준비됐다. 다음 Dev Setup에서는 실제 코드를 작성할 때 사용할 **VS Code를 설치하고 초기 개발환경을 설정**한다.
