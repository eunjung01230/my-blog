---
layout: post
title: "SQL을 직접 쓰면 되는데 왜 JPA일까? — JDBC의 네 가지 불편과 해결"
description: "같은 메뉴 조회를 JDBC와 JPA로 만들어 비교했다. 같은 행을 두 번 꺼내면 JDBC는 다른 객체, JPA는 같은 객체를 돌려줬다."
date: 2026-11-02 19:30:00 +0900
categories: backend
learningOrder: 270
tags:
  - jpa
  - jdbc
  - orm
  - spring-boot
---

11월 2일 JPA 첫 수업은 JPA가 아니라 **JDBC로 시작**했다. 같은 메뉴 조회를 JDBC로 먼저 만들어 보고, 무엇이 불편한지 확인한 다음 JPA로 바꿨다.

## Q1. JDBC로도 되는데 무엇이 불편할까?

메뉴 목록 하나를 조회하는 코드다.

```java
while (rset.next()) {
    Menu menu = new Menu();
    menu.setMenuCode(rset.getInt("menu_code"));
    menu.setMenuName(rset.getString("menu_name"));
    menu.setMenuPrice(rset.getInt("menu_price"));
    menu.setCategoryCode(rset.getInt("category_code"));
    menu.setOrderableStatus(rset.getString("orderable_status"));
    menuList.add(menu);
}
```

컬럼 하나에 한 줄씩, 조회할 때마다 반복된다. 실습에서 확인한 불편은 네 가지였다.

| 번호 | 불편 | 실습에서 겪은 것 |
|---|---|---|
| 1 | 코드 중복 | 연결, 실행, 매핑, 반납을 조회마다 다시 쓴다 |
| 2 | SQL에 끌려다닌다 | 요구사항이 바뀌면 여러 곳을 고친다 |
| 3 | 패러다임 불일치 | 테이블과 객체의 연결 방식이 다르다 |
| 4 | 동일성 보장 안 됨 | 같은 행을 두 번 꺼내면 다른 객체다 |

## Q2. "카테고리 이름도 보여 주세요"라고 하면?

![요구사항 하나에 SQL, DTO, 매핑 코드가 차례로 수정된다]({{ site.baseurl }}/assets/images/lecture/jpa/fig-jdbc-chain.png)

화면에 글자 하나 더 보여 주는 일인데 SQL을 고치고, 담을 클래스를 새로 만들고, 옮겨 담는 코드를 또 썼다. 필기에 "요구사항 수정 유지보수 어려움"이라고 적은 이유다.

## Q3. 테이블과 객체는 무엇이 다를까?

![테이블은 category_code 값으로 다른 테이블을 가리키고, Java 객체는 Category 객체를 직접 갖는다]({{ site.baseurl }}/assets/images/lecture/jpa/fig-paradigm.png)

테이블은 **번호로** 연결하고, 객체는 **객체를 가져서** 연결한다. JDBC로는 번호만 받아 오므로 카테고리가 필요하면 한 번 더 조회해서 조립해야 했다.

JPA에서는 이 연결을 어노테이션으로 적는다.

```java
@ManyToOne
@JoinColumn(name = "category_code")
private Category categoryCode;
```

이렇게 해 두면 `manager.find(Menu.class, 2)` 한 줄에 카테고리까지 함께 나온다.

```text
Menu(menuCode=2, menuName=우럭스무디, menuPrice=5000.0,
     categoryCode=Category(categoryCode=10, categoryName=기타, refCategoryCode=2), ...)
```

JOIN 문은 내가 쓰지 않았고, 콘솔에 찍힌 SQL을 보면 JPA가 만들었다.

## Q4. 같은 메뉴를 두 번 꺼내면 같은 객체일까?

먼저 JDBC로 확인했다.

![JDBC로 같은 메뉴를 두 번 조회하면 비교 결과가 false이고, 한쪽 이름을 바꿔도 다른 쪽은 그대로인 터미널 결과]({{ site.baseurl }}/assets/images/lecture/jpa/run-jdbc-same.png)

DB에서는 한 행인데 Java에서는 서로 모르는 객체 두 개가 됐다. 한쪽을 고쳐도 다른 쪽은 옛날 이름이다.

JPA로 바꾸면 다르다.

![JPA로 같은 메뉴를 두 번 조회하면 두 번째에는 SQL이 나가지 않고 비교 결과가 true인 터미널 결과]({{ site.baseurl }}/assets/images/lecture/jpa/run-jpa-same.png)

| 비교 | JDBC | JPA (같은 트랜잭션 안) |
|---|---|---|
| 나간 SQL | 2번 | 1번 |
| `menu1 == menu2` | `false` | `true` |
| 한쪽을 바꾸면 | 다른 쪽은 모른다 | 같은 객체라 함께 바뀐다 |

두 번째 조회 아래에 SQL이 없다. DB에 다시 가지 않고 **어딘가에 보관해 둔 객체**를 돌려준 것이다.

## Q5. 그럼 JDBC는 필요 없어졌을까?

![Application과 MySQL 사이에 JPA가 있고, JPA 안쪽에서 JDBC가 여전히 동작한다]({{ site.baseurl }}/assets/images/lecture/jpa/fig-where-jpa.png)

아니다. JPA 안에서 여전히 JDBC가 DB와 통신한다. 사라진 것은 JDBC가 아니라 **내가 반복해서 쓰던 코드**다.

JPA는 Java 객체를 테이블과 이어 주는 ORM(Object Relational Mapping) 기술의 표준이다. 표준이라 실제 일은 구현체가 하는데, 실습 콘솔에 찍힌 `Hibernate:`가 그 구현체다.

## 정리

| 불편 | JPA의 답 |
|---|---|
| 반복되는 코드 | SQL 작성과 매핑을 대신한다 |
| SQL 중심 개발 | 엔티티의 필드를 고친다 |
| 패러다임 불일치 | `@ManyToOne`으로 객체를 직접 갖는다 |
| 동일성 | 같은 트랜잭션 안에서 같은 PK는 같은 객체다 |

그런데 SQL을 안 쓰는데 수정은 어떻게 하는 걸까? "어딘가에 보관해 둔 객체"의 정체와 함께 [영속성 컨텍스트 글]({{ site.baseurl }}{% post_url 2026-11-02-jpa-persistence-context-dirty-checking %})에 이어서 적었다.
