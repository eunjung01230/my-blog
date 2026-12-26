---
layout: post
title: "Node.js와 npm 개발환경 구축하기"
description: "최신 버전 대신 Node.js 24 LTS를 고른 이유를 적고, VS Code에서 만든 JavaScript 파일을 터미널에서 실행하는 데까지 정리했다."
date: 2026-09-24 22:46:00 +0900
categories: dev-setup
learningOrder: 50
mermaid: true
tags:
  - nodejs
  - npm
  - lts
  - windows
---

앞선 글에서는 VS Code를 설치하고 첫 HTML 파일을 만들어 브라우저에서 실행해봤다. 코드는 VS Code로 작성하고, 변경 기록은 Git으로 남기고, 그 Git은 SourceTree 화면으로 관리하고, 인터넷 저장은 GitHub에 하는 데까지 준비된 상태다.

그런데 JavaScript 파일을 하나 만들고 VS Code 터미널에서 `node app.js`를 입력하면 어떻게 될까? Node.js를 아직 설치하지 않았다면 `node`라는 명령어를 찾을 수 없다는 오류가 발생한다. 코드를 작성할 프로그램은 있는데 실행은 안 되는 것이다.

그래서 이번 글의 목표는 설치 버튼만 누르고 끝내는 것이 아니라, **VS Code에서 작성한 JavaScript 파일을 내 컴퓨터에서 직접 실행할 수 있는 상태**까지 만드는 것으로 정했다.

## Q1. VS Code가 있는데 왜 실행이 안 될까?

VS Code는 코드를 작성하는 프로그램이고, Node.js는 JavaScript를 실행하는 환경이기 때문이다. VS Code를 설치했다는 것은 JavaScript를 작성할 수 있다는 뜻이지, 컴퓨터에서 실행할 수 있다는 뜻은 아니었다.

| 구분 | VS Code | Node.js |
|---|---|---|
| 종류 | 코드를 작성하는 프로그램 | JavaScript를 실행하는 환경 |
| 설치하면 | JavaScript를 작성할 수 있다 | 컴퓨터에서 실행할 수 있다 |

`console.log("Hello");`라고 적힌 파일은 그냥 글자로 적힌 코드다. 파일 자체가 혼자서 실행되는 것은 아니고, 누군가 이 코드를 읽고 실행해야 한다. JavaScript는 원래 웹 브라우저에서 동작하는 언어로 시작했고, 브라우저 안에는 코드를 해석하고 실행하는 엔진이 들어 있다. Chrome은 V8 JavaScript Engine을 사용한다. 버튼을 클릭하면 메뉴가 열리고 이미지가 바뀌는 동작을 브라우저가 처리할 수 있는 이유다.

그렇다면 브라우저를 열지 않고 터미널에서 바로 실행하고 싶을 때는 어떻게 해야 할까? 이때 사용하는 것이 Node.js다. **JavaScript를 브라우저 밖에서도 실행할 수 있게 해주는 실행 환경**이고, [Node.js 공식 사이트](https://nodejs.org/en)도 서버, 웹 앱, 명령행 도구, 스크립트 등을 만드는 데 쓰는 JavaScript 런타임으로 설명한다. 런타임(Runtime)이라는 단어가 처음에는 어렵게 느껴질 수 있는데, 코드를 실제로 실행할 수 있도록 만들어주는 환경이라고 단순하게 생각하면 된다.

```mermaid
flowchart LR
    A["VS Code에서<br/>JavaScript 작성"] --> B["브라우저"]
    A --> C["Node.js"]
    B --> D["웹 페이지에서 실행"]
    C --> E["터미널에서 실행"]
```

## Q2. 브라우저가 있는데 Node.js가 꼭 필요할까?

단순한 웹 페이지의 JavaScript만 작성한다면 브라우저에서도 실행할 수 있다. 하지만 지금의 웹 개발에서는 JavaScript가 브라우저 안에서만 쓰이지 않는다. 파일을 터미널에서 실행하고, 웹 서버를 만들고, 개발용 스크립트를 돌리는 데에도 쓴다.

헷갈리는 부분은 React다. React로 만든 최종 코드는 브라우저에서 실행될 수 있는데 왜 Node.js가 필요할까? 답은 최종 코드가 아니라 **개발 과정**에 있었다. 개발 서버 실행, 패키지 설치, 코드 변환, 빌드, 테스트 같은 작업을 Node.js 환경에서 수행하는 경우가 많다. React 프로젝트에서 자주 보는 `npm install`과 `npm run dev`도 Node.js와 npm 환경이 있어야 쓸 수 있다.

반대로 Node.js를 "서버 프로그램"이라고만 이해하는 경우도 있는데, 설치했다고 웹 서버가 자동으로 생기는 것은 아니다. Node.js로 서버 프로그램을 **만들 수 있는 것**이고, 서버 코드를 작성해서 Node.js로 실행해야 한다. 뒤에서 설치할 Tomcat과도 다르다. Node.js는 JavaScript 실행 환경이고, Tomcat은 Java 웹 애플리케이션을 실행하는 서블릿 컨테이너다.

## Q3. 같이 설치된다는 npm은 Node.js와 같은 프로그램일까?

처음에는 Node.js와 npm이 한 세트처럼 보여 같은 프로그램이라고 생각하기 쉽다. 하지만 역할이 다르다.

| 구분 | Node.js | npm |
|------|------|------|
| 종류 | JavaScript Runtime | Package Manager |
| 역할 | JavaScript 실행 | 패키지 설치·관리 |
| 대표 명령어 | `node` | `npm` |
| 예시 | `node app.js` | `npm install` |

개발을 하다 보면 모든 기능을 처음부터 직접 만들지는 않는다. 날짜 처리, HTTP 요청, 코드 검사처럼 다른 개발자들이 만들어놓은 기능을 패키지 형태로 가져와 쓴다. `npm install 패키지이름`을 입력하면 npm이 npm Registry라는 저장소에서 패키지를 찾아 내 프로젝트에 설치한다. [npm 공식 문서](https://docs.npmjs.com/about-npm)에서도 npm CLI로 공개 또는 비공개 Registry의 패키지를 설치하고 관리할 수 있다고 설명한다.

한 세트처럼 보이는 이유는 설치 방식에 있다. Windows나 macOS에서 일반적인 설치 프로그램으로 Node.js를 설치하면 npm도 함께 설치되고, [npm 공식 문서](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm)도 둘을 함께 설치하는 방법을 안내한다. 그래서 npm을 따로 찾아 설치할 필요가 없는 경우가 대부분이다.

## Q4. 숫자가 가장 큰 버전이 제일 좋은 것 아닐까?

프로그램을 설치할 때 흔히 그렇게 생각할 수 있다. 하지만 다운로드 페이지에는 버전이 여러 개 있고, 상태도 똑같지 않다. 2026년 9월 24일 기준으로 [Node.js 공식 릴리스 정보](https://nodejs.org/en/about/previous-releases)는 다음과 같았다.

| 표시 | 뜻 | 해당 버전 |
|---|---|---|
| Current | 최신 기능을 먼저 쓸 수 있는 릴리스 계열 | Node.js 26 |
| LTS | Long-Term Support, 장기 지원 버전 | Node.js 24(`Krypton`), 22 |
| EOL | End of Life, 지원이 끝난 버전 | 과거 버전 |

공식 릴리스 정책은 프로덕션 애플리케이션에 Active LTS 또는 Maintenance LTS 버전을 권장한다. 최신 Current보다 검증된 LTS가 더 적절한 경우가 있다는 뜻이다. 그래서 이번 글에서는 **Node.js 24 LTS**를 골랐다. 작성 시점의 24 계열 [최신 공식 릴리스](https://nodejs.org/en/blog/release/v24.21.0)는 `v24.21.0`이고 Windows x64용 MSI 설치 파일도 제공된다. 나중에 설치한다면 버전이 바뀌어 있을 수 있으니, 숫자를 따라가기보다 LTS 표시가 붙어 있는지 확인하는 것이 중요하다.

EOL 버전을 특별한 이유 없이 새로 설치할 필요는 없다. 다만 기존 프로젝트가 "Node.js 20 사용"처럼 특정 버전을 요구한다면 이야기가 달라진다. 팀 전체가 24를 쓰는데 혼자 다른 주요 버전으로 바꾸면 환경 차이가 생길 수 있다. 업데이트할 때도 "최신인가?"보다 **"프로젝트에서 요구하는 버전인가?"**가 더 중요할 수 있다.

## Q5. 프로젝트마다 버전이 다르면 처음부터 버전 관리자를 써야 할까?

프로젝트 A는 22, 프로젝트 B는 24를 사용할 수도 있다. 이럴 때 버전을 쉽게 바꿔주는 Version Manager가 있고 `nvm`, `nvm-windows`, `fnm`이 대표적이다. [npm 공식 문서](https://docs.npmjs.com/downloading-and-installing-node-js-and-npm)도 버전 관리자를 사용하는 방식을 권장하며 Windows에서는 nvm-windows 같은 도구를 소개한다.

권장하는 방법이 있는데도 이번에는 바로 쓰지 않았다. 처음 배우는 단계에서 Node.js, npm, PATH, Version Manager, Node Version을 한꺼번에 배우면 오히려 복잡해질 수 있기 때문이다. 우선은 Node.js가 무엇이고 설치하면 어떤 일이 일어나는지 직접 확인하는 것이 목표였다.

| 방법 | 장점 | 걸리는 점 |
|---|---|---|
| Version Manager | 프로젝트마다 버전을 바꾸기 쉽다. 공식 문서도 권장한다 | 처음에 알아야 할 개념이 늘어난다 |
| **Windows 공식 Installer (선택)** | 하나만 설치해서 환경이 단순하다 | 여러 버전을 쓰게 되면 불편해진다 |

나중에 여러 프로젝트에서 서로 다른 버전을 쓰게 되면 그때 Version Manager를 도입하면 된다.

## Q6. 설치는 어떤 순서로 할까?

새 프로그램을 설치하기 전에 이미 설치되어 있는지부터 확인한다. 터미널에서 `node -v` 또는 `node --version`을 입력한다. `-v`는 Version을 뜻하는 짧은 옵션이다.

버전이 나오면 이미 설치된 것이다. 무조건 다시 설치하지 말고 현재 버전, 프로젝트가 요구하는 버전, 다시 설치하려는 이유를 먼저 확인한다. 설치되어 있지 않다면 `'node'은(는) 내부 또는 외부 명령...`이나 Git Bash의 `node: command not found` 같은 오류가 나오는데, 아직 설치 전이라면 정상이다.

### 설치 파일 고르기

[Node.js 공식 다운로드 페이지](https://nodejs.org/en/download)에서 `v24.x`의 LTS 표시를 확인한다. 설치 파일에는 x64와 ARM64가 있어서 내 PC가 어느 쪽인지 알아야 한다. `설정 → 시스템 → 정보`의 `시스템 종류`에 "64비트 운영 체제, x64 기반 프로세서"라고 되어 있으면 x64를 받는다. 일반 Intel·AMD PC는 x64인 경우가 많고, ARM 기반 프로세서라면 ARM64 버전을 확인한다.

파일은 보통 Windows 설치 패키지 형식인 `.msi`로 제공된다. 24.21.0 x64의 파일 이름은 `node-v24.21.0-x64.msi`이고, [공식 배포 목록](https://nodejs.org/dist/v24.21.0/)에서도 확인할 수 있다.

### 설치 화면

`.msi`를 실행했을 때 "이 앱이 디바이스를 변경하도록 허용하시겠습니까?"가 나오면 공식 사이트에서 받은 파일이 맞는지 확인하고 진행한다. 버전에 따라 화면이 조금 다를 수 있다. 무조건 넘기기보다 어떤 옵션을 설치하고 있는지 보는 것이 중요하다.

1. 첫 화면에서 `Next`를 누른다.
2. License Agreement의 내용을 확인하고 동의한 뒤 `Next`를 누른다.
3. 설치 위치는 기본값인 `C:\Program Files\nodejs\`를 유지한다. 무작정 바꾸면 나중에 경로를 찾기 어려울 수 있다.
4. Custom Setup도 기본 선택값을 유지한다. Node.js와 npm, PATH 추가가 포함된 구성이다.
5. Tools for Native Modules 옵션이 보이면 무슨 용도인지 먼저 본다. 특정 npm 패키지가 네이티브 빌드 환경을 요구할 때 필요한 도구라서, 처음 JavaScript를 실행하는 단계에서는 반드시 필요하지 않다.
6. `Install`을 누르고, 관리자 권한 요청이 나오면 설치 파일을 다시 확인한 뒤 허용한다. 끝나면 `Finish`를 누른다.

## Q7. 설치했는데 왜 명령어를 못 찾을 수 있을까?

설치가 끝났다고 바로 다음 공부로 넘어가지 않고 정상적으로 설치됐는지 확인한다. 이때 설치 전부터 열려 있던 VS Code, Git Bash, PowerShell은 새 PATH 정보를 반영하지 못할 수 있으므로 닫고 새로 연다.

```bash
node -v
npm -v
```

Node.js는 `v24.21.0`, npm은 `11.19.0`과 비슷하게 나온다. 11.19.0은 [Node.js 24.21.0 공식 배포본](https://nodejs.org/en/blog/release/v24.21.0)에 포함된 npm 버전이다. 두 숫자가 전혀 달라서 이상해 보일 수 있지만, 서로 다른 버전 체계를 사용하기 때문에 정상이다. **두 명령어가 모두 되어야** 설치가 끝난 것이다.

여기서 앞선 VS Code 글에서 본 PATH가 다시 나온다. PATH는 명령어를 입력했을 때 Windows가 실행할 프로그램을 찾는 경로 목록이다. `node -v`를 입력하면 Windows가 PATH를 확인하고, `C:\Program Files\nodejs\`에서 `node.exe`를 발견해 실행한다. 파일이 컴퓨터에 있어도 PATH가 연결되어 있지 않으면 찾지 못한다. "설치됨"과 "터미널에서 명령어를 쓸 수 있음"은 항상 같은 의미가 아니었다.

```mermaid
flowchart TD
    A["node -v 입력"] --> B{"버전이 나오는가?"}
    B -->|예| C{"npm -v도 나오는가?"}
    B -->|아니요| D["설치 완료 여부 확인<br/>새 터미널, VS Code 재시작"]
    D --> E["Path에 Node.js 경로가 있는지 확인"]
    C -->|예| F["설치 완료"]
    C -->|아니요| G["오류 메시지에<br/>npm.ps1이 있는지 확인"]
```

### node를 찾지 못한다면

설치가 실제로 끝났는지, 기존 터미널을 닫고 새로 열었는지, VS Code를 재시작했는지부터 본다. 외부 Git Bash에서는 되는데 VS Code에서만 안 된다면 VS Code가 설치 전 환경을 유지하고 있을 수 있으니 완전히 종료했다가 다시 실행한다.

그래도 안 되면 Windows 검색에서 `환경 변수`를 찾아 `시스템 환경 변수 편집 → 환경 변수`의 `Path`에 `C:\Program Files\nodejs\`가 있는지 확인한다. 설치 방법에 따라 경로가 다를 수 있으므로, 직접 추가하기 전에 실제 설치 위치를 먼저 확인한다.

어떤 파일이 실행되는지는 터미널마다 다음 명령으로 볼 수 있다.

| 터미널 | Node.js | npm | 결과 예 |
|---|---|---|---|
| Command Prompt | `where node` | `where npm` | `C:\Program Files\nodejs\node.exe` |
| PowerShell | `where.exe node` | `where.exe npm` | `C:\Program Files\nodejs\node.exe` |
| Git Bash | `which node` | `which npm` | `/c/Program Files/nodejs/node` |

PowerShell에서는 `where`가 `Where-Object`의 별칭이라서 `.exe`까지 붙여야 한다. 이 명령은 "Node 24를 설치했는데 왜 22가 나오지?" 같은 상황에서도 유용하다. Node.js가 두 군데 설치되어 있으면 PATH 순서에 따라 둘 중 하나가 실행되기 때문이다.

### npm만 안 된다면

`node -v`는 되는데 `npm -v`만 실패하면 오류 문장을 그대로 읽는다. PowerShell에서 `npm.ps1`이나 `running scripts is disabled`, `execution policy`가 보인다면 Node.js가 설치되지 않은 문제가 아니라 PowerShell의 스크립트 실행 정책 문제일 수 있다.

이때 인터넷 검색 결과를 보고 바로 보안 설정부터 완화하지 않는 것이 좋다. 먼저 Git Bash나 Command Prompt에서 `npm -v`를 실행해 npm 자체가 정상인지 구분한다. 정책을 바꿔야 한다면 의미를 이해한 뒤 필요한 범위에서만 바꾼다.

## Q8. 버전 번호가 나오면 끝난 것일까?

버전 번호만 보고 끝내지 않고 실제 JavaScript를 실행해본다. 가장 간단한 방법은 터미널에 `node`만 입력하는 것이다. 그러면 REPL(Read, Evaluate, Print, Loop)로 들어가는데, 코드를 한 줄씩 입력하고 바로 결과를 확인하는 화면이다.

`console.log("Hello Node.js");`를 입력하면 `Hello Node.js`가 출력되고, `1 + 2`를 입력하면 `3`이 나온다. `const name = "Node.js"`를 입력한 뒤 `name`을 입력하면 값도 확인할 수 있다. 나갈 때는 `.exit`를 입력하거나 `Ctrl + C`를 두 번 누른다.

REPL은 간단한 테스트에 편하지만 실제 개발에서는 `.js` 파일을 작성해서 실행하는 경우가 많다. 그래서 파일로도 해본다.

1. 연습용 폴더 `node-study`를 만들고 VS Code의 `File → Open Folder`로 연다. Git Bash에서 그 위치로 이동해 `code .`을 써도 된다.
2. Explorer에서 `hello.js`를 만들고 `console.log("Hello Node.js!");`를 입력한 뒤 `Ctrl + S`로 저장한다.
3. `Terminal → New Terminal`(``Ctrl + ` ``)을 열고 `pwd`로 현재 경로의 마지막이 `node-study`인지, `ls`로 `hello.js`가 있는지 확인한다.
4. `node hello.js`를 실행한다. Node.js로 `hello.js` 파일을 실행해달라는 뜻이다.

`Hello Node.js!`가 출력되면 첫 실행에 성공한 것이다. 이어서 코드를 조금 바꿔 본다.

```javascript
const name = "Node.js";

console.log("Hello " + name);
console.log(10 + 20);
```

저장하고 `node hello.js`를 다시 실행하면 `Hello Node.js`와 `30`이 나온다. 파일을 고쳤다고 자동으로 다시 실행되는 것은 아니어서 명령어를 한 번 더 입력해야 한다. 변경을 감지해 자동으로 다시 실행해주는 도구도 있지만 지금은 기본 동작부터 이해하기로 했다.

코드를 수정했는데 결과가 그대로라면 저장부터 확인한다. 저장하지 않으면 Node.js는 디스크에 있는 이전 파일을 읽는다. 비슷한 이름의 다른 파일을 고치고 있을 수도 있다. 파일을 찾을 수 없다는 오류라면 터미널 위치와 `hello.js`가 있는 위치가 같은지 본다. `npm install`, `git status`도 대부분 현재 폴더를 기준으로 동작하기 때문에, **명령어를 실행하기 전에 내가 어느 폴더에 있는지 확인하는 습관**이 필요하다.

## Q9. clone한 다음 왜 npm install부터 하라고 할까?

이 말을 이해하려면 `package.json`을 알아야 한다. 연습용 `node-study` 폴더에서 `npm init`을 실행하면 질문에 답하면서 이 파일을 만들 수 있고, `npm init -y`는 질문을 생략하고 기본값으로 만든다. 내용은 대략 다음과 비슷하다.

```json
{
  "name": "node-study",
  "version": "1.0.0",
  "main": "hello.js"
}
```

지금 모든 항목을 이해할 필요는 없다. `package.json`은 npm 자체가 아니라 프로젝트의 이름, 버전, 사용하는 패키지, 실행 명령어를 담는 파일이고, npm이 이 파일을 읽어 처리한다는 정도면 된다.

설치한 패키지는 `node_modules` 폴더에 들어간다. 하나의 패키지가 또 다른 패키지에 의존하기 때문에, 몇 개만 설치했는데도 "내가 이렇게 많이 설치했나?" 싶을 만큼 파일이 생길 수 있다. 필요한 패키지 정보가 `package.json`과 `package-lock.json` 등에 기록되어 있어서 이 폴더는 보통 Git에 올리지 않고 `.gitignore`에 `node_modules/`를 넣는다. 그래서 clone한 사람은 `npm install`로 다시 설치해야 한다.

```mermaid
flowchart LR
    A["GitHub에서 clone"] --> B["VS Code로 열고<br/>node -v 확인"]
    B --> C["npm install"]
    C --> D["node_modules 생성"]
    D --> E["npm run dev"]
    E --> F["개발 서버 실행"]
```

중간에 `node -v`를 넣은 이유는 "팀원 컴퓨터에서는 되는데 내 컴퓨터에서는 안 된다"는 문제의 원인 중 하나가 Node.js 버전 차이일 수 있어서다. 프로젝트에 따라 `package.json`이나 `.nvmrc`에 필요한 버전을 적어두기도 한다. 최신 버전인데 프로젝트가 안 된다면 문서의 `Node version`, `Requirements`, `Prerequisites` 항목을 찾아본다.

`npm run dev`도 많이 헷갈린다. 아무 폴더에서나 입력한다고 실행되지 않는다. npm에 `dev`라는 고정 기능이 있는 것이 아니라, 그 프로젝트의 `package.json`에 정의된 스크립트를 npm이 찾아 실행하는 것이다. `npm run build`도 마찬가지다. `npm install` 역시 위치를 확인하지 않으면 원하지 않는 곳에 파일이 생길 수 있어서, npm 명령어 전에는 현재 폴더와 `package.json`이 있는지를 먼저 본다.

## 정리

앞의 명령어를 모두 외울 필요는 없다. 이번 글에서는 `node -v`, `npm -v`, `node 파일이름.js` 세 가지면 충분하다.

- [ ] 공식 사이트에서 내 Windows에 맞는 LTS 설치 파일을 받아 설치했다
- [ ] 터미널을 다시 연 뒤 `node -v`와 `npm -v`가 출력된다
- [ ] VS Code 터미널에서도 두 명령어가 동작한다
- [ ] REPL에서 JavaScript를 실행해봤다
- [ ] `node hello.js`를 실행하고, 코드를 고쳐 저장한 뒤 다시 실행했다
- [ ] `package.json`과 `npm install`이 무엇을 하는지 대략 안다

VS Code는 **작성**, Node.js는 **실행**, npm은 **패키지 관리**를 맡는다. 서로를 포함하는 관계가 아니라 별도의 프로그램이 협력하는 것이다. 이 역할을 구분하면 이후 React나 Next.js 프로젝트에서 `npm install`과 `npm run dev`가 왜 필요한지도 훨씬 이해하기 쉬워진다.

00편에서 봤던 개발환경 구조가 하나씩 실제 프로그램으로 채워지고 있다. 다음 글에서는 JDK 21을 설치하고 Java 개발환경을 만든다. Node.js와 JDK는 프로그래밍 언어도, 실행 환경도 다르다. JavaScript는 Node.js로 바로 실행했지만, Java에서는 `javac`로 컴파일하고 `java`로 실행하는 새로운 과정이 등장한다.
