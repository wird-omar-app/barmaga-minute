/* مؤثرات صوتية وبصرية للمنصة — من غير أي ملفات صوت، كله متولّد في المتصفح */
(function () {
  'use strict';
  var SVG_ON = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9h3l4-3v12l-4-3H4z" fill="currentColor"/><path d="M15 8.5a4 4 0 0 1 0 7M17.5 6a7 7 0 0 1 0 12" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/></svg>';
  var SVG_OFF = '<svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><path d="M4 9h3l4-3v12l-4-3H4z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>';
  var KEY = 'bm_fx_mute';
  var muted = false;
  try { muted = localStorage.getItem(KEY) === '1'; } catch (e) {}
  var ctx = null;
  function ac() {
    if (muted) return null;
    try {
      if (!ctx) ctx = new (window.AudioContext || window.webkitAudioContext)();
      if (ctx.state === 'suspended') ctx.resume();
      return ctx;
    } catch (e) { return null; }
  }
  function beep(freq, dur, type, gain, delay) {
    var c = ac(); if (!c) return;
    var t0 = c.currentTime + (delay || 0);
    var o = c.createOscillator(), g = c.createGain();
    o.type = type || 'sine';
    o.frequency.setValueAtTime(freq, t0);
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.exponentialRampToValueAtTime(gain || 0.14, t0 + 0.012);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(c.destination);
    o.start(t0); o.stop(t0 + dur + 0.02);
  }
  var FX = {
    ok: function () { beep(660, 0.12, 'sine', 0.13, 0); beep(990, 0.16, 'sine', 0.12, 0.09); },
    bad: function () { beep(196, 0.18, 'triangle', 0.12, 0); beep(147, 0.22, 'triangle', 0.10, 0.12); },
    tick: function () { beep(1200, 0.035, 'square', 0.045, 0); },
    reveal: function () { beep(520, 0.09, 'sine', 0.10, 0); beep(780, 0.13, 'sine', 0.09, 0.07); },
    start: function () { beep(440, 0.09, 'sine', 0.09, 0); beep(660, 0.12, 'sine', 0.08, 0.08); }
  };
  function setMute(v) {
    muted = !!v;
    try { localStorage.setItem(KEY, muted ? '1' : '0'); } catch (e) {}
    paintAll();
  }
  /* زرار الكتم: جوه بلوك التخمين والكويز نفسهم، مش عايم فوق المحتوى */
  function btn() {
    var host, i;
    var gzs = document.querySelectorAll('.gz');
    for (i = 0; i < gzs.length; i++) {
      host = gzs[i].querySelector('.gz-q');
      if (host && !host.querySelector('.bm-fx-btn')) host.appendChild(mk());
    }
    var qs = document.querySelectorAll('.quiz h2');
    for (i = 0; i < qs.length; i++) {
      if (!qs[i].querySelector('.bm-fx-btn')) qs[i].appendChild(mk());
    }
    paintAll();
  }
  function mk() {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = 'bm-fx-btn';
    b.title = 'الصوت';
    b.setAttribute('aria-label', 'تشغيل أو كتم الصوت');
    b.onclick = function () { setMute(!muted); if (!muted) FX.tick(); };
    return b;
  }
  function paintAll() {
    var bs = document.querySelectorAll('.bm-fx-btn');
    for (var i = 0; i < bs.length; i++) {
      bs[i].innerHTML = muted ? SVG_OFF : SVG_ON;
      bs[i].setAttribute('aria-pressed', muted ? 'true' : 'false');
    }
  }
  /* حركة ظهور النتيجة */
  function anim(el) {
    if (!el) return;
    el.classList.remove('bm-pop');
    void el.offsetWidth;
    el.classList.add('bm-pop');
  }
  window.BMFX = FX;
  window.BMFX.muted = function () { return muted; };
  window.BMFX.toggle = function () { setMute(!muted); };
  window.BMFX.anim = anim;
  window.BMFX.btn = btn;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', btn);
  else btn();
})();

/* ===== حركة واجهة خفيفة: شريط بيلزق، نقاط بتعدّ، تأكيد لمس ===== */
(function () {
  'use strict';
  var reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) {}
  if (reduce) return;

  function stuck() {
    var h = document.querySelector('.mk-top');
    if (!h) return;
    if (window.scrollY > 8) h.classList.add('bm-stuck'); else h.classList.remove('bm-stuck');
  }
  window.addEventListener('scroll', stuck, { passive: true });
  document.addEventListener('DOMContentLoaded', stuck);
  setTimeout(stuck, 600);

  /* النقاط بتعدّ بدل ما تقفز */
  function countUp(el, to) {
    var from = parseInt(String(el.textContent).replace(/[^0-9]/g, ''), 10);
    if (isNaN(from) || from === to || to - from > 5000) { return false; }
    var t0 = performance.now(), dur = 420;
    function step(t) {
      var k = Math.min(1, (t - t0) / dur);
      var v = Math.round(from + (to - from) * (1 - Math.pow(1 - k, 3)));
      el.textContent = String(v).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; });
      if (k < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
    return true;
  }
  function watchPoints() {
    var el = document.getElementById('mkPts');
    if (!el) return;
    var mo = new MutationObserver(function () {
      var txt = el.textContent || '';
      var n = parseInt(txt.replace(/[^0-9]/g, ''), 10);
      if (isNaN(n)) return;
      if (el.getAttribute('data-bm-n') === String(n)) return;
      el.setAttribute('data-bm-n', String(n));
      countUp(el, n);
    });
    mo.observe(el, { childList: true, characterData: true, subtree: true });
  }
  document.addEventListener('DOMContentLoaded', watchPoints);
})();

/* ===== «كمّل من هنا»: بنفتكر آخر درس فتحه الطالب ===== */
(function () {
  'use strict';
  var K = 'bm_last_lesson';
  function save() {
    var n = parseInt((document.body && document.body.getAttribute('data-lesson')) || '0', 10);
    if (!n) return;
    var h1 = document.querySelector('.lesson-h1');
    var title = h1 ? h1.textContent.trim() : '';
    try {
      localStorage.setItem(K, JSON.stringify({ n: n, t: title, at: Date.now(),
        href: 'lesson-' + (n < 10 ? '0' + n : n) + '.html' }));
    } catch (e) {}
  }
  function AR(x) { return String(x).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function card() {
    if (!document.querySelector('.hh-hero')) return;      /* الرئيسية بس */
    if (document.getElementById('bmResume')) return;
    var last = null;
    try { last = JSON.parse(localStorage.getItem(K) || 'null'); } catch (e) {}
    if (!last || !last.n || !last.href) return;
    if (Date.now() - (last.at || 0) > 30 * 86400000) return;
    var hero = document.querySelector('.hh-hero');
    var a = document.createElement('a');
    a.id = 'bmResume';
    a.className = 'bm-resume';
    a.href = last.href;
    a.innerHTML = '<span class="ic" aria-hidden="true">▶</span><span class="tx"><small>كمّل من هنا</small><b>' +
      (last.t ? last.t : 'الدرس ' + AR(last.n)) + '</b><em>الدرس ' + AR(last.n) + ' · من حيث ما وقفت</em></span>';
    hero.parentNode.insertBefore(a, hero.nextSibling);
    var st = document.createElement('style');
    st.textContent = '#bmResume{display:flex;align-items:center;gap:12px;margin:14px 0;padding:14px 16px;' +
      'border-radius:18px;background:linear-gradient(135deg,#BE5527,#a8451d)!important;color:#fff!important;' +
      'text-decoration:none!important;box-shadow:0 10px 24px rgba(190,85,39,.28);transition:transform .14s ease}' +
      '#bmResume:active{transform:scale(.98)}' +
      '#bmResume .ic{width:38px;height:38px;border-radius:50%;background:rgba(255,255,255,.18);display:flex;' +
      'align-items:center;justify-content:center;font-size:14px;flex-shrink:0;color:#fff}' +
      '#bmResume small{display:block;font-size:11px;opacity:.85;color:#fff!important}' +
      '#bmResume b{display:block;font-size:15px;margin-top:2px;color:#fff!important}' +
      '#bmResume em{display:block;font-size:11.5px;opacity:.85;font-style:normal;margin-top:3px;color:#fff!important}';
    document.head.appendChild(st);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function () { save(); card(); });
  else { save(); card(); }
})();
