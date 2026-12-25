---
layout: post
title: "React가 있는데 왜 Next.js를 쓸까? — CSR·SSR과 폴더 라우팅"
description: "서버가 보낸 HTML을 뽑아 CSR과 비교하고, 슬래시 하나가 빠져 난 검색 404와 타입을 적지 않아 멈춘 빌드를 고쳤다."
date: 2026-12-01 20:00:00 +0900
categories: frontend
learningOrder: 90
tags:
  - nextjs
  - react
  - ssr
  - routing
---

12월 1일 Next.js 수업의 필기에는 이런 문장이 있다. "이 기술이 어떤 기술인지보다는 **왜 이 기술을 선택했고 전후에 어떤 차이가 있는지**." 그 문장을 기준으로 정리했다.

## Q1. 처음 도착하는 화면이 어떻게 다를까?

![CSR은 빈 HTML이 온 뒤 데이터를 채우고 SSR은 완성된 HTML이 도착하는 비교]({{ site.baseurl }}/assets/images/lecture/frontend/fig-csr-ssr.png)

글을 쓰며 같은 프로젝트의 두 페이지에서 서버가 보낸 HTML만 뽑아 봤다.

![CSR 페이지의 HTML에는 불러오는 중만, 서버에서 만든 글 페이지에는 제목과 본문이 들어 있는 결과]({{ site.baseurl }}/assets/images/lecture/frontend/run-html.png)

검색엔진이나 링크 미리보기가 처음 받는 것도 이 HTML이다. 위쪽에는 읽을 내용이 없다.

처음에는 SSR을 "빌드가 오래 걸리지만 한 번 로딩되면 빠르다"고 적었다. 정리해 보니 두 가지가 섞여 있었다. **빌드할 때 미리 만드는 것**(SSG)과 **요청이 올 때 서버에서 만드는 것**(SSR)은 다르다. Next.js는 페이지마다 다르게 할 수 있다.

## Q2. 그럼 언제 무엇을 고를까?

| | React만 (CSR) | Next.js |
|---|---|---|
| 어울리는 곳 | 사내 서비스, 관리자 화면 | 검색으로 들어오는 서비스 |
| 첫 화면 | JS가 실행된 뒤 | HTML이 먼저 온다 |
| 치르는 비용 | 검색 노출이 불리하다 | 서버와 렌더링 방식을 더 알아야 한다 |

어느 쪽이 더 좋은 기술인지가 아니라 **누가 어떻게 들어오는 서비스인지**가 기준이다.

## Q3. 라우터 코드가 없는데 주소는 어떻게 생길까?

![괄호 폴더는 주소에서 빠지고 대괄호 폴더는 변수, 밑줄 폴더는 주소가 없는 규칙]({{ site.baseurl }}/assets/images/lecture/frontend/fig-folder.png)

React에서는 `<Route path="...">`를 하나씩 등록했다. Next.js는 폴더를 만들면 주소가 된다.

```tsx
export default async function PostDetailPage({ params }: Props) {
    const { id } = await params;          // 주소에서 온 값은 문자열
    const post = getPost(Number(id));
    if (!post) notFound();                // 없는 글이면 404
    ...
}
```

![1번 글의 제목, 작성자, 본문이 나온 화면]({{ site.baseurl }}/assets/images/lecture/frontend/web-post.png)

![100번 글을 요청하자 나온 404 NOT FOUND 화면]({{ site.baseurl }}/assets/images/lecture/frontend/web-notfound.png)

주소의 숫자는 사용자가 마음대로 바꿀 수 있다. `posts/100`이나 `posts/abc`로 들어와도 빈 화면이나 오류 대신 404를 보여 주는 처리가 필요했다.

## Q4. 검색했는데 왜 404일까?

검색 화면에서 `Next`를 입력하고 버튼을 눌렀다. 이것도 글을 쓰며 다시 실행하다 발견했다.

![검색 버튼을 누르자 주소에 routing이 두 번 들어가며 404가 나온 화면]({{ site.baseurl }}/assets/images/lecture/frontend/web-search-404.png)

주소를 보면 답이 있다. `/routing/routing/search`로 갔다.

| 코드 | 이동하는 곳 |
|---|---|
| `<Form action="routing/search">` | 지금 주소의 **마지막 조각을 바꾼다** |
| `<Form action="/routing/search">` | 처음부터 다시 시작한다 |

맨 앞의 `/` 하나가 빠져 있었다. 고치니 정상으로 나왔다.

![주소에 검색어가 남고 결과 한 건이 나온 검색 화면]({{ site.baseurl }}/assets/images/lecture/frontend/web-search.png)

검색어를 `useState`가 아니라 주소에 두었기 때문에, 이 주소를 그대로 보내면 받는 사람도 같은 결과를 본다. 그래서 주소로 직접 들어가는 확인만 했다면 이 오류는 보이지 않는다. **버튼을 눌러 봐야** 나온다.

## Q5. 개발할 때는 됐는데 왜 빌드가 멈출까?

![useState에 타입을 적지 않아 never 배열로 추론되어 빌드가 실패한 결과]({{ site.baseurl }}/assets/images/lecture/frontend/run-next-build.png)

`useState([])`라고만 쓰면 TypeScript는 "아무것도 넣을 수 없는 배열"로 추론한다. `useState<User[]>([])`로 알려 주자 통과했다. 개발 화면에서는 보이지 않다가 배포 직전에 드러나므로, 빌드는 마지막이 아니라 중간중간 해 보는 것이 좋다.

## 어디까지 했나

동적 라우트와 검색까지 직접 완성했다. 서버 컴포넌트, 렌더링 전략, Server Actions는 설명을 읽고 뼈대 코드를 본 단계이며 실습은 남아 있다.

## 정리

- 선택 기준은 기술의 이름이 아니라 **처음 도착하는 화면에 무엇이 필요한가**다.
- 주소에서 온 값은 언제나 틀릴 수 있다.
- `/` 하나, 타입 하나가 개발 중에는 조용하다. 눌러 보고 빌드해 봐야 드러난다.
