---
layout: post
title: "화면을 왜 조각낼까? — React 컴포넌트와 라우팅"
description: "다시 쓰거나 따로 바뀌는 조각을 컴포넌트로 나누고, 메뉴는 그대로 둔 채 주소에 따라 가운데 화면만 바꾸는 구조를 정리했다."
date: 2026-11-24 20:00:00 +0900
categories: frontend
learningOrder: 50
tags:
  - react
  - component
  - jsx
  - react-router
---

11월 23~24일에 React를 시작했다. 필기 첫 줄은 "가상 DOM 공간이 매우 중요"다. 그런데 화면 하나를 만들면서 더 자주 고민한 것은 **어디까지를 한 조각으로 볼까**였다.

## Q1. DOM을 직접 바꾸면 안 될까?

바꿀 수는 있다. 다만 어디를 바꿀지 매번 내가 찾아야 한다. React에서는 "이런 상태면 이런 화면"만 적고, 바꾸는 일은 맡긴다.

![이전 화면 설계와 새 화면 설계를 비교해 달라진 숫자만 실제 DOM에 반영하는 흐름]({{ site.baseurl }}/assets/images/lecture/frontend/fig-vdom.png)

처음 필기에는 "한 번 로딩한 것을 저장하는 곳"이라고 적었다. 캐시라기보다 **비교하기 위해 메모리에 만들어 두는 화면의 설계도**에 가깝다.

## Q2. HTML처럼 생긴 이 코드는 무엇일까?

```jsx
React.createElement('h1', { className: 'hi' }, 'helloworld!!');   // 원래 모양
<h1 className="hi">helloworld!!</h1>                              // JSX
```

둘은 같은 뜻이다. JSX는 브라우저가 읽을 수 있는 JavaScript로 바뀐 뒤 실행된다. 그래서 규칙도 HTML과 조금 다르다.

| 규칙 | 이유 |
|---|---|
| `class` 대신 `className` | JavaScript에서 `class`는 예약어다 |
| 바깥 요소는 하나 | 함수는 값 하나를 돌려준다 |
| 필요 없는 `div` 대신 `<>...</>` | 화면에 빈 상자를 남기지 않는다 |
| `{user.name}` | 중괄호 안은 JavaScript다 |

실습 중 `class`로 적은 코드도 남아 있었다. 화면에는 나오지만 개발용 React는 콘솔에 경고를 띄운다.

## Q3. 어디까지 쪼개야 할까?

![UserInfo가 이름, 나이, 이메일 카드 세 개를 묶는 구조]({{ site.baseurl }}/assets/images/lecture/frontend/fig-component.png)

```jsx
function UserInfo() {
    return (
        <div>
            <NameCard/>
            <AgeCard/>
            <EmailCard/>
        </div>
    );
}
```

컴포넌트 이름은 **대문자로 시작**해야 한다. `<header/>`라고 쓰면 React는 내가 만든 `Header`가 아니라 HTML의 `header` 태그로 읽는다.

필기에는 "컴포넌트를 얼마나 섬세하게 만드느냐에 따라 프론트의 품질이 달라진다"고 적었다. 다시 쓸 조각인지, 따로 바뀌는 조각인지가 나누는 기준이 됐다.

## Q4. 페이지는 여러 개인데 왜 "단일 페이지"일까?

HTML 파일은 하나고, 주소에 따라 **가운데 컴포넌트만** 바꾼다.

![Navbar는 유지되고 주소에 따라 Outlet 자리의 컴포넌트만 바뀌는 구조]({{ site.baseurl }}/assets/images/lecture/frontend/fig-router.png)

```jsx
<Route path="/" element={<Layout/>}>
    <Route index element={<Main/>}/>
    <Route path="vite/intro" element={<Hello/>}/>
    <Route path="vite/module" element={<UserInfo/>}/>
</Route>
```

| | `<a href>` | `<Link to>` |
|---|---|---|
| 이동 방식 | 페이지 전체를 다시 받는다 | 바뀌는 부분만 교체한다 |
| 보이는 것 | 화면이 깜빡일 수 있다 | 메뉴는 그대로다 |

## 정리

- 컴포넌트는 **화면을 돌려주는 함수**다.
- 작은 조각을 묶는 조각을 다시 만든다.
- 라우팅은 주소와 컴포넌트를 짝짓는 일이다.

아직은 정해진 내용만 보여 준다. 사용자가 누르고 입력하면 바뀌는 화면은 [state와 이벤트]({{ site.baseurl }}{% post_url 2026-11-25-react-state-props-form-key %})에서 다룬다.
