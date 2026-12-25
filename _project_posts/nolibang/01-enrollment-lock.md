---
title: "마지막 한 자리에 두 명이 신청하면? — 수강 신청과 잠금 순서"
description: "자격 확인보다 잠금을 먼저 잡도록 순서를 바꾼 이유와, 취소된 자리를 대기자에게 넘기는 방법을 정리했다."
date: 2026-11-09 21:00:00 +0900
project: nolibang
learningOrder: 20
mermaid: true
tags:
  - project
  - concurrency
  - mysql
  - transaction
  - jpa
---

놀이방에서 맡은 기능 중 하나가 수강 신청이다. 자리가 있으면 확정, 없으면 대기. 말로는 한 줄인데 **동시에 신청하는 상황**을 생각하자 질문이 이어졌다.

![정원이 마감된 강의 상세 화면. 신청 버튼 대신 대기 신청이 보인다]({{ site.baseurl }}/assets/images/nolibang/waitlist.png)

## Q1. 남은 자리를 확인하고 저장하면 되지 않을까?

혼자 신청할 때는 맞다. 둘이 동시에 오면 둘 다 "1자리 남음"을 본다.

```mermaid
sequenceDiagram
    participant A as 학습자 A
    participant DB as DB (남은 자리 1)
    participant B as 학습자 B
    A->>DB: 남은 자리는? → 1
    B->>DB: 남은 자리는? → 1
    A->>DB: 확정 저장
    B->>DB: 확정 저장
    Note over DB: 정원 초과
```

그래서 확인하기 전에 분반 행을 먼저 잠근다. 뒤에 온 사람은 앞사람이 끝날 때까지 기다린다.

```sql
SELECT * FROM course_sections
WHERE course_id = :courseId
ORDER BY section_no
FOR UPDATE
```

## Q2. 자격부터 확인하고 잠그면 안 될까?

처음 이슈에 적힌 순서가 그랬다. ① 신청 자격 확인 → ② 잠금. 자격이 없는 사람까지 잠금을 기다리게 할 필요가 없으니 자연스러워 보인다.

그런데 MySQL의 기본 격리 수준(REPEATABLE READ)에서는 문제가 된다. 트랜잭션 안에서 **처음 일반 조회를 한 순간의 데이터**를 계속 보기 때문이다.

```mermaid
sequenceDiagram
    participant A as 학습자 A
    participant DB as DB
    participant B as 학습자 B
    B->>DB: 자격 확인 (일반 조회)
    Note over B: 이 순간의 데이터가 고정됨
    A->>DB: 잠금 → 마지막 자리 확정 → 커밋
    B->>DB: 잠금 획득
    B->>DB: 남은 자리는? (일반 조회)
    Note over B: A의 확정이 보이지 않을 수 있음
```

잠금을 얻었어도 옛날 화면을 보고 있는 셈이다. 그래서 이슈와 다르게 **잠금을 가장 먼저** 잡고, 바꾼 이유를 PR의 리뷰 초점에 적었다.

```java
List<CourseSection> sections =
    courseSectionRepository.findByCourseIdForUpdate(courseId);  // ① 잠금
eligibilityPolicy.check(userId, courseId, sections);            // ② 자격
```

## Q3. 빈자리가 있으면 바로 확정해도 될까?

기다리는 사람이 있으면 안 된다. 3명이 대기 중인데 방금 온 사람이 빈자리를 가져가면 새치기다.

```mermaid
flowchart TD
    A[신청] --> B[분반 잠금]
    B --> C{자격이 있나?}
    C -->|아니오| X[거부]
    C -->|예| D{대기자가 있나?}
    D -->|예| W[대기열 맨 뒤]
    D -->|아니오| E{남은 자리가 있나?}
    E -->|아니오| W
    E -->|예| F[자리가 가장 많은 분반에 확정]
```

## Q4. 누군가 취소하면 누가 자리를 채울까?

취소와 대기자 확정을 **같은 트랜잭션**에 넣었다. 둘 중 하나만 반영되면 자리가 사라지거나 정원을 넘기 때문이다.

취소, 수료, 정원 증가처럼 자리가 생기는 곳은 여러 곳이다. 모두 같은 메서드 하나를 부르고, 그 메서드는 남은 자리가 있는 동안 1순위부터 확정한다. 자리 2개가 한꺼번에 생기면 1·2순위가 한 번씩 확정되는 것을 시험으로 확인했다.

## Q5. 잠금이 많아지면 서로 기다리다 멈추지 않을까?

그것이 교착(deadlock)이다. A는 분반을 잡고 신청을 기다리고, B는 신청을 잡고 분반을 기다리면 둘 다 끝나지 않는다.

**모든 흐름이 같은 순서로 잠그면** 이런 원이 생기지 않는다. 신청, 취소, 대기 취소 모두 분반 행을 먼저 잡도록 맞췄다.

## 정리

| 질문 | 답 |
|---|---|
| 동시에 오면? | 분반 행을 잠근다 |
| 언제 잠그나? | 아무것도 읽기 전에 |
| 대기자가 있으면? | 빈자리가 있어도 맨 뒤로 |
| 취소하면? | 같은 트랜잭션에서 1순위 확정 |

새로 쓴 시험 13개를 포함해 전체 62개가 통과했다. 다만 브라우저 두 개로 마지막 자리를 동시에 신청해 보는 수동 시험은 PR에 **"기록 예정"으로 남긴 채 끝났다.** 잠금 순서의 근거는 있지만, 실제 동시 요청으로 증명한 것은 아니라는 뜻이다.

작업은 [PR #28](https://github.com/Bug-girllim/Nolibang/pull/28)에 있다.
