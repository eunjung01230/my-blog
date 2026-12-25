---
layout: post
title: "먼저 적은 코드가 왜 나중에 실행될까? — 콜백에서 async/await까지"
description: "타이머 실습에서 시작해 콜백, Promise, async/await로 코드가 바뀌는 과정과 fetch에 await가 두 번 필요한 이유를 정리했다."
date: 2026-11-20 20:00:00 +0900
categories: frontend
learningOrder: 40
tags:
  - javascript
  - async
  - promise
  - fetch
---

코드는 위에서 아래로 실행된다고 배웠다. 11월 20일에 그 규칙이 깨졌다.

## Q1. 피자를 먼저 주문했는데 왜 마지막에 나올까?

![피자 타이머를 먼저 적었지만 주문 문구가 0초에, 피자는 5초에 출력된 콘솔]({{ site.baseurl }}/assets/images/lecture/frontend/run-timer.png)

기다리는 일은 다른 곳에 맡기고 다음 줄로 넘어가기 때문이다.

![콜 스택이 타이머를 브라우저에 맡기고, 끝난 콜백은 큐에서 기다렸다가 실행되는 과정]({{ site.baseurl }}/assets/images/lecture/frontend/fig-event-loop.png)

처음에는 "여러 일을 동시에 하는 병렬 실행"이라고 필기했다. 그림으로 그려 보니 달랐다. JavaScript 코드 자체는 **한 번에 하나씩** 실행되고, 기다리는 시간만 브라우저가 대신 맡는다.

그래서 코드 자체가 오래 걸리면 화면이 멈춘다. 실습의 동기 예제가 3초 동안 `while`로 버티는 코드였다. 실제로 켜 보면 `Date`를 `Data`로 잘못 적어 오류가 나는데, 주석으로 막아 둔 부분이라 글을 쓰며 실행하고서야 알았다.

## Q2. 순서가 중요하면 어떻게 하지?

1초마다 10포인트씩 쌓는 실습이다. 앞의 결과가 있어야 다음을 계산할 수 있다.

![콜백 안에 콜백이 계속 들어가 오른쪽으로 밀리는 코드]({{ site.baseurl }}/assets/images/lecture/frontend/code-callback.png)

"끝나면 이 함수를 실행해 줘"라고 넘기는 것이 콜백이다. 순서는 지켜지지만 다섯 번만 겹쳐도 읽기 어렵다.

## Q3. Promise는 무엇이 나아졌을까?

작업의 **결과를 담는 객체**가 생겼다.

| 상황 | 만드는 쪽 | 받는 쪽 |
|---|---|---|
| 성공 | `resolve(값)` | `.then()` |
| 실패 | `reject(오류)` | `.catch()` |
| 어느 쪽이든 | | `.finally()` |

![50P까지 쌓인 뒤 한도 초과 오류가 나고 종료 문구가 출력된 콘솔]({{ site.baseurl }}/assets/images/lecture/frontend/run-point.png)

여섯 번째에서 50P를 넘자 `catch`로 갔다. 안쪽으로 파고들던 코드가 아래로 펴졌지만, `.then()`이 반복되는 것은 여전했다.

## Q4. async/await는 새로운 기능일까?

Promise를 더 읽기 쉽게 쓰는 방법이다.

![await로 포인트를 차례대로 받고 try-catch로 실패를 처리하는 코드]({{ site.baseurl }}/assets/images/lecture/frontend/code-async.png)

필기에 질문을 세 개 적어 두었다. 정리하며 답을 채웠다.

| 그때의 질문 | 답 |
|---|---|
| 기다리면 영원히 안 끝날 수도 있나? | 그렇다. 필요하면 제한 시간을 따로 둔다 |
| `try-catch`가 필수인가? | 문법상 필수는 아니다. 실패를 여기서 처리하려면 필요하다 |
| 기다리는 동안 다른 일도 멈추나? | 아니다. **그 함수의 다음 줄만** 기다린다 |

## Q5. fetch에는 왜 await가 두 번 나올까?

![fetch로 응답을 기다리고 res.json으로 본문을 한 번 더 기다리는 두 단계]({{ site.baseurl }}/assets/images/lecture/frontend/fig-fetch.png)

```js
const data = fetch(url);         // Promise
const res = await data;          // 응답이 왔다
const reviews = await res.json();   // 본문을 다 읽어 객체로 바꿨다
```

처음에는 `fetch` 결과를 바로 출력해 `Promise`만 보였다. 값이 아니라 "나중에 주겠다는 약속"을 출력한 것이다.

## 정리

| 도구 | 한 줄로 |
|---|---|
| Callback | 끝나면 이 함수를 실행해 줘 |
| Promise | 성공과 실패를 담아 둘게 |
| `async` | 이 함수의 결과를 Promise로 줄게 |
| `await` | 결과가 나올 때까지 이 함수만 기다릴게 |

화면을 그리면서 데이터를 기다리는 일은 [React의 useEffect]({{ site.baseurl }}{% post_url 2026-11-26-react-useeffect-fetch-race-condition %})에서 다시 나온다.
