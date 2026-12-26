---
layout: post
title: "Git과 GitHub 협업 흐름 한 번에 정리하기"
description: "commit, push, merge를 했는데도 코드가 보이지 않던 이유를, 변경사항이 저장소와 브랜치 사이를 이동하는 흐름으로 풀었다."
date: 2026-09-21 16:02:00 +0900
categories: git
learningOrder: 50
mermaid: true
tags:
  - git
  - github
  - branch
  - pull-request
---

8월 말 [Git 기초부터 브랜치까지]({{ site.baseurl }}{% post_url 2026-08-31-git-basics-and-branching %})를 처음 정리할 때만 해도 Git은 "코드 저장하고 GitHub에 올리는 것"에 가까웠다. 명령어 몇 개를 순서대로 치면 끝나는 작업인 줄 알았다.

그런데 팀 프로젝트를 해보니 그게 아니었다. 분명히 commit을 했는데 GitHub에는 없었고, push를 했는데 main에는 반영되지 않았고, PR이 merge됐는데 내 VS Code의 코드는 그대로였다. commit, push, branch, PR, merge, main, origin/main이 전부 **서로 다른 상태**를 가리키고 있었던 것이다. 하나씩 따로 외워서는 계속 헷갈릴 수밖에 없었다.

그래서 이번에는 명령어를 외우는 대신, 내 변경사항이 **어디에서 어디로 이동하는지**를 하나의 흐름으로 이어서 정리해보려고 한다. 이 글은 프로젝트 회고가 아니라 개념 정리 노트다.

## Q1. commit했는데 왜 GitHub에는 없을까?

처음에 가장 많이 헷갈렸던 부분이다. 이걸 풀려면 Git과 GitHub부터 구분해야 했다. Git은 변경 이력을 관리하는 버전 관리 시스템이고, GitHub는 그 저장소를 원격에 두고 공유하며 PR이나 Issue 같은 협업 기능을 얹어주는 서비스다. 내가 이해한 방식으로는 **Git은 기록 방식이고 GitHub는 그 기록을 모아두고 함께 보는 공간**이다.

그래서 저장소(Repository)도 한 곳에만 있는 게 아니다. 내 컴퓨터의 Local Repository와 GitHub의 Remote Repository는 같은 프로젝트의 복사본이지만 서로 다른 저장소이고, **자동으로 동기화되지 않는다.**

commit은 이 중 Local에 기록하는 동작이다. 인터넷이 끊겨 있어도 commit은 된다. 그 말은 곧 commit만으로는 GitHub에 아무 일도 일어나지 않는다는 뜻이다. 내가 commit을 열 개 쌓아놔도 팀원은 그중 하나도 볼 수 없다.

원격 저장소를 처음 가져올 때 쓰는 것이 clone이다. 파일만 내려받는 것과 달리 **전체 commit 기록과 원격 연결 정보**까지 받아온다. 압축 파일로 코드만 받으면 기록도 연결도 없어서 협업에 쓸 수 없다.

| 받아오는 것 | clone | 압축 파일 |
|---|---|---|
| 코드 파일 | 있음 | 있음 |
| 전체 commit 기록 | 있음 | 없음 |
| 원격 연결 정보 | 있음 | 없음 |

## Q2. 저장까지 했는데 왜 add와 commit을 또 해야 할까?

파일 저장은 그냥 내 컴퓨터의 디스크에 쓰는 것이다. Git은 "변경된 파일이 있다"고 알려줄 뿐 아직 기록으로 남기지는 않는다. 저장은 현재 상태를 덮어쓰지만, commit은 **"이 시점의 변경사항을 이런 이유로 만들었다"는 기록 하나를 역사에 추가하는 것**이다. 그래서 메시지가 붙는다.

```mermaid
flowchart LR
    subgraph L[내 컴퓨터]
        A["Working Tree<br/>수정 중인 파일"] -->|git add| B["Staging Area<br/>다음 commit에 넣을 것"]
        B -->|git commit| C["Local Repository<br/>내 기록"]
    end
    subgraph R[GitHub]
        D["Remote Repository<br/>내 작업 branch"]
    end
    C -->|git push| D
```

commit이 기록이라는 건 알겠는데, 가운데 Staging Area가 왜 필요한지는 처음에 몰랐다. 수정한 걸 그냥 다 기록하면 되지 않나 싶었다.

그런데 실제로 작업해보면 한 번에 여러 가지를 건드리게 된다. 기능을 만들다가 오타도 고치고, 설정 파일도 잠깐 바꿔보고, 테스트용 코드도 넣어본다. 이걸 전부 하나로 묶으면 나중에 그 commit이 무엇을 바꿨는지 알 수 없다. Staging Area가 있어서 **"이번 기록에는 이 파일들만 포함"**이라고 고를 수 있다. 장바구니에 담는 것과 결제하는 것이 나뉘어 있어야 무엇을 살지 조정할 수 있는 것과 비슷하다.

이 단계는 `git status`에 나오는 상태와 그대로 대응된다.

| 상태 | 무엇을 뜻하는가 |
|---|---|
| Untracked | Git이 아직 추적하지 않는 새 파일. 한 번도 add된 적이 없다 |
| Modified | 추적 중인 파일이 변경됐다. 아직 stage되지 않았다 |
| Staged | 다음 commit에 포함되도록 선택됐다 |
| Committed | Local Git 기록에 남았다 |

처음에는 Untracked와 Modified가 왜 다르게 표시되는지도 몰랐다. 차이는 **Git이 그 파일을 알고 있느냐**였다.

## Q3. push까지 했는데 왜 main에는 없을까?

처음에는 push하면 코드가 프로젝트에 반영되는 줄 알았다. push는 Local의 commit들을 Remote로 보내는 과정이 맞다. 하지만 `feature/login`에서 작업하고 push했다면 **GitHub의 `feature/login`에 올라간 것**이다. main에는 아무 변화가 없다.

branch는 기존 코드에서 갈라져 나와 독립적으로 작업하는 갈래다. 세 사람이 로그인, 지도, 설정 기능을 모두 같은 곳에서 만들면 누구의 코드가 어디까지인지 알 수 없고, 한 사람의 미완성 코드가 다른 사람의 작업을 망가뜨릴 수 있다. 그래서 나눈다. 잘못되면 그 branch만 버리면 되고, main은 정상 동작하는 상태로 유지할 수 있다. 새 저장소가 생기거나 폴더가 복사되는 것은 아니다.

여기서 main도 오해하기 쉽다. main이 Git에서 특별한 힘을 가진 branch는 아니다. 예전에는 master를 많이 썼고 다른 이름을 쓰기도 한다. "main이니까 자동으로 특별하다"가 아니라 **"팀이 기준으로 정했으니 함부로 건드리지 않는다"**로 이해하는 편이 정확했다.

내 갈래를 그 기준에 합치는 일은 push가 아니라 merge가 한다.

| 구분 | 무엇을 하는가 | 무엇이 바뀌는가 |
|---|---|---|
| Push | Local의 commit을 Remote로 보낸다 (저장소 사이의 이동) | 원격의 내 branch |
| Merge | 한 branch의 내용을 다른 branch에 합친다 (갈래 사이의 합침) | 합쳐지는 쪽 branch |

이 둘을 구분하고 나서야 "push했는데 왜 main에 없지?"라는 질문이 해결됐다. 이동한 곳이 애초에 달랐던 것이다.

## Q4. 코드는 이미 올라갔는데 PR은 왜 만들까?

Pull Request(PR)는 이름 때문에 가장 많이 오해했던 개념이다. PR은 코드를 GitHub에 업로드하는 기능이 아니다. 코드는 push 단계에서 이미 올라가 있고, PR은 **"이 변경사항을 main에 합쳐도 될까요?"** 하고 묻는 공간이다. 내 변경사항을 당겨가 달라(pull)고 요청(request)하는 것이지, 실행이 아니다.

Issue와도 자리가 다르다. Issue는 무엇을 해야 하는지 적어두는 할 일 목록이고, branch는 그 작업을 구현하는 공간, PR은 결과물에 대한 대화다. 다만 Issue가 반드시 있어야 PR을 만들 수 있는 것은 아니다. 도구가 강제하는 순서가 아니라 팀이 정하는 방식이다.

PR에서 하는 코드 리뷰도 처음에는 **오류를 찾아내는 검사**인 줄 알았다. 그래서 리뷰를 받는 게 시험 보는 것처럼 느껴졌다. 하지만 실제로 확인하는 것은 더 넓었다. 원래 하려던 일이 해결됐는지, 다른 기능을 망가뜨리지 않는지, 나중에 다른 사람이 읽고 이해할 수 있는지까지 본다. "이 코드를 우리 프로젝트에 넣어도 되는가"를 함께 판단하는 과정에 가깝다.

리뷰를 남길 때 고르는 세 가지 중에는 Comment와 Request Changes의 차이가 헷갈렸다.

| 선택 | 의미 |
|---|---|
| Approve | 현재 변경사항을 받아들일 수 있다고 본다 |
| Comment | 의견만 남긴다. "이렇게 하면 더 좋을 것 같은데 꼭 고쳐야 하는 건 아니다" |
| Request Changes | merge하기 전에 수정이 필요하다. "이건 고친 다음에 합쳐야 한다" |

팀에 따라 Approve가 몇 개 이상이어야 merge할 수 있게 설정해두기도 한다. 그러면 리뷰가 형식적인 절차가 아니라 실제로 merge를 막는 장치가 된다.

## Q5. 수정 요청을 받으면 PR을 새로 만들어야 할까?

대부분의 경우 그럴 필요가 없다. PR은 특정 branch를 바라보고 있어서, **같은 branch에 commit하고 push하면** 열려 있는 PR에 함께 반영된다.

이걸 알기 전에는 수정할 때마다 PR을 새로 만들어서 번호만 늘렸던 적이 있다. 새로 만들면 오히려 리뷰 대화가 끊긴다. 앞서 나눈 의견과 수정 이력이 이전 PR에 남아 있기 때문이다.

그렇게 수정하다 보면 "오타 수정", "다시 수정", "리뷰 반영" 같은 자잘한 commit이 쌓인다. 합칠 때 이걸 어떻게 남길지는 merge 방식에서 고른다. 특히 Squash Merge를 이해하는 데 시간이 걸렸다.

| 방식 | 대략의 동작 |
|---|---|
| Merge Commit | 양쪽 기록을 모두 남기고 합쳤다는 commit을 하나 추가한다 |
| Squash Merge | 여러 commit을 "로그인 기능 추가"처럼 하나로 정리한 뒤 넣는다 |
| Rebase and Merge | 내 commit들을 기준 branch 뒤에 이어 붙인다 |

어떤 방식이 무조건 낫다고 할 수는 없다. 기록을 자세히 남기고 싶은 프로젝트도 있고, main 히스토리를 깔끔하게 유지하고 싶은 프로젝트도 있다. 팀이 정해둔 방식을 따르면 된다.

## Q6. PR이 merge됐는데 왜 내 main은 그대로일까?

실제로 겪으면 제일 당황스러운 부분이다. GitHub의 main에는 내 코드가 잘 들어가 있는데 VS Code를 보니 내 main은 그대로다. 이유는 Q1과 같다. merge는 **원격에서 일어난 일**이고, 내 컴퓨터는 그 사실조차 모른다.

여기에 `origin/main`까지 나오면 더 헷갈렸다. origin은 원격 저장소에 붙은 별칭이다. clone하면 보통 자동으로 붙지만, GitHub의 다른 이름도 아니고 반드시 origin일 필요도 없다. 그리고 `origin/main`은 GitHub 서버에 있는 branch 그 자체가 아니라, **내 Git이 마지막으로 확인해서 기억해둔 원격 main의 상태**다. 그래서 세 가지가 서로 다를 수 있다.

| 이름 | 상태 예시 | 뜻 |
|---|---|---|
| GitHub의 실제 main | A → B → C → D | 팀원이 D를 올렸다 |
| 내 `origin/main` | A → B → C | 나는 아직 D를 모른다 |
| 내 `main` | A → B | 나는 C도 안 받았다 |

이 차이를 이해하고 나서 Git이 훨씬 덜 헷갈리게 됐다. fetch와 pull의 차이도 여기서 풀렸다. "마지막 확인"을 갱신해주는 동작이 fetch이고, 그 내용을 내 branch에 합치는 것까지 하는 동작이 pull이다.

| 구분 | 원격 정보 가져오기 | 내 branch에 반영 | 내 파일이 바뀌는가 | 쓰는 때 |
|---|---|---|---|---|
| fetch | 한다 | 안 한다 | 안 바뀐다 | 상황만 확인하고 싶을 때 |
| pull | 한다 | 한다 | 바뀐다 | 최신 상태로 맞추고 싶을 때 |

작업 중에 갑자기 파일이 바뀌면 곤란하니까, 먼저 fetch로 확인하고 괜찮을 때 pull하는 순서가 안전했다.

## Q7. 바로 다음 branch를 만들면 안 될까?

내 main이 낡았어도 새 branch는 만들어진다. 문제는 나중에 드러난다. 원격 main에는 팀원이 올린 C까지 있는데 내 main은 B까지라면, **C가 없는 상태에서** 작업을 시작하게 된다. 같은 곳을 건드렸다면 합칠 때 충돌이 나고, 아니더라도 C에서 바뀐 내용을 고려하지 못한 코드가 된다.

그래서 새 작업 전에는 원격에 무엇이 바뀌었는지 가져오고, Local main을 맞춘 다음, 거기서 새 branch를 만든다. 작업이 끝난 뒤에 맞추려면 이미 많이 벌어져 있어서 힘들어진다.

## Q8. 충돌이 나면 Git이 망가진 걸까?

그렇지 않다. Git은 서로 다른 파일을 고쳤거나, 같은 파일이라도 다른 부분을 고쳤다면 대부분 알아서 합친다. 충돌(Conflict)은 같은 파일의 같은 부분을 두 branch에서 서로 다르게 수정해서 **Git이 스스로 판단할 수 없는 상황**이다. 마음대로 하나를 골라버리면 누군가의 작업이 조용히 사라질 테니, 사람이 정해달라고 표시하고 멈추는 것이다.

그럼 표시된 부분에서 한쪽을 지우면 될까? 충돌을 없애는 것 자체는 어렵지 않다. 하지만 기술적으로 해결하는 것과 **올바르게 해결하는 것**은 다르다.

예를 들어 한쪽은 버튼을 파란색으로, 다른 쪽은 초록색으로 바꿨다고 하자. 파란색을 남기면 충돌은 사라진다. 그런데 초록색으로 바꾼 사람에게는 디자인 변경이나 접근성 같은 이유가 있었을 수 있다. 충돌이 난 자리는 두 사람이 같은 곳을 다르게 판단한 자리이고, 그 근거는 코드에 적혀 있지 않다. 그래서 어느 쪽이 맞는지 담당자에게 확인하는 것이 먼저였다.

같은 이유로 AI에게 충돌 해결을 맡기는 것도 조심해야 한다. AI는 문법적으로 말이 되는 결과를 만들 수는 있지만, 두 사람이 왜 다르게 판단했는지는 알 수 없다.

```mermaid
flowchart TD
    A["두 branch를 합침"] --> B{"같은 파일의<br/>같은 부분을<br/>다르게 고쳤나?"}
    B -->|아니요| C["대부분 Git이<br/>알아서 합침"]
    B -->|예| D["충돌 표시 후 멈춤"]
    D --> E["담당자에게<br/>이유 확인"]
    E --> F["사람이 결정"]
```

## Q9. Git이 꼬였다고 느낄 때 무엇부터 해야 할까?

검색하면 명령어가 바로 나온다. 하지만 그 명령어는 특정 상황을 전제로 한 답이라, 내 상황이 그 전제와 다르면 문제가 더 커진다. 특히 기록을 되돌리는 명령은 잘못 쓰면 작업이 사라진다. 그래서 습관을 이렇게 바꿨다. **명령어보다 `git status`를 먼저 본다.** 현재 branch, 수정된 파일, staged 여부, 원격과의 차이가 이 화면 하나에 나타난다.

"분명히 코드를 고쳤는데 사라졌다"고 느낄 때도 사실은 다른 branch로 이동해서 그 branch의 파일을 보고 있는 경우가 많았다. 지금 어디에서 작업하고 있는지를 가리키는 표시가 HEAD이고, branch를 바꾸면 HEAD와 함께 파일 내용도 바뀐다.

그래도 모르겠으면 다음 순서로 내려가며 어디에서 멈춰 있는지 찾는다.

1. 현재 어떤 Repository인가. 엉뚱한 폴더에 있지 않은가
2. 현재 Branch는 의도한 branch가 맞는가
3. `git status`는 어떤가
4. 저장하지 않았거나 stage 안 된 파일이 있는가
5. commit은 했는가
6. push는 했는가
7. PR이 있는가
8. merge됐는가
9. Local과 Remote 중 어느 쪽이 최신인가

`git log`도 팀 프로젝트에서 쓸 일이 생겼다. 이 기능이 언제 들어왔는지, 내 branch가 어느 시점에서 갈라졌는지 볼 때다. commit 메시지를 왜 잘 써야 하는지도 여기서 체감했다. "수정", "ㅇㅇ" 같은 메시지만 잔뜩 있으면 기록을 봐도 아무것도 알 수 없다.

`.gitignore`에는 함정이 하나 있다. 여기에 추가해도 **이미 Git이 추적 중이던 파일은 계속 추적된다.** 추적에서 빼는 작업을 따로 해줘야 한다. Secret이 든 `.env`, 다시 만들 수 있는 Build 결과물, 사람마다 다른 Local 설정은 파일을 만들 때 미리 챙겨두는 게 가장 편했다.

## Q10. "Git 작업 끝났어요"는 어디까지일까?

협업할 때 이 말 때문에 대화가 어긋났다. 한 사람은 commit까지를 "끝냈다"고 말하고, 다른 사람은 merge까지를 "끝났다"고 이해한다. 그러면 "왜 코드가 없냐"는 이야기가 나온다. Database 글의 "DB 연결 완료", Deployment 글의 "배포 성공"과 똑같은 문제가 Git에도 있었다.

지금까지 나온 것을 실제 작업 순서로 이으면 이렇게 된다.

```mermaid
flowchart TD
    S["Local main 최신화<br/>fetch / pull"] --> B[새 branch 생성]
    B --> C["구현 → status 확인<br/>→ add → commit"]
    C --> P["push<br/>원격의 내 branch"]
    P --> Q["PR 생성<br/>합쳐도 될까요?"]
    Q --> R{Review}
    R -->|수정 요청| C
    R -->|승인| M["Merge<br/>원격 main이 최신"]
    M --> S
```

시작과 끝이 둘 다 최신화라는 점, 수정이 있어도 새 PR로 가지 않는다는 점이 눈에 들어온다. 리뷰 인원 수, branch 이름 규칙, merge 방식 같은 세부 규칙은 팀마다 다르다.

그리고 각 칸 사이는 **자동으로 넘어가지 않는다.** 전부 내가 하거나 누군가 해줘야 다음 칸으로 간다. 이것이 Git이 헷갈렸던 이유 전부였다. 그래서 "push까지 했어요", "PR 올렸어요", "merge됐어요"처럼 단계를 말하는 편이 훨씬 정확했다.

이 흐름에서 실제로 쓰게 되는 명령만 적으면 이 정도다.

| 명령어 | 하는 일 |
|---|---|
| `git status` | 지금 상태를 확인한다. 가장 자주 쓰게 된다 |
| `git switch` | 다른 branch로 이동한다 |
| `git branch` | branch 목록을 보거나 새로 만든다 |
| `git fetch` / `git pull` | 원격 정보를 가져온다 / 현재 branch에 반영까지 한다 |
| `git add` / `git commit` | 다음 기록에 넣을 파일을 고른다 / 기록으로 남긴다 |
| `git push` | Local의 commit을 원격으로 보낸다 |
| `git log` | 지금까지의 commit 기록을 본다 |

`reset`이나 강제 push는 넣지 않았다. 이미 있는 기록을 되돌리거나 덮어쓰는 동작이라 다른 사람의 작업에 영향을 줄 수 있다. 상황을 충분히 이해한 뒤에 배우는 게 맞다고 판단했다.

## 정리

이번에도 가장 크게 남은 건 "이것과 저것은 다르다"는 구분이었다.

| 헷갈렸던 둘 | 차이 |
|---|---|
| Git / GitHub | 변경 기록을 관리하는 도구 / 그 저장소를 공유하는 서비스 |
| 저장 / Commit | 디스크에 파일을 쓰는 것 / Git 기록에 한 줄을 남기는 것 |
| Commit / Push | 내 컴퓨터에 기록 / 원격 저장소로 전송 |
| Push / Merge | 저장소 사이의 이동 / branch 사이의 합침 |
| PR / Merge | 합치자는 요청 / 실제로 합치는 실행 |
| main / origin/main | 내 컴퓨터의 main / 마지막으로 확인한 원격 main 상태 |
| Merge 완료 / Local 최신화 | 원격에서 합쳐진 것 / 내 컴퓨터가 그 결과를 받아온 것 |

처음에는 Git을 명령어 목록으로 배우려고 했다. add, commit, push를 순서대로 외웠다. 그런데 정작 문제가 생기면 어떤 명령을 써야 할지 알 수 없었다. **내가 지금 어디에 있는지를 몰랐기 때문**이다.

흐름 그림이 머릿속에 들어오고 나서는 달라졌다. 명령어는 칸과 칸 사이를 이동하는 수단일 뿐이었다. 지금 어느 칸에 있고 어디로 가고 싶은지만 알면, 필요한 명령은 그때 찾아봐도 됐다.

## 더 공부하면 좋은 것

이번 글에서는 개념 위치만 잡고 자세히 다루지 않았다.

- **Rebase** — 기록을 다시 정리해서 이어 붙이는 방식. merge와 결과가 다르게 남는다
- **Cherry-pick** — 특정 commit 하나만 골라서 다른 branch에 가져오는 것
- **Tag** — 특정 시점에 이름표를 붙여두는 것. 버전을 표시할 때 쓴다
- **Release** — Tag를 기준으로 배포 버전을 정리해 공개하는 GitHub 기능
- **Git Hooks** — commit이나 push 같은 시점에 자동으로 실행되는 스크립트
- **GitHub Actions** — PR이나 push에 맞춰 검사와 배포를 자동으로 돌리는 기능
- **Branch Protection** — 특정 branch에 바로 push하지 못하게 막는 설정
- **Conventional Commits** — commit 메시지를 일정한 형식으로 쓰자는 규칙
- **Semantic Versioning** — 버전 번호에 의미를 부여해서 매기는 방식

## 참고 자료

- [Pro Git - Git Basics](https://git-scm.com/book/ko/v2/시작하기-Git-기초)
- [Pro Git - Git Branching](https://git-scm.com/book/en/v2/Git-Branching-Branches-in-a-Nutshell)
- [Pro Git - Working with Remotes](https://git-scm.com/book/en/v2/Git-Basics-Working-with-Remotes)
- [GitHub Docs - About pull requests](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests)
- [GitHub Docs - About merge methods](https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/incorporating-changes-from-a-pull-request/about-pull-request-merges)
