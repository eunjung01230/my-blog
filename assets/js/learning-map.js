/*
  홈 학습 지도. (_includes/learning-map.html)
  - 데이터: /learning-map.json — 빌드할 때 전체 글로 만든다. 점 목록과 좌표는 어디에도 직접 적지 않는다.
  - 큰 점 = 카테고리, 작은 점 = 학습 주제(글 태그), 파란 점 = 최근 학습한 주제.
  - 자리(slot)는 연결선 위에 getPointAtLength 로 잡는다. 자리는 카테고리 등록 순서와 화면 폭으로만 정해지므로
    글이 늘어도 점이 움직이지 않는다. 자리가 모자라면 주제 점을 접고, 그래도 모자라면 나머지를 "+" 점 하나로 묶는다.
  - Project 는 큰 점 하나로 두고, 누르면 가지가 뻗어 나와 프로젝트가 작은 점으로 펼쳐진다.
  - 마우스: 올리면 상세 정보, 누르면 이동 · 터치: 누르면 상세 정보, 다시 누르면 닫기
    키보드: Tab 이동, Enter 열기, ↓ 상세 정보로 들어가기, Esc 닫기
*/
(function () {
  var root = document.querySelector('[data-learning-map]');
  if (!root || !window.fetch || !window.ResizeObserver) return;

  var svg = root.querySelector('svg');
  var stage = root.querySelector('.learning-map-stage');
  var popover = root.querySelector('[data-map-popover]');
  var tracks = Array.prototype.slice.call(svg.querySelectorAll('[data-track]'));

  var SVG_NS = 'http://www.w3.org/2000/svg';
  var VIEW_WIDTH = 1536;
  var PROJECT = 'project';
  var BASE_SPOTS = 12;       // 카테고리 자리의 개수. 넘으면 새 카테고리가 주제 자리를 뒤에서부터 쓴다. (기존 점은 그대로)
  var KEEP_TOPICS = 3;       // 카테고리가 늘어도 남겨 둘 주제 자리
  var MIN_GAP = 17;          // 이웃한 점 사이의 최소 거리(px). 누를 수 있는 영역의 지름이기도 하다.
  var TIGHT_GAP = 15;        // 주제 점까지 다 접은 좁은 화면(모바일)의 최소 거리. 터치는 가장 가까운 점을 고르므로 더 좁혀도 된다.
  var TOUCH_REACH = 24;      // 터치는 이 거리(px) 안에서 가장 가까운 점을 고른다.
  var MAX_HIT = 12;          // 누를 수 있는 영역의 최대 반지름(px)
  var EDGE = 8;              // 상세 정보와 그림 가장자리 사이(px)
  var RECENT_TOPICS = 3;
  var TAG_LIMIT = 3;
  var RADIUS = { category: 5.25, topic: 2.75, recent: 3.5, project: 3.25, group: 6.5 };

  var data = null;
  var unit = 1;              // 화면 1px 이 SVG 좌표로 얼마인지
  var layoutKey = '';
  var nodes = [];            // 지금 화면에 있는 점
  var active = null;         // 상세 정보가 열린 점
  var projectNode = null;
  var expanded = false;
  var timer = 0;
  var pointerType = 'mouse';
  var muteFocus = false;

  var picker = root.querySelector('[data-map-picker]'); // 배경 선택기 (learning-map-scene.js)
  var lineLayer = svg.querySelector('.learning-map-lines');
  var highlight = svgElement('path', { 'class': 'learning-map-highlight' });
  var nodeLayer = svgElement('g', {});
  lineLayer.insertBefore(highlight, lineLayer.querySelector('.learning-map-ink'));
  svg.appendChild(nodeLayer);

  function svgElement(name, attributes) {
    var element = document.createElementNS(SVG_NS, name);
    Object.keys(attributes).forEach(function (key) { element.setAttribute(key, attributes[key]); });
    return element;
  }

  function createElement(tag, className, text) {
    var element = document.createElement(tag);
    if (className) element.className = className;
    if (text != null) element.textContent = text;
    return element;
  }

  function link(className, text, href) {
    var element = createElement('a', className, text);
    element.href = href;
    return element;
  }

  /* ---------- 데이터 정리 ---------- */

  function countTags(posts, skip) {
    var counts = Object.create(null);
    posts.forEach(function (post) {
      post.tags.forEach(function (tag) {
        if (!skip || !skip[tag]) counts[tag] = (counts[tag] || 0) + 1;
      });
    });
    return Object.keys(counts).map(function (tag) { return { tag: tag, count: counts[tag] }; })
      .sort(function (a, b) { return b.count - a.count || (a.tag < b.tag ? -1 : 1); });
  }

  function prepare(json) {
    var labels = json.labels || {};
    var posts = json.posts.map(function (post) {
      // 같은 태그가 한 글에 두 번 적혀도 한 번만 센다.
      post.tags = (post.tags || []).map(String).filter(function (tag, i, all) { return all.indexOf(tag) === i; });
      return post;
    });

    // 태그 이름이 카테고리와 같거나 그 카테고리 글 대부분에 붙어 있으면 주제를 가려내지 못하므로 뺀다. (예: my-blog 의 blog)
    var broad = Object.create(null);
    json.categories.forEach(function (category) { broad[category.slug] = true; });

    var categories = json.categories.map(function (category) {
      var own = posts.filter(function (post) { return post.category === category.slug; });
      if (own.length >= 10) {
        countTags(own).forEach(function (item) { if (item.count > own.length * 0.6) broad[item.tag] = true; });
      }
      return { slug: category.slug, label: category.label, description: category.description, url: category.url, posts: own };
    });

    var topics = Object.create(null);
    categories.forEach(function (category) {
      category.tags = countTags(category.posts, broad);
      if (category.slug === PROJECT) return;
      // 주제는 그 태그를 가장 많이 쓴 카테고리에 한 번만 속한다. (같은 주제가 두 점으로 나오지 않게)
      category.tags.forEach(function (item) {
        var topic = topics[item.tag];
        if (!topic) topic = topics[item.tag] = { tag: item.tag, best: 0 };
        if (item.count > topic.best) {
          topic.best = item.count;
          topic.category = category;
        }
      });
    });
    var topicList = Object.keys(topics).map(function (tag) {
      var topic = topics[tag];
      var skip = Object.create(broad);
      skip[tag] = true;
      topic.posts = posts.filter(function (post) { return post.tags.indexOf(tag) !== -1; });
      topic.related = countTags(topic.posts, skip);
      topic.label = labels[tag] || tag.split('-').map(function (word) {
        return word.charAt(0).toUpperCase() + word.slice(1);
      }).join(' ');
      return topic;
    }).sort(function (a, b) { return b.best - a.best || (a.tag < b.tag ? -1 : 1); });

    // 최근 주제: 최신 글부터 보며 카테고리마다 하나씩. 한 글에 태그가 여럿이면 글이 많은 주제, 같으면 먼저 적은 태그를 고른다.
    var recent = [];
    posts.some(function (post) {
      if (post.category === PROJECT || recent.some(function (topic) { return topic.category.slug === post.category; })) return false;
      var found = post.tags.map(function (tag) { return topics[tag]; }).filter(function (topic) {
        return topic && topic.category.slug === post.category;
      }).sort(function (a, b) { return b.best - a.best; })[0];
      if (found) recent.push(found);
      return recent.length === RECENT_TOPICS;
    });

    var projects = json.projects.map(function (project) {
      project.posts = posts.filter(function (post) { return post.project === project.slug; });
      return project;
    }).filter(function (project) { return project.url && project.posts.length; });

    return {
      postsUrl: json.posts_url, projectsUrl: json.projects_url,
      categories: categories, topics: topicList, recent: recent, projects: projects
    };
  }

  function tagUrl(tag) {
    return data.postsUrl + '?tag=' + encodeURIComponent(tag);
  }

  /* ---------- 자리 잡기 ---------- */

  function range(path, from, to) {
    var total = path.getTotalLength();
    return { path: path, total: total, start: total * from, length: total * (to - from) };
  }

  function place(track, index, count, kind) {
    var at = track.start + track.length * (index + 0.5) / count;
    var point = track.path.getPointAtLength(at);
    return { track: track, at: at, x: point.x, y: point.y, kind: kind };
  }

  // 카테고리 자리를 선 길이에 비례해 나누고, 이웃한 카테고리 사이에 주제 자리를 둔다.
  // topicsPerTrack: 선 하나에 둘 주제 자리의 최대 개수. 화면이 좁을수록 줄인다.
  function makeSlots(spots, topicsPerTrack) {
    var ranges = tracks.map(function (path) {
      return range(path, parseFloat(path.dataset.from), parseFloat(path.dataset.to));
    });
    var sum = ranges.reduce(function (total, item) { return total + item.length; }, 0);
    var shares = ranges.map(function (item) { return spots * item.length / sum; });
    var counts = shares.map(Math.floor);
    var left = spots - counts.reduce(function (a, b) { return a + b; }, 0);
    shares.map(function (share, i) { return { i: i, rest: share - counts[i] }; })
      .sort(function (a, b) { return b.rest - a.rest || a.i - b.i; })
      .slice(0, left).forEach(function (item) { counts[item.i]++; });

    var slots = [];
    var spot = 0;
    ranges.forEach(function (track, t) {
      var count = counts[t];
      var sequence = [];
      var topicCount = 0;
      function addTopic(near) {
        if (topicCount++ < topicsPerTrack) sequence.push({ kind: 'topic', near: near });
      }
      for (var i = 0; i < count; i++) {
        if (count === 1) addTopic([spot]);
        sequence.push({ kind: 'category', spot: spot });
        if (i < count - 1 && (i % 2 === 0 || (count % 2 === 1 && i === count - 2))) addTopic([spot, spot + 1]);
        spot++;
      }
      sequence.forEach(function (item, index) {
        var slot = place(track, index, sequence.length, item.kind);
        slot.spot = item.spot;
        slot.near = item.near;
        slots.push(slot);
      });
    });
    return slots;
  }

  function nearest(slot, slots) {
    return slots.reduce(function (min, other) {
      return other === slot ? min : Math.min(min, Math.hypot(other.x - slot.x, other.y - slot.y) / unit);
    }, Infinity);
  }

  function fits(slots, gap) {
    return slots.every(function (slot) { return nearest(slot, slots) >= gap; });
  }

  function chooseLayout() {
    var spots = BASE_SPOTS;
    var slots;
    for (var topics = 4; topics > 0; topics--) {
      slots = makeSlots(spots, topics);
      if (fits(slots, MIN_GAP)) return { key: spots + '-' + topics, spots: spots, slots: slots };
    }
    for (; spots > 2; spots--) {
      slots = makeSlots(spots, 0);
      if (fits(slots, TIGHT_GAP)) break;
    }
    return { key: spots + '-0', spots: spots, slots: slots };
  }

  /* ---------- 점 만들기 ---------- */

  function assign(layout) {
    layout.slots.filter(function (slot) { return slot.kind === 'topic'; }).slice(KEEP_TOPICS).reverse()
      .slice(0, Math.max(0, data.categories.length - layout.spots))
      .forEach(function (slot) {
        slot.kind = 'category';
        slot.spot = layout.spots++;
      });

    var shown = data.categories;
    var rest = [];
    if (shown.length > layout.spots) {
      rest = shown.slice(layout.spots - 1).filter(function (item) { return item.posts.length && item.url; });
      shown = shown.slice(0, layout.spots - 1);
    }
    // 글이 없는 카테고리는 점을 만들지 않고 자리만 비워 둔다. 첫 글이 생기면 그 자리에 나타난다.
    function categoryAt(spot) {
      var category = shown[spot];
      return category && category.posts.length && category.url ? category : null;
    }

    var used = [];
    var topicAt = [];
    var topicSlots = layout.slots.filter(function (slot) { return slot.kind === 'topic'; });
    function take(slot, pool, near) {
      var topic = pool.filter(function (item) {
        return used.indexOf(item) === -1 && (!near || near.indexOf(item.category) !== -1);
      })[0];
      if (!topic) return;
      used.push(topic);
      topicAt[layout.slots.indexOf(slot)] = topic;
    }
    // 최근 주제가 먼저, 다음은 글이 많은 주제. 옆 카테고리가 아직 없는 자리는 남은 주제로 채운다.
    var open = [];
    topicSlots.forEach(function (slot) {
      var near = slot.near.map(categoryAt).filter(Boolean);
      if (!near.length) { open.push(slot); return; }
      var index = layout.slots.indexOf(slot);
      take(slot, data.recent, near);
      if (!topicAt[index]) take(slot, data.topics, near);
    });
    open.forEach(function (slot) {
      take(slot, data.recent);
      if (!topicAt[layout.slots.indexOf(slot)]) take(slot, data.topics);
    });

    var items = [];
    layout.slots.forEach(function (slot, index) {
      if (slot.kind === 'topic') {
        var topic = topicAt[index];
        if (topic) items.push({ slot: slot, kind: 'topic', item: topic, recent: data.recent.indexOf(topic) !== -1 });
        return;
      }
      if (rest.length && slot.spot === layout.spots - 1) {
        items.push({ slot: slot, kind: 'group', item: { title: '카테고리 더 보기', items: rest } });
        return;
      }
      var category = categoryAt(slot.spot);
      if (!category) return;
      // 자리가 없어 접힌 최근 주제는 그 카테고리 점이 대신 파란색을 띤다.
      var folded = data.recent.some(function (topicItem) {
        return topicItem.category === category && used.indexOf(topicItem) === -1;
      });
      items.push({ slot: slot, kind: 'category', item: category, recent: folded });
    });
    return items;
  }

  function labelOf(node) {
    var item = node.item;
    if (node.kind === 'group') return item.title + ' ' + item.items.length + '개';
    var text = item.label + ', ';
    if (node.kind === 'topic') text += item.category.label + ' 학습 주제, ';
    else if (node.kind === 'project') text += '프로젝트, ';
    else text += '카테고리, ';
    return text + '글 ' + item.posts.length + '개' + (node.recent ? ', 최근 학습' : '');
  }

  function hrefOf(node) {
    if (node.kind === 'topic') return tagUrl(node.item.tag);
    if (node.kind === 'group' || isProjectRoot(node)) return '';
    return node.item.url;
  }

  function isProjectRoot(node) {
    return node.kind === 'category' && node.item.slug === PROJECT && data.projects.length > 0;
  }

  function addNode(node, before) {
    var href = hrefOf(node);
    var element = svgElement(href ? 'a' : 'g', { 'class': 'learning-map-node is-' + node.kind + (node.recent ? ' is-recent' : '') });
    if (href) element.setAttribute('href', href);
    else {
      element.setAttribute('role', 'button');
      element.setAttribute('tabindex', '0');
      element.setAttribute('aria-expanded', 'false');
    }
    element.setAttribute('aria-label', labelOf(node));

    var radius = node.kind === 'topic' && node.recent ? RADIUS.recent : RADIUS[node.kind];
    node.hit = svgElement('circle', { 'class': 'learning-map-hit' });
    element.appendChild(node.hit);
    element.appendChild(svgElement('circle', { 'class': 'learning-map-dot', r: radius }));
    // 최근 학습은 색만으로 구별하지 않도록 바깥에 고리를 하나 더 두른다.
    if (node.recent) element.appendChild(svgElement('circle', { 'class': 'learning-map-ring', r: radius + 2.75 }));
    if (node.kind === 'group') element.appendChild(svgElement('path', { 'class': 'learning-map-plus', d: 'M-3 0H3M0 -3V3' }));
    node.element = element;
    bind(node);
    nodeLayer.insertBefore(element, before || null);
    nodes.push(node);
    return node;
  }

  function position() {
    svg.style.setProperty('--map-unit', unit);
    nodes.forEach(function (node) {
      node.element.setAttribute('transform', 'translate(' + node.slot.x.toFixed(2) + ' ' + node.slot.y.toFixed(2) + ') scale(' + unit.toFixed(4) + ')');
      // 이웃과의 거리의 절반까지만 넓혀 누르는 영역이 겹치지 않게 한다.
      var gap = nearest(node.slot, nodes.map(function (other) { return other.slot; }));
      node.hit.setAttribute('r', Math.min(MAX_HIT, gap / 2).toFixed(2));
    });
  }

  function render() {
    var width = stage.getBoundingClientRect().width;
    if (!width || !data) return;
    unit = VIEW_WIDTH / width;
    var layout = chooseLayout();
    hide();
    if (layout.key !== layoutKey) {
      layoutKey = layout.key;
      collapse();
      nodes = [];
      nodeLayer.textContent = '';
      projectNode = null;
      assign(layout).forEach(function (node) {
        addNode(node);
        if (isProjectRoot(node)) projectNode = node;
      });
    } else if (expanded) {
      // 폭이 바뀌면 가지에 놓을 수 있는 개수도 달라지므로 다시 펼친다.
      collapse();
      expand();
    }
    position();
  }

  /* ---------- Project 펼치기 ---------- */

  // Project 점에서 오른쪽 아래 빈 하늘로 뻗는 두 가지. 끝점은 수평선 위쪽의 고정된 여백이다.
  function branchPaths(slot) {
    var x = slot.x;
    var y = slot.y;
    var side = x < 900 ? 1 : -1;
    var upper = { x: side > 0 ? 1200 : x - 440, y: 482 };
    var lower = { x: side > 0 ? 1170 : x - 420, y: 574 };
    function curve(end, a, b) {
      var dx = end.x - x;
      return 'M' + x + ' ' + y +
        ' C' + (x + dx * 0.28) + ' ' + (y + a) + ' ' + (x + dx * 0.6) + ' ' + (end.y + b) + ' ' + end.x + ' ' + end.y;
    }
    return [curve(upper, 88, -34), curve(lower, 160, 26)];
  }

  function expand() {
    if (!projectNode || expanded) return;
    expanded = true;
    projectNode.element.setAttribute('aria-expanded', 'true');
    root.classList.add('is-expanded');

    var branches = branchPaths(projectNode.slot).map(function (d) {
      var path = svgElement('path', { 'class': 'learning-map-branch', d: d });
      lineLayer.insertBefore(path, highlight);
      var track = range(path, 0.2, 1);
      path.style.setProperty('--map-length', track.total);
      return track;
    });

    var projects = data.projects;
    var roomEach = Math.max(1, Math.floor(Math.min(branches[0].length, branches[1].length) / unit / (MIN_GAP + 2)));
    var each = Math.min(roomEach, Math.max(4, Math.ceil(projects.length / 2)));
    var slots = [];
    branches.forEach(function (track) {
      for (var i = 0; i < each; i++) slots.push(place(track, i, each, 'project'));
    });

    var shown = projects;
    var rest = [];
    if (projects.length > slots.length) {
      shown = projects.slice(0, slots.length - 1);
      rest = projects.slice(slots.length - 1);
    }
    var before = projectNode.element.nextSibling;
    shown.forEach(function (project, i) {
      addNode({ slot: slots[i], kind: 'project', item: project, child: true }, before);
    });
    if (rest.length) {
      addNode({ slot: slots[slots.length - 1], kind: 'group', item: { title: '프로젝트 더 보기', items: rest }, child: true }, before);
    }
    position();
  }

  function collapse() {
    if (!expanded) return;
    expanded = false;
    root.classList.remove('is-expanded');
    if (active && active.child) hide();
    var focusInside = nodes.some(function (node) { return node.child && node.element === document.activeElement; });
    nodes = nodes.filter(function (node) {
      if (node.child) node.element.remove();
      return !node.child;
    });
    Array.prototype.forEach.call(lineLayer.querySelectorAll('.learning-map-branch'), function (path) { path.remove(); });
    if (projectNode) {
      projectNode.element.setAttribute('aria-expanded', 'false');
      if (focusInside) focusQuietly(projectNode.element);
    }
    position();
  }

  /* ---------- 상세 정보 ---------- */

  // 대표 태그 3개만 보이고, 나머지는 +N 을 누르면 그 자리에서 펼친다.
  function tagRow(names, toLink) {
    var row = createElement('p', 'learning-map-tags');
    function add(name) {
      row.appendChild(toLink ? link('', '#' + name, tagUrl(name)) : createElement('span', '', name));
    }
    names.slice(0, TAG_LIMIT).forEach(add);
    var rest = names.slice(TAG_LIMIT);
    if (rest.length) {
      var more = createElement('button', '', '+' + rest.length);
      more.type = 'button';
      more.setAttribute('aria-label', '나머지 ' + rest.length + '개 보기');
      more.addEventListener('click', function () {
        var next = row.childNodes.length - 1;
        more.remove();
        rest.forEach(add);
        row.classList.add('is-open');
        if (toLink) row.childNodes[next].focus({ preventScroll: true });
        // 누르던 자리에서 창이 튀지 않게, 늘어난 만큼만 위로 올린다.
        var maxTop = root.offsetHeight - popover.offsetHeight - EDGE;
        if (popover.offsetTop < root.offsetHeight) popover.style.top = Math.max(EDGE, Math.min(popover.offsetTop, maxTop)) + 'px';
      });
      row.appendChild(more);
    }
    return row;
  }

  function tagNames(list) {
    return list.map(function (item) { return item.tag; });
  }

  // 맨 아래 한 줄: 숫자·날짜와 이동 링크
  function footer(facts, text, href) {
    var row = createElement('p', 'learning-map-foot');
    facts.forEach(function (item) {
      var fact = createElement('span', '', item[0] + ' ');
      fact.appendChild(createElement('strong', '', item[1]));
      row.appendChild(fact);
    });
    row.appendChild(link('learning-map-more', text, href));
    return row;
  }

  function latestPost(posts) {
    var box = createElement('p', 'learning-map-latest');
    box.appendChild(createElement('span', '', '최근 기록'));
    var title = link('', posts[0].title, posts[0].url);
    title.title = posts[0].title;
    box.appendChild(title);
    return box;
  }

  function fill(node) {
    var item = node.item;
    popover.textContent = '';
    function add(element) { popover.appendChild(element); }

    add(createElement('p', 'learning-map-title', item.title || item.label));
    popover.setAttribute('aria-label', item.title || item.label);

    if (node.kind === 'group') {
      var list = createElement('ul', 'learning-map-list');
      item.items.forEach(function (entry) {
        var row = createElement('li');
        row.appendChild(link('', entry.label, entry.url));
        row.appendChild(createElement('span', '', entry.posts.length + '개'));
        list.appendChild(row);
      });
      add(list);
      return;
    }

    if (node.kind === 'topic') {
      add(createElement('p', 'learning-map-desc', item.category.label));
      if (item.related.length) add(tagRow(tagNames(item.related), true));
      add(latestPost(item.posts));
      add(footer([['관련 글', item.posts.length + '개'], ['최근', item.posts[0].date]], '글 보기 →', tagUrl(item.tag)));
      return;
    }

    if (node.kind === 'project') {
      if (item.summary) add(createElement('p', 'learning-map-desc', item.summary));
      if (item.stack && item.stack.length) add(tagRow(item.stack, false));
      add(latestPost(item.posts));
      add(footer([['관련 글', item.posts.length + '개'], ['최근', item.posts[0].date]], '상세 보기 →', item.url));
      return;
    }

    if (item.description) add(createElement('p', 'learning-map-desc', item.description));
    if (isProjectRoot(node)) {
      var latest = item.posts[0];
      var project = data.projects.filter(function (entry) { return entry.slug === latest.project; })[0];
      var facts = [['프로젝트', data.projects.length + '개']];
      if (project) facts.push(['최근', project.label]);
      if (item.tags.length) add(tagRow(tagNames(item.tags), true));
      add(footer(facts, '전체 프로젝트 →', data.projectsUrl));
      return;
    }
    if (item.tags.length) add(tagRow(tagNames(item.tags), true));
    add(footer([['학습 기록', item.posts.length + '개'], ['최근', item.posts[0].date]], '글 보기 →', item.url));
  }

  // 그림 안에서 다른 점을 가장 적게 가리는 자리를 찾고, 그중 지금 점에서 가까운 곳에 띄운다.
  // 옆 점을 덮으면 선을 따라 마우스를 옮길 때 다음 점을 고를 수 없다. 그림이 낮아 점을 피할 수 없으면(모바일) 그림 바로 아래에 띄운다.
  function placePopover() {
    if (!active) return;
    var box = root.getBoundingClientRect();
    var w = popover.offsetWidth;
    var h = popover.offsetHeight;
    var maxX = Math.max(EDGE, box.width - w - EDGE);
    var maxY = box.height - h - EDGE;
    var roomy = maxY >= h; // 그림 높이의 절반을 넘게 차지하면 점을 피할 수 없다.
    var spots = nodes.map(function (node) {
      var hit = node.hit.getBoundingClientRect();
      return {
        x: hit.left + hit.width / 2 - box.left,
        y: hit.top + hit.height / 2 - box.top,
        // 펼친 프로젝트를 보는 중이면 다른 프로젝트를 가리지 않는 것이 먼저다.
        cost: node === active ? 100000 : (active.child && node.child ? 5000 : 1000),
        reach: hit.width / 2 + 3
      };
    });
    var dot = spots[nodes.indexOf(active)];
    // 점에서 사각형까지의 거리
    function distance(spot, left, top) {
      return Math.hypot(Math.max(left - spot.x, 0, spot.x - left - w), Math.max(top - spot.y, 0, spot.y - top - h));
    }

    var best = { left: Math.max(EDGE, Math.min(dot.x - w / 2, maxX)), top: box.height + EDGE, cost: Infinity };
    for (var top = maxY; roomy && top >= EDGE; top -= 6) {
      for (var left = maxX; left >= EDGE; left -= 6) {
        var cost = distance(dot, left, top);
        for (var i = 0; i < spots.length && cost < best.cost; i++) {
          if (distance(spots[i], left, top) < spots[i].reach) cost += spots[i].cost;
        }
        if (cost < best.cost) best = { left: left, top: top, cost: cost };
      }
    }
    popover.style.left = Math.round(best.left) + 'px';
    popover.style.top = Math.round(best.top) + 'px';
  }

  // 점 양옆으로 이웃한 점까지의 선만 진하게 한다.
  function emphasize(node) {
    var track = node.slot.track;
    var near = nodes.filter(function (other) { return other.slot.track === track && other !== node; })
      .map(function (other) { return other.slot.at; });
    var from = Math.max.apply(null, [0].concat(near.filter(function (at) { return at < node.slot.at; })));
    var to = Math.min.apply(null, [track.total].concat(near.filter(function (at) { return at > node.slot.at; })));
    highlight.setAttribute('d', track.path.getAttribute('d'));
    highlight.setAttribute('stroke-dasharray', '0 ' + from + ' ' + (to - from) + ' ' + track.total);
    highlight.classList.add('is-on');
  }

  function show(node) {
    clearTimeout(timer);
    if (active === node || root.classList.contains('is-picking')) return;
    hide();
    active = node;
    node.element.classList.add('is-active');
    if (node.kind === 'group') node.element.setAttribute('aria-expanded', 'true');
    emphasize(node);
    fill(node);
    popover.hidden = false;
    placePopover();
  }

  function hide() {
    clearTimeout(timer);
    if (!active) return;
    active.element.classList.remove('is-active');
    if (active.kind === 'group') active.element.setAttribute('aria-expanded', 'false');
    active = null;
    highlight.classList.remove('is-on');
    popover.hidden = true;
  }

  function hideSoon() {
    clearTimeout(timer);
    timer = setTimeout(function () {
      if (!popover.contains(document.activeElement)) hide();
    }, 320);
  }

  function focusQuietly(element) {
    muteFocus = true;
    element.focus({ preventScroll: true });
    muteFocus = false;
  }

  function toggleProject() {
    if (expanded) collapse();
    else expand();
  }

  /* ---------- 입력 ---------- */

  function bind(node) {
    var element = node.element;

    element.addEventListener('pointerenter', function (event) {
      if (event.pointerType !== 'mouse') return;
      clearTimeout(timer);
      // 상세 정보로 옮겨 가는 길에 다른 점을 스쳐도 바로 바뀌지 않게 잠깐 기다린다.
      timer = setTimeout(function () { show(node); }, active && active !== node ? 140 : 40);
    });
    element.addEventListener('pointerleave', function (event) {
      if (event.pointerType === 'mouse') hideSoon();
    });

    element.addEventListener('focus', function () {
      if (!muteFocus && element.matches(':focus-visible')) show(node);
    });
    element.addEventListener('blur', function () {
      if (active === node && pointerType === 'keyboard') hideSoon();
    });

    element.addEventListener('click', function (event) {
      if (isTouch()) {
        event.preventDefault(); // 터치는 바로 이동하지 않고 아래 svg click 에서 상세 정보를 연다.
        return;
      }
      if (node === projectNode) {
        hide();
        toggleProject();
      } else if (node.kind === 'group') show(node);
    });

    element.addEventListener('keydown', function (event) {
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        show(node);
        var first = popover.querySelector('a, button');
        if (first) first.focus({ preventScroll: true });
      } else if ((event.key === 'Enter' || event.key === ' ') && !element.hasAttribute('href')) {
        event.preventDefault();
        if (node === projectNode) toggleProject();
        else if (active === node) hide();
        else show(node);
      }
    });
  }

  function isTouch() {
    return pointerType === 'touch' || pointerType === 'pen';
  }

  function nodeNear(event) {
    var found = null;
    var min = TOUCH_REACH;
    nodes.forEach(function (node) {
      var box = node.hit.getBoundingClientRect();
      var distance = Math.hypot(box.left + box.width / 2 - event.clientX, box.top + box.height / 2 - event.clientY);
      if (distance < min) { min = distance; found = node; }
    });
    return found;
  }

  svg.addEventListener('click', function (event) {
    if (!isTouch()) return;
    var node = nodeNear(event);
    if (!node) return;
    if (node === projectNode) {
      toggleProject();
      if (expanded) show(node);
      else hide();
    } else if (active === node) hide();
    else show(node);
  });

  popover.addEventListener('pointerenter', function () { clearTimeout(timer); });
  popover.addEventListener('pointerleave', function (event) {
    if (event.pointerType === 'mouse') hideSoon();
  });
  popover.addEventListener('focusout', function (event) {
    if (pointerType === 'keyboard' && event.relatedTarget && !popover.contains(event.relatedTarget)) hideSoon();
  });

  document.addEventListener('pointerdown', function (event) {
    pointerType = event.pointerType || 'mouse';
    if (popover.contains(event.target) || nodeLayer.contains(event.target)) return;
    if (isTouch() && svg.contains(event.target) && nodeNear(event)) return;
    hide();
    if (picker && picker.contains(event.target)) return; // 배경을 바꾸는 동안 펼친 프로젝트는 그대로 둔다.
    collapse();
  }, true);
  root.addEventListener('learning-map:picker', hide);

  document.addEventListener('keydown', function (event) {
    pointerType = 'keyboard';
    if (event.key !== 'Escape' || (!active && !expanded)) return;
    if (document.querySelector('dialog[open]') || root.classList.contains('is-picking')) return;
    if (active) {
      var element = active.element;
      var inside = popover.contains(document.activeElement);
      hide();
      if (inside) focusQuietly(element);
    } else {
      collapse();
    }
  }, true);

  /* ---------- 시작 ---------- */

  fetch(root.dataset.src)
    .then(function (response) {
      if (!response.ok) throw new Error(response.status);
      return response.json();
    })
    .then(function (json) {
      data = prepare(json);
      // observe 하면 곧바로 한 번 불려 첫 화면도 여기서 그린다. 사이드바를 여닫아 폭이 바뀔 때도 같다.
      var lastWidth = 0;
      new ResizeObserver(function () {
        var width = stage.getBoundingClientRect().width;
        if (Math.abs(width - lastWidth) < 0.5) return;
        lastWidth = width;
        render();
      }).observe(stage);
    })
    .catch(function (error) {
      // 배경 그림과 기본 연결선은 HTML 에 있으므로 그대로 보인다.
      console.warn('학습 지도 데이터를 불러오지 못했습니다.', error);
    });
})();
