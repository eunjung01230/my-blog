/*
  글 목록 쪽 넘김. (_includes/post-list.html 의 #post-list 와 바로 아래 [data-post-pager])
  - 한 쪽에 보일 개수는 목록의 data-per-page 에서 읽는다.
  - 정렬(post-sort.js)이 바꾼 카드 순서를 그대로 나눈다. 정렬이 바뀌면 1쪽부터 다시 보여 준다. 태그를 고를 때도 같다. (postlist:sorted)
  - 지금 쪽은 주소의 ?page= 에 남긴다. 글을 읽고 뒤로 가면 보던 쪽이 나온다. (1쪽은 주소에 남기지 않는다)
  - JS 가 없으면 모든 글이 한 번에 보인다.
*/
(function () {
  var list = document.getElementById('post-list');
  var nav = document.querySelector('[data-post-pager]');
  if (!list || !nav) return;

  var perPage = parseInt(list.dataset.perPage, 10) || 10;

  function cards() {
    return Array.prototype.slice.call(list.querySelectorAll(':scope > .post-card'));
  }

  // 태그 선택(post-filter.js)에서 빠진 글은 data-filtered 가 붙어 있다. 쪽은 남은 글만으로 나눈다.
  function kept() {
    return cards().filter(function (card) { return !card.hasAttribute('data-filtered'); });
  }

  if (cards().length <= perPage) return;
  var total = Math.ceil(kept().length / perPage);

  function pageFromUrl() {
    total = Math.ceil(kept().length / perPage);
    var page = parseInt(new URLSearchParams(location.search).get('page'), 10) || 1;
    return Math.max(Math.min(page, total), 1);
  }

  function urlFor(page) {
    var url = new URL(location.href);
    if (page > 1) url.searchParams.set('page', page);
    else url.searchParams.delete('page');
    url.hash = '';
    return url.pathname + url.search;
  }

  // 처음 · 끝 · 지금 쪽과 그 양옆만 보이고, 건너뛴 곳은 0(…)으로 둔다. 한 쪽만 건너뛸 때는 그 번호를 보여 준다.
  function pageNumbers(current) {
    var shown = [];
    for (var page = 1; page <= total; page++) {
      if (page === 1 || page === total || Math.abs(page - current) <= 1) shown.push(page);
    }
    return shown.reduce(function (result, page) {
      var last = result[result.length - 1];
      if (last && page - last === 2) result.push(page - 1);
      else if (last && page - last > 2) result.push(0);
      result.push(page);
      return result;
    }, []);
  }

  function item(text, page, options) {
    var enabled = page >= 1 && page <= total;
    var element = document.createElement(enabled ? 'a' : 'span');
    element.className = 'post-pager-item' + (options.step ? ' is-step' : '');
    element.textContent = text;
    if (enabled) {
      element.href = urlFor(page);
      element.dataset.page = page;
      element.setAttribute('aria-label', options.label);
      if (options.current) element.setAttribute('aria-current', 'page');
    } else {
      element.setAttribute('aria-hidden', 'true');
    }
    return element;
  }

  function render(current) {
    cards().forEach(function (card) { card.hidden = true; });
    var shown = kept();
    total = Math.ceil(shown.length / perPage);
    shown.forEach(function (card, index) {
      card.hidden = Math.floor(index / perPage) !== current - 1;
    });
    list.classList.remove('is-first-page');

    nav.textContent = '';
    nav.appendChild(item('‹', current - 1, { step: true, label: '이전 쪽' }));
    pageNumbers(current).forEach(function (page) {
      nav.appendChild(item(page ? String(page) : '…', page, { label: page + '쪽', current: page === current }));
    });
    nav.appendChild(item('›', current + 1, { step: true, label: '다음 쪽' }));
    nav.hidden = total < 2;
  }

  nav.addEventListener('click', function (event) {
    var link = event.target.closest('a[data-page]');
    if (!link || event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    var page = parseInt(link.dataset.page, 10);
    history.pushState(null, '', urlFor(page));
    render(page);
    window.scrollTo(0, 0);
    list.focus({ preventScroll: true });
  });

  list.addEventListener('postlist:sorted', function () {
    history.replaceState(null, '', urlFor(1));
    render(1);
  });

  window.addEventListener('popstate', function () { render(pageFromUrl()); });

  render(pageFromUrl());
})();
