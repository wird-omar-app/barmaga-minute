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
      if (!panel.querySelector('a[href^="links.html"]')) {
        var lk = document.createElement('a');
        lk.href = 'links.html';
        lk.innerHTML = '<span class="n">↗</span><span>شوف اللينكات</span>';
        if (st) panel.insertBefore(lk, st); else panel.appendChild(lk);
      }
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
  js('progress.js?v=3');
})();


/* ---------- المسابقات، شبكة الشارات، وتوقيع المدرب ----------
   بيتحطوا من هنا عشان يظهروا على كل الصفحات من غير ما نلمس أي HTML مولّد. */
(function () {
  'use strict';
  function boot() {
    try {
      /* ١) خط التوقيع + توقيع صغير في أول الصفحة */
      if (!document.getElementById('bmSigFont')) {
        var l = document.createElement('link');
        l.id = 'bmSigFont'; l.rel = 'stylesheet';
        l.href = 'https://fonts.googleapis.com/css2?family=Great+Vibes&display=swap';
        document.head.appendChild(l);
        var st = document.createElement('style');
        st.id = 'bmSigCss';
        st.textContent =
          '.bm-sig-top{text-align:center;padding:7px 0 1px;font-family:"Great Vibes",cursive;font-size:13.5px;letter-spacing:.3px;opacity:.55;color:inherit}' +
          '.bm-wisdom{text-align:center;padding:0 12px 14px}' +
          '.bm-wisdom p{margin:0 0 6px;font-size:.82rem;opacity:.72}' +
          '.bm-wisdom .bm-wisdom-sig{font-size:.82rem;opacity:.8}' +
          '.bm-wisdom .bm-wisdom-name{font-family:"Great Vibes",cursive;font-size:16px;letter-spacing:.3px;margin-inline-start:4px}';
        document.head.appendChild(st);
      }
      var page = document.querySelector('.page');
      if (page && !document.querySelector('.bm-sig-top')) {
        var top = document.createElement('div');
        top.className = 'bm-sig-top';
        top.textContent = 'Trainer Omar Hani';
        page.insertBefore(top, page.firstChild);
      }
      var f = document.querySelector('footer.sig');
      if (f && !document.getElementById('bmWisdom')) {
        var w = document.createElement('div');
        w.id = 'bmWisdom'; w.className = 'bm-wisdom';
        w.innerHTML = '<p>«الكود بيتكتب مرة وبيتقرأ مية مرة، فاكتبه للي جاي بعدك.»</p>' +
                      '<p class="bm-wisdom-sig">الحقوق محفوظة — <span class="bm-wisdom-name">Omar Hani</span></p>';
        f.insertBefore(w, f.firstChild);
      }

      /* ٢) لينك المسابقات في القايمة والتبويب */
      var pageName = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
      var menu = document.querySelector('.drawer-panel');
      if (menu && !menu.querySelector('a[href^="contest.html"]')) {
        var a = document.createElement('a');
        a.href = 'contest.html';
        a.innerHTML = '<span class="n">🏁</span><span>المسابقات</span>';
        var before = menu.querySelector('a[href^="favorites.html"]');
        if (before) menu.insertBefore(a, before); else menu.appendChild(a);
      }
      var tabs = document.querySelector('.mk-tabs-in');
      if (tabs && !tabs.querySelector('a[href^="contest.html"]')) {
        var t = document.createElement('a');
        t.href = 'contest.html';
        t.setAttribute('data-tab', 'contest');
        t.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 3h14v2h3v3a4 4 0 0 1-4 4h-.3A6 6 0 0 1 13 16v2h4v3H7v-3h4v-2a6 6 0 0 1-4.7-4H6a4 4 0 0 1-4-4V5h3zm0 4H4v1a2 2 0 0 0 1 1.7zm14 0v2.7A2 2 0 0 0 20 8V7z"/></svg><span>المسابقات</span>';
        if (pageName === 'contest.html') t.classList.add('on');
        var set = tabs.querySelector('a[href^="settings.html"]');
        if (set) tabs.insertBefore(t, set); else tabs.appendChild(t);
      }

      /* ٣) شبكة الشارات — على صفحة الملف الشخصي بس (ثقل كبير على الموبايل) */
      if ((pageName === 'profile.html' || pageName === '') && !document.querySelector('script[src^="badges.js"]')) {
        var s = document.createElement('script');
        s.src = 'badges.js?v=9';
        document.head.appendChild(s);
      }
    } catch (e) {}
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();

/* ---------- شاشة الافتتاح: «أهلاً + الاسم» في النص، وبعدها تطلع لفوق وتستقر في الهيدر ---------- */
(function () {
  'use strict';
  var KEY = 'bm_splash';
  /* نفس تحقق الاسم: مش فاضي، مش إيميل، مش يوزرنيم */
  function goodName(v) {
    var t = String(v || '').replace(/\s+/g, ' ').trim();
    if (t.length < 2) return '';
    if (t.indexOf('@') !== -1) return '';
    if (!/[\u0600-\u06FFA-Za-z]/.test(t)) return '';
    if (/^[A-Za-z0-9._-]+$/.test(t) && /[0-9._-]/.test(t)) return '';
    return t;
  }
  function show(name) {
    try {
      if (sessionStorage.getItem(KEY) === '1') return '';
      var nm = goodName(name || localStorage.getItem('bm_name_v1') || '');
      if (!nm) return '';
      if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) return '';
      sessionStorage.setItem(KEY, '1');
      var st = document.createElement('style');
      st.textContent =
        '#bmSplash{position:fixed;inset:0;z-index:9997;pointer-events:none;display:flex;flex-direction:column;' +
        'align-items:center;justify-content:center;gap:6px;background:#f7f0e2;color:#3B2E1E;' +
        'font-family:inherit;transition:transform .66s cubic-bezier(.22,.8,.25,1),opacity .66s ease}' +
        '#bmSplash small{font-size:.85rem;opacity:.6}' +
        '#bmSplash b{font-size:1.5rem;font-weight:800;letter-spacing:.2px;will-change:transform}' +
        '@media(max-width:430px){#bmSplash b{font-size:1.3rem}}';
      document.head.appendChild(st);
      var o = document.createElement('div');
      o.id = 'bmSplash';
      o.innerHTML = '<small>أهلاً</small><b></b>';
      o.querySelector('b').textContent = nm;
      document.body.appendChild(o);
      /* بعد وقفة قصيرة: تطلع لفوق وتستقر على اسم المستخدم في الهيدر */
      setTimeout(function () {
        var chip = document.getElementById('authBtn') || document.querySelector('.mk-user');
        var el = o.querySelector('b');
        if (chip && el && chip.getBoundingClientRect && el.getBoundingClientRect) {
          var r = chip.getBoundingClientRect();
          var e = el.getBoundingClientRect();
          var dx = (r.left + r.width / 2) - (e.left + e.width / 2);
          var dy = (r.top + r.height / 2) - (e.top + e.height / 2);
          o.style.transform = 'translate(' + Math.round(dx) + 'px,' + Math.round(dy) + 'px)';
          el.style.transform = 'scale(.34)';
          el.style.transformOrigin = 'center';
        } else {
          o.style.transform = 'translateY(-40vh)';
        }
        o.style.opacity = '0';
      }, 900);
      setTimeout(function () { if (o.parentNode) o.parentNode.removeChild(o); }, 1750);
      return nm;
    } catch (e) { return ''; }
  }
  window.BM_splashTry = show;
  function boot() { show(); }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
