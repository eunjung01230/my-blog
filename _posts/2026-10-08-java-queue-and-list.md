---
layout: post
title: "List에도 add가 있는데 Queue는 뭐가 다를까?"
description: "둘의 차이는 넣는 방법이 아니라 꺼내는 기준이었다. 한 칸짜리 큐를 실행해 add와 offer가 실패를 알리는 방식도 비교했다."
date: 2026-10-08 22:30:00 +0900
categories: backend
learningOrder: 95
tags:
  - java
  - collection
  - queue
  - data-structure
---

[컬렉션 수업]({{ site.baseurl }}{% post_url 2026-10-08-java-generic-collection %})에서 Queue는 짧게 지나갔다. List는 이해했는데 Queue는 감이 오지 않아 ChatGPT에 이것저것 물었다. 처음에 한 생각은 이랬다.

> 리스트는 값을 추가하는 거라고 하면 큐는 값을 넣는 공간을 추가하는 거라고 생각하면 될까

틀린 생각이었다. 어디가 틀렸는지 따라가 본다.

## Q1. 둘 다 add로 넣는데 뭐가 다를까?

넣는 것은 같다. **꺼내는 기준**이 다르다.

![List는 번호로 가운데 값을 바로 꺼내고 Queue는 맨 앞의 값부터 꺼내는 비교]({{ site.baseurl }}/assets/images/lecture/practice/q-diff.png)

List에는 "몇 번째 값을 줘"라고 묻고, Queue에는 "다음 차례를 줘"라고 묻는다. 공간이 늘어나는 것은 둘의 차이가 아니었다. `ArrayList`도 `LinkedList`도 값이 많아지면 알아서 늘어난다.

반대로 마지막에 넣은 것을 먼저 꺼내는 것은 Stack이다. 쌓아 둔 접시를 위에서부터 집는 것과 같다.

## Q2. new Queue()는 왜 안 될까?

```java
Queue<Integer> a = new LinkedList<>();
Queue<Integer> b = new PriorityQueue<>();
```

`Queue`는 인터페이스라서 "이렇게 쓰겠다"는 약속만 있다. 실제로 일하는 객체는 오른쪽에서 고른다. `PriorityQueue`도 인터페이스인 줄 알았는데, 약속을 구현한 클래스였다.

![30, 10, 20을 넣으면 LinkedList는 들어온 순서로, PriorityQueue는 작은 값부터 꺼내는 비교]({{ site.baseurl }}/assets/images/lecture/practice/q-impl.png)

왼쪽 타입이 같아도 결과는 다르다. 먼저 온 손님부터 부를 때는 앞의 것, 급한 일부터 처리할 때는 뒤의 것이 맞다.

## Q3. add와 offer는 왜 둘 다 있을까?

넣지 못했을 때의 행동이 다르다. 글을 쓰며 한 칸짜리 큐를 만들어 실행해 봤다.

![가득 찬 큐에서 offer는 false, add는 예외가 나오고 빈 큐에서 poll은 null, remove는 예외가 나온 실행 결과]({{ site.baseurl }}/assets/images/lecture/practice/q-run.png)

| 하는 일 | 실패하면 예외 | 실패하면 값으로 알림 |
|---|---|---|
| 넣기 | `add()` | `offer()` → `false` |
| 꺼내기 | `remove()` | `poll()` → `null` |
| 보기만 하기 | `element()` | `peek()` → `null` |

대기열이 비어 있는 것은 고장이 아니라 흔한 일이다. 그럴 때는 `poll()`로 받아 "아직 없음"을 처리하는 편이 자연스럽다. 반드시 있어야 하는 값이라면 예외가 나는 쪽이 문제를 빨리 알려 준다.

`LinkedList`처럼 크기 제한이 없는 큐에서는 넣기가 실패할 일이 거의 없어 차이가 보이지 않는다. 수업 코드에서 둘이 똑같아 보였던 이유다.

## Q4. 그럼 큐는 표가 아니라 트리야?

`PriorityQueue`에 30, 10, 20, 5, 27을 넣고 출력하면 순서가 뒤죽박죽이다. 안쪽 모양이 줄이 아니기 때문이다.

![5가 맨 위에 있고 아래에 10과 20, 10의 아래에 30과 27이 있는 트리 그림]({{ site.baseurl }}/assets/images/lecture/practice/q-tree.png)

모든 큐가 트리인 것은 아니다. `PriorityQueue`만 **힙**이라는 트리 모양을 쓴다. 전체를 정렬하지 않고 가장 작은 값만 위에 두면, 넣을 때마다 모두 다시 줄 세우지 않아도 된다.

그래서 출력한 순서를 믿지 않고 `poll()`로 꺼낸 순서를 봐야 한다.

## 정리

| 처음 생각 | 고친 생각 |
|---|---|
| 큐는 공간을 추가하는 것 | 꺼내는 순서가 정해진 것 |
| PriorityQueue는 인터페이스 | Queue를 구현한 클래스 |
| add와 offer는 같은 것 | 실패를 알리는 방법이 다른 것 |
| 큐는 트리 | 힙을 쓰는 것은 PriorityQueue |

List와 Queue 중 무엇을 쓸지는 이제 한 문장으로 정한다. **번호로 찾을 것인가, 차례대로 처리할 것인가?**
