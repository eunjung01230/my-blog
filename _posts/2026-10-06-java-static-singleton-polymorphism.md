---
layout: post
title: "똑같이 bark()를 불렀는데 왜 다르게 울까? — static, 싱글톤, 상속과 다형성"
description: "static을 공책과 칠판에 비유해 정리하고, Lazy 싱글톤을 32개 스레드로 불러 객체가 2개 생기는 경우를 확인했다."
date: 2026-10-06 21:30:00 +0900
categories: backend
learningOrder: 80
tags:
  - java
  - static
  - singleton
  - inheritance
  - polymorphism
---

10월 6일은 하루에 `static`부터 다형성까지 나갔다. `static`은 수업 코드와 별개로 연습 파일을 만들어 경우를 나눠 돌려 봤다. 그 파일에 적은 비유가 **공책과 칠판**이다.

## Q1. 객체를 새로 만들었는데 왜 값이 남아 있을까?

![일반 필드는 a, b, c가 각자 1을 갖고 static 필드는 하나를 공유해 3이 된다]({{ site.baseurl }}/assets/images/lecture/java/fig-static.png)

![새 객체 st2에서 일반 변수는 0이지만 static 변수는 1로 남아 있다]({{ site.baseurl }}/assets/images/lecture/java/run-static.png)

일반 필드는 객체마다 하나씩 받는 공책이고, `static` 필드는 교실에 하나뿐인 칠판이다. 새 학생이 와도 칠판의 글씨는 그대로다.

## Q2. static 메서드에서 this를 쓰면?

![static 메서드에서 this를 쓰자 non-static variable this cannot be referenced 오류가 났다]({{ site.baseurl }}/assets/images/lecture/java/run-this.png)

`this`는 "나 자신"인데, `static` 메서드는 **객체가 하나도 없어도** 부를 수 있다. 가리킬 "나"가 없으니 오류가 나는 것이 맞다.

## Q3. 객체를 딱 하나만 만들게 하려면?

생성자를 `private`으로 막고, 만들어 둔 하나를 돌려주면 된다. 리모컨 하나를 온 가족이 쓰는 것과 같다.

```java
public class LazySingleton {
    private static LazySingleton lazy;
    private LazySingleton() {}

    public static LazySingleton getInstance() {
        if (lazy == null) {
            lazy = new LazySingleton();
        }
        return lazy;
    }
}
```

![Eager는 클래스가 준비될 때 미리, Lazy는 처음 부를 때 만든다]({{ site.baseurl }}/assets/images/lecture/java/fig-singleton.png)

처음에는 `static`이 "프로그램 시작 때 전부" 만들어진다고 적었는데, 정확히는 **그 클래스가 처음 쓰일 때** 준비된다. 그래서 Eager도 시작을 크게 늦추지는 않는다.

## Q4. Lazy는 정말 하나만 만들까?

글을 쓰며 32개 스레드로 동시에 불러 봤다.

![여섯 번 실행 중 두 번은 객체가 2개 만들어졌다]({{ site.baseurl }}/assets/images/lecture/java/run-race.png)

![두 스레드가 모두 null을 확인한 뒤 각각 new를 실행한다]({{ site.baseurl }}/assets/images/lecture/java/fig-race.png)

여섯 번 중 두 번은 객체가 **둘**이었다. 늘 그런 것이 아니라 가끔 그래서 더 찾기 어렵다. 혼자 실행할 때 맞는 코드가 여럿이 실행할 때도 맞는 것은 아니다.

## Q5. 상속은 무엇을 물려받을까?

경찰차는 자동차다. 그래서 `Car`의 `stop()`은 다시 쓰지 않고 물려받고, `run()`과 `soundHorn()`만 다르게 바꿨다.

```java
public class CapsCar extends Car {
    @Override
    public void run() {
        System.out.println("경찰차는 삐용삐용~~하면서 달립니다!!");
    }
}
```

그런데 달리는 경찰차에게 달리는 중인지 물어보니 이상한 답이 나왔다.

![경찰차가 달린다고 출력했지만 isRunning은 false다]({{ site.baseurl }}/assets/images/lecture/java/run-police.png)

부모의 `run()`에는 `runningStatus = true`가 있었다. 재정의하면서 `super.run()`을 주석으로 막아 두어 그 줄도 함께 사라진 것이다. 오버라이딩은 **덧붙이기가 아니라 바꿔치기**다. 부모가 하던 일이 필요하면 `super`로 직접 불러야 한다.

## Q6. 타입은 Animal인데 왜 너구리처럼 울까?

![Animal 타입으로 bark를 부르면 실제 객체인 Raccoon과 Koala가 각자 다르게 답한다]({{ site.baseurl }}/assets/images/lecture/java/fig-poly.png)

```java
Animal a1 = new Raccoon();
a1.bark();              // 너굴너굴 너굴맨...
// a1.bite();           // 컴파일 오류 : Animal에는 bite가 없다
((Raccoon) a1).bite();  // 너구리로 다시 부르면 가능
```

"너구리는 동물이다"는 맞지만 "동물은 너구리다"는 틀리다. 그래서 부모 타입 변수에 자식은 들어가고, 반대는 안 된다.

## Q7. 인터페이스는 상속과 무엇이 다를까?

| | 상속 (`extends`) | 인터페이스 (`implements`) |
|------|------|------|
| 관계 | ~이다 (경찰차는 차다) | ~할 수 있다 |
| 주는 것 | 만들어진 기능 | 지켜야 할 약속 |
| 안 지키면 | 부모 것을 쓴다 | 컴파일 오류 |

실습 주석에는 "인터페이스는 구현부가 있는 메서드를 못 쓴다"고 적었는데, Java 8부터는 `default` 메서드로 쓸 수 있다. 다만 기본 역할이 **약속**이라는 점은 같다.

## 정리

| 질문 | 답 |
|------|------|
| `static`은? | 객체가 아니라 클래스에 하나 |
| 싱글톤에서 조심할 것은? | 동시에 부르는 경우 |
| 오버라이딩하면 부모 코드는? | `super`로 부르지 않으면 실행되지 않는다 |
| 다형성의 쓸모는? | 부르는 쪽을 고치지 않고 종류를 늘린다 |

다음에는 이 다형성이 매일 쓰는 `List`에 어떻게 들어 있는지 본다. → [배열이 있는데 왜 List를 쓸까?]({{ site.baseurl }}{% post_url 2026-10-08-java-generic-collection %})
