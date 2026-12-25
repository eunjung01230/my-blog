---
layout: post
title: "규칙은 어디에 써야 할까? — 메뉴 관리 미니 프로젝트로 나눈 Entity, Policy, Service"
description: "판단하려면 무엇을 봐야 하는가를 기준으로, 메뉴 삭제와 등록의 규칙을 DTO, Entity, Policy로 나누고 Service에는 순서만 남겼다."
date: 2026-11-05 20:00:00 +0900
categories: backend
learningOrder: 285
mermaid: true
tags:
  - spring-data-jpa
  - domain-rule
  - validation
  - exception-handling
---

11월 4일과 5일에는 JPA로 메뉴를 등록하고 수정하고 삭제하는 작은 프로젝트를 만들었다. 기능보다 오래 붙잡은 질문은 **"이 `if`문을 어디에 써야 하지?"**였다.

![한식, 중식 등 하위 카테고리를 고르는 신규 메뉴 등록 화면]({{ site.baseurl }}/assets/images/lecture/jpa/web-regist.png)

## Q1. Repository에 왜 구현 코드가 없을까?

인터페이스만 만들었는데 저장과 조회가 됐다.

```java
@Repository
public interface MenuRepository extends JpaRepository<Menu, Integer> {
    List<Menu> findByMenuPriceGreaterThanOrderByMenuPrice(int menuPrice);
    boolean existsByMenuName(String menuName);
}
```

기본 기능은 `JpaRepository`가 제공하고, 나머지는 **메서드 이름을 읽어서** 쿼리를 만들어 준다.

| 방법 | 어울리는 경우 | 한계 |
|---|---|---|
| 기본 메서드 (`findById`, `save`) | 한 건 조회·저장 | - |
| 쿼리 메서드 (이름으로) | 조건이 적을 때 | 조건이 늘면 이름을 읽기 어렵다 |
| `@Query` JPQL | 엔티티 기준으로 직접 쓸 때 | 엔티티와 필드 이름을 써야 한다 |
| `@Query` 네이티브 | 실제 SQL이 필요할 때 | 특정 DB에 묶일 수 있다 |

하위 카테고리만 뽑을 때는 네이티브 쿼리를 썼다. 필기에 "jpa만으로는 한계가 있다"고 적은 것이 이 부분이다.

## Q2. 처음에는 규칙을 어디에 썼을까?

Service에 전부 넣으면 이런 모습이 된다.

```java
if (menuRepository.existsByMenuName(...)) { throw ...; }        // 이름 중복
if (category.getRefCategoryCode() == null) { throw ...; }       // 하위 카테고리만
Menu menu = Menu.create(...);
menuRepository.save(menu);                                      // 정작 할 일은 여기
```

규칙이 늘수록 **진짜 할 일이 묻힌다.** 이름 중복 규칙은 수정 기능에도 복사된다. 한쪽만 고치면 등록과 수정의 기준이 달라진다.

## Q3. 그럼 무엇을 기준으로 나눌까?

**"이 규칙을 판단하려면 무엇을 봐야 하는가?"**로 나눴다.

![입력값만 보면 되는 규칙은 DTO의 @Valid, 자기 상태로 판단하면 Entity, 다른 데이터가 필요하면 Policy에 두고 Service는 순서만 조립한다]({{ site.baseurl }}/assets/images/lecture/jpa/fig-rule-place.png)

메뉴 삭제에는 두 종류의 규칙이 함께 나온다.

```java
@Transactional
public void deleteMenu(int menuCode) {
    Menu found = menuRepository.findById(menuCode)
            .orElseThrow(() -> new BusinessException(ErrorCode.MENU_NOT_FOUND));

    found.validateDeletable();                         // Entity : 판매중인가?
    menuDeletionPolicy.validateDeletable(menuCode);    // Policy : 주문된 적이 있나?

    menuRepository.delete(found);
}
```

Service를 위에서 아래로 읽으면 "찾고, 확인하고, 지운다"가 그대로 보인다. 판매중인 메뉴를 지우려고 하면 이렇게 막힌다.

![409와 함께 판매중인 메뉴는 삭제할 수 없으니 먼저 판매중지해달라는 안내가 나온 화면]({{ site.baseurl }}/assets/images/lecture/jpa/web-delete-blocked.png)

## Q4. 화면에서 이미 막았는데 서버에서 또 확인해야 할까?

등록 화면은 하위 카테고리만 보여 준다. 그래도 서버에서 다시 확인한다. 요청은 화면을 거치지 않고도 보낼 수 있기 때문이다. 필기에는 이렇게 적었다.

> 유효성 검사는 프론트에서도 하고 백에서도 해야 함. url에 직접 입력하면 들어가지면서 백으로 데이터 넘어가는 거 막아.

화면의 제한은 **편의**이고, 서버의 검사는 **방어**다.

## Q5. 주문 기능이 아직 없는데 주문 이력은 어떻게 확인할까?

주문은 다른 팀이 맡는다는 설정이었다. 그래서 필요한 질문만 인터페이스로 만들었다.

![Menu 팀은 MenuOrderHistoryChecker 인터페이스에만 묻고, Order 팀이 만든 구현체가 그 자리를 채운다]({{ site.baseurl }}/assets/images/lecture/jpa/fig-port.png)

```java
public interface MenuOrderHistoryChecker {
    boolean hasOrdered(int menuCode);
}
```

지금은 1, 2, 3번 메뉴가 주문된 적 있다고 답하는 가짜 구현체를 끼웠다. 주문 기능이 완성되면 **구현체만 바꾸면 되고 메뉴 코드는 그대로**다. [첫날 IoC]({{ site.baseurl }}{% post_url 2026-10-26-spring-ioc-container-bean-scope %})에서 결제사를 바꾸던 것과 같은 구조였다.

## Q6. 없는 메뉴를 찾으면?

`findById()`는 `Optional`을 돌려준다. 없을 때를 잊지 않도록 `orElseThrow()`로 바로 처리했다.

![메뉴 99번을 조회하자 404와 함께 메뉴를 찾을 수 없습니다라고 나온 화면]({{ site.baseurl }}/assets/images/lecture/jpa/web-404.png)

오류의 종류는 `ErrorCode` 한곳에 모으고, 상태 코드와 문구를 함께 적었다.

| 상황 | 상태 코드 | 왜 |
|---|---|---|
| 메뉴가 없다 | 404 | 찾는 대상이 없다 |
| 판매중인 메뉴 삭제, 이름 중복 | 409 | 요청은 맞지만 **지금 상태와 충돌**한다 |
| 상위 카테고리에 등록 | 400 | 요청 값이 잘못됐다 |

## 정리

```mermaid
sequenceDiagram
    participant C as Controller
    participant S as Service
    participant E as Menu (Entity)
    participant P as MenuDeletionPolicy
    participant R as Repository
    C->>S: deleteMenu(1)
    S->>R: findById(1)
    R-->>S: Menu
    S->>E: validateDeletable()
    E-->>S: 판매중이면 예외 (409)
    S->>P: validateDeletable(1)
    P-->>S: 주문 이력이 있으면 예외 (409)
    S->>R: delete()
```

- 엔티티에는 setter 대신 `changeMenuName()`처럼 **이름 있는 메서드**만 열었다.
- 규칙의 위치는 "무엇을 봐야 판단할 수 있는가"로 정한다.
- 모든 것을 끝내지는 못했다. 판매중지·재개 버튼은 화면만 있고 Service의 메서드는 아직 비어 있다.
