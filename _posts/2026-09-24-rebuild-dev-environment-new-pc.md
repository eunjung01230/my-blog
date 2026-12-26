---
layout: post
title: "새 PC에서 개발환경 다시 구축하기"
description: "Git부터 Tomcat까지 의존 관계에 맞춘 설치 순서와 확인 명령, clone만으로 돌아오지 않는 환경변수와 Secret을 체크리스트로 묶었다."
date: 2026-09-24 23:12:00 +0900
categories: dev-setup
learningOrder: 90
mermaid: true
tags:
  - dev-environment
  - checklist
  - windows
  - setup
---

개발환경도 한 번만 만들어두고 끝낼 수는 없었다. 새 PC를 켤 때마다 Git부터 JDK까지 다시 깔아야 하는, 일종의 개발자용 이사 체크리스트가 필요해졌다. (일단 나도 노트북이 하나가 아니다...)

새 노트북을 샀거나, Windows를 다시 설치했거나, 기존 환경이 너무 꼬여서 처음부터 다시 만들고 싶을 때도 마찬가지다. 처음에는 하나씩 검색하면서 설치하느라 시간이 오래 걸린다. 문제는 몇 달 뒤 새로운 컴퓨터를 쓰게 되었을 때다.

> Node.js가 먼저였나 VS Code가 먼저였나?<br>
> JDK만 설치하면 Java가 바로 되는 건가?<br>
> JAVA_HOME에는 bin을 넣었었나?<br>
> IntelliJ 안에서 JDK를 또 연결해야 했나?<br>
> Tomcat은 설치 프로그램이었나 ZIP이었나?

하나씩 배울 때는 이해했는데 전체를 다시 만들려고 하면 순서가 잘 기억나지 않을 수 있다. 그래서 새로운 내용을 배우기보다, 앞에서 배운 환경을 다른 컴퓨터에서도 다시 만들 수 있도록 하나의 체크리스트로 묶었다.

## Q1. 생각나는 순서대로 설치하면 안 될까?

각 프로그램은 독립적으로 보이지만 실제로는 서로 연결되어 있다. SourceTree는 Git을 사용하고, IntelliJ에서 Java 프로젝트를 만들려면 JDK가 필요하다. Tomcat도 Java로 실행되고, VS Code 터미널에서 `node`를 쓰려면 Node.js가 설치되어 있어야 한다. 그래서 **의존 관계를 고려해서 순서를 정해두면 오류가 줄어든다.**

```mermaid
flowchart LR
    W[Windows 확인] --> G[Git]
    G --> ST[SourceTree]
    G --> C[프로젝트 Clone]
    W --> N["Node.js / npm"]
    N --> V["VS Code 터미널에서 node, npm 사용"]
    W --> J[JDK 21]
    J --> I[IntelliJ IDEA]
    J --> T[Tomcat]
```

이 글에서는 Git → GitHub → SourceTree → VS Code → Node.js / npm → JDK 21 → IntelliJ → Tomcat → 프로젝트 Clone 순서로 진행한다. 무조건 지켜야 설치되는 것은 아니다. VS Code를 Git보다 먼저 설치해도 된다. 다만 지금까지의 Dev Setup 흐름과 같아서 따라가기 쉽다.

목록을 전부 설치해야 하는 것도 아니다. 프론트엔드만 공부한다면 Git, GitHub, VS Code, Node.js, npm 정도로 충분할 수 있고, Java를 공부하면 JDK와 IntelliJ를, Servlet/JSP를 쓰면 Tomcat을 더한다.

## Q2. 바로 설치하기 전에 무엇을 확인할까?

| 확인할 것 | 위치·기준 |
|---|---|
| Windows 업데이트 | `설정 → Windows Update`. 많이 밀려 있으면 먼저 업데이트한다. 새 PC는 재부팅이 여러 번 필요할 수 있다 |
| 사용자 계정 | 일부 설정이 `C:\Users\사용자이름` 아래에 계정별로 저장된다 |
| 시스템 종류 | `설정 → 시스템 → 정보`. 일반적인 Intel/AMD PC라면 x64, ARM PC라면 ARM64용 프로그램이 있는지 확인한다 |

프로젝트 위치도 처음부터 정해두는 것이 좋다. 여기서는 `C:\dev`를 예시로 쓴다.

```text
C:\dev
├─ projects
│  ├─ my-blog
│  ├─ cup-pick
│  └─ java-study
└─ tools
   └─ apache-tomcat
```

`C:\Users\사용자이름\projects`처럼 다른 곳이어도 된다. 내 프로젝트와 도구가 어디에 있는지 내가 쉽게 찾을 수 있으면 된다.

## Q3. Git을 설치하면 예전 설정과 GitHub 로그인도 따라올까?

아니다. [Git](https://git-scm.com/downloads/win)은 기존 프로젝트를 가져올 때 필요하니 가장 먼저 설치하지만, 새 PC에는 기존 PC의 Git 설정이 자동으로 따라오지 않을 수 있다. 새 Git Bash나 터미널을 열어 확인하고 다시 설정한다.

```bash
git --version
git config --global user.name "사용할 이름"
git config --global user.email "이메일주소"
git config --global init.defaultBranch main
git config --list
```

이름은 `eunjung01230`처럼 쓰는 값을 넣는다. Commit 기록을 GitHub와 연결하려면 이메일은 GitHub 계정에 연결된 주소를 쓸지, GitHub의 noreply 주소를 쓸지 확인한다. 마지막 명령의 목록에 이름, 이메일, `init.defaultbranch=main`이 보이면 된다.

Git은 내 컴퓨터의 프로그램이고 GitHub는 인터넷의 Remote Repository 서비스라서 로그인도 따로 해야 한다. 브라우저에서 로그인한 뒤 기존 Repository가 보이는지, Private Repository에도 접근되는지 확인한다.

**여기서 바로 전부 Clone하면 안 될까?** 해도 되지만 마지막으로 미뤘다. 프로젝트마다 Node.js, JDK, 환경변수, Database가 필요할 수 있어서 기본 도구부터 완성하는 편이 낫다.

다음은 [SourceTree](https://www.sourcetreeapp.com/)다. Git을 화면으로 사용하는 프로그램이므로 두 가지를 본다.

1. 설정의 Git 항목에서 앞서 설치한 System Git을 찾고 있는지 확인한다.
2. Account 설정에서 GitHub 계정을 연결한다. 계정을 여러 개 쓴다면 **어떤 계정으로 로그인했는지 반드시 확인한다.**

## Q4. VS Code와 Node.js는 예전 PC와 똑같이 맞추면 될까?

### VS Code

[VS Code](https://code.visualstudio.com/download)는 Windows Installer로 설치하면서 PATH 추가, 폴더를 Code로 열기, 파일을 Code로 열기 항목을 확인한다. 설치 뒤에는 열려 있던 터미널을 닫고 새 Git Bash를 연다.

```bash
code --version
cd /c/dev
code .
```

현재 폴더가 VS Code에서 열리면 PATH 연결도 정상이다. `Terminal → New Terminal`에서 `git --version`까지 실행하면 VS Code에서 Git으로 이어지는 연결도 확인된다.

Extension은 새 PC에 자동으로 존재하지 않을 수 있다. [계정 동기화](https://code.visualstudio.com/docs/configure/settings-sync)로 일부 복구할 수도 있지만, 예전에 많이 설치했다고 전부 되돌릴 필요는 없다. 지금 쓰는 것만 설치한다. 이 시리즈에서 사용한 것은 Live Server, Prettier, Korean Language Pack이다. 개발환경을 새로 만들 때는 불필요한 설정을 정리할 기회이기도 하다.

### Node.js와 npm

[Node.js](https://nodejs.org/en/download)도 새 PC라고 무조건 최신 Current 버전을 설치하지 않는다. 먼저 사용할 프로젝트의 README에 `Node 22 사용` 같은 요구사항이 있는지, `.nvmrc`나 `.node-version` 파일이 있는지 본다. 프로젝트 규칙이 있으면 그 버전이 우선이고, 없으면 지원 중인 LTS를 기준으로 한다.

설치 후 기존 VS Code Terminal과 Git Bash를 닫고 새로 열어 확인한다.

```bash
node -v
npm -v
```

버전만 확인하지 말고 실제로 실행해본다. `C:\dev\node-test` 폴더를 만들어 VS Code로 열고 `hello.js`를 작성한다.

```javascript
console.log("Node.js setup complete!");
```

```bash
node hello.js
npm init -y
```

문구가 출력되고 `package.json`이 만들어지면 Node.js와 npm의 기본 동작까지 확인한 것이다.

## Q5. JDK만 설치하면 Java가 바로 되는 걸까?

### JDK 21

먼저 `java -version`과 `javac -version`으로 이미 설치된 Java가 있는지 확인한다. 있다면 버전을 보고 JDK 21과 충돌하지 않는지 살핀다. 이 시리즈는 JDK 21이 기준이지만, 프로젝트나 수업, 회사에서 다른 버전이나 배포판을 지정했다면 그 기준을 따른다.

Dev Setup 05편에서는 Eclipse Temurin 21의 Windows x64 `.msi` 설치 파일을 사용했다. 설치만 하면 끝나는 것이 아니라 Custom Setup 화면에서 아래 두 항목을 켜야 한다. 새 PC에는 기존 `JAVA_HOME` 설정이 없으므로 빠뜨리지 않는다.

- `Add to PATH`
- `Set or override JAVA_HOME variable` — 빨간 X가 표시되어 있다면 눌러서 `Will be installed on local hard drive`를 선택한다

설치가 끝나면 `C:\Program Files\Eclipse Adoptium\jdk-21...` 폴더를 열어 `bin`, `conf`, `include`, `lib`가 있는지, `bin` 안에 `java.exe`와 `javac.exe`가 있는지 본다. 그다음 터미널을 모두 닫고 새 PowerShell을 연다.

```powershell
echo $env:JAVA_HOME
java -version
javac -version
```

헷갈렸던 `JAVA_HOME`의 답도 여기서 나온다. 값은 `bin`이 빠진 JDK Root 경로여야 한다.

```text
C:\Program Files\Eclipse Adoptium
└─ jdk-21...      ← JAVA_HOME은 여기까지
   ├─ bin         ← java.exe, javac.exe
   ├─ conf
   ├─ include
   └─ lib
```

마지막으로 `C:\dev\java-test`에 `Hello.java`를 만들어 실행한다.

```java
public class Hello {
    public static void main(String[] args) {
        System.out.println("Java setup complete!");
    }
}
```

```bash
javac Hello.java
java Hello
```

`Hello.class`가 생기고 문구가 출력되면 된다.

### IntelliJ IDEA

IntelliJ를 JDK보다 나중에 설치한 이유는 프로젝트에 JDK를 연결해야 하기 때문이다. IntelliJ 프로그램 자체는 자체 Runtime으로 실행될 수 있지만 Java 프로젝트 개발에는 별도의 JDK가 필요하다.

1. [공식 Installer](https://www.jetbrains.com/idea/download/)로 설치한다. 필요하면 `Open Folder as Project`, Command-line Launcher, Desktop Shortcut을 선택한다. 처음에는 기본 설정을 크게 바꾸지 않아도 된다.
2. 새 프로젝트를 만든다. Name은 `intellij-test`, Language는 Java, Build System은 IntelliJ, JDK는 21이다.
3. JDK가 자동으로 안 보이면 `Add JDK from Disk`에서 JDK Root를 선택한다. 여기서도 `bin`을 고르는 것이 아니다.
4. `File → Project Structure → Project`에서 SDK가 21인지, Language Level이 `SDK default` 또는 21 기준인지 확인한다.
5. `Main.java`에서 `IntelliJ setup complete!`를 출력하게 하고 Run을 눌러 결과와 exit code 0을 본다.

## Q6. Tomcat도 꼭 다시 설치해야 할까?

항상 필요한 것은 아니다. Servlet, JSP, 외부 Tomcat 배포를 쓰지 않는다면 당장 필요하지 않을 수 있고, Spring Boot 프로젝트는 Embedded Tomcat을 사용하는 경우가 많다. 그래서 내가 지금 Tomcat을 실제로 쓰는지부터 확인한다. 여기서는 시리즈에서 구축했으니 재설치한다고 가정한다.

버전은 예전에 설치했던 것보다 **현재 프로젝트나 수업이 요구하는 [Tomcat 버전](https://tomcat.apache.org/whichversion.html)이 우선**이다. Tomcat 9는 `javax.servlet`, 10.1과 11은 `jakarta.servlet` 계열이라 서로 다르다.

1. 설치 프로그램이 아니라 ZIP을 받아 `C:\dev\tools` 같은 위치에 압축을 푼다.
2. Root 바로 아래에 `bin`, `conf`, `lib`, `logs`, `webapps`가 있는지 본다.
3. 환경변수 `CATALINA_HOME`을 만들고 Tomcat Root(예: `C:\dev\tools\apache-tomcat-11.x.x`)를 넣는다. `bin`까지 넣지 않는다.
4. 새 Command Prompt에서 위치와 버전을 확인하고 실행한다.

```cmd
echo %CATALINA_HOME%
%CATALINA_HOME%\bin\version.bat
%CATALINA_HOME%\bin\startup.bat
```

`version.bat`에서는 Tomcat 버전과 함께 어떤 Java를 쓰는지도 볼 수 있다. 브라우저에서 `http://localhost:8080`에 접속해 기본 화면이 나오면 종료한다.

```cmd
%CATALINA_HOME%\bin\shutdown.bat
```

다시 새로고침했을 때 접속되지 않으면 정상적으로 종료된 것이다.

## Q7. 도구를 다 설치했으니 프로젝트도 바로 돌아갈까?

아직 아니다. 개발환경에는 **PC 전체 환경**과 **프로젝트별 환경**이 있다고 생각하면 이해하기 쉽다. 지금까지 설치한 Git, VS Code, Node.js, JDK는 앞쪽이고, 프로젝트가 요구하는 Node·JDK 버전, npm Package, Database URL, OAuth Secret은 뒤쪽이다. PC에 프로그램만 설치하면 끝이 아닌 이유다.

```mermaid
flowchart TD
    subgraph PC["PC 전체 환경"]
        A["Git · VS Code<br/>Node.js · JDK"]
    end
    subgraph PJ["프로젝트별 환경"]
        B["Node·JDK 버전<br/>npm Package"]
        C["Database URL<br/>OAuth Secret"]
    end
    PC --> PJ
    PJ --> R[프로젝트 실행]
```

계속 개발할 프로젝트는 `Download ZIP`보다 Clone으로 가져온다. 그래야 파일과 함께 Commit 기록과 Remote 연결도 따라온다. GitHub에서 HTTPS 주소를 복사해 Git Bash에서 실행한다.

```bash
cd /c/dev/projects
git clone https://github.com/사용자이름/repository.git
```

Clone한 뒤 무조건 실행부터 하지 않는다. README, `package.json`, `.env.example`, `pom.xml`, `build.gradle` 같은 파일을 먼저 찾아 무엇이 필요한지 본다.

```mermaid
flowchart TD
    A[git clone] --> B[README와 설정 파일 확인]
    B -->|"package.json"| C["Node 버전 확인 → npm install"]
    B -->|"pom.xml / build.gradle"| D["IntelliJ Open → Project SDK 확인"]
    C --> E[환경변수 복구]
    D --> E
    E --> F["Database / OAuth / API 연결"]
    F --> G[프로젝트 실행]
```

Node.js 프로젝트에 `node_modules`가 없는 것은 정상일 수 있다. 보통 Git에 올리지 않기 때문에 `npm install`로 다시 만든다. 그다음 `npm run dev`로 실행하는데, 해당 프로젝트에 `dev` Script가 정의되어 있을 때만 사용한다.

Java 프로젝트는 IntelliJ의 `Open`에서 프로젝트 Root를 선택하고 Project Structure의 SDK부터 확인한다. `pom.xml`이 있으면 Maven, `build.gradle`이나 `build.gradle.kts`가 있으면 Gradle 프로젝트일 수 있다. JDK 21을 설치했다고 모든 프로젝트가 21인 것도 아니다. 어떤 프로젝트는 Java 17을 요구할 수 있다.

## Q8. GitHub에 있는데 왜 전부 복구되지 않을까?

프로젝트를 Push해두었다면 PC가 바뀌어도 소스 코드는 다시 Clone할 수 있다. 이 점에서 GitHub는 협업뿐 아니라 환경 이전에서도 중요하다. 하지만 GitHub만 믿으면 안 된다. `.gitignore`로 제외한 파일은 Clone으로 돌아오지 않는다. 파일이 사라진 것이 아니라 처음부터 **Repository에 저장하지 않기로 한 파일**일 수 있다.

| Git으로 돌아오는 것 | 따로 복구할 것 |
|---|---|
| Source Code, Commit 기록 | `.env`, `.env.local`, Database Password, OAuth Secret, API Key |
| `package.json`, `pom.xml` | `node_modules`, Build 결과 (다시 설치·빌드) |
| README, `.env.example` | Database 실제 데이터, 업로드 이미지, IDE 개인 설정 |

필요한 변수 이름은 `.env.example`이나 README에서 찾고, 값은 Vercel, Neon, Google OAuth, Kakao Developers, Naver Developers처럼 실제로 관리되는 곳에서 확인해 로컬에 다시 설정한다. 복구용 문서에는 **변수 이름과 어디서 다시 가져오는지**까지만 적는 것이 안전하다. 값 자체는 블로그나 Public Repository에 남기지 않는다.

| 변수 | 가져올 곳 |
|---|---|
| `DATABASE_URL` | Neon Dashboard |
| `AUTH_SECRET` | 로컬에서 다시 생성하거나 안전한 보관 위치에서 복구 |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google Cloud Console |

**그러면 프로그램 폴더를 통째로 복사해두면 되지 않을까?** 일반적으로 추천하지 않는다. 설치 프로그램이 환경변수, Registry, 사용자 설정까지 같이 다룰 수 있기 때문이다. 새 PC에서는 공식 설치 방법으로 다시 설치하고, 백업은 사용 프로그램과 버전 목록, 환경변수 이름, Secret 보관 위치, SSH Key 필요 여부 같은 정보 쪽에 신경 쓴다.

프로젝트 README에도 필요한 Node·Java 버전, 설치·실행 명령, 환경변수 이름, Database와 Migration·Seed 방법, 외부 서비스 설정을 적어두면 좋다. 몇 달 뒤의 나도 사실상 새로운 개발자와 비슷하다.

## Q9. 예전 PC에서는 됐는데 새 PC에서는 왜 안 될까?

무작정 코드를 수정하기 전에 **환경 차이부터 확인한다.** 코드가 같은데 PC만 달라졌다면 예전 PC는 Node 22, 새 PC는 Node 24이거나 JDK가 17과 21로 다를 수 있다. 그래서 설치가 끝나면 버전을 기록해둔다. 설치 화면 캡처도 도움이 되지만, 나중에는 프로그램 이름과 버전, 설치 목적, 환경변수, 확인 명령어가 더 중요하다.

이 부분만 따로 복사해둬도 좋다. 환경변수 표기가 Command Prompt 기준이므로 Command Prompt에서 실행한다.

```cmd
git --version
code --version
node -v
npm -v
java -version
javac -version
echo %JAVA_HOME%
echo %CATALINA_HOME%
%CATALINA_HOME%\bin\version.bat
```

명령어가 실행되지 않거나 예상과 다른 버전이 나오면 PATH를 의심한다. 실제로 어떤 파일이 실행되는지는 `where`로 찾는다.

```cmd
where git
where code
where node
where npm
where java
where javac
```

이 명령도 Command Prompt 기준이다. PowerShell에서는 `where`가 `Where-Object`의 별칭이라 위치를 찾아주지 않으므로 `where.exe node`처럼 `.exe`까지 입력해야 한다.

`where java` 결과에 JDK 21 말고 `C:\어딘가\old-java\java.exe` 같은 경로가 함께 나올 수도 있다. 이때는 PATH에서 어떤 것이 먼저 선택되는지 본다. Node도 과거 설치본이나 Version Manager가 섞여 여러 개가 나올 수 있다. 무조건 삭제하지 말고 지금 무엇이 실행되는지, 왜 여러 개가 있는지를 먼저 확인한다.

아래는 2026년 12월 26일에 내 PC에서 실행한 결과에서 필요한 줄만 옮긴 것이다. `java`와 `javac`가 같은 JDK 21의 `bin`에서 나온다.

```text
> node -v
v24.20.0

> javac -version
javac 21.0.12.1

> echo %JAVA_HOME%
C:\Program Files\Eclipse Adoptium\jdk-21.0.12.101-hotspot

> where java
C:\Program Files\Eclipse Adoptium\jdk-21.0.12.101-hotspot\bin\java.exe

> where javac
C:\Program Files\Eclipse Adoptium\jdk-21.0.12.101-hotspot\bin\javac.exe
```

| 증상 | 확인할 것 |
|---|---|
| GitHub에는 있는데 내 PC에 없다 | 정상이다. Remote만 있고 Local Repository가 없으니 Clone한다 |
| SourceTree에 Repository가 없다 | 목록은 기존 PC와 별개다. Clone한 뒤 Local Repository를 추가한다 |
| VS Code Extension이 없다 | 새 설치라 정상이다. 다시 설치하거나 Sync 상태를 확인한다 |
| `node`가 안 된다 | 설치 여부 → 터미널 재시작 → PATH → `where node` |
| `npm`만 안 된다 | `node -v`와 `npm -v`를 각각 확인. PowerShell의 Script 실행 정책 메시지라면 설치 문제와 구분한다 |
| `java`는 되는데 `javac`가 안 된다 | 실행 환경만 선택됐거나 PATH가 잘못됐는지, `where java`와 `where javac` 비교 |
| JDK 21을 설치했는데 17이 나온다 | `where java`, `JAVA_HOME`, Path 순서, 기존 Java |
| IntelliJ는 켜지는데 Java 프로젝트가 안 된다 | IntelliJ 자체 Runtime과 프로젝트 JDK는 다르다. Project Structure의 SDK를 본다 |
| Tomcat이 안 켜진다 | 재설치보다 먼저 `JAVA_HOME` → `java -version` → `CATALINA_HOME` → `version.bat` → 8080 Port → `logs` |
| 프로젝트만 안 돌아간다 | Node·Java 버전, Package 설치, 환경변수, Database·OAuth 설정, Port, `.gitignore`로 빠진 파일 |

8080 Port를 다른 프로그램이 쓰는지는 이렇게 확인한다.

```cmd
netstat -ano | findstr :8080
```

## Q10. 어디까지 되면 이사가 끝난 걸까?

프로그램 아이콘이 바탕화면에 생겼다고 끝난 것이 아니다. Node.js 아이콘이 있어도 `node -v`가 안 될 수 있고, Tomcat 폴더가 있어도 `localhost:8080`이 안 열릴 수 있다. 그래서 설치 → 설정 → 명령어 확인 → 실제 실행까지 본다.

```text
□ Windows Update, x64 / ARM64 확인, 개발 폴더 생성
□ Git        git --version, user.name, user.email, 기본 branch
□ GitHub     로그인, Private Repository 접근, Clone / Push / Pull
□ SourceTree System Git 연결, 올바른 GitHub 계정
□ VS Code    code ., 터미널에서 git --version, 필요한 Extension
□ Node.js    필요한 버전 확인, node hello.js, npm init -y
□ JDK        JAVA_HOME, PATH, javac Hello.java, java Hello
□ IntelliJ   Project SDK 21, Language Level, Main.java Run
□ Tomcat     필요한 버전, CATALINA_HOME, localhost:8080 접속과 종료
□ 프로젝트   git status, git remote -v, 버전 확인, npm install,
             환경변수, Database, OAuth/API, 실제 실행
```

마지막으로 실제 사용 중인 프로젝트 하나를 골라 실행해본다. Node 프로젝트라면 Clone부터 `npm run dev`까지, Java 프로젝트라면 Clone한 뒤 IntelliJ에서 Dependency를 받고 Run하는 것까지다. 여기까지 성공해야 **실제 개발환경 이전이 완료됐다고 보기 좋다.**

## 정리

새 PC 구축에서 중요한 것은 세 가지였다.

- **순서** — 기반 프로그램 → 실행환경 → IDE → 프로젝트 순으로 진행한다.
- **버전** — 무조건 최신이 아니라 프로젝트가 요구하는 버전을 쓴다.
- **Secret과 환경변수** — Clone했다고 100% 복구되지 않으므로 따로 챙긴다.

처음 개발환경을 만들 때는 "Next 버튼은 뭘 눌러야 하지?", "PATH가 뭔데?", "JAVA_HOME은 왜 만드는 거지?" 하나하나가 어렵다. VS Code, Git, Node.js, JDK, Tomcat도 모두 별개의 프로그램처럼 보였다. 하지만 지금은 VS Code와 IntelliJ로 작성하고, Node.js와 JDK로 실행하고, Git으로 기록해 GitHub에 올리고, Tomcat에서 Java 웹을 실행하는 흐름으로 연결해서 볼 수 있다. 다시 구축할 수 있다는 것은 설치 방법을 외웠다는 의미보다 **내 코드가 어떤 환경 위에서 실행되는지 이해하기 시작했다는 뜻**이기도 하다.

```mermaid
flowchart LR
    W["작성<br/>VS Code · IntelliJ"] --> R["실행<br/>Node.js · JDK"]
    W --> G["기록<br/>Git"]
    G --> H["업로드<br/>GitHub"]
    R --> T["Java 웹 실행<br/>Tomcat"]
```

이 글은 00편 전체 가이드부터 Git & GitHub, SourceTree, VS Code, Node.js와 npm, JDK 21, JDK·JRE·JVM 이해, IntelliJ IDEA, Tomcat까지 이어지는 기본 Dev Setup 시리즈의 마지막 편이다. 어떤 버튼을 눌렀는지 외우는 것보다 왜 이 프로그램을 설치하고 다른 프로그램과 어떻게 연결되는지를 이해하는 것이 가장 중요하다고 생각한다.

앞으로 Docker나 Spring Boot 같은 도구가 추가되더라도 이것은 무엇인지, 왜 필요한지, 다른 도구와 어떻게 연결되는지, 어떤 명령어로 확인하는지를 같은 방식으로 물어보면 된다. 그리고 언젠가 다시 새로운 PC를 쓰게 되면 이 글을 열고 위에서부터 하나씩 체크하면 된다.

## 부록 — 나중에 공부할 후보 목록

여기까지 왔다면 개발환경은 이미 충분히 갖춰졌다. 아래 목록은 **지금 당장 공부해야 하는 숙제가 아니다.** 개발을 하다 보면 "이건 뭐지?" 싶은 순간이 찾아오는데, 그때 꺼내 볼 수 있도록 이름만 모아 둔 메뉴판에 가깝다. 관심이 가는 것부터 순서와 상관없이 골라 보면 된다. 이 블로그의 다른 글에서 이미 정리한 주제는 뺐다.

### Git을 조금 더 쓰다 보면

- **git reset과 git revert** — 이미 만든 commit을 되돌리는 두 가지 방법과 그 차이
- **git stash** — 작업하던 변경 사항을 잠시 치워 두고 다른 일을 먼저 해야 할 때
- **git rebase** — merge와는 다른 방식으로 commit 기록을 정리하는 방법
- **git cherry-pick** — 다른 branch의 commit 하나만 골라서 가져오는 방법
- **SSH 키 인증** — HTTPS 대신 공개키·개인키로 GitHub에 연결하는 방식
- **Git 줄바꿈 설정 (CRLF / LF)** — Windows와 macOS·Linux의 줄바꿈 차이 때문에 보이는 경고의 정체
- **커밋 메시지 규칙 (Conventional Commits)** — `feat:`, `fix:`처럼 일정한 형식으로 쓰는 약속
- **Git LFS** — 이미지·영상처럼 큰 파일을 Git으로 다루는 방법

### 개발환경을 더 편하게 만들고 싶을 때

- **Version Manager (nvm-windows, fnm)** — 프로젝트마다 다른 Node.js 버전을 바꿔 가며 쓰는 도구. `.nvmrc`, `package.json`의 `engines`와 함께 보면 좋다
- **여러 JDK를 오가며 쓰기** — 프로젝트마다 Java 버전이 다를 때 `JAVA_HOME`과 IDE 설정을 관리하는 방법
- **설정 옮기기 (Settings Sync, Profiles, dotfiles)** — 프로그램이 아니라 "내 설정"을 새 PC로 가져오는 방법
- **winget** — Windows 공식 패키지 관리자. 이 글의 설치 순서를 명령어로 자동화해 볼 수 있다
- **WSL** — Windows 안에서 Linux 환경을 함께 쓰는 방법
- **Docker와 Dev Containers** — 개발환경 자체를 파일로 정의해서 어느 PC에서나 같은 환경을 띄우는 방식
- **EditorConfig와 Prettier 설정 파일** — 에디터가 달라도 코드 스타일을 맞추는 방법
- **Emmet** — VS Code에 들어 있는 HTML·CSS 약어 입력 기능
- **IDE 디버거 (VS Code Run and Debug, IntelliJ Breakpoint)** — 코드를 멈춰 가며 값을 확인하는 방법
- **IntelliJ Inspections** — 코드를 쓰는 동안 IDE가 보여 주는 경고와 제안을 읽는 법
- **Run Configuration의 VM 옵션과 프로그램 인자** — `main(String[] args)`의 `args`가 어디서 들어오는지

### JavaScript 프로젝트를 하다 보면

- **`file://`과 로컬 서버(`http://`)의 차이** — HTML 파일을 그냥 열 때와 Live Server로 열 때 무엇이 다른지
- **package-lock.json과 Semantic Versioning** — `^1.2.3` 같은 버전 표기와 lock 파일이 하는 일
- **npx** — 패키지를 전역으로 설치하지 않고 바로 실행하는 방법
- **CommonJS와 ES Modules** — `require`와 `import`, 두 가지 모듈 방식
- **Node.js 이벤트 루프** — 비동기 작업을 처리하는 내부 동작
- **pnpm, yarn** — npm 말고도 쓰이는 다른 패키지 매니저
- **TypeScript** — JavaScript에 타입을 더한 언어
- **ESLint** — 코드의 실수나 규칙 위반을 미리 알려 주는 도구
- **Vite 같은 빌드 도구** — 개발 서버와 번들링을 맡는 도구가 하는 일

### Java를 더 공부하다 보면

- **컴파일 언어와 인터프리터 언어** — Java와 JavaScript가 실행 방식에서 어떻게 다른지
- **JVM, JIT 컴파일러, JVM 메모리 구조** — `java Hello`를 실행했을 때 내부에서 일어나는 일
- **package와 classpath** — 파일이 여러 폴더로 나뉘었을 때 Java가 클래스를 찾는 규칙
- **JAR 파일** — 여러 class 파일을 하나로 묶어 실행하는 방법
- **Maven·Gradle 빌드 생명주기와 Toolchain** — 의존성 관리와 빌드를 자동화하는 도구
- **Java 릴리스 주기와 LTS** — Java 17, 21, 25처럼 LTS 버전이 나오는 방식
- **최근 Java 버전에서 추가된 문법 (record, switch 식 등)** — 새 버전에서 달라진 코드 작성 방식
- **JShell** — Java 코드를 한 줄씩 바로 실행해 보는 도구
- **JUnit 테스트** — Java 코드를 자동으로 검사하는 테스트 작성법
- **예외와 스택 트레이스 읽기** — 콘솔에 길게 나오는 오류 메시지를 읽는 방법

### Java 웹을 배우고 나면

- **Servlet Lifecycle** — Servlet이 만들어지고, 요청을 처리하고, 종료되는 과정
- **JSP** — Java로 HTML 화면을 만들어 응답하는 방식
- **WAR 구조와 WEB-INF** — Java 웹 애플리케이션을 배포하는 파일 구조
- **Servlet Filter** — 요청이 Servlet에 닿기 전에 공통 처리를 끼워 넣는 방법
- **IntelliJ와 Tomcat 연동** — IDE 안에서 Tomcat을 실행하고 배포하는 방법
- **Spring Boot와 Embedded Tomcat** — Tomcat을 따로 설치하지 않고 애플리케이션 안에 넣어 실행하는 방식

### 웹, 데이터베이스, 배포가 궁금해질 때

- **CORS** — 다른 출처(Origin)의 서버에 요청할 때 브라우저가 확인하는 규칙
- **HTTPS와 인증서** — 주소창의 자물쇠 표시가 의미하는 것
- **DNS와 도메인** — 주소를 입력하면 서버를 어떻게 찾아가는지
- **인덱스** — 데이터가 많아져도 조회를 빠르게 하는 방법
- **트랜잭션** — 여러 작업을 "모두 성공하거나 모두 취소"로 묶는 방법
- **Reverse Proxy (Nginx, Apache HTTP Server + Tomcat)** — 웹 서버와 애플리케이션 서버를 함께 쓰는 구조
- **클라우드 가상 서버에 직접 배포하기** — 인터넷 위의 서버에 실행 환경을 다시 만드는 일. 이 글의 설치 순서가 그대로 쓰인다

목록이 길어 보여도 괜찮다. 하나를 공부할 때마다 지워 나가고, 새로 궁금한 것이 생기면 여기에 더해 가면 된다.
