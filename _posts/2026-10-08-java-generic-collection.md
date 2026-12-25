---
layout: post
title: "배열이 있는데 왜 List를 쓸까? — 컬렉션과 제네릭"
description: "크기가 고정된 배열의 불편에서 출발해 상황별로 컬렉션을 고르는 기준과 제네릭, 와일드카드를 쓰는 이유를 정리했다."
date: 2026-10-08 20:00:00 +0900
categories: backend
learningOrder: 90
tags:
  - java
  - collection
  - generic
  - arraylist
  - wildcard
---

10월 7일과 8일에는 컬렉션과 제네릭을 배웠다. 책 다섯 권을 관리하는 예제에 "객체 배열로도 할 수 있지만 고정 크기라 수정과 삭제가 불편 → 컬렉션이 있음"이라고 적었다. 이 한 줄이 컬렉션을 배운 이유였다.

## Q1. 배열의 무엇이 불편했을까?

![배열은 크기가 고정되어 직접 밀어야 하고, ArrayList는 add 한 번으로 끼워 넣는다]({{ site.baseurl }}/assets/images/lecture/java/fig-insert.png)

![1번 자리에 banana를 끼워 넣고 2번 자리를 지운 ArrayList 출력]({{ site.baseurl }}/assets/images/lecture/java/run-list.png)

빈자리를 만들고 당기는 일을 `ArrayList`가 대신해 준다. 안에서는 배열을 쓰고 있어서 번호로 꺼내는 것도 그대로 된다.

## Q2. 어떤 컬렉션을 골라야 할까?

![List는 순서와 중복, Set은 중복 금지, Map은 key로 찾기, Queue는 꺼내는 순서가 기준이다]({{ site.baseurl }}/assets/images/lecture/java/fig-collection.png)

| 상황 | 고른 것 |
|------|------|
| 책 목록을 순서대로 보여 준다 | `ArrayList` |
| 로또 번호를 겹치지 않게, 정렬해서 | `TreeSet` |
| 설정 이름으로 값을 찾는다 | `HashMap` |

로또는 `TreeSet`에 원하는 개수가 찰 때까지 계속 넣기만 했다. 같은 번호가 나오면 알아서 안 들어가니 중복 검사 코드가 필요 없었다.

## Q3. 제네릭은 왜 붙일까?

![이름표가 없는 List에는 무엇이든 들어가고, List of String에는 문자열만 들어간다]({{ site.baseurl }}/assets/images/lecture/java/fig-generic.png)

`<String>`은 "문자열만 담는 상자"라는 이름표다. 잘못 넣으면 실행하다 터지는 것이 아니라 **쓰는 순간** 빨간 줄이 생긴다. 오류를 일찍 만날수록 고치기 쉽다.

`<int>`는 쓸 수 없다. 제네릭에는 참조형만 들어가서 `Integer`를 쓴다. 이 `Integer` 때문에 생기는 함정이 하나 있다.

![숫자 리스트에서 remove(1)은 1번 칸을, remove(Integer.valueOf(10))은 값 10을 지운다]({{ site.baseurl }}/assets/images/lecture/java/run-remove.png)

값을 지우려고 `remove(1)`이라고 쓰면 **1번 칸**이 지워진다.

## Q4. 와일드카드는 언제 쓸까?

실습 코드에 "이게 진짜 중요, 왜 이런지 설명이 되어야 함"이라고 적어 둔 부분이다. 토끼 농장을 받는 메서드를 만들면서, 어떤 토끼까지 받을지 정해야 했다.

![extends Bunny는 Bunny와 DrunkenBunny를, super Bunny는 Rabbit과 Bunny를 받는다]({{ site.baseurl }}/assets/images/lecture/java/fig-wild.png)

`DrunkenBunny`는 `Bunny`의 자식이지만, `RabbitFarm<DrunkenBunny>`가 `RabbitFarm<Bunny>`의 자식은 아니다. 농장끼리는 남남이다. 그래서 "Bunny 계열의 농장이면 받겠다"를 따로 말해 줘야 한다.

| 쓰는 목적 | 표기 | 이유 |
|------|------|------|
| 꺼내서 읽는다 | `? extends Bunny` | 무엇이 나와도 최소한 Bunny다 |
| 넣는다 | `? super Bunny` | Bunny를 담을 수 있는 농장임이 보장된다 |

## Q5. PriorityQueue를 출력했는데 왜 정렬이 안 됐을까?

![출력하면 5, 10, 20, 30, 27이지만 poll로 꺼내면 5, 10, 20, 27, 30이다]({{ site.baseurl }}/assets/images/lecture/java/run-queue.png)

`30` 다음에 `27`이 나와서 고장 난 줄 알 만하다. `PriorityQueue`는 전체를 정렬해 두지 않고 **다음에 꺼낼 하나**만 맨 앞에 둔다. 꺼내 보면 순서가 맞다.

## Q6. 가격순 정렬은 어떻게 할까?

문제에는 "가격 오름차순으로 정렬"이 있었지만 실습 코드에서는 출력까지만 했다. 글을 쓰며 마저 채워 봤다.

```java
bookList.sort(Comparator.comparing(BookDTO::getPrice));
```

문자열은 `Collections.sort()`만으로 정렬됐지만, 책은 무엇을 기준으로 비교할지 Java가 알 수 없다. 그래서 **기준을 직접** 넘긴다.

## 정리

| 질문 | 답 |
|------|------|
| 크기가 변하는 목록은? | `ArrayList` |
| 중복이 없어야 하면? | `Set` |
| 제네릭을 쓰는 이유는? | 잘못된 타입을 컴파일 때 잡으려고 |
| `List list = new ArrayList()`인 이유는? | 구현체가 바뀌어도 쓰는 쪽은 그대로 |

마지막 줄은 [다형성]({{ site.baseurl }}{% post_url 2026-10-06-java-static-singleton-polymorphism %})이 실제로 쓰이는 모습이다. 다음은 실행하다 터지는 경우를 다룬다. → [예외는 잡으면 끝일까?]({{ site.baseurl }}{% post_url 2026-10-08-java-exception-handling %})
