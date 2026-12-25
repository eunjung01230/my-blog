---
layout: post
title: "이벤트를 지웠는데 왜 계속 실행될까? — DOM과 이벤트"
description: "똑같이 적은 화살표 함수도 매번 새로 만들어져 removeEventListener로 지워지지 않는다. 함수에 따라 달라지는 this도 함께 정리했다."
date: 2026-11-18 21:00:00 +0900
categories: frontend
learningOrder: 30
tags:
  - javascript
  - dom
  - event
  - this
---

같은 날 오후에는 JavaScript로 화면을 직접 바꿔 봤다. HTML과 CSS로 만든 정적인 화면이 처음으로 반응하기 시작했다.

## Q1. JavaScript는 HTML 파일을 고치는 걸까?

![브라우저가 HTML을 읽어 DOM을 만들고 JavaScript는 그 DOM을 찾아 바꾸는 관계]({{ site.baseurl }}/assets/images/lecture/frontend/fig-dom.png)

파일은 그대로다. 브라우저가 파일을 읽어 만든 **DOM**을 바꾼다. 그래서 새로고침하면 원래대로 돌아온다.

```js
const $store = document.getElementById("store");
$store.style.backgroundColor = "yellow";
```

![첫 번째 상자만 노란색이 되고 간식 목록만 빨간색이 된 실습 화면]({{ site.baseurl }}/assets/images/lecture/frontend/web-dom.png)

실습 HTML에는 일부러 `id="store"`가 두 개 있었다. 바뀐 것은 첫 번째뿐이다. `id`는 한 페이지에 하나여야 한다.

| 찾는 방법 | 특징 |
|---|---|
| `getElementById('title')` | id만 |
| `querySelector('.price')` | CSS 선택자, 첫 번째 하나 |
| `querySelectorAll('.price')` | CSS 선택자, 전부 |

변수 앞의 `$`는 문법이 아니라 "DOM 요소를 담았다"는 표시다.

## Q2. 이벤트를 등록하는 방법은 왜 세 가지일까?

| 방법 | 두 개를 등록하면 |
|---|---|
| HTML의 `onclick="..."` | HTML과 코드가 섞인다 |
| `btn.onclick = 함수` | 뒤에 쓴 것이 **덮어쓴다** |
| `btn.addEventListener('click', 함수)` | **둘 다** 실행된다 |

그래서 세 번째가 권장된다.

## Q3. 지웠는데 왜 계속 실행될까?

```js
btn.addEventListener('mouseover', () => alert('호버!'));
btn.removeEventListener('mouseover', () => alert('호버!'));   // 지워지지 않는다
```

글자는 똑같은데 지워지지 않는다. 필기에는 "100번지에 등록하고 200번지를 찾는다"고 적었다.

![매번 새로 쓴 함수는 서로 달라 제거되지 않고, 변수에 담은 같은 함수는 제거되는 비교]({{ site.baseurl }}/assets/images/lecture/frontend/fig-remove-listener.png)

`() => ...`를 쓸 때마다 **새 함수가 하나 더 만들어진다.** 지우려면 등록할 때와 같은 함수를 넘겨야 하므로 변수에 담아 둔다. 오전에 배열에서 본 "주소가 같은가"와 같은 문제였다.

## Q4. 버튼 안에서 `this`는 누구일까?

![function에서는 this가 버튼이고 화살표 함수에서는 Window인 콘솔 결과]({{ site.baseurl }}/assets/images/lecture/frontend/run-this.png)

| 등록한 함수 | `this` |
|---|---|
| `function (e) {}` | 이벤트를 등록한 버튼 |
| `(e) => {}` | 바깥의 `this`, 여기서는 `Window` |

화살표 함수에는 자기 `this`가 없다. 어떤 함수를 쓰든 헷갈리지 않으려면 `e.currentTarget`을 쓰면 된다.

## Q5. 빈 검색어는 어디서 막을까?

폼이 전송되기 직전의 `submit` 이벤트에서 막는다.

```js
$searchForm.onsubmit = function () {
    const keyword = this.querySelector('input[name=query]').value;
    if (!keyword) {
        alert('검색할 메뉴를 입력하지 않았습니다!');
        return false;        // 전송 취소
    }
};
```

`addEventListener`로 등록했다면 `return false`가 아니라 `e.preventDefault()`를 써야 한다. 사용자에게 빨리 알려 주는 용도이고, 이 검사는 브라우저에서 건너뛸 수 있으므로 서버에서도 확인해야 한다.

## 정리

등록과 제거, `this`, 배열 복사까지 오늘 헷갈린 것은 대부분 **"같아 보이지만 다른 것"**이었다. 다음은 순서가 헷갈리는 [비동기]({{ site.baseurl }}{% post_url 2026-11-20-javascript-callback-promise-async-await %})다.
