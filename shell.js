/* القشرة المشتركة: التبويب السفلي، النقاط والمستوى في الهيدر، وإحصائيات المتعلم الحقيقية.
   كل الأرقام هنا جاية من تقدم الحساب (bm_progress). من غير دخول مفيش أرقام بتتعرض. */
(function () {
  /* لو الصفحة نفسها قديمة في الكاش (جيت هب بيخزّن HTML حوالي ١٠ دقايق) بنعمل ريفريش واحد
     لنسخة جديدة بمجرد ما version.txt يقول إن فيه بناء أحدث. محمي عشان ميعملش لوب. */
  try {
    var have = document.documentElement.getAttribute('data-bm');
    if (!have || !window.fetch) return;
    fetch('version.txt', { cache: 'no-store' }).then(function (r) { return r.ok ? r.text() : ''; }).then(function (t) {
      t = (t || '').trim();
      if (!t || t === have) return;
      /* نسخة واحدة = ريفريش واحد. لو النسخة دي اتجابت خلاص منعيدهاش، ولو الفيتش فشل الصفحة بتفضل زي ما هي */
      if (sessionStorage.getItem('bmReloadFor') === t) return;
      sessionStorage.setItem('bmReloadFor', t);
      location.replace(location.pathname + '?z=' + Date.now() + (location.search ? '&' + location.search.slice(1) : '') + (location.hash || ''));
    }).catch(function () {});
  } catch (e) {}
})();
(function () {
  'use strict';
  var AR = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  var COURSES = [
    { id: 'python', name: '\u0628\u0627\u064a\u062b\u0648\u0646 \u0645\u0646 \u0627\u0644\u0635\u0641\u0631', first: 1, levels: 35, exam: 99, href: 'lessons.html', cert: 'certificate.html' },
    { id: 'data', name: '\u062a\u062d\u0644\u064a\u0644 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a', first: 101, levels: 14, exam: 199, href: 'data.html', cert: 'da-certificate.html' },
    { id: 'exp', name: '\u0628\u0646\u0627\u0621 \u0627\u0644\u062e\u0628\u0631\u0627\u062a', first: 201, levels: 16, exam: 299, href: 'exp.html' }
  ];
  /* الأدوار: محددة بالإيميل الموثّق في الجلسة. الشيب هنا شكلي بس؛
     اللي بيحمي الحقيقة هو RLS على السيرفر. */
  var OWNER = 'omarhani572011@gmail.com';
  var OWNER_TRAINER = '\u0645\u062f\u0631\u0628 \u062e\u0628\u064a\u0631';
  var BEGINNER = '\u0645\u062f\u0631\u0628 \u0645\u0628\u062a\u062f\u0626';
  window.BM_IS_OWNER = function (email) { return String(email || '').trim().toLowerCase() === OWNER; };
  window.BM_OWNER_TRAINER = OWNER_TRAINER;
  /* الأدوار: المسؤول لصاحب الموقع بس. شارة المدرب بقت من الداتابيز. */
  window.BM_ROLE = function (email) {
    return window.BM_IS_OWNER(email) ? { admin: '\u0645\u0633\u0626\u0648\u0644' } : null;
  };
  /* لقب المدرب: الدور من bm_profiles.role، واللقب من rpc bm_trainer_rank().
     مش مدرب = مفيش شارة. نداء فاشل أو null = مفيش شارة، ما عدا صاحب الموقع
     بيفضل يقرأ مدرب الموقع زي ما كان. */
  window.BM_trainerLabel = function (email, role) {
    var owner = window.BM_IS_OWNER(email);
    var fallback = owner ? OWNER_TRAINER : null;
    if (String(role || '').trim().toLowerCase() !== 'trainer') return Promise.resolve(null);
    var A = window.BM_auth;
    if (!A || !A.rpc) return Promise.resolve(fallback);
    return A.rpc('rpc/bm_trainer_rank', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) {
        var v = Array.isArray(r) ? r[0] : r;
        if (v && typeof v === 'object') v = v.bm_trainer_rank || v.rank || null;
        v = (v == null) ? null : String(v).trim();
        if (!v) return fallback;
        if (owner && v === BEGINNER) return OWNER_TRAINER;
        return v;
      })
      .catch(function () { return fallback; });
  };
  var P = window.BM_PATH;
  if (P) {
    var all = {}, k;
    for (k in P.courses) all[k] = P.courses[k];
    (P.tracks || []).forEach(function (t) { all[t.id] = t; });
    COURSES.forEach(function (c) { var s = all[c.id]; if (s) { c.levels = s.levels || c.levels; c.exam = s.examLesson || c.exam; } });
  }
  var LEVELS = [
    { min: 35, label: '\u0645\u062a\u0639\u0644\u0645 \u0645\u0645\u064a\u0632' },
    { min: 25, label: '\u0645\u062a\u0639\u0644\u0645 \u0645\u062a\u0642\u062f\u0645' },
    { min: 10, label: '\u0645\u062a\u0639\u0644\u0645 \u0646\u0634\u0637' },
    { min: 1, label: '\u0645\u062a\u0639\u0644\u0645 \u0645\u0628\u062a\u062f\u0626' },
    { min: 0, label: '\u0645\u062a\u0639\u0644\u0645 \u062c\u062f\u064a\u062f' }
  ];
  function compute(rows, aw) {
    var done = {}, pts = 0, bonus = 0, badges = {};
    (rows || []).forEach(function (r) { var n = parseInt(r.lesson, 10); if (n) { done[n] = true; pts += parseInt(r.points, 10) || 0; } });
    /* منح مختومة من الإدارة (حساب المدرب): نقاط وأوسمة مش جاية من دروس */
    (aw || []).forEach(function (a) {
      if (!a) return;
      if (a.kind === 'points') bonus += parseInt(a.points, 10) || 0;
      else if (a.kind === 'badge' && a.code) badges[a.code] = true;
    });
    pts += bonus;
    var exams = {}; COURSES.forEach(function (c) { exams[c.exam] = true; });
    var lessons = 0, n;
    for (n in done) if (!exams[n]) lessons++;
    var per = {}, finished = 0, sumPct = 0, started = 0;
    COURSES.forEach(function (c) {
      var d = 0, i;
      for (i = c.first; i < c.first + c.levels; i++) if (done[i]) d++;
      var passed = !!done[c.exam];
      per[c.id] = { done: d, levels: c.levels, pct: Math.round(d * 100 / c.levels), passed: passed };
      if (passed) finished++;
      if (d > 0) { started++; sumPct += per[c.id].pct; }
    });
    var lvl = LEVELS[LEVELS.length - 1].label;
    for (var j = 0; j < LEVELS.length; j++) if (lessons >= LEVELS[j].min) { lvl = LEVELS[j].label; break; }
    return { points: pts, bonus: bonus, badges: badges, lessons: lessons, finished: finished, avg: started ? Math.round(sumPct / started) : 0, per: per, level: lvl, courses: COURSES };
  }
  window.BM_STATS = null;
  window.BM_COURSES = COURSES;
  window.BM_fmt = ar;

  function setText(id, t) { var e = document.getElementById(id); if (e) e.textContent = t; }
  function paint(st) {
    setText('mkPts', ar(st.points));
    var lv = document.getElementById('mkLevel');
    if (lv) { lv.hidden = false; lv.textContent = '\u0645\u0633\u062a\u0648\u0649 ' + st.level; }
    setText('mkHi', '\u0645\u0631\u062d\u0628\u0627\u064b');
  }
  function boot() {
    /* التبويب النشط */
    var page = (location.pathname.split('/').pop() || 'index.html').toLowerCase();
    var map = { 'index.html': 'home', '': 'home', 'courses.html': 'courses', 'lessons.html': 'lessons', 'favorites.html': 'favorites', 'settings.html': 'settings', 'profile.html': 'home' };
    var tab = map[page];
    if (!tab && /^(lesson|da|exp)-\d+\.html$/.test(page)) tab = 'lessons';
    if (!tab && /^(data|exp)\.html$/.test(page)) tab = 'courses';
    Array.prototype.forEach.call(document.querySelectorAll('.mk-tabs a'), function (a) {
      var on = a.getAttribute('data-tab') === tab;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page');
    });
    /* الأرقام الحقيقية للمتعلم المسجّل فقط */
    var A = window.BM_auth;
    if (!A || !A.authUser) return;
    A.authUser().then(function (u) {
      if (!u) { document.dispatchEvent(new CustomEvent('bm:stats', { detail: null })); return; }
      var m = u.user_metadata || {};
      var av = document.getElementById('mkAv');
      if (av && m.avatar_url) { av.src = m.avatar_url; av.referrerPolicy = 'no-referrer'; }
      A.loadProgress().then(function (rows) {
        var aw = A.awards ? A.awards() : Promise.resolve([]);
        return aw.then(function (list) {
          var st = compute(rows, list);
          st.user = u;
          window.BM_STATS = st;
          paint(st);
          document.dispatchEvent(new CustomEvent('bm:stats', { detail: st }));
        });
      });
    }, function () { document.dispatchEvent(new CustomEvent('bm:stats', { detail: null })); });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
  window.BM_compute = compute;
})();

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
