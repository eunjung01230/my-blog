---
layout: post
title: "404가 왔는데 왜 catch로 안 갈까? — fetch 오류 처리"
description: "fetch는 응답을 받기만 하면 성공으로 본다. 404, 500, 꺼진 서버를 차례로 불러 어디에서 잡히는지 확인하고 명화 도감 코드에 연결했다."
date: 2026-11-26 22:00:00 +0900
categories: frontend
learningOrder: 72
mermaid: true
tags:
  - javascript
  - react
  - fetch
  - error-handling
---

포켓몬 예제 다음에 미술 작품 API로 명화 도감을 만들었다. 이때 코드에 이런 줄이 들어갔다.

```jsx
if (!res.ok) {
    throw new Error(`API 오류: ${res.status}`);
}
```

이미 `try-catch`로 감쌌는데 왜 직접 오류를 던져야 할까?

## Q1. 404면 알아서 catch로 가지 않을까?

가지 않는다. 글을 쓰며 작은 서버를 만들어 네 경우를 불러 봤다.

| 상황 | `fetch`의 결과 | `res.ok` |
|---|---|---|
| 200 | 성공 | `true` |
| 404 | **성공** | `false` |
| 500 | **성공** | `false` |
| 서버가 꺼짐 | `catch` (`TypeError: fetch failed`) | 없음 |

`fetch`가 보는 것은 "답을 받았는가"이다. 편지를 보냈더니 "그런 사람 없음"이라는 답장이 왔다면 배달은 성공한 것이다. [MDN 문서](https://developer.mozilla.org/en-US/docs/Web/API/Fetch_API/Using_Fetch)도 상태 코드를 직접 확인하도록 안내한다.

## Q2. 확인하지 않으면 무슨 일이 생길까?

그다음 줄에서 엉뚱한 모습으로 나타난다.

**404인데 HTML이 온 경우**

```text
SyntaxError: Unexpected token '<', "<h1>Not Found</h1>" is not valid JSON
```

주소가 틀렸는데 JSON 문법 오류처럼 보인다. 이 메시지를 만나면 JSON보다 **응답의 상태와 주소**를 먼저 본다. `<`는 HTML의 첫 글자다.

**500인데 JSON이 온 경우**

`{"message":"fail"}`은 올바른 JSON이라 오류 없이 지나간다. 하지만 `json.data`는 `undefined`다. 이 값을 `setArtworks`에 넣으면 화면의 `artworks.map`에서 터진다. 문제가 생긴 곳과 오류가 난 곳이 멀어진다.

## Q3. 그래서 순서를 어떻게 잡았을까?

```mermaid
flowchart TD
    A[fetch] -->|연결 실패| E[catch]
    A -->|응답 받음| B{res.ok?}
    B -->|아니오| C[직접 throw] --> E
    B -->|예| D[res.json] -->|JSON이 아님| E
    D --> F[화면에 목록]
    E --> G[화면에 오류 문구]
```

```jsx
const [artworks, setArtworks] = useState([]);
const [error, setError] = useState('');

useEffect(() => {
    async function loadArtworks() {
        try {
            const res = await fetch('/art-api/api/v1/artworks');
            if (!res.ok) {
                throw new Error(`API 오류: ${res.status}`);
            }
            const json = await res.json();
            setArtworks(json.data);
        } catch (err) {
            console.error(err);
            setError(err.message);
        }
    }
    loadArtworks();
}, []);
```

직접 던지면 세 가지 실패가 모두 `catch` 한곳에 모인다. 여기서 `error` state를 바꾸고, 화면은 값이 있을 때만 문구를 보여 준다.

```jsx
{error && <p>오류: {error}</p>}
```

`console.error`만 있었다면 사용자는 빈 화면만 본다. 작품이 0개인 것인지 불러오지 못한 것인지 알 수 없다.

## Q4. 이 코드에서 아직 부족한 것은?

- **불러오는 중**이라는 표시가 없다. 처음 잠깐은 "작품 수: 0개"로 보인다.
- 오류 문구가 `API 오류: 500`이다. 개발할 때는 편하지만 사용자에게는 "잠시 뒤 다시 시도해 달라"가 낫다.
- 다시 시도하는 버튼이 없다.

## 정리

| 실패 | 어디서 알 수 있나 |
|---|---|
| 연결이 안 됨 | `fetch`가 스스로 던진다 |
| 404, 500 | `res.ok`를 직접 확인한다 |
| JSON이 아님 | `res.json()`이 던진다 |

늦게 온 응답이 화면을 덮는 문제는 [useEffect와 API 요청 글]({{ site.baseurl }}{% post_url 2026-11-26-react-useeffect-fetch-race-condition %})에서 다뤘다.
