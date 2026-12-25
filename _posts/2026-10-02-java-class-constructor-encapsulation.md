---
layout: post
title: "체력이 -5500인 몬스터를 어떻게 막을까? — 클래스, 생성자, 캡슐화"
description: "검사 메서드를 만들어도 필드가 열려 있으면 소용없었다. private으로 막고, 풍선 싸움 게임에서 객체마다 책임을 나눴다."
date: 2026-10-02 21:30:00 +0900
categories: backend
learningOrder: 70
tags:
  - java
  - class
  - constructor
  - encapsulation
  - oop
---

회원 한 명에게는 아이디, 이름, 나이, 취미가 있다. [배열]({{ site.baseurl }}{% post_url 2026-10-01-java-string-array-reference %})은 같은 자료형만 묶을 수 있어서 이 정보를 한 변수에 담지 못한다. 여기서 클래스가 나왔다.

## Q1. 클래스는 무엇을 해결했을까?

![배열은 같은 자료형만, Member 클래스는 String과 int와 배열을 한 묶음으로 담는다]({{ site.baseurl }}/assets/images/lecture/java/fig-class.png)

```java
public class Member {
    String id;
    String name;
    int age;
    String[] hobby;
}
```

(필드는 일부만 옮겼다.) 클래스는 **내가 만든 자료형**이다. 회원을 메서드에 넘길 때 값 여섯 개 대신 `Member` 하나면 된다. 돌려줄 때도 마찬가지다.

## Q2. new Member()의 괄호는 왜 있을까?

필기에 `Member member = new Member();`를 적고 "여기에 뭐 들어감? 메서드 호출할 때만 소괄호?"라고 써 두었다. 맞았다. **생성자를 호출하는 괄호**였다.

![new가 자리를 만들고 기본값이 채워진 뒤 생성자가 값을 넣고 주소가 변수에 대입된다]({{ site.baseurl }}/assets/images/lecture/java/fig-constructor.png)

```java
public Member(String id, String name, int age) {
    this.id = id;        // this.id = 내 필드, id = 받은 값
    this.name = name;
    this.age = age;
}
```

주의할 점이 하나 있다. 생성자를 하나라도 직접 쓰면 컴파일러는 기본 생성자 `Member()`를 만들어 주지 않는다. 둘 다 필요하면 둘 다 써야 한다.

## Q3. 필드에 바로 넣으면 안 될까?

몬스터의 체력에 `-200`을 넣어 봤다. 아무 문제 없이 들어갔다. 그래서 검사하는 메서드를 만들었다.

```java
public void setHp(int hp) {
    if (hp >= 0) {
        this.hp = hp;
    } else {
        this.hp = 0;     // 잘못된 값이면 0으로
    }
}
```

막은 것처럼 보이지만 필드는 그대로 열려 있었다.

![setHp로는 0이 되었지만 필드에 직접 넣자 체력이 -5500이 되었다]({{ site.baseurl }}/assets/images/lecture/java/run-encap.png)

![필드 직접 접근, setHp 검사, private의 세 단계]({{ site.baseurl }}/assets/images/lecture/java/fig-encap.png)

문에 경비를 세워도 옆문이 열려 있으면 소용없다. `private`을 붙이니 `monster3.hp = -5500`은 **컴파일조차 되지 않았다.**

## Q4. 캡슐화는 값을 지키기만 할까?

하나 더 있다. `name`을 `kinds`로 바꿨을 때, 필드를 직접 쓰던 곳은 전부 빨간 줄이 생겼다. `setName()`을 거치던 곳은 멀쩡했다.

| | 필드 직접 접근 | 메서드로 접근 |
|------|------|------|
| 잘못된 값 | 그대로 들어감 | 검사할 수 있음 |
| 필드 이름 변경 | 쓰는 곳마다 수정 | 클래스 안만 수정 |

## Q5. 클래스가 여러 개면 일을 어떻게 나눌까?

같은 날 콘솔 풍선 싸움 게임을 만들었다. 요구사항 문장에서 **은/는, 이/가 앞의 단어**를 찾으니 클래스 후보가 나왔다. "플레이어가 상승하면", "풍선이 터지면" 같은 식이다.

![Application은 입력, Game은 턴과 승패, Player는 공격 판단, Balloon은 높이와 개수 변경을 맡는다]({{ site.baseurl }}/assets/images/lecture/java/fig-game.png)

공격하는 부분만 줄여서 옮기면 이렇다.

```java
public void attack(Player enemy) {
    if (balloon.getHeight() == 0) {
        System.out.println("땅에서는 공격할 수 없습니다. 먼저 하늘로 떠올라야 합니다.");
    } else if (balloon.getHeight() < enemy.getBalloon().getHeight()) {
        ...
    } else {
        enemy.getBalloon().pop();    // 터지는 일은 풍선에게 시킨다
    }
}
```

`Player`는 상대의 풍선 개수를 직접 줄이지 않는다. "터져라"라고 시키기만 한다. 0개일 때 추락하는 규칙은 `Balloon`이 안다.

![1P가 공격해 2P의 마지막 풍선이 터지고 1P가 승자로 출력된 게임 화면]({{ site.baseurl }}/assets/images/lecture/java/run-game.png)

개수가 이상하면 `Balloon`만 보면 된다. `private`을 배우고 바로 이어서 만드니, 숨기는 이유가 **책임을 한곳에 두기 위해서**라는 것이 보였다.

## 정리

| 도구 | 하는 일 |
|------|------|
| 클래스 | 서로 다른 값을 하나로 묶는다 |
| 생성자 | 만들 때 값을 채운다 |
| `private` + 메서드 | 정해진 길로만 바꾸게 한다 |
| 객체 나누기 | 자기 값은 자기가 바꾼다 |

다음 글에서는 객체를 만들지 않아도 쓰는 `static`과, 비슷한 클래스를 묶는 방법을 다룬다. → [너구리에게 bark()를 시키면]({{ site.baseurl }}{% post_url 2026-10-06-java-static-singleton-polymorphism %})
