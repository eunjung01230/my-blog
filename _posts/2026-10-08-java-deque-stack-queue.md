---
layout: post
title: "Stack이 있는데 왜 Deque를 쓰라고 할까? — 양쪽으로 넣고 빼는 줄"
description: "Deque는 앞뒤 양쪽으로 넣고 뺄 수 있어 큐도 스택도 된다. Stack과 꺼내는 순서, 출력 순서, null 처리를 비교했다."
date: 2026-10-08 23:00:00 +0900
categories: backend
learningOrder: 97
tags:
  - java
  - collection
  - deque
  - stack
---

Queue를 공부하다가 ChatGPT에 두 사진을 올리고 차이를 물었다. 하나는 Queue, 하나는 Deque였다. 설명을 듣고 한 말은 짧았다.

> 왜씀

줄이 있는데 양쪽이 뚫린 줄이 왜 또 필요할까?

## Q1. Queue와 무엇이 다를까?

Queue는 뒤로 들어가 앞으로 나온다. Deque(Double Ended Queue)는 **앞과 뒤 모두** 들어가고 나올 수 있다.

```java
Deque<String> d = new ArrayDeque<>();
d.offerLast("A");
d.offerLast("B");
d.offerFirst("Z");
```

```text
[Z, A, B]
pollFirst() → Z
pollLast()  → B
남은 것     → [A]
```

나중에 넣은 `Z`가 맨 앞에 섰다. 순서를 어기고 끼어든 것처럼 보이지만, 급한 일을 앞에 넣어야 할 때는 이것이 필요하다.

## Q2. 양쪽이 되면 무엇이 좋을까?

쓰는 방향만 정하면 두 가지 역할을 한다.

| 쓰는 방법 | 역할 | 메서드 |
|---|---|---|
| 뒤로 넣고 앞에서 뺀다 | 큐 (먼저 온 것부터) | `offer`, `poll` |
| 앞으로 넣고 앞에서 뺀다 | 스택 (나중 것부터) | `push`, `pop` |

브라우저의 뒤로 가기는 스택이다. 방문 기록을 50개까지만 둔다면 가장 오래된 것은 반대쪽에서 버려야 한다. **한쪽으로만 되는 구조로는 이 일을 할 수 없다.**

## Q3. Java에 Stack 클래스가 있는데?

[Java 문서](https://docs.oracle.com/en/java/javase/21/docs/api/java.base/java/util/Stack.html)는 `Stack` 대신 `Deque`를 먼저 쓰라고 안내한다. 같은 순서로 세 쪽을 넣고 비교했다.

| | `Stack` | `ArrayDeque` |
|---|---|---|
| `pop()` | 3쪽 | 3쪽 |
| 출력한 모습 | `[1쪽, 2쪽, 3쪽]` | `[3쪽, 2쪽, 1쪽]` |
| 가운데 꺼내기 | `get(0)`이 된다 → 1쪽 | 메서드가 없다 |

꺼내는 결과는 같다. 다른 것은 `Stack`이 `Vector`를 상속해서 **맨 아래 접시도 꺼낼 수 있다**는 점이다. 위에서만 꺼내기로 한 약속을 코드가 지켜 주지 않는다. `Vector`의 메서드는 한 스레드만 쓸 때도 매번 잠금을 거친다.

## Q4. 아무 구현이나 골라도 될까?

`null`을 넣어 봤다.

| 구현 | `offer(null)` |
|---|---|
| `ArrayDeque` | `NullPointerException` |
| `LinkedList` | 들어간다. `poll()`하면 `null`이 나온다 |

`poll()`은 비어 있을 때도 `null`을 준다. `LinkedList`에서는 "비었다"와 "null이 들어 있었다"를 구분할 수 없다. `ArrayDeque`가 막는 편이 오히려 안전하다. 특별한 이유가 없으면 `ArrayDeque`를 고른다.

## 정리

"왜씀"에 대한 답은 이렇다. **양쪽이 열려 있어서 큐와 스택을 하나로 할 수 있고, 오래된 쪽을 버리는 일까지 되기 때문이다.**

Queue의 기본과 `PriorityQueue`는 [List와 Queue 글]({{ site.baseurl }}{% post_url 2026-10-08-java-queue-and-list %})에서 다뤘다.
