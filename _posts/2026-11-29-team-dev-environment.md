---
layout: post
title: "내 PC에서는 되는데 왜 팀원은 안 될까? — 팀 개발환경 맞추기"
description: "다섯 명이 저장소 세 개를 함께 쓰도록 버전, 줄바꿈, 환경변수를 맞추고, 팀원 파일을 지울 수 있던 복사 스크립트를 다시 만들었다."
date: 2026-11-29 21:00:00 +0900
categories: dev-setup
learningOrder: 100
tags:
  - environment
  - dotenv
  - mysql
  - bash
---

혼자 쓸 때 개발환경은 [프로그램을 설치하면 끝]({{ site.baseurl }}{% post_url 2026-09-24-dev-environment-setup-overview %})이었다. 차곡은 다섯 명이 저장소 세 개를 함께 쓴다. 이번에는 **내 PC에 설치하는 것이 아니라 다른 사람의 PC에서도 똑같이 되게 하는 것**이 문제였다.

## Q1. 무엇이 다르면 결과가 달라질까?

| 다른 것 | 생기는 일 | 맞춘 방법 |
|---|---|---|
| Java, Node 버전 | 한쪽에서만 빌드된다 | JDK 21, Node 22로 정하고 CI도 같게 |
| Gradle 설치 여부 | 버전마다 결과가 다르다 | 저장소에 든 Gradle Wrapper만 사용 |
| 줄바꿈 (Windows, Mac) | 고치지 않은 줄이 바뀐 것으로 보인다 | `.gitattributes`로 통일 |
| DB 접속 정보 | 저장소에 비밀번호가 올라간다 | `.env`로 분리 |

줄바꿈은 눈에 보이지 않아서 놓치기 쉽다. 특히 셸 스크립트는 Windows식 줄바꿈이 들어가면 실행 자체가 안 된다.

```text
* text=auto eol=lf
*.bat text eol=crlf
*.sh  text eol=lf
```

## Q2. 비밀번호를 뺀 설정은 어떻게 전달할까?

실제 값이 든 `.env`는 Git에 올리지 않고, 이름만 있는 `.env.example`을 올린다. 처음에는 값의 이름만 적었는데 그것만으로는 부족했다. 그래서 **어떻게 채우는지**까지 주석으로 넣었다.

```bash
# 테이블은 만들지 않습니다. 서버가 시작할 때 Flyway가 V1부터 적용합니다.
DB_URL=jdbc:mysql://localhost:3306/chagok?...
DB_USERNAME=chagok
DB_PASSWORD=change-me

# 비어 있으면 서버가 뜨지 않습니다.  Git Bash: openssl rand -base64 48
JWT_SECRET=
```

`JWT_SECRET`을 비워 둔 것은 일부러다. 예시 값을 넣어 두면 그 값을 그대로 쓰는 사람이 생긴다. 비워 두면 서버가 켜지지 않으니 반드시 자기 값을 만들게 된다.

안내가 틀린 적도 있다. "계정은 DB 담당자에게 받는다"고 적혀 있었는데, 실제로는 각자 PC의 MySQL에 직접 만드는 방식이었다. 처음 온 사람은 받을 수 없는 것을 기다리게 된다. 11월 29일에 [안내를 고쳤다](https://github.com/OneMonthproJect/chagok-backend/pull/145).

## Q3. DB는 하나면 되지 않을까?

![개발, 테스트, 시연 DB를 나누고 각각에 무엇이 들어가는지 정리한 그림]({{ site.baseurl }}/assets/images/lecture/practice/three-db.png)

테스트는 빈 DB에서 시작한다고 가정한다. 개발하면서 넣은 데이터가 있으면 코드가 맞아도 실패한다. 반대로 시연용 데이터가 개발 중에 바뀌면 발표 때 다른 화면이 나온다.

테스트를 돌릴 때는 `.env`를 고치지 않고 그 명령에서만 주소를 바꾼다. 고쳤다가 되돌리는 것을 잊으면 다음 실행이 엉뚱한 DB로 가기 때문이다.

```bash
DB_URL='jdbc:mysql://localhost:3306/chagok_test?...' ./gradlew dbTest
```

같은 명령을 PowerShell에서는 다르게 써야 한다. 팀에 Windows 사용자가 많아 두 가지를 모두 적었다.

## Q4. 설치 안내를 문서로만 쓰면 안 될까?

저장소 세 개를 받고, 브랜치를 바꾸고, AI 설정까지 복사하는 과정을 글로 적으면 한 단계쯤 빠뜨리기 쉽다. 그래서 처음 한 번은 스크립트 하나로 끝나게 했다.

```bash
mkdir chagok && cd chagok
git clone https://github.com/OneMonthproJect/chagok-docs.git
bash chagok-docs/scripts/setup-workspace.sh OneMonthproJect
```

이미 받은 저장소는 다시 받지 않는다. 중간에 실패해도 같은 명령을 한 번 더 실행하면 된다.

## Q5. 편하게 만든 스크립트가 왜 위험했을까?

[AI 스킬과 규칙]({{ site.baseurl }}{% post_url 2026-11-23-claude-skills-and-agents %})은 문서 저장소에 원본을 두고 각자 PC로 복사해서 쓴다. 처음 만든 복사 스크립트는 폴더를 통째로 지우고 새로 넣었다. 간단했지만 다시 읽어 보니 문제가 두 가지였다.

![작업 폴더를 통째로 복사하던 방식에서 머지된 커밋의 관리 파일만 교체하는 방식으로 바꾼 비교]({{ site.baseurl }}/assets/images/lecture/practice/sync.png)

- 원본에 아직 커밋하지 않은 내용이 있으면 그것까지 복사된다.
- 팀원이 그 폴더에 직접 넣어 둔 파일이 함께 지워진다.

남의 PC에서 실행되는 스크립트는 **되는 것보다 망가뜨리지 않는 것**이 먼저였다. 11월 29일에 [다시 만들면서](https://github.com/OneMonthproJect/chagok-docs/pull/212) 바꾸지 않고 확인만 하는 `--check`를 넣었다. 아래는 그날의 화면이 아니라, 나중에 새로 받은 저장소에서 다시 실행한 결과다.

![check 옵션으로 실행하자 두 저장소에서 바뀔 파일 14개와 지울 파일 0개를 알려 준 터미널 결과]({{ site.baseurl }}/assets/images/lecture/practice/sync-check.png)

무엇이 바뀔지 먼저 보고 결정할 수 있다. 작업 중인 저장소는 건드리지 않고 건너뛰며 이유를 알려 주게 했다.

## 정리

| 혼자 쓸 때 | 함께 쓸 때 |
|---|---|
| 설치되면 끝 | 다른 PC에서도 같은 결과가 나와야 끝 |
| 비밀번호는 내 파일에 | 이름과 채우는 방법만 공유 |
| 안내는 글로 충분 | 반복할 일은 명령 하나로 |
| 스크립트가 돌아가면 성공 | 남의 파일을 지우지 않아야 성공 |

환경설정은 한 번 하고 잊는 일이라고 생각했다. 하지만 안내가 낡으면 다음 사람이 처음부터 헤맨다. **안내 문서도 코드처럼 고쳐 나가야 하는 것**이었다.
