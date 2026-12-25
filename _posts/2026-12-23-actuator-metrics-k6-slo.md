---
layout: post
title: "서버는 빠른데 왜 결제만 느릴까? — Actuator, 메트릭, k6로 근거 모으기"
description: "k6로 동시 사용자를 40명까지 늘려 보니 결제 목표를 지킨 것은 5명까지였다. 원인은 느린 코드가 아니라 스레드 4개의 좁은 통로였다."
date: 2026-12-23 21:30:00 +0900
categories: backend
learningOrder: 310
tags:
  - observability
  - actuator
  - prometheus
  - k6
  - performance
---

"캐시를 써서 성능을 개선했습니다"라고 말하면 바로 다음 질문이 온다. **이전 성능이 어땠길래요?** 12월 23일 필기에는 "단순한 이유가 아닌 근거를 수집하는 것이 중요하다"고 적었다. 이틀 동안 그 근거를 모으는 도구를 하나씩 붙였다.

## Q1. 무엇부터 봐야 할까?

![살아 있는지는 health, 얼마나 느린지는 메트릭, 왜 그런지는 로그로 묻는 순서]({{ site.baseurl }}/assets/images/lecture/observability/fig-three.png)

이 글은 앞의 두 질문까지, [다음 글]({{ site.baseurl }}{% post_url 2026-12-24-loki-structured-logging-mdc %})은 마지막 질문을 다룬다.

## Q2. 서버가 켜져 있으면 정상일까?

서버가 멀쩡해도 외부 결제 시스템이 멈추면 결제는 안 된다. 그래서 Actuator의 health에 결제 시스템 상태를 직접 추가했다.

```java
@Component
@RequiredArgsConstructor
public class PaymentGatewayHealthIndicator implements HealthIndicator {
    private final PaymentGateway paymentGateway;

    @Override
    public Health health() {
        return paymentGateway.isFailMode()
                ? Health.down().withDetail("message", "결제 시스템이 결제를 거절하고 있다.").build()
                : Health.up().build();
    }
}
```

![DB는 UP이지만 결제 시스템이 DOWN이라 전체 상태가 DOWN으로 나온 health 응답]({{ site.baseurl }}/assets/images/lecture/observability/run-health.png)

이런 정보는 누구나 보면 안 된다. 그래서 API는 8080, 관리용은 8081로 **포트를 나눴다.**

한 가지 조심할 점도 있다. 외부 시스템 하나 때문에 전체가 DOWN이 되므로, 이 값을 "서버를 재시작할지" 판단하는 데 그대로 쓰면 멀쩡한 서버까지 내려갈 수 있다.

## Q3. 기본 지표만으로 충분할까?

CPU와 메모리로는 "결제가 몇 건 실패했나"를 알 수 없다. 그래서 우리 서비스의 말로 된 지표를 만들었다.

| 무엇을 재나 | 어디서 재나 | 이유 |
|------|------|------|
| API별 횟수와 시간 | 인터셉터 | 모든 요청이 지나간다 |
| 서비스 메서드 시간 | AOP | 서비스 코드를 고치지 않는다 |
| 결제 완료·실패 수 | `PaymentService` 안 | 결과의 의미는 도메인만 안다 |

![도메인과 상태 코드별로 나뉜 요청 수와 오류 수가 출력된 prometheus 엔드포인트]({{ site.baseurl }}/assets/images/lecture/observability/run-metrics.png)

[인터셉터]({{ site.baseurl }}{% post_url 2026-10-29-spring-exception-handler-interceptor %})와 [AOP]({{ site.baseurl }}{% post_url 2026-10-27-spring-aop-proxy-advice-order %})를 배울 때는 로그를 찍는 예제였는데, 여기서 진짜 쓸모를 만났다.

숫자를 줄줄이 읽기는 어렵다. 그래서 Prometheus가 5초마다 이 값을 가져가 쌓고, Grafana가 그래프로 보여 준다.

## Q4. 몇 명까지 버틸까?

목표(SLO)를 먼저 정하고 k6로 동시 사용자를 5 → 10 → 20 → 40명으로 늘렸다. 8분 32초 동안 요청 12,325건을 보냈다.

| 목표 | 기준 |
|------|------|
| 결제하고 결과를 볼 때까지 | p95 5초 미만 |
| 실패한 요청 | 1% 미만 |
| 강좌 목록 조회 | p95 300ms 미만 |

p95는 100번을 빠른 순서로 줄 세웠을 때 95번째 값이다. 평균은 빠른 요청이 느린 요청을 가려 주기 때문에 쓰지 않았다.

![결제 결과 p95가 5명에서 4.02초, 10명 7.03초, 20명 13.05초, 40명 12.03초인 막대그래프]({{ site.baseurl }}/assets/images/lecture/observability/fig-k6.png)

**목표를 지킨 것은 5명까지**였다. 10명에서 이미 7초를 넘었다.

## Q5. 서버가 느린 걸까?

아니다. 강좌 목록은 40명일 때도 3ms였다. 결제만 느렸다.

![결제 요청이 대기열에서 기다리고, 스레드 4개가 한 건에 3초씩 처리한다]({{ site.baseurl }}/assets/images/lecture/observability/fig-queue.png)

결제 시스템이 한 건에 3초 걸리고 스레드는 4개다. 1초에 처리할 수 있는 결제가 1.3건 정도라, 그보다 빨리 들어오면 줄이 길어진다. **느린 코드가 아니라 좁은 통로**가 문제였다.

## Q6. 40명일 때 왜 오히려 빨라졌을까?

13.05초에서 12.03초로 줄었다. 좋아진 것처럼 보이지만 같은 구간에서 **실패율이 0%에서 5.3%로** 올랐다.

대기열 20칸이 차야 스레드가 4개에서 8개로 늘고, 그마저 넘치면 500으로 거절된다. 거절된 결제는 기다린 시간에 들어가지 않는다. 시간 하나만 봤다면 40명이 더 낫다고 잘못 읽었을 것이다.

| 바꿔 볼 것 | 기대 | 걱정 |
|------|------|------|
| 기본 스레드 늘리기 | 줄이 짧아진다 | 결제 시스템이 동시에 받아 줄 수 있나 |
| 대기열 늘리기 | 거절이 준다 | 기다리는 시간은 더 길어진다 |
| 화면에서 진행 상태 보여 주기 | 기다림을 덜 답답하게 | 실제 시간은 그대로 |

이번 측정은 내 PC에서, 이전 테스트 데이터를 지우지 않고 한 번 돌린 결과다. 절대적인 숫자보다 **어디가 먼저 막히는지**를 알게 된 것이 수확이다.

## 정리

| 질문 | 답 |
|------|------|
| 개선했다고 말하려면? | 바꾸기 전 숫자가 있어야 한다 |
| 평균 대신 p95를 보는 이유는? | 느린 사용자가 평균에 가려진다 |
| 응답 시간만 보면 안 되는 이유는? | 거절이 늘면 오히려 빨라 보인다 |

이제 "왜 거절됐는지"를 찾을 차례다. → [로그는 쌓였는데 왜 찾을 수 없을까?]({{ site.baseurl }}{% post_url 2026-12-24-loki-structured-logging-mdc %})
