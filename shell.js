/* شات المدربين: لينك في القايمة والتبويب للمدربين ورئيس المدربين بس.
   الإخفاء هنا شكلي — RLS في الداتابيز هي اللي بتمنع أي حد تاني، حتى لو فتح اللينك بنفسه. */
(function () {
  'use strict';
  var A = window.BM_auth;
  if (!A || !A.rpc) return;
  var s = null;
  try { s = A.getSession ? A.getSession() : null; } catch (e) { s = null; }
  if (!s) return; /* الزائر من غير حساب مش بندفعله أي request */
  A.rpc('rpc/bm_chat_whoami', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
    .then(function (w) {
      if (!w || !(w.is_trainer || w.is_head)) return;
      var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
      var menu = document.querySelector('.mk-menu .drawer-panel');
      if (menu && !menu.querySelector('[data-chat-link]')) {
        var a = document.createElement('a');
        a.href = 'chat.html';
        a.setAttribute('data-chat-link', '1');
        a.innerHTML = '<span class="n">💬</span><span>شات المدربين</span>';
        menu.appendChild(a);
      }
      var tabs = document.querySelector('.mk-tabs-in');
      if (tabs && !tabs.querySelector('[data-chat-link]')) {
        var t = document.createElement('a');
        t.href = 'chat.html';
        t.setAttribute('data-chat-link', '1');
        t.setAttribute('data-tab', 'chat');
        t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg><span>المدربين</span>';
        if (page === 'chat.html') { t.classList.add('on'); t.setAttribute('aria-current', 'page'); }
        tabs.appendChild(t);
      }
    })
    .catch(function () {});
})();

/* ---------- رابط «جرّب بنفسك» ----------
   بيتحط من هنا عشان يظهر في القائمة الجانبية في كل الصفحات، ومع زرار التشغيل
   في صفحة الدرس، من غير ما نلمس أي صفحة HTML مولّدة. */
(function () {
  'use strict';
  function boot() {
    try {
      var panel = document.querySelector('.drawer-panel');
      if (panel && !panel.querySelector('a[href^="try.html"]')) {
        var a = document.createElement('a');
        a.href = 'try.html';
        a.innerHTML = '<span class="n">\u2328\ufe0f</span><span>جرّب بنفسك</span>';
        panel.appendChild(a);
      }
      if (panel && !panel.querySelector('a[href^="montage.html"]')) {
        var m = document.createElement('a');
        m.href = 'montage.html';
        m.innerHTML = '<span class="n">\uD83C\uDFAC</span><span>\u0643\u0648\u0631\u0633 \u0627\u0644\u0645\u0648\u0646\u062A\u0627\u062C</span>';
        panel.appendChild(m);
      }
      var run = document.querySelector('.editor .run');
      if (run && run.parentNode && !document.querySelector('.try-go')) {
        var l = document.createElement('a');
        l.href = 'try.html';
        l.className = 'try-go';
        l.textContent = 'جرّب بنفسك في محرّر كبير ←';
        l.style.cssText = 'display:inline-block;margin:8px 0 0;font-size:.86rem';
        run.parentNode.appendChild(l);
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* ---------- رابط «أدوات المبرمج» ----------
   زي «جرّب بنفسك» و«كورس المونتاج»: بيتحط من هنا عشان يظهر في القايمة
   الجانبية في كل الصفحات من غير ما نلمس أي صفحة HTML مولّدة. */
(function () {
  'use strict';
  function boot() {
    try {
      var panel = document.querySelector('.drawer-panel');
      if (!panel || panel.querySelector('a[href^="tools.html"]')) return;
      var a = document.createElement('a');
      a.href = 'tools.html';
      a.innerHTML = '<span class="n">\u2318</span><span>أدوات المبرمج</span>';
      var st = panel.querySelector('a[href^="settings.html"]');
      if (st) panel.insertBefore(a, st); else panel.appendChild(a);
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* ---------- طبقة الحركة والنقاط ----------
   bits.css/bits.js: حركة الواجهة (زي React Bits) بنفس لغة الموقع.
   progress.css/progress.js: النقاط والمستويات والشارات.
   بيتحمّلوا من هنا مرة واحدة على كل الصفحات. */
(function () {
  'use strict';
  if (window.BM_fx_loader) return;
  window.BM_fx_loader = 1;
  function css(href) {
    var l = document.createElement('link');
    l.rel = 'stylesheet'; l.href = href;
    document.head.appendChild(l);
  }
  function js(src) {
    var s = document.createElement('script');
    s.src = src; s.async = false;
    document.head.appendChild(s);
  }
  css('bits.css?v=1');
  css('progress.css?v=1');
  js('bits.js?v=1');
  js('progress.js?v=1');
})();

