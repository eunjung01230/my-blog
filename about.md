---
layout: default
title: About
permalink: /about/
---

<div class="page-center">

<section class="page-head">

  <h1 class="page-title">About</h1>

</section>

<div class="page-body">

  <p>
    개발하면서 배우고, 헷갈리고, 해결한 과정을 기록합니다.
  </p>

  <p>
    분명히 이해했던 내용을 몇 달 뒤에 처음부터 다시 검색하는 일이 많았습니다.
    그래서 정답만 모아 두는 대신, 어디에서 헷갈렸고 어떻게 이해했는지를 함께 남기기로 했습니다.
    이 블로그의 첫 번째 독자는 미래의 저입니다.
  </p>

  <h2 class="about-heading">기록할 때 지키는 것</h2>

  <ul class="about-rules">
    <li>결과만이 아니라 처음 생각과 바뀐 이유를 함께 적습니다.</li>
    <li>하지 않은 일은 한 것처럼 적지 않습니다. 확인하지 못한 것은 확인하지 못했다고 남깁니다.</li>
    <li>좋아진 숫자만 고르지 않습니다.</li>
  </ul>

  <p>
    프로젝트에서는 기획부터 화면, 서버, DB, 검증까지 이어서 경험해 왔습니다.
    무엇을 만들지만큼 무엇을 뒤로 미룰지 정하는 일도 중요하다고 배웠습니다.
    AI 도구도 함께 쓰지만, 만들어진 결과를 제가 설명할 수 있는 범위를 넓혀 가려고 합니다.
  </p>

  <p class="page-note">
    글의 날짜는 배운 날이나 작업한 날을 기준으로 정리했습니다.
    로컬에서 글을 쓰고 GitHub에는 모아서 올리기 때문에, 커밋 날짜와 다를 수 있습니다.
  </p>

  {%- comment -%} 프로젝트와 맡은 일은 _data/projects.yml, 연락처는 _data/profile.yml 에서 온다 {%- endcomment %}
  <h2 class="about-heading">프로젝트와 맡은 일</h2>

  <ul class="about-projects">
    {%- for project in site.data.projects %}
    <li>
      <a href="{{ '/projects/' | append: project.slug | append: '/' | relative_url }}">{{ project.label }}</a>
      <span>{{ project.summary }}</span>
      <span class="about-project-role">{{ project.team }}{% if project.team and project.role %} · {% endif %}{{ project.role }}</span>
    </li>
    {%- endfor %}
  </ul>

  <p class="about-portfolio">
    <a class="page-action" href="{{ site.url }}/my-portfolio/">포트폴리오 보기 &rarr;</a>
  </p>

  {%- assign profile = site.data.profile %}
  <h2 class="about-heading">연락처</h2>

  <ul class="about-links">
    <li><a href="{{ profile.github_url }}" target="_blank" rel="noopener">GitHub @{{ profile.github_username }}</a></li>
    {%- if profile.email and profile.email != "" %}
    <li><a href="mailto:{{ profile.email }}">{{ profile.email }}</a></li>
    {%- endif %}
  </ul>

</div>

</div>
