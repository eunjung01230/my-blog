---
layout: post
title: "서버는 로그인한 나를 어떻게 기억할까? — 쿠키, 세션, 필터"
description: "세션이 있다고 로그인한 것은 아니었다. 빈 세션 때문에 난 500 오류의 원인을 찾고, 필터로 로그인 검사를 한곳에 모았다."
date: 2026-10-23 20:00:00 +0900
categories: backend
learningOrder: 150
tags:
  - servlet
  - cookie
  - session
  - filter
---

HTTP는 무상태다. 요청 하나가 끝나면 서버는 그 사람을 기억하지 않는다. 그런데 우리는 한 번 로그인하고 여러 페이지를 다닌다. 10월 23일 수업은 이 모순을 푸는 방법이었다.

## Q1. 쿠키와 세션은 어디에 저장할까?

![쿠키는 브라우저가 값을 들고 다니고 세션은 브라우저가 번호표만, 서버가 값을 갖는 비교]({{ site.baseurl }}/assets/images/lecture/servlet/fig-cookie-session.png)

| | 쿠키 | 세션 |
|---|---|---|
| 값의 위치 | 브라우저 | 서버 |
| 걱정 | 사용자가 보고 바꿀 수 있다 | 접속자가 많으면 서버 메모리를 쓴다 |
| 실습 유효 시간 | 1시간 | 30초 동안 요청이 없으면 만료 |

필기에는 "세션에 저장하면 안전"이라고 적었는데, 조건이 있다. 번호표인 `JSESSIONID`는 여전히 쿠키다. 번호표를 빼앗기면 남이 나인 척할 수 있다.

## Q2. 쿠키를 저장했는데 왜 "없음!"일까?

`hello`를 입력하고 버튼을 눌렀다.

![쿠키 값을 입력한 직후 화면에 저장된 값이 없음으로 나온 모습]({{ site.baseurl }}/assets/images/lecture/servlet/web-cookie.png)

저장에 실패한 것이 아니다. 주소창에서 같은 주소를 다시 열면 값이 나온다.

![같은 주소를 다시 열자 hello가 나온 모습]({{ site.baseurl }}/assets/images/lecture/servlet/web-cookie2.png)

![첫 요청에는 쿠키가 없고 응답으로 쿠키를 받은 뒤 다음 요청부터 보내는 순서]({{ site.baseurl }}/assets/images/lecture/servlet/fig-cookie-first.png)

`resp.addCookie()`는 **응답에** 쿠키를 붙인다. 그런데 화면은 **지금 온 요청**의 쿠키를 읽었다. 저장 뒤에 `doGet()`을 바로 부르지 않고 redirect하면 두 번째 요청이 쿠키를 들고 오므로 바로 보인다.

## Q3. 로그인도 안 했는데 왜 500일까?

쿠키 화면을 본 다음 "세션 확인"을 누르자 이런 화면이 나왔다. 글을 쓰며 다시 실행하다 발견했다.

![세션 확인 주소에서 500이 나온 화면]({{ site.baseurl }}/assets/images/lecture/servlet/web-session-500.png)

![getAttribute 결과가 null인데 toString을 호출해 NullPointerException이 난 로그]({{ site.baseurl }}/assets/images/lecture/servlet/run-session-npe.png)

```java
HttpSession session = req.getSession(false);   // 없으면 null
if (session != null) {
    loggedInUser = session.getAttribute("loggedInUser").toString();   // 여기서 터진다
}
```

나는 "세션이 있다 = 로그인했다"고 생각하고 코드를 썼다. 하지만 **JSP는 열리기만 해도 기본으로 세션을 만든다.** 쿠키 결과 JSP를 본 순간 로그인 정보가 없는 빈 세션이 생긴 것이다.

`doPost()`에서는 같은 문제를 이미 겪고 `(String) session.getAttribute(...)`로 고쳐 두었다. 형변환은 `null`이어도 터지지 않는다. `doGet()`에는 그 수정이 빠져 있었다.

![정상적으로 로그인한 뒤 세션에 저장된 아이디가 보이는 화면]({{ site.baseurl }}/assets/images/lecture/servlet/web-session.png)

연습이라 비밀번호까지 세션에 넣고 화면에 보여 줬지만, 실제 서비스라면 비밀번호는 확인만 하고 저장하지 않아야 한다.

## Q4. 모든 Servlet에 로그인 검사를 넣어야 할까?

앞에서 한 번에 막는 것이 필터다.

![요청이 필터를 지나 Servlet에 갔다가 다시 같은 필터를 지나 응답으로 나가는 흐름]({{ site.baseurl }}/assets/images/lecture/servlet/fig-filter.png)

![auth 요청에서 세션에 로그인 정보가 있으면 통과시키고 없으면 로그인 화면으로 보내는 필터]({{ site.baseurl }}/assets/images/lecture/servlet/fig-login-filter.png)

| 필터 | 맡은 일 | 등록 |
|---|---|---|
| `EncodingFilter` | 응답마다 한글 설정 | `web.xml` |
| `LoginFilter` | `/auth/*` 로그인 확인 | `@WebFilter` |
| `PerformanceFilter` | 걸린 시간 측정 | `@WebFilter` |

Servlet마다 반복하던 `setContentType(...)`을 주석으로 지울 수 있었던 것도 필터 덕분이다. `LoginFilter`는 `getAttribute(...) == null`까지 검사해서 Q3의 빈 세션도 제대로 막는다.

## Q5. 시간 측정은 빠짐없이 될까?

![로그인한 상태의 auth 요청이 LoginFilter와 PerformanceFilter를 차례로 지난 로그]({{ site.baseurl }}/assets/images/lecture/servlet/run-filter.png)

로그인하지 않고 `/auth`를 요청하면 시간 로그가 **남지 않았다.** 앞에 있던 `LoginFilter`가 `chain.doFilter()`를 부르지 않고 돌려보냈기 때문이다. 필터는 순서에 따라 보이는 것이 달라진다. `@WebFilter`만으로는 순서가 정해지지 않으므로, 순서가 중요하면 `web.xml`에 차례대로 적어야 한다.

## 정리

- 쿠키는 **다음 요청부터** 쓸 수 있다.
- 세션이 있다는 것과 로그인했다는 것은 다르다.
- 필터는 `chain.doFilter()`를 기준으로 앞은 요청, 뒤는 응답이다.

수업 필기 끝에는 "어떤 성능을 어떤 수치에서 어떻게 고쳐 이런 수치가 나왔는지"가 없다는 메모를 남겼다. 시간을 재는 필터는 그 시작이었다. 이 구조가 Spring에서 어떻게 달라지는지는 [IoC 컨테이너 글]({{ site.baseurl }}{% post_url 2026-10-26-spring-ioc-container-bean-scope %})부터 이어진다.
