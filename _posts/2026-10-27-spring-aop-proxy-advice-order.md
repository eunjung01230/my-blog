---
layout: post
title: "로그 한 줄 바꾸려고 메서드 네 개를 고친다고? — AOP와 프록시의 실행 순서"
description: "회원 서비스에 반복되던 로그와 시간 측정을 Aspect로 떼어 내고, 프록시가 호출을 먼저 받는 것과 Advice의 실행 순서를 확인했다."
date: 2026-10-27 20:30:00 +0900
categories: backend
learningOrder: 220
mermaid: true
tags:
  - spring
  - aop
  - proxy
  - aspect
---

10월 27일 실습은 회원 서비스였다. 가입, 조회, 비밀번호 변경, 탈퇴 네 메서드에 **로그와 실행 시간 측정**이 전부 들어 있었다.

## Q1. 기능은 되는데 무엇이 문제일까?

![AOP 적용 전 실행 결과. 로그와 성능 출력이 회원 가입과 조회마다 반복된다]({{ site.baseurl }}/assets/images/lecture/spring-core/run-aop-before.png)

결과만 보면 멀쩡하다. 문제는 노란 줄을 찍는 코드가 **메서드마다 복사되어 있다**는 것이다.

| 문제 | 실습 코드에서 |
|---|---|
| 코드 중복 | 네 메서드에 같은 로그·시간 측정 코드가 반복된다 |
| 낮은 응집도 | 회원 가입 메서드가 가입 말고도 여러 일을 한다 |
| 유지보수 | 로그 양식을 바꾸면 네 곳을 모두 고친다 |

![적용 전에는 네 메서드마다 로그와 시간 코드가 있고, 적용 후에는 두 Aspect에만 모인 비교]({{ site.baseurl }}/assets/images/lecture/spring-core/fig-before-after.png)

여러 곳에 똑같이 필요한 일을 **횡단 관심사**라고 하고, 이것을 핵심 로직에서 떼어 내는 방식이 **AOP(관점 지향 프로그래밍)**다.

## Q2. 용어가 너무 많은데, 한 줄로 이어 볼 수 있을까?

![Aspect는 Advice와 Pointcut을 모은 클래스이고, Weaving을 거쳐 만들어진 Proxy가 JoinPoint에서 끼어든다]({{ site.baseurl }}/assets/images/lecture/spring-core/fig-aop-terms.png)

| 용어 | 질문으로 바꾸면 | 실습에서는 |
|---|---|---|
| Aspect | 누가? | `LoggingAspect`, `PerformanceAspect` |
| Pointcut | 어디에? | `execution(* com.wanted.aop.section02.MemberService.*(..))` |
| Advice | 언제, 무엇을? | `@Before`, `@After`, `@Around` 메서드 |
| JoinPoint | 지금 걸린 그 실행은? | `getMember("user@example.com")` 호출 |
| Weaving | 어떻게 엮나? | Spring이 프록시를 만들어 엮는다 |

핵심 로직에서는 로그가 전부 사라지고, 로그는 이 클래스로 모였다.

```java
@Component
@Aspect
public class LoggingAspect {

    @Before("execution(* com.wanted.aop.section02.MemberService.*(..))")
    public void logBefore(JoinPoint joinPoint) { ... }

    @AfterThrowing(pointcut = "execution(* com.wanted.aop.section02.MemberService.*(..))",
                   throwing = "exception")
    public void logAfterThrowing(JoinPoint joinPoint, Exception exception) { ... }
}
```

여기서 하나 걸렸던 것이 있다. **`@Aspect`만 붙이면 Bean이 되지 않는다.** `@Component`도 함께 있어야 컨테이너에 등록된다.

## Q3. `MemberService`는 안 고쳤는데 누가 로그를 찍을까?

![Application의 호출을 Proxy가 먼저 받아 @Before, MemberService, @After 순서로 실행한다]({{ site.baseurl }}/assets/images/lecture/spring-core/fig-proxy.png)

`MemberService`를 감싼 보라색 상자가 프록시다. 호출은 원래 객체가 아니라 프록시에 먼저 도착한다.

정말로 감싸고 있는지 `getBean()`으로 꺼낸 객체의 클래스 이름을 찍어 봤다.

![getBean으로 꺼낸 객체의 클래스가 MemberService$$SpringCGLIB$$0이고, 자동 프록시 설정을 지우면 원래 MemberService가 나오는 터미널 결과]({{ site.baseurl }}/assets/images/lecture/spring-core/run-proxy-class.png)

`MemberService`를 달라고 했는데 **`MemberService`를 상속한 다른 클래스**가 나왔다. 이것이 프록시다. `@EnableAspectJAutoProxy`를 지우면 원래 클래스가 나오고, 로그도 찍히지 않는다.

## Q4. 처음에 순서를 어떻게 잘못 이해했을까?

처음 필기에는 모든 것을 한 줄로 이어 놓았다.

```text
Application → Proxy → Weaving → Aspect → Pointcut → JoinPoint → 행위 → Proxy(결과)
```

호출할 때마다 Weaving이 일어나는 것처럼 적은 것이다. 다시 정리하면서 **준비 단계와 실행 단계를 나눴다.**

```mermaid
flowchart TB
    subgraph 준비["준비 단계 — 시작할 때 한 번"]
        direction LR
        P1["Aspect 작성<br/>(Pointcut + Advice)"] --> P2["Weaving<br/>프록시 생성"] --> P3["getBean() 하면<br/>프록시가 나온다"]
    end
    subgraph 실행["실행 단계 — 호출할 때마다"]
        direction LR
        R1[프록시가 먼저 받는다] --> R2{Pointcut에<br/>걸리나?} -->|걸린다| R3[Advice + 원래 메서드]
        R2 -->|아니다| R4[원래 메서드만]
    end
    준비 --> 실행
```

## Q5. Advice끼리는 어떤 순서로 실행될까?

필기에 "빈의 실행 순서는 알파벳 순?? 아님"이라고 물음표를 달아 두었다. 실제 출력으로 확인했다.

![AOP 적용 후 실행 결과. 정상일 때는 Before, AfterReturning, After, Around 순서이고 예외일 때는 AfterReturning 대신 AfterThrowing이 실행된다]({{ site.baseurl }}/assets/images/lecture/spring-core/run-aop-after.png)

```mermaid
sequenceDiagram
    participant A as Application
    participant R as @Around (Order 1)
    participant L as LoggingAspect
    participant T as MemberService
    A->>R: getMember()
    Note over R: 시간 측정 시작
    R->>L: proceed()
    Note over L: @Before
    L->>T: 진짜 메서드 실행
    alt 정상
        T-->>L: 반환값
        Note over L: @AfterReturning
    else 예외
        T-->>L: 예외
        Note over L: @AfterThrowing
    end
    Note over L: @After (둘 다 실행)
    L-->>R: 결과 또는 예외
    Note over R: finally에서 시간 출력
    R-->>A: 결과 또는 예외
```

`@Around`는 원래 메서드를 **직접 호출하는 쪽**이다. `proceed()`를 부르지 않으면 진짜 메서드도 실행되지 않는다.

![PerformanceAspect의 @Around 코드. joinPoint.proceed()가 강조되어 있다]({{ site.baseurl }}/assets/images/lecture/spring-core/code-around.png)

| 상황 | 순서를 정하는 것 |
|---|---|
| 서로 다른 Aspect | `@Order(숫자)`. 작을수록 먼저 들어가고 마지막에 나온다 |
| 같은 Aspect 안의 Advice | Advice의 종류. `@Order`로 정하는 것이 아니다 |
| `@Order`가 없는 여러 Aspect | [정해져 있지 않다](https://docs.spring.io/spring-framework/reference/core/aop/ataspectj/advice.html) |

## Q6. 편한 만큼 조심할 것은?

실행 결과를 다시 보니 두 가지가 눈에 들어왔다.

1. **매개변수와 반환값을 통째로 찍으면 비밀번호도 찍힌다.** 위 결과의 `MemberDTO(... password=pass0123 ...)`가 그렇다. 실습용 값이지만, 실제 서비스라면 로그에 남으면 안 되는 값이다.
2. **예외의 종류가 바뀐다.** `@Around`에서 `RuntimeException`으로 감쌌기 때문에, 원래 `IllegalArgumentException`이던 것이 한 겹 싸여서 나온다. 마지막 줄의 `java.lang.IllegalArgumentException: ...`이 그 흔적이다.

공통 코드는 한 곳만 고치면 전체가 바뀐다. 잘못 고쳐도 전체에 퍼진다는 뜻이기도 하다.

## 정리

| 질문 | 답 |
|---|---|
| 왜 쓰나? | 핵심 로직에서 반복되는 공통 코드를 떼어 내려고 |
| 어떻게 끼어드나? | 원래 객체를 감싼 프록시가 호출을 먼저 받는다 |
| 순서는? | `@Around` 시작 → `@Before` → 메서드 → `@AfterReturning`/`@AfterThrowing` → `@After` → `@Around` 끝 |

IoC와 DI는 [앞 글]({{ site.baseurl }}{% post_url 2026-10-26-spring-component-scan-dependency-injection %})에 정리했다. 컨테이너가 객체를 관리하기 때문에, 원래 객체 대신 프록시를 내어 주는 일도 가능했다.
