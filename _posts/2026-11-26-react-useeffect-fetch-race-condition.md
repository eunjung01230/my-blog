---
layout: post
title: "빠르게 누르면 왜 로딩에서 멈출까? — useEffect와 API 요청"
description: "포켓몬 도감에서 늦게 온 이전 응답이 새 데이터를 덮어쓰는 상황을 재현하고, 정리 함수로 이전 결과를 버려 해결했다."
date: 2026-11-26 20:00:00 +0900
categories: frontend
learningOrder: 70
tags:
  - react
  - use-effect
  - fetch
  - race-condition
---

11월 26일에는 외부 API로 회원 목록과 포켓몬 도감을 만들었다. 데이터가 나오면 끝이라고 생각했는데, 버튼을 **빠르게** 눌러 보니 끝이 아니었다.

## Q1. API는 언제 불러야 할까?

컴포넌트 함수 안에서 바로 부르면 문제가 생긴다. 응답을 저장하면 다시 렌더링되고, 다시 렌더링되면 또 요청한다. 그래서 **화면을 그린 뒤**에 실행하는 `useEffect`에 넣는다.

![첫 렌더링, useEffect의 요청, 응답 저장, 다시 렌더링 순으로 회원 카드가 나오는 흐름]({{ site.baseurl }}/assets/images/lecture/frontend/fig-effect-order.png)

## Q2. 두 번째 인자 `[]`는 무엇일까?

언제 다시 실행할지 정한다. 세 가지를 나란히 두고 콘솔을 봤다.

![처음에는 셋 다, 버튼에서는 둘, 글자 입력에서는 배열 없는 effect만 실행된 콘솔]({{ site.baseurl }}/assets/images/lecture/frontend/run-effect.png)

| 두 번째 인자 | 실행 시점 | 어울리는 일 |
|---|---|---|
| 없음 | 렌더링할 때마다 | 거의 없다 |
| `[]` | 처음 한 번 | 목록 불러오기 |
| `[count]` | 처음 + `count`가 바뀔 때 | 번호에 맞는 상세 |

입력창에 한 글자를 쳤을 뿐인데 배열이 없는 쪽은 "메뉴 전체조회 API 호출함!!"을 또 출력했다. 실제 API였다면 글자 수만큼 요청이 갔을 것이다.

## Q3. 번호가 바뀔 때마다 포켓몬을 부르려면?

```jsx
useEffect(() => {
    async function loadPokemon() {
        const res = await fetch(`https://pokeapi.co/api/v2/pokemon/${id}`);
        setPokemon(await res.json());
    }
    loadPokemon();
}, [id]);
```

![이전과 다음 버튼으로 2번 포켓몬의 그림, 키, 몸무게, 타입을 보여 주는 화면]({{ site.baseurl }}/assets/images/lecture/frontend/web-pokemon.png)

`useEffect`에 넘기는 함수에는 `async`를 직접 붙이지 않는다. React는 그 함수가 **정리 함수**를 돌려주기를 기대하는데, `async` 함수는 Promise를 돌려주기 때문이다. 그래서 안에 하나를 더 만들어 부른다.

## Q4. 빠르게 두 번 누르면?

실습 파일에는 "이전 요청의 응답이 나중에 도착할 수 있다"는 설명과 함께 `TODO`가 남아 있었다. 글을 쓰며 2번 응답만 일부러 늦춰 봤다.

![3번을 보고 있는데 계속 불러오는 중이라고 나오는 화면]({{ site.baseurl }}/assets/images/lecture/frontend/web-pokemon-stuck.png)

![2번 응답이 3번보다 늦게 도착해 데이터를 덮어쓰고 로딩 화면에 갇히는 순서]({{ site.baseurl }}/assets/images/lecture/frontend/fig-race.png)

번호는 3인데 데이터는 2번이 됐다. 화면에는 두 번호가 같을 때만 카드를 보여 주는 검사가 있어서 틀린 포켓몬이 나오지는 않았다. 대신 **더 올 응답이 없는데 영원히 기다린다.** 요청한 순서와 도착하는 순서는 다를 수 있다.

## Q5. 어떻게 고칠까?

번호가 바뀌면 이전 요청의 결과를 버린다.

![정리 함수에서 ignore를 true로 바꾸고 true면 setPokemon을 하지 않는 코드]({{ site.baseurl }}/assets/images/lecture/frontend/code-ignore.png)

정리 함수는 effect가 **다시 실행되기 직전**과 컴포넌트가 사라질 때 불린다. 같은 상황을 다시 만들어 보니 2번이 늦게 와도 3번이 그대로 남았다.

| 상황 | 고치기 전 | 고친 후 |
|---|---|---|
| 천천히 누른다 | 정상 | 정상 |
| 앞 요청이 늦게 끝난다 | 로딩에서 멈춤 | 3번 유지 |

내 컴퓨터에서 한 번씩 눌러 보는 테스트로는 나오지 않는 문제다. 느린 인터넷을 쓰거나 성격 급한 사용자가 먼저 만난다.

## 정리

- 요청은 렌더링 중이 아니라 그린 뒤에 보낸다.
- 의존성 배열은 "언제 다시 요청할까"에 대한 답이다.
- **나중에 보낸 요청이 나중에 끝난다는 보장은 없다.**

필기에는 "request와 response를 잘 정하면 서로의 개발을 기다리지 않고 병렬로 개발할 수 있다"고도 적었다. 주고받을 모양을 코드로 정하는 방법이 다음에 배운 [TypeScript]({{ site.baseurl }}{% post_url 2026-11-30-typescript-type-check-any-unknown %})다.
