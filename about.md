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
