---
layout: post
title: "이름이 같은 메서드가 둘인데 누가 불릴까? — 오버로딩과 오버라이딩"
description: "오버로딩은 컴파일할 때 변수의 타입으로, 오버라이딩은 실행할 때 실제 객체로 정해진다. 같은 토끼를 두 방식으로 불러 차이를 확인했다."
date: 2026-10-06 22:00:00 +0900
categories: backend
learningOrder: 75
tags:
  - java
  - overloading
  - overriding
  - polymorphism
---

공부하던 메모에 이렇게만 적어 둔 줄이 있다.

> 오버로드 vs 오버라이드

답은 비어 있었다. 이름이 비슷하고 둘 다 "같은 이름의 메서드"라서 섞였다. 차이를 한 줄로 채워 본다.

## Q1. 이름이 같은데 왜 오류가 안 날까?

Java는 메서드를 이름만으로 구분하지 않는다. **이름과 매개변수의 타입·개수·순서**를 함께 본다. 이것을 시그니처라고 한다.

```java
public void test() {}
public void test(int num) {}
public void test(int num, String str) {}
public void test(String str, int num) {}   // 순서가 달라도 다른 메서드
```

수업 코드의 주석에는 "같은 이름 다른 존재"라고 적었다. 이것이 오버로딩이다.

## Q2. 반환 타입만 바꾸면 안 될까?

```java
void test() {}
int test() { return 0; }
```

```text
error: method test() is already defined in class Bad
```

`test();`라고만 부르면 어느 쪽인지 알 수 없다. 부르는 쪽에서 구분할 수 없는 것은 시그니처에 들어가지 않는다. 접근제한자나 매개변수의 **이름**도 마찬가지다.

## Q3. 딱 맞는 타입이 없으면?

`int`, `long`, `Object`를 받는 `hi()`를 세 개 만들고 불러 봤다.

| 부른 값 | 실행된 것 |
|---|---|
| `byte` 1 | `hi(int)` |
| `1` | `hi(int)` |
| `1L` | `hi(long)` |
| `"s"` | `hi(Object)` |

`byte`용 메서드가 없어도 오류가 나지 않고 `int`로 넓혀서 들어갔다. 편하지만, 의도한 메서드가 불렸는지는 확인해야 한다.

## Q4. 그럼 오버라이딩은 무엇이 다를까?

부모에게 물려받은 메서드를 **같은 시그니처로 다시 쓰는 것**이다. 여기서 둘의 차이가 드러난다. 부모 타입 변수에 토끼를 담고 두 가지로 불러 봤다.

```java
Animal a = new Rabbit();

a.cry();   // Rabbit이 cry()를 다시 썼다
who(a);    // who(Animal)과 who(Rabbit)이 둘 다 있다
```

```text
깡총
who(Animal)
```

같은 객체인데 한쪽은 토끼로, 한쪽은 동물로 대했다.

- `cry()`는 **실행할 때 실제 객체**를 보고 정한다.
- `who(...)`는 **컴파일할 때 변수의 타입**을 보고 정한다. 컴파일러가 아는 `a`는 `Animal`이다.

## Q5. @Override는 꼭 써야 할까?

없어도 동작한다. 대신 오타를 잡지 못한다. `cry`를 `cri`로 잘못 쓰면 다시 쓴 것이 아니라 새 메서드가 하나 생긴다. 붙여 두면 이렇게 알려 준다.

```text
error: method does not override or implement a method from a supertype
```

매개변수를 다르게 적은 경우도 같다. 오버라이딩하려다 오버로딩이 되어 버린 것을 컴파일할 때 알 수 있다.

## 정리

| | 오버로딩 | 오버라이딩 |
|---|---|---|
| 하는 일 | 같은 이름으로 메서드를 **더 만든다** | 물려받은 메서드를 **다시 쓴다** |
| 매개변수 | 달라야 한다 | 같아야 한다 |
| 정해지는 때 | 컴파일할 때, 변수의 타입으로 | 실행할 때, 실제 객체로 |
| 자주 보는 예 | `println(int)`, `println(String)` | `toString()` |

비어 있던 메모에는 이렇게 적는다. **오버로딩은 추가, 오버라이딩은 교체.**

부모 타입으로 불러도 자식의 동작이 나오는 원리는 [static과 다형성 글]({{ site.baseurl }}{% post_url 2026-10-06-java-static-singleton-polymorphism %})에 이어진다.
