---
layout: post
title: "HTML인데 왜 서버에서 값이 바뀔까? — Thymeleaf 표현식과 조각"
description: "Thymeleaf는 브라우저가 받기 전에 HTML을 완성한다. 표현식 네 가지, th:text와 th:utext의 차이, 화면 조각을 실행 결과로 확인했다."
date: 2026-10-30 21:00:00 +0900
categories: backend
learningOrder: 265
mermaid: true
tags:
  - spring
  - thymeleaf
  - template
  - xss
---

파일 업로드를 실습하던 날 이런 오류를 만났다.

```text
TemplateInputException: Error resolving template [single-file],
template might not exist or might not be accessible
```

`single-file`이라는 화면 파일을 찾지 못했다는 뜻이다. 그런데 나는 HTML 파일을 직접 연 적이 없다. 누가, 언제 이 파일을 찾는 것일까? 용어 정리에는 "Java 데이터를 HTML에 반영하는 도구"라고 한 줄만 적어 두었다.

> 이 글의 결과는 수업 예제를 글을 쓰며 다시 실행한 것이다.

## Q1. 브라우저는 th:text를 알까?

모른다. 브라우저가 받을 때는 이미 사라지고 없다.

```mermaid
flowchart LR
    A[브라우저 요청] --> B[Controller]
    B -->|"뷰 이름 + 데이터"| C[Thymeleaf]
    C -->|"templates/ 에서 파일을 찾아 값을 채움"| D[완성된 HTML]
    D --> A
```

Controller가 `lecture/expression`을 돌려주면 `templates/lecture/expression.html`을 찾는다. 이 이름과 파일 위치가 어긋나면 처음에 만난 오류가 난다.

| 서버에 있는 파일 | 브라우저가 받은 HTML |
|---|---|
| `<p th:text="${ member.name }"></p>` | `<p>홍길동</p>` |

## Q2. 기호가 왜 이렇게 많을까?

값을 가져오는 곳이 다르기 때문이다.

| 표현식 | 어디에서 가져오나 | 예 |
|---|---|---|
| `${...}` | Controller가 담은 데이터 | `${ member.name }` |
| `*{...}` | `th:object`로 골라 둔 객체 | `*{ age }` |
| `#{...}` | `messages.properties`의 문구 | `#{ message.value }` |
| `@{...}` | 주소 만들기 | `@{/lecture/expression(no=1)}` |

`*{...}`는 같은 객체의 값을 여러 번 꺼낼 때 짧아진다.

```html
<div th:object="${ member }">
    <p th:text="*{ name }"></p>
    <p th:text="*{ address }"></p>
</div>
```

주소는 문자열을 직접 이어 붙이지 않고 `@{...}`에 맡기는 편이 안전하다. `title='링크'`를 넣었더니 한글이 `%EB%A7%81%ED%81%AC`로 바뀌어 나왔다. 변환을 빠뜨릴 일이 없다.

## Q3. th:text와 th:utext는 한 글자 차이인데?

Controller에서 태그가 섞인 `hello!<h3>Thymeleaf</h3>`를 보냈다.

| 쓴 것 | 실제로 나간 HTML | 화면 |
|---|---|---|
| `th:text` | `hello!&lt;h3&gt;Thymeleaf&lt;/h3&gt;` | 태그가 글자로 보인다 |
| `th:utext` | `hello!<h3>Thymeleaf</h3>` | 제목으로 보인다 |

`u`는 unescaped, 바꾸지 않는다는 뜻이다. 회원이 쓴 글을 `th:utext`로 보여 주면 글 속의 `<script>`도 그대로 실행될 수 있다. 이것이 XSS다. **사용자가 입력한 값에는 `th:text`를 쓴다.**

## Q4. 목록과 조건은 어떻게 쓸까?

```html
<tr th:each="member, stat : ${ memberList }">
    <td th:text="${ stat.count }"></td>
    <td th:text="${ member.name }"></td>
</tr>

<p th:if="${ num > 0 }">넘어온 값은 0보다 크다.</p>
<p th:if="${ num < 0 }">넘어온 값은 0보다 작다.</p>
```

`stat.count`는 1부터, `stat.index`는 0부터 센다. 화면에 번호를 매길 때는 `count`가 맞다.

`num`에 1을 담아 실행하니 두 번째 문장은 숨겨진 것이 아니라 **HTML에 아예 없었다.** CSS로 가리는 것과 다르다. 소스 보기를 해도 나오지 않는다.

## Q5. 모든 화면에 있는 헤더를 매번 복사해야 할까?

메뉴 하나를 고칠 때 화면 수만큼 고쳐야 한다. 조각에 이름을 붙여 두고 불러 쓴다.

```html
<!-- common/header.html -->
<header th:fragment="headerFragment" class="header">...</header>

<!-- 쓰는 쪽 -->
<header th:replace="~{common/header :: headerFragment}"></header>
<footer th:insert="~{common/footer :: footerFragment}"></footer>
```

두 방식의 결과가 다르다.

| | 나온 HTML |
|---|---|
| `th:replace` | `<header class="header">...</header>` |
| `th:insert` | `<footer><footer class="footer">...</footer></footer>` |

`replace`는 태그째 바꾸고 `insert`는 태그 안에 넣는다. `footer`가 두 번 겹쳐 나오면 `insert`를 쓴 것이다.

## Q6. 주소만 직접 입력했는데 왜 500이 날까?

예제 화면은 버튼으로 들어가면 잘 열린다. 주소창에 `/lecture/expression`만 넣으면 500이 난다. 화면에서 `${ param.no[0] }`을 꺼내는데 `no`가 없었다.

```text
EL1012E: Cannot index into a null value
```

Java 코드에는 문제가 없어도 **화면을 만들다가 서버 오류가 날 수 있다.** 화면이 기대하는 값은 없을 때도 생각해야 한다.

## 정리

| 질문 | 답 |
|---|---|
| 언제 처리되나? | 서버가 응답을 보내기 전 |
| 템플릿을 못 찾으면? | Controller가 돌려준 이름과 `templates/` 아래 위치를 비교한다 |
| 사용자가 쓴 값은? | `th:text` |
| 공통 화면은? | `th:fragment`로 이름 붙이고 `th:replace` |

뷰 이름이 화면을 찾아가는 과정은 [forward와 redirect 글]({{ site.baseurl }}{% post_url 2026-10-29-spring-forward-redirect-flash-attribute %})에 있다.
