---
layout: post
title: "Java 조건문 — 조건의 순서가 왜 중요할까? (if, switch, 단축 평가)"
description: "앞 조건에서 결과가 정해지면 뒤는 실행되지 않는다. 회원가입 검사를 예로 무엇을 먼저 확인할지 따져 봤다."
date: 2026-09-29 15:29:00 +0900
categories: backend
learningOrder: 30
mermaid: true
tags:
  - java
  - if
  - switch
  - scanner
  - short-circuit-evaluation
---

프로그램은 항상 모든 코드를 같은 순서로 실행하는 것은 아니다. 사용자의 입력값이나 현재 상태에 따라 어떤 코드는 실행하고, 어떤 코드는 실행하지 않아야 할 때가 있다. Java에서는 이런 흐름을 제어하기 위해 **조건문**을 사용한다.

이번 수업에서는 `if`와 `switch`로 흐름을 나누고, `Scanner`로 값을 입력받아 직접 조건을 판단해 보았다. 문법 자체는 짧았다. 그런데 `&&`와 <code>&#124;&#124;</code>가 모든 조건을 항상 확인하지는 않는다는 것을 배우면서, 조건을 **어떤 순서로** 쓰는지가 계속 눈에 들어왔다.

## Q1. 조건이 여러 개면 전부 확인할까?

`if`문은 조건식이 `true`이면 첫 번째 블록을, `false`이면 `else` 블록을 실행한다. `else`가 반드시 필요한 것은 아니다. 조건을 만족할 때만 실행하고 싶다면 `if`만 쓸 수도 있다.

```java
if (age >= 20) {
    System.out.println("성인입니다.");
}
```

조건이 여러 개라면 `else if`로 이어 쓴다.

```java
int score = 95;
if (score >= 90) {
    System.out.println("A 등급입니다!");
} else if (score >= 80) {
    System.out.println("B 등급입니다!");
} else if (score >= 70) {
    System.out.println("C 등급..?");
} else {
    System.out.println("재수강 확정!");
}
```

95점은 80점 이상이기도 하고 70점 이상이기도 하다. 그래도 A만 출력된다. 위에서부터 확인하다가 **처음으로 `true`가 된 블록**을 실행하고 조건문을 빠져나가기 때문이다. `>= 70`을 맨 위로 올리면 95점도 C가 되니, 여기서부터 이미 순서가 결과를 바꾼다.

## Q2. 미리 적어 둔 값이 아니라 입력한 값으로 판단하려면?

위 코드의 `score`는 프로그램 안에 미리 작성된 값이다. 사용자가 입력한 값에 따라 결과를 다르게 만들려면 콘솔에서 값을 받아야 한다. 이때 쓰는 클래스가 `Scanner`다.

```java
Scanner sc = new Scanner(System.in);
int age = sc.nextInt();
```

각각의 역할을 나누어 보면 다음과 같다.

| 코드 | 역할 |
|---|---|
| `Scanner` | 입력을 처리하기 위한 클래스 |
| `sc` | 생성한 Scanner 객체를 참조하는 변수 |
| `System.in` | 콘솔을 통한 입력 |
| `nextInt()` | 입력값을 `int` 형태로 읽음 |
| `age` | 입력받은 정수를 저장하는 변수 |

수업에서는 이 값으로 할인율을 계산했다. 13세 미만이면 청소년 할인 50%, 65세 이상이면 노약자 할인 30%, 그 외에는 할인이 없다.

```mermaid
flowchart TD
    A[나이 입력] --> B{"age < 13"}
    B -->|true| C["50% 할인"]
    B -->|false| D{"age >= 65"}
    D -->|true| E["30% 할인"]
    D -->|false| F[할인 없음]
```

```java
import java.util.Scanner;

public class Application {
    public static void main(String[] args) {

        Scanner sc = new Scanner(System.in);

        System.out.print("나이를 입력하세요: ");
        int age = sc.nextInt();

        double discountRate;

        if (age < 13) {
            discountRate = 0.5;
        } else if (age >= 65) {
            discountRate = 0.3;
        } else {
            discountRate = 0.0;
        }

        System.out.println("나이: " + age);
        System.out.println("할인율: " + (discountRate * 100) + "%");
    }
}
```

같은 코드인데 입력값에 따라 조건식의 결과가 달라지고, 실행되는 코드도 달라진다. 이것이 조건문을 이용한 **분기**다.

## Q3. 그럼 딱 13살은 할인을 받을까?

조건이 "13세 **미만**"이므로 받지 못한다. 경계에 있는 나이를 실제로 넣어 보면 이렇게 나온다.

| 입력 | 할인율 |
|---|---|
| 12 | 50.0% |
| 13 | 0.0% |
| 64 | 0.0% |
| 65 | 30.0% |

`<`를 `<=`로 바꾸기만 해도 13살의 결과가 달라진다.

## Q4. 조건 두 개를 모두 만족해야 한다면?

조건 하나만으로 판단하기 어려울 때는 `&&`로 묶는다. `A && B`는 A와 B가 **모두 `true`일 때만 `true`**다.

| A | B | A && B |
|---|---|---|
| true | true | true |
| true | false | false |
| false | true | false |
| false | false | false |

수업에서는 회원가입을 예로 들었다. 아이디 중복 검사(A)와 비밀번호 조건 검사(B)를 모두 통과해야 가입할 수 있다면 이렇게 표현한다.

```java
if (A && B) {
    System.out.println("회원가입 성공");
} else {
    System.out.println("회원가입 실패");
}
```

여기까지는 두 조건을 묶는 문법이다. 그런데 표를 다시 보면 A가 `false`인 두 줄은 B가 무엇이든 결과가 `false`다. 그렇다면 B는 볼 필요가 있을까?

## Q5. 결과가 이미 정해졌는데 나머지도 확인할까?

확인하지 않는다. 결과가 이미 결정되었다면 이후 조건을 평가하지 않는 방식을 **단축 평가(short-circuit evaluation)**라고 한다.

```java
if (false && someMethod()) {
    // someMethod()는 실행되지 않는다
}
```

<code>&#124;&#124;</code>(OR)는 반대다. 둘 중 하나라도 `true`이면 `true`이므로, 왼쪽이 이미 `true`면 오른쪽을 확인할 필요가 없다.

| 연산자 | 결과가 확정되는 경우 | 오른쪽 조건 |
|---|---|---|
| `A && B` | A가 `false` | 평가하지 않음 |
| <code>A &#124;&#124; B</code> | A가 `true` | 평가하지 않음 |

## Q6. 그렇다면 회원가입 검사는 무엇부터 해야 할까?

수업에서는 두 검사에 걸리는 시간을 이렇게 가정하고 순서를 생각해 보았다.

| 검사 | 걸리는 시간 (가정) |
|---|---|
| A. 아이디 중복 확인 | 1분 |
| B. 비밀번호 조건 확인 | 0.5초 |

`A && B`로 쓰면 비밀번호가 조건에 맞지 않는 사람도 1분을 기다린 뒤에야 실패를 안다. `B && A`로 쓰면 0.5초 만에 실패가 정해지고, 뒤의 비싼 작업은 실행하지 않아도 된다.

```mermaid
flowchart LR
    A["비밀번호 확인 (0.5초)"] -->|false| X[바로 실패]
    A -->|true| B["아이디 확인 (1분)"]
    B --> R[결과]
```

그렇다고 빠른 조건을 무조건 앞에 두면 되는 것은 아니다. 실제 코드에서는 **실행 시간만 보고** 순서를 정하지 않는다. 조건 사이에 의존 관계가 있는지, 메서드 호출에 부수 효과가 있는지, 코드의 의미와 가독성은 어떤지도 함께 고려해야 한다. 오른쪽 조건은 아예 실행되지 않을 수도 있기 때문이다.

## Q7. 순서를 바꾸면 정말 빨라지는지 잴 수 있을까?

수업 실습에는 `System.nanoTime()`으로 두 코드의 시간을 재는 예제도 있었다. 글을 정리하며 다시 실행하니 이런 결과가 나왔다.

| 조건 (age = 25) | 출력 | 시간 (3번 실행) |
|---|---|---|
| `age <= 19` | 할인 불가 | 1700~2000ns |
| `age > 19` | **학생 할인 가능** | 1000~1300ns |

시간은 줄었지만 **같은 25살인데 출력이 반대**다. 조건을 뒤집으면서 안쪽 문구를 바꾸지 않은 코드였다. 게다가 두 코드 모두 비교는 한 번뿐이라, 이 차이만으로 "어떤 조건을 먼저 볼까"의 효과를 말하기는 어렵다. 단축 평가는 Q6처럼 **뒤의 일이 아예 실행되지 않는 것**으로 이해하는 편이 맞았다.

## Q8. else if가 길어지면 switch로 바꾸면 될까?

조건이 많아지면 `if - else if - else`가 길어질 수 있고, 이때 상황에 따라 `switch`를 쓴다. 하지만 `switch`는 `if`를 무조건 대신하는 문법이 아니다. **하나의 식에서 나온 값을 여러 경우와 비교하는 상황**에서 쓰기 좋다.

```java
int menu = 2;

switch (menu) {
    case 1:
        System.out.println("아메리카노");
        break;
    case 2:
        System.out.println("카페라떼");
        break;
    case 3:
        System.out.println("바닐라라떼");
        break;
    default:
        System.out.println("없는 메뉴입니다.");
}
```

`menu`가 2이므로 `case 1`은 지나가고 `case 2`에서 `카페라떼`를 출력한 뒤, `break`를 만나 `switch`를 끝낸다. `default`는 어떤 `case`에도 해당하지 않을 때 실행되므로 `if`문의 마지막 `else`와 비슷하다.

둘을 비교하면 이렇게 나눌 수 있다.

| 하려는 일 | 예 | 어울리는 문법 |
|---|---|---|
| 범위 비교, 여러 논리 조건 조합 | `age < 13`, `idValid && passwordValid` | `if` |
| 하나의 값을 여러 경우와 비교 | `menu`가 1, 2, 3 | `switch` |

## Q9. break를 빼면 어떻게 될까?

`case`마다 `break`를 쓰는 것이 번거로워 보이지만, 빼면 결과가 달라진다.

```java
int num = 1;

switch (num) {
    case 1:
        System.out.println("1");
    case 2:
        System.out.println("2");
}
```

`num`은 1인데 `1`과 `2`가 모두 출력된다. `case 1`에 진입한 뒤 `break`가 없어서 다음 `case`의 코드까지 이어진 것이다. 이를 **fall-through**라고 한다. 그래서 기본적인 `switch`문을 작성할 때는 어디에서 분기를 끝낼 것인지 확인해야 한다.

## 정리

| 질문 | 답 |
|---|---|
| 조건이 여러 개면? | 위에서부터 보고 처음 `true`인 블록만 실행 |
| `&&`와 <code>&#124;&#124;</code>는? | 왼쪽에서 결과가 정해지면 오른쪽은 평가하지 않음 |
| 검사 순서는? | 빨리 끝낼 수 있는 것을 앞에, 단 의존 관계와 부수 효과도 확인 |
| `if`와 `switch`는? | 범위와 조합은 `if`, 값 하나의 비교는 `switch` |

문법으로만 외우기보다는 **조건을 확인하고, 실행할 길을 선택한다**는 흐름으로 이해하려고 한다. 다음에는 같은 코드를 여러 번 실행해야 할 때 사용하는 [반복문]({{ site.baseurl }}{% post_url 2026-09-29-java-loops-for-while-do-while %})으로 이어진다.
