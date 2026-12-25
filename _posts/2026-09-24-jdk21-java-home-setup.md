---
layout: post
title: "JDK 21 설치와 Java 환경변수 설정하기"
description: "Temurin MSI 설치 화면에서 PATH와 JAVA_HOME 옵션을 켜고, 새로 연 PowerShell에서 세 가지 명령으로 설치를 확인했다."
date: 2026-09-24 22:51:00 +0900
categories: dev-setup
learningOrder: 60
mermaid: true
tags:
  - java
  - jdk
  - eclipse-temurin
  - java-home
  - windows
---

앞선 글에서는 Node.js와 npm을 설치해서 JavaScript를 컴퓨터에서 직접 실행할 수 있는 환경을 만들었다. 이번에는 Java 개발환경을 준비한다. Windows에 Eclipse Temurin 배포판의 JDK 21 LTS를 설치했고, 과정은 크게 네 단계였다.

```mermaid
flowchart LR
    A["설치 파일<br/>내려받기"] --> B["설치 옵션<br/>설정"]
    B --> C["PowerShell<br/>새로 열기"]
    C --> D["설치 확인"]
```

## Q1. 최신 LTS를 받으면 되는 것 아닐까?

[Eclipse Adoptium의 Temurin 다운로드 페이지](https://adoptium.net/temurin/releases/?version=21)로 이동해서 다음 항목을 확인하고, `.msi` 형식의 설치 파일을 내려받았다. Adoptium은 현재도 Windows용 Temurin 21 MSI 설치 파일을 제공하고 있다.

| 항목 | 선택 |
|---|---|
| Operating System | Windows |
| Architecture | x64 |
| Package Type | JDK |
| Version | 21 LTS |

여기서 중요한 것은 최신 LTS를 무조건 내려받지 않는 것이다. 현재 다운로드 페이지에는 JDK 25도 있기 때문에, 이번 수업에서는 반드시 버전을 확인하고 **21 LTS**를 선택해야 한다.

## Q2. x64는 무엇이고, 내 PC는 어디서 확인할까?

항목 중에서는 Architecture의 x64가 낯설 수 있다. 내 Windows 환경이 x64인지 모르겠다면 `설정 → 시스템 → 정보 → 시스템 종류`에서 확인할 수 있다. 대부분의 일반적인 Windows PC는 x64 환경이다.

## Q3. 설치 화면에서 무엇을 바꿔야 할까?

다운로드한 `.msi` 파일을 실행하고 라이선스에 동의한 뒤 진행하다 보면 Custom Setup 화면이 나온다. 여기서 중요한 항목은 두 가지이고, 수업에서는 둘 다 사용으로 설정했다.

| 옵션 | 설정 | 설치 프로그램에서의 성격 |
|---|---|---|
| `Add to PATH` | 사용 | 제공되는 PATH 추가 기능 |
| `Set or override JAVA_HOME variable` | 사용 | 추가로 선택할 수 있는 기능 |

[Temurin의 Windows MSI 설치 프로그램](https://adoptium.net/installation/windows/)은 기본적으로 JDK를 `C:\Program Files\Eclipse Adoptium\...` 아래에 설치한다. JAVA_HOME은 직접 선택해야 하는 항목이라 그냥 넘기지 않고 확인한다. `Set or override JAVA_HOME variable`에 빨간 X가 표시되어 있다면 해당 항목을 눌러 `Will be installed on local hard drive`를 선택한다.

설정이 끝나면 `Next → Install → Finish` 순서로 설치를 완료한다.

## Q4. 설치가 끝났는데 왜 PowerShell을 새로 열어야 할까?

JDK를 설치하기 전에 PowerShell이나 터미널을 열어 둔 상태였다면 설치 후에는 새 창을 열어야 한다. 기존 창은 **창이 열릴 당시의 환경 변수 정보**를 가지고 있기 때문이다. 설치 과정에서 PATH가 변경되었더라도 기존 터미널에는 바로 반영되지 않을 수 있다.

```mermaid
flowchart TD
    A["JDK 설치로 PATH 변경"] --> B["설치 전에 연 창"]
    A --> C["설치 후 새로 연 창"]
    B --> D["예전 환경 변수를 그대로 가짐"]
    C --> E["변경된 PATH를 사용"]
```

따라서 기존 PowerShell을 종료하고 새로운 PowerShell을 실행한 다음 확인으로 넘어간다.

## Q5. 설치가 제대로 됐는지 어떻게 확인할까?

새 PowerShell에서 세 가지를 확인한다.

```powershell
java -version
javac -version
echo $env:JAVA_HOME
```

| 명령 | 확인하는 것 | 정상일 때의 형태 |
|---|---|---|
| `java -version` | Java 프로그램을 실행할 때 사용하는 명령 | `openjdk version "21..."` |
| `javac -version` | Java 컴파일러 | `javac 21...` |
| `echo $env:JAVA_HOME` | JDK 설치 폴더 | `C:\Program Files\Eclipse Adoptium\jdk-21...` |

앞의 두 결과에서 `21`이 보이는지, 마지막 결과에 JDK 설치 폴더가 나타나는지 확인한다. 세 가지가 모두 정상이라면 JDK 21 설치가 완료된 것이다.

## 정리

이번 글에서는 Eclipse Temurin JDK 21을 설치하고, 설치 옵션(`Add to PATH`, `Set or override JAVA_HOME variable`)으로 PATH와 JAVA_HOME을 설정한 뒤 새 PowerShell에서 설치를 확인했다.

JDK/JRE/JVM과 PATH, JAVA_HOME의 원리는 [다음 글]({{ site.baseurl }}{% post_url 2026-09-28-jdk-jre-jvm-path-java-home %})에서 따로 정리한다.
