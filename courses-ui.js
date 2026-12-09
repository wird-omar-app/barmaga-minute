/* صفحة الكورسات: نسب التقدم الحقيقية، البحث، المفضلة، وكروت قريبًا */
(function () {
  'use strict';
  var FAV = 'bm_fav';
  function favs() { try { return JSON.parse(localStorage.getItem(FAV) || '[]') || []; } catch (e) { return []; } }
  function saveFavs(a) { try { localStorage.setItem(FAV, JSON.stringify(a)); } catch (e) {} }
  function isFav(h) { return favs().some(function (f) { return f.href === h; }); }
  function paintFavs() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-fav]'), function (b) { b.classList.toggle('on', isFav(b.getAttribute('data-fav'))); });
  }
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-fav]');
    if (!b) return;
    e.preventDefault(); e.stopPropagation();
    var h = b.getAttribute('data-fav'), a = favs();
    if (isFav(h)) a = a.filter(function (f) { return f.href !== h; });
    else a.push({ href: h, title: b.getAttribute('data-title') || h, kind: b.getAttribute('data-kind') || 'course' });
    saveFavs(a); paintFavs();
  }, true);
  paintFavs();

  function toast(t) {
    if (window.BM_auth && window.BM_auth.toast) { window.BM_auth.toast(t); return; }
    alert(t);
  }
  Array.prototype.forEach.call(document.querySelectorAll('[data-soon]'), function (c) {
    function go() { toast('\u0644\u0633\u0647 \u0645\u0641\u064a\u0634 \u062f\u0631\u0648\u0633 \u0645\u062a\u0627\u062d\u0629. \u0647\u0646\u0628\u062f\u0623 \u0641\u064a\u0647 \u0642\u0631\u064a\u0628.'); }
    c.addEventListener('click', go);
    c.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
  });

  /* التقدم الحقيقي بعد الدخول، ومن غير دخول الشريط فاضي */
  document.addEventListener('bm:stats', function (ev) {
    var st = ev.detail; if (!st) return;
    Array.prototype.forEach.call(document.querySelectorAll('[data-bar]'), function (i) {
      var id = i.getAttribute('data-bar'), p = st.per[id];
      if (p) i.style.width = p.pct + '%';
    });
    Array.prototype.forEach.call(document.querySelectorAll('.mk-c[data-course]'), function (c) {
      var id = c.getAttribute('data-course'), p = st.per[id], b = c.querySelector('[data-start] b');
      var en = window.BM_ENROLLED;
      if (b && en && en[id] === false) { b.textContent = '\u0627\u0634\u062a\u0631\u0643 \u0641\u064a \u0627\u0644\u0643\u0648\u0631\u0633'; return; }
      if (p && b) b.textContent = p.passed ? '\u0631\u0627\u062c\u0639 \u0627\u0644\u0643\u0648\u0631\u0633' : (p.done > 0 ? '\u0643\u0645\u0651\u0644 \u0627\u0644\u0643\u0648\u0631\u0633' : '\u0627\u0628\u062f\u0623 \u0627\u0644\u0643\u0648\u0631\u0633');
    });
  });
  if (window.BM_STATS) document.dispatchEvent(new CustomEvent('bm:stats', { detail: window.BM_STATS }));

  /* البحث في الكورسات والدروس */
  var q = document.getElementById('mkQ'), res = document.getElementById('mkRes');
  function norm(s) { return String(s || '').toLowerCase().replace(/[\u064b-\u065f\u0640]/g, '').replace(/[\u0623\u0625\u0622]/g, '\u0627').replace(/\u0649/g, '\u064a').replace(/\u0629/g, '\u0647'); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function run() {
    var t = norm(q.value.trim());
    if (!t) { res.className = 'mk-res'; res.innerHTML = ''; return; }
    var idx = window.BM_SEARCH || [], out = [];
    idx.forEach(function (it) { if (norm(it.t).indexOf(t) > -1 || (it.k && norm(it.k).indexOf(t) > -1)) out.push(it); });
    res.className = 'mk-res show';
    res.innerHTML = out.length ? out.slice(0, 12).map(function (it) {
      return '<a href="' + esc(it.h) + '"><span>' + esc(it.t) + '</span><small>' + esc(it.c) + '</small></a>';
    }).join('') : '<p>\u0645\u0641\u064a\u0634 \u0646\u062a\u064a\u062c\u0629 \u0644\u0644\u0628\u062d\u062b \u062f\u0647.</p>';
  }
  if (q && res) { q.addEventListener('input', run); var sf = document.getElementById('mkSearch'); if (sf) sf.addEventListener('submit', function (e) { e.preventDefault(); run(); }); }

  /* إعادة الدرس: يرجّع الفيديو للأول ويطلع لفوق */
  document.addEventListener('click', function (e) {
    var b = e.target.closest && e.target.closest('[data-restart]');
    if (!b) return;
    var v = document.querySelector('video');
    if (v) { try { v.pause(); v.currentTime = 0; } catch (x) {} }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
})();
