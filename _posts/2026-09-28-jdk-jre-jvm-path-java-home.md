---
layout: post
title: "JDK를 설치하면서 이해한 JDK·JRE·JVM과 PATH·JAVA_HOME"
description: "java를 입력하면 Windows가 실행 파일을 찾는 과정을 따라가며, 폴더 목록인 PATH와 JDK 위치 하나를 담는 JAVA_HOME을 구분했다."
date: 2026-09-28 15:29:00 +0900
categories: dev-setup
learningOrder: 65
mermaid: true
tags:
  - java
  - jdk
  - jdk21
  - eclipse-temurin
  - windows
---

Java 공부를 시작하려면 먼저 컴퓨터가 Java 코드를 만들고 실행할 수 있는 환경이 필요하다. Java로 코드를 작성하는 것은 사람이 이해할 수 있는 형태로 명령을 적는 과정이고, 컴퓨터는 그 `.java` 파일을 그대로 실행할 수 없다. 실행할 수 있는 형태로 바꾸고 실제로 실행해 주는 도구가 필요한데, 그 역할을 하는 것이 **JDK(Java Development Kit)** 다.

실제 설치 과정은 [이전 글]({{ site.baseurl }}{% post_url 2026-09-24-jdk21-java-home-setup %})에서 먼저 정리했다. 이번 글에서는 수업에서 사용하는 JDK 21을 기준으로, 설치하면서 헷갈렸던 이름들을 하나씩 정리한다.

## Q1. JDK, JRE, JVM은 각각 따로 있는 것일까?

처음에는 JDK, JRE, JVM이라는 단어가 각각 따로 존재하는 것처럼 보여 헷갈렸다. 하지만 구조를 안쪽부터 보면 이해하기 쉽다. 가장 안쪽에 JVM이 있고, 여기에 실행에 필요한 기능을 더한 것이 JRE, 다시 개발 도구를 더한 것이 JDK다.

```mermaid
flowchart TD
    subgraph JDK["JDK - Java 개발에 필요한 전체 환경"]
        T["개발 도구<br/>javac, jshell, javap, jar, javadoc, jdb"]
        subgraph JRE["JRE - Java 프로그램 실행 환경"]
            L["표준 라이브러리"]
            V["JVM - 바이트코드를 실행"]
        end
    end
```

**JVM(Java Virtual Machine)** 은 `.class` 파일에 들어 있는 바이트코드를 읽고 실행하는 가상 머신이다. Windows, macOS, Linux는 서로 다른 운영체제라서, 각 환경에 맞는 JVM이 중간에서 바이트코드를 실행해 준다. 처음 배울 때는 "Java 코드를 실행하기 위해 컴퓨터 안에 만들어 놓은 Java 전용 가상 컴퓨터" 정도로 이해했다. 안에는 클래스 로더, 바이트코드 검증, 실행 엔진, 메모리 관리 등의 기능이 들어 있다.

그런데 JVM만 있다고 모든 프로그램을 바로 실행할 수 있는 것은 아니다. `System.out.println("Hello");`처럼 자연스럽게 사용하는 기능도 Java의 표준 라이브러리를 이용한다. 이 표준 라이브러리와 JVM을 포함한 실행 환경이 **JRE(Java Runtime Environment)** 다. JDK는 JRE에 `javac` 같은 개발 도구까지 더한 것이라서, 개발자는 보통 JDK 하나를 설치하면 된다.

## Q2. javac와 java는 왜 두 개로 나뉘어 있을까?

JDK의 도구 중 처음에 가장 자주 보게 되는 것이 `javac`와 `java`다. 이름은 비슷하지만 역할이 다르다. `javac`는 사람이 작성한 `.java` 파일을 JVM이 읽을 수 있는 `.class` 바이트코드로 바꾸는 컴파일러다. 문법에 문제가 있으면 이 과정에서 오류가 표시된다. `java`는 만들어진 프로그램을 실행할 때 쓴다.

```mermaid
flowchart LR
    A["Hello.java"] -->|"javac Hello.java"| B["Hello.class"]
    B -->|"java Hello"| C["JVM이 바이트코드를<br/>읽어 실행"]
```

코드를 작성하는 것과 컴퓨터가 그 코드를 실행하는 것은 같은 과정이 아니라는 점을 이 구조를 통해 이해할 수 있었다.

설치 폴더 안을 보면 이 명령들의 정체도 보인다. Eclipse Temurin JDK를 기본 설정으로 설치했다면 `C:\Program Files\Eclipse Adoptium\jdk-21...\bin` 폴더에 `javac.exe`, `java.exe`, `jshell.exe`, `javap.exe`, `jar.exe`, `javadoc.exe`, `jdb.exe`가 있다. PowerShell에서 `javac Hello.java`라고 입력할 수 있는 것도 결국 Windows가 이 `javac.exe`를 찾아 실행하기 때문이다.

## Q3. 최신 버전이 있는데 왜 21을 설치했을까?

Java는 6개월 주기로 새로운 기능 릴리스가 나오고, 그중 일부가 장기간 지원되는 **LTS(Long-Term Support)** 버전으로 운영된다. Java 8, 11, 17, 21, 25가 대표적이고, [Oracle의 지원 로드맵](https://www.oracle.com/java/technologies/java-se-support-roadmap.html)에서도 21과 25가 LTS로 구분되어 있다.

작성 시점 기준 최신 LTS는 Java 25다. 개인 공부라면 최신 버전을 사용할 수도 있다. 하지만 수업이나 팀 프로젝트에서는 버전을 맞추는 것이 중요하다. 버전이 서로 다르면 사용하는 문법, 라이브러리, 프레임워크 설정, 빌드 환경에서 차이가 생길 수 있기 때문이다. 그래서 최신 버전을 무조건 설치하기보다 **수업에서 사용하는 버전**인 21에 맞췄다. Java 21은 2023년 9월에 나온 LTS 버전이고, 현재도 Eclipse Temurin에서 설치 파일이 제공되고 있다.

JDK를 고를 때는 이름이 여러 개라는 점도 눈에 띈다. Java의 원본 소스는 OpenJDK라는 오픈소스 프로젝트를 기반으로 개발되고, 여러 회사와 프로젝트가 이를 바탕으로 배포판을 만든다. Eclipse Temurin, Oracle JDK, Amazon Corretto, Microsoft Build of OpenJDK가 그 예다. 이름은 달라도 모두 Java 개발에 사용할 수 있고, 이번 수업에서는 Eclipse Temurin을 사용했다.

```mermaid
flowchart LR
    A["OpenJDK<br/>(오픈소스 프로젝트)"] --> B["Eclipse Temurin<br/>(수업에서 사용)"]
    A --> C["Oracle JDK"]
    A --> D["Amazon Corretto"]
    A --> E["Microsoft Build<br/>of OpenJDK"]
```

## Q4. java라고만 입력했는데 컴퓨터는 어떻게 찾을까?

처음 환경 변수를 배우면서 `PATH`와 `JAVA_HOME`이 가장 헷갈렸다. 둘의 역할부터 나눠서 보기로 했다.

먼저 `PATH`는 Windows가 명령어에 해당하는 실행 파일을 찾을 때 확인하는 **폴더 목록**이다. PowerShell에 `java`라고 입력했다고 해서 Windows가 처음부터 `java.exe`의 위치를 알고 있는 것은 아니다. 등록된 경로를 앞에서부터 차례대로 확인한다.

```text
C:\Windows\system32
C:\Windows
C:\Windows\System32\WindowsPowerShell\v1.0
C:\Program Files\Git\cmd
C:\Program Files\Eclipse Adoptium\jdk-21...\bin   ← 여기서 java.exe 발견
...
```

JDK의 `bin` 폴더에서 `java.exe`를 발견하면 그 프로그램을 실행한다. 그래서 어느 폴더에서든 `java`와 `javac`를 쓸 수 있다. 반대로 JDK를 설치했더라도 `PATH`가 제대로 등록되지 않았다면 `'java' 용어가 ... 인식되지 않습니다`와 같은 오류가 발생할 수 있다.

```mermaid
flowchart TD
    A["java 입력"] --> B["PATH의 폴더를 앞에서부터 확인"]
    B --> C{"java.exe가 있는가?"}
    C -->|있다| D["실행"]
    C -->|"끝까지 없다"| E["'java' 용어가 ... 인식되지 않습니다"]
```

## Q5. PATH로 찾을 수 있는데 JAVA_HOME은 왜 또 있을까?

`JAVA_HOME`은 JDK가 설치된 위치 하나를 저장하는 환경 변수다. 여러 폴더를 순서대로 검색하기 위한 것이 아니라, 내 컴퓨터에서 사용하는 JDK가 어디에 설치되어 있는지 알려주는 **주소**라고 이해하면 쉽다. IntelliJ, Gradle, Spring 같은 개발 도구가 JDK의 위치를 찾을 때 사용하는 경우가 있다.

| 구분 | PATH | JAVA_HOME |
|------|------|-----------|
| 역할 | 실행 파일을 찾을 폴더 목록 | JDK가 설치된 위치 |
| 형태 | 여러 경로 | 하나의 JDK 경로 |
| 예시 | `C:\Program Files\Eclipse Adoptium\jdk-21...\bin` | `C:\Program Files\Eclipse Adoptium\jdk-21...` |
| 사용 목적 | `java`, `javac` 명령 실행 | 개발 도구가 JDK 위치 확인 |

경로를 나란히 놓고 보니 차이가 하나 더 보인다. `PATH`에는 실제 실행 파일이 들어 있는 `bin` 폴더까지 포함되고, `JAVA_HOME`은 JDK 자체의 설치 폴더를 가리킨다.

## 정리

처음에는 아래 관계만 기억해 두면 좋을 것 같다.

| 이름 | 한 줄 정리 |
|---|---|
| JDK | Java 개발에 필요한 전체 환경 |
| JRE | Java 프로그램 실행 환경 |
| JVM | Java 바이트코드를 실제로 실행 |
| `javac` / `java` | 컴파일 / 실행 |
| `PATH` | `java.exe`, `javac.exe` 같은 명령을 찾기 위한 경로 |
| `JAVA_HOME` | JDK가 설치된 위치 |

마지막으로 다음 명령을 실행했을 때 모두 JDK 21을 정상적으로 가리키면 설치가 끝난 것이다.

```powershell
java -version
javac -version
echo $env:JAVA_HOME
```

이제 컴퓨터가 Java 코드를 컴파일하고 실행할 수 있는 기본 개발 환경이 준비되었다.
