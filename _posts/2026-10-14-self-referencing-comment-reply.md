---
layout: post
title: "댓글의 댓글은 어디에 저장할까? — 자기 자신을 가리키는 외래키"
description: "대댓글 테이블을 따로 만들지 않고 부모 번호 하나로 해결한다. 부모가 지워질 때와 순서대로 보여 줄 때 생기는 문제까지 확인했다."
date: 2026-10-14 21:00:00 +0900
categories: database
learningOrder: 48
mermaid: true
tags:
  - mysql
  - sql
  - foreign-key
  - self-join
---

10월 14일 필기는 세 줄이다.

> 대댓글 - 자신의 pk를 fk처럼 사용 가능
>
> 1. 댓글, null
> 2. 대댓글, 1

외래키는 다른 테이블을 가리키는 것이라고 생각했는데, 자기 테이블을 가리켜도 된다는 내용이었다. 이 세 줄을 실제 테이블로 만들어 봤다. 결과는 글을 쓰며 MySQL 8.0.46에서 실행한 것이다.

## Q1. 대댓글 테이블을 따로 만들면 안 될까?

만들 수는 있다. 그런데 대댓글에 또 답글을 달면 테이블이 하나 더 필요하다. 댓글과 대댓글은 내용, 작성자, 시간까지 모양이 같다. 다른 것은 **누구에게 단 글인가** 하나다.

```sql
create table comments (
    comment_id int primary key auto_increment,
    content    varchar(50),
    parent_id  int null,
    constraint fk_parent foreign key (parent_id)
        references comments (comment_id)
);
```

| comment_id | content | parent_id |
|---:|---|---:|
| 1 | 좋은 글이에요 | NULL |
| 2 | 저도요 | 1 |
| 3 | 질문 있어요 | NULL |
| 4 | 어떤 점이요? | 3 |
| 5 | 2번에 다시 답글 | 2 |

`parent_id`가 `NULL`이면 처음 단 댓글이다. 그래서 이 컬럼에는 `NOT NULL`을 붙일 수 없다.

## Q2. 없는 댓글에 답글을 달면?

`parent_id`에 99를 넣었다.

```text
ERROR 1452: Cannot add or update a child row: a foreign key constraint fails
```

외래키가 없었다면 부모 없는 답글이 저장되고 화면 어디에도 나타나지 않았을 것이다.

## Q3. 어떤 글의 답글인지 함께 보려면?

같은 테이블을 두 번 읽는다. 하나는 내 댓글, 하나는 부모 댓글이라고 이름을 붙인다.

```sql
select c.comment_id, c.content, p.content as parent
from comments c
left join comments p on c.parent_id = p.comment_id;
```

| content | parent |
|---|---|
| 좋은 글이에요 | NULL |
| 저도요 | 좋은 글이에요 |
| 2번에 다시 답글 | 저도요 |

`LEFT JOIN`을 쓰지 않으면 부모가 없는 첫 댓글이 모두 사라진다.

## Q4. 화면처럼 답글을 바로 아래에 보여 주려면?

번호순으로 읽으면 1번의 답글의 답글인 5번이 맨 끝에 나온다. 부모에서 자식으로 내려가며 읽어야 한다. MySQL 8부터는 재귀 쿼리로 쓸 수 있다.

```sql
with recursive tree as (
    select comment_id, content, 0 as depth,
           cast(lpad(comment_id, 4, '0') as char(100)) as path
    from comments where parent_id is null
    union all
    select c.comment_id, c.content, t.depth + 1,
           concat(t.path, '/', lpad(c.comment_id, 4, '0'))
    from comments c join tree t on c.parent_id = t.comment_id
)
select comment_id, content, depth from tree order by path;
```

```mermaid
flowchart TD
    A["1 좋은 글이에요"] --> B["2 저도요"] --> E["5 2번에 다시 답글"]
    C["3 질문 있어요"] --> D["4 어떤 점이요?"]
```

결과는 1, 2, 5, 3, 4 순서로 나왔다. `path`에 지나온 번호를 `0001/0002/0005`처럼 쌓아 두고 그 순서로 정렬했다. 깊이를 한 단계까지만 허용하는 서비스라면 이 쿼리는 필요 없다. 부모 번호로 묶어 정렬하면 된다.

## Q5. 답글이 달린 댓글을 지우면?

```text
ERROR 1451: Cannot delete or update a parent row: a foreign key constraint fails
```

막혔다. 이제 정해야 하는 것은 SQL이 아니라 정책이다.

| 방법 | 결과 |
|---|---|
| `ON DELETE CASCADE` | 1번을 지우니 2번과 5번까지 함께 사라졌다 |
| 지우지 않고 "삭제된 댓글입니다"로 표시 | 다른 사람의 답글이 남는다 |

`CASCADE`는 편하지만 **내가 내 댓글을 지웠는데 남이 쓴 글까지 없어진다.** 대화가 남아야 하는 게시판이라면 삭제 여부만 표시하는 쪽이 맞다고 본다.

## 정리

세 줄짜리 필기는 이렇게 늘어났다. 부모 번호를 같은 테이블에서 가리키고, 첫 댓글은 `NULL`이고, 지울 때의 규칙은 따로 정한다. 댓글 말고 카테고리나 조직도처럼 **같은 종류가 층을 이루는 데이터**에 같은 방법을 쓸 수 있다.

외래키의 기본은 [JOIN과 외래키 글]({{ site.baseurl }}{% post_url 2026-10-13-sql-join-foreign-key %})에 있다.
