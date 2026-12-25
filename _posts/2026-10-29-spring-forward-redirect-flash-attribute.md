---
layout: post
title: "새로고침했더니 회원가입이 또 된다면? — forward와 redirect, 그리고 사라지는 값"
description: "저장 요청의 결과를 바로 화면으로 돌려주면 새로고침 때 다시 실행된다. redirect로 막고, 사라지는 메시지는 flash로 넘겼다."
date: 2026-10-29 19:30:00 +0900
categories: backend
learningOrder: 240
mermaid: true
tags:
  - spring-mvc
  - view-resolver
  - redirect
  - flash-attribute
---

10월 29일 실습에서는 핸들러 메서드 안에 `"회원가입 완료!!"`를 찍는 코드를 두고 새로고침을 해 봤다. **새로고침할 때마다 콘솔에 회원가입이 또 찍혔다.**

## Q1. `"result"`라고만 했는데 어떻게 화면이 나올까?

`ViewResolver`가 앞뒤를 붙여 준다.

![result라는 문자열에 ViewResolver가 경로를 붙이고 Thymeleaf가 값을 채워 HTML로 응답하는 흐름]({{ site.baseurl }}/assets/images/lecture/spring-mvc/fig-viewresolver.png)

View를 돌려주는 방법은 세 가지였다.

| 반환 타입 | 어떤 화면이 나오나 |
|---|---|
| `void` | 요청 주소가 곧 화면 경로 |
| `String` | 돌려준 문자열이 화면 경로 |
| `ModelAndView` | `setViewName()`에 적은 경로. 값과 화면을 한 객체에 담는다 |

`static`은 그대로 내보내는 파일, `templates`는 서버가 값을 채워서 내보내는 파일이다. 그래서 `templates`의 화면은 Controller를 거쳐야 나온다.

## Q2. 왜 새로고침이 문제가 될까?

기본 방식이 **forward**이기 때문이다. 처리가 끝나도 브라우저 주소는 요청했던 그 주소에 머물러 있다.

![/string 주소에 머문 채 문자열로 View 반환이라는 결과가 출력된 브라우저 화면]({{ site.baseurl }}/assets/images/lecture/spring-mvc/web-forward.png)

이 상태에서 새로고침하면 `/string` 요청이 한 번 더 간다. 그 안에 저장 로직이 있으면 한 번 더 저장된다.

## Q3. redirect는 무엇이 다를까?

![forward는 요청 한 번으로 주소가 유지되고, redirect는 302 응답을 받은 브라우저가 새 요청을 보내 주소가 바뀐다]({{ site.baseurl }}/assets/images/lecture/spring-mvc/fig-forward-redirect.png)

응답을 직접 보면 차이가 분명하다.

![/string 요청에 200과 HTML이 응답된 터미널 결과]({{ site.baseurl }}/assets/images/lecture/spring-mvc/run-forward.png)

![/string-redirect 요청에 302와 Location 헤더가 응답된 터미널 결과]({{ site.baseurl }}/assets/images/lecture/spring-mvc/run-redirect.png)

redirect의 응답에는 화면이 없다. "여기로 다시 가세요"라는 `Location`만 있고, 브라우저가 그 주소로 **새 요청**을 보낸다. 그래서 새로고침해도 마지막 요청인 `/`만 반복된다.

처음 필기에는 "forward라서 계속 요청된다"고 적었는데, 다시 정리하면서 고쳤다.

> forward 자체가 요청을 반복시키는 것은 아니다. **저장 요청의 결과를 그대로 화면으로 돌려주면**, 새로고침이 그 저장 요청을 다시 보내는 것이다.

| 상황 | 선택 |
|---|---|
| 조회 결과를 보여 준다 | forward |
| 회원가입, 글 작성, 결제처럼 데이터를 바꿨다 | redirect |

## Q4. redirect했더니 메시지가 사라졌다. 왜일까?

"가입을 축하합니다" 같은 문구를 `model`에 담고 redirect하면 다음 화면에 나오지 않는다. 요청이 두 번이라서, 첫 요청에 담은 값은 첫 요청과 함께 끝난다.

```mermaid
sequenceDiagram
    participant B as 브라우저
    participant S as 서버
    B->>S: 1. GET /string-redirect
    Note over S: 회원가입 완료!!
    Note over S: flashMessage를 잠깐 보관
    S-->>B: 302, Location: /
    B->>S: 2. GET /
    Note over S: 보관한 값을 꺼내고 지운다
    S-->>B: 메시지가 있는 main 화면
```

이때 쓰는 것이 `RedirectAttributes`다.

```java
@GetMapping("/string-redirect")
public String redirect(RedirectAttributes rttr) {
    System.out.println("회원가입 완료!!");
    rttr.addFlashAttribute("flashMessage", "리다이랙트 된 페이지에서도 유지되는 값!");
    return "redirect:/";
}
```

![redirect된 main 페이지의 맨 아래에 리다이랙트 된 페이지에서도 유지되는 값이라는 메시지가 출력된 화면]({{ site.baseurl }}/assets/images/lecture/spring-mvc/web-redirect.png)

주소는 `/`로 바뀌었고, 맨 아래에 값이 살아 있다. 이 값은 **한 번만** 쓰인다. 새로고침하면 사라지므로 "저장되었습니다" 같은 알림에 잘 맞는다.

## 정리

| 비교 | forward | redirect |
|---|---|---|
| 요청 횟수 | 1번 | 2번 |
| 주소 | 그대로 | 바뀐다 |
| `model`의 값 | 유지 | 사라진다 (flash로 전달) |
| 새로고침 | 같은 요청 반복 | 마지막 화면만 다시 |

같은 날 오후에는 [예외가 났을 때 화면을 바꿔 주는 방법과 인터셉터]({{ site.baseurl }}{% post_url 2026-10-29-spring-exception-handler-interceptor %})를 이어서 실습했다.
