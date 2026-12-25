---
layout: post
title: "분명히 색을 바꿨는데 왜 그대로일까? — CSS 우선순위와 flex, grid"
description: "id와 class, 인라인, !important가 겹칠 때 무엇이 이기는지 실습으로 확인하고, 카드 배치로 flex와 grid의 쓰임을 비교했다."
date: 2026-09-03 20:30:00 +0900
categories: frontend
learningOrder: 14
tags:
  - css
  - specificity
  - flexbox
  - grid
  - tailwind
---

CSS 필기에는 별표를 여러 개 붙여 "**우선순위가 굉장히 중요**, 타겟이 안 될 수도 있고 꼬여서 터질 수도 있음"이라고 적었다. 색 하나를 바꾸는데 여러 규칙이 서로 다투는 상황을 실습했기 때문이다.

## Q1. 규칙이 여러 개면 누가 이길까?

![important, 인라인, id, class, 태그, 전체 선택자 순서로 우선한다]({{ site.baseurl }}/assets/images/lecture/html-css/fig-priority.png)

```html
<div id="test1" class="test1">우선순위테스트</div>
<div id="test2" class="test2" style="background: green;">우선순위테스트</div>
```

```css
div    { background: blue; color: aqua; }
#test1 { background: rebeccapurple; }
.test1 { background: olive; }
.test2 { background: darkorange !important; }
```

![첫 줄은 보라색, 둘째 줄은 주황색 배경으로 나온 화면]({{ site.baseurl }}/assets/images/lecture/html-css/web-priority.png)

첫 줄은 `.test1`이 더 아래에 있지만 `#test1`이 이겼다. CSS는 위에서 아래로 읽지만, **순서는 단계가 같을 때만** 따진다.

둘째 줄은 인라인 `green`을 `!important`가 이겼다. 급할 때는 편하지만, 이것을 또 이기려면 `!important`가 하나 더 필요해진다. 그래서 마지막 수단으로 남겨 두는 편이 낫다.

## Q2. 안쪽 요소는 어떻게 고를까?

| 표기 | 뜻 |
|------|------|
| `#test1>h4` | 바로 아래 자식만 |
| `#test1 ul` | 안쪽 어디에 있든 전부 |
| `h4+div` | 바로 다음 형제 |

`#test1>ul>li`를 썼는데 아무 변화가 없었다. `ul`이 `div`에 한 번 더 감싸여 있어 **바로 아래 자식이 아니었던 것**이다. 한 칸 띄우니 적용됐다.

## Q3. 카드를 옆으로 세우려면?

`div`는 한 줄을 통째로 차지해서 아래로 쌓인다. 카드가 아니라 **카드를 감싼 상자**에 `display: flex`를 준다.

```css
.card-list {
    display: flex;
    justify-content: space-between;
    align-items: flex-end;
    gap: 20px;
    flex-wrap: wrap;
}
```

![높이가 다른 카드 세 장이 아래쪽 끝을 맞추어 가로로 놓인 화면]({{ site.baseurl }}/assets/images/lecture/html-css/web-flex.png)

![주축은 줄이 뻗는 방향, 교차축은 그와 직각인 방향이다]({{ site.baseurl }}/assets/images/lecture/html-css/fig-axis.png)

설명이 한 줄 더 있는 첫 카드만 키가 크다. `align-items`의 기본값은 모두 같은 높이로 늘리는 것인데, `flex-end`로 바꿔서 아래쪽 끝만 맞췄다.

화면을 좁히면 `flex-wrap: wrap` 덕분에 줄이 바뀐다.

![화면을 좁히자 카드가 두 줄로 나뉜 모습]({{ site.baseurl }}/assets/images/lecture/html-css/web-flex-wrap.png)

## Q4. grid는 언제 쓸까?

```css
.grid-list {
    display: grid;
    grid-template-columns: repeat(3, 1fr);
    gap: 10px;
}
```

![카드 여섯 장이 세 칸씩 두 줄로 나란히 놓인 화면]({{ site.baseurl }}/assets/images/lecture/html-css/web-grid.png)

| | flex | grid |
|------|------|------|
| 생각하는 법 | 한 줄로 세우고 정렬 | 칸을 그려 두고 넣기 |
| 방향 | 한 방향 | 행과 열 |
| 어울리는 곳 | 메뉴, 버튼 줄 | 상품 목록 |

열만 3개로 정하면 행은 저절로 정해진다. 6개를 넣으니 2행이 됐다.

## Q5. 마우스를 올리면 움직이게 하려면?

![가운데 카드만 살짝 위로 떠오르고 양옆 카드는 제자리에 있는 화면]({{ site.baseurl }}/assets/images/lecture/html-css/web-hover.png)

```css
.card       { transition: all 0.3s; }
.card:hover { transform: translate(0, -8px) scale(1.05); }
```

카드가 커졌는데 양옆 카드는 밀리지 않았다. `transform`은 자리는 그대로 두고 **그림만** 움직인다. `transition`을 원래 규칙에 쓴 것도 이유가 있다. 마우스를 뗄 때도 부드럽게 돌아오기 때문이다.

![.card:hover는 카드를, 띄어 쓴 .card :hover는 카드 안쪽 요소를 가리킨다]({{ site.baseurl }}/assets/images/lecture/html-css/fig-hover.png)

## Q6. Tailwind를 쓰면 CSS를 몰라도 될까?

같은 카드를 Tailwind로도 써 봤다.

| 직접 쓴 CSS | Tailwind |
|------|------|
| `display: flex` | `flex` |
| `justify-content: center` | `justify-center` |
| `gap: 20px` | `gap-5` |
| `padding: 16px` | `p-4` |
| `transform: translate(0, -8px)` | `hover:-translate-y-2` |

파일을 오가지 않아 빠르지만, 이름만 짧아졌을 뿐 **하는 일은 같다.** `justify-center`가 어느 방향인지는 결국 주축을 알아야 이해할 수 있었다.

## 정리

| 증상 | 먼저 볼 곳 |
|------|------|
| 색이 안 바뀐다 | 더 강한 선택자가 있는지 |
| 안쪽 요소에 안 먹는다 | `>`와 띄어쓰기 |
| 정렬이 안 된다 | 카드가 아니라 감싼 상자에 줬는지 |
| 엉뚱한 것이 움직인다 | `:hover` 앞의 공백 |

모양까지 갖췄으니 이제 움직일 차례다. → [JavaScript에서 복사했는데 왜 원본이 바뀔까?]({{ site.baseurl }}{% post_url 2026-11-18-javascript-copy-hoisting-array-methods %})
