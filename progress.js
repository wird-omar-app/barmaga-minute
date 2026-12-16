/* =====================================================================
   progress.js — النقاط والمستويات على طريقة Coddy:
   XP من الدروس المحلولة، مستوى واسم لكل مستوى، شريط للتالي، شارات،
   وسلسلة أيام. كمان بيبني window.BM_STATS اللي صفحات الملف الشخصي
   والكورسات بتستناه (كان مش بيتبني من أي حاجة قبل كده).
   قراءة بس: مفيش أي كتابة في الداتابيز من الملف ده.
   ===================================================================== */
(function () {
  'use strict';
  var A = window.BM_auth;
  if (!A || !A.getSession) return;
  if (window.BM_progress_ready) return;
  window.BM_progress_ready = 1;

  var CFG = window.BM_CONFIG || {};
  var PER = CFG.pointsPerLesson || 10;
  var K_SEEN = 'bm_level_seen';
  var K_DAY = 'bm_streak_day';
  var K_N = 'bm_streak_n';
  var AR = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }

  /* ---------- سلّم المستويات: كل مستوى بيطلب XP أكتر ---------- */
  var LEVELS = [
    { at: 0,    name: 'مبتدئ' },
    { at: 60,   name: 'متعلّم' },
    { at: 140,  name: 'مستكشف' },
    { at: 260,  name: 'بنّاء' },
    { at: 420,  name: 'مبرمج صغير' },
    { at: 640,  name: 'محلّل' },
    { at: 900,  name: 'مهندس' },
    { at: 1200, name: 'خبير' },
    { at: 1550, name: 'أسطورة' },
    { at: 2010, name: 'أسطورة الموقع' }
  ];

  var COURSES = [
    { id: 'python',   name: 'بايثون من الصفر',        from: 1,   to: 35,  href: 'lesson-01.html', cert: 1 },
    { id: 'data',     name: 'تحليل البيانات من الصفر', from: 101, to: 130, href: 'da-01.html', cert: 1 },
    { id: 'exp',      name: 'بناء الخبرات',           from: 201, to: 216, href: 'exp-01.html', cert: 1 },
    { id: 'html',     name: 'HTML وCSS',              from: 301, to: 330, href: 'ht-01.html', cert: 1 },
    { id: 'security', name: 'الأمن السيبراني',         from: 401, to: 430, href: 'sec-01.html', cert: 1 },
    { id: 'art',      name: 'الرسم الرقمي',           from: 501, to: 530, href: 'art-01.html', cert: 1 },
    { id: 'video',    name: 'مونتاج الفيديو',          from: 601, to: 630, href: 'vid-01.html', cert: 1 },
    { id: 'ai', name: 'الذكاء الاصطناعي', from: 701, to: 730, href: 'ai-01.html', cert: 1 },
    { id: 'mobile', name: 'مطور الموبايل', from: 801, to: 830, href: 'mob-01.html', cert: 1 },
    { id: 'cloud', name: 'خبير السحابة', from: 901, to: 930, href: 'cld-01.html', cert: 1 },
    { id: 'games', name: 'مطور الألعاب', from: 1001, to: 1030, href: 'gam-01.html', cert: 1 },
    { id: 'db', name: 'قواعد البيانات', from: 1101, to: 1130, href: 'dbs-01.html', cert: 1 },
    { id: 'secadv', name: 'الأمن المتقدم', from: 1201, to: 1230, href: 'adv-01.html', cert: 1 },
  ];
  /* الأرقام في الصفحة الرئيسية بتتحسب من القايمة دي، مش رقم ثابت */
  window.BM_COURSES = COURSES;
  /* عدد الكورسات اللي بتطلع شهادة = اللي عليها cert:1 (كل اللي bm_cert_issue بيقبله) */
  window.BM_CERT_COUNT = COURSES.filter(function (c) { return c.cert; }).length;

  var BADGES = [
    { id: 'first', g: '\u0661',   name: 'أول خطوة',   hint: 'خلّصت أول درس',        test: function (s) { return s.lessons >= 1; } },
    { id: 'five',  g: '\u0665',   name: 'خمسة',       hint: 'خلّص ٥ دروس',          test: function (s) { return s.lessons >= 5; } },
    { id: 'ten',   g: '\u0661\u0660', name: 'عشرة',   hint: 'خلّص ١٠ دروس',         test: function (s) { return s.lessons >= 10; } },
    { id: 'q25',   g: '\u0662\u0665', name: 'ربع الطريق', hint: 'خلّص ٢٥ درس',      test: function (s) { return s.lessons >= 25; } },
    { id: 'py',    g: '\u0628',   name: 'بايثون كامل', hint: 'خلّص كورس بايثون',     test: function (s) { return !!(s.per.python && s.per.python.passed); } },
    { id: 'multi', g: '\u0663',   name: 'متعدد المواهب', hint: 'دروس في ٣ كورسات',  test: function (s) { return s.courses > 2; } },
    { id: 'chain', g: '\u21bb',   name: 'سلسلة',      hint: '٣ أيام متتالية',       test: function (s) { return s.streak >= 3; } },
    { id: 'hundred', g: '\u0661\u0660\u0660', name: 'مية', hint: 'خلّص ١٠٠ درس',   test: function (s) { return s.lessons >= 100; } }
  ];

  function levelIndex(xp) {
    var i = 0;
    for (var k = 0; k < LEVELS.length; k++) if (xp >= LEVELS[k].at) i = k;
    return i;
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- سلسلة الأيام ---------- */
  function ymd(d) {
    return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2);
  }
  function localStreak() {
    var today = ymd(new Date());
    var y = new Date(); y.setDate(y.getDate() - 1);
    var yest = ymd(y);
    var last = '', n = 0;
    try { last = localStorage.getItem(K_DAY) || ''; n = parseInt(localStorage.getItem(K_N) || '0', 10) || 0; } catch (e) {}
    if (last === today) { /* مفيش تغيير */ }
    else if (last === yest) { n = n + 1; }
    else { n = 1; }
    try { localStorage.setItem(K_DAY, today); localStorage.setItem(K_N, String(n)); } catch (e) {}
    return n;
  }
  /* لو الداتابيز راجعة تواريخ التسجيل، بنحسب السلسلة من التواريخ الحقيقية */
  function serverStreak(rows) {
    var days = {};
    (rows || []).forEach(function (r) {
      var t = r && r.created_at;
      if (!t) return;
      var d = new Date(t);
      if (isNaN(d.getTime())) return;
      days[ymd(d)] = 1;
    });
    var keys = Object.keys(days).sort();
    if (!keys.length) return null;
    var today = ymd(new Date());
    var y = new Date(); y.setDate(y.getDate() - 1);
    var yest = ymd(y);
    if (keys[keys.length - 1] !== today && keys[keys.length - 1] !== yest) return 0;
    var n = 1;
    for (var i = keys.length - 1; i > 0; i--) {
      var a = new Date(keys[i] + 'T12:00:00'), b = new Date(keys[i - 1] + 'T12:00:00');
      var diff = Math.round((a - b) / 86400000);
      if (diff === 1) n++; else break;
    }
    return n;
  }

  /* ---------- بناء الإحصائيات ---------- */
  function build(u, rows, awards, streak) {
    var done = {}, pts = 0;
    (rows || []).forEach(function (r) {
      var n = parseInt(r && r.lesson, 10) || 0;
      if (!n) return;
      done[n] = 1;
      pts += parseInt(r.points, 10) || PER;
    });
    var bonus = 0;
    (awards || []).forEach(function (a) { bonus += parseInt(a && a.points, 10) || 0; });

    var per = {}, totalDone = 0, totalLevels = 0, finished = 0, courses = 0;
    COURSES.forEach(function (c) {
      var n = 0, levels = c.to - c.from + 1;
      for (var i = c.from; i <= c.to; i++) if (done[i]) n++;
      var passed = n >= levels;
      totalLevels += levels; totalDone += n;
      if (n > 0) courses++;
      if (passed) finished++;
      per[c.id] = { done: n, levels: levels, pct: levels ? Math.round(n / levels * 100) : 0, passed: passed };
    });

    var points = pts + bonus;
    var li = levelIndex(points);
    var nextAt = LEVELS[li + 1] ? LEVELS[li + 1].at : null;
    var st = {
      user: u, lessons: totalDone, finished: finished, courses: courses,
      avg: totalLevels ? Math.round(totalDone / totalLevels * 100) : 0,
      points: points, bonus: bonus, per: per,
      level: 'المستوى ' + ar(li + 1), levelIndex: li, levelName: LEVELS[li].name,
      levelAt: LEVELS[li].at, nextAt: nextAt, xp: points, streak: streak || 0,
      badges: {}
    };
    BADGES.forEach(function (b) {
      var on = false;
      try { on = !!b.test(st); } catch (e) {}
      st.badges[b.id] = on;
    });
    st.levelNext = nextAt === null ? points : nextAt;
    st.levelPct = nextAt === null ? 100 : Math.round((points - LEVELS[li].at) / (nextAt - LEVELS[li].at) * 100);
    return st;
  }

  /* ---------- الرسم ---------- */
  function paintHeader(st) {
    var lv = document.getElementById('mkLevel');
    if (lv && st) { lv.textContent = st.level; lv.hidden = false; }
    var pts = document.getElementById('mkPts');
    if (pts && st) pts.textContent = ar(st.points);
  }

  function levelCardHTML(st) {
    var next = st.nextAt;
    var foot = next === null
      ? '<span>وصلت لآخر مستوى على الموقع 🎉</span>'
      : '<span>باقي <b>' + ar(next - st.points) + '</b> نقطة للمستوى ' + ar(st.levelIndex + 2) + '</span>';
    var badges = BADGES.map(function (b) {
      var on = !!st.badges[b.id];
      return '<span class="rb-b' + (on ? ' on' : '') + '" title="' + esc(b.hint) + '">' +
        '<i>' + b.g + '</i><em>' + esc(b.name) + '</em></span>';
    }).join('');
    return '<div class="rb-lvl-h"><span class="rb-lvl-k">مستواك</span>' +
      '<b class="rb-lvl-n">' + ar(st.levelIndex + 1) + '</b>' +
      '<span class="rb-lvl-name">' + esc(st.levelName) + '</span>' +
      '<span class="rb-lvl-xp"><b>' + ar(st.points) + '</b> / ' + (next === null ? '—' : ar(next)) + ' نقطة</span></div>' +
      '<div class="rb-bar"><i style="width:0"></i></div>' +
      '<div class="rb-lvl-f">' + foot +
      '<span class="rb-dot"></span><span><b>' + ar(st.lessons) + '</b> درس محلول</span>' +
      (st.streak > 1 ? '<span class="rb-dot"></span><span><b>' + ar(st.streak) + '</b> أيام متتالية</span>' : '') +
      '</div>' +
      '<div class="rb-badges">' + badges + '</div>' +
      '<a class="rb-more" href="profile.html">كل إنجازاتي ←</a>' +
      '<a class="rb-more" href="tools.html" style="margin-inline-start:16px">⌘ أدوات المبرمج ←</a>';
  }

  function guestCardHTML() {
    return '<div class="rb-lvl-h"><span class="rb-lvl-k">مستواك</span>' +
      '<b class="rb-lvl-n">١</b><span class="rb-lvl-name">مبتدئ</span>' +
      '<span class="rb-lvl-xp"><b>٠</b> / ٦٠ نقطة</span></div>' +
      '<div class="rb-bar"><i style="width:0"></i></div>' +
      '<div class="rb-lvl-f"><span>كل درس صحيح = <b>' + ar(PER) + '</b> نقاط. المستويات بتكبر وبتفتح شارات.</span></div>' +
      '<button class="rb-join" type="button">سجّل دخولك وابدأ تجمع نقاط</button>' +
      '<a class="rb-more" href="tools.html" style="margin-inline-start:14px">⌘ أدوات المبرمج ←</a>';
  }

  function mountLevelCard(st) {
    var host = document.querySelector('.hh-stats');
    if (!host || !host.parentNode) return null;
    var box = document.getElementById('rbLvl');
    if (!box) {
      box = document.createElement('section');
      box.id = 'rbLvl';
      box.className = 'rb-lvl';
      box.setAttribute('aria-live', 'polite');
      host.parentNode.insertBefore(box, host.nextSibling);
    }
    if (st) {
      box.classList.remove('guest');
      box.innerHTML = levelCardHTML(st);
      var fill = box.querySelector('.rb-bar i');
      if (fill) requestAnimationFrame(function () { fill.style.width = Math.max(3, st.levelPct) + '%'; });
    } else {
      box.classList.add('guest');
      box.innerHTML = guestCardHTML();
      var b = box.querySelector('.rb-join');
      if (b) b.addEventListener('click', function () { try { A.signIn(); } catch (e) {} });
    }
    if (window.BM_bits) window.BM_bits.refresh();
    return box;
  }

  function mountProfileCard(st) {
    var tiles = document.querySelector('.pf-tiles');
    if (!tiles || !tiles.parentNode) return;
    var box = document.getElementById('rbProfile');
    if (!box) {
      box = document.createElement('section');
      box.id = 'rbProfile';
      box.className = 'rb-lvl';
      tiles.parentNode.insertBefore(box, tiles.nextSibling);
    }
    box.innerHTML = levelCardHTML(st);
    var fill = box.querySelector('.rb-bar i');
    if (fill) requestAnimationFrame(function () { fill.style.width = Math.max(3, st.levelPct) + '%'; });
  }

  function levelUpBanner(li, name) {
    var el = document.createElement('div');
    el.className = 'rb-up';
    el.innerHTML = '<span class="rb-up-n">' + ar(li + 1) + '</span>' +
      '<span class="rb-up-t"><b>طلعت للمستوى ' + ar(li + 1) + ' — ' + esc(name) + '</b>' +
      'كل درس بيقرّبك من اللي بعده.</span>';
    document.body.appendChild(el);
    requestAnimationFrame(function () { el.classList.add('on'); });
    setTimeout(function () {
      el.classList.remove('on');
      setTimeout(function () { if (el.parentNode) el.parentNode.removeChild(el); }, 400);
    }, 4200);
  }

  function checkLevelUp(st) {
    var seen = -1;
    try { seen = parseInt(localStorage.getItem(K_SEEN) || '-1', 10); } catch (e) {}
    if (seen >= 0 && st.levelIndex > seen) levelUpBanner(st.levelIndex, st.levelName);
    try { localStorage.setItem(K_SEEN, String(st.levelIndex)); } catch (e) {}
  }

  /* ---------- القراءة والتحديث ---------- */
  var last = null;
  function fetchStats() {
    var jobs = [A.getSession() ? A.authUser() : Promise.resolve(null),
      A.getSession() ? A.loadProgress() : Promise.resolve([]),
      A.getSession() ? A.awards() : Promise.resolve([])];
    return Promise.all(jobs).then(function (r) {
      var u = r[0];
      if (!u) return null;
      var rows = r[1] || [], awards = r[2] || [];
      var s = serverStreak(rows);
      var streak = (s === null) ? localStreak() : s;
      return build(u, rows, awards, streak);
    }).catch(function () { return null; });
  }

  function paint(st) {
    last = st;
    window.BM_STATS = st || undefined;
    paintHeader(st);
    if (document.querySelector('.hh-stats')) mountLevelCard(st);
    if (document.getElementById('pfName') && st) mountProfileCard(st);
    if (st) checkLevelUp(st);
    try { document.dispatchEvent(new CustomEvent('bm:stats', { detail: st || null })); } catch (e) {}
  }

  function refresh(quiet) {
    return fetchStats().then(function (st) {
      if (!st && !document.querySelector('.hh-stats') && !document.getElementById('pfName')) { paintHeader(null); return null; }
      paint(st);
      return st;
    });
  }

  /* بعد ما حد يحل درس: نعيد الحساب ونورّي طلوع المستوى */
  ['BM_onQuizPassed', 'BM_onSolved'].forEach(function (k) {
    var orig = window[k];
    if (typeof orig !== 'function') return;
    window[k] = function () {
      var out = orig.apply(this, arguments);
      setTimeout(function () { refresh(true); }, 1200);
      return out;
    };
  });

  function boot() {
    var signed = false;
    try { signed = !!A.getSession(); } catch (e) {}
    if (!signed) { paintHeader(null); if (document.querySelector('.hh-stats')) mountLevelCard(null); return; }
    refresh(false).then(function (st) {
      if (!st && document.querySelector('.hh-stats')) mountLevelCard(null);
    });
  }

  window.BM_progress = { refresh: refresh, stats: function () { return last; }, LEVELS: LEVELS, BADGES: BADGES };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
