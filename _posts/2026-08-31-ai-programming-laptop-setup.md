---
layout: post
title: "코드를 쓰기 전에 무엇부터 준비할까? — AI와 독학하기 위한 노트북 세팅"
description: "Git과 GitHub 연동부터 VS Code, Claude, 터미널까지 노트북에 준비한 순서와 각각이 필요한 이유를 적었다."
date: 2026-08-31 14:50:35 +0900
categories: dev-setup
learningOrder: 5
tags:
  - dev-environment
  - git
  - vscode
  - claude
---

AI를 활용해서 프로그래밍을 독학하려면 코드를 짜기 전에 노트북부터 몇 가지 준비가 필요하다. 내가 실제로 세팅한 것들을 하나씩 정리해 본다.

## Q1. 무엇을 어떤 순서로 설치했을까?

![Git 설치와 GitHub 연동, VS Code와 확장 프로그램과 Claude 데스크탑 앱, 터미널 순서로 노트북을 준비한 그림]({{ site.baseurl }}/assets/images/lecture/practice/st-setup.png)

## Q2. Git을 설치했는데 GitHub 계정은 왜 또 필요할까?

| 항목 | 왜 필요한가 |
|---|---|
| Git 설치 | 내 컴퓨터에서 버전 관리를 시작하려면 가장 먼저 필요하다 |
| GitHub 계정 생성 | 내가 작업한 내용을 인터넷에 올리고 보관할 공간이 필요하다 |
| GitHub와 로그인 연동 | 내 컴퓨터에서 만든 커밋을 GitHub 계정으로 올릴 수 있게 연결한다 |

Git은 내 컴퓨터에, GitHub는 인터넷에 있다. 로그인 연동은 그 둘을 잇는 일이다.

## Q3. 에디터에는 무엇을 더했을까?

| 항목 | 왜 필요한가 |
|---|---|
| VS Code 설치 | 코드와 글을 편하게 작성하고 편집할 에디터가 필요하다 |
| Claude 관련 확장 프로그램 설치 | 에디터 안에서 바로 AI의 도움을 받으면서 작업한다 |

## Q4. 확장 프로그램이 있는데 데스크탑 앱은 왜 설치했을까?

Claude 데스크탑 앱은 브라우저를 따로 열지 않아도 컴퓨터에서 바로 Claude를 사용하기 위해 설치했다.

## Q5. 터미널은 언제 쓰게 될까?

Git 명령어를 입력하거나 프로그램을 실행하려면 꼭 필요하다. 그래서 PowerShell 같은 터미널의 사용법을 익히는 것도 준비에 넣었다.

## 정리

Git 설치 → GitHub 계정 연동 → VS Code 설치 → 확장 프로그램 설치 → Claude 데스크탑 앱 설치 → 터미널 환경 설정, 이 순서로 노트북을 세팅했다.

처음에는 항목이 많아 보였다. 하지만 결국은 **코드를 저장할 곳**(Git, GitHub)과 **코드를 작성하고 AI의 도움을 받을 곳**(VS Code, Claude)을 준비하는 과정이라고 생각하면 훨씬 이해하기 쉽다.

- 이어지는 글: [개발환경 구축 전체 가이드]({{ site.baseurl }}{% post_url 2026-09-24-dev-environment-setup-overview %})
- 같은 날 쓴 글: [좋은 프롬프트 작성법과 Claude 데스크탑 사용기]({{ site.baseurl }}{% post_url 2026-08-31-claude-prompt-and-desktop %})
