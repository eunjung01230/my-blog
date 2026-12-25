---
layout: post
title: "update()가 없는데 어떻게 수정될까? — 영속성 컨텍스트와 변경 감지"
description: "값만 바꿔도 commit할 때 UPDATE가 나가는 과정을 SQL 로그로 보고, 관리 중인 엔티티만 감지된다는 것을 확인했다."
date: 2026-11-02 21:30:00 +0900
categories: backend
learningOrder: 275
tags:
  - jpa
  - persistence-context
  - dirty-checking
  - entity-manager
---

등록은 `persist()`, 조회는 `find()`, 삭제는 `remove()`다. 그런데 수정 메서드를 찾으니 **없었다.** 값만 바꿨는데 DB가 바뀌었다.

## Q1. 엔티티는 어디에 보관될까?

[앞 글]({{ site.baseurl }}{% post_url 2026-11-02-why-jpa-jdbc-problems %})에서 두 번째 조회 때 SQL이 나가지 않았다. JPA가 엔티티를 담아 두는 공간, **영속성 컨텍스트**에서 꺼냈기 때문이다. 이 공간에 넣고 빼는 일을 하는 것이 `EntityManager`다.

| 이름 | 역할 |
|---|---|
| `EntityManagerFactory` | 매니저를 만드는 공장. 애플리케이션에 하나 |
| `EntityManager` | 엔티티를 넣고 꺼내는 담당자. 요청 하나에 하나 |
| 영속성 컨텍스트 | 엔티티가 보관되는 공간 |

처음에는 "공장만 만들어 매니저를 만들게?? 뭐지"라고 적었다. 매니저 하나를 여러 요청이 함께 쓰면 서로의 엔티티가 섞이기 때문에, **공장은 공유하고 매니저는 매번 새로 만드는 것**이었다.

## Q2. 값만 바꿨는데 왜 UPDATE가 나갈까?

```java
EntityManager manager = factory.createEntityManager();
Menu foundMenu = manager.find(Menu.class, menuCode);

EntityTransaction transaction = manager.getTransaction();
transaction.begin();
foundMenu.setMenuName(menuName);          // 값만 바꿨다
System.out.println("==========commit 하기 전==========");
transaction.commit();                     // 여기서 UPDATE
```

![commit 하기 전이라는 출력 다음에 update 문이 실행된 터미널 결과]({{ site.baseurl }}/assets/images/lecture/jpa/run-dirty.png)

UPDATE가 **"commit 하기 전" 다음에** 찍혔다. 값을 바꾼 순간이 아니라 commit할 때 나간 것이다.

![find 때 스냅샷을 찍어 두고, commit 때 현재 값과 비교해 다르면 UPDATE를 만들어 DB로 보내는 과정]({{ site.baseurl }}/assets/images/lecture/jpa/fig-dirty.png)

처음 상태를 사진처럼 찍어 두고 마지막에 비교한다. 이것이 **변경 감지(Dirty Checking)**다. 이름 하나만 바꿨는데 `set`에 모든 컬럼이 들어 있는 것도 이때 처음 알았다. 기본 설정에서는 전체 컬럼을 갱신하는 문장을 만든다.

## Q3. SQL은 왜 바로 안 보내고 모아 둘까?

`persist()`나 `remove()`를 해도 SQL은 **쓰기 지연 저장소**에 쌓였다가 `flush` 때 한꺼번에 나간다.

| 용어 | 하는 일 | 헷갈렸던 점 |
|---|---|---|
| flush | 모아 둔 SQL을 DB로 보낸다 | 컨텍스트를 비우는 것이 아니다 |
| commit | 트랜잭션을 확정한다 | 직전에 flush가 자동으로 일어난다 |
| rollback | 되돌린다 | flush한 SQL도 취소된다 |

flush는 "보내기", commit은 "확정"이다. 실습에서도 `flush()` 다음에 `rollback()`을 해서 데이터를 원래대로 지켰다.

## Q4. 어떤 객체든 바꾸면 저장될까?

아니다. **관리 중인 엔티티만** 감지한다.

![비영속에서 persist로 영속이 되고, detach로 준영속, merge로 다시 영속, remove로 삭제 상태가 된다]({{ site.baseurl }}/assets/images/lecture/jpa/fig-lifecycle.png)

1번과 2번 메뉴를 꺼내고, 2번만 `detach()`로 떼어 낸 뒤 **둘 다** 가격을 1000원 올렸다.

![1번은 영속, 2번은 준영속 상태이고 flush 때 update 문이 한 번만 실행된 터미널 결과]({{ site.baseurl }}/assets/images/lecture/jpa/run-detach.png)

UPDATE는 한 번뿐이다. 떼어 낸 2번은 값이 바뀌어도 아무도 보지 않는다.

`new`로 만든 객체도 마찬가지였다. 조회한 메뉴와 **값이 전부 같은** 객체를 만들어 `manager.contains()`로 물어보니 `false`가 나왔다. 값이 같은지가 아니라 관리하고 있는지가 기준이다.

## Q5. 떼어 낸 엔티티를 다시 넣으면 그 객체가 돌아올까?

`merge()`를 하면 될 것 같았는데, 결과가 예상과 달랐다.

```text
detachMenu == mergedMenu : false
detachMenu 는 영속 상태인가? false
mergedMenu 는 영속 상태인가? true
```

```text
detachMenu (준영속)  ──값만 복사──▶  mergedMenu (영속, 새로 찾아온 객체)
```

넘긴 객체가 돌아오는 것이 아니라 **값을 옮겨 담은 다른 객체**가 나온다. 그래서 `merge()` 다음에는 돌려받은 쪽을 써야 한다.

## Q6. 등록했는데 번호가 0이라고?

새 메뉴를 등록하고 출력해 보니 `menuCode=0`이었다.

![insert가 실행된 뒤 출력한 메뉴의 menuCode가 0인 터미널 결과]({{ site.baseurl }}/assets/images/lecture/jpa/run-regist-zero.png)

DB에는 번호가 새로 매겨져 들어갔지만, 객체는 그 번호를 모른다. 엔티티에 "번호는 DB가 만든다"고 알려 준 적이 없기 때문이다.

이 문제는 다음 날 배우는 `@GeneratedValue`로 풀린다. → [엔티티를 고치면 테이블이 바뀐다고?]({{ site.baseurl }}{% post_url 2026-11-03-jpa-entity-mapping-ddl %})

## 정리

| 하고 싶은 일 | 쓰는 것 | SQL이 나가는 때 |
|---|---|---|
| 등록 | `persist()` | flush |
| 조회 | `find()` | 컨텍스트에 없을 때만 |
| 수정 | 값만 바꾼다 | flush 때 비교해서 |
| 삭제 | `remove()` | flush |

수정 메서드가 없는 것이 아니라, **필요가 없었다.**
