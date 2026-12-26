---
layout: post
title: "Tomcat 설치하고 localhost에서 실행하기"
description: "수업에서 배우기 전에 공식 문서를 보며 Tomcat 11을 ZIP으로 설치하고 JDK 21과 연결한 기록이다. Servlet 개발은 다음으로 미뤘다."
date: 2026-09-24 23:08:00 +0900
categories: dev-setup
learningOrder: 80
mermaid: true
tags:
  - tomcat
  - servlet
  - java
  - localhost
---

> **이 글의 위치**
>
> 이 글은 아직 수업에서 Servlet/JSP와 Tomcat을 본격적으로 배우기 전에, 공식 문서와 자료를 찾아보며 먼저 개발환경을 구축해본 기록이다. 그래서 지금은 **Tomcat이 무엇인지 이해하고, JDK 21과 연결해서 직접 서버를 실행한 뒤 localhost에 접속하는 것**까지를 목표로 한다.
>
> 이후 수업에서 Servlet, JSP, WAR 배포, Context, IntelliJ 연동 등을 실제로 배우면 처음 개념부터 다시 검토하고 내용을 추가할 예정이다. Tomcat은 버전에 따라 지원하는 Servlet/Jakarta EE 규격과 Java 최소 버전이 다르므로, 수업에서 특정 버전을 지정한다면 **수업에서 사용하는 버전을 우선한다.**

앞선 Dev Setup에서는 JDK 21을 설치해 `java -version`과 `javac -version`을 확인했고, IntelliJ IDEA에 연결해서 `JDK 21 + IntelliJ 연결 완료!`를 출력하는 프로그램까지 실행했다. 그런데 앞으로 만들고 싶은 것은 단순한 Java 프로그램만은 아니다. 브라우저에서 `http://localhost:8080`으로 접속했을 때 Java 프로그램이 요청을 받고 HTML을 응답하는 **웹 애플리케이션**을 만들고 싶을 수 있다.

이때 웹 서버, HTTP, Servlet, Servlet Container, Port 같은 용어가 갑자기 많아진다. 특히 Tomcat을 검색하면 어떤 글에서는 웹 서버라고 하고, 다른 글에서는 WAS라고 하고, 또 다른 글에서는 Servlet Container라고 설명한다. 처음 공부하는 입장에서는 "그래서 정확히 뭐라는 거지?"라는 생각이 들 수 있다. 그래서 바로 설치하지 않고 용어부터 하나씩 정리했다.

## Q1. `localhost:8080`에 접속한다는 것은 무슨 뜻일까?

Tomcat을 이해하려면 브라우저와 서버의 관계부터 알아야 했다. 브라우저에 주소를 입력하면 브라우저가 서버에 요청(Request)을 보내고, 서버는 필요한 작업을 처리한 뒤 결과를 응답(Response)으로 돌려준다. 요청을 보내는 쪽이 Client, 받아서 처리하는 쪽이 Server다. Chrome, Edge, Safari뿐 아니라 모바일 앱도 Client가 될 수 있다.

둘이 요청과 응답을 주고받을 때 쓰는 대표적인 통신 규칙이 HTTP(HyperText Transfer Protocol)다. 예를 들어 `http://localhost:8080/hello`에 접속하면 브라우저는 대략 "`/hello` 페이지를 주세요"라는 요청을 보내는 셈이다.

`localhost`는 앞선 VS Code 글에서도 잠깐 봤다. 아주 쉽게 말하면 **현재 내가 사용하고 있는 컴퓨터 자신**이다. 인터넷 어딘가에 있는 서버가 아니라 내 컴퓨터에서 실행 중인 서버에 접속한다는 뜻이다. 함께 자주 보이는 `127.0.0.1`은 IPv4에서 자신의 컴퓨터를 가리키는 대표적인 Loopback 주소라서, 개발할 때는 두 주소가 비슷한 용도로 쓰이는 경우가 많다.

그런데 왜 뒤에 `:8080`이 붙을까? 내 컴퓨터 안에서도 데이터베이스, 개발 서버, Tomcat이 동시에 실행될 수 있다. 그러면 들어온 요청을 어떤 프로그램에 전달할지 구분해야 하고, 이때 쓰는 것이 Port다. 단순하게 비유하면 IP 주소는 건물 주소, Port는 건물 안의 방 번호다.

```mermaid
flowchart TD
    A["브라우저의 요청<br/>localhost:8080"] --> B["내 컴퓨터"]
    B -->|8080| C["Tomcat"]
    B -.->|다른 Port| D["데이터베이스"]
    B -.->|다른 Port| E["개발 서버"]
```

| 부분 | 뜻 |
|---|---|
| `http` | HTTP 통신 |
| `localhost` | 현재 내 컴퓨터 |
| `8080` | Tomcat의 기본 HTTP Connector가 사용하는 Port |

합치면 "내 컴퓨터의 8080 Port에서 실행 중인 Tomcat에게 요청을 보내라"는 의미가 된다.

## Q2. 그러면 파일을 전달하는 웹 서버만 있으면 되지 않을까?

웹 서버는 HTTP 요청을 받고 웹 콘텐츠를 응답하는 서버 프로그램이다. `index.html`, `style.css`, `logo.png`처럼 이미 준비되어 있는 정적 파일이라면 요청받은 파일을 그대로 전달하면 된다.

하지만 모든 웹사이트가 파일만 전달하지는 않는다. 로그인 기능을 생각해보면 사용자 정보를 확인하고, DB를 조회하고, 비밀번호를 확인해서 성공과 실패를 판단해야 한다. 쇼핑몰이라면 상품 목록 조회, 장바구니 계산, 결제 처리도 필요하다. 저장된 HTML 하나를 전달하는 것으로는 부족하고, 서버에서 프로그램이 실행되어야 한다.

Java에서 이런 일을 하는 것이 **Servlet**이다. 처음에는 "Java로 웹 요청을 처리하기 위한 서버 측 Java 프로그램" 정도로 이해하면 된다. Jakarta Servlet 계열에서는 대략 이런 코드를 볼 수 있다.

```java
@WebServlet("/hello")
public class HelloServlet extends HttpServlet {

    @Override
    protected void doGet(
            HttpServletRequest request,
            HttpServletResponse response) throws IOException {

        response.getWriter().println("Hello Servlet!");
    }
}
```

지금은 이 코드를 이해할 필요가 없다. 아직 Servlet 개발을 배우는 단계가 아니고, 요청을 Java 코드로 처리해서 응답한다는 구조만 보면 된다.

## Q3. 그런데 Servlet은 누가 실행해줄까?

Servlet Class를 하나 만들었다고 브라우저 요청이 자동으로 연결되는 것은 아니다. 누군가는 HTTP 요청을 받고, 어떤 Servlet이 처리할지 찾고, Request와 Response 객체를 만들어 Servlet을 실행하고, 그 결과를 브라우저에 돌려줘야 한다. 내가 작성한 Java Class가 이것을 모두 직접 관리하려면 너무 복잡하다.

이 역할을 하는 것이 **Servlet Container**이고, Web Container라고 부르기도 한다. 바로 여기에서 Tomcat이 등장한다. [Tomcat 공식 문서](https://tomcat.apache.org/tomcat-11.0-doc/index.html)에서도 Tomcat을 Servlet/JSP Container로 설명한다.

```mermaid
sequenceDiagram
    participant B as Browser
    participant T as Tomcat
    participant S as Servlet
    B->>T: HTTP Request (GET /hello)
    T->>T: URL에 맞는 Servlet 찾기
    T->>S: 실행
    S-->>T: 처리 결과
    T-->>B: HTTP Response
```

## Q4. 그래서 Tomcat은 웹 서버일까, 아닐까?

여기서 조금 정확하게 정리해야 했다. Tomcat은 HTTP 요청을 직접 받고, [Default Servlet](https://tomcat.apache.org/tomcat-11.0-doc/default-servlet.html)으로 정적 파일도 제공할 수 있다. 웹 서버처럼 동작하는 기능도 가지고 있는 것이다. 하지만 Tomcat을 공부하는 이유는 정적 웹 서버 기능보다 Java 웹 애플리케이션을 실행하는 Container 역할에 있다.

그래서 지금 단계에서는 **HTTP Server 기능도 가진 Java Servlet/JSP Container**라고 이해하면 비교적 정확하다. 헷갈리기 쉬운 이름도 두 가지 있었다.

| 헷갈리는 것 | 구분 |
|---|---|
| Apache HTTP Server | 둘 다 Apache라는 이름이 들어가지만 서로 다른 프로젝트다. 이쪽은 대표적인 Web Server이고, 이번에 설치할 것은 **Apache Tomcat**이다 |
| Jakarta EE Application Server | Tomcat은 Jakarta EE 전체를 구현한 서버가 아니다. [Apache 공식 사이트](https://tomcat.apache.org/)도 Servlet, Pages(JSP), EL, WebSocket 등 기술의 일부를 구현한다고 설명한다 |

## Q5. 버전은 가장 최신을 설치하면 될까?

앞에서 JDK 21을 설치했으니 Tomcat도 가장 높은 버전을 받으면 될 것 같지만, **프로젝트가 사용하는 Servlet 규격이 더 중요하다.** 2026년 9월 현재 [공식적으로 지원되는 주요 버전](https://tomcat.apache.org/whichversion.html)은 다음과 같다.

| Tomcat | 최신 릴리스 | Servlet | 계열 | 필요한 Java | 패키지 |
|---|---|---|---|---|---|
| 11.0.x | 11.0.26 | 6.1 | Jakarta EE 11 | 17 이상 | `jakarta.servlet` |
| 10.1.x | 10.1.60 | 6.0 | Jakarta EE 10 | 11 이상 | [`jakarta.servlet`](https://tomcat.apache.org/tomcat-10.1-doc/servletapi/index.html) |
| 9.0.x | 9.0.122 | 4.0 | Java EE 8 | 8 이상 | [`javax.servlet`](https://tomcat.apache.org/tomcat-9.0-doc/servletapi/index.html) |

JDK 21은 세 버전의 최소 요구사항을 모두 충족한다. 그래서 Java 버전만 보면 무엇을 골라도 되지만, 패키지 이름이 갈린다. Java EE가 Eclipse Foundation으로 이전되면서 Jakarta EE로 발전했고 `javax.*`가 `jakarta.*`로 바뀌었기 때문이다. [공식 다운로드 페이지](https://tomcat.apache.org/download-11.cgi)도 Tomcat 9 이하에서 쓰던 애플리케이션은 코드 변경이 필요할 수 있다고 안내한다.

강의 자료에 `import javax.servlet.http.HttpServlet;`이 나오면 Tomcat 9 기준일 가능성을, `import jakarta.servlet.http.HttpServlet;`이면 Tomcat 10 이상인지를 확인해야 한다. 그래서 수업이 정하는 버전이 중요하다.

| 강의 자료의 import | 확인할 버전 |
|---|---|
| `javax.servlet.http.HttpServlet` | Tomcat 9 기준일 가능성 |
| `jakarta.servlet.http.HttpServlet` | Tomcat 10 이상인지 확인 |

아직 수업 버전이 지정되지 않았으므로 지금은 독학용으로 **Tomcat 11**을 골랐다. 공식 지원 중인 최신 주요 버전이고, Java 17 이상이 필요하니 JDK 21과 함께 쓸 수 있다. 다만 수업에서도 반드시 11을 쓴다는 의미는 아니다. Tomcat 9를 쓴다고 하면 아래의 다운로드 부분을 그대로 따르지 않고 지정된 버전을 설치해 `javax.servlet` 기준으로 내용을 다시 추가하면 되고, 10.1이라면 JDK 21과의 조합도 가능하니 그 버전으로 실습을 다시 기록하면 된다.

## Q6. 편한 Installer를 두고 왜 ZIP으로 받았을까?

공식 다운로드 페이지에는 Windows zip과 Windows Service Installer가 모두 있다. Installer를 쓰면 설치 과정은 편하다. 하지만 지금은 Tomcat의 구조를 공부하는 것이 목적이라 ZIP을 골랐다. 직접 압축을 풀면 `bin`, `conf`, `logs`, `webapps` 폴더와 `startup.bat`, `server.xml` 같은 파일을 눈으로 확인할 수 있다.

1. [Apache Tomcat 공식 사이트](https://tomcat.apache.org/)에서 [Tomcat 11 다운로드 페이지](https://tomcat.apache.org/download-11.cgi)로 이동한다.
2. `Binary Distributions → Core → Windows zip`을 받는다. 파일 이름은 `apache-tomcat-11.0.26-windows-x64.zip`처럼 보인다. 직접 빌드하기 위한 Source Code와 헷갈리지 않아야 한다.
3. `모두 압축 풀기`로 `C:\dev\apache-tomcat-11.0.26`에 푼다. `Next → Next → Install` 과정은 없다.
4. 폴더를 열었을 때 `bin`, `conf`, `webapps`가 바로 보이는지 확인한다.

위치가 반드시 `C:\dev`여야 하는 것은 아니다. `C:\tomcat` 아래에 두어도 된다. 다만 `Downloads\새 폴더\개발\서버\톰캣\...`처럼 지나치게 깊은 곳보다는 쉽게 기억할 수 있는 단순한 경로가 관리하기 편하다.

압축을 풀 때 `apache-tomcat-11.0.26\apache-tomcat-11.0.26\bin`처럼 한 단계 더 들어갈 수도 있다. 이때는 `bin`, `conf`, `webapps`가 바로 들어 있는 안쪽 폴더가 진짜 Tomcat Root다.

[공식 문서](https://tomcat.apache.org/tomcat-11.0-doc/introduction.html)에서 설명하는 폴더들을 하나씩 열어보면 역할은 이렇다.

| 폴더 | 역할 |
|---|---|
| `bin` | 실행과 종료 Script. `startup.bat`(시작), `shutdown.bat`(종료), `catalina.bat`(핵심 Script). Linux/macOS에서는 `.sh`를 쓴다 |
| `conf` | 설정 파일. 가장 중요한 것 중 하나가 HTTP Port가 들어 있는 `server.xml`이다 |
| `lib` | Tomcat 공용 Library |
| `logs` | 실행 로그. "왜 안 켜지지?", "Port가 충돌했나?" 싶을 때 본다 |
| `webapps` | [웹 애플리케이션이 배포되는 기본 위치](https://tomcat.apache.org/tomcat-11.0-doc/deployer-howto.html). `webapps\ROOT`가 `http://localhost:8080/`의 기본 페이지와 연결된다 |
| `work`, `temp` | 작업용 파일과 임시 파일. 처음에는 직접 수정할 필요가 없다 |

이 폴더는 프로젝트 Repository 안에 넣지 않는다. Tomcat은 실행 환경이라 애플리케이션 소스와 별도로 관리하는 것이 자연스럽다.

## Q7. 압축만 풀었는데 Tomcat은 JDK를 어떻게 찾을까?

Tomcat도 Java로 작성된 애플리케이션이라 실행하려면 Java가 필요하다. Startup Script는 `JAVA_HOME` 또는 `JRE_HOME`에서 Java 위치를 찾고, [둘 다 있으면 `JRE_HOME`이 우선](https://tomcat.apache.org/tomcat-11.0-doc/RUNNING.txt)된다. 여기서는 앞서 JDK를 설치할 때 `Set or override JAVA_HOME variable` 옵션으로 설정한 `JAVA_HOME`을 사용한다.

그런데 Tomcat 문서를 보면 `CATALINA_HOME`이라는 단어를 계속 만나게 된다. 처음에는 또 환경변수가 하나 생긴 것 같아 부담스럽다. 하지만 `JAVA_HOME`과 비교하면 의미는 단순하다.

| 환경변수 | 가리키는 곳 | 올바른 예 | 잘못된 예 |
|---|---|---|---|
| `JAVA_HOME` | JDK Root | `C:\Program Files\Eclipse Adoptium\jdk-21...` | `...\jdk-21...\bin` |
| `CATALINA_HOME` | Tomcat Root | `C:\dev\apache-tomcat-11.0.26` | `C:\dev\apache-tomcat-11.0.26\bin` |

**꼭 환경변수로 만들어야 할까?** `CATALINA_HOME`이 없어도 Script가 자기 위치를 기준으로 값을 추정하기는 한다. 하지만 공식 `RUNNING.txt`는 자동 판단이 실패할 수 있으니 명시적으로 설정하는 것을 권장한다. 두 변수를 구분해서 이해하기도 좋아서 직접 설정했다.

반대로 하지 않은 것도 있다. `CATALINA_BASE`는 특정 실행 Instance의 설정을 본체와 분리할 때 쓰는데, 지정하지 않으면 `CATALINA_HOME`과 같은 위치를 사용한다. Tomcat 하나를 처음 실행하는 지금은 필요 없다. PATH에 Tomcat의 `bin`을 넣는 것도 필수가 아니다. 필요하지 않은 PATH를 계속 늘리기보다 구조를 먼저 이해하는 쪽이 낫다고 봤다.

설정 순서는 다음과 같다.

1. Windows 검색창에 `환경 변수`를 검색해 `시스템 환경 변수 편집`을 열고 `환경 변수` 버튼을 누른다.
2. 시스템 변수 영역에서 `새로 만들기`를 누른다.
3. 변수 이름에 `CATALINA_HOME`, 변수 값에 실제로 압축을 푼 경로를 넣고 저장한다.
4. 기존 Command Prompt를 닫고 새로 연다. 변경 전부터 열려 있던 터미널은 이전 값을 가지고 있을 수 있다.

새 Command Prompt에서 확인한다.

```cmd
echo %JAVA_HOME%
java -version
javac -version
echo %CATALINA_HOME%
```

Java 21 계열과 두 Root 경로가 나오면 된다. 이어서 `bin`으로 이동해 Script가 실제로 있는지도 본다.

```cmd
cd %CATALINA_HOME%\bin
dir
```

목록에 `startup.bat`, `shutdown.bat`, `catalina.bat`이 보이면 준비가 끝난 것이다.

## Q8. `startup.bat`이 실행되면 성공한 걸까?

이제 실행한다. `bin` 폴더 안이라면 `startup.bat`만 입력해도 된다.

```cmd
%CATALINA_HOME%\bin\startup.bat
```

새 Command Prompt 창이 나타나고 여러 로그가 출력될 수 있다. 처음에는 글자가 너무 많이 나와 오류처럼 보일 수 있지만, 서버 프로그램은 실행 과정에서 상태를 로그로 출력한다. 심각한 Exception이나 종료 메시지가 없는지, 서버를 시작했다는 내용이 있는지 먼저 본다.

하지만 `startup.bat`이 실행됐다고 끝내면 안 된다. 브라우저에서 `http://localhost:8080`에 접속해 Tomcat 기본 화면이 나와야 프로세스 실행, HTTP Connector 동작, 8080 접근, 기본 웹 애플리케이션 응답까지 확인한 것이 된다.

```mermaid
flowchart TD
    A["startup.bat 실행"] --> B["JAVA_HOME / JRE_HOME으로 Java 선택"]
    B --> C["server.xml 읽기"]
    C --> D[8080 Port에서 대기]
    D --> E["브라우저가 localhost:8080 요청"]
    E --> F[ROOT 애플리케이션이 기본 화면 응답]
    F --> G["shutdown.bat 실행"]
    G --> H[8080 해제, 접속 안 됨]
```

확인이 끝났으면 종료도 해본다.

```cmd
%CATALINA_HOME%\bin\shutdown.bat
```

브라우저를 새로고침했을 때 더 이상 접속되지 않아야 한다. 이렇게 시작하면 접속되고 종료하면 실패하는 것을 직접 확인하면 서버가 켜지고 꺼진다는 개념이 더 쉽게 이해된다. HTML 파일을 브라우저로 그냥 열었던 것과 달리, 서버는 요청을 받기 위해 계속 실행 상태를 유지해야 한다.

사용한 뒤 종료하는 습관도 필요하다. Tomcat을 켜 둔 채 또 실행하거나 다른 개발 서버가 같은 Port를 쓰려고 하면 충돌할 수 있다.

## Q9. localhost가 안 열리면 무엇부터 볼까?

무작정 다시 설치하기 전에 오류를 확인한다. 콘솔에 오류가 있는지, `JAVA_HOME`과 `java -version`이 정상인지, 8080이 사용 중인지, `logs` 폴더에 오류가 남았는지 순서로 본다.

`startup.bat`을 탐색기에서 더블 클릭하면 오류가 난 뒤 창이 너무 빨리 닫혀 내용을 읽지 못할 수 있다. 이럴 때는 Command Prompt에서 직접 실행한다.

```cmd
cd %CATALINA_HOME%\bin
catalina.bat run
```

`startup.bat`은 Tomcat을 별도로 시작하지만, `catalina.bat run`은 현재 콘솔에서 실행하기 때문에 로그가 그대로 남는다. 오류를 확인할 때는 이쪽이 편할 수 있다. `catalina.bat start`와 `catalina.bat stop`으로도 시작하고 종료할 수 있다.

| 증상 | 확인할 것 |
|---|---|
| `JAVA_HOME is not defined correctly` | JDK 설치 여부, `bin`까지 넣지 않았는지, `%JAVA_HOME%\bin\java.exe`가 실제로 있는지, 새 터미널인지. Command Prompt에서 `where java` |
| `CATALINA_HOME` 오류 | `echo %CATALINA_HOME%` 결과가 Tomcat Root인지, `%CATALINA_HOME%\bin\startup.bat`이 있는지, 압축이 한 단계 더 들어갔는지 |
| `Address already in use` | 다른 프로그램이나 이미 켜 둔 Tomcat이 8080을 쓰는지 |
| 어떤 Java로 실행되는지 모르겠다 | `version.bat` 또는 `catalina.bat version`에서 Server Version과 Java Home |

`where`는 Command Prompt 기준이다. PowerShell에서는 `where`가 다른 명령의 별칭이므로 `where.exe java`로 입력해야 한다.

가장 흔하게 만날 수 있는 문제 중 하나는 [공식 `RUNNING.txt`](https://tomcat.apache.org/tomcat-11.0-doc/RUNNING.txt)에도 나오는 8080 충돌이다. 이미 다른 프로그램이 8080을 쓰고 있는데 Tomcat도 "나도 8080 사용할래" 하는 상황이다. 먼저 누가 쓰는지 확인한다.

```cmd
netstat -ano | findstr :8080
tasklist | findstr 12345
```

첫 명령 결과의 마지막 숫자가 PID(Process ID)이고, 두 번째 명령의 `12345`를 그 값으로 바꾸면 어떤 프로그램인지 알 수 있다. 모르는 Process를 무작정 종료하지 않는다.

그 프로그램을 끌 수 없다면 Tomcat의 Port를 바꾼다. `conf\server.xml`에서 `8080`을 검색해 HTTP Connector의 값을 고친다.

```xml
<Connector port="8081" ... />
```

설정 파일은 시작할 때 읽히므로 [Tomcat을 재시작](https://tomcat.apache.org/tomcat-11.0-doc/introduction.html)해야 한다. 이제 Tomcat이 8081에서 기다리니 주소도 `http://localhost:8081`로 바뀐다. "원래 8080이었고 내가 8081로 바꿨다" 정도는 기록해두는 것이 좋다. 인터넷 글을 보고 의미를 모르는 설정을 모두 복사하지 않고, 필요한 것만 최소한으로 수정한다.

오류를 검색할 때는 핵심 메시지에 `Tomcat 11`, `Java 21`, `Windows`처럼 자신의 환경을 함께 넣는다. Tomcat 9의 해결법이 11에는 맞지 않을 수도 있기 때문이다.

## Q10. localhost가 열리면 다른 사람도 접속할 수 있을까?

아니다. 친구 컴퓨터에서 `localhost`는 친구 컴퓨터 자신을 의미하므로 내 Tomcat을 가리키지 않는다. 반대로 내 PC 안에서 통신하는 것이라, Tomcat과 필요한 파일이 이미 있다면 localhost 접근 자체는 인터넷상의 외부 서버에 접속하는 것이 아니다.

`http://localhost:8080`에서 화면이 보인다고 인터넷에 배포된 것도 아니다. 지금은 로컬 개발환경에서 서버가 실행되고 있다는 뜻이고, 배포는 외부 서버에 애플리케이션을 올려 실제 Domain이나 IP로 접근하게 하는 일이다.

처음 실행할 때 Windows 방화벽 확인이 나타날 수도 있다. 무조건 모두 허용하기보다 실행한 프로그램이 맞는지, 어떤 Network 범위에 허용하는지 확인하고 선택한다. 로컬 학습에서는 불필요하게 외부에 서버를 노출하지 않는 것이 좋다.

기본 화면이 의미하는 범위도 구분했다. Tomcat 설치, Java 연결, 서버 시작, 8080 접근까지 성공했다는 것이지 내가 만든 웹 애플리케이션이 완성된 것은 아니다. **그럼 이제 Servlet을 바로 만들까** 싶지만, 이번에는 일부러 하지 않았다.

| 미룬 것 | 이유 |
|---|---|
| Servlet/JSP 프로젝트 | Maven, Servlet API, WAR, `WEB-INF`, `web.xml`, Context Path가 한꺼번에 등장한다 |
| IntelliJ 연동 | Tomcat을 직접 켜고 꺼 본 뒤에 배우면 IntelliJ가 대신 처리하는 부분을 이해하기 쉽다. 설정 방법도 IntelliJ와 Tomcat 버전에 따라 다르다 |
| Manager App, Host Manager | [보안 문서](https://tomcat.apache.org/tomcat-11.0-doc/security-howto.html)에서 별도로 다루는 관리 기능이다. `tomcat-users.xml`에 계정을 추가하는 예제는 많지만, 필요할 때 권한 구조와 함께 공부한다 |

미룬 것 중 Context Path와 WAR는 검색하다 보면 자주 보여서 개념만 미리 봤다. 주소가 `http://localhost:8080/shop/login`이라면 대략 `shop`이 웹 애플리케이션을 가리키는 Context이고, `login`이 그 안의 요청 경로다. WAR(Web Application Archive)는 Java 웹 애플리케이션을 배포하는 Package 형태 중 하나로, `shopping.war`를 Tomcat에 배포하면 웹 애플리케이션으로 실행할 수 있다. 아직 외울 필요는 없고, 실제 Servlet/JSP를 배울 때 자세히 볼 생각이다.

Spring Boot를 배우면 "Tomcat 설치했는데 왜 프로젝트 안에도 Tomcat이 있지?"라는 의문이 생길 수도 있다. Spring Boot는 애플리케이션 안에 Embedded Tomcat을 포함해 실행하는 방식이 흔해서, 반드시 외부 Tomcat을 설치해야 하는 것은 아니다. 그래도 직접 설치해보면 Server, Port, Container 같은 개념을 이해하는 데 도움이 된다. Servlet/JSP를 배우는 과정이라면 더 그렇다.

## 정리

이번 환경은 JDK 21과 Tomcat 11 조합이다. `JAVA_HOME`은 JDK Root, `CATALINA_HOME`은 Tomcat Root를 가리키고, 명령은 네 가지면 충분했다.

| 할 일 | 명령 |
|---|---|
| 시작 | `%CATALINA_HOME%\bin\startup.bat` |
| 종료 | `%CATALINA_HOME%\bin\shutdown.bat` |
| 현재 콘솔에서 실행 | `%CATALINA_HOME%\bin\catalina.bat run` |
| 버전 확인 | `%CATALINA_HOME%\bin\version.bat` |

다시 설치할 때는 아래 순서로 점검한다.

```text
□ 수업이나 프로젝트가 지정한 Tomcat 버전 확인
□ Windows zip 다운로드, 압축 해제
□ Root 바로 아래에 bin, conf, webapps, logs가 있는지 확인
□ JAVA_HOME, java -version, javac -version에서 21 확인
□ CATALINA_HOME 설정 (bin 제외), 새 Command Prompt에서 확인
□ startup.bat 실행, http://localhost:8080 기본 화면 확인
□ shutdown.bat 실행, 같은 주소가 열리지 않는지 확인
```

마지막 줄까지 확인했다면 이번 단계의 Tomcat 기본 실행환경 구축은 끝난 것이다.

개발환경 글에서 중요한 것은 "설치됨"을 남기는 것이 아니라고 생각한다. 왜 이 버전을 썼는지, 어떤 Java와 연결했는지, 어떤 Servlet 규격을 쓰는지까지 기록해야 나중에 다시 구축할 수 있다. 수업에서 실제로 배우면 다음 내용을 추가할 예정이다.

- 수업에서 사용하는 Tomcat 버전과 이유, `javax` / `jakarta` 차이
- Servlet Lifecycle, `doGet` / `doPost`, Request / Response, Servlet Mapping, JSP
- Context Path, `WEB-INF`, WAR 배포, Maven / Gradle Dependency, IntelliJ 연동
- 실제 오류와 해결 과정

Dev Setup 시리즈에서는 이 글이 07편이다. 다음 08편에서는 지금까지 설치한 도구를 새 PC에서 다시 구축하는 순서를 정리한다.
