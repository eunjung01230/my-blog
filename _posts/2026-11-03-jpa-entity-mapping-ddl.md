---
layout: post
title: "엔티티를 고치면 테이블이 바뀐다고? — 엔티티 매핑과 자동 생성된 DDL"
description: "어노테이션이 어떤 DDL로 바뀌는지 확인했다. 조회 결과에서 아이디와 비밀번호가 뒤바뀐 원인은 생성자 인자 순서였다."
date: 2026-11-03 20:00:00 +0900
categories: backend
learningOrder: 280
tags:
  - jpa
  - entity-mapping
  - enum
  - transactional
---

지금까지는 DB를 먼저 만들고 코드를 맞췄다. 11월 3일에는 순서가 뒤집혔다. **Java 클래스를 실행했더니 테이블이 만들어졌다.**

## Q1. 클래스만 있는데 테이블은 누가 만들까?

![Member 엔티티 코드. 자동 증가, NOT NULL, UNIQUE, 길이, enum, 기본값을 어노테이션으로 적었다]({{ site.baseurl }}/assets/images/lecture/jpa/code-member.png)

설정을 `ddl-auto: create`로 두고 실행하면 이 SQL이 나간다.

![Hibernate가 tbl_member 테이블을 지우고 다시 만드는 create table 문이 출력된 터미널 결과]({{ site.baseurl }}/assets/images/lecture/jpa/run-ddl.png)

| 엔티티에 쓴 것 | 테이블에 생긴 것 |
|---|---|
| `@GeneratedValue(IDENTITY)` | `auto_increment` |
| `nullable = false` | `not null` |
| `unique = true` | `unique` 제약조건 |
| `length = 900` | `varchar(900)` |
| `columnDefinition = "char(1) default 'Y'"` | 그대로 들어간다 |
| 아무것도 안 쓴 `String` | `varchar(255)` |

필기에는 "객체설계가 우선, DB에 의존적이지 않은 개발"이라고 적었다.

## Q2. 그럼 항상 `create`로 두면 편하지 않을까?

위 결과의 첫 줄을 보면 답이 있다. `drop table if exists tbl_member`. **실행할 때마다 기존 테이블을 지우고 시작한다.**

| 값 | 하는 일 |
|---|---|
| `create` | 지우고 새로 만든다 |
| `none` | 아무것도 하지 않는다 |

실습에서도 회원 테이블은 `create`로, 데이터가 들어 있는 메뉴 DB는 `none`으로 두었다. 데이터가 남아야 하는 곳에서 `create`를 쓰면 안 된다.

## Q3. 등록 직후에 번호를 어떻게 알까?

[지난 글]({{ site.baseurl }}{% post_url 2026-11-02-jpa-persistence-context-dirty-checking %})에서 등록한 메뉴의 번호가 0으로 나왔다. `@GeneratedValue`를 붙이면 INSERT 후에 DB가 만든 번호를 객체에 채워 준다.

대신 예외가 하나 생긴다.

| 전략 | 번호를 만드는 곳 | INSERT 시점 |
|---|---|---|
| `IDENTITY` | DB의 자동 증가 (MySQL) | `persist()` 때 바로 |
| `SEQUENCE` | DB의 시퀀스 (Oracle, PostgreSQL) | flush 때 |

`IDENTITY`는 **INSERT를 해 봐야 번호를 알 수 있어서** 쓰기 지연을 쓰지 못한다. 앞에서 배운 규칙이 깨지는 것이 아니라, 번호를 아는 방법이 달라서 생긴 차이다.

## Q4. 권한은 숫자로 저장하는 게 가볍지 않을까?

![ORDINAL은 순서를 저장해서 앞에 값을 끼우면 기존 데이터의 뜻이 바뀌고, STRING은 이름을 저장해서 그대로 유지된다]({{ site.baseurl }}/assets/images/lecture/jpa/fig-enum.png)

숫자가 작기는 하다. 하지만 enum의 순서를 한 번만 바꿔도 **기존 회원의 권한이 통째로 달라진다.** 그래서 `@Enumerated(EnumType.STRING)`을 썼다.

`varchar`로 만들어질 줄 알았는데 결과에는 `enum ('ROLE_ADMIN','ROLE_MEMBER')`로 나왔다. 실습 환경인 MySQL에서는 이렇게 생성되고, `varchar`를 원하면 `columnDefinition`으로 직접 적어야 한다.

## Q5. 화면에서 받은 값을 엔티티에 바로 담으면 안 될까?

계층마다 쓰는 객체를 나눴다.

![브라우저부터 Service까지는 DTO, Service부터 Repository까지는 Entity를 쓰고 Service에서 변환한다]({{ site.baseurl }}/assets/images/lecture/jpa/fig-dto-entity.png)

엔티티는 테이블의 한 행이라 값이 바뀌면 DB까지 바뀔 수 있다. 화면용 값은 DTO에 담고, Service에서 엔티티로 옮긴다.

```java
@Transactional
public int registMember(MemberRegistDTO dto) {
    Member member = new Member(dto.getMemberId(), dto.getMemberPwd(), ...);
    memberRepository.save(member);
    return member.getMemberNo();
}
```

`@Transactional`은 앞에서 직접 쓰던 `begin()`, `commit()`, `rollback()`을 대신한다. [AOP]({{ site.baseurl }}{% post_url 2026-10-27-spring-aop-proxy-advice-order %})에서 배운 "메서드 앞뒤에 끼어들기"가 여기서 쓰인다.

## Q6. 그런데 왜 아이디 자리에 비밀번호가 있을까?

글을 쓰면서 회원 조회를 다시 실행하다가 이상한 결과를 봤다.

![조회 결과의 memberId가 pass01, memberPwd가 user01로 나왔지만 DB에는 정상으로 저장되어 있는 터미널 결과]({{ site.baseurl }}/assets/images/lecture/jpa/run-swap.png)

DB는 정상인데 화면에 나온 값은 **아이디와 비밀번호가 뒤바뀌어 있다.** 원인은 변환 코드였다.

```java
// DTO의 생성자는 비밀번호가 먼저다
public MemberRegistDTO(String memberPwd, String memberId, String memberName, String phone)

// 그런데 아이디를 먼저 넘겼다
new MemberRegistDTO(foundMember.getMemberId(), foundMember.getMemberPwd(), ...)
```

둘 다 `String`이라 컴파일러는 아무 말도 하지 않는다. 같은 타입이 나란히 있는 생성자는 순서가 바뀌어도 알 수 없다는 것을 직접 본 셈이다. 게다가 조회 결과에 비밀번호를 담을 필요도 없었다. 조회용 DTO를 따로 만들었다면 두 문제가 함께 없어진다.

## 정리

```text
엔티티 작성  →  DDL 자동 생성  →  DTO로 받기  →  Service에서 변환  →  저장
```

- `ddl-auto: create`는 **지우고 만든다**는 뜻이다.
- enum은 이름으로 저장한다.
- 변환 코드는 컴파일이 돼도 **결과를 눈으로 확인**해야 한다.

다음 이틀 동안에는 이 구조로 [메뉴 관리 미니 프로젝트]({{ site.baseurl }}{% post_url 2026-11-05-jpa-mini-project-entity-policy-service %})를 만들었다.
