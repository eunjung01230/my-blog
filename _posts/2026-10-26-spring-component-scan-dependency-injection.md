---
layout: post
title: "Bean이 100개라면? — 컴포넌트 스캔 범위와 의존성 주입 세 가지"
description: "스캔 범위를 지우면 Bean을 못 찾는 것을 확인하고, 생성자 주입에 final을 붙이면 실수가 컴파일에서 막히는 이유를 정리했다."
date: 2026-10-26 21:30:00 +0900
categories: backend
learningOrder: 210
mermaid: true
tags:
  - spring
  - dependency-injection
  - component-scan
  - autowired
---

[앞 글]({{ site.baseurl }}{% post_url 2026-10-26-spring-ioc-container-bean-scope %})에서는 `AppConfig`에 `@Bean` 메서드를 하나씩 적었다. 수업에서 바로 다음 질문이 나왔다. **"만약 Bean이 100개라면?"**

## Q1. Bean을 일일이 적지 않으려면?

클래스에 이름표를 붙이고, Spring이 그 이름표를 찾아다니게 한다.

```mermaid
flowchart LR
    A["@ComponentScan<br/>basePackages 지정"] --> B[패키지를 훑는다]
    B --> C{"@Component<br/>계열이 있나?"}
    C -->|있다| D[Bean으로 등록]
    C -->|없다| E[지나친다]
    D --> F["이름은 클래스명의<br/>첫 글자를 소문자로"]
```

| 이름표 | 붙이는 곳 |
|---|---|
| `@Component` | 일반 객체 |
| `@Controller` | 요청을 받는 계층 |
| `@Service` | 비즈니스 로직 계층 |
| `@Repository` | 데이터 접근 계층 |

아래 세 개는 `@Component`의 특수한 형태다. 역할이 이름에 드러난다.

![Controller, Service, DAO에 이름표를 붙이면 IoC 컨테이너가 Bean으로 등록하고 서로 연결한다]({{ site.baseurl }}/assets/images/lecture/spring-core/fig-di-layers.png)

## Q2. 스캔 범위를 안 적으면 어디까지 볼까?

필기에 "스캔범위 정하는게 아주 아주 중요해요"라고 적혀 있다. 실습 폴더 구조가 딱 그 이유를 보여 준다.

```text
com.wanted.di.section01
├── Application.java
├── config
│   └── AppConfig.java        ← @ComponentScan이 여기 있다
├── gateway
│   └── NaverPayGateway.java  ← @Component
└── service
    └── PaymentService.java   ← @Service
```

글을 쓰면서 `basePackages`를 지우고 다시 실행해 봤다.

![basePackages를 지우자 paymentService라는 이름의 Bean이 없다는 NoSuchBeanDefinitionException이 발생한 터미널 결과]({{ site.baseurl }}/assets/images/lecture/spring-core/run-scan-fail.png)

| 설정 | 훑는 범위 | `PaymentService` |
|---|---|---|
| `@ComponentScan` | `config` 패키지와 그 하위 | 못 찾는다 |
| `@ComponentScan(basePackages = "com.wanted.di.section01")` | `section01` 전체 | 찾는다 |

수업 때는 "같은 패키지까지만 스캔된다"고 적었는데, 정확히는 **그 패키지와 하위 패키지**까지다. `service`는 `config`의 하위가 아니라 옆 폴더라서 빠진 것이다.

제외하는 방법(`excludeFilters`)도 클래스, 어노테이션, 정규표현식 세 가지로 실습했지만 "기껏 Bean을 만들고 제외는 잘 안 한다"고 메모해 두었다.

## Q3. 등록된 Bean은 어떻게 서로 연결될까?

![Http를 Tcp로 바꿀 때 직접 new 하면 Logic 코드를 고치고, 주입받으면 구현체의 @Component만 옮긴다]({{ site.baseurl }}/assets/images/lecture/spring-core/fig-logic-inject.png)

Spring이 컨테이너 안에서 타입이 맞는 Bean을 찾아 넣어 주는 것, 이것이 **DI(Dependency Injection, 의존성 주입)**다. 받는 방법은 세 가지다.

![생성자 주입, 필드 주입, 세터 주입 세 가지 코드를 비교한 화면]({{ site.baseurl }}/assets/images/lecture/spring-core/code-three-di.png)

## Q4. 셋 다 결과는 같은데 왜 생성자를 쓰라고 할까?

실행하면 세 방식 모두 "결제 성공!"이 나온다. 차이는 **실수했을 때** 드러난다.

필드 주입에서는 메서드 안에서 이렇게 덮어써도 아무 말이 없다.

```java
public boolean processPay(String orderId, int amount) {
    paymentInterface = new NaverPayGateway();   // 권장되지 않지만 막을 방법이 없다
    ...
}
```

생성자 주입에 `final`을 붙이고 같은 줄을 넣으면 컴파일부터 막힌다.

![final 필드에 다시 대입하자 cannot assign a value to final variable 컴파일 오류가 난 터미널 결과]({{ site.baseurl }}/assets/images/lecture/spring-core/run-final-error.png)

| 비교 | 생성자 | 필드 | 세터 |
|---|---|---|---|
| `final` 사용 | O | X | X |
| 주입 시점 | 객체를 만들 때 | 만든 뒤 | 만든 뒤 |
| 빠뜨리면 | 객체를 만들 수 없다 | 직접 `new` 하면 `null` | 세터를 안 부르면 `null` |
| 어울리는 경우 | 꼭 필요한 의존성 | 권장하지 않음 | 선택적인 의존성 |

Java 수업 필기에 "컴파일 시 오류가 훨씬 걍 무조건 좋은 것"이라고 적은 적이 있다. 생성자 주입을 쓰는 이유가 바로 그것이었다. 실행하다 터질 문제를 컴파일 때로 당겨 온다. [Spring 공식 문서](https://docs.spring.io/spring-framework/reference/core/beans/dependencies/factory-collaborators.html)도 필수 의존성은 생성자, 선택적 의존성은 세터로 받는 것을 기준으로 안내한다.

## Q5. `final`인데 어떻게 나중에 값이 들어올까?

실습하면서 헷갈렸던 부분이다. "Spring이 넣어 주는 것이면 이미 만들어진 다음 아닌가?"

```mermaid
sequenceDiagram
    participant C as IoC Container
    participant N as NaverPayGateway
    participant P as PaymentService
    C->>N: 1. 먼저 생성
    C->>P: 2. new PaymentService(naverPayGateway)
    Note over P: 생성자 안에서 final 필드 초기화
    P-->>C: 3. 완성된 상태로 등록
```

나중에 넣는 것이 아니라 **만드는 순간에 넣는다.** 그래서 `final`과 충돌하지 않는다. 필드 주입은 객체를 먼저 만들고 값을 채우기 때문에 `final`을 쓸 수 없다. 생성자가 하나뿐이면 `@Autowired`도 생략할 수 있다.

## 정리

```mermaid
flowchart LR
    A["@Component 이름표"] --> B["@ComponentScan이 찾는다"]
    B --> C[컨테이너에 Bean 등록]
    C --> D[생성자의 타입을 보고 주입]
    D --> E[서비스는 구현체를 모른 채 동작]
```

- 스캔이 안 되면 어노테이션보다 **패키지 위치**를 먼저 본다.
- 주입은 생성자 + `final`을 기본으로 둔다.

다음 날에는 이 Bean의 메서드 호출을 중간에서 가로채는 [AOP]({{ site.baseurl }}{% post_url 2026-10-27-spring-aop-proxy-advice-order %})를 배운다.
