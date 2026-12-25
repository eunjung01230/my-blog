---
layout: post
title: "MySQL을 껐는데 왜 데이터는 그대로일까? — 서버, Workbench, IntelliJ 연결하기"
description: "데이터를 가진 것은 서버뿐이고 Workbench와 IntelliJ는 접속 창구다. 접속 오류는 2003, 1045, 1046 번호로 막힌 단계를 가려냈다."
date: 2026-10-20 21:00:00 +0900
categories: dev-setup
learningOrder: 85
tags:
  - mysql
  - workbench
  - intellij
  - environment
---

10월 8일에 MySQL을 설치하고 SQL을 배운 뒤, 15일에는 Java에서도 접속했다. 20일에는 스터디룸 프로젝트를 하며 팀원이 같은 DB를 준비하는 순서까지 적었다. 접속하는 창구가 하나씩 늘면서 **Workbench와 MySQL이 서로 다른 프로그램**이라는 구조가 보였다.

## Q1. 설치할 때 왜 두 개를 골랐을까?

MySQL 8.0.46 설치 프로그램에서 Server와 Workbench를 따로 골랐다.

![Workbench, IntelliJ, Java 프로그램이 모두 3306 포트로 하나의 MySQL 서버에 접속하는 구조]({{ site.baseurl }}/assets/images/lecture/practice/mysql-parts.png)

데이터를 가진 것은 서버뿐이다. Workbench는 요청을 보내고 결과를 보여 주는 창이다. 그래서 Workbench를 닫아도 데이터는 그대로고, Java 프로그램도 계속 접속할 수 있다. 서버는 PC를 켤 때 Windows 서비스로 함께 켜진다.

## Q2. root 하나로 다 하면 안 될까?

첫날 필기에 "root에 마스터를 넣고?"라고 물음표를 남겼다. root는 모든 DB를 만들고 지울 수 있는 계정이다. 실습은 따로 만든 계정으로 했다.

| | root | 실습 계정 |
|---|---|---|
| 볼 수 있는 DB | 전부 | 권한을 받은 것만 |
| 쓰는 때 | DB와 계정을 만들 때 | SQL 실습, Java 접속 |
| 코드에 적힌 정보가 새면 | 서버 전체가 위험하다 | 그 DB까지만 위험하다 |

```sql
CREATE DATABASE menudb;
GRANT ALL PRIVILEGES ON menudb.* TO '계정'@'%';
```

DB를 새로 만들었는데 실습 계정에 안 보인다면, 없는 것이 아니라 **권한을 주지 않은 것**일 수 있다.

## Q3. 접속했는데 왜 테이블을 못 찾을까?

같은 날 필기에 "use wanted_lms 활성화시켜야지 시작 가능?"이라고도 적었다. 서버 하나에는 DB가 여러 개 있어서, 접속한 뒤 어느 것을 쓸지 골라야 한다.

```sql
USE menudb;
SELECT * FROM tbl_menu;
```

글을 쓰며 세 가지를 일부러 틀려 봤다.

![포트가 틀리면 2003, 비밀번호가 틀리면 1045, DB를 고르지 않으면 1046 오류가 나온 터미널]({{ site.baseurl }}/assets/images/lecture/practice/mysql-errors.png)

모두 "MySQL이 안 된다"처럼 보이지만 멈춘 곳이 다르다.

![서버 도착, 계정 확인, DB 선택, 조회 순서와 각 단계에서 나는 오류 번호]({{ site.baseurl }}/assets/images/lecture/practice/mysql-door.png)

2003인데 비밀번호를 바꿔 보거나, 1045인데 서버를 다시 설치하면 시간만 쓴다. **오류 번호로 단계를 먼저 고르면** 볼 곳이 하나로 줄어든다.

## Q4. IntelliJ에서도 연결한 이유는?

Java 코드와 SQL을 오가며 확인하기 위해서다. 넣는 값은 Workbench와 같다.

| 칸 | 값 | Java 주소에서는 |
|---|---|---|
| Host | `localhost` | `jdbc:mysql://localhost` |
| Port | `3306` | 생략하면 3306 |
| Database | `menudb` | `/menudb` |
| User, Password | 실습 계정 | 설정 파일에서 읽음 |

IntelliJ에서 연결됐다고 Java 프로그램까지 연결된 것은 아니다. IntelliJ의 DB 창과 내 프로그램은 드라이버를 따로 쓴다. 프로그램에는 `build.gradle`에 드라이버를 추가해야 한다. 이 과정은 [JDBC 연결 글]({{ site.baseurl }}{% post_url 2026-10-15-jdbc-connection-statement-resultset %})에 적었다.

## Q5. 팀원 PC에도 같은 DB를 만들려면?

스터디룸에서는 각자 자기 PC의 MySQL을 썼다. 말로 설명하면 순서가 섞이기 쉬워서 번호로 정리했다.

1. IntelliJ에서 MySQL을 연결한다.
2. `schema.sql`로 DB와 테이블을 만든다.
3. `sample-data.sql`로 샘플 데이터를 넣는다.
4. `db.properties.example`을 복사해 `db.properties`를 만든다.
5. 각자 아이디와 비밀번호를 적는다.

2번과 3번을 바꾸면 넣을 테이블이 없어서 실패한다. 5번의 파일에는 개인 접속 정보가 들어가므로 GitHub에 올리지 않도록 안내에 함께 적었다.

이 방식은 **구조는 같고 데이터는 따로**다. 내가 추가한 회원이 팀원 화면에 없는 것은 오류가 아니다.

## 정리

| 증상 | 먼저 볼 것 |
|---|---|
| 접속이 거부된다 (2003) | 서비스가 켜졌는지, 포트가 맞는지 |
| 계정이 거부된다 (1045) | 아이디와 비밀번호 |
| DB를 고르라고 한다 (1046) | `USE` 또는 주소 끝의 DB 이름 |
| DB가 목록에 없다 | 만든 적이 있는지, 계정에 권한이 있는지 |

[개발환경을 처음 갖출 때]({{ site.baseurl }}{% post_url 2026-09-24-dev-environment-setup-overview %})는 프로그램 대부분이 설치하면 바로 쓸 수 있었다. DB는 설치한 뒤에 **계정, 권한, DB 선택**까지 맞아야 비로소 쓸 수 있었다.
