---
layout: post
title: "같은 \"java\"인데 왜 false일까? — 문자열, 배열, 그리고 참조"
description: "==는 글자가 아니라 변수에 든 주소를 비교한다. 문자열과 배열을 출력해 보며 기본 자료형과 참조 자료형의 차이를 확인했다."
date: 2026-10-01 21:00:00 +0900
categories: backend
learningOrder: 60
tags:
  - java
  - string
  - array
  - heap
  - reference-type
---

10월 1일에는 `String`과 배열을 배웠다. 필기에는 "실제 자료형에 내용이 들어가는 게 아니라 주소값이 들어가 있음"이라고 적었다. 글자가 똑같은데 다르다고 나오는 실습 결과가 이 말의 뜻을 보여 준다.

## Q1. 글자가 같은데 왜 false가 나올까?

```java
String str1 = "java";
String str2 = new String("java");
String str3 = "java";
String str4 = new String("java");
```

![==로 비교하면 str1과 str2는 false, str1과 str3은 true, str2와 str4는 false이고 equals는 true다]({{ site.baseurl }}/assets/images/lecture/java/run-string.png)

![str1과 str3은 같은 java를 가리키고, str2와 str4는 각자 새로 만든 java를 가리킨다]({{ site.baseurl }}/assets/images/lecture/java/fig-string.png)

`==`는 **변수에 든 값**을 비교한다. 문자열 변수에 든 값은 글자가 아니라 주소다.

- `"java"`처럼 바로 쓰면 이미 있는 것을 함께 쓴다.
- `new`를 만나면 항상 새 공간을 만든다.

글자가 같은지 알고 싶으면 `equals()`를 쓴다.

## Q2. 그럼 기본 자료형과는 무엇이 다를까?

| 구분 | 변수에 든 것 | 예 |
|------|------|------|
| 기본 자료형 | 값 그 자체 | `int`, `char`, `boolean` |
| 참조 자료형 | 실제 값이 있는 곳의 주소 | `String`, 배열, 클래스 |

필기에는 "주소값을 가진 자료형은 대문자로 시작, 일반값은 소문자로 시작"이라고 구분했다. 그런데 `int[]`는 소문자로 시작하지만 참조형이다. 이름이 아니라 **주소를 담느냐**로 나눠야 했다.

## Q3. 배열은 왜 필요할까?

숫자 다섯 개를 더하려면 변수도 다섯 개가 필요했다. 배열은 같은 자료형을 한 줄로 묶고 번호를 붙인다.

![iarr은 주소를 담고, Heap에는 0으로 채워진 다섯 칸이 있다]({{ site.baseurl }}/assets/images/lecture/java/fig-array.png)

```java
int[] scores = new int[5];
for (int i = 0; i < scores.length; i++) {
    scores[i] = sc.nextInt();
}
```

번호가 0부터 1씩 늘어서 [반복문]({{ site.baseurl }}{% post_url 2026-09-29-java-loops-for-while-do-while %})과 잘 맞는다. 학생이 100명이 되어도 `5`만 바꾸면 된다.

## Q4. 배열을 출력했는데 왜 이상한 글자가 나올까?

![배열 변수를 출력하면 대괄호 I와 골뱅이로 시작하는 값이 나온다]({{ site.baseurl }}/assets/images/lecture/java/run-array.png)

`[I@3af49f1c`는 "정수 배열"이라는 표시와 객체를 구분하는 값이다. 안에 든 숫자를 보려면 하나씩 꺼내거나 `Arrays.toString()`을 써야 한다.

마지막 줄의 `0`은 넣은 적이 없는 값이다. Heap은 빈칸으로 두지 않고 자료형마다 정해진 값으로 채운다.

| 자료형 | 기본값 |
|------|------|
| 정수 / 실수 | `0` / `0.0` |
| 논리 | `false` |
| 참조형 | `null` |

`String` 배열이라면 `null`이 들어 있으니, 꺼내서 바로 `.length()`를 부르면 오류가 난다.

## 정리

| 질문 | 답 |
|------|------|
| 문자열이 같은지 보려면? | `==`가 아니라 `equals()` |
| `new`를 만나면? | 언제나 새 공간이 생긴다 |
| 값을 안 넣은 배열은? | 기본값이 들어 있다 |
| 배열의 한계는? | 같은 자료형만, 정해진 크기만 |

실습 코드의 마지막 주석이 "배열의 한계, 지정된 값만 가능?"이었다. 자료형이 다른 값을 묶는 방법이 다음 글이다. → [값을 묶었으면 지키기까지]({{ site.baseurl }}{% post_url 2026-10-02-java-class-constructor-encapsulation %})
