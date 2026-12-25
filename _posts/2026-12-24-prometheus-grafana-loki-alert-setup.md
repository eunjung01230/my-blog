---
layout: post
title: "장애를 내가 먼저 알 수 있을까? — Prometheus, Grafana, Loki 설치부터 알람까지"
description: "최근 5분 결제 성공률이 90% 아래로 1분간 이어지면 Slack으로 알리게 했다. 서버가 꺼진 것을 알리는 알람은 아직 없다."
date: 2026-12-24 22:30:00 +0900
categories: dev-setup
learningOrder: 110
tags:
  - prometheus
  - grafana
  - loki
  - alerting
---

12월 23일에 Prometheus와 Grafana를, 24일에 Loki를 설치했다. [메트릭]({{ site.baseurl }}{% post_url 2026-12-23-actuator-metrics-k6-slo %})과 [로그]({{ site.baseurl }}{% post_url 2026-12-24-loki-structured-logging-mdc %})에서 무엇을 볼지 배웠다면, 이 글은 그것을 **내 PC에 연결하고 알람까지 울려 본 기록**이다.

## Q1. 프로그램이 왜 세 개나 필요할까?

![앱의 메트릭은 Prometheus가 가져가고 로그는 Loki로 보내며 Grafana가 둘에 물어보는 구조]({{ site.baseurl }}/assets/images/lecture/practice/obs-map.png)

| 프로그램 | 버전 | 맡은 일 | 켜는 방법 |
|---|---|---|---|
| Prometheus | 3.17.0 | 숫자를 가져와 쌓는다 | 압축을 풀고 직접 실행 |
| Loki | 3.7 | 로그를 받아 쌓는다 | 실행 파일 하나 |
| Grafana | 13.4.1 | 그리고 알린다 | 설치하면 Windows 서비스 |

Grafana 화면이 비어 있다고 Grafana만 보면 안 된다. 스스로 가진 데이터가 없으므로 **그 앞의 어디가 끊겼는지**를 거슬러 올라가야 한다.

## Q2. 설치했는데 왜 내 앱이 안 보일까?

내려받은 Prometheus의 기본 설정은 자기 자신만 지켜본다. 내 앱을 직접 적어 줘야 한다.

```yaml
global:
  scrape_interval: 5s          # 5초마다 가져간다

scrape_configs:
  - job_name: lms
    metrics_path: /actuator/prometheus
    static_configs:
      - targets: ['localhost:8081']   # API는 8080, 관리용은 8081
```

여기서 8080을 적으면 앱은 켜져 있는데 값은 오지 않는다. 관리용 주소를 8081로 나눠 두었기 때문이다. Prometheus의 `/targets` 화면에서 `lms`가 UP인지 보면 바로 알 수 있다.

5초는 그래프가 빨리 움직이게 하려는 실습용 값이다. 짧을수록 자세하지만 그만큼 많이 쌓인다.

## Q3. 켜는 순서도 중요할까?

앱은 켜지자마자 Loki로 로그를 보낸다. 그래서 Loki를 앱보다 먼저 켰다.

1. Loki를 켜고 `localhost:3100/ready`가 `ready`인지 본다.
2. 앱을 켜고 `localhost:8081/actuator/health`를 본다.
3. Prometheus를 켜고 `/targets`에서 UP인지 본다.
4. Grafana에 Prometheus(9090)와 Loki(3100)를 데이터 소스로 등록한다.

하나 켤 때마다 확인하면, 마지막에 그래프가 비어 있을 때 처음부터 다시 볼 필요가 없다.

## Q4. 쌓인 데이터는 어디에 있을까?

글을 쓰며 폴더를 찾아봤다. Loki는 설정에 저장할 폴더를 적어 두어 따로 모여 있었다. 그런데 Prometheus는 따로 정하지 않아 **프로그램 폴더 안의 `data`**에 쌓였고, 이틀 만에 399MB였다.

실습에서는 괜찮지만, 새 버전으로 바꾸며 폴더를 지우면 기록도 함께 사라진다. 다음에는 실행할 때 `--storage.tsdb.path`로 저장할 곳을 따로 정하려고 한다.

## Q5. 그래프를 계속 보고 있어야 할까?

사람이 24시간 볼 수는 없다. 그래서 **최근 5분 결제 성공률이 90% 아래로 1분 동안 이어지면** Slack으로 알리는 규칙을 만들었다.

```text
sum(rate(lms_payment_results_total{result="completed"}[5m]))
  / sum(rate(lms_payment_results_total[5m]))   < 0.9
```

CPU가 아니라 결제 성공률을 고른 이유는, 사용자가 겪는 문제와 바로 이어지기 때문이다. CPU가 높아도 결제가 잘 되면 급하지 않고, CPU가 낮아도 결제가 안 되면 급하다.

결제가 실패하도록 만든 뒤 상태가 바뀐 시각이다.

![12시 52분 10초에 Pending, 53분 10초에 Alerting, 59분 40초에 Normal로 바뀐 알람 기록]({{ site.baseurl }}/assets/images/lecture/practice/obs-alert.png)

## Q6. 왜 바로 울리지 않게 했을까?

잠깐 튄 값마다 울리면 사람은 곧 알람을 무시하게 된다. 1분을 더 지켜보면 헛울림이 줄어든다. 대신 **그만큼 늦게 안다.** 풀리는 것도 늦다. 최근 5분을 기준으로 계산하므로 문제가 사라진 뒤에도 실패 기록이 5분 창에서 빠져나갈 때까지 기다려야 한다.

그날 세 번 시험했는데 모두 1분 뒤에 울렸고, 풀리는 데는 6분 남짓 걸렸다.

## Q7. 알람이 조용하면 정상일까?

아니다. 앱이 아예 꺼지면 결제 기록도 없어서 성공률을 계산할 수 없다. 나는 데이터가 없을 때 정상으로 두었다. 결제가 없는 새벽마다 울리는 것을 막기 위해서다.

그러면 **서버가 죽었을 때 이 알람은 울리지 않는다.** "앱이 응답하는가"를 보는 알람이 따로 필요하다. 내가 만든 규칙은 아직 결제 성공률 하나라서, 다음에 추가할 것으로 적어 두었다.

## Q8. 알람에는 무엇을 적을까?

"결제 성공률 하락"만 오면 받은 사람은 무엇을 할지 다시 찾아야 한다. 그래서 세 가지를 넣었다.

| 넣은 것 | 예 |
|---|---|
| 지금 값과 기준 | 최근 5분 결제 성공률, 약속 90% |
| 먼저 볼 곳 | Loki에서 `{app="lms", level="WARN"}` |
| 할 일 | 실패한 사람을 찾아 재결제 안내, 결제사에 연락 |

규칙을 만들고 5분 뒤에는 관련 그래프도 연결했다. 알람을 받고 바로 그래프로 갈 수 있게 하기 위해서다.

## 정리

| 화면이 비었을 때 | 볼 곳 |
|---|---|
| 그래프가 없다 | Prometheus `/targets`가 UP인가 |
| UP인데 값이 없다 | 앱에 요청이 있었나 |
| 로그가 없다 | Loki가 `ready`인가, 라벨 이름이 맞나 |
| 알람이 없다 | 정상인가, 데이터가 없는 것인가 |

그래프가 뜨는 것은 연결이 됐다는 뜻이다. 알람까지 울려 보니 모니터링의 목적은 **받은 사람이 바로 움직이게 하는 것**에 더 가까웠다.
