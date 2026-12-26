---
layout: post
title: "IntelliJ IDEA 설치하고 JDK 연결하기"
description: "IntelliJ 실행용 Runtime과 개발용 JDK를 구분하고, JDK 21을 연결한 프로젝트를 Run 버튼으로 실행하는 과정이다."
date: 2026-09-24 23:02:00 +0900
categories: dev-setup
learningOrder: 70
mermaid: true
tags:
  - intellij
  - java
  - jdk
  - ide
---

앞선 글에서는 Eclipse Temurin JDK 21을 설치했다. 설치 옵션(`Add to PATH`, `Set or override JAVA_HOME variable`)으로 PATH와 JAVA_HOME을 설정하고, 새 PowerShell에서 `java -version`, `javac -version`, `echo $env:JAVA_HOME`으로 확인했다. `Hello.java`를 `javac`로 컴파일하면 `Hello.class`가 만들어지고, `java`를 실행하면 JVM이 그것을 실행한다.

이제 Java를 개발할 수 있는 기본 환경은 만들어졌다. 그런데 실제로 프로젝트를 개발할 때마다 터미널에서 계속 `javac Hello.java`, `java Hello`를 직접 입력해야 한다면 상당히 불편하다. 프로젝트가 커지면 Java 파일도 수십 개, 수백 개가 될 수 있고, 외부 라이브러리와 테스트 코드, 설정 파일까지 추가된다. 명령어만으로 관리하는 것도 가능하지만 처음 배우는 입장에서는 상당히 복잡하다.

그래서 이번 글에서는 대표적인 Java IDE인 **IntelliJ IDEA**를 설치하고, 앞에서 설치한 JDK 21을 연결한 뒤, 실제 Java 프로젝트를 만들어 Run 버튼으로 실행하는 데까지 진행한다.

## Q1. 메모장으로도 Java를 개발할 수 있는데 IntelliJ가 왜 필요할까?

메모장으로도 가능하다. `Hello.java`를 저장하고 `javac Hello.java`, `java Hello`를 입력하면 Java 프로그램을 만들 수 있다. 그러므로 IntelliJ가 절대적으로 필수라서 설치하는 것은 아니다. 문제는 프로젝트가 커졌을 때다.

`User.java`, `Order.java`, `OrderService.java`처럼 파일이 늘어나면 개발자는 글자만 입력하는 것이 아니다. 코드 오류를 찾고, 클래스가 어디 있는지 찾고, 메서드 이름을 바꾸고, 컴파일하고, 라이브러리를 연결하고, 테스트를 실행해야 한다. 이런 작업을 하나의 프로그램 안에 모아놓은 도구가 **IDE(Integrated Development Environment)**, 우리말로 통합 개발 환경이다.

IntelliJ IDEA는 JetBrains에서 만든 IDE이고 Java와 Kotlin 개발에 특히 많이 사용된다. 어떤 JDK를 사용하는지, 어디가 소스 폴더인지, 어떤 클래스에 `main` 메서드가 있는지를 관리해준다. 단순한 텍스트 편집기를 넘어 **Java 프로젝트 자체를 이해하는 개발환경**에 가깝다.

예를 들어 변수 이름 `a`를 `userName`으로 바꾼다고 해보자. VS Code의 `Ctrl + H` 같은 단순 문자열 바꾸기와 무엇이 다를까? 문자열 바꾸기는 같은 글자를 모두 바꿀 수 있다. IDE의 Refactoring은 코드의 실제 구조를 이해하면서 관련 참조를 함께 수정한다.

오류를 알려주는 시점도 다르다. 터미널에서는 `javac Hello.java`를 실행한 뒤에야 오류 메시지를 볼 수 있지만, IntelliJ는 코드를 작성하는 동안 미리 분석해서 세미콜론을 빼먹은 줄을 빨간색으로 표시한다. 그래서 빨간 글씨가 보인다고 무조건 실행 오류인 것은 아니다. 필요한 `import`를 추천하거나 자동으로 추가해주기도 한다. 다만 자동으로 만들어준 결과를 그냥 넘기기보다 "이 import는 왜 생겼지?" 정도는 확인하면서 공부하는 것이 좋다.

| 하려는 일 | 단순 편집과 터미널 | IntelliJ |
|---|---|---|
| 변수 이름 바꾸기 | 같은 글자를 모두 바꾼다 | 코드 구조를 이해하고 관련 참조를 함께 수정한다 |
| 오류 확인 | `javac`를 실행한 뒤에 본다 | 코드를 작성하는 동안 표시한다 |

## Q2. 둘 다 코드 쓰는 프로그램인데 왜 VS Code와 IntelliJ를 모두 설치했을까?

VS Code를 이미 설치했으니 가장 궁금할 수 있는 부분이다. 둘은 역할이 상당 부분 겹치지만 성격이 다르다.

| 구분 | VS Code | IntelliJ IDEA |
|------|------|------|
| 기본 성격 | 범용 코드 편집기 | 통합 개발 환경 |
| 강점 | 가볍고 다양한 언어에 유연함 | Java/Kotlin 프로젝트에 강함 |
| 기능 확장 | Extensions 중심 | Java 기능이 깊게 통합됨 |
| 실행 | Terminal/Extension 활용 | Run Configuration 통합 |
| Java Refactoring | Extension에 따라 지원 | 강력한 Java Refactoring |
| 이 시리즈에서의 용도 | HTML, CSS, JavaScript, React, Next.js | Java, Spring, Spring Boot |

VS Code에 Java 관련 Extension을 설치하고 JDK를 연결하면 Java 개발도 가능하고, IntelliJ에서 HTML을 수정할 수도 있다. 하나가 무조건 더 좋다는 의미는 아니다.

그렇다면 VS Code는 IDE가 아닌 걸까? 이 부분은 한 줄로 나누기 어렵다. VS Code도 Extension을 설치하면 디버깅, Git, 테스트까지 할 수 있어서 꽤 강력한 개발 환경이 된다. 다만 IntelliJ는 처음부터 Java 개발을 핵심 용도로 설계했다는 차이가 있다. 그래서 어느 쪽이 더 좋은지 비교하기보다 프로젝트에 맞춰 쓰기로 했다. 위 구분도 절대적인 규칙이 아니라 **학습과 프로젝트 관리가 편하도록 정한 기본 사용 방향**이다.

Git도 비슷하다. IntelliJ에 Git 통합 기능이 있으니 SourceTree는 이제 필요 없을까 싶지만 반드시 그렇지는 않다. 코드를 수정하면서 바로 Commit하기는 IntelliJ가 편하고, Commit History와 Branch Graph를 보기에는 SourceTree가 편할 수 있다. 같은 Repository를 보고 있기 때문에 IntelliJ에서 Commit해도 SourceTree에 보인다.

IDE를 쓴다고 터미널이 필요 없어지는 것도 아니다. IntelliJ 안에도 Terminal이 있고, 앞으로 Spring Boot나 Gradle, Git을 사용하면서 `git status`, `./gradlew build` 같은 명령어를 쓸 수 있다.

## Q3. IntelliJ를 설치하려면 Java가 먼저 있어야 할까?

여기서 조금 재미있는 부분이 있다. IntelliJ IDEA는 JetBrains Runtime이라는 Java Runtime을 포함하고 있어서, **프로그램 자체를 실행하기 위해** 따로 설치한 JDK가 필요한 것은 아니다. 하지만 Java 프로그램을 개발하려면 별도의 JDK가 필요하다. [JetBrains 공식 문서](https://www.jetbrains.com/help/idea/installation-guide.html)도 실행용 Runtime은 IDE에 포함되어 있지만 Java 애플리케이션 개발에는 standalone JDK가 필요하다고 설명한다.

```mermaid
flowchart LR
    A["IntelliJ 프로그램"] -->|실행| B["JetBrains Runtime<br/>(IntelliJ에 포함)"]
    C["내 Java 프로젝트"] -->|"컴파일·실행"| D["JDK 21<br/>(직접 설치)"]
```

이 구조를 이해하면 "IntelliJ는 켜지는데 왜 Java Project는 안 되지?"라는 상황도 설명할 수 있다. IDE 실행과 프로젝트 JDK 설정은 별개이기 때문이다. Dev Setup에서 JDK를 05편, IntelliJ를 06편 순서로 둔 이유이기도 하다. 먼저 설치한 JDK 21을 두고, 이번에는 IntelliJ에게 "Java 프로젝트를 만들 때 이 JDK 21을 사용해"라고 알려주는 것이다.

그래서 IntelliJ를 설치하기 전에 새 터미널에서 Java 환경을 다시 확인한다. `java -version`과 `javac -version`이 모두 21 계열이어야 한다. JAVA_HOME은 터미널마다 확인하는 방법이 다르다.

| 터미널 | 명령 |
|---|---|
| Command Prompt | `echo %JAVA_HOME%` |
| PowerShell | `$env:JAVA_HOME` |
| Git Bash | `echo $JAVA_HOME` |

`C:\Program Files\Eclipse Adoptium\jdk-21...` 같은 경로가 나오면 된다. 잠시 뒤 IntelliJ에서 JDK를 직접 지정할 때도 사용할 수 있다.

## Q4. Community를 받을까, Ultimate를 받을까?

설치 방법을 검색하면 오래된 글에서 `Community Edition`과 `Ultimate`라는 두 제품을 볼 수 있다. 다운로드 버튼도 두 개다. 그런데 현재 화면은 다르다. "내가 잘못 들어왔나?"라고 생각할 필요는 없다. **[IntelliJ IDEA 2025.3부터 하나의 통합 제품으로 합쳐졌기](https://www.jetbrains.com/help/idea/intellij-idea-single-distribution.html)** 때문에, 이제는 어느 쪽을 받을지 먼저 고민할 필요가 없다.

그러면 유료일까? 기본적인 Java와 Kotlin 개발에 필요한 핵심 기능은 무료다. 설치나 첫 실행 때 Ultimate 30일 체험 안내가 나타날 수 있지만, 체험 후 구독하지 않아도 무료 핵심 기능은 계속 쓸 수 있다. 이번 글에서 할 프로젝트 생성, JDK 연결, 컴파일, 실행에는 유료 구독이 없어도 된다.

Spring을 배우면 무조건 유료인지도 조금 구분해야 한다. 기본적인 Spring 프로젝트 생성이나 일부 기본 지원은 무료 기능에 포함된다. [JetBrains의 안내](https://blog.jetbrains.com/idea/2025/12/intellij-idea-unified-release/)에 따르면 고급 Spring 및 JVM 생태계 지원은 Ultimate 구독 기능이다. 지금은 Java 기초 프로젝트를 만드는 단계이므로 크게 신경 쓰지 않아도 된다.

## Q5. Toolbox App을 권장한다는데 왜 Installer로 설치할까?

설치 방법도 하나가 아니다. JetBrains는 [Toolbox App](https://www.jetbrains.com/toolbox-app/) 사용을 [권장](https://www.jetbrains.com/help/idea/installation-guide.html)하고 있다.

| 방법 | 특징 |
|---|---|
| Toolbox App | 설치, 업데이트, 이전 버전 관리를 한곳에서 할 수 있다. PyCharm, WebStorm, DataGrip처럼 여러 제품을 쓸 때 편하다 |
| **Standalone Installer (선택)** | IntelliJ 하나를 직접 설치하면서 과정을 이해하기 쉽다 |

현재 목표는 IntelliJ 하나를 직접 설치하고 구조를 이해하는 것이라서 Installer 방식을 골랐다. Toolbox는 JetBrains 프로그램을 여러 개 사용하게 될 때 써도 된다.

공식 문서 기준으로 Windows 10과 11을 지원하고, 8GB의 전체 RAM과 약 10GB의 디스크 공간 등을 권장한다. 다만 서버, 브라우저, Docker, 데이터베이스를 동시에 사용하면 훨씬 많은 메모리가 필요할 수 있다.

### 설치 단계

1. [JetBrains 공식 다운로드 페이지](https://www.jetbrains.com/idea/download/)에서 `IntelliJ IDEA` Windows Installer를 받는다. 일반 Intel/AMD PC는 x64, ARM 기반 PC는 ARM64용이다.
2. `.exe` 파일을 실행한다. "이 앱이 디바이스를 변경하도록 허용하시겠습니까?"가 나타나면 공식 사이트에서 받은 파일이 맞는지 확인하고 진행한다.
3. 설치 위치는 특별한 이유가 없다면 기본 경로를 유지한다.
4. Installation Options를 아래 표를 보고 고른다.
5. `Install`을 누르고, 완료되면 `Run IntelliJ IDEA`로 실행한다.

| 옵션 | 의미 | 판단 |
|---|---|---|
| Desktop Shortcut | 바탕화면 아이콘 | 필수는 아니다. 시작 메뉴에서도 실행할 수 있다 |
| Command-line Launcher PATH | 터미널에서 IntelliJ를 실행 | Java 개발 자체에 필수는 아니다 |
| Open Folder as Project | 탐색기에서 폴더를 우클릭해 프로젝트로 열기 | 편리하므로 추가해도 좋다 |
| File Association | `.java` 같은 파일을 더블 클릭하면 IntelliJ로 열기 | 개인 취향. VS Code와 함께 쓰면 모두 연결할 필요는 없다 |

여기서 PATH가 또 나와서 헷갈릴 수 있다. 앞선 글에서 등록한 JDK의 `bin` 경로는 `java`와 `javac`를 찾기 위한 것이고, 이 옵션은 IntelliJ 실행 명령을 터미널에서 찾기 위한 것이다. 서로 다른 목적이다.

첫 실행에서 기존 JetBrains IDE의 설정을 가져올지 물으면, 처음 사용하는 경우에는 새 설정으로 시작한다. 테마는 Light와 Dark 중 보기 편한 것을 선택하면 된다. "설치 후 반드시 해야 하는 설정 30가지" 같은 글을 보고 처음부터 모두 적용하면 나중에 "왜 내 IntelliJ는 강의 화면과 다르지?"라는 문제가 생길 수 있어서, 우선 기본 설정으로 진행한다. Java 기본 기능은 IntelliJ가 직접 제공하므로 VS Code처럼 Java Extension부터 설치할 필요도 없다.

## Q6. 새 프로젝트에 JDK 21은 어떻게 연결할까?

Welcome 화면에는 세 가지 선택지가 있다. `New Project`는 처음부터 만들 때, `Open`은 이미 내 컴퓨터에 있는 폴더를 열 때, `Get from VCS`는 GitHub 같은 원격 Repository에서 받아올 때 쓴다. 이번에는 Git을 섞지 않고 Java 프로젝트 자체에 집중하기 위해 `New Project`를 선택했다. 이미 프로젝트가 열려 있다면 `File → New → Project`다.

| 항목 | 값 | 이유 |
|---|---|---|
| Language | Java | |
| Name | `intellij-java-test` | 연습 프로젝트 이름 |
| Location | `C:\dev` | 프로젝트를 모아 둘 폴더 규칙을 정해두면 찾기 쉽다 |
| Build System | IntelliJ | 아래에서 설명 |
| **JDK** | 21 | 이 프로젝트가 사용할 JDK |
| Add sample code | 해제 | 직접 파일을 만드는 과정을 확인하려고 |
| Create Git repository | 해제 | IntelliJ와 Java에 집중하려고. 나중에 `git init`으로 연결할 수 있다 |

IntelliJ 안에 코드가 저장되는 것이 아니라 `C:\dev\intellij-java-test`라는 실제 Windows 폴더가 만들어진다. IntelliJ를 닫거나 제거하는 것과 이 폴더를 삭제하는 것은 별개의 작업이다. 폴더를 실제로 지우기 전에는 GitHub에 Push됐는지, Local에만 있는 변경사항은 없는지 확인하는 습관을 들이는 것이 좋다.

프로젝트를 만들었다고 GitHub에 Repository가 생기는 것도 아니고, 저장했다고 Push되는 것도 아니다. Git은 별도의 버전 관리 과정이라 Commit과 Push를 따로 해야 한다.

```mermaid
flowchart TD
    A["IntelliJ에서<br/>저장"] --> B["내 컴퓨터의<br/>프로젝트 폴더"]
    B -->|Commit| C["Local Git 기록"]
    C -->|Push| D["GitHub"]
```

JetBrains가 말하는 [Project](https://www.jetbrains.com/help/idea/creating-and-managing-projects.html)는 소스 코드, 테스트, 라이브러리, SDK, 설정 등을 함께 관리하는 최상위 단위다. 처음에는 하나의 개발 작업 전체를 담고 있는 큰 폴더라고 이해하면 된다.

### Build System은 왜 IntelliJ로 골랐을까?

Build System 항목에는 IntelliJ, Maven, Gradle이 있다. 또 새로운 프로그램이 등장해서 당황할 수 있는 부분이다. 컴파일, 테스트, 패키징, 외부 라이브러리 관리를 자동화하는 도구인데, 실제 Spring Boot 프로젝트에서는 Maven이나 Gradle을 자주 사용한다.

하지만 처음부터 함께 배우면 Dependency, Repository까지 개념이 한꺼번에 늘어난다. 현재 목표는 IDE와 JDK 연결을 이해하는 것이라서 IntelliJ를 선택했다. [JetBrains의 첫 Java 프로젝트 안내](https://www.jetbrains.com/help/idea/creating-and-running-your-first-java-application.html)에서도 IntelliJ 자체 Build System을 선택할 수 있다. Maven과 Gradle은 별도의 학습 주제로 남겨두었다.

### JDK가 목록에 없다면?

JDK 21을 정상적으로 설치했다면 IntelliJ가 자동으로 감지할 수 있다. 목록에 21이 보이면 그것을 선택하면 되고, `Download JDK`로 또 받을 필요는 없다. 21이 여러 개 보인다면 수업이나 프로젝트에서 요구하는 배포판을, 특별한 요구가 없다면 앞에서 설치한 Temurin을 고른다.

설치했는데 목록에 없다면 [`Add JDK from Disk`](https://www.jetbrains.com/help/idea/sdk.html)를 선택해 JDK Home Directory를 직접 지정한다. 이때 어떤 폴더를 골라야 하는지가 중요하다.

| 폴더 | 선택 |
|---|---|
| `C:\Program Files\Eclipse Adoptium\jdk-21...` | O |
| `C:\Program Files\Eclipse Adoptium\jdk-21...\bin` | X |

실행 파일이 `bin`에 있으니 그쪽을 골라야 할 것 같지만, IntelliJ는 JDK 전체 구조를 알아야 하기 때문에 **JDK 루트 폴더**를 선택한다. 앞선 `JAVA_HOME`과 같은 원리다. 확인이 끝나면 `Create`를 누른다.

## Q7. Run 버튼을 누르면 정확히 무슨 일이 일어날까?

프로젝트가 처음 열리면 메뉴가 많아 복잡해 보인다. 왼쪽은 파일 구조를 보여주는 [Project 창](https://www.jetbrains.com/help/idea/project-tool-window.html)(`Alt + 1`), 가운데는 코드를 쓰는 Editor, 아래는 Run과 Terminal 같은 Tool Window라고 단순하게 나누면 된다. 모든 버튼을 처음부터 외울 필요는 없다. 하단에 인덱싱이 진행 중이면 자동완성과 오류 검사에 쓸 정보를 분석하는 중이다. VS Code보다 처음에 더 무겁게 느껴질 수 있는 이유이기도 해서, 무조건 멈췄다고 생각하지 않고 상태 표시를 먼저 본다.

1. Project 창에서 `src`를 우클릭하고 `New → Java Class`를 선택한다. `src`는 IntelliJ가 Java 소스 위치(Source Root)로 인식하는 폴더라서, 아무 폴더가 아니라 이 아래에 만든다.
2. 이름을 `Main`으로 입력한다. `Main.java`와 `public class Main`이 같은 이름으로 만들어진다.
3. `main` 메서드를 작성한다. `main` 템플릿으로 빠르게 만들 수도 있지만, 처음에는 구조를 직접 한 번 써보는 것도 좋다. 자동완성은 `Ctrl + Space`로 열 수 있다.

```java
public class Main {
    public static void main(String[] args) {
        System.out.println("Hello IntelliJ!");
    }
}
```

VS Code를 사용하다 오면 "저장은 어디서 하지?"라는 생각이 들 수 있다. IntelliJ는 실행하거나 다른 애플리케이션으로 전환할 때 등에 자동으로 저장하는 방식이 기본이다. 저장 버튼을 안 눌렀는데 코드가 실행되는 것이 정상이고, 습관대로 `Ctrl + S`를 눌러도 괜찮다.

이제 `main` 왼쪽의 초록색 삼각형을 누르고 `Run 'Main.main()'`을 선택한다. 단축키는 `Shift + F10`이다. 아래쪽 Run 창에 `Hello IntelliJ!`가 나오면, 출력 문구를 `JDK 21 + IntelliJ 연결 완료!`로 바꿔 다시 실행해본다.

```text
JDK 21 + IntelliJ 연결 완료!

Process finished with exit code 0
```

`exit code 0`은 처음 보면 오류처럼 느껴질 수 있다. 하지만 일반적으로 프로그램이 정상적으로 종료됐다는 뜻이라서 걱정할 문구가 아니다.

```mermaid
flowchart LR
    A["Run 클릭"] --> B["Project 설정과<br/>JDK 21 확인"]
    B --> C["컴파일<br/>Main.java → Main.class"]
    C --> D["JVM에서 실행"]
    D --> E["Run 창에 결과 표시"]
```

Run 버튼을 눌렀다고 Java가 마법처럼 실행되는 것은 아니다. 터미널에서 `javac Main.java`, `java Main`을 입력하던 과정을 IDE가 관리해주는 것이다. 매번 `.class` 파일을 직접 확인하지 않아도 되지만 Compile 과정 자체가 사라진 것은 아니며, 결과는 `out` 같은 별도의 [출력 폴더](https://www.jetbrains.com/help/idea/project-settings-and-structure.html)에 저장된다. 그래서 IDE를 쓴다고 `javac`, JVM, JDK, PATH 같은 개념이 필요 없어지지는 않는다. 오히려 오류가 생겼을 때 알고 있어야 원인을 구분하기 쉽다.

처음 실행할 때 IntelliJ는 어떤 Main Class를 어떤 JDK로 실행할지 저장한 **Run Configuration**도 만든다. 처음에는 자동으로 만들어진 설정을 그대로 쓰면 된다. 하지만 `Main.java`와 `TestMain.java`처럼 `main`이 두 개가 되면 어느 쪽을 실행할지 선택해야 하고, 각각 다른 Run Configuration을 만들 수 있다.

프로젝트에 함께 생기는 `.idea` 폴더에는 [프로젝트 설정](https://www.jetbrains.com/help/idea/creating-and-managing-projects.html)이 들어 있으므로, 무슨 파일인지 모르는 상태에서 삭제하거나 수정하지 않는다.

Run 옆에는 Debug도 있다. Run이 프로그램을 일반적으로 실행한다면, Debug는 중간에 멈추면서 변수 값과 실행 흐름을 확인할 수 있게 해준다. 코드 왼쪽을 클릭해 빨간 점(Breakpoint)을 만들면 그 줄에서 실행이 잠시 멈춘다. 예상하지 못한 결과가 나올 때 유용하지만, 이번 글은 실행 환경 구축이 목표이므로 깊게 다루지는 않는다.

## Q8. 실행은 됐는데, 정말 JDK 21을 사용하고 있을까?

Windows에 JDK 21을 설치했다고 모든 IntelliJ Project가 자동으로 21을 사용하는 것은 아니다. Windows의 JAVA_HOME은 21인데 Project SDK는 17일 수도 있다. 그래서 `File → Project Structure`(`Ctrl + Alt + Shift + S`)에서 직접 확인한다.

| 설정 | 위치 | 이번 프로젝트 |
|---|---|---|
| Project SDK | Project → SDK | JDK 21 |
| Language Level | Project → Language Level | SDK default 또는 21 |
| Module SDK | Modules → Dependencies | Project SDK 사용 |

이름이 JDK가 아니라 SDK라서 다른 것인가 싶을 수 있다. SDK(Software Development Kit)는 특정 기술을 개발하기 위한 도구 묶음이라는 더 넓은 개념이고, Java 개발용 SDK가 바로 JDK다.

Language Level도 처음에는 상당히 헷갈린다. 이 프로젝트에서 사용할 Java 언어 기능의 수준을 정하는 항목이라, JDK는 21인데 Language Level은 17로 두는 것도 가능하다. Module마다 다른 SDK를 지정할 수도 있다. 하지만 별도의 이유가 없다면 처음에는 모두 21에 맞추는 것이 이해하기 쉽다.

IntelliJ 하단의 Terminal에서도 `java -version`과 `javac -version`을 실행해볼 수 있다. IntelliJ는 프로젝트에 지정된 JDK에 맞춰 내장 터미널의 [`JAVA_HOME`과 `PATH`를 구성하는 기능](https://www.jetbrains.com/help/idea/terminal-emulator.html)을 제공하므로, 프로젝트 설정에 따라 Windows 터미널과 결과가 다를 수도 있다. Gradle JVM이나 Maven JDK 설정도 따로 있지만, 이번에는 Build System이 IntelliJ라서 위의 세 가지만 확인하면 충분하다.

나중에 JDK 25를 설치하더라도 기존 프로젝트가 자동으로 바뀌는 것은 아니어서 Project SDK를 변경해야 할 수 있다. 단, 팀 프로젝트가 21을 기준으로 만들어졌다면 혼자 바꾸지 않는다. 다른 팀원의 환경이나 배포 환경에서 Compile 오류가 발생할 수 있다.

## Q9. 실행이 안 되면 다시 설치해야 할까?

오류가 발생하면 "설치를 잘못했나?"라고 생각하고 프로그램부터 다시 설치하기 쉽다. 하지만 실제 문제는 프로젝트 설정일 수도 있다. 그래서 오류 메시지를 먼저 읽고 다음 순서로 확인한다.

1. `java -version`과 `javac -version`이 정상인가?
2. Project SDK가 JDK 21이고, Module SDK가 그것을 사용하는가?
3. Language Level이 적절한가?
4. `main` 메서드가 존재하고, 올바른 Class를 실행하고 있는가?

| 증상 | 확인할 것 |
|---|---|
| `No SDK` | Project SDK에 JDK 21 지정. 없으면 `Add JDK from Disk` |
| `String`까지 빨간색이고 `Cannot resolve symbol`이 많다 | Project SDK, Module SDK, JDK 경로 |
| 다른 Java 버전을 쓴다 | Project SDK, Modules → Dependencies의 Module SDK |
| Java 21 문법이 오류로 나온다 | Language Level이 낮게 제한되어 있는지 |
| Run 버튼이 없다 | `main` 메서드의 형태, 파일이 `src` 안에 있는지 |
| `Java Class` 메뉴가 없다 | 선택한 폴더가 Source Root(`src`)인지 |
| 결과가 안 보인다 | Editor가 아니라 아래쪽 Run 창 |
| 코드를 바꿨는데 이전 결과가 나온다 | 다른 Main Class의 Run Configuration을 실행하고 있는지. 해당 `main` 옆 아이콘으로 다시 실행 |

예전 강의와 메뉴 위치나 New Project 화면이 다를 수도 있다. 그래서 버튼의 정확한 위치를 외우기보다 `Project Structure`, `SDK`, `Run` 같은 기능 이름을 기억하는 편이 낫다. 모르는 기능은 `Shift`를 두 번 눌러 [Search Everywhere](https://www.jetbrains.com/help/idea/searching-everywhere.html)에서 찾고, 설정 창은 `Ctrl + Alt + S`로 연다. VS Code와는 단축키가 다르다는 점도 알아둔다.

버튼을 외우는 것보다 확인하는 습관이 더 중요하다고 정리했다. 지금 어떤 Project이고, 어떤 JDK를 쓰고, 어떤 Class를 수정하고, 어떤 Run Configuration을 실행하고, 결과는 어디에 나오는가. 이 다섯 가지를 확인하면 초반 혼란이 크게 줄어들고, 무작정 IntelliJ를 삭제하고 다시 설치하는 일도 줄일 수 있다.

새 PC에 설치할 때도 순서는 같다. IntelliJ를 설치한다고 개발용 JDK가 따라오는 것은 아니므로, JDK를 먼저 설치해 `java -version`과 `javac -version`을 확인한 뒤 IntelliJ를 설치하고 Project JDK를 연결한다.

## 정리

- [ ] `java -version`과 `javac -version`에서 21을 확인했다
- [ ] IntelliJ IDEA를 설치하고 Windows 설치 옵션의 의미를 확인했다
- [ ] Project JDK로 JDK 21을 선택했다. 직접 지정할 때는 `bin`이 아닌 JDK 루트 폴더를 골랐다
- [ ] `src`에 `Main.java`를 만들고 Run 창에서 결과와 `exit code 0`을 확인했다
- [ ] `File → Project Structure`에서 Project SDK와 Language Level을 확인했다

이번 글에서 가장 중요한 것은 **IntelliJ와 JDK의 역할을 구분하는 것**이었다. IntelliJ는 코드를 작성하고 프로젝트를 관리하며 Build와 Run을 편하게 처리한다. 컴파일러와 실행 환경을 제공하는 것은 JDK 21이다. 그래서 Run 버튼도 `javac`, `java`와 완전히 다른 실행 원리가 아니다.

이제 Java 코드를 작성하고 Compile하고 실행하는 기본 환경까지 준비됐다. 하지만 아직 Java 웹 애플리케이션을 서버 형태로 실행하는 환경은 다루지 않았다. 다음 글에서는 Apache Tomcat을 설치하고 JDK 21과 연결한 뒤, `localhost`로 접속하는 데까지 확인한다.
