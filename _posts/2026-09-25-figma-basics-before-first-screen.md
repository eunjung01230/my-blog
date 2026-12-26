---
layout: post
title: "Figma 기초 — 처음 화면을 만들기 전에 알아야 할 것들"
description: "Frame, Auto Layout, Component를 div, Flexbox, React 컴포넌트에 빗대어 막혔던 순서대로 정리했다."
date: 2026-09-25 09:56:00 +0900
categories: design
learningOrder: 20
mermaid: true
tags:
  - figma
  - frame
  - auto-layout
  - component
  - prototype
---

[지난 글]({{ site.baseurl }}{% post_url 2026-09-25-why-developers-learn-figma %})에서는 개발자가 왜 Figma를 배우려고 하는지 정리했다. 처음에는 화면을 조금 더 예쁘게 만들기 위한 도구라고 생각했지만, 직접 프로젝트를 만들다 보니 **코드를 작성하기 전에 화면의 구조와 흐름을 정리하는 도구**에 더 가까웠다.

그런데 처음 Figma를 열었을 때는 생각보다 바로 뭔가를 만들기 어려웠다. 왼쪽에는 레이어가 있고, 오른쪽에는 수많은 설정이 보이고, Frame, Section, Component, Auto Layout처럼 처음 보는 용어도 계속 나온다. "그래서 뭘 먼저 해야 하지?"라는 생각부터 들었다.

하나씩 사용해보니 처음부터 모든 기능을 알 필요는 없었다. 웹이나 앱 화면을 만들기 위해 우선 이해해야 했던 것만 막혔던 순서대로 정리했다.

## Q1. 이 많은 메뉴 중에 어디를 봐야 할까?

인터페이스가 복잡해 보였지만 결국 자주 보는 곳은 크게 세 군데였다.

| 위치 | 보는 것 |
|---|---|
| 왼쪽 | 무엇이 있는가 (Layer 구조) |
| 가운데 | 실제 화면 (Canvas) |
| 오른쪽 | 선택한 요소의 크기, 위치, 색상, 테두리, 간격, 정렬, Auto Layout |

가운데의 넓은 공간이 **Canvas**다. 처음에는 Canvas 자체를 하나의 화면이라고 생각하기 쉬운데, 실제로는 로그인·홈·상세·설정 화면을 전부 펼쳐놓는 작업 공간에 가깝다. 오른쪽에 있는 모든 옵션도 처음부터 이해하려고 할 필요는 없었다. 필요할 때 하나씩 사용하면 됐다.

## Q2. 그럼 화면 하나는 무엇으로 만들까?

가장 먼저 확실하게 이해해야 했던 것은 **Frame**이었다. Frame은 여러 요소를 담을 수 있는 컨테이너다. [Figma 공식 문서](https://help.figma.com/hc/en-us/articles/360041539473-Frames-in-Figma-Design)에서도 디자인을 구성하는 기본적인 컨테이너로 설명하고 있고, Frame 안에 다른 Frame을 중첩할 수도 있다. 개발하면서 보던 HTML 구조와 비교하면 이해하기 쉬웠다.

```html
<div class="page">
  <header></header>
  <main></main>
  <nav></nav>
</div>
```

그래서 나는 Frame을 처음 이해할 때 "화면이면서 동시에 다른 요소를 담는 컨테이너"라고 생각했다. 홈 화면 전체가 하나의 Frame이고, 그 안의 카드도 다시 Frame이 될 수 있다.

```mermaid
flowchart TD
    H[Home Frame] --> A[Header]
    H --> U[User Info]
    H --> B[Benefit Card Frame]
    H --> N[Navigation Frame]
    B --> B1[Brand]
    B --> B2[Stamp]
    B --> B3[Button]
```

처음에는 "Frame을 왜 이렇게 많이 만들지?"라는 생각이 들 수도 있다. 하지만 나중에 Auto Layout이나 반응형 화면을 만들기 시작하면 이런 구조가 중요해진다. 개발에서도 모든 요소를 하나의 `div` 안에 무작정 넣기보다 의미 있는 단위로 묶는 것과 비슷했다.

## Q3. 사각형을 그려도, Group으로 묶어도 비슷하지 않을까?

처음에는 이것도 조금 헷갈렸다. 사각형을 하나 그리고 크기를 휴대폰 화면처럼 만들면 "이것도 Frame 아닌가?" 싶었다. 겉으로 보면 비슷하지만 역할은 다르다. Rectangle은 배경, 이미지 영역, 장식에 쓰는 하나의 도형이고, Frame은 내부에 다른 요소를 넣고 관리하면서 Auto Layout, Layout Guide, Prototype 같은 기능과도 연결된다.

Group도 여러 요소를 묶을 수 있어서 Frame과 비슷해 보였다. 실제로 사용해보니 Group은 말 그대로 여러 요소를 잠깐 하나처럼 묶는 것에 가깝고, Frame은 내부 요소를 가지는 **구조적인 컨테이너**에 가까웠다. Auto Layout도 Frame을 기반으로 동작한다.

그래서 여러 개를 선택해 Group으로 묶고 끝내기보다 "이 요소들이 하나의 UI 단위인가?"를 생각하게 됐다. 아이콘과 사용자 이름이 하나의 프로필 영역이라면 `Profile Frame` 안에 둘을 넣는 식이다.

## Q4. 화면과 요소가 늘어나면 어떻게 찾을까?

내가 만든 요소는 왼쪽 **Layers** 영역에 목록처럼 나타난다. 처음에는 `Rectangle 31`, `Frame 22`, `Text 17`처럼 자동 생성된 이름을 그대로 둔 적도 있었다. 몇 개 없을 때는 크게 문제가 되지 않는다. 하지만 화면이 늘어나면 "Frame 142가 뭐였지?", "Rectangle 83은 어디에 있는 거지?" 하는 상황이 된다.

그래서 가능하면 `Frame 18`보다 `Login Form`처럼 역할이 보이는 이름을 사용하는 게 좋았다. 개발에서 `const a`보다 `const cafeList`가 나중에 보기 좋은 것과 같다.

Frame 자체가 많아지면 Canvas도 금방 복잡해진다. 이럴 때 관련 있는 화면을 큰 영역으로 묶는 것이 **Section**이다. [Figma](https://help.figma.com/hc/en-us/articles/9771500257687-Organize-your-canvas-with-sections)에서도 사용자 흐름이나 관련 화면을 하나의 Section으로 묶는 방식을 안내하고 있다.

처음에는 Section과 Frame도 둘 다 영역을 만들 수 있어서 비슷해 보였다. 나는 Section은 화면들을 정리하는 묶음, Frame은 실제 화면이나 UI 구조를 만드는 것으로 구분했다.

| 이름 | 역할 |
|---|---|
| Rectangle | 배경, 이미지 영역, 장식에 쓰는 하나의 도형 |
| Group | 여러 요소를 잠깐 하나처럼 묶는 것 |
| Frame | 내부 요소를 가지는 구조적인 컨테이너 |
| Section | 관련 있는 화면들을 정리하는 묶음 |

```text
AUTH Section
├─ Login Frame
├─ Signup Frame
└─ Password Reset Frame
```

프로젝트 화면이 적을 때는 Section의 필요성을 잘 느끼지 못한다. 화면이 10개, 20개로 늘어나기 시작하면 상당히 편해진다.

## Q5. Auto Layout은 왜 필요할까?

Figma 기초에서 하나만 제대로 익히라고 한다면 나는 **Auto Layout**을 먼저 꼽을 것 같다. 그런데 처음에는 이 기능이 왜 필요한지 잘 몰랐다. 버튼은 Rectangle을 만들고, Text를 올리고, 가운데를 맞추면 되기 때문이다.

문제는 글자가 바뀌었을 때다. `로그인`이 `Google 계정으로 로그인`으로 길어지면 기존 사각형 크기가 맞지 않을 수 있다. 그러면 다시 Rectangle을 늘리고, Text 위치를 조절하고, 가운데 정렬을 해야 한다. Auto Layout은 콘텐츠가 바뀔 때 요소의 배치, 간격, 크기가 자동으로 대응하도록 만드는 기능이고, 현재는 세로·가로·그리드 흐름을 지원한다.

나는 이 기능을 CSS의 Flexbox와 연결해서 이해했다.

```css
display: flex;
flex-direction: column; /* Direction / Flow */
gap: 16px;              /* Gap */
padding: 20px;          /* Padding */
```

카드가 카페 이름, 거리, 보유 혜택, 길찾기 버튼으로 이루어져 있다면 세로 방향으로 배치하고 간격을 `12px`로 설정하면 된다. 일일이 위치를 조정할 필요가 없다. 요소들을 선택하고 `Shift + A`를 누르면 적용되고, [Figma 공식 도움말](https://help.figma.com/hc/en-us/articles/360040451373-Guide-to-auto-layout)에서도 같은 단축키를 안내하고 있다. 모든 단축키를 외울 필요는 없지만 이것만큼은 사용 빈도가 높았다.

## Q6. Fixed, Hug, Fill은 또 무엇일까?

Auto Layout을 사용하면 처음 보는 단어가 또 등장한다. 이름만 보고는 무슨 뜻인지 잘 이해되지 않았는데, 간단히 생각하면 크기를 정하는 세 가지 방식이다.

| 설정 | 뜻 | 떠올린 예 |
|---|---|---|
| Fixed | 크기를 고정한다 | Width = 320px |
| Hug contents | 내용물에 맞춰 크기가 변한다 | `확인`보다 `Google 계정으로 계속하기` 버튼이 더 길어진다 |
| Fill container | 부모 공간에서 쓸 수 있는 영역을 채운다 | `width: 100%`와 비슷한 상황 |

그리고 처음에는 Auto Layout 하나만 적용하면 화면 전체가 자동으로 정리되는 줄 알았다. 실제로는 그렇지 않았다. Auto Layout 안에 또 Auto Layout이 들어가는 경우가 많다. 카페 카드 하나만 해도 이렇게 나뉜다.

```text
Cafe Card            (세로)
├─ Top               (가로)
│  ├─ Logo
│  └─ Cafe Info
├─ Benefit Info
└─ Buttons           (가로)
   ├─ Detail
   └─ Navigation
```

개발에서 컨테이너 안에 또 컨테이너를 만드는 것과 비슷했다.

## Q7. 눈으로 맞췄는데 왜 정렬이 조금씩 다를까?

화면을 만들다 보면 제목은 왼쪽에서 24px, 카드는 20px, 버튼은 28px처럼 미세하게 정렬이 달라진다. 이럴 때 화면 전체의 기준을 잡는 데 사용할 수 있는 것이 **Layout Guide**다. Column, Row, Grid 같은 기준선을 표시해서 좌우 여백과 콘텐츠 영역, 컬럼 간격을 맞출 수 있다.

예전 Figma 자료에서는 `Layout Grid`라는 표현을 많이 볼 수 있는데, Figma가 2025년 5월에 명칭을 `Layout Guide`로 변경했다. Auto Layout의 Grid와는 별개의 기능이다. 처음부터 복잡한 Grid System을 공부하지 않더라도, 화면 요소가 아무 위치에나 놓이는 것은 아니라는 개념을 이해하는 데 도움이 됐다.

## Q8. 같은 버튼이 화면 10개에 있다면?

각 버튼을 따로 만들어두면 나중에 모서리를 8px에서 12px로 변경하려고 할 때 10개를 모두 수정해야 할 수도 있다. 이럴 때 사용하는 것이 **Component**다. 원본인 Main Component를 만들고, 그 복사본인 Instance를 여러 곳에서 사용한다. 같은 디자인을 재사용하면서 글자는 각각 다르게 보여줄 수도 있다. 이 구조를 보면서 React Component와 상당히 비슷하다고 느꼈다.

```jsx
<Button>로그인</Button>
<Button>저장하기</Button>
<Button>다음</Button>
```

그렇다고 화면에 있는 모든 것을 Component로 만들 필요는 없었다. 반복되는가, 여러 화면에서 사용하는가, 나중에 한 번에 수정할 가능성이 있는가 정도를 기준으로 판단하면 충분했다. Button, Input, Card, Navigation은 만들 가치가 높지만, 한 번만 나오는 장식 요소까지 전부 만들면 오히려 관리가 복잡해질 수 있다.

## Q9. 보기에는 괜찮은데, 눌러 보면 어떨까?

화면을 만들고 나면 **Prototype**으로 화면끼리 연결할 수 있다. 로그인 버튼을 누르면 Home으로, 카드를 누르면 Detail로 이동하게 하는 식이다. 백엔드 기능이 구현된 것은 아니지만 직접 눌러보면서 흐름을 확인할 수 있다.

이 기능이 좋았던 이유는 화면을 보기만 하는 것과 실제로 눌러보는 것이 꽤 다르기 때문이다. 정적인 디자인에서는 괜찮아 보였는데 눌러보면 뒤로 갈 방법이 없거나, 같은 화면을 계속 왕복하거나, 한 작업을 하는데 화면을 너무 많이 이동하는 문제를 발견할 수 있다. 이 부분은 [실제 시연 후 발견한 UI 문제]({{ site.baseurl }}{% post_url 2026-09-25-ui-problems-found-in-demo %})에서 다시 정리한다.

## Q10. 이걸 전부 완벽하게 익히고 시작해야 할까?

처음 배우면서 가장 쉽게 빠질 수 있는 함정이 "처음부터 제대로 디자인해야 한다"는 생각이었다. 버튼 크기, 글꼴, 색상, 그리드, Component, Prototype까지 전부 완벽해야 할 것처럼 느껴진다. 하지만 처음에는 화면에 무엇이 필요한지부터 정리하는 것이 더 중요했다. 로고, 서비스 설명, 시작하기 버튼만 놓은 화면이어도 된다. 이 단계에서는 색상이 예쁜지보다 그 세 가지가 필요한지를 판단하는 것이 먼저다.

기능을 하나씩 전부 공부하는 방식보다 직접 작은 화면을 만들어보는 방식이 이해하기 쉬웠다. 지금 다시 처음부터 연습한다면 거창한 앱을 만들려고 하지 않을 것 같다. 로그인 화면 하나면 충분하다.

```mermaid
flowchart LR
    A["Login Frame 만들기<br/>Logo, Title, 입력창"] --> B[레이어 이름 정리]
    B --> C["Auto Layout<br/>Gap, Padding, Fixed·Hug·Fill"]
    C --> D[Button Component 생성]
    D --> E["Signup 화면 추가<br/>Section으로 정리"]
    E --> F[Prototype으로 연결]
```

이 정도만 해도 Figma의 기본적인 작업 흐름을 한 번 경험할 수 있다.

## 정리

디자인 도구라서 완전히 새로운 것을 배우는 느낌일 거라고 생각했다. 그런데 실제로 사용해보니 개발하면서 이미 접했던 개념과 비슷한 부분이 많았다. 물론 완전히 같은 기능은 아니지만, 이런 식으로 연결해서 생각하니 훨씬 이해하기 쉬웠다.

| Figma | 개발에서 떠올린 개념 |
|---|---|
| Frame | Container / div |
| Parent / Child | DOM 구조 |
| Layer | 요소 구조 |
| Auto Layout | Flexbox / Layout |
| Gap, Padding | CSS gap, padding |
| Fill | `width: 100%`와 비슷한 개념 |
| Component, Instance | React Component와 재사용 |
| Prototype | 화면 이동 흐름 |

처음에는 Figma 기능을 얼마나 많이 아느냐가 중요하다고 생각했다. 지금은 단축키를 많이 외우는 것보다 왜 Frame으로 묶고, 왜 Auto Layout을 쓰고, 왜 Component로 만드는지를 이해하는 것이 더 중요하다고 본다. 결국 모두 **화면이 커지고 수정이 반복되더라도 관리하기 쉽게 만드는 것**이 목적이었다. 한 파일에 코드를 모두 넣어도 돌아가지만 프로젝트가 커지면 구조가 필요한 것과 같다.

나 역시 아직 디자인을 전문적으로 하는 것이 목표는 아니다. 내가 만들 서비스를 직접 설계하고, 그 디자인을 실제 개발까지 연결할 수 있을 정도가 우선 목표다.

Figma를 사용하면서 학생이 활용할 수 있는 교육용 플랜도 있다는 것을 알게 됐다. [다음 글]({{ site.baseurl }}{% post_url 2026-09-25-figma-make-do-i-still-need-to-design %})에서는 교육용 플랜을 인증한 뒤 관심이 갔던 **Figma Make**를 정리해보려고 한다.
