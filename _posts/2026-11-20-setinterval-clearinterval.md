---
layout: post
title: "멈추라고 하지 않으면 언제까지 돌까? — setInterval과 clearInterval"
description: "반복은 시작보다 끝내는 조건이 중요하다. 배달 카운트다운을 실행하고, 화면을 떠난 뒤에도 도는 타이머까지 생각했다."
date: 2026-11-20 22:00:00 +0900
categories: frontend
learningOrder: 45
tags:
  - javascript
  - timer
  - async
  - react
---

`setTimeout`은 한 번, `setInterval`은 반복이다. 배달 도착 시간을 세는 예제를 하며 이렇게 적었다.

> 반복문이면 조건들 넣어함 초가 음수..? 되겠니 넣어야함

멈추는 조건을 빼면 도착까지 0초, -1초, -2초로 계속 내려간다.

## Q1. 어떻게 멈출까?

`setInterval`은 번호표를 돌려준다. 그 번호를 `clearInterval`에 넘기면 멈춘다.

```js
let count = 1;

const interval = setInterval(() => {
    console.log(`배달 도착까지 ${5 - count}초`);
    count++;

    if (count == 5) {
        clearInterval(interval);
        console.log('배달 완료~~');
    }
}, 1000);
```

번호를 변수에 담지 않으면 나중에 멈출 방법이 없다.

## Q2. 바로 시작할까?

글을 쓰며 걸린 시간을 함께 찍어 봤다.

```text
등록 직후
1.0s 배달 도착까지 4초
2.0s 배달 도착까지 3초
3.0s 배달 도착까지 2초
4.0s 배달 도착까지 1초
배달 완료
```

두 가지가 보인다.

- **첫 실행도 1초 뒤다.** 바로 5초를 보여 주고 싶으면 등록하기 전에 한 번 직접 불러야 한다.
- **1초가 남았는데 배달이 끝났다.** 1초를 찍은 직후 `count`가 5가 되어 멈췄기 때문이다. 0초까지 보여 주려면 조건을 한 번 늦춰야 한다.

실습할 때는 "완료"가 나와서 맞다고 넘어가기 쉬운 부분이다. 반복의 끝은 마지막 값까지 확인해야 한다.

## Q3. 정확히 1초마다 실행될까?

보장하지 않는다. 1000은 "1초 뒤에 실행할 차례에 넣어 달라"는 뜻이다. 앞에서 오래 걸리는 일이 있으면 그만큼 늦어진다. 브라우저는 보이지 않는 탭의 타이머를 더 느리게 돌리기도 한다.

그래서 실제 남은 시간을 보여 줄 때 `count`를 하나씩 빼면 점점 어긋난다. 끝나는 시각을 정해 두고 **매번 지금 시각과의 차이**를 계산하는 편이 맞다.

```js
const endAt = Date.now() + 5000;

const timer = setInterval(() => {
    const left = Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
    console.log(left);
    if (left === 0) clearInterval(timer);
}, 250);
```

위 코드는 글을 쓰며 만든 예시다.

## Q4. 화면을 떠나면 저절로 멈출까?

페이지를 새로 열면 사라진다. 하지만 React처럼 페이지를 새로 받지 않고 화면만 바꾸면 타이머는 남는다. 같은 화면을 세 번 드나들면 타이머도 세 개가 될 수 있다.

React에서는 `useEffect`가 돌려주는 함수에서 정리한다.

```jsx
useEffect(() => {
    const timer = setInterval(() => setCount((c) => c + 1), 1000);
    return () => clearInterval(timer);
}, []);
```

켜는 코드를 쓸 때 끄는 코드도 같이 쓴다.

## 정리

| 확인할 것 | 이유 |
|---|---|
| 번호를 저장했는가 | 멈추려면 필요하다 |
| 끝나는 조건이 있는가 | 음수까지 내려간다 |
| 마지막 값이 맞는가 | 한 번 일찍 끝날 수 있다 |
| 화면을 떠날 때 정리하는가 | 보이지 않는 곳에서 계속 돈다 |

한 번만 기다리는 `setTimeout`과 비동기의 순서는 [콜백에서 async/await까지]({{ site.baseurl }}{% post_url 2026-11-20-javascript-callback-promise-async-await %})에 있다.
