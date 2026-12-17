/* مؤثرات صوتية وبصرية للمنصة — من غير أي ملفات صوت، كله متولّد في المتصفح */
(function () {
  'use strict';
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
    var b = document.getElementById('bmFxBtn');
    if (b) { b.textContent = muted ? '\U0001F507' : '\U0001F50A'; b.setAttribute('aria-pressed', muted ? 'true' : 'false'); }
  }
  /* زرار الكتم */
  function btn() {
    if (document.getElementById('bmFxBtn')) return;
    if (!document.querySelector('.gz, .quiz')) return;
    var b = document.createElement('button');
    b.id = 'bmFxBtn'; b.type = 'button';
    b.title = 'الصوت';
    b.setAttribute('aria-label', 'تشغيل أو كتم الصوت');
    b.textContent = muted ? '\U0001F507' : '\U0001F50A';
    b.onclick = function () { setMute(!muted); if (!muted) FX.tick(); };
    document.body.appendChild(b);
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
