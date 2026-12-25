---
layout: default
title: 방명록
permalink: /guestbook/
---

{%- comment -%}
  방명록 (Giscus).
  글은 GitHub Discussions 에 저장되고, 작성은 GitHub 로그인 후 할 수 있다.
  mapping="specific" + 고정 term + strict 로, 페이지 주소와 상관없이 항상 같은 Discussion 하나에 연결된다.
  설정값은 _config.yml 의 giscus 에서 관리한다.
{%- endcomment -%}
{%- assign giscus = site.giscus -%}

<div class="page-center">

<section class="page-head">

  <h1 class="page-title">방명록</h1>

  <p class="page-meta">블로그에 들른 이야기를 남겨 주세요. GitHub 계정으로 로그인하면 글을 쓸 수 있습니다.</p>

</section>


<div class="guestbook-page">

  {%- assign giscus_ready = false -%}
  {%- if giscus.repo and giscus.repo != "" and giscus.repo_id and giscus.repo_id != "" -%}
    {%- if giscus.category and giscus.category != "" and giscus.category_id and giscus.category_id != "" -%}
      {%- assign giscus_ready = true -%}
    {%- endif -%}
  {%- endif -%}

  {%- if giscus_ready -%}
  <div class="giscus"
       data-repo="{{ giscus.repo | escape }}"
       data-repo-id="{{ giscus.repo_id | escape }}"
       data-category="{{ giscus.category | escape }}"
       data-category-id="{{ giscus.category_id | escape }}"
       data-mapping="specific"
       data-term="{{ giscus.term | default: 'Guestbook' | escape }}"
       data-strict="1"
       data-reactions-enabled="1"
       data-emit-metadata="0"
       data-input-position="top"
       data-theme="light"
       data-lang="ko"
       data-loading="lazy"></div>
  <script>
    // 처음부터 지금 모드(라이트·다크)로 불러오도록 설정을 옮겨 담아 넣는다. 이후 전환은 assets/js/theme.js 가 알린다.
    (function () {
      var box = document.querySelector('.giscus');
      var script = document.createElement('script');
      box.dataset.theme = document.documentElement.dataset.theme;
      Object.assign(script.dataset, box.dataset);
      script.src = 'https://giscus.app/client.js';
      script.crossOrigin = 'anonymous';
      script.async = true;
      box.insertAdjacentElement('afterend', script);
    })();
  </script>
  {%- else -%}
  <p class="guestbook-pending">방명록 준비 중입니다.</p>
  {%- endif -%}

</div>

</div>
