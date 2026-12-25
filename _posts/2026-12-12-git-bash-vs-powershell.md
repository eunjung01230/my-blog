---
layout: post
title: "같은 명령인데 왜 여기서는 안 될까? — Git Bash와 PowerShell"
description: "PowerShell에서는 환경변수가 다음 명령에도 남고 같은 이름이 다른 명령을 부른다. 오류 없이 다르게 동작하는 차이를 모았다."
date: 2026-12-12 21:00:00 +0900
categories: terminal
learningOrder: 30
tags:
  - git-bash
  - powershell
  - environment-variables
  - windows
---

차곡의 실행 안내에는 같은 일을 하는 명령이 두 줄씩 적혀 있다. 하나는 Git Bash용, 하나는 PowerShell용이다. `ls`나 `cd`는 양쪽에서 다 되니 비슷해 보인다. 하지만 안내를 두 벌로 적어야 했던 곳을 모아 보면, **비슷해 보여서 더 위험한 차이**가 있다.

> 아래 결과는 글을 쓰며 Windows PowerShell 5.1과 Git Bash에서 다시 실행한 것이다.

## Q1. 복사해서 붙였는데 왜 첫 줄부터 막힐까?

CI와 같은 순서로 검사하는 명령은 Git Bash에서 이렇게 쓴다. 앞이 성공해야 뒤를 실행한다.

![Windows PowerShell 5.1에서 && 를 쓰면 올바른 구분 기호가 아니라는 오류가 나는 화면]({{ site.baseurl }}/assets/images/lecture/practice/ps-and.png)

Windows PowerShell 5.1은 `&&`를 모른다. 그래서 안내에는 `;`로 바꿔 적었다. 그런데 `;`는 뜻이 다르다. **앞이 실패해도 다음을 실행한다.** 검사 하나가 실패해도 마지막 줄만 보면 성공처럼 보일 수 있다.

| 쓰려는 뜻 | Git Bash | PowerShell 5.1 |
|---|---|---|
| 그냥 이어서 실행 | `A; B` | `A; B` |
| 성공했을 때만 다음 | `A && B` | `A; if ($?) { B }` |

## Q2. 환경변수는 왜 이렇게 길게 쓸까?

DB 테스트는 개발용이 아니라 테스트용 DB로 돌려야 한다. 그때만 주소를 바꾸려고 환경변수를 쓴다.

![PowerShell에서 Bash 방식의 환경변수는 오류가 나고 $env 방식은 다음 명령에도 남는 결과]({{ site.baseurl }}/assets/images/lecture/practice/ps-env.png)

오류가 나는 첫 번째보다 **세 번째 줄이 더 위험하다.** 한 번 정한 값이 다음 명령에도 그대로 남는다.

![Git Bash의 환경변수는 그 명령에만, PowerShell은 창을 닫을 때까지 남는 비교]({{ site.baseurl }}/assets/images/lecture/practice/ps-life.png)

테스트를 끝내고 같은 창에서 서버를 켜면 서버도 테스트 DB에 붙는다. 화면은 뜨는데 데이터가 없으니 엉뚱한 곳을 의심하게 된다. 그래서 안내의 PowerShell 줄은 끝에 지우는 명령까지 한 줄로 묶었다.

```powershell
$env:DB_URL = '테스트 DB 주소'; .\gradlew.bat dbTest; Remove-Item Env:DB_URL
```

## Q3. 이름이 같으면 같은 명령일까?

PowerShell에는 익숙한 이름이 별칭으로 걸려 있다. 이름만 같고 실제로는 다른 명령이다.

| 입력 | PowerShell 5.1에서 실제로 부르는 것 |
|---|---|
| `ls` | `Get-ChildItem` |
| `rm` | `Remove-Item` |
| `curl` | `Invoke-WebRequest` |
| `where` | `Where-Object` |

`ls`는 결과가 비슷해서 넘어간다. 하지만 `rm -rf`는 `-rf`라는 옵션이 없어서 안 되고, `curl`은 옵션도 결과 모양도 다르다. 서버 상태를 확인하는 안내에는 `curl.exe`라고 적었다. `.exe`까지 쓰면 별칭이 아니라 진짜 프로그램을 부른다.

## Q4. 스크립트도 두 벌로 만들어야 할까?

저장소를 받고 설정을 맞추는 스크립트는 Bash로 만들었다. PowerShell용을 또 만들면 고칠 때마다 둘을 맞춰야 하고, 한쪽만 고쳐지는 날이 온다.

```powershell
& "C:\Program Files\Git\bin\bash.exe" chagok-docs/scripts/setup-workspace.sh OneMonthproJect
```

그래서 스크립트는 하나만 두고 **PowerShell에서 Git Bash를 불러 실행**하게 했다. Git을 설치하면 함께 들어오니 따로 준비할 것이 없다.

| 종류 | 고른 방법 | 이유 |
|---|---|---|
| 한 줄 명령 | 두 벌로 적기 | 각자 쓰는 창에서 바로 붙여 넣는다 |
| 긴 스크립트 | 하나만 두기 | 두 벌이면 언젠가 어긋난다 |

## Q5. 셸이 다르면 안전장치도 새어 나갈까?

그랬다. Claude Code 설정에는 강제 push 같은 위험한 명령을 막는 규칙이 있었다. 모두 `Bash(…)` 모양이었다. 그런데 Windows에서는 Claude가 PowerShell로도 명령을 실행한다.

![강제 push가 Bash 도구에서는 막히고 PowerShell 도구에서는 규칙에 걸리지 않는 그림]({{ site.baseurl }}/assets/images/lecture/practice/ps-rule.png)

막아 두었다고 생각한 명령에 옆문이 있었던 셈이다. 12월 8일에 같은 규칙을 `PowerShell(…)` 모양으로도 [더했다](https://github.com/OneMonthproJect/chagok-docs/pull/404).

그대로 베끼면 되는 것도 아니었다. PowerShell 규칙은 대소문자를 구분하지 않아서, Bash에서는 구분되던 두 옵션이 함께 걸리기도 한다. 옮길 때는 **그 규칙이 어떤 명령까지 잡는지** 하나씩 확인해야 했다.

## Q6. 그래서 무엇을 쓸까?

| 상황 | 고르는 것 |
|---|---|
| 문서의 명령이 Bash 기준일 때 | Git Bash |
| `.sh` 스크립트를 실행할 때 | Git Bash |
| Windows 설정이나 서비스를 다룰 때 | PowerShell |
| 안내를 쓸 때 | 어느 셸인지 먼저 적는다 |

## 정리

| 걱정 | 확인할 것 |
|---|---|
| 명령이 안 된다 | 어느 셸의 문법인가 |
| 되긴 하는데 결과가 이상하다 | 이름만 같은 별칭이 아닌가 |
| 아까는 됐는데 지금은 다르다 | 환경변수가 남아 있지 않은가 |
| 막아 둔 명령이다 | 다른 셸에서도 막히는가 |

오류가 나는 차이는 금방 고친다. 조심할 것은 **오류 없이 다르게 동작하는 차이**였다. 터미널과 셸의 기본 개념은 [프로세스와 포트 글]({{ site.baseurl }}{% post_url 2026-09-21-terminal-process-port-basics %})에, 스크립트를 안전하게 만든 방법은 [셸 스크립트 글]({{ site.baseurl }}{% post_url 2026-12-04-safe-shell-script %})에 있다.
