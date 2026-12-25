---
layout: post
title: "실패도 다 같은 실패일까? — REST API와 상태 코드, 그리고 DTO 하나로 버틴 결과"
description: "공연 예매 API를 직접 호출해 보니, 예시대로 보낸 요청의 400 오류와 비밀번호 노출은 요청과 응답을 DTO 하나로 처리한 탓이었다."
date: 2026-12-15 21:00:00 +0900
categories: backend
learningOrder: 292
tags:
  - spring
  - rest-api
  - http-status
  - swagger
  - dto
---

12월 15일 수업 필기는 세 줄이다. "key-value가 제일 중요함", "자동으로 들어가려면 무조건 같아야 함", "`@Controller` → `@RestController`". 짧지만, 공연 예매 API를 만들어 보면 이 세 줄이 왜 중요한지 전부 만나게 된다.

## Q1. @Controller와 무엇이 다를까?

![@Controller는 이름을 돌려줘 서버가 HTML을 만들고, @RestController는 객체를 돌려줘 JSON이 나간다]({{ site.baseurl }}/assets/images/lecture/rest-api/fig-view-json.png)

[Spring MVC 때]({{ site.baseurl }}{% post_url 2026-10-28-spring-mvc-request-to-controller %})는 화면 이름을 돌려줬다. 이번에는 데이터만 돌려주고, 화면은 프론트가 만든다.

![Swagger 화면에 예매 조회, 변경, 취소, 예매하기 다섯 개 API가 나열되어 있다]({{ site.baseurl }}/assets/images/lecture/rest-api/web-swagger.png)

주소에는 동사가 없다. **무엇을**은 주소(`/reservations`)가, **어떻게**는 메서드(GET·POST·PUT·DELETE)가 말한다.

## Q2. 실패하면 전부 500이면 안 될까?

처음 생각하면 "안 됐다"는 사실만 알리면 될 것 같다. 그런데 프론트는 상태 코드를 보고 **어떤 화면을 띄울지** 정한다.

![201은 완료 화면, 409는 이미 선택된 좌석 안내, 404는 내역 없음, 500은 잠시 후 재시도 안내로 이어진다]({{ site.baseurl }}/assets/images/lecture/rest-api/fig-status.png)

없는 예매 번호를 `.toList().get(0)`으로 꺼내면 `IndexOutOfBoundsException`이 나서 500이 된다. 그래서 `Optional`로 받아 404로 바꿨다.

```java
Optional<ReservationDTO> foundReservation = findReservation(reservationNo);

if (foundReservation.isEmpty()) {
    return ResponseEntity
            .status(HttpStatus.NOT_FOUND)
            .body(new ResponseMessage(404, reservationNo + "번 예매 내역은 존재하지 않습니다.", null));
}
```

같은 좌석을 두 번 예매하면 두 번째는 409다.

![첫 예매는 201과 Location 헤더를, 같은 좌석의 두 번째 예매는 409를 응답했다]({{ site.baseurl }}/assets/images/lecture/rest-api/run-409.png)

| 하려는 일 | 성공 | 실패 |
|------|------|------|
| 조회 | 200 | 404 |
| 예매 | 201 + `Location` | 409 (이미 팔린 좌석) |
| 좌석 변경 | 200 | 404, 409 |
| 취소 | 204 (본문 없음) | 404 |

## Q3. key 이름이 다르면 오류가 날까?

나지 않는다. 그래서 더 위험하다. `seat`를 `seatNo`로 보내 봤다.

![seatNo로 보내자 201 성공이 나왔지만 서버가 받은 seat 값은 null이다]({{ site.baseurl }}/assets/images/lecture/rest-api/run-key.png)

**좌석 없는 예매가 성공**했다. "무조건 같아야 함"이라는 필기는 오류를 피하려는 말이 아니라, 오류조차 안 나기 때문에 필요한 약속이었다. 약속이 깨진 것을 서버가 알아채려면 `@NotBlank` 같은 검증이 있어야 하는데, 이 실습에는 없다.

## Q4. 문서대로 보냈는데 왜 400이 나올까?

글을 쓰며 Swagger의 예시 값을 그대로 실행해 봤다. 문서에는 "`no`는 서버가 채우므로 보내지 않는다"고 적었다.

![Swagger에서 예시 그대로 실행하자 400 Bad Request가 나온 화면]({{ site.baseurl }}/assets/images/lecture/rest-api/web-swagger-400.png)

Controller 안에는 "동작하니?"를 찍는 줄이 있는데 이것도 나오지 않았다. 서버 로그에 이유가 있었다.

![null을 int 타입에 넣을 수 없다는 JSON parse error 로그]({{ site.baseurl }}/assets/images/lecture/rest-api/run-400.png)

![JSON에 no가 없어 Jackson이 int에 null을 넣지 못하고, Controller는 호출되지 않았다]({{ site.baseurl }}/assets/images/lecture/rest-api/fig-400.png)

`no`가 `int`라서 생긴 일이다. `fail-on-null-for-primitives` 설정을 끄니 같은 요청이 201로 통과했다. 하지만 설정을 끄는 것은 증상만 없애는 방법이다. 보낼 필요가 없는 값이 요청 DTO에 있는 것이 원인이다.

## Q5. PUT으로 좌석만 바꾸면?

![좌석만 보냈더니 200 성공과 함께 이름과 비밀번호가 null로 바뀌었다]({{ site.baseurl }}/assets/images/lecture/rest-api/run-put.png)

이름과 비밀번호가 지워졌다. PUT은 **보낸 값으로 전체를 바꾸는** 메서드라서, 빠진 값도 "비운다"로 받아들인다. 일부만 바꾸려면 PATCH로 나누거나 화면에서 전체 값을 함께 보내야 한다.

## Q6. 세 문제의 공통점은?

![요청에는 seat, name, pwd가 필요하고 응답에는 no, reservedAt, seat, name이 필요하며 pwd는 응답에 없어야 한다]({{ site.baseurl }}/assets/images/lecture/rest-api/fig-dto.png)

`ReservationDTO` 하나로 요청과 응답을 모두 처리한 것이다. 조회 응답을 다시 보니 비회원 확인용 비밀번호 `pwd`까지 그대로 나가고 있었다. 요청용과 응답용 DTO를 나누면 `no`는 요청에서 사라지고 `pwd`는 응답에서 사라진다.

## 정리

| 질문 | 답 |
|------|------|
| 상태 코드는 누구를 위한 것인가? | 다음 화면을 정해야 하는 프론트 |
| key가 다르면? | 오류 없이 `null`이 들어간다 |
| 요청이 Controller에 안 닿으면? | JSON을 객체로 바꾸는 단계부터 본다 |
| DTO는 왜 나누나? | 받을 값과 보여 줄 값이 다르다 |

다음에는 결제 하나가 수강 승인과 알림까지 끌고 다니는 문제를 다룬다. → [결제가 알림까지 알아야 할까?]({{ site.baseurl }}{% post_url 2026-12-17-spring-event-transactional-event-listener %})
