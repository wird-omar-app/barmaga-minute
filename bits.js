/* =====================================================================
   bits.js — حركة الواجهة (مستوحاة من React Bits) على صفحات الموقع كلها.
   بيتحمّل من shell.js، وبيشتغل على العناصر الموجودة أصلاً من غير ما نلمس
   أي صفحة HTML مولّدة. كل حاجة بتتحط من هنا: لو السكربت وقع، الصفحة
   بتظهر عادي زي ما هي.
   ===================================================================== */
(function () {
  'use strict';
  if (window.BM_bits) return;

  var REDUCE = false;
  try { REDUCE = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}

  var AR = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function latin(s) {
    return String(s).replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
      .replace(/[\u06f0-\u06f9]/g, function (d) { return String(d.charCodeAt(0) - 0x06f0); });
  }
  function qsa(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

  /* ---------- ١) تقسيم العنوان لكلمات ---------- */
  function split(el) {
    if (!el || el.getAttribute('data-rb-split') === '1') return;
    if (el.children.length) return;               /* عنوان فيه عناصر جوّاه: بنسيبه */
    var txt = (el.textContent || '').trim();
    if (!txt || txt.length > 140) return;
    var words = txt.split(/\s+/);
    var frag = document.createDocumentFragment();
    words.forEach(function (w, i) {
      var outer = document.createElement('span');
      outer.className = 'rb-w';
      var inner = document.createElement('i');
      inner.textContent = w;
      outer.appendChild(inner);
      outer.style.setProperty('--rb-d', (i * 0.055).toFixed(3) + 's');
      frag.appendChild(outer);
      if (i < words.length - 1) frag.appendChild(document.createTextNode(' '));
    });
    el.setAttribute('data-rb-split', '1');
    el.textContent = '';
    el.appendChild(frag);
    el.classList.add('rb-split');
    requestAnimationFrame(function () { el.classList.add('rb-in'); });
  }

  /* ---------- ٢) ظهور عند التمرير ---------- */
  var io = null;
  function observer() {
    if (io || !window.IntersectionObserver) return io;
    io = new IntersectionObserver(function (list) {
      list.forEach(function (en) {
        if (!en.isIntersecting) return;
        var el = en.target;
        el.classList.add('rb-in');
        if (el.hasAttribute('data-rb-count')) countUp(el);
        io.unobserve(el);
      });
    }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
    return io;
  }
  function reveal(el, delay) {
    if (!el || el.getAttribute('data-rb-rev') === '1') return;
    el.setAttribute('data-rb-rev', '1');
    el.classList.add('rb-rev');
    if (delay) el.style.setProperty('--rb-d', delay + 's');
    var ob = observer();
    if (ob) ob.observe(el); else el.classList.add('rb-in');
  }

  /* ---------- ٣) عدّاد أرقام ---------- */
  function countUp(el) {
    if (el.getAttribute('data-rb-counted') === '1') return;
    var raw = latin((el.textContent || '').trim());
    if (!/^\d{1,6}$/.test(raw)) return;
    var target = parseInt(raw, 10);
    if (!target || target > 99999) return;
    el.setAttribute('data-rb-counted', '1');
    el.classList.add('rb-num');
    var start = null, dur = 900;
    function step(ts) {
      if (start === null) start = ts;
      var k = Math.min(1, (ts - start) / dur);
      var eased = 1 - Math.pow(1 - k, 3);
      el.textContent = arNum(Math.round(target * eased));
      if (k < 1) requestAnimationFrame(step); else el.textContent = arNum(target);
    }
    requestAnimationFrame(step);
  }

  /* ---------- ٤) ميل خفيف للكروت ---------- */
  function tilt(el) {
    if (!el || el.getAttribute('data-rb-tilt') === '1') return;
    el.setAttribute('data-rb-tilt', '1');
    el.classList.add('rb-tilt');
    var max = 2.2;
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = el.getBoundingClientRect();
      var px = (e.clientX - r.left) / r.width - 0.5;
      var py = (e.clientY - r.top) / r.height - 0.5;
      el.style.transform = 'perspective(700px) rotateX(' + (-py * max).toFixed(2) + 'deg) rotateY(' + (px * max).toFixed(2) + 'deg)';
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  }

  /* ---------- ٥) زرار بيتحرك ناحية الماوس ---------- */
  function magnet(el) {
    if (!el || el.getAttribute('data-rb-mag') === '1') return;
    el.setAttribute('data-rb-mag', '1');
    el.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      var r = el.getBoundingClientRect();
      var dx = (e.clientX - (r.left + r.width / 2)) / (r.width / 2);
      var dy = (e.clientY - (r.top + r.height / 2)) / (r.height / 2);
      el.style.transform = 'translate(' + (dx * 3).toFixed(2) + 'px,' + (dy * 2).toFixed(2) + 'px)';
    });
    el.addEventListener('pointerleave', function () { el.style.transform = ''; });
  }

  /* ---------- ٦) أثر الضغطة ---------- */
  function ring(e) {
    if (e.pointerType === 'touch') return;
    var d = document.createElement('span');
    d.className = 'rb-ring';
    d.style.left = e.clientX + 'px';
    d.style.top = e.clientY + 'px';
    document.body.appendChild(d);
    setTimeout(function () { if (d.parentNode) d.parentNode.removeChild(d); }, 560);
  }

  /* ---------- ٧) الأشرطة ---------- */
  function bars() {
    qsa('.mk-bar i, .pbar i, .ps-bar i, .lr-bar i, #sideFill, #ccFill, .pf-prow .mk-bar i').forEach(function (el) {
      if (el.getAttribute('data-rb-bar') === '1') return;
      el.setAttribute('data-rb-bar', '1');
      el.classList.add('rb-fill');
    });
  }

  /* ---------- التطبيق ---------- */
  function apply() {
    /* العنوان الرئيسي: كلمة كلمة */
    qsa('.hh-hero h1, .mk-hero h1, .hero h1, .lesson-h1').slice(0, 1).forEach(function (h) { if (!REDUCE) split(h); });

    /* شرائح الهيرو */
    qsa('.hh-chips span').forEach(function (el, i) { reveal(el, i * 0.08); });

    /* إحصائيات الصفحة الأولى: ظهور + عدّاد */
    qsa('.hh-stats div').forEach(function (el, i) {
      reveal(el, i * 0.1);
      var b = el.querySelector('b');
      if (b) { b.setAttribute('data-rb-count', '1'); if (!REDUCE && el.classList.contains('rb-in')) countUp(b); }
    });

    /* كروت الكورسات والمسار */
    qsa('.ps-card').forEach(function (el, i) { reveal(el, i * 0.07); if (!REDUCE) tilt(el); });
    qsa('.hc, .hh-up-grid article, .hh-quote, .hh-courses .hh-head').forEach(function (el, i) { reveal(el, Math.min(i, 6) * 0.06); });

    /* أزرار مهمة */
    qsa('.hh-cta, .ps--open .ps-cta, .mk-btn.primary, .hh-all').forEach(function (el) { if (!REDUCE) magnet(el); });

    /* لوحات وأقسام داخل الصفحات */
    qsa('.mk-panel, .pf-tile, .pf-box, .lesson-wrap .video, .tl-card').forEach(function (el, i) { reveal(el, Math.min(i, 5) * 0.05); });

    bars();
  }

  function boot() {
    try { apply(); } catch (e) {}
    if (!REDUCE && window.matchMedia && window.matchMedia('(pointer:fine)').matches) {
      document.addEventListener('pointerdown', ring, true);
    }
  }

  window.BM_bits = { refresh: apply, split: split, countUp: countUp, reveal: reveal, arNum: arNum };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
