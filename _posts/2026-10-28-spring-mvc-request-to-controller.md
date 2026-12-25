---
layout: post
title: "내가 만들던 Servlet은 어디로 갔을까? — DispatcherServlet과 값을 받는 세 가지 방법"
description: "Servlet은 사라진 것이 아니라 DispatcherServlet 하나가 요청을 먼저 받는다. 이름이 어긋날 때 나는 400과 500도 구분했다."
date: 2026-10-28 20:00:00 +0900
categories: backend
learningOrder: 230
mermaid: true
tags:
  - spring-boot
  - spring-mvc
  - dispatcher-servlet
  - request-mapping
---

10월 28일, Spring Boot로 첫 웹 프로젝트를 만들었다. 지난주까지는 URL마다 Servlet 클래스를 직접 만들었는데, 이번에는 `main()`만 실행했더니 서버가 떴다. 필기에 **"survlet에서 실행하자마자 진행? 여기 개념 꼬임"**이라고 적은 날이다.

## Q1. Tomcat을 설치하지 않았는데 왜 서버가 뜰까?

Spring Boot 안에 Tomcat이 들어 있기 때문이다. 내가 한 것은 실행 버튼을 누른 것뿐이지만, 그 뒤에서 이 일들이 일어난다.

```mermaid
flowchart LR
    A["main() 실행"] --> B[application.yaml 읽기]
    B --> C[IoC 컨테이너 생성]
    C --> D[Bean 등록과 주입]
    D --> E[내장 Tomcat 시작]
    E --> F[요청 대기]
```

IoC, DI가 사라진 것이 아니라 **복잡한 초기 설정을 Boot가 대신**해 준 것이었다.

| 이름 | 하는 일 |
|---|---|
| Spring Framework | IoC, DI, MVC 같은 기능을 제공한다 |
| Spring Boot | 그 기능을 바로 쓰도록 설정과 실행 환경을 자동으로 맞춘다 |
| Tomcat | HTTP 요청을 받고 Servlet을 실행·관리한다 |

## Q2. 그럼 Servlet은 없어진 걸까?

여기가 꼬였던 부분이다. 정리하니 **Servlet은 그대로 있고, 만드는 사람이 바뀐 것**이었다.

![Servlet 수업까지는 URL마다 Servlet을 직접 만들었고, Spring MVC에서는 DispatcherServlet 하나가 요청을 받아 알맞은 Controller 메서드를 호출한다]({{ site.baseurl }}/assets/images/lecture/spring-mvc/fig-servlet-vs-mvc.png)

`DispatcherServlet` 하나가 모든 요청을 먼저 받고, `@GetMapping`에 적힌 주소를 보고 담당 메서드를 찾는다.

![브라우저 요청이 Filter와 DispatcherServlet을 지나 Interceptor, Controller, Service, DAO까지 갔다가 되돌아오는 흐름]({{ site.baseurl }}/assets/images/lecture/spring-mvc/fig-request-flow.png)

## Q3. 같은 주소인데 왜 어떤 때는 등록이고 어떤 때는 화면일까?

HTTP 메서드가 다르기 때문이다. `/menu/regist`를 GET으로 부르면 화면을, POST로 부르면 등록을 맡겼다.

```java
@RequestMapping("/menu/regist")                                    // GET, POST 전부 받는다
@RequestMapping(value = "/menu/regist", method = RequestMethod.POST) // POST만
@PostMapping("/menu/modify")                                       // POST만 받는 짧은 표기
```

| Servlet에서 | Spring MVC에서 |
|---|---|
| `service()` | `@RequestMapping` |
| `doGet()` | `@GetMapping` |
| `doPost()` | `@PostMapping` |

클래스에 `@RequestMapping("/order")`처럼 공통 주소를 두면 기능별로 묶을 수 있다. 필기에는 "url 정리가 제일 중요해요. 팀플에서 기능별 분리 가능"이라고 적었다.

주소에 값이 들어 있으면 `@PathVariable`로 꺼낸다.

```java
@GetMapping("/detail/{orderNo}")
public String pathVariable(Model model, @PathVariable("orderNo") int no) { ... }
// /order/detail/3 → no = 3
```

중괄호 안의 이름과 `@PathVariable`의 이름이 같아야 한다.

## Q4. 입력값이 열 개면 열 줄을 써야 할까?

메뉴 등록·수정·검색 폼을 서로 다른 방법으로 받아 봤다.

![WebRequest는 하나씩 꺼내고 직접 변환, @RequestParam은 변수로 바로 받고, @ModelAttribute는 DTO 하나로 묶어 받는다]({{ site.baseurl }}/assets/images/lecture/spring-mvc/fig-param.png)

```java
// 1. 하나씩 꺼내고 직접 변환
String menuName = request.getParameter("name");
int menuPrice = Integer.parseInt(request.getParameter("price"));

// 2. 변수로 바로 받기
public String modifyMenu(@RequestParam String modifyName, @RequestParam int modifyPrice)

// 3. DTO로 묶어 받기
public String searchMenu(@ModelAttribute MenuDTO menu)
```

세 번째 방법으로 검색 폼을 보내면 값이 DTO에 담기고, 다음 화면에서 바로 꺼내 쓸 수 있다.

![메뉴 이름 마라탕, 가격 12000, 카테고리 식사, 판매 상태 Y를 입력한 검색 폼 화면]({{ site.baseurl }}/assets/images/lecture/spring-mvc/web-search-form.png)

![입력한 마라탕, 12000, 1, Y가 그대로 출력된 검색 결과 화면]({{ site.baseurl }}/assets/images/lecture/spring-mvc/web-search-result.png)

## Q5. 이름을 하나 틀리면 어떻게 될까?

코드 주석에 "키로 지정된 이름 일치가 제일 중요!!!!!"라고 느낌표를 다섯 개 붙여 두었다. `modifyName`이어야 할 값을 `name`으로 보내 봤다.

![modifyName 대신 name으로 보내자 400 응답과 함께 필수 파라미터 modifyName이 없다는 서버 로그가 남은 터미널 결과]({{ site.baseurl }}/assets/images/lecture/spring-mvc/run-400.png)

| 어디서 이름이 어긋났나 | 결과 |
|---|---|
| 폼의 `name` ↔ `@RequestParam` 변수 | 400 Bad Request |
| `{orderNo}` ↔ `@PathVariable` | 500 오류 |
| 화면의 `${menuDTO.xxx}` ↔ DTO 필드 | 화면을 만들다가 500 오류 |

400은 "보낸 쪽이 잘못했다", 500은 "서버가 처리하다 터졌다"이다. **상태 코드만 봐도 어느 쪽 이름을 먼저 볼지** 정할 수 있다.

## 정리

```mermaid
sequenceDiagram
    participant B as 브라우저
    participant D as DispatcherServlet
    participant C as Controller
    participant V as templates/*.html
    B->>D: POST /request/search
    D->>C: 주소와 메서드가 맞는 핸들러 호출
    Note over C: @ModelAttribute로 값 받기
    C-->>D: "request/searchResult"
    D->>V: 이름에 맞는 화면 만들기
    V-->>B: 완성된 HTML
```

Controller의 마지막 임무는 **어떤 화면을 보여 줄지 정하는 것**이다. 문자열 하나를 돌려줬을 뿐인데 화면이 나온 이유는 [다음 글]({{ site.baseurl }}{% post_url 2026-10-29-spring-forward-redirect-flash-attribute %})에서 이어진다.
