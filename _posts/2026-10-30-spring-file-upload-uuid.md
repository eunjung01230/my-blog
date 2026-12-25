---
layout: post
title: "같은 이름의 파일을 올리면 덮어써질까? — 파일 업로드와 UUID 파일명"
description: "UUID로 새 이름을 지어 파일이 덮어써지지 않게 하고, 여러 개 중 일부만 저장되면 앞서 저장한 파일을 직접 지우게 했다."
date: 2026-10-30 20:00:00 +0900
categories: backend
learningOrder: 260
tags:
  - spring-mvc
  - file-upload
  - multipart
  - uuid
---

10월 30일 실습은 파일 업로드였다. 두 사람이 똑같이 `스크린샷.png`를 올리면 어떻게 될지가 출발 질문이었다.

## Q1. 글자가 아닌 파일은 어떻게 보낼까?

폼에 한 가지를 더 적어야 한다.

```html
<form action="single-file" method="post" enctype="multipart/form-data">
    <input type="file" name="singleFile">
    <input type="text" name="description">
</form>
```

`enctype`이 없으면 파일 내용이 아니라 파일 이름만 간다. 서버에서는 `MultipartFile`로 받는다.

```java
@PostMapping("single-file")
public ModelAndView single(@RequestParam MultipartFile singleFile,
                           @RequestParam String description, ModelAndView mv)
```

크기 제한은 `application.yaml`에 적었다.

| 설정 | 실습 값 | 뜻 |
|---|---|---|
| `max-file-size` | 200MB | 파일 하나의 최대 크기 |
| `max-request-size` | 1000MB | 요청 한 번에 담을 수 있는 전체 크기 |
| `file.upload-dir` | `./uploads` | 내가 만든 설정. `@Value("${file.upload-dir}")`로 꺼냈다 |

## Q2. 이름이 겹치면?

원래 이름 그대로 저장하면 나중 파일이 앞 파일을 덮는다. 그래서 이름을 새로 지었다.

![test.PNG에서 확장자만 떼어 소문자로 바꾸고 UUID를 붙여 새 이름으로 저장하는 과정]({{ site.baseurl }}/assets/images/lecture/spring-mvc/fig-upload.png)

```java
String originName = file.getOriginalFilename();                                    // test.PNG
String ext = originName.substring(originName.lastIndexOf(".")).toLowerCase();      // .png
String savedName = UUID.randomUUID().toString() + ext;                             // f93d175e-….png
```

`lastIndexOf(".")`는 **마지막 점의 위치**다. 처음에는 "점을 만나면 잘라 버리겠어"라고 외웠는데, 앞에서부터가 아니라 뒤에서부터 찾는다는 점이 중요했다. `my.photo.png`에서 앞의 점을 쓰면 `.photo.png`가 된다.

원래 이름은 버리지 않고 `FileDTO`에 저장한 이름과 함께 담았다. 사용자에게는 원래 이름을 보여 줘야 하기 때문이다.

## Q3. 저장은 됐는데 왜 화면에 안 나올까?

파일은 서버의 `./uploads` 폴더에 있고, 브라우저는 폴더가 아니라 **주소**로 요청한다. 둘을 이어 주는 설정이 필요했다.

```java
@Override
public void addResourceHandlers(ResourceHandlerRegistry registry) {
    registry.addResourceHandler("/uploads/**")
            .addResourceLocations("file:" + uploadDir + "/");
}
```

연결하고 나니 올린 그림이 나왔다.

![업로드한 파란 원 그림이 결과 페이지에 표시된 화면]({{ site.baseurl }}/assets/images/lecture/spring-mvc/web-upload.png)

## Q4. 그런데 "파일 업로드 성공!!"은 어디로 갔을까?

그림은 나왔는데 성공 문구가 없다. 글을 쓰면서 캡처를 보다가 발견했다. 원인은 이름 한 글자였다.

| 위치 | 코드 |
|---|---|
| Controller | `mv.addObject("message", "파일 업로드 성공!!")` |
| 화면 | `<h3 th:text="${messages}"></h3>` |

`message`를 담고 `messages`를 꺼냈다. 오류가 나지 않고 **빈칸으로 나와서** 모르고 지나갔다. [28일 글]({{ site.baseurl }}{% post_url 2026-10-28-spring-mvc-request-to-controller %})에서 "이름 일치가 제일 중요"라고 적었던 문제가 여기서는 조용히 일어난 것이다. 400이나 500은 눈에 보이지만, 이런 실수는 화면을 직접 확인해야 보인다.

## Q5. 다섯 개 중 네 개만 저장되면?

여러 파일을 올릴 때는 중간에 실패하는 경우를 생각해야 했다.

![다섯 개 중 네 개가 저장되고 하나가 실패하면 저장된 네 개를 다시 삭제한다]({{ site.baseurl }}/assets/images/lecture/spring-mvc/fig-multi-rollback.png)

```java
} catch (Exception e) {
    for (FileDTO file : files) {
        new File(new File(uploadDir).getAbsoluteFile(), file.getSavedName()).delete();
    }
    mv.addObject("message", "멀티 파일 업로드 실패!");
}
```

DB의 rollback처럼 동작하도록 **앞에서 저장한 파일을 직접 지웠다.** 파일 저장은 DB 트랜잭션이 되돌려 주지 않는다.

## 정리

| 걱정 | 실습에서 한 대비 |
|---|---|
| 이름이 겹친다 | UUID로 새 이름을 만든다 |
| `.PNG`, `.png`가 섞인다 | 소문자로 통일한다 |
| 저장 폴더가 없다 | `mkdirs()`로 만든다 |
| 일부만 저장된다 | 실패하면 앞의 파일을 지운다 |

실습 화면에는 "이 방식은 추후 권장하지 않는다"는 안내도 있었다. 서버 폴더에 저장하면 서버를 새로 배포하거나 여러 대로 늘릴 때 파일을 함께 옮겨야 한다. 이번에는 업로드의 흐름을 이해하는 데 집중했다.
