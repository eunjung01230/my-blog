---
layout: post
title: "변수는 바뀌었는데 화면은 왜 그대로일까? — React state"
description: "setCount는 값을 바로 바꾸지 않고 다음 렌더링에 쓸 값을 예약한다. 객체와 배열을 새로 만들어 넘겨야 하는 이유도 실습으로 확인했다."
date: 2026-11-25 20:00:00 +0900
categories: frontend
learningOrder: 60
tags:
  - react
  - state
  - props
  - form
---

11월 25일 실습의 첫 문제는 숫자를 1씩 올리는 버튼이었다. 콘솔에서는 숫자가 올라가는데 화면은 계속 0이었다.

## Q1. 화면은 왜 그대로일까?

![let 변수를 바꾸면 화면이 그대로고 setCount를 부르면 다시 렌더링되는 비교]({{ site.baseurl }}/assets/images/lecture/frontend/fig-state.png)

React는 변수가 바뀌었는지 지켜보지 않는다. `setCount`가 **"다시 그려 줘"라는 신호**다.

```jsx
const [count, setCount] = useState(0);
```

## Q2. 그런데 콘솔은 왜 이전 값일까?

![setCount 바로 다음 줄에서 count가 아직 0으로 출력된 콘솔]({{ site.baseurl }}/assets/images/lecture/frontend/run-state.png)

`setCount`는 지금의 `count`를 바꾸지 않는다. **다음 렌더링에서 쓸 값**을 예약한다. 그래서 세 번 불러도 1만 늘 수 있다.

![count + 1은 매번 0에서 계산해 1이 되고 prev + 1은 이전 결과를 이어받아 3이 되는 비교]({{ site.baseurl }}/assets/images/lecture/frontend/fig-prev.png)

이전 값을 바탕으로 바꿀 때는 `prev => prev + 1`을 쓴다.

## Q3. 이메일을 입력하면 이름이 사라진다?

입력칸이 여러 개라 객체 하나로 묶었다.

![기존 form을 펼치지 않으면 username이 사라지고 펼치면 남는 비교]({{ site.baseurl }}/assets/images/lecture/frontend/fig-form.png)

```jsx
setForm({
    ...form,                             // 기존 값을 먼저 복사하고
    [e.target.name]: e.target.value      // 바뀐 칸만 덮어쓴다
});
```

`setForm`은 합치지 않고 **통째로 바꾼다.** 18일에 배운 스프레드 문법이 여기서 필요했다. `[e.target.name]`의 대괄호는 "이 값을 키로 쓰겠다"는 뜻이다. 덕분에 입력칸이 늘어도 함수는 하나면 된다.

![이름과 이메일을 입력하자 아래 문장도 함께 바뀐 회원가입 실습 화면]({{ site.baseurl }}/assets/images/lecture/frontend/web-event.png)

## Q4. 목록에 추가하고 지울 때는?

원본에 `push`하지 않고 새 배열을 만든다.

| 하고 싶은 일 | 코드 |
|---|---|
| 추가 | `setNames([...names, { id: nextId, name }])` |
| 삭제 | `setNames(names.filter(n => n.id !== id))` |
| 출력 | `names.map(n => <li key={n.id}>...</li>)` |

![유관순을 더블클릭해 지우고 라쿤을 추가하자 1, 3, 4번이 남은 목록]({{ site.baseurl }}/assets/images/lecture/frontend/web-iter.png)

2번을 지워도 새 항목은 4번이다. `key`는 순서가 아니라 **그 항목의 이름표**라서, 지웠다고 번호를 당기면 안 된다. DB의 PK와 같은 역할이다.

## Q5. 버튼 옆의 `//`는 무엇일까?

글을 쓰며 화면을 다시 열어 보니 이상한 것이 보였다.

![+1, +3 버튼 옆에 슬래시 두 개와 초기화 버튼 두 개가 나란히 보이는 화면]({{ site.baseurl }}/assets/images/lecture/frontend/web-state.png)

```jsx
// <button>초기화</button>                         ← 주석이 아니라 화면에 나온다
<button onClick={() => setCount(0)}> 초기화 </button>
```

JSX 안에서 `//`는 주석이 아니라 **글자**다. 그래서 아무 일도 하지 않는 초기화 버튼까지 화면에 나왔다. JSX 안의 주석은 `{/* ... */}`로 써야 한다. 오류가 나지 않으니 화면을 봐야만 알 수 있다.

## Q6. props와 state는 어떻게 다를까?

| | props | state |
|---|---|---|
| 누가 정하나 | 부모 | 자기 자신 |
| 바꿀 수 있나 | 읽기만 | setter로 |
| 비유 | 함수의 매개변수 | 컴포넌트가 기억하는 값 |

## 정리

- 화면을 바꾸려면 값이 아니라 **state**를 바꾼다.
- 객체와 배열은 고치지 않고 새로 만든다.
- 오류가 없다는 것과 화면이 맞다는 것은 다르다.

이제 화면이 스스로 바뀐다. 남은 것은 서버의 데이터를 가져오는 [useEffect]({{ site.baseurl }}{% post_url 2026-11-26-react-useeffect-fetch-race-condition %})다.
