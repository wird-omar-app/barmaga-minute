/* مسار الكورسات: بياخد ترتيب الكورسات من path.js وتقدّم المستخدم من الحساب،
   وبيحدّث الكروت اللي اتبنت وقت البناء. لو المستخدم مش داخل بحساب، الكروت تفضل زي ما هي. */
(function () {
  'use strict';
  function arNum(n) { return window.BM_pathNum ? window.BM_pathNum(n) : String(n); }
  function firstOf(id) { return id === 'exp' ? 201 : (id === 'data' ? 101 : 1); }
  function stepHref(id, n) {
    if (id === 'python') return 'lesson-' + (n < 10 ? '0' : '') + n + '.html';
    if (id === 'data') { var k = n - 100; return 'da-' + (k < 10 ? '0' : '') + k + '.html'; }
    if (id === 'exp') { var j = n - 200; return (j >= 1 && j <= 16) ? 'exp-' + (j < 10 ? '0' : '') + j + '.html' : null; }
    return null;
  }
  function paint(rows) {
    var P = window.BM_PATH, st = window.BM_pathState(rows || []);
    var done = {};
    (rows || []).forEach(function (r) { done[parseInt(r.lesson, 10)] = true; });
    var levels = {}, starts = {};
    (P.order || []).forEach(function (id) { levels[id] = P.courses[id].levels; starts[id] = P.courses[id].start; });
    (P.tracks || []).forEach(function (t) { levels[t.id] = t.levels; starts[t.id] = t.start; });
    function cur(id) {
      var f = firstOf(id), L = levels[id] || 0;
      for (var n = f; n < f + L; n++) if (!done[n]) return n;
      return null;
    }
    function stepOr(id) {
      var n = cur(id);
      return (st[id].doneCount && n ? stepHref(id, n) : null) || starts[id];
    }
    Array.prototype.forEach.call(document.querySelectorAll('[data-course]'), function (el) {
      var id = el.getAttribute('data-course'), s = st[id];
      if (!s) return;
      el.className = el.className.replace(/ps--(open|locked|done)/g, '').replace(/\s+/g, ' ').replace(/ $/, '') + ' ps--' + s.state;
      var note = el.querySelector('.ps-note'); if (note) note.textContent = s.note;
      var meta = el.querySelector('.ps-meta');
      if (meta) meta.textContent = arNum(levels[id]) + ' مستوى' + (s.doneCount ? ' · خلّصت ' + arNum(s.doneCount) : '');
      var bar = el.querySelector('.ps-bar i');
      if (bar) bar.style.width = (levels[id] ? Math.round(100 * s.doneCount / levels[id]) : 0) + '%';
      var cta = el.querySelector('.ps-cta');
      if (cta) {
        cta.textContent = s.cta;
        var href = s.state === 'done' ? starts[id]
                 : s.state === 'open' ? stepOr(id)
                 : (s.afterId ? stepOr(s.afterId) : null);
        if (href) cta.setAttribute('href', href);
      }
    });
  }
  function go() {
    if (!window.BM_PATH || !window.BM_pathState || !document.getElementById('bmPathWrap')) return;
    if (window.BM_auth && window.BM_auth.loadProgress) {
      /* من غير جلسة مفيش تقدم في الحساب: منبعتش طلب هيترفض بـ401 */
      var sess = window.BM_auth.getSession ? window.BM_auth.getSession() : null;
      if (!sess) { paint([]); return; }
      window.BM_auth.loadProgress().then(paint).catch(function () { paint([]); });
    }
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', go); else go();
})();
