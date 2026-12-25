---
layout: post
title: "코드 한 줄 고쳤는데 왜 394MB를 다시 만들까? — Docker 이미지 나누기"
description: "빌드와 실행 단계를 나눠 이미지를 1259.6MB에서 424.9MB로 줄였다. 대신 첫 빌드는 15초 늘었고, 실제 배포는 하지 않았다."
date: 2026-12-07 23:00:00 +0900
categories: deployment
learningOrder: 30
tags:
  - docker
  - multi-stage-build
  - spring-boot
  - performance
---

차곡 백엔드는 PC에 JDK와 MySQL을 설치해 실행한다. 개발은 이것으로 충분했다. 하지만 다른 서버에서 실행하려면 같은 환경을 또 맞춰야 한다. 실행에 필요한 것을 한 묶음으로 만드는 Docker를 공부하며 [이미지를 만들었다](https://github.com/OneMonthproJect/chagok-backend/pull/301).

팀원의 개발 방식은 그대로 두고 **선택해서 쓸 수 있는 파일**로 추가했다. 실제 서비스에 배포한 것은 아니다.

## Q1. 되는 이미지면 충분하지 않을까?

가장 간단한 방법은 JDK가 있는 이미지에 소스를 넣고 빌드해서 그대로 실행하는 것이다. 잘 켜진다. 그런데 실행할 때 필요 없는 컴파일러와 소스 코드까지 들어 있다. 그래서 두 단계로 나눴다.

![JDK와 소스가 있는 빌드 단계에서 결과만 복사해 JRE만 있는 실행 단계를 만드는 구조]({{ site.baseurl }}/assets/images/lecture/practice/docker-stage.png)

```dockerfile
FROM eclipse-temurin:21-jdk-alpine AS build
# … 빌드하고 앱을 층으로 푼다

FROM eclipse-temurin:21-jre-alpine
COPY --from=build /layers/dependencies/ ./    # 거의 안 바뀐다
COPY --from=build /layers/application/ ./     # 자주 바뀐다
USER chagok
```

순서도 중요하다. Docker는 위에서부터 바뀌지 않은 층을 다시 쓴다. 자주 바뀌는 코드를 위에 두면 그 아래를 모두 다시 만든다.

## Q2. 정말 나아졌을까?

같은 코드로 두 방식을 모두 만들어 쟀다.

![이미지 크기 1259.6MB와 424.9MB, 재빌드 75초와 32초, 새 층 394MB와 3.45MB 비교]({{ site.baseurl }}/assets/images/lecture/practice/docker-size.png)

좋아지기만 한 것은 아니다. **처음 빌드는 78초에서 93초로 15초 늘었다.** 층으로 푸는 작업이 더해졌기 때문이다. 처음 한 번보다 코드를 고친 뒤 다시 만드는 일이 훨씬 많으므로 이쪽을 골랐다.

## Q3. 측정은 왜 다시 했을까?

처음에는 주석 한 줄을 바꾸고 다시 빌드했다. 그런데 새 층이 거의 생기지 않았다. 주석은 컴파일하면 사라져서 **결과 파일이 똑같았던 것**이다. 실제로 바뀌는 설정 파일로 다시 쟀다. 숫자가 지나치게 좋으면 잘한 것이 아니라 잘못 잰 것일 수 있다.

## Q4. 비밀번호는 어디에 둘까?

이미지에 넣으면 이미지를 받은 사람이 모두 볼 수 있다. 그래서 실행할 때만 넘긴다.

```bash
docker run --rm -p 8080:8080 --env-file <값 파일> chagok-backend:study
```

| 확인한 것 | 결과 |
|---|---|
| 이미지 안의 비밀값과 소스 | 없음 (`.dockerignore`로 `.env`와 `.git` 제외) |
| 실행하는 사용자 | 관리자(root)가 아닌 일반 사용자 |
| `JWT_SECRET`을 빼고 실행 | 7초 만에 종료, 종료 코드 1 |
| 정상 실행 | 13.8초 뒤 상태 UP |

값이 빠졌는데 켜지는 것보다 **바로 멈추는 것**이 안전하다. 나중에 로그인만 실패하면 원인을 찾기 더 어렵다.

## Q5. 컨테이너에서 왜 더 느렸을까?

기대와 달리 컨테이너로 켜니 초당 처리량이 11.5건에서 3.3건으로 떨어졌다. Docker 탓이라고 적기 전에 무엇이 달라졌는지 나눠 봤다.

![PC에서 직접 11.5건, 앱만 컨테이너 3.3건, 앱과 DB가 같은 Docker 네트워크 7.4건]({{ site.baseurl }}/assets/images/lecture/practice/docker-net.png)

앱만 컨테이너에 있고 MySQL은 Windows에 있어서, 쿼리마다 밖으로 나갔다 와야 했다. MySQL도 같은 Docker 네트워크에 두니 7.4건이 됐다.

다만 이때 MySQL도 Windows가 아닌 Linux에서 돌았다. 두 가지가 함께 바뀌었으므로 차이가 전부 네트워크 때문이라고 말할 수는 없다.

## Q6. Docker가 아예 안 켜질 때는?

설치 직후에는 Docker가 켜지지 않았다. 필요한 WSL2가 준비되지 않은 상태였다. 재시작했다고 생각했는데 마지막 부팅 시각을 보니 **실제로는 재시작되지 않았다.** 다시 켠 뒤 해결됐다. "했다"는 기억보다 시각을 보는 쪽이 빨랐다.

## 정리

| 질문 | 답 |
|---|---|
| 왜 두 단계로 나누나? | 실행에 필요 없는 것을 빼려고 |
| 왜 층의 순서를 신경 쓰나? | 바뀐 것만 다시 만들려고 |
| 이미지에 넣지 않을 것은? | 비밀값, 소스, Git 기록 |
| 느리면 Docker 탓인가? | DB까지 가는 길부터 본다 |

[배포 환경을 나누는 이유]({{ site.baseurl }}{% post_url 2026-09-21-deployment-environments %})를 배울 때는 환경마다 다른 것에 집중했다. Docker를 써 보니 반대로 **환경이 달라도 같아야 하는 것**이 보였다.
