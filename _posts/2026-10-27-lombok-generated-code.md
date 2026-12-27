---
layout: post
title: "@Getter만 붙였는데 메서드는 어디 있을까? — Lombok이 만든 코드 열어 보기"
description: "Lombok은 컴파일할 때 코드를 만들어 넣는다. 만들어진 메서드를 직접 열어 보고, AOP와 무엇이 다른지, 어디서 조심할지 정리했다."
date: 2026-10-27 22:00:00 +0900
categories: backend
learningOrder: 215
tags:
  - java
  - spring
  - lombok
  - annotation
---

AOP를 배우던 날 DTO를 만들며 이런 메모를 남겼다.

> 요소가 추가 될때마다 메서드 다 추가? getter/setter/tostring 전부 하나씩 추가해야함

필드 하나를 더하면 getter, setter, 생성자, `toString`까지 네 군데를 고쳐야 한다. 이 반복을 줄이려고 Lombok을 넣었다.

## Q1. 정말 메서드가 생길까?

필드 네 개에 어노테이션만 붙였다.

```java
@NoArgsConstructor
@AllArgsConstructor
@Getter
@Setter
@ToString
class M {
    private String id;
    private String pwd;
    private int age;
    private boolean active;
}
```

글을 쓰며 컴파일한 파일을 `javap -p`로 열어 봤다. 필드를 빼면 이렇게 나온다.

```text
public M();
public M(java.lang.String, java.lang.String, int, boolean);
public java.lang.String getId();
public java.lang.String getPwd();
public int getAge();
public boolean isActive();
public void setId(java.lang.String);
...
public java.lang.String toString();
```

소스에는 없지만 클래스 파일에는 들어 있다. `boolean`은 `getActive`가 아니라 **`isActive`**라는 것도 여기서 보인다.

## Q2. 둘 다 반복을 줄이는데 AOP와 무엇이 다를까?

같은 날 배워서 헷갈렸고, 필기에 이렇게 정리했다. Lombok은 **반복해서 작성하는 코드**를 줄이고, AOP는 **여러 기능에 반복해서 적용하는 공통 관심사**를 분리한다.

| | Lombok | AOP |
|---|---|---|
| 줄이는 것 | getter, 생성자처럼 모양이 정해진 코드 | 로그, 트랜잭션처럼 여러 곳에 끼는 일 |
| 일하는 때 | 컴파일할 때 | 이 수업의 Spring AOP는 실행할 때 (프록시) |
| 결과 | 클래스 안에 메서드가 생긴다 | 호출을 중간에서 가로챈다 |

## Q3. Service에는 왜 @RequiredArgsConstructor를 쓸까?

`final`이 붙은 필드만 받는 생성자를 만들어 준다.

```java
@RequiredArgsConstructor
class S {
    private final String repo;
    private int count;
}
```

```text
public S(java.lang.String);
```

`count`는 빠졌다. Spring은 생성자가 하나면 그것으로 Bean을 넣어 주므로, 의존하는 객체를 `final`로 적기만 하면 생성자 주입이 된다.

## Q4. 그럼 @ToString도 늘 붙이면 편하지 않을까?

위 객체를 출력했더니 이렇게 나왔다.

```text
M(id=user01, pwd=1234, age=20, active=true)
```

**비밀번호가 그대로 보인다.** 이 객체를 로그에 한 번 찍으면 로그에도 남는다. 이런 필드에는 `@ToString.Exclude`를 붙인다.

여러 기능을 한꺼번에 넣는 `@Data`도 열어 봤다. getter와 setter 말고 `equals`와 `hashCode`까지 만들었다. 편한 만큼 **내가 요청한 줄 몰랐던 메서드**가 함께 들어온다. 값이 함부로 바뀌면 안 되는 클래스에 setter까지 열어 줄 필요는 없다.

## 정리

| 필요한 것 | 붙일 것 |
|---|---|
| 읽기만 | `@Getter` |
| 의존 객체를 받는 생성자 | `@RequiredArgsConstructor` |
| 출력 | `@ToString`, 민감한 값은 `Exclude` |
| 전부 | `@Data`, 무엇이 생기는지 알고 쓴다 |

코드가 안 보인다고 없는 것은 아니다. 궁금하면 클래스 파일을 열어 보면 된다.

같은 날 배운 AOP는 [프록시와 실행 순서 글]({{ site.baseurl }}{% post_url 2026-10-27-spring-aop-proxy-advice-order %})에 정리했다.
