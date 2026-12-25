---
layout: post
title: "알림이 실패했는데 왜 결제가 취소될까? — 직접 호출에서 이벤트, 커밋 이후까지"
description: "이벤트로 코드 의존을 끊어도 결제는 여전히 롤백됐다. 리스너를 커밋 이후에 실행해 알림이 실패해도 결제가 남게 했다."
date: 2026-12-17 21:30:00 +0900
categories: backend
learningOrder: 294
tags:
  - spring
  - event
  - transaction
  - event-storming
  - decoupling
---

12월 16일에는 이벤트 스토밍으로 설계를 하고, 17일에는 그 그림을 코드로 옮겼다. 필기에는 이런 줄이 남아 있다. "의존관계가 리스너에만 있음은 알겠는데 이것만 있어도 된다고?", "언제 이벤트가 발행되는지 모르겠음". 이 글은 그 두 질문에 답하는 순서로 정리했다.

## Q1. 이벤트란 무엇일까?

![결제하기 커맨드가 결제 완료됨 이벤트를 만들고, 정책에 따라 수강 승인하기와 수강 승인됨으로 이어진다]({{ site.baseurl }}/assets/images/lecture/spring-event/fig-storming.png)

**이미 일어난 사실**이다. 그래서 이름이 과거형이다. 조회처럼 DB를 바꾸지 않는 일은 이벤트로 적지 않는다.

이 그림은 트랜잭션 범위를 정할 때도 쓰인다. 요구사항에 따라 답이 달라지기 때문이다.

| 요구사항 | 묶는 범위 |
|------|------|
| 강의를 만들 때 섹션과 퀴즈를 **함께** 등록한다 | 하나라도 실패하면 모두 실패 → 한 트랜잭션 |
| 섹션과 퀴즈를 **미리** 만들어 두고 고른다 | 서로 따로 성공해도 된다 → 각각의 트랜잭션 |

## Q2. 그냥 직접 호출하면 무엇이 문제일까?

첫 단계에서는 일부러 결제가 수강과 알림을 직접 불렀다.

```java
@Transactional
public Payment pay(Long enrollmentId, int amount) {
    Payment payment = paymentRepository.save(new Payment(enrollmentId, amount));
    enrollmentService.approve(enrollmentId);
    notificationSender.send(amount + "원 결제가 완료되었습니다.");
    return payment;
}
```

읽기는 쉽다. 그런데 알림 시스템을 장애 상태로 바꾸고 결제하면 이렇게 된다.

![알림 발송 예외로 500이 응답되고, DB에는 결제도 수강 승인도 남지 않았다]({{ site.baseurl }}/assets/images/lecture/spring-event/run-direct.png)

![결제 저장, 수강 승인, 알림 발송이 한 트랜잭션이라 알림 실패가 전체를 롤백시킨다]({{ site.baseurl }}/assets/images/lecture/spring-event/fig-direct.png)

**문자 한 통이 실패해서 결제가 취소됐다.** 포인트 적립이 추가되면 결제 코드도 또 고쳐야 한다.

## Q3. 의존이 리스너에만 있어도 될까?

결제는 "완료됐다"는 사실만 발행한다. 누가 듣는지는 모른다.

![PaymentService가 PaymentCompletedEvent를 발행하고 수강 승인, 수강생 알림, 관리자 알림이 구독한다]({{ site.baseurl }}/assets/images/lecture/spring-event/fig-publish.png)

```java
eventPublisher.publishEvent(
        new PaymentCompletedEvent(payment.getPaymentId(), enrollmentId, amount));
```

```java
@EventListener(condition = "#event.amount >= 150000")
@Order(3)
public void notifyAdmin(PaymentCompletedEvent event) { ... }
```

된다. 이벤트 타입을 보고 Spring이 듣는 쪽을 찾아 불러 주기 때문이다. 관리자 알림을 추가할 때도 결제 코드는 그대로였다.

## Q4. 그럼 알림이 실패해도 괜찮아졌을까?

아니었다. 같은 장애 상황에서 결제는 **여전히 롤백**됐다. 로그를 보면 이유가 보인다.

![같은 스레드에서 리스너가 모두 실행된 뒤에야 결제 메서드가 끝나고, 트랜잭션 이름도 PaymentService.pay다]({{ site.baseurl }}/assets/images/lecture/spring-event/run-event.png)

- 스레드가 모두 `exec-3`이다.
- 수강 승인의 트랜잭션 이름이 `PaymentService.pay`다.
- 리스너가 다 끝난 **다음에** "결제하기 메서드 끝"이 찍혔다.

`@EventListener`는 `publishEvent()`를 부른 그 자리에서 바로 실행된다. "언제 발행되는지 모르겠다"던 질문의 답이다. **코드의 의존은 끊겼지만, 실행과 트랜잭션은 아직 한 덩어리**였다.

## Q5. 결제가 확정된 다음에 알리려면?

![결제 트랜잭션이 커밋된 뒤 수강 승인은 새 트랜잭션에서, 알림은 트랜잭션 없이 실행된다]({{ site.baseurl }}/assets/images/lecture/spring-event/fig-commit.png)

![TransactionalEventListener에 AFTER_COMMIT을, Transactional에 REQUIRES_NEW를 지정한 코드]({{ site.baseurl }}/assets/images/lecture/spring-event/code-listener.png)

발행하는 코드는 그대로 두고 리스너만 바꿨다. 다시 알림을 고장 내고 결제했다.

![알림은 실패했지만 200이 응답되고 결제와 수강 승인이 모두 저장되었다]({{ site.baseurl }}/assets/images/lecture/spring-event/run-commit.png)

알림은 실패했지만 결제와 수강 승인은 남았다.

## Q6. REQUIRES_NEW는 왜 필요할까?

`AFTER_COMMIT` 시점에는 원래 트랜잭션이 이미 끝났다. 거기에 이어서 저장하면 커밋해 줄 트랜잭션이 없어서, **오류 없이 변경이 사라질 수 있다.** 그래서 새 트랜잭션을 연다. 알림은 DB를 바꾸지 않으므로 필요 없다.

대신 새로운 숙제가 생긴다. 이제 결제만 성공하고 수강 승인이 실패하는 상태가 가능하다. 무엇을 함께 묶고 무엇을 나눌지는 기술이 아니라 **요구사항**이 정한다.

## 정리

| 방식 | 결제가 아는 것 | 알림이 실패하면 |
|------|------|------|
| 직접 호출 | 수강, 알림 모두 | 결제까지 롤백 |
| `@EventListener` | 이벤트만 | 결제까지 롤백 |
| `@TransactionalEventListener` | 이벤트만 | 결제는 유지 |

커밋 뒤에 실행해도 응답은 여전히 알림이 끝날 때까지 기다린다. 그 시간을 떼어 내는 방법이 다음 글이다. → [@Async를 붙였는데 왜 그대로 느릴까?]({{ site.baseurl }}{% post_url 2026-12-18-spring-async-retry-idempotency %})
