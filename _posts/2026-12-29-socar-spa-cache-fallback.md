---
layout: post
title: "쏘카 - 새로 배포했는데 왜 JS 파일을 달라는 요청에 HTML이 올까?"
description: "배포 전에 열어 둔 화면이 사라진 JS 조각을 요청한다. 그 실패가 HTML 200으로 바뀌는 과정을 따라가며 캐시, 폴백, 무효화, 새로고침이 각각 무엇을 맡는지 나눈다."
date: 2026-12-29 09:00:00 +0900
sourceDate: [2026-06-24]
categories: case-studies
kind: 설계 및 의사결정
learningOrder: 180
mermaid: true
tags: [socar, cache, webview, spa, cloudfront]
---

처음 화면은 잘 열렸다. 그런데 다른 메뉴를 누르는 순간 에러 화면이 나온다. 콘솔에는 JavaScript를 기대했는데 `text/html`을 받았다는 메시지가 남는다.

쏘카의 [S3 + CloudFront 기반 SPA 배포에서 캐시와 fallback 전략 설계하기](https://tech.socar.kr/fe/2026/06/24/spa-cache-fallback-strategy-with-s3-cloudfront)는 새 프론트를 배포한 뒤 **이미 열려 있던 웹뷰**에서 생긴 이 문제를 다룬다. S3는 빌드한 파일을 두는 저장소이고, CloudFront는 그 파일을 사용자 가까이에서 대신 전해 주는 CDN이다.

## 열어 둔 화면은 무엇을 기억하고 있을까?

SPA는 화면을 옮길 때마다 문서를 새로 받지 않는다. 그리고 화면별 코드를 필요할 때 불러오게 만들면 Vite는 코드를 조각(chunk)으로 나누고 파일명에 내용에 따라 달라지는 hash를 붙인다. 아래 파일명은 이해를 돕기 위한 예시다.

| | 배포 전에 열어 둔 화면 | 배포 뒤의 서버 |
|---|---|---|
| 리포트 화면의 조각 | `ReportPage.old.js`를 안다 | `ReportPage.new.js`만 있다 |

쏘카의 구조에서는 배포마다 S3에 새 폴더를 만들고, CloudFront가 바라보는 경로(`OriginPath`)를 새 폴더로 바꾼다. 사용자가 보는 URL은 그대로라서, 열린 화면이 옛 조각을 요청하면 CloudFront는 **새 폴더에서** 그 파일을 찾는다. 당연히 없다.

## 없는 파일인데 왜 200이 왔을까?

SPA의 `/reports` 같은 주소는 실제 파일이 아니다. 이 주소로 바로 들어와도 화면이 열리도록, 기존에는 CloudFront의 [커스텀 에러 응답](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/GeneratingCustomErrorResponses.html)으로 403을 `index.html`과 200으로 바꿔 주고 있었다.

```mermaid
flowchart TD
    A["열려 있던 화면"] --> B["옛 JS 조각 요청"]
    B --> C["새 배포 폴더에는 없음"]
    C --> D["403 또는 404"]
    D --> E["커스텀 에러 응답이 index.html 200으로 바꿈"]
    E --> F["JS 자리에 HTML이 도착"]
```

403이 나오는 이유는 원문 밖에서 확인했다. S3는 [없는 객체를 요청받았을 때](https://docs.aws.amazon.com/AmazonS3/latest/API/API_GetObject.html) 목록 조회 권한(`s3:ListBucket`)이 있으면 404를, 없으면 403을 돌려준다. 또 커스텀 에러 응답은 [배포(distribution) 전체의 설정](https://docs.aws.amazon.com/cloudfront/latest/APIReference/API_DistributionConfig.html)이다. 화면 주소를 위해 넣은 규칙이 JS 파일 요청에도 닿는 것이다.

원문이 짚은 것처럼 이 설정이 실패를 만든 것은 아니다. 최초 원인은 옛 조각이 없다는 것이고, 설정은 **실패의 모양을 바꿨다**. "파일 없음"이 "파일 형식이 이상함"으로 보이면 캐시나 빌드 설정부터 의심하게 된다.

## 화면 주소만 골라 돌려주려면?

원문은 커스텀 에러 응답을 없애고, 요청이 들어오는 단계에서 CloudFront Function으로 주소를 바꿨다. 아래는 원문의 함수다.

```js
function handler(event) {
  var request = event.request;
  var uri = request.uri;
  var lastSegment = uri.split('/').pop();
  var hasExtension = lastSegment.indexOf('.') !== -1;
  if (uri === '/' || !hasExtension) {
    request.uri = '/index.html';
  }
  return request;
}
```

차이는 **언제 판단하느냐**다.

| | 커스텀 에러 응답 | 요청 단계의 주소 바꾸기 |
|---|---|---|
| 판단 시점 | 실패한 뒤 | 파일을 찾기 전 |
| `/reports` | `index.html` 200 | `index.html` 200 |
| 없는 JS 파일 | `index.html` 200 | 403 또는 404 |

여기에 `/assets/*`를 위한 동작(behavior)을 따로 두고 함수를 연결하지 않았다. 함수를 나중에 고쳐도 정적 파일 경로는 영향을 덜 받는다.

한 가지 따져 볼 점이 있다(**추론**). 이 함수는 점(`.`)이 있으면 파일로 본다. `/users/kim.lee`처럼 화면 주소의 마지막 부분에 점이 들어가는 서비스라면 그대로 통과해 에러가 된다. 규칙이 성립하려면 화면 주소를 그렇게 만들지 않는다는 약속이 필요하다.

## 캐시는 어떻게 나눴을까?

`index.html`은 "지금 배포는 어떤 조각을 쓴다"는 목록이고, hash가 붙은 파일은 내용이 바뀌면 이름도 바뀐다. 수명이 다르므로 S3에 올릴 때 헤더를 다르게 붙였다.

| 파일 | `Cache-Control` | 뜻 |
|---|---|---|
| `index.html` | `no-cache, max-age=0, must-revalidate` | 저장해도 되지만 쓰기 전에 확인한다 |
| `assets/*` | `public, max-age=31536000, immutable` | 1년 동안 확인 없이 쓴다 |

`no-cache`는 저장하지 말라는 뜻이 아니다. [MDN](https://developer.mozilla.org/en-US/docs/Web/HTTP/Reference/Headers/Cache-Control)에 따르면 저장을 막는 것은 `no-store`다. [Vite 문서](https://vite.dev/guide/build)도 배포 뒤 옛 조각을 계속 참조하지 않도록 HTML에 `no-cache`를 설정하라고 안내한다.

원문에서는 여러 서비스가 함께 쓰는 배포 action이 모든 파일을 한 번에 올리고 있었다. 쏘카는 공통 action을 고치지 않고, 해당 서비스에서만 기본 업로드를 끈 뒤 직접 나눠 올렸다. 다른 서비스에 영향을 주지 않는 대신, 업로드 단계를 이 서비스가 따로 관리하게 된다.

## 전부 무효화하면 더 안전하지 않을까?

CloudFront 무효화(invalidation)는 CDN에 남은 사본을 지우는 작업이다. 원문은 `/*` 대신 `/index.html`과 `/`만 지우도록 바꿨다.

| | `/*` | `/index.html`, `/` |
|---|---|---|
| 새 `index.html` 반영 | 된다 | 된다 |
| CDN에 남아 있던 옛 조각 | 함께 사라진다 | 남을 수 있다 |
| 이미 실행 중인 화면 | 안 바뀐다 | 안 바뀐다 |

옛 조각의 사본이 CDN에 남아 있으면 열린 화면이 요청해도 받을 수 있다. 다만 CDN 사본은 언제까지 남는다고 약속된 것이 아니어서, 운에 기대는 부분이 있다.

옛 조각을 확실히 남기려면 `assets`를 배포별 폴더가 아니라 **공통 폴더에 쌓는** 방법도 생각할 수 있다(**추론**, 원문에는 이 대안의 검토가 없다). 열린 화면은 계속 옛 파일을 받는다. 대신 오래된 파일을 언제 지울지 정해야 하고, 배포 하나를 폴더 하나로 관리하는 단순함이 줄어든다. 옛 화면이 새 API와 맞지 않는 문제도 그대로 남는다.

## 그래도 조각이 없으면?

헤더와 폴백을 고쳐도 메모리에서 실행 중인 화면은 바뀌지 않는다. 마지막 방어는 프론트 코드가 맡는다. 조각을 불러오지 못했을 때 발생하는 [`vite:preloadError`](https://vite.dev/guide/build)와 React Router의 ErrorBoundary에서 실패를 잡는다.

```mermaid
flowchart TD
    A["에러 발생"] --> B{"조각을 불러오지 못한 것인가?"}
    B -->|아니오| C["일반 에러 처리"]
    B -->|예| D{"같은 실패로 새로고침한 적이 있나?"}
    D -->|없음| E["한 번 새로고침"]
    D -->|있음| F["업데이트 안내와 새로고침 버튼"]
```

여기서 두 가지를 제한했다.

- API 오류나 인증 오류까지 새로고침하지 않는다.
- 같은 실패는 `sessionStorage`에 기록해 한 번만 자동으로 새로고침한다. 파일이 정말 없으면 새로고침이 끝없이 반복되기 때문이다.

원문에서 관찰한 결과는 웹뷰마다 달랐다. Android에서는 자동 새로고침으로 복구된 경우가, iOS에서는 안내 화면이 뜬 뒤 손으로 새로고침해 복구된 경우가 있었다. 차이가 생긴 이유는 설명돼 있지 않다.

자동 새로고침에는 대가도 있다(**추론**). 입력하던 내용이 화면 상태에만 있었다면 사라진다. 작성 화면이 긴 서비스라면 바로 새로고침하기보다 안내를 먼저 보여 주는 편이 맞을 수 있다.

## 고쳐졌다는 것은 무엇으로 확인할까?

원문의 확인 항목에서 핵심은 성공이 아니라 **실패가 실패로 오는가**다.

| 요청 | 기대하는 응답 |
|---|---|
| `/`, `/some-spa-route` | 200, `text/html` |
| 실제 있는 JS 파일 | 200, `text/javascript` |
| 없는 JS 파일 | 403 또는 404 |

화면만 눌러 보면 셋째 줄은 드러나지 않는다. 일부러 없는 파일을 요청해야 한다. 요청한 쪽에서도 상태 코드가 실패를 알려 줘야 처리할 수 있다는 점은 [404가 왔는데 왜 catch로 안 갈까?]({{ site.baseurl }}{% post_url 2026-11-26-fetch-404-is-not-an-error %})와 이어진다.

## 남은 질문

- 배포를 되돌리면(rollback) 새 버전을 열어 둔 화면에서 같은 문제가 반대 방향으로 생기지 않을까?
- 조각을 불러오지 못한 사용자가 얼마나 되는지는 어떻게 셀까? 원문에는 빈도 수치가 없다.
- 화면 주소와 파일을 함께 처리하는 다른 서버에서는 경계를 어디에 둘까? 원문은 nginx를 쓰는 미리보기 환경도 같은 정책으로 맞췄다.
- 브라우저가 받은 HTML을 서버에서 만든다면 조건이 어떻게 달라질까? → [React가 있는데 왜 Next.js를 쓸까?]({{ site.baseurl }}{% post_url 2026-12-01-nextjs-csr-ssr-file-routing %})
