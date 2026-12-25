/*
  라이트 · 다크 모드 전환 버튼. (_includes/sidebar.html 맨 아래)
  - 첫 화면의 모드는 깜빡이지 않도록 _layouts/default.html 의 head 에서 먼저 정한다. (html 의 data-theme)
  - 직접 고르기 전에는 기기 설정을 따르고, 고른 뒤에는 localStorage('theme') 의 light · dark 를 쓴다.
  - 색은 custom.css 의 [data-theme="dark"] 에 있다. CSS 로 바꿀 수 없는 Mermaid 도식은 'themechange' 를 받아 다시 그린다.
*/
(function () {
  var KEY = 'theme';
  var GISCUS = 'https://giscus.app';
  var root = document.documentElement;
  var button = document.querySelector('[data-theme-toggle]');
  var device = window.matchMedia('(prefers-color-scheme: dark)');
  var picked = null; // 저장하지 못하는 브라우저에서는 이 페이지에서만 기억한다.

  function saved() {
    try {
      var value = localStorage.getItem(KEY);
      return value === 'light' || value === 'dark' ? value : picked;
    } catch (e) {
      return picked;
    }
  }

  function apply() {
    var theme = saved() || (device.matches ? 'dark' : 'light');
    if (button) button.setAttribute('aria-pressed', String(theme === 'dark'));
    if (root.dataset.theme === theme) return;
    root.dataset.theme = theme;
    syncGuestbook();
    document.dispatchEvent(new CustomEvent('themechange'));
  }

  if (button) {
    button.addEventListener('click', function () {
      picked = root.dataset.theme === 'dark' ? 'light' : 'dark';
      try { localStorage.setItem(KEY, picked); } catch (e) {}
      apply();
    });
  }

  /* 방명록(Giscus)은 다른 사이트의 iframe 이라, 준비됐다는 첫 메시지를 받은 뒤에 모드를 알려 준다. */
  var guestbook = document.querySelector('.giscus[data-theme]');
  var guestbookReady = false;

  function syncGuestbook() {
    var frame = document.querySelector('iframe.giscus-frame');
    if (!guestbookReady || !frame || guestbook.dataset.theme === root.dataset.theme) return;
    guestbook.dataset.theme = root.dataset.theme;
    frame.contentWindow.postMessage({ giscus: { setConfig: { theme: root.dataset.theme } } }, GISCUS);
  }

  if (guestbook) {
    window.addEventListener('message', function (event) {
      if (event.origin !== GISCUS) return;
      guestbookReady = true;
      syncGuestbook();
    });
  }

  if (device.addEventListener) device.addEventListener('change', apply);
  window.addEventListener('storage', apply);  // 다른 탭에서 바꿨을 때
  window.addEventListener('pageshow', apply); // 뒤로 가기로 돌아왔을 때
  apply();
})();
