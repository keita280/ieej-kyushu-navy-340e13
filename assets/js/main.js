(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };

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
