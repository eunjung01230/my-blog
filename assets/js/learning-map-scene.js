/*
  홈 학습 지도의 배경(낮·노을·밤과 그림 스타일)과 배경 선택기. (_includes/learning-map.html)
  - 배경 목록은 _data/home.yml 의 learning_map.backgrounds. 라디오의 data-image · data-plane 으로 받는다.
  - 자동: 방문자 기기의 시각으로 낮·노을·밤 중에서 고르고, 다음 경계 시각에 한 번만 다시 확인한다. 직접 고르면 시간과 무관하게 고정한다.
  - 그림만 바꾸고 SVG·점·상세 정보(learning-map.js)는 건드리지 않는다. 선과 점의 색은 CSS 가 data-scene 으로 바꾼다.
  - 처음부터 맞는 그림 한 장만 받도록 지도 바로 뒤에서 defer 없이 실행한다.
*/
(function () {
  var root = document.querySelector('[data-learning-map]');
  var picker = root && root.querySelector('[data-map-picker]');
  if (!picker) return;

  var KEY = 'my-blog.learning-map.home.v1';
  var AUTO = 'auto';
  var FALLBACK = 'day';
  var STARTS = [[6, 'day'], [17, 'sunset'], [20, 'night']]; // 시작 시각(시). 첫 시각 전은 마지막 장면(밤)이다.
  var FADE = 500; // custom.css 의 --map-fade 와 같다.

  var stage = root.querySelector('.learning-map-stage');
  var tail = root.querySelector('[data-map-tail]');
  var button = picker.querySelector('[data-picker-button]');
  var panel = picker.querySelector('[data-picker-panel]');
  var current = picker.querySelector('[data-picker-current]');
  var now = picker.querySelector('[data-picker-now]');
  var options = {};
  Array.prototype.forEach.call(picker.querySelectorAll('input'), function (input) {
    options[input.value] = { input: input, label: input.dataset.label, image: input.dataset.image, plane: input.dataset.plane };
  });

  var mode = AUTO;
  var memoryOnly = false;    // 저장하지 못했으면 이 페이지에서만 기억한다.
  var wanted = '';           // 마지막으로 요청한 장면
  var request = 0;
  var boundaryTimer = 0;
  var cleanTimer = 0;
  var byArrow = false;

  /* ---------- 설정값과 시각 ---------- */

  function readMode() {
    if (memoryOnly) return mode;
    try {
      var saved = localStorage.getItem(KEY);
      return Object.prototype.hasOwnProperty.call(options, saved) ? saved : AUTO;
    } catch (e) {
      memoryOnly = true;
      return mode;
    }
  }

  function saveMode() {
    try {
      localStorage.setItem(KEY, mode);
      memoryOnly = false;
    } catch (e) {
      memoryOnly = true;
    }
  }

  function sceneAt(date) {
    return STARTS.reduce(function (scene, start) {
      return date.getHours() >= start[0] ? start[1] : scene;
    }, STARTS[STARTS.length - 1][1]);
  }

  function nextBoundary(date) {
    var next = new Date(date);
    var start = STARTS.filter(function (item) { return item[0] > date.getHours(); })[0];
    if (!start) next.setDate(next.getDate() + 1);
    next.setHours((start || STARTS[0])[0], 0, 0, 0);
    return next;
  }

  /* ---------- 그림 바꾸기 ---------- */

  function paint(scene) {
    root.dataset.scene = scene;
    tail.setAttribute('d', tail.dataset.from + ' ' + options[scene].plane);
  }

  function newImage(scene) {
    var image = new Image(1536, 1024);
    image.alt = stage.dataset.alt;
    image.src = options[scene].image;
    return image;
  }

  function showFirst(scene) {
    var image = newImage(scene);
    image.onerror = function () {
      image.remove();
      if (scene === FALLBACK || wanted !== scene) return;
      wanted = FALLBACK;
      showFirst(FALLBACK);
    };
    stage.insertBefore(image, stage.querySelector('svg'));
    paint(scene);
  }

  // 새 그림이 준비된 뒤에 지금 그림 위로 겹쳐 나타낸다. 그 사이 다른 장면을 고르면 먼저 요청한 그림은 버린다.
  function changeTo(scene) {
    var id = ++request;
    var image = newImage(scene);
    image.decode().then(function () {
      if (id !== request) return;
      clearTimeout(cleanTimer);
      if (stage.querySelector('img')) image.className = 'is-entering';
      stage.insertBefore(image, stage.querySelector('svg'));
      paint(scene);
      cleanTimer = setTimeout(function () {
        Array.prototype.forEach.call(stage.querySelectorAll('img'), function (old) { if (old !== image) old.remove(); });
        image.className = '';
      }, FADE + 50);
    }).catch(function () {
      // 받지 못하면 지금 보이는 그림을 그대로 둔다. 다시 고르면 다시 시도한다.
      if (id === request) wanted = root.dataset.scene;
    });
  }

  function update() {
    var date = new Date();
    var timed = sceneAt(date);
    var scene = mode === AUTO ? timed : mode;

    clearTimeout(boundaryTimer);
    if (mode === AUTO) boundaryTimer = setTimeout(update, nextBoundary(date) - date);

    options[mode].input.checked = true;
    current.textContent = options[mode].label;
    button.setAttribute('aria-label', '배경: ' + options[mode].label); // 보이는 글자는 선택값뿐이라 무엇인지 함께 읽어 준다.
    now.textContent = '지금 ' + options[timed].label;

    if (scene === wanted) return;
    var first = !wanted;
    wanted = scene;
    if (first) showFirst(scene);
    else changeTo(scene);
  }

  function refresh() {
    mode = readMode();
    update();
  }

  /* ---------- 선택창 ---------- */

  function isOpen() {
    return !panel.hidden;
  }

  function open() {
    update();
    byArrow = false;
    panel.hidden = false;
    button.setAttribute('aria-expanded', 'true');
    root.classList.add('is-picking'); // 열려 있는 동안 learning-map.js 가 상세 정보를 띄우지 않는다.
    root.dispatchEvent(new CustomEvent('learning-map:picker'));
    options[mode].input.focus({ preventScroll: true });
  }

  function close(returnFocus) {
    if (!isOpen()) return;
    panel.hidden = true;
    button.setAttribute('aria-expanded', 'false');
    root.classList.remove('is-picking');
    if (returnFocus) button.focus({ preventScroll: true });
  }

  button.addEventListener('click', function () {
    if (isOpen()) close(true);
    else open();
  });

  panel.addEventListener('change', function (event) {
    mode = event.target.value;
    saveMode();
    update();
  });

  // 화살표 키는 라디오를 옮길 때마다 click 도 일으킨다. 그때는 열어 둔 채 배경만 바꾸고, 누르거나 Enter·Space 로 고르면 닫는다.
  panel.addEventListener('keydown', function (event) {
    byArrow = event.key.indexOf('Arrow') === 0;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      close(true);
    }
  });
  panel.addEventListener('pointerdown', function () { byArrow = false; });
  panel.addEventListener('click', function (event) {
    if (event.target.tagName === 'INPUT' && !byArrow) close(true);
  });

  picker.addEventListener('focusout', function (event) {
    if (event.relatedTarget && !picker.contains(event.relatedTarget)) close(false);
  });

  document.addEventListener('pointerdown', function (event) {
    if (!isOpen() || picker.contains(event.target)) return;
    close(false);
    // 포커스를 받지 않는 빈 곳을 눌렀을 때만 버튼으로 돌려놓는다.
    setTimeout(function () {
      if (!isOpen() && document.activeElement === document.body) button.focus({ preventScroll: true });
    });
  });

  document.addEventListener('keydown', function (event) {
    if (event.key === 'Escape' && isOpen()) close(true);
  });

  /* ---------- 시작 ---------- */

  window.addEventListener('pageshow', refresh);
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) refresh();
  });
  refresh();
  picker.hidden = false;
})();
