---
layout: post
title: "로그는 쌓였는데 왜 찾을 수 없을까? — 구조화 로그, Loki 라벨, MDC"
description: "로그 값마다 이름을 붙이고, 비동기 스레드로 넘어가도 requestId 하나로 한 요청의 로그를 모아 볼 수 있게 했다."
date: 2026-12-24 20:30:00 +0900
categories: backend
learningOrder: 320
tags:
  - observability
  - logging
  - loki
  - mdc
  - spring
---

12월 24일 필기에는 **"로그는 쌓는 게 아닌 찾는 게 중요"**라는 문장이 있다. [메트릭]({{ site.baseurl }}{% post_url 2026-12-23-actuator-metrics-k6-slo %})이 "결제 6건이 거절됐다"를 알려 준다면, 로그는 "어느 결제가 왜"를 알려 줘야 한다.

## Q1. 문장으로 남기면 안 될까?

```java
log.info("[수강] 수강 신청됨 - enrollmentId={}", enrollmentId);
```

사람이 읽기에는 충분하다. 하지만 "7번 강좌의 신청만" 찾으려면 문장을 잘라 내야 하고, 문장을 고치면 검색도 깨진다. 그래서 값마다 이름을 붙였다.

![결제 결과에 따라 INFO와 WARN을 고르고 event, paymentId, courseId, amount를 필드로 붙인 로그 코드]({{ site.baseurl }}/assets/images/lecture/observability/code-log.png)

```json
{"level":"INFO","event":"결제 완료됨","paymentId":1,"enrollmentId":8,"courseId":6,"amount":50000}
```

DB에서 컬럼으로 `WHERE`를 거는 것과 같다. 실습 코드 주석에도 고를 수 있는 컬럼이 하나에서 넷으로 늘었다고 적어 두었다.

## Q2. 결제 실패는 ERROR일까?

처음에는 실패니까 ERROR라고 생각하기 쉽다. 기준은 **누가 움직여야 하나**였다.

![ERROR는 사람이 고칠 서버 오류, WARN은 많아지면 볼 결제 거절, INFO는 세어서 쓸 결제 완료와 수강 신청]({{ site.baseurl }}/assets/images/lecture/observability/fig-level.png)

한도 초과로 거절된 결제는 우리가 고칠 것이 없다. 이것까지 ERROR로 남기면 알람이 계속 울리고, 진짜 서버 오류가 그 사이에 묻힌다. 같은 이유로 정원 초과(409)나 없는 강좌(404)도 ERROR로 남기지 않았다.

## Q3. 설정까지 했는데 왜 하나도 안 나올까?

로그는 분명히 Loki로 갔는데, `{app="lms"}`로 찾으면 **0건**이었다. 글을 쓰며 설정을 다시 확인하다가 발견했다.

![label 태그를 labels로 고친 logback 설정 비교]({{ site.baseurl }}/assets/images/lecture/observability/code-label.png)

![label로 쓰면 app이 default이고 level 라벨이 없으며, labels로 고치면 lms와 ERROR, INFO가 나온다]({{ site.baseurl }}/assets/images/lecture/observability/run-label.png)

`s` 하나가 빠져 있었다. 앱은 멀쩡히 켜지고, 시작할 때 경고 한 줄만 지나갔다. 라벨이 기본값인 `default`로 붙어서 로그가 사라진 것이 아니라 **다른 이름표를 달고 쌓이고** 있었다. 고치고 나니 `{app="lms", level="ERROR"}`로 서버 오류 로그가 바로 나왔다.

## Q4. 그럼 전부 라벨로 만들면 편하지 않을까?

| 값 | 어디에 | 이유 |
|------|------|------|
| `app`, `level` | 라벨 | 종류가 몇 개뿐이다 |
| `paymentId`, `requestId` | JSON 필드 | 요청마다 새 값이 생긴다 |

Loki는 라벨 조합마다 로그 묶음을 따로 만든다. `paymentId`를 라벨로 쓰면 결제 수만큼 묶음이 생긴다. **라벨로 좁히고, 필드로 거른다.**

## Q5. 한 사람의 요청만 모아 볼 수 있을까?

요청 하나가 로그를 여러 줄 남긴다. 여러 사람의 로그가 섞이면 어느 줄이 한 요청인지 알 수 없다. 그래서 요청이 들어올 때 번호를 하나 만들어 MDC에 넣었다.

```java
String requestId = UUID.randomUUID().toString();
MDC.put("requestId", requestId);
response.setHeader("X-Request-Id", requestId);
```

이후 이 스레드가 남기는 모든 로그에 `requestId`가 붙는다. 응답 헤더에도 넣었으니, 사용자가 오류 화면의 번호를 알려 주면 그 요청을 바로 찾을 수 있다.

## Q6. @Async로 넘어가면 번호도 따라갈까?

따라가지 않는다. MDC는 스레드마다 따로다. [비동기 결제]({{ site.baseurl }}{% post_url 2026-12-18-spring-async-retry-idempotency %})의 완료 로그는 다른 스레드에서 찍히므로, 그냥 두면 가장 궁금한 결과에만 번호가 없다.

![요청 스레드의 MDC를 복사해 TaskDecorator가 Async 스레드에 붙여 넣는다]({{ site.baseurl }}/assets/images/lecture/observability/fig-mdc.png)

```java
return task -> {
    Map<String, String> mdc = MDC.getCopyOfContextMap();
    return () -> {
        if (mdc != null) MDC.setContextMap(mdc);
        try { task.run(); }
        finally { MDC.clear(); }
    };
};
```

![requestId 하나로 결제 시작, 승인 요청, 결제 완료 로그 세 줄이 두 스레드에 걸쳐 모인 결과]({{ site.baseurl }}/assets/images/lecture/observability/run-request.png)

스레드가 `http-nio`에서 `lms-async-1`로 바뀌었는데도 한 요청으로 이어졌다.

마지막의 `clear()`가 중요하다. 스레드는 다음 요청이 다시 쓰므로, 지우지 않으면 **남의 행동에 내 번호가 붙는다.**

## Q7. 로그에 남기면 안 되는 것은?

이름, 이메일, 전화번호다. 로그는 여러 사람이 보고, 한 번 쌓이면 골라서 지우기 어렵다. 그래서 `userId`도 `user-7` 같은 가명으로만 넣었다. 누구인지는 DB에서 `enrollmentId`로 찾는다.

## 정리

| 정할 것 | 기준 |
|------|------|
| 레벨 | 누가 움직여야 하나 |
| 필드 이름 | 같은 뜻은 어디서나 같은 이름 |
| 라벨 | 종류가 적은 값만 |
| `requestId` | 요청의 처음부터 끝까지, 스레드가 바뀌어도 |

[AOP 글]({{ site.baseurl }}{% post_url 2026-10-27-spring-aop-proxy-advice-order %})에서는 로그를 한곳에 모아 찍는 방법을 배웠다. 두 달이 지나 같은 로그를 두고 묻는 질문이 "어떻게 찍을까"에서 **"나중에 어떻게 찾을까"**로 바뀌었다.
