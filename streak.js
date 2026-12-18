/* سلسلة الأيام — «٥ أيام ورا بعض» في الهيدر.
   بيقرا نفس مفاتيح progress.js (bm_streak_day / bm_streak_n) فمفيش عدّ مزدوج،
   وبيشتغل أوفلاين لأن كله من localStorage. */
(function () {
  'use strict';
  var K_DAY = 'bm_streak_day', K_N = 'bm_streak_n';

  function ymd(d) {
    return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate();
  }
  function AR(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }

  function streak() {
    var today = ymd(new Date());
    var y = new Date(); y.setDate(y.getDate() - 1);
    var yest = ymd(y);
    var last = '', n = 0;
    try { last = localStorage.getItem(K_DAY) || ''; n = parseInt(localStorage.getItem(K_N) || '0', 10) || 0; } catch (e) {}
    if (last === today) { /* النهاردة اتحسب خلاص */ }
    else if (last === yest) { n = n + 1; }
    else { n = 1; }
    try { localStorage.setItem(K_DAY, today); localStorage.setItem(K_N, String(n)); } catch (e) {}
    return n;
  }

  function chip() {
    var host = document.querySelector('.mk-top .mk-in');
    if (!host || document.getElementById('bmStreak')) return;
    var a = document.createElement('a');
    a.id = 'bmStreak';
    a.href = 'profile.html';
    a.className = 'mk-streak';
    a.setAttribute('aria-label', 'سلسلة الأيام');
    var n = streak();
    if (n < 2) { a.hidden = true; return; }
    var flame = '<svg class="fl" viewBox="0 0 24 24" width="15" height="15" aria-hidden="true">' +
      '<path d="M12 2c1.6 3.2.4 4.7-.8 6.1-1.4 1.6-2.9 3.1-2.9 5.6A5.7 5.7 0 0 0 14 19.4a3.2 3.2 0 0 1 .3-4.6c.5 1 1.3 1.6 2.3 2a4 4 0 0 0 .6-2c0-3-2-4.6-3.4-6.4C12.6 6.9 12 5 12 2z" ' +
      'fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"/></svg>';
    a.innerHTML = flame + '<span><small>سلسلتك</small><b>' + AR(n) + ' أيام ورا بعض</b></span>';
    var pts = host.querySelector('.mk-pts');
    if (pts && pts.parentNode === host) host.insertBefore(a, pts);
    else host.appendChild(a);
  }

  function style() {
    var s = document.createElement('style');
    s.textContent = '' +
      '.mk-streak{display:flex;align-items:center;gap:7px;padding:6px 10px;border-radius:14px;' +
      'background:rgba(190,85,39,.10);border:1px solid rgba(190,85,39,.25);text-decoration:none;' +
      'color:inherit;flex-shrink:0}' +
      '.mk-streak .fl{font-size:16px;line-height:1}' +
      '.mk-streak small{display:block;font-size:9px;color:#8a7460}' +
      '.mk-streak b{display:block;font-size:11.5px;color:#BE5527;white-space:nowrap}' +
      '.mk-streak .fl{color:#BE5527}' +
      '@media(max-width:420px){.mk-streak small{display:none}.mk-streak b{font-size:11px}}';
    document.head.appendChild(s);
  }

  function boot() { style(); chip(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  /* الهيدر بيتبني بعد الدخول كمان */
  setTimeout(boot, 1200);
  window.BM_streak = streak;
})();
