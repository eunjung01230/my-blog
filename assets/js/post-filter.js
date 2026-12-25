/*
  Posts 태그 선택. (_includes/topic-filter.html 의 버튼 → _includes/post-list.html 의 #post-list)
  - 카드의 data-tags 에 버튼의 태그가 하나라도 있으면 남기고, 아니면 data-filtered 를 붙인다.
  - 남은 글은 쪽 넘김(post-pager.js)이 다시 나눈다. (postlist:sorted) 정렬은 그대로 유지된다.
  - 고른 주제는 주소의 ?topic= 에 남긴다. 글을 읽고 뒤로 가도 그대로다.
  - 이 파일은 post-pager.js 보다 먼저 실행되어야 한다. (버튼 줄이 목록보다 위에 있어 defer 순서가 보장된다)
*/
(function () {
  var nav = document.querySelector('[data-topic-filter]');
  var list = document.getElementById('post-list');
  if (!nav || !list) return;

  var links = Array.prototype.slice.call(nav.querySelectorAll('a[data-topic]'));

  function apply(slug) {
    var active = links.filter(function (link) { return link.dataset.topic === slug; })[0] || links[0];
    var wanted = active.dataset.tags ? active.dataset.tags.split('|') : null;

    links.forEach(function (link) {
      if (link === active) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    Array.prototype.forEach.call(list.querySelectorAll(':scope > .post-card'), function (card) {
      var tags = (card.dataset.tags || '').split('|');
      card.toggleAttribute('data-filtered', !!wanted && !wanted.some(function (tag) { return tags.indexOf(tag) !== -1; }));
    });
  }

  function topicFromUrl() {
    return new URLSearchParams(location.search).get('topic') || '';
  }

  nav.addEventListener('click', function (event) {
    var link = event.target.closest('a[data-topic]');
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    var url = new URL(location.href);
    if (link.dataset.topic) url.searchParams.set('topic', link.dataset.topic);
    else url.searchParams.delete('topic');
    url.searchParams.delete('page');
    history.pushState(null, '', url);
    apply(link.dataset.topic);
    list.dispatchEvent(new Event('postlist:sorted'));
  });

  window.addEventListener('popstate', function () { apply(topicFromUrl()); });

  apply(topicFromUrl());
})();
