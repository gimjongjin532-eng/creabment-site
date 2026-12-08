// 프롬프트 복사 버튼
document.querySelectorAll('.prompt').forEach(function (box) {
  var btn = box.querySelector('.copy-btn');
  var pre = box.querySelector('pre');
  if (!btn || !pre) return;
  btn.addEventListener('click', function () {
    var text = pre.innerText;
    var done = function () {
      btn.textContent = '복사됨 ✓';
      btn.classList.add('done');
      setTimeout(function () { btn.textContent = '복사'; btn.classList.remove('done'); }, 1800);
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(done).catch(function () { fallback(text); done(); });
    } else { fallback(text); done(); }
  });
});
function fallback(text) {
  var ta = document.createElement('textarea');
  ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
  document.body.appendChild(ta); ta.select();
  try { document.execCommand('copy'); } catch (e) {}
  document.body.removeChild(ta);
}

// 목차를 탭으로: 한 번에 한 단계만 보여 줌 (스크립트가 꺼져 있으면 예전처럼 한 줄로 길게 보임)
(function () {
  var toc = document.querySelector('.doc .toc');
  if (!toc) return;
  var doc = toc.parentNode;
  var links = [].slice.call(toc.querySelectorAll('a[href^="#"]'));
  var heads = links.map(function (a) { return document.getElementById(a.getAttribute('href').slice(1)); });
  if (!heads.length || heads.some(function (h) { return !h || h.parentNode !== doc; })) return;
  var end = doc.querySelector('.doc-end');

  var panels = heads.map(function (h, i) {
    var p = document.createElement('section');
    p.className = 'tab-panel';
    doc.insertBefore(p, h);
    var stop = heads[i + 1] || end || null;
    var n = h;
    while (n && n !== stop) { var next = n.nextSibling; p.appendChild(n); n = next; }
    return p;
  });

  var bar = document.createElement('div');
  bar.className = 'tabs';
  bar.setAttribute('role', 'tablist');
  var tabs = links.map(function (a, i) {
    var t = document.createElement('button');
    t.type = 'button'; t.className = 'tab'; t.setAttribute('role', 'tab');
    var step = heads[i].querySelector('.step');
    if (step) { var b = document.createElement('b'); b.textContent = step.textContent; t.appendChild(b); }
    t.appendChild(document.createTextNode(a.textContent));
    t.addEventListener('click', function () { show(i, true); });
    bar.appendChild(t);
    return t;
  });
  doc.insertBefore(bar, toc);
  document.documentElement.classList.add('js-tabs');

  panels.forEach(function (p, i) {
    var nav = document.createElement('div');
    nav.className = 'tab-nav';
    [[i - 1, '← 이전'], [i + 1, '다음 →']].forEach(function (d) {
      var j = d[0];
      var btn = document.createElement('button');
      btn.type = 'button';
      if (j < 0 || j >= panels.length) { btn.style.visibility = 'hidden'; }
      else {
        btn.textContent = (j < i ? '← ' : '') + links[j].textContent + (j > i ? ' →' : '');
        btn.className = j > i ? 'next' : 'prev';
        btn.addEventListener('click', function () { show(j, true); });
      }
      nav.appendChild(btn);
    });
    p.appendChild(nav);
  });

  var current = -1;
  function show(i, jump) {
    if (i < 0 || i >= panels.length) return;
    current = i;
    panels.forEach(function (p, k) { p.hidden = k !== i; });
    tabs.forEach(function (t, k) { t.classList.toggle('on', k === i); t.setAttribute('aria-selected', k === i ? 'true' : 'false'); });
    var t = tabs[i];
    bar.scrollLeft = t.offsetLeft - (bar.clientWidth - t.offsetWidth) / 2;
    if (history.replaceState) history.replaceState(null, '', '#' + heads[i].id);
    if (jump) {
      var y = bar.getBoundingClientRect().top + window.pageYOffset - 67;
      if (window.pageYOffset > y) window.scrollTo(0, y);
    }
  }
  function fromHash() {
    var id = location.hash.slice(1);
    for (var i = 0; i < heads.length; i++) if (heads[i].id === id) return i;
    return -1;
  }
  var first = fromHash();
  show(first < 0 ? 0 : first, false);
  if (first < 0 && history.replaceState) history.replaceState(null, '', location.pathname + location.search);
  if (first >= 0) {
    var toBar = function () { window.scrollTo(0, bar.getBoundingClientRect().top + window.pageYOffset - 67); };
    toBar(); window.addEventListener('load', toBar);
  }
  window.addEventListener('hashchange', function () { var i = fromHash(); if (i >= 0 && i !== current) show(i, true); });
})();