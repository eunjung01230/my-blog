/*
  Posts 태그 선택. (_includes/topic-filter.html 의 버튼 → _includes/post-list.html 의 #post-list)
  - 카드의 data-tags 에 버튼의 태그가 하나라도 있으면 남기고, 아니면 data-filtered 를 붙인다.
  - 남은 글은 쪽 넘김(post-pager.js)이 다시 나눈다. (postlist:sorted) 정렬은 그대로 유지된다.
  - 주소가 ?tag=spring-boot 이면 그 태그 하나로 거르고, 버튼 줄 끝에 그 태그를 보여 준다. (홈 학습 지도에서 들어온다)
  - 고른 주제는 주소의 ?topic= 에 남긴다. 글을 읽고 뒤로 가도 그대로다.
  - 이 파일은 post-pager.js 보다 먼저 실행되어야 한다. (버튼 줄이 목록보다 위에 있어 defer 순서가 보장된다)
*/
(function () {
  var nav = document.querySelector('[data-topic-filter]');
  var list = document.getElementById('post-list');
  if (!nav || !list) return;

  var links = Array.prototype.slice.call(nav.querySelectorAll('a[data-topic]'));

  var tagLink = null;

  // 주소의 태그가 붙은 글이 있을 때만 버튼을 만든다. 없는 태그면 전체 글을 보여 준다.
  function linkForTag(tag) {
    if (tagLink) tagLink.remove();
    tagLink = null;
    if (!tag) return null;
    var count = Array.prototype.filter.call(list.querySelectorAll(':scope > .post-card'), function (card) {
      return (card.dataset.tags || '').split('|').indexOf(tag) !== -1;
    }).length;
    if (!count) return null;
    tagLink = document.createElement('a');
    tagLink.href = location.pathname + '?tag=' + encodeURIComponent(tag);
    tagLink.textContent = '#' + tag + ' ';
    var number = document.createElement('span');
    number.textContent = count;
    tagLink.appendChild(number);
    nav.appendChild(tagLink);
    return tagLink;
  }

  function apply(slug, tag) {
    var active = linkForTag(tag);
    var wanted = active ? [tag] : null;
    if (!active) {
      active = links.filter(function (link) { return link.dataset.topic === slug; })[0] || links[0];
      wanted = active.dataset.tags ? active.dataset.tags.split('|') : null;
    }

    links.forEach(function (link) {
      if (link === active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    if (tagLink) tagLink.setAttribute('aria-current', 'true');
    Array.prototype.forEach.call(list.querySelectorAll(':scope > .post-card'), function (card) {
      var tags = (card.dataset.tags || '').split('|');
      card.toggleAttribute('data-filtered', !!wanted && !wanted.some(function (tag) { return tags.indexOf(tag) !== -1; }));
    });
  }

  function applyFromUrl() {
    var params = new URLSearchParams(location.search);
    apply(params.get('topic') || '', params.get('tag') || '');
  }

  nav.addEventListener('click', function (event) {
    var link = event.target.closest('a[data-topic]');
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    var url = new URL(location.href);
    if (link.dataset.topic) url.searchParams.set('topic', link.dataset.topic);
    else url.searchParams.delete('topic');
    url.searchParams.delete('tag');
    url.searchParams.delete('page');
    history.pushState(null, '', url);
    apply(link.dataset.topic);
    list.dispatchEvent(new Event('postlist:sorted'));
  });

  window.addEventListener('popstate', applyFromUrl);

  applyFromUrl();
})();
