/*
  Mermaid 다이어그램 초기화. front matter 에 mermaid: true 가 있는 글에서만 로드된다. (_layouts/default.html)
  - kramdown(Rouge 3.x)은 ```mermaid 블록을 <pre><code class="language-mermaid"> 로 출력한다.
  - 그 <pre> 를 <div class="mermaid"> 로 바꿔 mermaid 가 그리게 한다.
    (textContent 로 옮겨 &gt; 같은 HTML 엔티티를 원래 문법으로 되돌린다)
  - 렌더링에 실패하면 원래 코드 블록을 그대로 둔다.
  - 도식마다 고유 id 를 직접 준다. mermaid.run() 의 기본 id 는 Date.now() 라서,
    같은 밀리초에 시작한 도식끼리 id 가 겹치면 한 자리에 포개져 그려진다.
  - 라이트·다크 모드를 바꾸면 그 모드의 색으로 다시 그린다. (assets/js/theme.js 의 themechange)
*/
(function () {
  if (typeof window.mermaid === 'undefined') return;

  var blocks = document.querySelectorAll('.post-content pre > code.language-mermaid');
  if (!blocks.length) return;

  var nodes = [];
  blocks.forEach(function (code) {
    var pre = code.parentElement;
    var diagram = document.createElement('div');
    diagram.className = 'mermaid';
    diagram.textContent = code.textContent;
    pre.hidden = true;
    pre.insertAdjacentElement('afterend', diagram);
    nodes.push({ pre: pre, diagram: diagram, source: code.textContent });
  });

  var round = 0;

  function draw() {
    var id = ++round;
    var dark = document.documentElement.dataset.theme === 'dark';
    window.mermaid.initialize({ startOnLoad: false, theme: dark ? 'dark' : 'neutral', suppressErrorRendering: true });

    nodes.forEach(function (node, index) {
      window.mermaid.render('mermaid-diagram-' + id + '-' + index, node.source).then(function (result) {
        if (id !== round) return; // 그리는 사이 모드가 또 바뀌었으면 버린다.
        node.diagram.innerHTML = result.svg;
        node.pre.remove();
      }).catch(function () {
        if (id !== round || !node.pre.isConnected) return;
        node.diagram.remove();
        node.pre.hidden = false;
      });
    });
  }

  document.addEventListener('themechange', draw);
  draw();
})();
