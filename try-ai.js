/* طبقة الشرح بالذكاء الاصطناعي لصفحة «جرّب بنفسك».
   الشغل الأساسي (المحرّك + شرح الأخطاء بالقواعد) في try.js وtry-errors.js وبيفضل شغال
   من غير نت. الملف ده بيزوّد فوقه: لما يطلع غلط، بيبعت الكود ورسالة الغلط للسيرفر
   (Cloudflare Worker) اللي بيرجع شرح بالعربي المصري + الكود الصح.
   لو النت قطع أو السيرفر رد بخطأ أو اتأخر، الكارت بيتشال بهدوء والصفحة بتكمل بالشرح المحلي. */
(function () {
  'use strict';

  var ENDPOINT = 'https://barmaga-try-ai.omarhani-python.workers.dev/explain';
  var TIMEOUT_MS = 12000;
  var MAX_CODE = 4000;
  var lastKey = '';
  var seq = 0;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function arNum(n) {
    try {
      if (window.BM_TRY_ERRORS && window.BM_TRY_ERRORS.arNum) return window.BM_TRY_ERRORS.arNum(n);
    } catch (e) {}
    return String(n);
  }

  function card(html) {
    var d = document.createElement('div');
    d.className = 'try-fix try-ai';
    d.setAttribute('data-ai', '1');
    d.innerHTML = html;
    return d;
  }

  function removeCard() {
    var box = document.getElementById('tryErr');
    if (!box) return;
    var old = box.querySelectorAll('.try-ai');
    for (var i = 0; i < old.length; i++) old[i].parentNode.removeChild(old[i]);
  }

  function copyText(txt, btn) {
    var done = function () {
      var old = btn.textContent;
      btn.textContent = 'اتنسخ ✓';
      setTimeout(function () { btn.textContent = old; }, 2000);
    };
    var legacy = function () {
      try {
        var ta = document.createElement('textarea');
        ta.value = txt;
        ta.setAttribute('readonly', '');
        ta.style.position = 'fixed';
        ta.style.top = '-1000px';
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(ta);
        if (ok) done(); else btn.textContent = 'حدد وانسخ';
      } catch (e) { btn.textContent = 'حدد وانسخ'; }
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done, legacy);
        return;
      }
    } catch (e) {}
    legacy();
  }

  /* بنقرا من كارت الخطأ اللي try.js رسمه: نوع الخطأ + السطر + السبب */
  function readError() {
    var box = document.getElementById('tryErr');
    var codeEl = document.getElementById('tryCode');
    if (!box || !codeEl) return null;
    var type = box.querySelector('.try-err-type');
    var why = box.querySelector('.try-err-why');
    var where = box.querySelector('.try-where');
    var title = box.querySelector('.try-err-title');
    var parts = [];
    if (type && type.textContent.trim()) parts.push(type.textContent.trim());
    if (title && title.textContent.trim()) parts.push(title.textContent.trim());
    if (why && why.textContent.trim()) parts.push(why.textContent.trim());
    if (where && where.textContent.trim()) parts.push('(' + where.textContent.trim() + ')');
    return {
      code: codeEl.value,
      error: parts.join(' — ').slice(0, 500),
      line: parseInt((where && where.textContent.replace(/[^0-9٠-٩]/g, '')) || '0', 10) || 0
    };
  }

  function ask(info) {
    var my = ++seq;
    var box = document.getElementById('tryErr');
    if (!box) return;
    removeCard();
    var c = card(
      '<div class="try-fix-h"><b>شرح أعمق</b><span>بنسأل المدرب الذكي…</span></div>' +
      '<p class="try-ai-wait" style="margin:0;color:#9fb0d0;font-size:14px">لحظة، بنجهّز شرح بالعربي…</p>'
    );
    box.appendChild(c);

    var ctl = null, timer = null;
    try { ctl = new AbortController(); } catch (e) {}
    if (ctl) timer = setTimeout(function () { try { ctl.abort(); } catch (e) {} }, TIMEOUT_MS);

    fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ code: info.code, error: info.error, lang: 'python' }),
      signal: ctl ? ctl.signal : undefined
    }).then(function (r) {
      if (!r.ok) throw new Error('http ' + r.status);
      return r.json();
    }).then(function (d) {
      if (my !== seq) return;
      if (!d || !d.explanation) throw new Error('empty');
      var host = document.getElementById('tryErr');
      if (!host) return;
      var fix = d.fix == null ? '' : String(d.fix);
      var line = parseInt(d.line, 10) || info.line || 0;
      var html = '<div class="try-fix-h"><b>شرح أعمق</b><span>' +
        (line ? 'السطر ' + esc(arNum(line)) : 'بالمصري') + '</span></div>' +
        '<p class="try-ai-why" style="margin:0 0 10px;font-size:15px;line-height:1.9">' + esc(d.explanation) + '</p>';
      if (fix.trim()) {
        html += '<pre class="try-fix-code" dir="ltr">' + esc(fix) + '</pre>' +
          '<div class="try-fix-act"><button type="button" class="try-btn try-ai-copy">نسخ الكود</button></div>';
      }
      var nc = card(html);
      var btn = nc.querySelector('.try-ai-copy');
      if (btn) btn.addEventListener('click', function () { copyText(fix, btn); });
      if (host.contains(c) && c.parentNode) c.parentNode.replaceChild(nc, c);
      else host.appendChild(nc);
    }).catch(function () {
      /* أي مشكلة: نرجع للشرح المحلي زي ما هو */
      if (my !== seq) return;
      if (c && c.parentNode) c.parentNode.removeChild(c);
    }).then(function () {
      if (timer) clearTimeout(timer);
    });
  }

  function onErrorShown() {
    /* الشرح الذكي مظبوط على بايثون بس؛ باقي اللغات ليها شرحها المحلي في try-langs.js */
    if (window.BM_TRY_LANG && window.BM_TRY_LANG !== 'python') return;
    var box = document.getElementById('tryErr');
    var codeEl = document.getElementById('tryCode');
    if (!box || box.hidden || !codeEl) return;
    if (!box.querySelector('.try-err-why')) return;   /* لسه بيتحمّل */
    var info = readError();
    if (!info || !info.code.trim() || !info.error.trim()) return;
    if (info.code.length > MAX_CODE) return;
    var key = info.code + '\u0000' + info.error;
    if (key === lastKey) return;
    lastKey = key;
    ask(info);
  }

  function boot() {
    var box = document.getElementById('tryErr');
    if (!box || !window.MutationObserver) return;
    var t = null;
    var obs = new MutationObserver(function () {
      if (t) clearTimeout(t);
      t = setTimeout(onErrorShown, 120);
    });
    obs.observe(box, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden'] });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
