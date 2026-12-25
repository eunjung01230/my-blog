---
layout: post
title: "새로고침했더니 두 번 저장된다면? — forward와 redirect"
description: "서버 안에서 넘기는 방식과 브라우저에 다시 요청시키는 방식을 비교하고, 데이터를 바꾼 뒤에는 redirect를 쓰는 이유를 정리했다."
date: 2026-10-22 20:00:00 +0900
categories: backend
learningOrder: 140
tags:
  - servlet
  - forward
  - redirect
  - error-page
---

10월 22일에는 한 Servlet이 다른 Servlet에게 일을 넘기는 두 가지 방법을 배웠다. 필기에는 "브라우저는 그 존재를 모른다"는 문장 옆에 물음표가 붙어 있다. 그 물음표를 푸는 것이 이번 글이다.

## Q1. forward를 하면 브라우저는 무엇을 알까?

`/forward`가 로그인을 처리하고, 화면은 `/print`에 맡겼다.

![브라우저는 한 번 요청하고 Tomcat 안에서 forward 서블릿이 print 서블릿에 넘기는 그림]({{ site.baseurl }}/assets/images/lecture/servlet/fig-forward.png)

```java
req.setAttribute("userId", id);
req.getRequestDispatcher("/print").forward(req, resp);
```

![환영 문구가 나왔지만 주소는 localhost:8080/forward 그대로인 브라우저 화면]({{ site.baseurl }}/assets/images/lecture/servlet/web-forward.png)

화면은 `/print`가 만들었는데 주소는 `/forward`다. 같은 `req`를 넘겨주므로 담아 둔 값도 꺼낼 수 있다.

## Q2. redirect는 무엇이 다를까?

서버가 화면 대신 **"저 주소로 다시 오라"**고 답한다.

![첫 요청에 302와 Location으로 답하고 브라우저가 새 주소로 다시 GET 요청하는 그림]({{ site.baseurl }}/assets/images/lecture/servlet/fig-redirect.png)

![주소가 localhost:8080/redirect로 바뀌고 성공 문구가 나온 브라우저 화면]({{ site.baseurl }}/assets/images/lecture/servlet/web-redirect.png)

요청이 두 번이므로 첫 번째 `req`에 담은 값은 사라진다.

## Q3. 언제 무엇을 써야 할까?

기준은 **새로고침**이었다.

| | forward | redirect |
|---|---|---|
| 요청 수 | 1번 | 2번 |
| 주소 | 그대로 | 바뀐다 |
| 담아 둔 값 | 유지 | 사라진다 |
| 새로고침 | 처음 요청을 반복 | 결과 화면만 다시 조회 |
| 쓰임 | 조회 화면 | 등록·수정·삭제 뒤 |

`INSERT`를 하고 forward하면 새로고침할 때 `INSERT`부터 다시 실행된다. 실습 코드 주석에도 "DML 구문은 forward 방식으로 구현하면 큰.일.난.다"라고 적어 두었다.

## Q4. 404 화면도 직접 만들 수 있을까?

`web.xml`에 "404가 나면 이 주소로"라고 등록했다.

![show404가 404를 알리면 web.xml 설정에 따라 showerrorpage가 화면을 만드는 흐름]({{ site.baseurl }}/assets/images/lecture/servlet/fig-error.png)

![주소는 show404인데 서버에서는 showerrorpage 서블릿이 호출된 로그]({{ site.baseurl }}/assets/images/lecture/servlet/run-error.png)

![직접 만든 "404 - 페이지가 없습니다!" 화면]({{ site.baseurl }}/assets/images/lecture/servlet/web-404.png)

주소는 `/show404` 그대로다. 오류 페이지도 forward처럼 **서버 안에서** 넘어간다. 필기의 물음표에 대한 답이 여기서 나왔다. 서버 안에는 브라우저가 직접 부르는 Servlet도 있고, 다른 Servlet의 뒤에서만 일하는 Servlet도 있다.

## 정리

forward는 **한 서버 안에서 넘기는 것**, redirect는 **브라우저에게 다시 시키는 것**이다. 데이터를 바꿨다면 redirect를 먼저 떠올린다.

대신 redirect는 앞 요청을 기억하지 못한다. 로그인한 사람을 계속 알아보려면 무엇이 필요할까? [쿠키와 세션 글]({{ site.baseurl }}{% post_url 2026-10-23-servlet-cookie-session-filter %})로 이어진다.
