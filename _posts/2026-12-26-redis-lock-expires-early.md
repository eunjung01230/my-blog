---
layout: post
title: "Redis - 작업보다 락이 먼저 끝나면 무슨 일이 생길까?"
description: "락에 유효시간을 두면 서버가 죽어도 풀린다. 그런데 살아 있는 작업의 락까지 풀리면 어떻게 될까?"
date: 2026-12-26 11:02:00 +0900
sourceDate: [2016-02-08]
categories: case-studies
kind: 꼬리 질문
learningOrder: 31
mermaid: true
tags: [redis, distributed-lock, concurrency, fencing-token]
---

[우아한형제들 재고 이관 사례]({{ site.baseurl }}{% post_url 2026-12-26-woowahan-stock-transfer-lock %})에서 남은 질문이다. 상태 키의 유효시간은 30초였다. 작업이 31초 걸리면 어떻게 될까?

## 유효시간을 없애면 안 될까?

락을 잡은 서버가 죽으면 풀어 줄 사람이 없다. 다른 서버는 영원히 기다린다. 그래서 유효시간은 필요하다. 문제는 Redis가 **죽은 서버와 느린 서버를 구분하지 못한다**는 데 있다. 둘 다 "아직 풀지 않음"으로만 보인다.

[Redis 공식 문서](https://redis.io/docs/latest/develop/clients/patterns/distributed-locks/)도 유효시간에 두 가지 뜻이 있다고 설명한다. 락이 자동으로 풀리는 시간이면서, 작업을 끝내야 하는 시간이다. 락이 보장하는 것은 이 시간 안에서만 유효하다.

## 늦게 끝난 쪽이 락을 풀면?

A의 락이 만료돼 B가 새로 잡았는데, 뒤늦게 끝난 A가 `DEL`을 보내면 **B의 락**이 지워진다.

```mermaid
sequenceDiagram
    participant A as 작업 A
    participant R as Redis
    participant B as 작업 B
    A->>R: 락 획득
    Note over R: A의 유효시간 끝
    B->>R: 락 획득
    A->>R: DEL
    Note over R: B의 락이 지워짐
    Note over B: 아직 작업 중
```

그래서 락을 잡을 때 무작위 값을 함께 넣고, 풀 때 그 값이 내 것인지 확인한다. 공식 문서가 권하는 방법이다. 확인과 삭제 사이에 끼어들 수 없도록 스크립트 하나로 묶는다.

이것으로 남의 락을 지우는 일은 막는다. 하지만 A와 B가 **동시에 일하고 있었다는 사실**은 그대로다.

## 그럼 저장하기 직전에 한 번 더 확인하면?

Martin Kleppmann의 [How to do distributed locking](https://martin.kleppmann.com/2016/02/08/how-to-do-distributed-locking.html)은 이 방법으로도 부족하다고 설명한다. 확인을 마치고 저장하기 직전에 프로세스가 멈출 수 있기 때문이다. 가비지 컬렉션이 길어질 수도 있고, 보낸 요청이 네트워크에서 늦게 도착할 수도 있다.

```mermaid
sequenceDiagram
    participant A as 작업 A
    participant L as 락
    participant S as 저장소
    participant B as 작업 B
    A->>L: 획득 (번호 33)
    Note over A: 오래 멈춤
    Note over L: 유효시간 끝
    B->>L: 획득 (번호 34)
    B->>S: 저장 (34)
    A->>S: 저장 (33)
    S-->>A: 34를 이미 봤으므로 거절
```

그림의 번호가 이 글이 제안하는 **펜싱 토큰**이다. 락을 잡을 때마다 커지는 번호를 받고, 저장소는 이미 본 번호보다 작은 요청을 거절한다. 마지막 판단을 락이 아니라 **저장소**가 한다는 점이 핵심이다.

## 유효시간을 계속 늘려 주면?

Redisson은 락을 잡은 쪽이 살아 있는 동안 유효시간을 자동으로 늘려 주는 감시 기능(watchdog)을 제공한다. [공식 문서](https://redisson.pro/docs/data-and-services/locks-and-synchronizers/)에 따르면 기본값은 30초다. 작업 시간을 미리 정확히 알 필요가 줄어든다.

그래도 Redis 문서는 락을 연장하더라도 "프로세스가 살아 있으면 락도 유지된다"고 가정하지 말라고 적는다. 프로세스가 통째로 멈추면 연장도 함께 멈춘다. Redisson에는 번호를 함께 주는 락(`RFencedLock`)도 따로 있다.

## 모든 락에 번호까지 붙여야 할까?

Kleppmann은 먼저 **락이 실패하면 무슨 일이 생기는지** 물으라고 한다.

| 락을 쓰는 이유 | 락이 뚫리면 | 필요한 수준 |
|---|---|---|
| 효율 (같은 일을 두 번 하지 않으려고) | 비용이 조금 늘거나 같은 알림이 두 번 간다 | Redis 한 대의 락으로 충분하다 |
| 정확성 (데이터가 망가지지 않으려고) | 데이터가 어긋난 채 남는다 | 저장소에서도 막아야 한다 |

재고 할당과 취소는 정확성 쪽에 가깝다(**추론**). 관계형 DB를 함께 쓴다면 번호를 새로 만들지 않고도 비슷한 방어를 할 수 있다. 버전 열을 두고 `WHERE version = 읽었던 값`으로 저장하면, 늦게 온 쪽은 바뀐 행이 0건이라 실패를 알게 된다.

## 남은 질문

버전 비교는 **같은 행**을 고칠 때만 통한다. 재고 할당은 재고 행을, 취소는 요청서 행을 바꾼다. 서로 다른 행을 고치는 두 작업에는 무엇을 비교해야 할까?
