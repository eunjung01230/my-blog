---
layout: post
title: "예외는 잡으면 끝일까? — try-catch, 사용자 정의 예외, 파일 입출력"
description: "배열 범위를 넘은 오류에서 시작해 예외를 잡고, 던지고, 직접 만들어 봤다. flush 전에는 파일 크기가 0인 것도 확인했다."
date: 2026-10-08 21:30:00 +0900
categories: backend
learningOrder: 100
tags:
  - java
  - exception
  - try-catch
  - runtime-exception
  - file-io
---

크기가 5인 배열에서 `iarr[6]`을 꺼냈다. 컴파일은 됐는데 실행하니 프로그램이 멈췄다. 10월 8일 수업은 이 오류에서 시작했다.

## Q1. 무엇이 문제였을까?

![Index 6 out of bounds 예외가 나고 프로그램 종료 문구는 출력되지 않았다]({{ site.baseurl }}/assets/images/lecture/java/run-index.png)

마지막 줄에 있어야 할 "프로그램 종료..."가 없다. 예외가 나면 그 자리에서 끊기고 **뒤의 코드는 실행되지 않는다.**

| | 컴파일 오류 | 런타임 오류 |
|------|------|------|
| 언제 | 코드를 쓸 때 | 실행할 때 |
| 예 | 없는 변수, 타입 불일치 | `null` 참조, 배열 범위 초과 |
| 누가 먼저 아나 | 개발자 | **사용자** |

## Q2. 프로그램이 멈추지 않게 하려면?

![try에서 예외가 나면 catch가 받고 finally가 실행된 뒤 다음 코드로 이어진다]({{ site.baseurl }}/assets/images/lecture/java/fig-exception.png)

```java
try {
    String str = null;
    str.length();
} catch (ArithmeticException e) {
    ...
} catch (NullPointerException e) {
    System.out.println("예외 메세지 = " + e.getMessage());
} finally {
    System.out.println("예외 발생 여부와 관계 없이 실행됨");
}
```

![예외 메시지가 출력된 뒤에도 프로그램 종료됨까지 실행되었다]({{ site.baseurl }}/assets/images/lecture/java/run-catch.png)

처음에는 `ArithmeticException`만 잡아 두고 `NullPointerException`을 냈더니 잡히지 않았다. 둘은 부모 자식이 아니라 **남남**이기 때문이다. 공통 부모인 `RuntimeException`으로 받으면 둘 다 잡히지만, 무엇이 문제였는지 구분하기 어려워진다.

## Q3. 예외를 일부러 던지는 이유는?

나이에 `-10`이 들어오면 Java는 아무 말도 하지 않는다. 숫자로는 문제가 없기 때문이다. **우리 규칙**에서 잘못된 값이라는 것은 우리가 알려 줘야 한다.

```java
public static void checkAge(int age) {
    if (age < 0) {
        throw new IllegalArgumentException("나이는 음수일 수 없습니다.");
    }
}
```

`checkAge()`는 문제를 발견해서 알리기만 한다. 어떻게 할지는 부른 쪽이 정한다. 안내 문구를 띄울 수도, 다시 입력받을 수도 있기 때문이다.

## Q4. 예외를 직접 만들면 무엇이 좋을까?

상품 가격과 가진 돈을 검사하면서 예외를 세 개 만들었다.

```java
try {
    et.checkMoney(5000, 3000);
} catch (ProductPriceNegativeException e) { ... }
  catch (MoneyNagativeException e) { ... }      // Nagative는 실습 코드의 실제 표기
  catch (NotEnoughMoneyException e) { ... }   // 가진 돈 보다 상품의 가격이 더 비싸요...
```

이름만 읽어도 상황이 보인다. 앞의 두 예외는 `NegativeException`을 부모로 두어, 음수 문제를 한꺼번에 잡을 수도 있다.

## Q5. Exception과 RuntimeException 중 무엇을 상속할까?

![Exception은 처리하지 않으면 컴파일이 안 되고 RuntimeException은 컴파일은 되지만 실행 중에 터진다]({{ site.baseurl }}/assets/images/lecture/java/fig-checked.png)

처음에는 `Exception`을 상속했다가 `RuntimeException`으로 바꿨다. `Exception`을 상속하면 던지는 메서드마다 `throws`를 줄줄이 써야 했고, 바꾸고 나니 그 줄이 필요 없어졌다.

| | 어울리는 경우 |
|------|------|
| `Exception` | 부르는 쪽이 **반드시** 대비해야 할 때 (파일이 없을 수 있음) |
| `RuntimeException` | 잘못 부른 경우이거나, 한곳에서 모아 처리할 때 |

편해진 대신 컴파일러는 더 이상 챙겨 주지 않는다.

## Q6. 파일에 썼는데 왜 비어 있을까?

`FileWriter`는 예외 처리를 하지 않으면 컴파일부터 막는다. 그래서 `try` 안에서 썼다. 글을 쓰며 `flush()`를 부르기 전에 파일 크기를 재 보니 0이었다.

![write 직후 파일 크기는 0이고 flush 이후 15가 되었다]({{ site.baseurl }}/assets/images/lecture/java/run-flush.png)

글자를 하나씩 디스크에 쓰면 느리니, 중간 통로에 모았다가 한 번에 보낸다. `flush()`는 "지금까지 모은 것을 보내라"는 뜻이다.

실습 코드에는 `close()`가 빠져 있었다. 다 쓴 파일을 닫지 않으면 자원이 남는다. `try` 괄호 안에서 열면 예외가 나도 알아서 닫힌다.

```java
try (FileWriter writer = new FileWriter("output.txt")) {
    writer.write("Hello, File IO!");
}   // 여기서 자동으로 flush + close
```

## 정리

| 질문 | 답 |
|------|------|
| 예외를 잡지 않으면? | 뒤의 코드가 실행되지 않는다 |
| 넓게 잡으면 왜 안 좋을까? | 무엇이 문제였는지 흐려진다 |
| 직접 만드는 이유는? | 우리 규칙의 이름으로 알리려고 |
| 파일을 다 썼으면? | 닫는다. `try` 괄호에 맡기면 안전하다 |

여기까지는 프로그램 안에서만 값이 오갔다. 끄면 사라지는 값을 남기려면 DB가 필요했다. → [WHERE와 HAVING은 무엇이 다를까?]({{ site.baseurl }}{% post_url 2026-10-12-sql-where-group-by-having %})
