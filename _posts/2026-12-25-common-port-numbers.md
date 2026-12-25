---
layout: post
title: "3306, 5432, 8080은 누가 정했을까? — 자주 만난 포트 번호 모아 보기"
description: "프로젝트와 실습에서 만난 포트를 누가 쓰는지 표로 모으고, 3306에 웹 요청을 보내 번호만 맞아서는 안 된다는 것을 확인했다."
date: 2026-12-25 23:10:00 +0900
categories: terminal
learningOrder: 15
tags:
  - port
  - localhost
  - http
  - network
---

탄천런은 `3000`, 차곡 화면은 `5173`, 서버는 `8080`, MySQL은 `3306`이었다. 23일과 24일 모니터링 실습에서는 `9090`과 `3100`까지 늘었다.

[터미널 글]({{ site.baseurl }}{% post_url 2026-09-21-terminal-process-port-basics %})에서 포트를 건물의 호수에 비유했다. 이번에는 그 호수에 **누가 살고 있었는지** 모아 봤다.

## Q1. 웹사이트 주소에는 왜 포트가 안 보일까?

`localhost:3000`에는 번호가 있는데 `github.com`에는 없다. 포트를 쓰지 않는 것이 아니라 **기본값이라 생략된 것**이다.

![주소창의 https://github.com은 실제로 443번 포트로 가고, localhost:3000은 기본값이 아니어서 번호를 적는다]({{ site.baseurl }}/assets/images/lecture/practice/pt-default.png)

`https`의 기본값은 `443`, `http`는 `80`이다. 내 블로그에 요청을 보내 실제로 연결된 번호를 확인했다.

| 보낸 주소 | 연결된 포트 |
|---|---|
| `https://` 로 시작 | 443 |
| `http://` 로 시작 | 80, 그다음 다른 주소로 옮기라는 301 응답 |

주소에 `:443`을 직접 붙여도 브라우저는 그 번호를 지우고 보여 준다. 적으나 안 적으나 같은 곳이기 때문이다.

## Q2. 이 번호들은 누가 정했을까?

포트는 0번부터 65535번까지 있고, [IANA](https://www.iana.org/assignments/service-names-port-numbers/service-names-port-numbers.xhtml)가 범위를 나눠 관리한다.

| 범위 | 이름 | 예 |
|---|---|---|
| 0 ~ 1023 | 잘 알려진 포트 | 80, 443, 22 |
| 1024 ~ 49151 | 등록된 포트 | 3306, 5432, 8080 |
| 49152 ~ 65535 | 임시로 쓰는 포트 | 접속하는 쪽이 잠깐 빌린다 |

다만 `3000`이나 `5173`은 표준이라기보다 **도구가 정한 기본값**이다. 설정으로 바꿀 수 있어서, Spring MVC 실습에서는 `7777`로 서버를 띄우기도 했다.

```yaml
server:
  port: 7777
```

## Q3. 지금까지 어떤 번호를 만났을까?

![화면은 3000, 4000, 5173, 서버는 8080, 8081, 데이터베이스는 3306, 5432, 모니터링은 9090, 3100을 쓴다]({{ site.baseurl }}/assets/images/lecture/practice/pt-map.png)

| 포트 | 프로그램 | 어디서 썼나 |
|---|---|---|
| 3000 | Next.js, Grafana | 탄천런, 노스포, 모니터링 실습 |
| 3100 | Loki | 로그 모으기 실습 |
| 3306 | MySQL | 차곡, 스터디룸, JDBC·JPA 실습 |
| 4000 | Jekyll | 이 블로그의 로컬 화면 |
| 5173 | Vite | 차곡 화면 |
| 5432 | PostgreSQL | 탄천런 |
| 8080 | Tomcat, Spring Boot | 차곡, 부트허브, 서버 실습 |
| 9090 | Prometheus | 메트릭 모으기 실습 |

직접 다루지는 않았지만 문서에서 자주 보이는 번호도 있다. `22`는 SSH, `6379`는 Redis의 기본 포트다.

## Q4. 서비스 하나인데 왜 포트가 세 개일까?

차곡을 내 컴퓨터에서 켜면 프로그램 세 개가 따로 실행된다. 번호는 프로그램마다 하나씩 필요하다.

![브라우저는 5173의 Vite 개발 서버에 요청하고, api 요청은 8080의 Spring Boot로 넘어가 3306의 MySQL에서 조회한다]({{ site.baseurl }}/assets/images/lecture/practice/pt-chagok.png)

그런데 브라우저는 포트만 달라도 **다른 출처**로 본다. `localhost:5173` 화면이 `localhost:8080`에 직접 요청하면 CORS 설정이 필요하다. 차곡에서는 Vite가 `/api` 요청을 대신 넘기게 해서, 브라우저에게는 `5173` 하나만 보인다.

```js
proxy: {
  '/api': { target: 'http://localhost:8080', changeOrigin: true },
}
```

## Q5. 번호만 맞으면 대화가 될까?

MySQL이 켜진 `3306`에 웹 요청을 보내 봤다.

![curl로 localhost 3306에 요청하자 Received HTTP/0.9 when not allowed 오류가 나온 결과]({{ site.baseurl }}/assets/images/lecture/practice/pt-3306.png)

연결은 됐다. 하지만 돌아온 답이 HTTP가 아니라서 `curl`이 읽지 못했다. 포트는 **어느 문을 두드릴지**만 정하고, 문 안에서 쓰는 언어는 따로 맞아야 한다. 그래서 DB 주소는 `http://`가 아니라 `jdbc:mysql://`로 시작한다.

## Q6. 오류 메시지로 무엇을 구분할 수 있을까?

![첫 번째 서버는 3000에서 실행되고, 같은 번호로 또 켜면 EADDRINUSE, 아무도 없는 5999는 Failed to connect가 나온 결과]({{ site.baseurl }}/assets/images/lecture/practice/pt-err.png)

| 메시지 | 뜻 | 먼저 볼 것 |
|---|---|---|
| `address already in use` | 그 번호에 이미 누가 있다 | 누가 쓰고 있는지 |
| `Failed to connect` | 그 번호에 아무도 없다 | 서버를 켰는지, 번호가 맞는지 |

위의 표에서 Next.js와 Grafana는 둘 다 `3000`이다. 함께 켜려면 한쪽 번호를 바꿔야 한다.

그렇다고 아무 쪽이나 바꿀 수는 없었다. 탄천런은 소셜 로그인이 끝나고 돌아올 주소를 `localhost:3000`으로 등록해 두어서, 다른 번호로 켜면 등록한 주소와 어긋난다. **번호를 바꾸기 전에 그 번호를 기억하는 곳이 있는지** 봐야 한다.

## Q7. 관리용 포트는 왜 따로 나눴을까?

모니터링 실습에서는 API를 `8080`, 상태를 보여 주는 Actuator를 `8081`로 나눴다. 문이 다르면 밖에는 `8080`만 열고 `8081`은 안에서만 쓰게 할 수 있다. 데이터베이스도 마찬가지로, 사용자가 직접 두드릴 문이 아니라면 밖으로 열어 둘 이유가 없다.

## 정리

| 처음 질문 | 정리한 답 |
|---|---|
| 왜 어떤 주소에는 포트가 없을까? | https는 443, http는 80이라 생략한다 |
| 번호는 고정일까? | 대부분 기본값이고 설정으로 바꿀 수 있다 |
| 번호만 맞으면 될까? | 그 문에서 쓰는 언어(프로토콜)도 맞아야 한다 |
| 바꿀 때 무엇을 볼까? | 프록시, 로그인 복귀 주소처럼 번호를 적어 둔 곳 |

번호를 전부 외울 필요는 없었다. "이 번호에는 원래 누가 있지?"를 떠올릴 수 있으면 오류가 났을 때 어느 프로그램부터 볼지 정할 수 있다.

관리용 포트를 나눈 이야기는 [메트릭 글]({{ site.baseurl }}{% post_url 2026-12-23-actuator-metrics-k6-slo %})에, 9090과 3100을 실제로 연결한 과정은 [Prometheus·Grafana·Loki 설치 글]({{ site.baseurl }}{% post_url 2026-12-24-prometheus-grafana-loki-alert-setup %})에 있다.
