---
layout: post
title: "브라우저 요청은 어떻게 Java 코드에 도착할까? — Servlet과 GET·POST"
description: "main() 없이도 Tomcat이 주소에 맞는 Servlet을 찾아 실행한다. 객체 하나를 함께 쓸 때 조심할 점과 GET, POST의 차이를 정리했다."
date: 2026-10-21 20:00:00 +0900
categories: backend
learningOrder: 130
tags:
  - servlet
  - tomcat
  - http
  - get-post
---

JDBC 실습까지는 `main()`을 내가 실행했다. 10월 21일의 Servlet에는 `main()`이 없었다. 그럼 누가 내 코드를 부르는 걸까?

## Q1. 누가 내 코드를 부를까?

Tomcat이 부른다. 주소를 보고 어느 클래스가 맡았는지 찾아 준다.

![브라우저 요청을 Tomcat이 받아 주소에 맞는 Servlet을 실행하는 구조]({{ site.baseurl }}/assets/images/lecture/servlet/fig-was.png)

```java
@WebServlet("/life-cycle")
public class LifeCycleServlet extends HttpServlet { ... }
```

나는 "이 주소는 내가 맡는다"고 적어 두기만 하고, 객체를 만들고 메서드를 부르는 일은 Tomcat이 한다. 필기에 "Tomcat이 Spring에 내장되어 있고, 가려져 있어도 구조는 알아야 한다"고 적은 이유다.

## Q2. 요청이 올 때마다 객체를 새로 만들까?

각 단계에 출력문을 넣어 확인했다.

![생성자와 init은 처음 한 번, service는 요청마다, destroy는 내려갈 때 호출되는 생명주기]({{ site.baseurl }}/assets/images/lecture/servlet/fig-lifecycle.png)

새로고침하면 `service()`의 숫자만 올라간다. 객체는 하나고 모든 사용자가 함께 쓴다. 그래서 **사용자별 값을 필드에 저장하면 안 된다.** 다른 사람의 요청과 섞일 수 있다.

## Q3. GET과 POST는 무엇이 다를까?

![GET은 주소에 데이터가 붙고 POST는 본문에 데이터가 담기는 비교]({{ site.baseurl }}/assets/images/lecture/servlet/fig-get-post.png)

| | GET | POST |
|---|---|---|
| 데이터 위치 | 주소 | 본문(body) |
| 쓰임 | 조회 | 등록처럼 상태를 바꾸는 요청 |
| 새로고침 | 다시 조회할 뿐이다 | 같은 등록이 반복될 수 있다 |

처음에는 "GET은 200자 정도까지, 속도가 빠르다"고 받아 적었다. 정리하며 보니 길이 제한은 HTTP의 규칙이 아니라 **브라우저와 서버마다 다른 값**이고, 조회에 GET을 쓰는 이유도 빨라서가 아니라 서버의 데이터를 바꾸지 않는 요청이기 때문이다. POST도 주소에 안 보일 뿐 암호화되는 것은 아니다. 암호화는 HTTPS의 역할이다.

## Q4. 나이는 숫자인데 왜 오류가 날까?

이 코드는 컴파일되지 않았다.

```java
int age = req.getParameter("age");                     // String을 int에 담을 수 없다
int age = Integer.parseInt(req.getParameter("age"));   // 고친 코드
```

주소로 온 값은 `20`처럼 보여도 전부 문자열이다. 그럼 숫자가 아닌 값이 오면 어떻게 될까? 글을 쓰며 `age=abc`를 보내 봤다.

![age에 abc를 넣자 NumberFormatException이 난 Tomcat 로그]({{ site.baseurl }}/assets/images/lecture/servlet/run-querystring.png)

사용자가 값을 잘못 보낸 것인데 서버 오류인 500이 나간다. 변환하기 전에 검사하거나 예외를 잡아 "숫자를 입력해 주세요"라고 알려 줘야 한다.

## 정리

| 질문 | 답 |
|---|---|
| 누가 실행하나 | Tomcat |
| 객체는 몇 개인가 | 하나를 함께 쓴다 |
| 요청 값의 타입은 | 언제나 `String` |

한 Servlet이 처리도 하고 화면도 만들면 금세 길어진다. 일을 넘기는 방법은 [forward와 redirect 글]({{ site.baseurl }}{% post_url 2026-10-22-servlet-forward-redirect-error-page %})에 적었다.
