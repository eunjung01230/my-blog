---
layout: post
title: "@Async를 붙였는데 왜 그대로 느릴까? — 비동기, 재시도, 멱등성"
description: "같은 클래스에서 부르면 비동기가 동기로 실행되는 이유를 확인하고, 응답 없는 결제를 재시도와 멱등성, 재조회로 처리했다."
date: 2026-12-18 21:30:00 +0900
categories: backend
learningOrder: 296
tags:
  - spring
  - async
  - completable-future
  - retry
  - idempotency
---

상인회가 쿠폰을 발급하면 모든 회원에게 알림을 보내야 한다. 회원이 아주 많다면, 알림이 다 나갈 때까지 발급 버튼은 멈춰 있어야 할까? 12월 18일 수업은 이 요구사항으로 시작했다.

## Q1. 비동기는 무엇을 바꿔 줄까?

![동기는 계산대 앞에서 기다리고, 비동기는 진동벨을 받고 자리로 간다]({{ site.baseurl }}/assets/images/lecture/spring-async/fig-bell.png)

필기에 "진동벨, 주문 번호 = `CompletableFuture`"라고 적었다. 커피가 빨리 나오는 것이 아니라 **기다리는 동안 다른 일을 할 수 있게** 된다.

알림 하나에 2초가 걸리게 두고 응답 시간을 쟀다.

![동기 2008ms, Async 4ms, 이메일과 문자 동시 2004ms, 같은 클래스에서 Async 호출 4021ms]({{ site.baseurl }}/assets/images/lecture/spring-async/fig-time.png)

이메일과 문자는 각각 2초인데 함께 보내도 2초였다. 그런데 마지막 줄은 `@Async`를 붙인 메서드를 두 번 불렀는데도 4초가 걸렸다.

## Q2. @Async를 붙였는데 왜 4초일까?

![다른 빈이 부르면 프록시를 지나 새 스레드로 가지만, 자기 메서드를 부르면 프록시를 지나지 않는다]({{ site.baseurl }}/assets/images/lecture/spring-async/fig-self.png)

[AOP에서 본 프록시]({{ site.baseurl }}{% post_url 2026-10-27-spring-aop-proxy-advice-order %})와 같은 이야기다. `@Async`도 프록시가 가로채서 다른 스레드로 넘긴다. 같은 클래스 안에서 `this`로 부르면 프록시를 지나지 않는다. **오류도 없이 그냥 동기로 실행**되므로 시간을 재 보지 않으면 알기 어렵다.

## Q3. 비동기에서 난 오류는 누가 볼까?

![응답은 200 요청 성공이지만 서버 로그에는 알림 발송 실패 예외가 남았다]({{ site.baseurl }}/assets/images/lecture/spring-async/run-error.png)

사용자는 성공으로 안다. 필기에 "오류가 나도 알 길이 없음"이라고 놀라서 적어 둔 부분이다. 그래서 비동기는 **실패했을 때의 처리를 먼저** 정해야 한다.

## Q4. 많이 맡기면 스레드가 계속 늘어날까?

![기본 스레드 2개, 대기열 10칸, 추가 스레드 2개가 차면 나머지 6건은 거절된다]({{ site.baseurl }}/assets/images/lecture/spring-async/fig-pool.png)

![20건 중 14건 접수, 6건 거절된 결과와 네 스레드의 발송 로그]({{ site.baseurl }}/assets/images/lecture/spring-async/run-pool.png)

로그가 재미있다. 첫 묶음으로 끝난 것이 1, 2번과 **12, 14번**이다. 3번은 대기열에서 기다리는데, 대기열이 찬 뒤에 온 12번은 새 스레드를 받아 먼저 끝났다. 순서가 중요한 일이라면 그냥 맡기면 안 된다.

## Q5. 결과가 필요한 결제도 비동기로 할 수 있을까?

결제 시스템의 응답이 3초 걸려도 우리가 줄일 수는 없다. 대신 **접수했다**고 먼저 답한다.

![서버는 결제를 REQUESTED로 저장하고 202를 응답하며, 수강생은 나중에 다시 조회해 COMPLETED를 확인한다]({{ site.baseurl }}/assets/images/lecture/spring-async/fig-202.png)

```java
@PostMapping
@ResponseStatus(HttpStatus.ACCEPTED)          // 202
public Payment pay(@RequestParam Long enrollmentId, @RequestParam int amount) {
    Payment payment = paymentService.start(enrollmentId, amount);

    paymentGateway.approve(payment.getPaymentId(), payment.getAmount())
            .thenAccept(approved -> paymentService.finish(payment.getPaymentId(), approved));

    return payment;                            // 기다리지 않고 응답
}
```

`thenAccept`는 "진동벨이 울리면 할 일"이다.

![202 REQUESTED로 바로 응답하고 4초 뒤 조회하면 COMPLETED가 된다]({{ site.baseurl }}/assets/images/lecture/spring-async/run-202.png)

## Q6. 응답이 안 오면 실패일까?

**모르는 것**이다. 결제 시스템은 이미 돈을 받았는데 응답만 늦었을 수도 있다. 그래서 실패를 두 종류로 나눴다.

![응답 시간 초과는 결과를 모르므로 재시도하고, 결제 거절은 재시도하지 않는다]({{ site.baseurl }}/assets/images/lecture/spring-async/fig-retry.png)

```java
@Async
@Retryable(includes = GatewayTimeoutException.class, maxRetries = 3, delay = 500, multiplier = 2)
public CompletableFuture<Boolean> approve(Long paymentId, int amount) { ... }
```

간격을 점점 늘리는 것은 힘들어하는 상대에게 요청을 쏟아붓지 않기 위해서다.

## Q7. 다시 보내면 두 번 결제되지 않을까?

![같은 paymentId로 다시 요청하면 결제 시스템은 적어 둔 결과만 돌려준다]({{ site.baseurl }}/assets/images/lecture/spring-async/fig-idem.png)

![두 번 시간 초과 후 세 번째에 완료되었고, 결제 처리는 한 번만 실행됐다]({{ site.baseurl }}/assets/images/lecture/spring-async/run-retry.png)

요청은 세 번 갔지만 "결제 처리"는 한 번만 찍혔다. 이렇게 여러 번 해도 결과가 같은 성질이 **멱등성**이다. 재시도는 멱등성이 있을 때만 안전하다.

## Q8. 재시도까지 다 실패하면?

네 번 연속 시간 초과를 냈다.

![재시도를 모두 실패한 결제를 약 12초 뒤 스케줄러가 찾아 완료로 바꾼 로그]({{ site.baseurl }}/assets/images/lecture/spring-async/run-recheck.png)

실패로 단정하지 않고 `REQUESTED`로 남겨 두면, 5초마다 도는 스케줄러가 15초 넘게 멈춘 결제를 찾아 결과를 **조회**한다. 이 결제는 사실 첫 요청 때 승인된 상태였다. 실패로 처리했다면 돈만 빠져나간 결제가 될 뻔했다.

## 정리

| 질문 | 답 |
|------|------|
| `@Async`가 안 먹으면? | 같은 클래스에서 부르지 않았는지 본다 |
| 결과가 필요한 일은? | 202로 접수하고 상태를 조회하게 한다 |
| 응답이 없으면? | 실패가 아니라 "모름"으로 남긴다 |
| 재시도의 조건은? | 멱등 키, 횟수, 간격 |

"느린 곳이 어디인지"를 감이 아니라 숫자로 찾는 방법은 며칠 뒤 수업에서 이어졌다. → [5명까지는 괜찮았다]({{ site.baseurl }}{% post_url 2026-12-23-actuator-metrics-k6-slo %})
