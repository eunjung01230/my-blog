---
layout: post
title: "질문을 저장해 둘 수 있을까? — 서브쿼리와 뷰"
description: "뷰가 저장하는 것은 결과가 아니라 쿼리다. EXPLAIN으로 확인해 뷰를 쓰면 빨라진다는 필기를 고쳐 이해했다."
date: 2026-10-13 20:00:00 +0900
categories: database
learningOrder: 45
tags:
  - mysql
  - sql
  - subquery
  - view
---

"홍길동과 같은 해에 가입한 사람은 누구일까?" 이 질문에는 바로 답할 수 없다. 홍길동이 언제 가입했는지부터 알아야 한다. 10월 13일 실습에서는 이렇게 **질문 안에 질문이 들어 있는 경우**를 다뤘다.

> 이 글의 결과는 수업에서 쓴 LMS 구조를 작게 줄인 예시 테이블로 글을 쓰며 다시 실행한 것이다.

## Q1. 두 번 조회하면 되는데 왜 합칠까?

처음에는 쿼리를 두 개로 나눠 썼다. 가입 연도를 조회하고, 나온 `2024`를 다음 쿼리에 직접 적었다.

![연도를 따로 조회해 사람이 옮겨 적는 방식과 서브쿼리 하나로 묻는 방식의 비교]({{ site.baseurl }}/assets/images/lecture/practice/sv-two.png)

문제는 옮겨 적은 `2024`다. 홍길동의 가입일이 바뀌거나 다른 사람을 찾으면 숫자도 다시 고쳐야 한다.

```sql
select name, created_at
from users
where year(created_at) = (select year(created_at)
                          from users
                          where name = '홍길동');
```

괄호 안이 서브쿼리다. 안쪽 답이 바깥쪽의 조건이 된다.

## Q2. 홍길동이 두 명이면?

실습 데이터에는 한 명뿐이어서 잘 됐다. 글을 쓰며 다른 해에 가입한 홍길동을 한 명 더 넣어 봤다.

![홍길동이 한 명일 때는 결과가 나오고 두 명이면 1242 오류가 나는 결과]({{ site.baseurl }}/assets/images/lecture/practice/sv-1242.png)

`=`은 값 하나와 비교하는데 안쪽에서 두 개가 나왔기 때문이다. `IN`으로 바꾸면 오류는 사라진다. 하지만 두 홍길동의 연도에 가입한 사람이 모두 나온다. **오류가 없어진 것과 원하던 답이 나온 것은 다르다.** 한 사람을 찾으려던 것이라면 이름이 아니라 `user_id`로 찾아야 한다.

없는 이름을 넣으면 오류도 없이 결과가 0행이었다. 이쪽이 더 알아채기 어렵다.

## Q3. 서브쿼리는 조건에만 쓸까?

![서브쿼리가 등호 뒤에서는 값 하나, IN 뒤에서는 목록, FROM 안에서는 표가 되는 비교]({{ site.baseurl }}/assets/images/lecture/practice/sv-place.png)

강사별 과정 수를 이름과 함께 보여 줄 때는 `FROM` 쪽에 썼다. 먼저 과정 수를 센 표를 만들고, 거기에 이름을 잇는다.

```sql
select u.name, aut.course_count
from users u
join (select author_id, count(*) as course_count
      from courses
      group by author_id) as aut
  on u.user_id = aut.author_id;
```

`as aut`를 빼면 `Every derived table must have its own alias`라는 오류가 난다. 표로 쓰려면 부를 이름이 있어야 한다.

## Q4. 매일 같은 통계를 본다면 매번 이걸 써야 할까?

과정별 등록 학생 수를 날마다 확인한다면 긴 쿼리를 매번 붙여 넣게 된다. 이때 쿼리에 이름을 붙여 저장하는 것이 **뷰**다.

```sql
create view v_coureses_status as
select c.course_id, c.title, count(e.enrollment_id) as '등록 학생 수'
from courses as c
left join enrollments as e on c.course_id = e.course_id
group by c.course_id, c.title;
```

`LEFT JOIN`이라 학생이 없는 과정도 0명으로 남는다. 이름의 `coureses`는 실습 파일에 있던 오타를 그대로 둔 것이다. 이름은 쓰는 곳이 생긴 뒤에는 고치기 번거로우니 만들 때 봐야 한다.

![뷰가 원본 테이블을 볼 때마다 계산해 보여 주는 흐름]({{ site.baseurl }}/assets/images/lecture/practice/sv-view.png)

수강 등록을 2건 더 넣고 뷰를 다시 조회하니, 뷰를 고치지 않았는데도 Java 기초가 1명에서 3명으로 바뀌었다. 저장된 것은 결과가 아니라 **질문**이었다.

## Q5. 뷰에서 조회했는데 왜 컬럼이 없다고 할까?

실습 파일을 다시 실행하다가 틀린 쿼리를 찾았다.

![뷰에 없는 id 컬럼을 조회하면 1054 오류가 나고 course_id로 고치면 결과가 나오는 화면]({{ site.baseurl }}/assets/images/lecture/practice/sv-1054.png)

이 화면은 앞에서 수강 등록을 더 넣은 실습과 데이터 상태가 다르다. 그래서 3명 이상인 과정에 Java 기초가 나오지 않는다.

뷰에 담은 이름은 `course_id`인데 `id`라고 적어 두었다. 뷰를 쓰는 쪽에서는 원본 테이블이 아니라 **뷰가 내놓은 컬럼 이름**만 보인다.

## Q6. 뷰를 쓰면 조회가 빨라질까?

필기에는 뷰를 쓰는 이유로 편의성, 보안성과 함께 "속도"도 적었다. 필요한 컬럼만 조회하기 때문이라는 설명이었다.

`EXPLAIN`으로 확인하니 뷰를 조회해도 `courses`와 `enrollments`를 모두 읽고 있었다. 뷰는 결과를 보관하지 않으니 이름을 붙였다고 계산이 줄지는 않는다. 빨라졌다면 뷰 덕분이 아니라 **읽는 컬럼이나 행이 줄었기 때문**이다. 필기의 "속도"는 이렇게 고쳐 이해했다.

## Q7. 일부만 보여 주는 용도로는 어떨까?

마케팅 담당자에게 이름과 이메일만 필요하다면 전화번호까지 열어 줄 이유가 없다. 이름과 이메일만 담은 뷰를 만들고, 계정에는 그 뷰만 조회할 권한을 줬다.

![marketing 계정이 뷰는 조회하고 users 테이블은 1142 오류로 거부되는 그림]({{ site.baseurl }}/assets/images/lecture/practice/sv-hide.png)

뷰를 만드는 것만으로 원본이 숨겨지지는 않는다. **원본 테이블의 권한을 주지 않는 것까지** 해야 막힌다.

## 정리

| 질문 | 답 |
|---|---|
| 서브쿼리는 언제? | 조건이나 표를 먼저 구해야 할 때 |
| `=`과 `IN`은? | 안쪽 답이 하나인지 여러 개인지로 고른다 |
| 뷰는 무엇을 저장하나? | 결과가 아니라 쿼리 |
| 뷰를 쓰면 빨라지나? | 그것만으로는 아니다 |
| 뷰로 숨기려면? | 원본의 권한도 함께 막는다 |

테이블을 잇는 방법은 [JOIN과 외래키 글]({{ site.baseurl }}{% post_url 2026-10-13-sql-join-foreign-key %})에, 조회를 실제로 빠르게 하는 방법은 [인덱스와 트랜잭션 글]({{ site.baseurl }}{% post_url 2026-10-13-sql-index-transaction %})에 있다.
