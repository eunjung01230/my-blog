---
layout: post
title: "Java 메서드 — 선언, 호출, 매개변수와 반환값"
description: "두 수를 더하는 메서드로 값이 들어가고 나오는 과정을 보고, 호출이 끝나면 부른 곳으로 돌아오는 순서를 출력으로 확인했다."
date: 2026-09-29 15:32:00 +0900
categories: backend
learningOrder: 50
mermaid: true
tags:
  - java
  - method
  - parameter
  - return-value
  - return
---

앞에서는 조건문으로 실행할 코드를 선택하고, [반복문]({{ site.baseurl }}{% post_url 2026-09-29-java-loops-for-while-do-while %})으로 같은 코드를 여러 번 실행하는 방법을 배웠다. 그런데 프로그램이 커지면 또 다른 문제가 생긴다. 같은 작업이 **여러 곳에서** 필요할 때마다 코드를 다시 작성해야 한다는 것이다.

이번 수업에서는 메서드를 직접 선언하고 호출하면서 매개변수, 반환값, `return`, 그리고 메서드가 호출되는 실행 흐름을 살펴보았다.

## Q1. 두 수를 더할 때마다 코드를 다시 써야 할까?

메서드 없이 두 수를 더하는 작업을 여러 번 하면 이렇게 된다.

```java
int num1 = 1;
int num2 = 2;
System.out.println("1번째 연산 결과 : " + (num1 + num2));

int num3 = 3;
int num4 = 4;
System.out.println("2번째 연산 결과 : " + (num3 + num4));
```

계산 방법은 똑같은데 숫자가 달라질 때마다 변수와 연산 코드를 다시 작성하고 있다. 이런 반복적인 작업을 하나의 코드로 정리하고 필요할 때 사용하도록 만드는 것이 **메서드(Method)**다. 메서드는 특정 작업을 수행하는 코드 블록이다.

```java
public int sumTwoNumber(int a, int b) {
    return a + b;
}
```

덧셈이라는 규칙은 한곳에 두고, 필요한 값만 바꾸어 전달하는 구조가 된다. 반복되는 코드가 줄고, 수정할 때도 한 곳만 보면 된다. 코드의 역할이 나뉘니 프로그램의 구조를 파악하기도 쉬워진다.

## Q2. 이 한 줄에는 무엇이 들어 있을까?

메서드는 `[접근제어자] [반환타입] 메서드명([매개변수])` 형태로 선언한다. 방금 만든 메서드를 나누어 보면 이렇다.

| 구성 | 예제 | 역할 |
|---|---|---|
| 접근제어자 | `public` | 메서드에 접근할 수 있는 범위를 지정 |
| 반환 타입 | `int` | 메서드가 돌려주는 값의 타입 |
| 메서드명 | `sumTwoNumber` | 메서드를 구분하는 이름 |
| 매개변수 | `int a, int b` | 호출할 때 전달받을 값 |
| `return` | `return a + b;` | 계산 결과를 호출한 곳으로 반환 |

이번에는 이 구조를 모두 깊게 파고들기보다 **메서드가 값을 받아 작업하고 결과를 돌려주는 과정**을 먼저 확인했다.

## Q3. 만들어 두면 알아서 실행될까?

그렇지 않다. 메서드는 정의되어 있다는 이유만으로 실행되지 않는다. 누군가 호출해야 한다. 실습 코드 주석에는 이렇게 적었다.

> 부르질 않았는데 어떻게 나와요..

이번 예제에서는 `Application01` 객체를 생성한 뒤 메서드를 불렀다.

```java
Application01 app = new Application01();

app.sumTwoNumber(5, 6);
```

`.`은 **참조 연산자**다. `app`이 가리키는 `Application01` 객체 안으로 들어가 메서드에 접근한다고 이해했다. 이름 뒤의 `()`는 그 메서드를 **호출**한다는 의미다. 즉 `sumTwoNumber`를 찾아서 실제로 실행한다.

## Q4. 5와 6은 어떻게 들어가고, 11은 어디로 나올까?

`a`와 `b`는 **매개변수(parameter)**다. 메서드가 작업에 필요한 값을 외부에서 전달받을 수 있도록 만든 변수다. `sumTwoNumber(5, 6)`으로 호출하면 `a`에 5, `b`에 6이 들어가고, 계산한 11은 `return`을 통해 **호출한 곳으로** 돌아온다.

```mermaid
flowchart LR
    A["main()<br/>sumTwoNumber(5, 6)"] -->|"a = 5, b = 6"| B["메서드 실행<br/>a + b"]
    B -->|"return 11"| C["main()<br/>호출한 자리에 11"]
```

돌아온 값은 그 자리에서 바로 다음 연산에 쓸 수 있다.

```java
System.out.println("3번째 연산: " + app.sumTwoNumber(5, 6));   // 3번째 연산: 11
System.out.println("4번째 연산: " + app.sumTwoNumber(7, 8));   // 4번째 연산: 15
System.out.println("5번째 연산: " + app.sumTwoNumber(9, 10));  // 5번째 연산: 19
```

첫 줄을 풀어 보면 `println`보다 `sumTwoNumber(5, 6)`이 먼저 실행된다. 메서드를 호출한 부분에 11이 들어와 `"3번째 연산: " + 11`이 되고, 그다음 출력된다. 규칙은 하나인데 전달하는 값에 따라 결과가 달라진다.

값은 아무렇게나 넣을 수 있는 것이 아니라 **순서와 타입**이 맞아야 한다. 매개변수가 네 개인 실습 메서드 `testMethod(40, "문자열", true, 'ㅂ')`에서 순서를 바꾸면 오류가 난다.

## Q5. 모든 메서드가 값을 돌려줘야 할까?

`sumTwoNumber()`는 `a + b`의 결과가 정수라서 반환 타입을 `int`로 선언했다. 반환 타입과 실제 반환값은 맞아야 한다. 그래서 메서드를 볼 때는 `return`만 확인하는 것이 아니라 **이 메서드는 어떤 타입의 결과를 돌려주는가**를 함께 봐야 했다.

반대로 문자열을 출력하는 것이 목적이라면 돌려줄 값이 없다. 이때 반환 타입 자리에 `void`를 사용한다.

```java
public void methodA() {
    System.out.println("methodA() 호출됨...");
}
```

| 메서드 | 반환 타입 | 반환값 |
|---|---|---|
| `methodA()` | `void` | 없음 |
| `sumTwoNumber()` | `int` | 정수 |

## Q6. 메서드가 다른 메서드를 부르면 어떤 순서로 실행될까?

`methodB()`도 작성만 해서는 실행되지 않는다. 그래서 수업에서는 `methodA()` 안에서 `methodB()`를 호출해 보았다. `main()`이 `methodA()`를 부르고, 실행 중인 `methodA()`가 다시 `methodB()`를 부르는 구조다.

```java
public class Application02 {

    public static void main(String[] args) {

        System.out.println("main() 시작됨...");

        Application02 app2 = new Application02();
        app2.methodA();

        System.out.println("main() 종료됨...");
    }

    public void methodA() {

        System.out.println("methodA() 호출됨...");

        methodB();

        System.out.println("methodA() 종료됨...");
    }

    public void methodB() {
        System.out.println("methodB() 호출됨...");
    }
}
```

코드를 위에서 아래로 읽기만 하면 실제 실행 순서를 놓치기 쉽다. `main() 종료됨...`은 `methodA()`보다 위에 적혀 있지만 가장 마지막에 출력된다.

```text
main() 시작됨...
methodA() 호출됨...
methodB() 호출됨...
methodA() 종료됨...
main() 종료됨...
```

## Q7. methodB가 끝나면 어디로 돌아갈까?

이번 수업에서 메서드를 이해할 때 가장 중요했던 부분이다. `main → methodA → methodB`로 이동한 뒤 끝나는 것이 아니다. 작업이 끝나면 **자신을 호출한 지점으로 돌아간다.** `methodB()`는 `main()`이 아니라 `methodA()`로 돌아가고, `methodA()`는 남은 코드를 실행한 뒤 `main()`으로 돌아간다.

```mermaid
sequenceDiagram
    participant main as main()
    participant A as methodA()
    participant B as methodB()

    Note over main: "main() 시작됨..." 출력
    main->>+A: app2.methodA() 호출
    Note over A: "methodA() 호출됨..." 출력
    A->>+B: methodB() 호출
    Note over B: "methodB() 호출됨..." 출력
    B-->>-A: 실행 종료 → methodA로 복귀
    Note over A: "methodA() 종료됨..." 출력
    A-->>-main: 실행 종료 → main으로 복귀
    Note over main: "main() 종료됨..." 출력
```

돌아오는 과정까지 포함하면 `main → methodA → methodB → methodA → main`이다. 그래서 메서드가 포함된 프로그램은 코드가 작성된 위치만 보는 것이 아니라 **호출 관계를 따라가며** 읽어야 했다. 따라갈 때 볼 것은 네 가지다.

1. 어떤 메서드가 호출되는가?
2. 그 메서드 안에서 무엇을 실행하는가?
3. 다른 메서드를 다시 호출하는가?
4. 종료 후 어디로 돌아가는가?

## Q8. 다른 클래스에 있는 메서드도 부를 수 있을까?

실습에서는 계산하는 메서드만 모은 `Calculator` 클래스를 따로 만들어 보기도 했다. 이 클래스에는 `main()`이 없다.

```java
Calculator calc = new Calculator();
int min = calc.minNumber(100, 20);   // 20
int max = calc.maxNumberof(100, 20); // 100
```

부르는 방법은 같다. 객체를 만들고 `.`으로 들어가 호출한다. 계산 규칙이 바뀌면 `Calculator`만 고치면 된다.

## 정리

| 질문 | 답 |
|---|---|
| 왜 쓰나? | 작업의 규칙은 한곳에 두고 필요한 값만 바꾸어 전달하려고 |
| 언제 실행되나? | 호출되어야 실행된다 |
| 값은 어떻게 오가나? | 매개변수로 들어오고 `return`으로 나간다. 돌려줄 값이 없으면 `void` |
| 끝나면? | 호출한 곳으로 돌아와 다음 코드를 계속 실행한다 |

이번 단계에서는 메서드의 문법을 외우는 것보다 **호출 → 값 전달 → 실행 → 반환 → 호출한 곳으로 복귀**라는 흐름을 이해하는 데 집중했다.
