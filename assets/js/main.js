(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

  /* ---------- 動きとあしらい ---------- */
  var reduceMq = window.matchMedia('(prefers-reduced-motion: reduce)');
  var reduce = reduceMq.matches;
  var noAnim = reduce || /[?&]noanim\b/.test(location.search) || !('IntersectionObserver' in window);
  if (!noAnim) document.documentElement.classList.add('anim');

  // 回路の線（TOPのヒーロー線と下層の見出し帯）
  var SVGNS = 'http://www.w3.org/2000/svg';
  var head = $('.page-head');
  if (head) {
    var svg = document.createElementNS(SVGNS, 'svg');
    svg.setAttribute('class', 'head-circuit circuit');
    svg.setAttribute('viewBox', '0 0 520 220');
    svg.setAttribute('preserveAspectRatio', 'xMaxYMid slice');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML =
      '<path d="M520 40H400l-40 40H250l-30-30H150" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M520 70H420l-30 30v40l30 30h100" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".8"/>' +
      '<path d="M520 190H330l-30-30H210" fill="none" stroke="currentColor" stroke-width="1.5"/>' +
      '<path d="M360 80v-50h-60" fill="none" stroke="currentColor" stroke-width="1.2" opacity=".7"/>' +
      '<circle cx="150" cy="50" r="3.5" fill="currentColor"/><circle cx="300" cy="30" r="3" fill="currentColor"/>' +
      '<circle cx="210" cy="160" r="3.5" fill="currentColor"/><circle cx="420" cy="170" r="3" fill="currentColor"/>';
    head.insertBefore(svg, head.firstChild);
  }
  $$('.hero-lines').forEach(function (s) { s.classList.add('circuit'); });
  $$('.circuit').forEach(function (s, si) {
    $$('path', s).forEach(function (p, i) {
      var len = Math.ceil(p.getTotalLength ? p.getTotalLength() : 400);
      p.classList.add('base');
      p.style.setProperty('--len', len);
      p.style.setProperty('--delay', (0.3 + si * 0.25 + i * 0.18) + 's');
      var pulse = p.cloneNode();
      pulse.setAttribute('class', 'pulse');
      pulse.removeAttribute('opacity');
      pulse.style.setProperty('--len', len);
      pulse.style.setProperty('--delay', (0.3 + si * 0.25 + i * 0.7) + 's');
      p.parentNode.insertBefore(pulse, p.nextSibling);
    });
    $$('circle', s).forEach(function (c, i) { c.style.setProperty('--delay', (i * 0.6) + 's'); });
  });

  // スクロールで現れる
  if (!noAnim) {
    var targets = [
      '.notice-box', '.upcoming .sec-head', '.event-card', '.aud-card', '.news .sec-head', '.news .tabs', '.news-list li',
      '.num-card', '.panel', '.join-box', '.h-bar',
      '.status-tabs', '.filters', '.ev-item', '.side > *', '.page-main > *', '.page-single > *:not(.sec)',
      '.sec > *:not(.h-bar)', '.award-card', '.steps li', '.gate-grid li', '.pref-grid li', '.checks li', '.smap > li',
      '.footer-top > *'
    ].join(',');
    var els = $$(targets).filter(function (el) { return !el.closest('.hero') && !el.closest('.page-head') && !el.closest('.drawer'); });
    var groups = new Map();
    els.forEach(function (el) {
      el.classList.add('reveal');
      var p = el.parentNode, n = groups.get(p) || 0;
      el.style.setProperty('--rd', Math.min(n, 6) * 0.08 + 's');
      groups.set(p, n + 1);
    });
    // 表示し終えたら reveal を外す（ホバーの「浮く」を邪魔しない）
    var revealDone = function (el) { el.classList.toggle('reveal', false); el.classList.toggle('is-in', false); el.classList.add('seen'); el.style.removeProperty('--rd'); };
    var revealShow = function (el) {
      if (!el.classList.contains('reveal') || el.classList.contains('is-in')) return;
      el.classList.add('is-in');
      io.unobserve(el);
      if (el.classList.contains('num-card')) countUp(el);
      setTimeout(function () { revealDone(el); }, 1500);
    };
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) { if (en.isIntersecting) revealShow(en.target); });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.12 });
    els.forEach(function (el) { io.observe(el); });
    // 絞り込み・タブで表示が変わったものはすぐ見せる
    document.addEventListener('click', function (e) {
      if (e.target.closest('[role="tab"], .pill')) setTimeout(function () { $$('.reveal:not(.is-in)').forEach(function (el) { if (el.offsetParent && el.getBoundingClientRect().top < innerHeight) revealShow(el); }); }, 30);
    });
    // キーボードで移った先がまだ透明なら、すぐ見せる
    document.addEventListener('focusin', function (e) {
      var r = e.target.closest && e.target.closest('.reveal');
      while (r) { r.style.transition = 'none'; revealShow(r); r = r.parentElement && r.parentElement.closest('.reveal'); }
    });
    // 閲覧中に「視差効果を減らす」をオンにしたら、すべて止めて見せる
    reduceMq.addEventListener('change', function (m) {
      if (!m.matches) return;
      reduce = true;
      document.documentElement.classList.toggle('anim', false);
      $$('.reveal').forEach(revealDone);
    });
  }

  // 数字を数え上げる
  function countUp(card) {
    if (reduce) return;
    var v = $('.v', card);
    var node = v && v.firstChild;
    if (!node || node.nodeType !== 3) return;
    var target = parseInt(node.textContent.replace(/,/g, ''), 10);
    if (!target) return;
    var t0 = null, dur = 1400;
    var step = function (t) {
      if (!t0) t0 = t;
      var k = reduce ? 1 : Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
      node.textContent = Math.round(target * e).toLocaleString('ja-JP');
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  // 読み進み具合のバーと、上に戻るボタン
  var bar = document.createElement('div');
  bar.className = 'progress'; bar.setAttribute('aria-hidden', 'true');
  document.body.appendChild(bar);
  var top = document.createElement('button');
  top.className = 'to-top'; top.type = 'button'; top.setAttribute('aria-label', 'ページの先頭へ戻る');
  top.innerHTML = '<svg class="icon"><use href="#i-arrow"/></svg>';
  document.body.appendChild(top);
  top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduce ? 'auto' : 'smooth' }); var b = $('.brand'); if (b) b.focus({ preventScroll: true }); });
  var ticking = false;
  var onScroll = function () {
    if (ticking) return; ticking = true;
    requestAnimationFrame(function () {
      var h = document.documentElement.scrollHeight - innerHeight;
      bar.style.transform = 'scaleX(' + (h > 0 ? scrollY / h : 0) + ')';
      top.classList.toggle('is-on', scrollY > 600);
      ticking = false;
    });
  };
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  /* search panel */
  var searchBtn = $('[data-search-toggle]');
  var panel = $('#search-panel');
  if (searchBtn && panel) {
    searchBtn.addEventListener('click', function () {
      var open = panel.classList.toggle('is-open');
      searchBtn.setAttribute('aria-expanded', String(open));
      if (open) { var q = $('#q'); if (q) q.focus(); }
    });
  }

  /* drawer menu */
  var drawer = $('#drawer');
  var openBtn = $('[data-menu-open]');
  function setDrawer(open) {
    if (!drawer) return;
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', String(!open));
    if (openBtn) openBtn.setAttribute('aria-expanded', String(open));
    document.body.style.overflow = open ? 'hidden' : '';
    // 背面を操作対象から外す
    ['main', '.site-footer', '.bottom-nav', '.util', '.brand'].forEach(function (s) {
      $$(s).forEach(function (el) { el.inert = open; });
    });
    if (open) { var c = $('.drawer-close', drawer); if (c) c.focus(); }
    else if (openBtn) openBtn.focus();
  }
  if (openBtn) openBtn.addEventListener('click', function () { setDrawer(true); });
  $$('[data-menu-close]').forEach(function (el) { el.addEventListener('click', function () { setDrawer(false); }); });
  document.addEventListener('keydown', function (e) {
    if (!drawer || !drawer.classList.contains('is-open')) return;
    if (e.key === 'Escape') { setDrawer(false); return; }
    if (e.key === 'Tab') {
      var f = $$('a[href], button', $('.drawer-panel', drawer));
      var first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.matchMedia('(min-width: 1024px)').addEventListener('change', function (m) {
    if (m.matches && drawer && drawer.classList.contains('is-open')) setDrawer(false);
  });

  /* 目的から探す：スマホではカードを押すと一覧を開閉 */
  var sp = window.matchMedia('(max-width: 767px)');
  $$('.aud-card').forEach(function (card) {
    var link = $('.aud-head a', card);
    var list = $('ul', card);
    if (!link || !list) return;
    var sync = function () {
      if (sp.matches) {
        link.setAttribute('role', 'button');
        link.setAttribute('aria-expanded', String(card.classList.contains('is-open')));
        link.setAttribute('aria-controls', list.id);
      } else {
        ['role', 'aria-expanded', 'aria-controls'].forEach(function (a) { link.removeAttribute(a); });
      }
    };
    link.addEventListener('click', function (e) {
      if (!sp.matches) return;
      e.preventDefault();
      card.classList.toggle('is-open');
      sync();
    });
    sp.addEventListener('change', sync);
    sync();
  });

  /* news tabs (TOP) */
  var tabWrap = $('[data-news-tabs]');
  if (tabWrap) {
    var tabs = $$('[role="tab"]', tabWrap);
    var items = $$('[data-news-list] li');
    var empty = $('[data-news-empty]');
    var select = function (tab) {
      var cat = tab.getAttribute('data-cat');
      tabs.forEach(function (t) { t.setAttribute('aria-selected', String(t === tab)); t.tabIndex = t === tab ? 0 : -1; });
      var shown = 0;
      items.forEach(function (li) {
        var ok = cat === 'all' || li.getAttribute('data-cat') === cat;
        li.hidden = !ok; if (ok) shown++;
      });
      if (empty) empty.hidden = shown > 0;
    };
    tabs.forEach(function (t, i) {
      t.tabIndex = i === 0 ? 0 : -1;
      t.addEventListener('click', function () { select(t); });
      t.addEventListener('keydown', function (e) {
        var d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
        if (!d) return;
        e.preventDefault();
        var n = tabs[(i + d + tabs.length) % tabs.length]; n.focus(); select(n);
      });
    });
  }

  /* events filter (大会・行事) */
  var list = $('[data-ev-list]');
  if (list) {
    var evs = $$('.ev-item', list);
    var evEmpty = $('[data-ev-empty]');
    var state = { status: 'upcoming', kind: 'all', pref: 'all' };
    var params = new URLSearchParams(location.search);
    if (params.get('status') === 'past') state.status = 'past';

    var statusTabs = $$('[data-status-tabs] [role="tab"]');
    var pills = $$('[data-kind-pills] .pill');
    var pref = $('[data-pref]');
    var countEl = $('[data-count="upcoming"]');
    if (countEl) countEl.textContent = evs.filter(function (e) { return e.getAttribute('data-status') === 'upcoming'; }).length;

    var render = function () {
      statusTabs.forEach(function (t) { t.setAttribute('aria-selected', String(t.getAttribute('data-status') === state.status)); });
      pills.forEach(function (p) { p.setAttribute('aria-pressed', String(p.getAttribute('data-kind') === state.kind)); });
      var shown = 0;
      evs.forEach(function (e) {
        var ok = e.getAttribute('data-status') === state.status &&
          (state.kind === 'all' || e.getAttribute('data-kind') === state.kind) &&
          (state.pref === 'all' || e.getAttribute('data-pref') === state.pref);
        e.hidden = !ok; if (ok) shown++;
      });
      if (evEmpty) evEmpty.hidden = shown > 0;
    };
    statusTabs.forEach(function (t) { t.addEventListener('click', function () { state.status = t.getAttribute('data-status'); render(); }); });
    pills.forEach(function (p) { p.addEventListener('click', function () { state.kind = p.getAttribute('data-kind'); render(); }); });
    if (pref) pref.addEventListener('change', function () { state.pref = pref.value; render(); });

    // 行事へのリンク（#ev-...）で来たら、その行事が見える状態にする
    var showHash = function () {
      var target = location.hash && $(location.hash);
      if (target && target.classList.contains('ev-item')) {
        state.status = target.getAttribute('data-status'); state.kind = 'all'; state.pref = 'all';
        if (pref) pref.value = 'all';
        render();
        target.scrollIntoView({ block: 'center', behavior: 'instant' });
      }
    };
    render();
    showHash();
    window.addEventListener('load', showHash);
    window.addEventListener('hashchange', showHash);
  }

  /* お問い合わせ（見本：送信しない） */
  var form = $('#contact-form');
  if (form) {
    var steps = { input: $('[data-step="input"]'), confirm: $('[data-step="confirm"]'), done: $('[data-step="done"]') };
    var show = function (name) {
      Object.keys(steps).forEach(function (k) { steps[k].hidden = k !== name; });
      var h = $('h2', steps[name]) || $('input:not([type="radio"]), textarea', steps[name]); if (h) { h.focus(); h.scrollIntoView({ block: 'center' }); }
    };
    var t = new URLSearchParams(location.search).get('type');
    if (t) { var r = $('input[name="type"][value="' + t.replace(/[^a-z]/g, '') + '"]', form); if (r) r.checked = true; }
    var rules = [
      ['name', function (v) { return v.trim() !== ''; }],
      ['email', function (v) { return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()); }],
      ['message', function (v) { return v.trim() !== ''; }],
      ['agree', function (v, el) { return el.checked; }]
    ];
    var check = function (el, ok) {
      el.setAttribute('aria-invalid', String(!ok));
      var err = $('#' + el.getAttribute('aria-describedby'));
      if (err) err.hidden = ok;
      return ok;
    };
    rules.forEach(function (r) {
      var el = form.elements[r[0]];
      el.addEventListener(el.type === 'checkbox' ? 'change' : 'blur', function () { if (el.hasAttribute('aria-invalid')) check(el, r[1](el.value, el)); });
    });
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var first = null;
      rules.forEach(function (r) {
        var el = form.elements[r[0]];
        if (!check(el, r[1](el.value, el)) && !first) first = el;
      });
      if (first) { first.focus(); return; }
      var dl = $('.confirm-list', steps.confirm);
      var typeEl = $('input[name="type"]:checked', form);
      var rows = [
        ['お問い合わせの種類', typeEl ? typeEl.nextElementSibling.textContent : ''],
        ['お名前', form.elements.name.value], ['ご所属', form.elements.org.value || '（未入力）'],
        ['メールアドレス', form.elements.email.value], ['お問い合わせ内容', form.elements.message.value]
      ];
      dl.textContent = '';
      rows.forEach(function (r) {
        var d = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd');
        dt.textContent = r[0]; dd.textContent = r[1]; d.appendChild(dt); d.appendChild(dd); dl.appendChild(d);
      });
      show('confirm');
    });
    $('[data-back]', steps.confirm).addEventListener('click', function () { show('input'); });
    $('[data-send]', steps.confirm).addEventListener('click', function () { form.reset(); show('done'); });
  }
})();
