---
layout: post
title: "복사했는데 왜 원본이 바뀔까? — Java를 배우고 만난 JavaScript"
description: "대입은 주소만, 스프레드는 겉 한 겹만 복사한다. 실습 코드에 잘못 적어 둔 얕은 복사와 깊은 복사의 이름도 바로잡았다."
date: 2026-11-18 19:00:00 +0900
categories: frontend
learningOrder: 20
tags:
  - javascript
  - array
  - spread-syntax
  - hoisting
---

11월 18일에 JavaScript 문법을 배웠다. Java와 닮은 부분보다 **닮아 보여서 틀리는 부분**이 더 기억에 남았다.

## Q1. 선언하기 전에 불러도 될까?

![함수 선언문은 먼저 호출해도 되지만 const에 담은 함수는 ReferenceError가 난 실행 결과]({{ site.baseurl }}/assets/images/lecture/frontend/run-hoisting.png)

| 작성 방법 | 선언보다 먼저 호출 |
|---|---|
| `function cook() {}` | 된다 |
| `const test1 = function () {}` | 안 된다 |

`function`으로 선언한 함수는 코드가 실행되기 전에 통째로 등록된다. 이것을 호이스팅이라고 한다. `const`에 담은 함수는 그 줄이 실행되어야 쓸 수 있다.

## Q2. `==`와 `===`는 왜 두 개일까?

```js
1 == '1'    // true  — 타입을 맞춘 뒤 비교
1 === '1'   // false — 타입까지 비교
```

Java라면 `1`과 `"1"`을 비교하는 코드가 컴파일되지 않는다. JavaScript는 알아서 타입을 바꿔 비교해 준다. 친절해 보이지만 틀린 값이 조용히 통과할 수 있어서 `===`를 기본으로 쓴다.

## Q3. 반복문 없이 원하는 메뉴만 고를 수 있을까?

![메뉴 다섯 개를 filter 두 번과 map으로 좁혀 순대만 남기는 과정]({{ site.baseurl }}/assets/images/lecture/frontend/fig-chain.png)

```js
const result = menus
    .filter(menu => menu.category === '분식')
    .filter(menu => menu.price < 10000)
    .map(menu => menu.name);      // ['순대']
```

| 메서드 | 돌려주는 것 |
|---|---|
| `forEach` | 없음. 하나씩 실행만 한다 |
| `map` | 바꾼 값으로 만든 새 배열 |
| `filter` | 조건이 `true`인 것만 모은 새 배열 |

`menu => menu.name`은 `function(menu) { return menu.name; }`을 줄인 화살표 함수다. "무엇을 할지"만 남으니 읽기 쉬워졌다.

## Q4. 복사했는데 왜 원본이 바뀔까?

![cartRef에 파스타를 넣자 cart도 바뀌고, 스프레드로 복사한 배열은 따로 바뀐 실행 결과]({{ site.baseurl }}/assets/images/lecture/frontend/run-copy.png)

`const cartRef = cart`는 배열이 아니라 **배열이 있는 주소**를 복사한다. 이름만 두 개고 배열은 하나다.

실습 코드에는 이것을 "깊은 복사", `[...cart]`를 "얕은 복사"라고 적어 두었다. 글을 쓰며 용어를 다시 확인하니 하나씩 밀려 있었다.

![주소만 복사하는 대입, 겉만 복사하는 스프레드, 안쪽까지 복사하는 structuredClone 비교]({{ site.baseurl }}/assets/images/lecture/frontend/fig-reference.png)

| 코드 | 정확한 이름 | 안에 든 객체 |
|---|---|---|
| `b = a` | 참조 복사 | 같다 |
| `[...a]`, `{...a}` | **얕은 복사** | 같다 |
| `structuredClone(a)` | **깊은 복사** | 다르다 |

스프레드는 겉의 한 겹만 새로 만든다. 배열 안에 객체가 있다면 그 객체는 여전히 함께 쓴다.

## 정리

- `const`에 담은 함수는 선언한 뒤에 쓴다.
- 비교는 `===`를 기본으로 한다.
- 배열을 바꾸는 대신 `map`과 `filter`로 새 배열을 만든다.
- "복사"라는 말을 보면 **어디까지** 복사하는지 확인한다.

마지막 두 가지는 며칠 뒤 React에서 다시 만난다. 같은 날 오후에 배운 [DOM과 이벤트]({{ site.baseurl }}{% post_url 2026-11-18-javascript-dom-event-this %})로 이어진다.
