---
layout: post
title: "try-catch를 메서드마다 써야 할까? — 예외 처리기의 우선순위와 인터셉터"
description: "예외는 가까운 처리기, 구체적인 처리기가 먼저 받는다. 요청 시간을 재는 인터셉터에서는 정적 파일 요청 때 나는 예외도 찾았다."
date: 2026-10-29 21:30:00 +0900
categories: backend
learningOrder: 250
tags:
  - spring-mvc
  - exception-handler
  - controller-advice
  - interceptor
---

예외가 나면 사용자는 영어로 된 기본 오류 화면을 본다. 그렇다고 메서드마다 `try-catch`를 쓰면 [AOP에서 봤던 중복]({{ site.baseurl }}{% post_url 2026-10-27-spring-aop-proxy-advice-order %})이 다시 생긴다. 10월 29일에는 이것을 **한곳에서 받는 방법**을 실습했다.

## Q1. 예외를 대신 받아 줄 곳을 만들 수 있을까?

일부러 `null`에 메서드를 호출해 `NullPointerException`을 냈다.

```java
@GetMapping("nullpointer")
public String nullpointer() {
    String str = null;
    System.out.println(str.toLowerCase(Locale.ROOT));   // 여기서 터진다
    return "/";
}

@ExceptionHandler(NullPointerException.class)
public String nullHandler(Model model, NullPointerException e) {
    model.addAttribute("key", e.getMessage());
    return "error/nullPointer";
}
```

![많이 놀라셨죠, 죄송합니다라는 문구와 예외 메시지가 출력된 직접 만든 오류 화면]({{ site.baseurl }}/assets/images/lecture/spring-mvc/web-ex-local.png)

`catch`처럼 흐름을 가로채서 다른 화면을 돌려준다.

## Q2. 다른 Controller에서 난 예외도 받아 줄까?

받지 못한다. `@ExceptionHandler`는 **자기가 있는 Controller의 예외만** 안다. 그래서 모두에게 적용되는 곳을 따로 만들었다.

```java
@ControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(NullPointerException.class)
    public String nullHandler(Model model, NullPointerException e) { ... }

    @ExceptionHandler(Exception.class)          // 나머지는 전부 여기로
    public String defaultException(Model model, Exception e) { ... }
}
```

이름의 `Advice`는 AOP에서 배운 그 단어다. 여러 곳에서 반복되는 예외 처리를 한 클래스로 모았다는 뜻이다.

## Q3. 받을 수 있는 곳이 여러 개면 누가 받을까?

![예외는 같은 Controller의 @ExceptionHandler, @ControllerAdvice, Spring Boot 기본 오류 화면 순서로 처리된다]({{ site.baseurl }}/assets/images/lecture/spring-mvc/fig-exception.png)

세 주소를 불러 확인했다.

| 주소 | 난 예외 | 받은 곳 |
|---|---|---|
| `/nullpointer` | `NullPointerException` | 같은 Controller |
| `/global-nullpointer` | `NullPointerException` | `@ControllerAdvice`의 NPE 처리기 |
| `/global-default` | `ArrayIndexOutOfBoundsException` | `@ControllerAdvice`의 `Exception` 처리기 |

![배열 범위를 벗어난 예외가 Default 예외 페이지로 처리된 화면]({{ site.baseurl }}/assets/images/lecture/spring-mvc/web-ex-default.png)

**가까운 것이 먼저, 구체적인 것이 먼저**다. 따로 안내할 예외만 적어 두고, 나머지는 `Exception` 하나로 묶었다.

다만 이 화면은 실습용이다. 예외 클래스 이름과 메시지를 그대로 보여 주면 내부 구조가 드러난다. 사용자에게는 안내 문구만 보여 주고 자세한 내용은 서버 로그에 남기는 편이 맞다.

## Q4. 모든 요청의 걸린 시간을 재려면?

이번에는 예외가 아니라 정상 요청의 앞뒤에 끼어들어야 한다. 그 자리에 있는 것이 **인터셉터**다.

![Filter와 DispatcherServlet을 지난 요청이 Interceptor의 preHandle, Controller, postHandle 순서로 처리된다]({{ site.baseurl }}/assets/images/lecture/spring-mvc/fig-interceptor.png)

| 비교 | Filter | Interceptor | AOP |
|---|---|---|---|
| 끼어드는 곳 | DispatcherServlet 앞 | Controller 앞뒤 | Bean의 메서드 앞뒤 |
| 관리하는 곳 | Servlet Container | Spring MVC | Spring |
| 기준 | URL | URL | Pointcut |

`preHandle`에서 시작 시각을 요청 객체에 담고, `postHandle`에서 꺼내 뺐다. Controller에는 `Thread.sleep(2000)`을 넣어 두었다.

![서버 콘솔에 preHandle, 핸들러 메서드, postHandler가 순서대로 출력된 결과]({{ site.baseurl }}/assets/images/lecture/spring-mvc/run-interceptor.png)

![핸들러메서드 호출 수행 시간이 2017로 출력된 브라우저 화면]({{ site.baseurl }}/assets/images/lecture/spring-mvc/web-interceptor.png)

Controller 코드에는 시간 측정 코드가 한 줄도 없다.

## Q5. 정적 파일은 왜 제외했을까?

```java
registry.addInterceptor(timerInterceptor)
        .addPathPatterns("/*")
        .excludePathPatterns("/css/**", "/images/**", "/js/**", "/video/**");
```

화면 하나에 이미지가 열 개면 요청도 열 번 더 온다. 그때마다 인터셉터가 돌 필요가 없어서 뺐다. 다만 `/*`는 `/stopwatch`처럼 한 단계 주소만 잡는다. `/menu/regist` 같은 주소까지 모두 재려면 `/**`로 적어야 하고, 제외 목록도 그때 의미가 있다.

이 글을 쓰면서 다시 실행해 보니 이유가 하나 더 있었다. 제외 목록에 없는 정적 파일 `/index.html`을 직접 불렀더니 서버에 예외가 남았다.

![/index.html을 요청하자 postHandle에서 modelAndView가 null이라 NullPointerException이 발생한 서버 콘솔]({{ site.baseurl }}/assets/images/lecture/spring-mvc/run-interceptor-npe.png)

정적 파일은 Controller가 화면을 고르지 않으므로 `modelAndView`가 `null`이다. 실습 코드는 이것을 확인하지 않고 바로 값을 넣었다. `postHandle`에서는 `if (modelAndView != null)`을 먼저 확인해야 한다.

## 정리

| 하고 싶은 일 | 쓰는 것 |
|---|---|
| 이 Controller의 예외만 처리 | `@ExceptionHandler` |
| 모든 Controller의 예외 처리 | `@ControllerAdvice` |
| 요청 앞뒤에 공통 작업 | `HandlerInterceptor` |

셋 다 같은 이야기다. **핵심 코드에서 반복되는 일을 떼어 내 한곳에 둔다.**
