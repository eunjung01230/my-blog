---
layout: post
title: "로그인 처리 Controller가 없는데 어떻게 로그인될까? — Spring Security 세션 로그인"
description: "Security 필터가 로그인을 가로채 처리하는 흐름을 따라가며, 접근 규칙의 순서와 BCrypt, 5회 실패 잠금을 실습으로 확인했다."
date: 2026-11-09 20:00:00 +0900
categories: backend
learningOrder: 290
mermaid: true
tags:
  - spring-security
  - session
  - bcrypt
  - authorization
---

11월 9일 실습에서 로그인 폼은 `POST /auth/login`으로 값을 보냈다. 그런데 Controller에는 **화면을 보여 주는 GET만 있고 POST가 없다.** 그런데도 로그인이 됐다.

## Q1. 로그인과 권한 확인은 같은 일일까?

![인증은 너는 누구인지 확인하고 실패하면 로그인 화면으로, 인가는 들어와도 되는지 확인하고 실패하면 403으로 간다]({{ site.baseurl }}/assets/images/lecture/spring-security/fig-auth.png)

`/admin/logs`를 세 가지 상태로 불러 보면 차이가 보인다.

![로그인하지 않으면 302, 일반 사용자는 403, 관리자는 200이 응답된 터미널 결과]({{ site.baseurl }}/assets/images/lecture/spring-security/run-access.png)

302는 "누군지 모르니 로그인부터", 403은 "누군지는 아는데 들어올 수 없다"이다.

## Q2. 그 규칙은 어디에 적을까?

```java
http.authorizeHttpRequests(auth -> {
    auth.requestMatchers("/auth/login", "/user/signup", "/auth/fail", "/").permitAll();
    auth.requestMatchers("/admin/*").hasAnyAuthority("ADMIN");
    auth.requestMatchers("/user/*").hasAnyAuthority("USER", "ADMIN");
    auth.anyRequest().authenticated();      // 나머지는 로그인만 하면 가능
})
```

**위에서부터 순서대로** 검사하고, 먼저 맞은 규칙을 쓴다. `/user/signup`은 아래의 `/user/*`에도 맞지만 위에서 먼저 허용했기 때문에 로그인 없이 들어갈 수 있다. 순서를 바꾸면 회원가입 화면을 보려고 로그인을 해야 한다.

## Q3. 그럼 로그인은 누가 처리할까?

Controller에 도착하기 전에 **Security 필터가 가로챈다.**

![Security 필터가 값을 꺼내고 AuthService가 회원을 조회해 AuthDetails로 감싸면, 결과에 따라 성공 또는 실패 핸들러가 실행된다]({{ site.baseurl }}/assets/images/lecture/spring-security/fig-login.png)

| 내가 만든 것 | Security가 물어보는 것 |
|---|---|
| `AuthService` | 이 아이디의 회원이 있나? |
| `AuthDetails` | 비밀번호, 권한, 잠김 여부는? |
| `AuthSuccessHandler` | 성공하면 무엇을 할까? |
| `AuthFailHandler` | 실패하면 무엇을 할까? |

비밀번호를 비교하는 코드는 내가 쓰지 않았다. Security가 `AuthDetails`에 물어보고 직접 비교한다. 폼의 `name`이 설정과 맞아야 하는 것은 여기서도 같다. 실습은 `user`, `pass`로 맞췄다.

## Q4. 비밀번호가 같으면 저장된 값도 같을까?

세 계정을 모두 `pass01`로 만들고 DB를 봤다.

![세 계정의 비밀번호가 같은데도 password 값은 모두 다르고, user02는 실패 5회로 잠겨 있는 조회 결과]({{ site.baseurl }}/assets/images/lecture/spring-security/run-users.png)

전부 다르다. **BCrypt는 매번 무작위 값(솔트)을 섞어서** 해시를 만든다. 그래서 DB가 유출돼도 "이 두 사람 비밀번호가 같네"를 알 수 없다.

```java
@Bean
public PasswordEncoder passwordEncoder() {
    return new BCryptPasswordEncoder();
}
```

되돌릴 수 없는 값이라서 로그인할 때도 원래 비밀번호로 되돌리지 않는다. 입력한 값을 같은 솔트로 다시 해시해서 비교한다.

## Q5. 비밀번호를 계속 틀리면?

실패 핸들러가 횟수를 세고, 다섯 번이 되면 엔티티가 스스로 잠근다.

```java
public void increaseLoginFailCount() {
    this.loginFailCount++;
    if (this.loginFailCount >= 5) {
        this.isAccountLocked = true;
    }
}
```

`user02`로 다섯 번 틀린 다음 여섯 번째를 시도했다. 이후에는 **맞는 비밀번호를 넣어도** 같은 화면이 나왔다.

![계정이 잠겨있습니다, 관리자에게 문의하세요라는 안내가 나온 화면]({{ site.baseurl }}/assets/images/lecture/spring-security/web-locked.png)

없는 아이디로 시도해도 "아이디가 존재하지 않거나 비밀번호가 일치하지 않습니다"가 나온다. 둘을 구분해서 알려 주면 어떤 아이디가 가입되어 있는지 알아낼 수 있기 때문이다.

성공과 실패는 모두 로그로 남겨 관리자 화면에서 볼 수 있게 했다.

![현재 활성 사용자 수와 전체 로그인 로그 수를 보여 주는 관리자 대시보드 화면]({{ site.baseurl }}/assets/images/lecture/spring-security/web-logs.png)

## Q6. 로그인한 뒤에는 어떻게 나를 기억할까?

```mermaid
sequenceDiagram
    participant B as 브라우저
    participant S as 서버
    B->>S: POST /auth/login (아이디, 비밀번호)
    Note over S: 확인 후 세션에 회원 정보 저장
    S-->>B: 쿠키 JSESSIONID
    B->>S: GET /admin/logs + JSESSIONID
    Note over S: 세션에서 회원과 권한 확인
    S-->>B: 관리자 화면
```

브라우저는 **번호표(`JSESSIONID`)만** 갖고, 회원 정보는 서버에 있다. 로그아웃하면 세션과 쿠키를 함께 없앤다. 같은 계정으로 두 곳에서 접속하지 못하도록 세션을 하나로 제한하는 설정도 넣었다.

## 실습이라서 남겨 둔 것

그대로 서비스에 쓰면 안 되는 부분을 표시해 둔다.

| 실습 코드 | 실제라면 |
|---|---|
| 회원가입 화면에서 `관리자` 권한을 고를 수 있다 | 권한은 서버가 정하고, 관리자는 따로 만든다 |
| CSRF 보호를 껐다 | 세션 방식에서는 켜야 한다 |
| `remember-me` 키가 코드에 있다 | 환경 변수로 뺀다 |

## 정리

- 로그인은 Controller가 아니라 **그 앞의 필터**에서 처리된다.
- 접근 규칙은 위에서부터 읽히므로 **좁은 것을 먼저** 쓴다.
- 비밀번호는 저장하는 순간부터 아무도 원래 값을 모르게 한다.
