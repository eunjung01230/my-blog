---
layout: post
title: "화면에 보이는데 왜 서버로 안 갈까? — HTML 폼과 name, method"
description: "서버는 화면의 글자가 아니라 name으로 값을 받는다. get과 post의 차이, 라디오 버튼 묶음, label 연결까지 폼을 중심으로 정리했다."
date: 2026-09-02 20:30:00 +0900
categories: frontend
learningOrder: 12
tags:
  - html
  - form
  - input
  - get-post
---

9월 1일과 2일에 HTML을 배웠다. 첫 필기는 "열었으면 닫아!!!!! 닫지 않으면 닫을 때까지 적용됨"이다. 이 글은 그중에서 화면과 서버가 처음 만나는 **폼**을 중심으로 정리했다.

## Q1. HTML은 무엇을 맡을까?

![HTML은 구조, CSS는 모양, JavaScript는 동작을 맡는다]({{ site.baseurl }}/assets/images/lecture/html-css/fig-roles.png)

글자를 크게 만들려고 `<h1>`을 쓰는 것이 아니다. **이것이 제목**이라고 알려 주는 것이다. 크기는 CSS가 바꾼다.

| 쓰고 싶은 것 | 태그 | 메모 |
|------|------|------|
| 제목 | `<h1>`~`<h6>` | 6까지만 있다 |
| 문단 | `<p>` | 안에서 엔터를 여러 번 쳐도 한 칸으로 보인다 |
| 줄바꿈 | `<br>` | 엔터 역할 |
| 목록 | `<ul>`, `<ol>` | 바로 안에는 `<li>`만 |

## Q2. 입력한 값은 어떻게 서버로 갈까?

![input의 name과 value가 form의 action 주소로 method 방식에 따라 전달된다]({{ site.baseurl }}/assets/images/lecture/html-css/fig-form.png)

```html
<form action="#" method="get">
    <input type="number" name="amount" min="0" max="10" step="3">
    <input type="range"  name="point"  min="0" max="100" value="10">
    <input type="submit" value="전송">
</form>
```

여기서 중요한 것은 화면의 글자가 아니라 **`name`**이다. "수량"이라는 글자는 사람을 위한 것이고, 서버는 `amount`로 받는다. 실제로 검색과 이메일 입력칸에는 `name`이 없었는데, 이런 칸은 값을 적어도 전송되지 않는다.

## Q3. 주소창에 내가 고른 값이 왜 보일까?

![get과 method 생략은 주소에 값이 붙고 post는 붙지 않는다]({{ site.baseurl }}/assets/images/lecture/html-css/run-get.png)

`method`를 안 쓰면 **기본값이 `get`**이다. 필기에도 "기본값이 get이라 설정 안 하면 노출됨"이라고 적었다.

| | `get` | `post` |
|------|------|------|
| 값의 위치 | 주소 뒤 | 요청 본문 |
| 어울리는 일 | 검색, 조회 | 로그인, 등록 |

`post`라고 안전하게 잠기는 것은 아니다. 주소에 안 보일 뿐이라, 비밀번호를 지키는 것은 HTTPS의 몫이다.

## Q4. 라디오 버튼이 왜 두 개 다 선택될까?

![성별은 하나만, 취미는 야구와 농구가 함께 선택된 폼 화면]({{ site.baseurl }}/assets/images/lecture/html-css/web-radio.png)

라디오 버튼은 `name`이 같아야 한 묶음이 된다. 글을 쓰며 `name`을 빼고 두 개를 눌러 보니 둘 다 선택됐다. 브라우저는 옆에 있다고 한 묶음으로 봐 주지 않는다.

체크박스는 반대로 여러 개를 고른다. 위 결과에서 `hobby=야구&hobby=농구`처럼 같은 이름으로 두 번 전달된 것이 그 모습이다.

## Q5. 글자를 눌러도 입력칸이 선택되게 하려면?

```html
<label for="userId">아이디 : </label>
<input type="text" id="userId" name="userId">
```

`label`의 `for`와 `input`의 `id`가 같으면 글자를 눌러도 입력칸으로 들어간다. 실습 코드의 비밀번호 칸은 `for`가 없어서 글자를 눌러도 아무 일이 없었다. 화면 읽기 프로그램도 이 연결로 칸의 이름을 읽어 준다.

| 속성 | 누구를 위한 것 |
|------|------|
| `id` | 화면 안에서 찾을 때 (`label`, CSS, JavaScript) |
| `name` | 서버가 값을 받을 때 |
| `value` | 실제로 전달되는 값 |

## 정리

| 증상 | 먼저 볼 곳 |
|------|------|
| 값이 서버로 안 간다 | `name`이 있는지 |
| 주소에 값이 보인다 | `method`를 썼는지 |
| 라디오가 여러 개 선택된다 | `name`이 같은지 |
| 글자를 눌러도 반응이 없다 | `for`와 `id`가 같은지 |

구조를 만들었으니 다음은 모양이다. → [분명히 색을 바꿨는데 왜 그대로일까?]({{ site.baseurl }}{% post_url 2026-09-03-css-priority-flex-grid %})
