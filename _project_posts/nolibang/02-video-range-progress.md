---
title: "영상을 중간부터 보려면 무엇이 필요할까? — Range 요청과 진도"
description: "없는 범위를 요청하면 416과 함께 약 6MB 본문이 오던 버그, 영상을 바꾸면 진도가 100%인데 미완료로 남던 버그를 고쳤다."
date: 2026-11-11 20:00:00 +0900
project: nolibang
learningOrder: 30
mermaid: true
tags:
  - project
  - http-range
  - video
  - spring-mvc
---

차시 영상을 붙이고 재생 막대를 가운데로 옮겨 봤다. 영상 재생에서는 단순히 파일을 내려보내는 것 말고도 필요한 것이 있었다.

![차시 영상 학습 화면. 영상 플레이어와 진도, 차시 목록이 보인다]({{ site.baseurl }}/assets/images/nolibang/lesson-video.png)

## Q1. 브라우저는 5분 지점을 어떻게 요청할까?

파일 전체가 아니라 필요한 부분만 달라고 한다. 이것이 Range 요청이다.

```mermaid
sequenceDiagram
    participant B as 브라우저
    participant S as 서버
    B->>S: Range: bytes=3000000-
    S-->>B: 206 Partial Content (그 부분만)
```

| 상태 코드 | 뜻 |
|---|---|
| 200 | 파일 전체 |
| 206 | 요청한 부분만 |
| 416 | 그런 범위는 없다 |

스프링에서는 컨트롤러가 `ResponseEntity<Resource>`를 돌려주면 206 처리를 해 준다. 27개 영상에서 200과 206을 확인하고, 받은 바이트가 원본과 같은지도 비교했다. ([PR #81](https://github.com/Bug-girllim/Nolibang/pull/81))

## Q2. 없는 범위를 달라고 하면?

파일 길이를 넘는 지점부터 요청해 봤다. 상태 코드는 416으로 맞게 왔는데 **본문에 영상 전체(약 6MB)가 함께 왔다.**

| 확인한 것 | 수정 전 | 수정 후 |
|---|---|---|
| 상태 코드 | 416 | 416 |
| 본문 | 파일 전체, 약 6MB | 0바이트 |

"그 범위는 없습니다"라고 답하면서 6MB를 보내고 있었던 것이다. 상태 코드만 봤다면 정상으로 지나쳤을 버그다.

```java
try {
    List<HttpRange> ranges = HttpRange.parseRanges(rangeHeader);
    HttpRange.toResourceRegions(ranges, resource);
    return null; // 정상 범위 → 스프링이 206을 만든다
} catch (IllegalArgumentException e) {
    return ResponseEntity.status(HttpStatus.REQUESTED_RANGE_NOT_SATISFIABLE)
            .header(HttpHeaders.CONTENT_RANGE, "bytes */" + resource.contentLength())
            .build(); // 본문 없음
}
```

스프링과 같은 규칙으로 먼저 판단하고, 잘못된 범위면 본문 없이 끝냈다.

## Q3. 끝으로 건너뛰면 다 본 걸까?

아니다. 놀이방은 **실제로 재생한 시간**이 영상 길이의 60% 이상이어야 완료로 본다.

| 상황 (600초 영상) | 결과 |
|---|---|
| 359초 재생 | 미완료 |
| 361초 재생 | 완료 |
| 190초를 건너뛰기 | 건너뛴 시간은 세지 않음 |
| 2배속 | 실제로 지난 시간만 셈 |

## Q4. 영상을 짧은 것으로 바꾸면?

여기서 이상한 화면이 나왔다. 10분 영상에서 150초를 본 학습자가 있는데, 강사가 2분짜리로 교체하면 **진도는 100%인데 완료는 아니었다.** 완료되지 않았으니 과제도 낼 수 없었다.

```mermaid
flowchart LR
    A["150초 시청<br/>600초 영상 = 25%"] --> B[120초 영상으로 교체]
    B --> C["150 / 120 → 100% 표시"]
    B --> D["완료 판정은 재생할 때만"]
    C --> E[100%인데 미완료]
    D --> E
```

완료 판정이 재생 중에만 일어나는 것이 원인이었다. 영상을 바꿀 때 재생 시간을 새 길이에 맞게 자르고, 60% 이상이면 그 자리에서 완료하도록 고쳤다.

## Q5. 저장하고 있는데 왜 처음부터 재생될까?

서버는 마지막 위치를 저장하고 있었다. 플레이어가 그 값을 쓰지 않았을 뿐이다. 이어보기를 추가하면서 두 가지 예외를 두었다.

| 마지막 위치 | 다시 열면 |
|---|---|
| 3초 미만 | 처음부터 |
| 끝나기 5초 전 이후 | 처음부터 |
| 그 사이 | 이어서 (처음부터 보기 버튼도 표시) |

끝에서 다시 열면 바로 끝나 버리기 때문이다.

## 정리

두 버그와 이어보기는 [PR #135](https://github.com/Bug-girllim/Nolibang/pull/135)에 있고, 이 시점의 전체 시험 455개가 통과했다.

영상이 재생된다는 것만 확인했다면 끝났을 기능이다. **범위 밖 요청, 영상 교체, 다시 열기**까지 해 보고 나서야 남은 문제가 보였다.
