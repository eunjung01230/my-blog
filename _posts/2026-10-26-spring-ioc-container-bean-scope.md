---
layout: post
title: "new를 왜 Spring에게 맡길까? — 결제사 교체로 따라간 IoC 컨테이너와 Bean 스코프"
description: "결제사를 바꿀 때 고칠 곳을 설정 클래스 한 곳으로 모으고, 싱글톤 Bean의 필드에 주문 번호가 남는 것을 실행으로 확인했다."
date: 2026-10-26 20:00:00 +0900
categories: backend
learningOrder: 200
mermaid: true
tags:
  - spring
  - ioc
  - bean
  - singleton
---

10월 26일, Spring 수업 첫날이다. 실습 주제는 **"네이버페이를 카카오페이로 바꿔 주세요"**라는 요구사항 하나였다.

![IoC 컨테이너를 중심으로 DI, AOP, PSA가 연결된 그림]({{ site.baseurl }}/assets/images/lecture/spring-core/fig-ioc-map.png)

이 글은 가운데의 IoC를 다룬다.

## Q1. 결제사 하나 바꾸는데 왜 여러 줄을 고칠까?

처음 코드는 서비스가 결제 구현체를 직접 `new` 했다.

![PaymentService가 KakaoPayGateway를 직접 생성하는 코드. 바꿔야 하는 줄이 노란색으로 표시되어 있다]({{ site.baseurl }}/assets/images/lecture/spring-core/code-new-gateway.png)

노란 줄이 전부 결제사를 바꿀 때 손대는 곳이다. 게다가 두 결제사의 메서드는 모양도 달랐다.

| 구현체 | 메서드 |
|---|---|
| `KakaoPayGateway` | `pay(String orderId, int amount)` |
| `NaverPayGateway` | `pay(String orderId, double amount)` |

하나를 바꾸면 다른 코드까지 수정해야 하는 이 상황을 **개방-폐쇄 원칙(OCP) 위반**이라고 배웠다. 확장에는 열려 있고, 변경에는 닫혀 있어야 한다는 원칙이다.

## Q2. 그럼 메서드 모양부터 맞추면 되지 않을까?

인터페이스로 이름과 매개변수를 통일했다.

```java
public interface PaymentInterface {
    boolean processPay(String orderId, int amount);
}

public class PaymentService {
    private final PaymentInterface paymentInterface;

    public PaymentService(PaymentInterface paymentInterface) {
        this.paymentInterface = paymentInterface;
    }
}
```

```mermaid
flowchart LR
    subgraph 전
        S1[PaymentService] -->|new| K1[KakaoPayGateway]
    end
    subgraph 후
        S2[PaymentService] --> I{{PaymentInterface}}
        K2[KakaoPayGateway] -.구현.-> I
        N2[NaverPayGateway] -.구현.-> I
    end
```

이제 서비스는 어떤 결제사인지 모른다. 그런데 질문이 하나 남는다. **그 구현체는 누가 만들어서 넣어 줄까?**

## Q3. 누가 객체를 만들어서 넣어 줄까?

![직접 만드는 방식은 Application이 Payment를 new로 생성하고, Spring 방식은 IoC 컨테이너가 보관한 Payment를 꺼내 준다]({{ site.baseurl }}/assets/images/lecture/spring-core/fig-before-after.png)

객체를 만들고 연결하는 일을 개발자가 아니라 Spring이 맡는다. 제어의 주체가 뒤집혔다고 해서 **IoC(Inversion of Control, 제어의 역전)**라고 한다.

| 용어 | 내가 이해한 뜻 |
|---|---|
| IoC Container | 객체를 만들고 보관하고 연결하는 곳. 실습에서는 `ApplicationContext` |
| Bean | Spring 컨테이너가 관리하는 객체 |
| `@Configuration` | 컨테이너에 등록할 객체를 모아 둔 설정 클래스 |
| `@Bean` | 이 메서드가 돌려주는 객체를 등록하라는 표시. 이름은 메서드명이 기본값 |

```java
@Configuration
public class AppConfig {
    @Bean
    public KakaoPayGateway kakaoPayGateway() { return new KakaoPayGateway(); }

    @Bean
    public NaverPayGateway naverPayGateway() { return new NaverPayGateway(); }

    @Bean
    public PaymentService paymentService() {
        return new PaymentService(kakaoPayGateway());   // 결제사 선택은 여기 한 곳
    }
}
```

```java
ApplicationContext context = new AnnotationConfigApplicationContext(AppConfig.class);
PaymentService paymentService = context.getBean("paymentService", PaymentService.class);
```

![section02를 실행해 카카오페이로 결제가 성공한 터미널 결과]({{ site.baseurl }}/assets/images/lecture/spring-core/run-ioc.png)

`new`가 사라진 것은 아니다. **설정 클래스 한 곳으로 모인 것**이다. 네이버페이로 바꾸려면 `kakaoPayGateway()`를 `naverPayGateway()`로 바꾸면 되고, `PaymentService`는 건드리지 않는다.

## Q4. 두 번 꺼내면 같은 객체일까, 새 객체일까?

이걸 확인하려고 `PaymentService`에 `orderId` 필드를 일부러 두고, 스코프만 다르게 두 개를 등록했다.

```java
@Bean("single") @Scope("singleton")   // 기본값
public PaymentService paymentService()  { return new PaymentService(kakaoPayGateway()); }

@Bean("proto")  @Scope("prototype")
public PaymentService paymentService2() { return new PaymentService(kakaoPayGateway()); }
```

![singleton은 두 번째로 꺼낸 객체에도 order-001이 남아 있고, prototype은 두 번째 객체의 주문 ID가 null로 나온 터미널 결과]({{ site.baseurl }}/assets/images/lecture/spring-core/run-scope.png)

`single2`로는 결제를 한 적이 없는데 `order-001`이 나왔다. 반대로 `proto2`는 `null`이다.

```mermaid
flowchart LR
    subgraph singleton
        A1[single] --> O1["PaymentService<br/>orderId = order-001"]
        A2[single2] --> O1
    end
    subgraph prototype
        B1[proto] --> O2["PaymentService ①<br/>orderId = order-002"]
        B2[proto2] --> O3["PaymentService ②<br/>orderId = null"]
    end
```

| 구분 | singleton | prototype |
|---|---|---|
| 꺼낼 때마다 | 같은 객체 | 새 객체 |
| 기본값 | O | X |
| 필드에 담은 값 | 모두가 공유한다 | 객체마다 따로다 |

## Q5. 그럼 싱글톤에서 무엇을 조심해야 할까?

실습에서는 한 사람이 두 번 꺼냈지만, 실제 서버에서는 **서로 다른 사용자의 요청**이 같은 객체를 쓴다. A의 주문 번호를 필드에 저장하면 B가 그 값을 볼 수 있다.

```mermaid
sequenceDiagram
    participant A as 사용자 A
    participant S as PaymentService (싱글톤)
    participant B as 사용자 B
    A->>S: order-001 저장
    B->>S: order-002 저장
    A->>S: 내 주문 번호는?
    S-->>A: order-002
```

그래서 수업 코드 주석에 "가장 주의!!!!"라고 적어 두었다.

- 필드에는 다른 Bean처럼 **행위를 맡는 객체**만 둔다.
- 요청마다 달라지는 값은 매개변수나 **DTO**로 넘긴다.

## 정리

| 단계 | 결제사를 바꿀 때 고치는 곳 | 남은 문제 |
|---|---|---|
| 직접 `new` | 서비스의 필드, 생성자, 호출부 | 서비스가 구현체를 안다 |
| 인터페이스 | 구현체를 넣어 주는 쪽 | 누가 만들어 넣을지 |
| IoC 컨테이너 | `AppConfig`의 한 줄 | Bean이 100개면? |

마지막 칸의 "Bean이 100개라면?"이 다음 실습의 출발 질문이었다. [Bean이 100개라면? — 컴포넌트 스캔과 의존성 주입 세 가지]({{ site.baseurl }}{% post_url 2026-10-26-spring-component-scan-dependency-injection %})로 이어진다.
