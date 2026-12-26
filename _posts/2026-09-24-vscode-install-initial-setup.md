---
layout: post
title: "VS Code 설치와 초기 개발환경 설정하기"
description: "User Setup을 고른 이유와 확장을 최소한만 두는 기준을 적고, 첫 HTML을 Live Server로 띄워 수정이 바로 보이는 것까지 확인하는 과정이다."
date: 2026-09-24 22:41:00 +0900
categories: dev-setup
learningOrder: 40
mermaid: true
tags:
  - vscode
  - live-server
  - prettier
  - windows
---

앞선 Dev Setup에서는 Git과 GitHub를 설치하고 SourceTree까지 연결했다. 코드를 기록하고 관리할 환경은 어느 정도 준비됐지만, 아직 가장 중요한 것이 남아 있다. 바로 **코드를 작성할 프로그램**이다.

이번 글에서는 **Visual Studio Code**, 줄여서 VS Code를 설치하고 첫 HTML 파일을 브라우저에서 실행한다. 설치 버튼만 누르고 끝내는 것이 아니라 **앞으로 개발 공부에 실제로 사용할 수 있는 상태**까지 만드는 것이 목표다.

## Q1. 메모장에서도 되는데 왜 VS Code를 쓸까?

메모장에서도 코드를 작성하고 `index.html`이라는 이름으로 저장할 수 있다. 하지만 실제 개발에서는 파일과 폴더가 많아지고, 코드가 길어지고, 터미널에서 명령어를 실행하고, Git으로 변경 사항을 확인하고, 문법 오류도 찾아야 한다. 글자를 입력하는 것만으로는 부족하다.

VS Code는 Microsoft에서 개발하는 코드 편집기다. 문법에 따라 글자 색을 표시하고, 자동 완성, 파일과 폴더 관리, 코드 검색, 터미널, Git 연동, 디버깅, 확장 프로그램을 지원한다. 메모장이 텍스트 작성 도구라면 VS Code는 개발을 위한 코드 편집 환경이다.

| 필요한 일 | VS Code가 지원하는 것 |
|---|---|
| 많아진 파일과 폴더 다루기 | 파일과 폴더 관리, 코드 검색 |
| 길어진 코드 작성 | 문법 색상, 자동 완성 |
| 명령어 실행 | 터미널 |
| 변경 사항 확인 | Git 연동 |
| 오류 찾기 | 디버깅 |

## Q2. Visual Studio랑 같은 건가? IntelliJ는 왜 또 설치하지?

이름 때문에 자주 헷갈리지만 Visual Studio와 Visual Studio Code는 서로 다른 프로그램이다. Visual Studio는 보다 무거운 통합 개발 환경이고 C#, .NET 개발에서 많이 사용된다. 그래서 검색할 때도 `VS Code`나 `Visual Studio Code`라고 정확히 검색하는 것이 좋다.

IntelliJ IDEA도 이 시리즈 뒤쪽에서 설치할 예정이라 "VS Code를 설치했는데 IntelliJ는 왜 또 설치하지?"라는 의문이 생길 수 있다. 둘 다 코드를 작성할 수 있지만 자주 사용하는 분야가 다르다. IntelliJ는 코드 실행, 디버깅, 빌드, 테스트를 한 프로그램에서 제공하는 IDE(Integrated Development Environment, 통합 개발 환경)다. VS Code는 가벼운 코드 에디터에서 시작해 확장 프로그램으로 기능을 추가한다.

| 도구 | 이 시리즈에서 쓰는 곳 |
|---|---|
| VS Code | HTML, CSS, JavaScript, React, Next.js, Markdown, JSON |
| IntelliJ IDEA | Java, Spring, Spring Boot |

반드시 이렇게 사용해야 하는 것은 아니다. VS Code에서도 Java를 개발할 수 있고 IntelliJ에서도 웹 파일을 작성할 수 있다. 하지만 처음 공부할 때는 대표적인 사용 영역을 나눠 생각하면 이해하기 쉽다.

## Q3. User Setup, System Setup, ZIP 중 무엇을 받아야 하지?

Windows 기준으로 진행한다. [VS Code 공식 사이트](https://code.visualstudio.com/download)로 가면 설치 방식이 여러 개라 처음 보면 무엇을 선택해야 하는지 헷갈릴 수 있다.

| 방식 | 특징 | 판단 |
|---|---|---|
| **User Setup** | 현재 사용자 계정에 설치. 일반적으로 관리자 권한 없이 가능 | 개인 PC에서 혼자 쓴다면 충분 |
| System Setup | PC의 여러 Windows 사용자가 함께 사용. 일반적으로 관리자 권한 필요 | 가족 등 여러 사용자가 같은 컴퓨터를 쓴다면 고려. 개인 개발용이라면 굳이 선택할 필요 없음 |
| ZIP | 압축을 풀어 직접 실행 | 업데이트나 PATH를 직접 챙길 부분이 늘어남 |

그래서 이번 글은 **User Setup 기준**이다. [VS Code 공식 문서](https://code.visualstudio.com/docs/setup/windows)에서도 대부분의 Windows 사용자에게 User Setup을 권장하고 있다.

1. `VSCodeUserSetup-x64-버전.exe`를 실행하고 라이선스 내용을 확인한 뒤 동의한다.
2. 설치 위치는 기본 경로를 그대로 사용한다. 보통 `C:\Users\사용자이름\AppData\Local\Programs\Microsoft VS Code`다. 처음에는 특별한 경로로 옮기지 않는 편이 관리하기 편하다.
3. 시작 메뉴 폴더도 기본값으로 진행한다.
4. 추가 작업 선택 화면에서 항목을 확인한다. 바탕 화면 아이콘, 파일과 폴더의 오른쪽 메뉴에 `Code로 열기` 추가, 지원되는 파일 형식의 편집기로 등록, `PATH에 추가`가 있다. 특히 알아둘 것은 **PATH에 추가**다.
5. 설치를 진행하고, `Launch Visual Studio Code`를 체크한 채 완료하면 바로 실행된다.

처음 실행하면 Welcome 화면이 나타날 수 있다. 버전에 따라 구성은 다르지만 새 파일 만들기, 폴더 열기, 최근 프로젝트 열기, 설정, 확장 프로그램 같은 기능을 찾을 수 있다.

## Q4. PATH는 직접 등록해야 할까?

PATH는 컴퓨터가 프로그램의 실행 파일 위치를 찾을 때 사용하는 환경변수다. 터미널에 `code`를 입력하면 Windows는 "code라는 프로그램이 어디 있지?" 하고 찾아야 한다. Installer가 설치 과정에서 `code` 명령을 PATH에 추가해주므로, 일반적으로 환경변수 창을 열어 직접 입력할 필요는 없다.

그런데 설치 직후 이미 열려 있던 Git Bash나 PowerShell에서 실행하면 명령어를 찾지 못하는 경우가 있다. 그 터미널이 설치 전 PATH 정보를 가지고 있을 수 있기 때문이다.

```mermaid
flowchart LR
    A["터미널에 code 입력"] --> B["Windows가 PATH 확인"]
    B -->|위치 발견| C["VS Code 실행"]
    B -->|못 찾음| D["'code' is not recognized...<br/>code: command not found"]
    D --> E["터미널을 모두 닫고 새로 열기"]
    E --> A
```

그래서 **새 터미널**을 열고 확인한다. 오류 없이 버전 정보가 출력되면 된다.

```bash
code --version
```

새 터미널에서도 안 된다면 설치가 완료됐는지, Installer 방식으로 설치했는지 확인하고, 다시 설치하면서 PATH 관련 설정을 본다.

## Q5. 파일 하나만 열면 안 될까?

`index.html`만 따로 열 수도 있다. 하지만 VS Code에서는 **프로젝트 폴더 전체를 여는 것**이 좋다. 그래야 Explorer에서 프로젝트 구조 전체를 볼 수 있고, 터미널도 일반적으로 그 폴더에서 시작한다.

`Documents` 아래에 `vscode-test`라는 연습용 폴더를 만들고, VS Code에서 `File → Open Folder`로 선택한다. 터미널에서 여는 방법도 있다.

```bash
cd ~/Documents/vscode-test
pwd
code .
```

`.`은 **현재 폴더**를 뜻하므로 "현재 내가 있는 폴더를 VS Code로 열어라"라는 의미다. [VS Code 공식 CLI 문서](https://code.visualstudio.com/docs/configure/command-line)에서도 안내하는 방식이다. 개발을 하다 보면 터미널에서 이미 프로젝트 폴더에 들어가 있는 경우가 많다. 이때 탐색기로 폴더를 찾아 오른쪽 버튼을 누르는 과정을 거치지 않아도 된다.

처음 여는 폴더에서는 작성자를 신뢰하는지 묻는 메시지가 나타날 수 있다. [**Workspace Trust**](https://code.visualstudio.com/docs/editing/workspaces/workspace-trust)라는 보안 기능이다. 모르는 사람이 만든 프로젝트에는 실행될 수 있는 설정이나 코드가 들어 있을 수 있기 때문이다. 방금 직접 만든 `vscode-test`는 신뢰할 수 있지만, 인터넷에서 받은 정체를 모르는 프로젝트라면 내용을 먼저 확인한다.

폴더를 열면 메뉴가 많아 보이지만 자주 사용하는 영역은 몇 가지뿐이다.

| 영역 | 하는 일 |
|---|---|
| Activity Bar | 왼쪽 아이콘. 우선 Explorer, Source Control(Git), Extensions 세 가지만 기억한다 |
| Explorer | 파일과 폴더 관리. 새 파일·새 폴더 버튼이 있다 |
| Editor | 코드 작성. 여러 파일을 열면 탭이 생긴다 |
| Terminal / Problems / Output | 아래쪽 패널. 명령어 실행과 오류 확인 |
| Status Bar | 맨 아래. 현재 Git branch, 줄/열 위치, 인코딩, 언어 모드 |

Explorer에서 파일을 클릭하면 오른쪽 Editor에서 열린다. 웹 개발에서는 `index.html`, `style.css`, `app.js`를 오가며 수정할 일이 많아서 탭을 자주 쓰게 된다. Git을 연결한 프로젝트라면 Status Bar에서 현재 branch 이름도 자주 확인하게 된다.

## Q6. 내가 쓴 코드는 VS Code 안에 저장되는 걸까?

이것도 헷갈릴 수 있는데, 아니다. 실제 파일은 `C:\Users\...\Documents\vscode-test` 같은 컴퓨터의 폴더에 저장되고 VS Code는 그 파일을 열어 편집하는 프로그램이다. 그래서 일반적으로 VS Code를 삭제해도 프로젝트 파일까지 자동으로 삭제되지는 않는다. 다만 삭제할 때는 항상 실제 경로를 확인한다.

그러면 프로젝트를 어디에 둘지도 정해야 한다. 처음에는 편해서 바탕화면에 만들기 쉽지만, 많아지면 `test`, `test2`, `html-final`, `project2`처럼 정리가 어려워질 수 있다. `C:\dev`나 `C:\Users\사용자이름\projects` 같은 폴더에 모아두면 관리하기 쉽다. 이름보다 중요한 것은 어디에 저장했는지 항상 알 수 있는 기준이다.

경로에 한글, 공백, 특수문자가 있으면 일부 오래된 도구나 스크립트에서 문제가 생기는 경우가 있다. 무조건 오류가 난다고 단정할 필요는 없지만, 처음에는 `C:\dev\my-project`처럼 단순한 경로가 관리에 도움이 된다.

## Q7. VS Code 터미널은 새로운 종류의 터미널일까?

아니다. VS Code는 컴퓨터에 설치된 PowerShell, Command Prompt, Git Bash, WSL 같은 **Shell**을 내부에서 실행해준다. Terminal은 명령어를 입력하는 화면이고, Shell은 그 명령어를 해석하는 프로그램이다.

```mermaid
flowchart TD
    A["Terminal<br/>명령어를 입력하는 화면"] --> B["Shell<br/>명령어를 해석"]
    B --- C["PowerShell<br/>Command Prompt<br/>Git Bash<br/>WSL"]
```

`Terminal → New Terminal` 또는 `View → Terminal`로 열고, 단축키는 `` Ctrl + ` ``(숫자 1 왼쪽의 백틱 키)이다. 터미널 오른쪽의 프로필 선택 메뉴에서 Git Bash를 고를 수도 있다.

그렇다면 기본 터미널을 꼭 Git Bash로 바꿔야 할까? 그럴 필요는 없다. Git이 PATH에 등록되어 있다면 PowerShell에서도 `git status`를 쓸 수 있다. 수업이나 학습 자료에서 주로 사용하는 Shell 하나를 정해서 익숙해지는 것이 좋다.

```bash
pwd
git --version
git init
git status
```

`pwd`의 마지막이 `vscode-test`인지, Git 버전이 나오는지 확인한다. [VS Code 공식 문서](https://code.visualstudio.com/docs/terminal/basics)의 설명처럼 Git 명령어는 일반 터미널과 똑같이 쓸 수 있다.

`git init`으로 연습 폴더를 Repository로 만든 뒤 파일을 만들면, Source Control 화면에도 변경된 파일이 표시된다. `git status`로 확인한 내용을 화면으로 보는 것이다. Stage와 Commit 같은 [기본 Source Control 기능](https://code.visualstudio.com/docs/sourcecontrol/overview)도 포함되어 있다.

VS Code 안에서 Git 명령어가 실행된다고 해서 VS Code가 Git 자체인 것은 아니다. 통합 터미널이 설치된 Git을 실행해주는 관계다. 이제 별도의 Git Bash 창을 열지 않고도 코드를 작성하다가 바로 명령어를 쓸 수 있다.

그러면 앞에서 설치한 SourceTree와는 무엇이 다를까? Git Bash는 명령어로, SourceTree는 GUI로 Git을 관리하고, VS Code는 코드를 작성하면서 Git 상태를 확인하는 쪽에 가깝다. 셋 중 하나만 사용해야 하는 것은 아니다. 같은 `cup-pick`을 셋에서 함께 열어도 된다. 각각 다른 Repository를 만드는 것이 아니라 같은 폴더 안의 Git 정보를 보고 있기 때문이다.

## Q8. 추천 설정과 확장 프로그램을 한꺼번에 적용하면 좋을까?

처음 시작하면 인터넷에서 "개발자가 반드시 해야 할 VS Code 설정 50가지" 같은 글을 보고 한꺼번에 적용하고 싶을 수 있다. 하지만 무엇을 바꿨는지 모르는 상태에서 많이 변경하면 나중에 원인을 찾기 어렵다. 기본 설정을 사용하고, 실제로 불편한 항목만 하나씩 바꾸는 것이 좋다.

설정은 왼쪽 아래 톱니바퀴의 `Settings`나 `Ctrl + ,`로 열어 검색한다. `settings.json`으로 직접 수정할 수도 있지만 우선 설정 화면이면 충분하다.

| 설정 | 판단 |
|---|---|
| Auto Save | 처음에는 `Ctrl + S`로 직접 저장하는 습관을 익히기 위해 기본 상태로 둔다. 편하다고 느껴지면 `afterDelay` 등으로 켠다 |
| Font Size | 모니터와 시력에 맞게. 정답은 없다 |
| Word Wrap | 긴 줄을 화면에서만 접어 보여준다. 파일에 줄바꿈이 추가되지는 않는다 |
| Tab Size | 2칸이나 4칸. 취향보다 프로젝트의 기존 스타일을 따른다 |

User Settings는 내 VS Code 전체에, Workspace Settings는 특정 프로젝트에만 적용된다. 그래서 글씨 크기는 User Settings에, 특정 팀 프로젝트의 formatter 설정은 Workspace Settings에 두는 식으로 나눌 수 있다. 바꾸다가 이상해졌다면 설정을 다시 검색해 되돌린다. 무엇을 바꿨는지 기억하지 못하면 이것도 어려우니 처음에는 최소한만 변경한다.

| 설정 | 적용 범위 | 예 |
|---|---|---|
| User Settings | 내 VS Code 전체 | 글씨 크기 |
| Workspace Settings | 특정 프로젝트 | 팀 프로젝트의 formatter 설정 |

작업별로 설정과 확장을 나누는 Profile 기능도 있지만, 처음에는 기본 환경 하나로 충분하다. VS Code를 매번 관리자 권한으로 실행할 필요도 없다.

확장 프로그램도 마찬가지다. [Extensions](https://code.visualstudio.com/docs/configure/extensions/extension-marketplace)로 언어, 디버거, 개발 도구를 추가할 수 있지만 이것도 프로그램 코드다. 지나치게 설치하면 무거워지거나 서로 충돌할 수 있고, 보안 위험도 고려해야 한다. VS Code가 [게시자를 신뢰하는지 확인하는 절차](https://code.visualstudio.com/docs/configure/extensions/extension-runtime-security)를 제공하는 이유이기도 하다.

Activity Bar의 블록 모양 아이콘이나 `Ctrl + Shift + X`로 열고 이름, Publisher, 기능, 정말 필요한지를 확인한 뒤 설치한다. 현재 단계의 추천은 세 가지이고, 모두 필수는 아니다.

- **[Korean Language Pack for Visual Studio Code](https://marketplace.visualstudio.com/items?itemName=MS-CEINTL.vscode-language-pack-ko)**: Microsoft의 한국어 언어 팩이다. 설치 후 표시 언어를 바꾼다. 한국어 UI가 이해하기 편할 수 있지만, 검색 결과나 공식 문서는 영어 메뉴 이름을 쓰는 경우가 많다. 개인적으로는 탐색기(Explorer), 확장(Extensions), 소스 제어(Source Control)처럼 영어 이름도 함께 알아두는 것이 좋다고 생각한다.
- **[Live Server](https://marketplace.visualstudio.com/items?itemName=ritwickdey.LiveServer)** (Ritwick Dey): 로컬 개발 서버와 자동 새로고침을 제공한다. HTML/CSS를 처음 공부할 때 편리하다.
- **[Prettier - Code formatter](https://marketplace.visualstudio.com/items?itemName=esbenp.prettier-vscode)** (`esbenp.prettier-vscode`): `const name="Aven";console.log(name);`처럼 한 줄에 붙여 쓴 코드를 설정에 따라 줄을 나누고 띄어쓰기를 맞춰 정리한다. 코드 기능을 만드는 것이 아니라 코드 모양을 일정하게 하는 도구(Formatter)다. 첫 HTML 단계에서는 없어도 충분하고, 팀 프로젝트에서는 프로젝트의 설정을 따르는 경우가 많다.

확장을 설치했다고 모든 설정이 끝나는 것은 아니다. Prettier를 항상 기본 Formatter로 쓰려면 별도 설정이 필요할 수 있다.

## Q9. HTML은 VS Code가 실행하는 걸까?

여기서 개념 하나를 구분한다. VS Code는 HTML을 **작성**하는 프로그램이고, 화면으로 표현하는 것은 Chrome이나 Edge 같은 브라우저다. 직접 확인하기 위해 Explorer의 새 파일 버튼으로 `index.html`을 만든다. `index`가 아니라 확장자까지 입력해야 HTML 문서로 인식한다.

VS Code는 확장자를 보고 언어를 판단해 문법 색상과 기능을 제공한다. `.css`는 스타일, `.js`는 JavaScript, `.json`은 데이터와 설정, `.md`는 Markdown, `.java`는 Java, `.py`는 Python 파일이다. 오른쪽 아래 언어 모드에 `HTML`이라고 표시되면 제대로 인식한 것이다.

이름이 반드시 index여야 하는 것은 아니다. `about.html`이나 `login.html`도 가능하다. 다만 웹 서버가 기본 문서로 `index.html`을 찾는 구성이 흔해서 관례적으로 많이 사용한다.

```html
<!DOCTYPE html>
<html lang="ko">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>VS Code Test</title>
</head>
<body>
    <h1>VS Code 설치 완료!</h1>
    <p>첫 HTML 파일을 실행했습니다.</p>
</body>
</html>
```

처음에는 각 태그의 의미를 모두 몰라도 괜찮다. 지금은 HTML 공부가 아니라 개발환경이 정상적으로 동작하는지 확인하는 것이 목적이다.

`Ctrl + S`로 저장하고 두 가지 방법으로 열어본다. 먼저 파일 탐색기에서 `index.html`을 더블 클릭한다. 문구가 보이면 파일은 정상이다. 주소는 `file:///C:/...`로 나온다. 웹 서버를 통한 것이 아니라 브라우저가 파일을 직접 연 것이다.

이 방식도 가능하지만 코드를 수정할 때마다 새로고침해야 하고, 앞으로는 로컬 서버를 사용하는 경우가 많아진다. 그래서 Live Server로도 실행한다. `index.html`에서 오른쪽 버튼을 눌러 `Open with Live Server`를 선택하거나 상태 표시줄의 `Go Live`를 누르면 브라우저가 열린다.

주소는 `http://127.0.0.1:5500/`과 비슷하다. `127.0.0.1`은 내 컴퓨터를 가리키는 주소로 `localhost`와 비슷한 개념이다. `5500`은 그 안에서 실행 중인 특정 프로그램으로 들어가는 문 번호, 즉 **Port**다. 설정에 따라 다른 번호가 사용될 수도 있다.

마지막으로 `<h1>`을 `Hello VS Code!`로 바꾸고 저장한다. 새로고침하지 않아도 화면이 바뀌면 정상이다.

```mermaid
flowchart LR
    A["VS Code에서 HTML 수정"] --> B["Ctrl + S로 저장"]
    B --> C["Live Server가 변경 감지"]
    C --> D["브라우저 화면 갱신"]
    D --> A
```

프로젝트가 커지면 폴더도 생긴다. Explorer의 새 폴더 버튼으로 `css`와 `js` 폴더도 만들어본다.

## Q10. 고쳤는데 왜 결과가 안 바뀌지?

처음 공부할 때 이런 문제의 원인은 단순히 저장하지 않은 것인 경우도 많다. 탭에 저장되지 않은 표시가 남아 있는지부터 본다.

| 증상 | 확인할 것 |
|---|---|
| 브라우저 화면이 바뀌지 않는다 | 저장했는지, Live Server가 계속 실행 중인지 |
| HTML 코드에 색상이 안 들어간다 | 파일 이름이 정확한지, 오른쪽 아래 언어 모드가 `HTML`인지 |
| Live Server 버튼이 없다 | 확장이 설치되어 있는지, HTML 파일이 열려 있는지. 필요하면 재시작 |
| 터미널에서 Git이 안 된다 | 외부 Git Bash의 `git --version`. 거기서도 안 되면 Git 설치 또는 PATH 문제 |
| Git Bash가 터미널 목록에 없다 | Git 설치 확인 → VS Code 재시작 → Terminal Profile에서 직접 선택 |
| 수정한 파일을 못 찾겠다 | Explorer 맨 위의 프로젝트 이름. 비슷한 이름의 다른 폴더를 열었을 수 있다 |

Windows에서 확장자를 숨기고 있으면 `index.html.txt`가 눈에는 `index.html`처럼 보일 수 있다. VS Code의 Explorer에서 파일을 만들면 이런 실수를 줄이기 쉽다.

단축키는 모두 외울 필요 없이 이 정도만 익혀도 충분하다.

| 단축키 | 기능 |
|---|---|
| `Ctrl + S` | 저장 |
| `Ctrl + P` | 파일 이름으로 빠르게 열기 |
| `Ctrl + Shift + P` | Command Palette. 메뉴 위치를 모를 때 `Format Document`처럼 기능 이름으로 검색 |
| `Ctrl + Shift + X` | Extensions |
| `` Ctrl + ` `` | Terminal |
| `Ctrl + ,` | Settings |

왼쪽의 Search로는 프로젝트 전체에서 단어를 찾을 수 있다. 다만 전체 바꾸기는 많은 파일이 한 번에 수정될 수 있으므로 어떤 범위가 변경되는지 확인하고 쓴다. Git을 함께 사용하는 이유 중 하나도 이런 대규모 변경을 기록하고 확인하기 위해서다.

VS Code는 계속 업데이트되므로 화면이 이 글과 조금 다르더라도 무슨 기능을 찾고 있는지를 기준으로 확인한다.

## 정리

지금까지의 Dev Setup을 연결하면 VS Code로 코드를 작성하고, Git으로 변경을 기록하고, SourceTree나 Source Control로 상태를 확인하고, GitHub에 저장하는 흐름이 된다. 실제 개발 작업에 가까운 환경이 만들어지기 시작했다.

- [ ] User Setup으로 설치하고 새 터미널에서 `code --version`을 확인했다
- [ ] `vscode-test` 폴더 전체를 VS Code에서 열었다
- [ ] VS Code 터미널에서 `git --version`을 확인했다
- [ ] 필요한 확장 프로그램만 설치했다
- [ ] `index.html`을 만들어 브라우저와 Live Server로 확인했다
- [ ] 코드를 수정하고 브라우저에서 변경을 확인했다

기능을 많이 아는 것보다 습관이 더 중요하다. 폴더 전체를 열고, 파일 이름과 경로를 확인하고, 수정하면 저장하고, 터미널의 현재 위치를 확인한 뒤 실행한다. 특히 **현재 어떤 폴더에서 작업하고 있는지 확인하는 습관**은 이후 Git, Node.js, npm, React, Next.js를 사용할 때도 계속 중요하다.

이제 코드를 작성할 장소까지 준비됐다. 하지만 VS Code를 설치했다고 Node.js까지 설치되는 것은 아니다. VS Code는 JavaScript를 작성하고, Node.js는 그것을 컴퓨터에서 실행한다. 아직 설치하지 않았다면 `node -v`가 실행되지 않는 것이 정상이다. 다음 글에서 Node.js와 npm을 설치하고, VS Code에서 작성한 JavaScript 파일을 터미널에서 직접 실행한다.
