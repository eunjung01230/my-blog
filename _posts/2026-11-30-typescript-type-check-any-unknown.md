---
layout: post
title: "10 + '20'이 왜 1020일까? — TypeScript가 막아 주는 것과 못 막는 것"
description: "주석으로 막아 둔 틀린 코드를 tsc로 한 번에 검사했다. any를 쓰거나 API가 약속과 다른 값을 보내면 막지 못한다는 한계도 적었다."
date: 2026-11-30 20:00:00 +0900
categories: frontend
learningOrder: 80
tags:
  - typescript
  - type
  - union
  - generic
---

11월 30일 TypeScript 수업은 한 줄로 시작했다. 더하기를 했는데 이어 붙인 결과가 나왔다.

## Q1. 무엇이 문제일까?

![js 함수에 10과 문자열 20을 넣자 1020이 나온 실행 결과]({{ site.baseurl }}/assets/images/lecture/frontend/run-ts-hello.png)

틀린 결과보다 **아무도 알려 주지 않는다는 점**이 문제다. 입력창에서 받은 값은 문자열이라 실제로도 쉽게 생긴다.

![JavaScript는 실행한 뒤에 알고 TypeScript는 실행 전 타입 검사에서 멈추는 비교]({{ site.baseurl }}/assets/images/lecture/frontend/fig-ts.png)

```ts
function ts(a: number, b: number): number {
    return a + b;
}
```

Java처럼 매개변수와 반환값의 타입을 적는다. 다르게 쓰면 실행하기 전에 알려 준다.

## Q2. 실제로 무엇을 잡아 줄까?

수업에서 주석으로 막아 둔 틀린 코드들을 글을 쓰며 한 번에 검사했다.

![타입이 다른 인자, 읽기 전용 수정, 없는 속성, unknown, null 가능성을 잡아낸 tsc 결과]({{ site.baseurl }}/assets/images/lecture/frontend/run-tsc.png)

| 막아 준 실수 | 코드 |
|---|---|
| 숫자 자리에 문자열 | `ts(10, '20')` |
| `readonly` 값 수정 | `menu.id = 2` |
| 정하지 않은 속성 추가 | `menu.price = 2000` |
| 확인하지 않은 `null` | `user: User \| null`에서 바로 `user.name` |

마지막 줄이 특히 반가웠다. Servlet 실습 때 `null.toString()`으로 만났던 오류를 여기서는 **실행 전에** 알 수 있다.

## Q3. 그럼 TypeScript를 쓰면 안전할까?

![any로 선언한 변수에 숫자를 넣고 toUpperCase를 부르자 실행 중 TypeError가 난 결과]({{ site.baseurl }}/assets/images/lecture/frontend/run-any.png)

`any`는 "검사하지 말아 달라"는 뜻이다. 편하지만 다시 JavaScript로 돌아간다. 타입을 아직 모를 때는 `unknown`이 낫다.

| | `any` | `unknown` |
|---|---|---|
| 아무 값이나 넣기 | 된다 | 된다 |
| 바로 쓰기 | 된다. 실행 중에 터진다 | **확인 전에는 안 된다** |

```ts
if (typeof test2 === 'string') {
    console.log(test2.toUpperCase());   // 여기서는 string이 확실하다
}
```

또 하나 알아 둘 것은 타입이 **실행할 때는 사라진다**는 점이다. API가 약속과 다른 값을 보내도 TypeScript가 막아 주지는 않는다. 바깥에서 온 값은 따로 확인해야 한다.

## Q4. 같은 모양을 매번 적어야 할까?

`type`으로 이름을 붙인다.

| 문법 | 뜻 | 예 |
|---|---|---|
| `type User = {...}` | 모양에 이름 붙이기 | Java의 DTO와 비슷한 역할 |
| `A \| B` | A이거나 B | `User \| null` — 로그인 전일 수도 있다 |
| `A & B` | A이면서 B | 두 타입의 속성을 모두 가진다 |
| `<T>` | 쓸 때 정하는 타입 | `getFirst<Member>(list)` |

`email?: string`의 물음표는 "없을 수도 있다"는 표시다.

## 정리

TypeScript는 코드를 대신 고쳐 주지 않는다. 대신 **틀린 순간을 앞당겨 알려 준다.** `any`를 쓰는 만큼 그 효과는 줄어든다.

실제로 다음 수업의 Next.js 프로젝트에서 이 검사가 빌드를 멈춰 세웠다. [Next.js 글]({{ site.baseurl }}{% post_url 2026-12-01-nextjs-csr-ssr-file-routing %})에 적었다.
