/* تحميل الكورس كله — درسين في نفس الوقت بالكتير، بيكمّل بعد ما الشاشة تقفل
   أو التطبيق يتصغّر، وبيقف لو المساحة خلصت ويقول محتاج كام ميجا.
   بيستخدم نفس مخزن download.js عشان الدرس يبقى «محمّل ✓» ويلعب من الملف المحلي.

   الأرقام حقيقية: عدد الدروس من صفحة الكورس، والحجم من media.json
   (نفس الملف اللي التطبيق بيستخدمه: مقاس وهاش كل فيديو). */
(function () {
  'use strict';
  if (window.BM_course) return;                   /* محمّل خلاص */

  var CONC = 2;                                   /* ٢ في نفس الوقت: مش بيسخّن التليفون */
  var DB = 'bm_media_v1', STORE = 'videos';
  var SKEY = 'bm_dlc_v1';                         /* حالة التحميل لكل كورس */
  var MKEY = 'bm_dlc_sizes_v1';                   /* مقاسات الفيديوهات (من media.json) */
  var CDN = 'https://barmaga-media.pages.dev/';   /* فيديوهات GitHub، نفس الملفات + CORS */

  /* صفحة الكورس ← اسم الكورس في media.json */
  var PAGES = {
    'lessons.html': 'python', 'data.html': 'data', 'html.html': 'htmlcss',
    'security.html': 'security', 'video.html': 'video', 'art.html': 'art',
    'ai.html': 'ai', 'mob.html': 'mob', 'cld.html': 'cld', 'gam.html': 'gam',
    'dbs.html': 'dbs', 'adv.html': 'adv'
  };

  /* ---------- مخزن الفيديو (نفس مخزن download.js) ---------- */
  var dbp = null;
  function openDB() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () {
        if (!r.result.objectStoreNames.contains(STORE)) r.result.createObjectStore(STORE);
      };
      r.onsuccess = function () { res(r.result); };
      r.onerror = function () { rej(r.error); };
    });
    return dbp;
  }
  function put(k, v) {
    return openDB().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(STORE, 'readwrite');
        t.objectStore(STORE).put(v, String(k));
        t.oncomplete = res;
        t.onerror = function () { rej(t.error); };
        t.onabort = function () { rej(t.error || new Error('abort')); };
      });
    });
  }
  function has(k) {
    return openDB().then(function (db) {
      return new Promise(function (res) {
        var t = db.transaction(STORE, 'readonly');
        var q = t.objectStore(STORE).count(String(k));
        q.onsuccess = function () { res(q.result > 0); };
        q.onerror = function () { res(false); };
      });
    });
  }

  /* ---------- أدوات ---------- */
  function AR(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function mb(b) {
    var m = (b || 0) / 1048576;
    return AR(m >= 100 ? Math.round(m) : Math.round(m * 10) / 10);
  }
  function signedIn() {
    var chip = document.querySelector('#authBtn');
    if (chip && chip.classList.contains('me')) return true;
    return !!(window.BM_auth && window.BM_auth.cachedName && window.BM_auth.cachedName());
  }
  function cellular() {
    var c = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
    if (!c) return false;
    if (c.type) return c.type === 'cellular';
    return /^[23]g$/.test(c.effectiveType || '');
  }
  function storageLeft() {
    if (!navigator.storage || !navigator.storage.estimate) return Promise.resolve(-1);
    return navigator.storage.estimate().then(function (e) {
      return Math.max(0, (e.quota || 0) - (e.usage || 0));
    }, function () { return -1; });
  }
  function pageName() {
    var p = (location.pathname || '').split('/').pop();
    return p || 'lessons.html';
  }
  function courseId() {
    var b = document.body && document.body.getAttribute('data-course');
    if (b) return b === 'html' ? 'htmlcss' : b;
    return PAGES[pageName()] || '';
  }

  /* ---------- الحالة (لكل كورس لوحده) ---------- */
  function allState() {
    try { return JSON.parse(localStorage.getItem(SKEY) || '{}') || {}; } catch (e) { return {}; }
  }
  function saveState(s) {
    var a = allState();
    if (s) a[courseId()] = s; else delete a[courseId()];
    try { localStorage.setItem(SKEY, JSON.stringify(a)); } catch (e) {}
  }
  var state = allState()[courseId()] || null;

  var queue = [], active = 0, cur = {}, plan = null, box = null, busyPlan = false;
  var ctrls = {}, aborted = {};                   /* عشان «وقّف» يقطع اللي بينزل فعلًا */

  /* ---------- قايمة الدروس من الصفحة ---------- */
  function lessonLinks() {
    var out = [], seen = {};
    var as = document.querySelectorAll('a[data-lesson]');
    for (var i = 0; i < as.length; i++) {
      var n = parseInt(as[i].getAttribute('data-lesson'), 10);
      if (!n || seen[n]) continue;
      seen[n] = 1;
      out.push({ n: n, href: as[i].getAttribute('href') || '' });
    }
    out.sort(function (a, b) { return a.n - b.n; });
    return out.filter(function (x) { return /\.html$/i.test(x.href); });
  }

  /* الحجم من media.json: اسم الملف ← مقاسه. مقاس واحد لكل الفيديوهات. */
  function sizes() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(MKEY) || 'null'); } catch (e) {}
    if (raw) return Promise.resolve(raw);
    return fetch('media.json', { cache: 'force-cache' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }).then(function (j) {
      var map = {};
      (j.packs || []).forEach(function (p) {
        (p.files || []).forEach(function (f) {
          var b = String(f.p || '').split('/').pop();
          if (b) map[b] = f.s;
        });
      });
      try { localStorage.setItem(MKEY, JSON.stringify(map)); } catch (e) {}
      return map;
    }, function () { return {}; });
  }

  function dlUrl(src) {
    if (!src) return '';
    if (/^https?:/i.test(src)) {
      if (/github\.com|githubusercontent\.com/i.test(src)) {
        return CDN + src.split('#')[0].split('?')[0].split('/').pop();
      }
      return src;
    }
    return src;
  }

  /* قايمة الدروس: رابط الفيديو + حجمه، من صفحات الدروس نفسها */
  function planCourse() {
    var links = lessonLinks();
    var sz = {};
    return sizes().then(function (m) {
      sz = m || {};
      return Promise.all(links.map(function (l) {
        return fetch(l.href, { cache: 'force-cache' }).then(function (r) { return r.text(); }).then(function (html) {
          var doc = new DOMParser().parseFromString(html, 'text/html');
          var v = doc.querySelector('video');
          var src = v ? (v.getAttribute('src') || v.getAttribute('data-src') || '') : '';
          if (!src) return null;
          var base = src.split('#')[0].split('?')[0].split('/').pop();
          return { n: l.n, href: l.href, url: dlUrl(src), bytes: sz[base] || 0 };
        }).catch(function () { return null; });
      }));
    }).then(function (rows) {
      var items = rows.filter(Boolean);
      var total = items.reduce(function (s, it) { return s + (it.bytes || 0); }, 0);
      var unknown = items.filter(function (it) { return !it.bytes; }).length;
      return { items: items, total: total, unknown: unknown };
    });
  }

  /* ---------- التنزيل ---------- */
  function download(item) {
    cur[item.n] = { got: 0, total: item.bytes || 0 };
    var opt = { mode: 'cors', cache: 'no-store' };
    try {
      ctrls[item.n] = new AbortController();
      opt.signal = ctrls[item.n].signal;
    } catch (e) {}
    return fetch(item.url, opt).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var len = +(r.headers.get('content-length') || 0);
      if (len) cur[item.n].total = len;
      if (!r.body || !r.body.getReader) return r.blob();
      var reader = r.body.getReader(), chunks = [], got = 0;
      return (function pump() {
        return reader.read().then(function (s) {
          if (s.done) return new Blob(chunks, { type: 'video/mp4' });
          chunks.push(s.value); got += s.value.length;
          cur[item.n].got = got;
          updateNow();                      /* بنحدّث الأرقام بس، مش بنعيد رسم الكارت */
          return pump();
        });
      })();
    }).then(function (blob) {
      if (!blob || !blob.size) throw new Error('empty');
      /* الملف لازم يكون بنفس المقاس اللي في media.json، وإلا يبقى ناقص */
      var want = item.bytes || 0;
      if (want && Math.abs(blob.size - want) > 0) throw new Error('size ' + blob.size + ' != ' + want);
      return put(item.n, { blob: blob, size: blob.size, url: item.url, at: Date.now() })
        .then(function () { return blob.size; });
    });
  }

  function pending() {
    var done = (state && state.done) || [];
    var failed = (state && state.failed) || [];
    return plan.items.filter(function (it) {
      return done.indexOf(it.n) < 0 && failed.indexOf(it.n) < 0;
    });
  }

  function finishIfDone() {
    if (!state || !state.running) return;
    if (active > 0 || queue.length) return;
    state.running = false; state.paused = false;
    state.finished = !(state.failed || []).length;
    saveState(state); paint();
  }

  function pump() {
    if (!state || !state.running || state.paused) return;
    while (active < CONC && queue.length) {
      (function (item) {
        active++;
        download(item).then(function (size) {
          active--;
          delete ctrls[item.n];
          state.done.push(item.n);
          state.bytes = (state.bytes || 0) + size;
          delete cur[item.n];
          saveState(state); paint(); pump(); finishIfDone();
        }).catch(function (err) {
          active--;
          delete cur[item.n];
          delete ctrls[item.n];
          if (aborted[item.n]) {                  /* وقّفناه بإيدينا: مش فشل */
            delete aborted[item.n];
            paint(); return;
          }
          var msg = String((err && err.message) || err);
          if (err && (err.name === 'QuotaExceededError' || /quota/i.test(msg))) {
            stopForSpace();
            return;
          }
          state.failed.push(item.n);
          saveState(state); paint(); pump(); finishIfDone();
        });
      })(queue.shift());
    }
  }

  function remainingBytes() {
    if (!plan) return 0;
    var done = (state && state.done) || [];
    var failed = (state && state.failed) || [];
    return plan.items.reduce(function (s, it) {
      return (done.indexOf(it.n) < 0 && failed.indexOf(it.n) < 0) ? s + (it.bytes || 0) : s;
    }, 0);
  }

  function spaceMsg() {
    var need = remainingBytes();
    if (need > 0) return 'المساحة خلصت — محتاج ' + mb(need) + ' ميجا كمان عشان تكمّل.';
    return 'المساحة خلصت على تليفونك — فضّي شوية مساحة وبعدها اضغط «كمّل».';
  }

  function stopForSpace() {
    state.running = false; state.paused = true; state.storage = true;
    abortAll();
    saveState(state); paint();
  }

  /* «وقّف مؤقتًا» بيقطع اللي بينزل فعلًا، مش بس بيمنع اللي بعده */
  function abortAll() {
    for (var k in ctrls) {
      if (!ctrls.hasOwnProperty(k)) continue;
      aborted[k] = 1;
      try { ctrls[k].abort(); } catch (e) {}
    }
    queue = [];
  }

  function startRun(items) {
    state = state || {};
    state.running = true; state.paused = false; state.storage = false; state.finished = false;
    state.done = state.done || []; state.failed = state.failed || [];
    state.total = (plan && plan.items.length) || items.length;
    state.bytes = state.bytes || 0;
    state.at = Date.now();
    saveState(state);
    queue = items.slice();
    paint(); pump();
  }

  /* ---------- الواجهة (ورق الدفتر: كريمي + حبر بنّي + طوبي) ---------- */
  function css() {
    return '' +
      '.dlc{background:#FFF9EA;border:1px solid #D8C6A4;padding:14px;margin:14px 0;color:#3B2C1F;' +
      'font-family:inherit;text-align:start;border-radius:0}' +
      '.dlc h3{margin:0 0 6px;font-size:17px;font-weight:700;color:#3B2C1F}' +
      '.dlc p{margin:0 0 10px;font-size:14px;color:#6B5641;line-height:1.85}' +
      '.dlc b,.dlc span{color:#3B2C1F}' +
      '.dlc .dlc-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}' +
      '.dlc button{border:1px solid #CDB994;border-radius:0;padding:11px 16px;font-size:14px;font-weight:700;' +
      'font-family:inherit;background:#FFFBF1;color:#3B2C1F;cursor:pointer}' +
      '.dlc button.go{background:#BE5527;border-color:#BE5527;color:#FBF2DE}' +
      '.dlc button:disabled{opacity:.55}' +
      '.dlc .dlc-bar{height:9px;border:1px solid #CDB994;background:#F7EBD4;overflow:hidden;margin:10px 0 6px}' +
      '.dlc .dlc-bar i{display:block;height:100%;width:0;background:#BE5527}' +
      '.dlc .dlc-num{font-variant-numeric:tabular-nums}' +
      '.dlc .dlc-warn{color:#A33A2A;font-size:13px;margin:0 0 10px}' +
      '.dlc .dlc-ok{color:#6C7845}' +
      '.dlc a.dlc-link{background:#BE5527;color:#FBF2DE;padding:11px 16px;font-weight:700;text-decoration:none;' +
      'display:inline-block;border:1px solid #BE5527}';
  }

  function host() {
    var main = document.querySelector('main');
    if (!main) return document.body;
    return main;
  }

  function mount() {
    if (box && box.parentNode) return box;
    if (!document.getElementById('dlcCss')) {
      var st = document.createElement('style');
      st.id = 'dlcCss';
      st.textContent = css();
      document.head.appendChild(st);
    }
    box = document.createElement('div');
    box.className = 'dlc';
    box.id = 'dlcBox';
    var main = host();
    var lede = main.querySelector('.lede');
    var wrap = main.querySelector('.lesson-wrap');
    if (lede && lede.parentNode) lede.parentNode.insertBefore(box, lede.nextSibling);
    else if (wrap && wrap.parentNode) wrap.parentNode.insertBefore(box, wrap);
    else main.insertBefore(box, main.firstChild ? main.firstChild.nextSibling : null);
    return box;
  }

  function paint() {
    var b = mount();
    var links = lessonLinks();
    var total = (plan && plan.items.length) || (state && state.total) || links.length;
    var done = (state && state.done) || [];
    var failed = (state && state.failed) || [];
    var running = !!(state && state.running && !state.paused);
    var html = '';

    if (!state || !state.running) {
      if (state && state.finished) {
        b.innerHTML = '<h3>الكورس كله على تليفونك ✓</h3>' +
          '<p class="dlc-num">' + AR(done.length) + ' درس · حوالي ' + mb(state.bytes) +
          ' ميجا · بيشتغلوا من غير نت.</p>' +
          '<div class="dlc-row"><a class="dlc-link" href="' + (links[0] ? links[0].href : '#') + '">افتح أول درس</a>' +
          '<button id="dlcAgain">حمّل تاني من الأول</button></div>';
        bind('dlcAgain', function () { state = null; saveState(null); plan = null; paint(); });
        return;
      }
      if (!signedIn()) {
        b.innerHTML = '<h3>حمّل الكورس كله على تليفونك</h3>' +
          '<p>الفيديوهات بتتفتح بعد الدخول — ادخل بجوجل الأول وبعدها تقدر تنزّل الكورس كله وتشغّله من غير نت.</p>';
        return;
      }
      /* نصّ التحميل: نكمّل الباقي مش نبدأ من الأول */
      if (done.length && done.length < total) {
        html = '<h3>تحميل الكورس</h3>' +
          '<p class="dlc-num">' + AR(done.length) + ' من ' + AR(total) + ' متحمّلين' +
          (failed.length ? ' · ' + AR(failed.length) + ' فشل' : '') + '.</p>' +
          '<div class="dlc-row"><button class="go" id="dlcStart">كمّل الباقي</button>' +
          '<button id="dlcReset">ابدأ من الأول</button></div>';
        if (state && state.storage) html += '<p class="dlc-warn">' + spaceMsg() + '</p>';
        b.innerHTML = html;
        bind('dlcStart', onStart);
        bind('dlcReset', function () { state = null; saveState(null); plan = null; paint(); });
        return;
      }
      html = '<h3>حمّل الكورس كله على تليفونك</h3>' +
        '<p>يتحمّل مرة واحدة ويشتغل من غير نت بعد كده.</p>' +
        '<div class="dlc-row"><button class="go" id="dlcStart">حمّل الكورس كله</button></div>' +
        /* عدد الدروس اللي فيها فيديو مبيتعرفش غير بعد ما نجيب صفحاتها، فبنقول كده بدل رقم غلط */
        '<p class="dlc-num">بيحسب عدد الدروس وحجمها الأول، وبعدها بيسألك قبل ما يبدأ.</p>';
      if (state && state.storage) html += '<p class="dlc-warn">' + spaceMsg() + '</p>';
      b.innerHTML = html;
      bind('dlcStart', onStart);
      return;
    }

    var pct = total ? Math.round(done.length / total * 100) : 0;
    var line = running ? 'بننزّل…' : 'واقف — كمّل وقت ما تحب';
    html = '<h3>' + (running ? 'بنحمّل الكورس' : 'تحميل الكورس') + '</h3>' +
      '<div class="dlc-row"><b class="dlc-num" id="dlcCount">' + AR(done.length) + ' من ' + AR(total) + '</b>' +
      '<span class="dlc-num" id="dlcPct">' + AR(pct) + '٪</span></div>' +
      '<div class="dlc-bar"><i id="dlcFill" style="width:' + pct + '%"></i></div>' +
      '<p class="dlc-num" id="dlcNow">' + line + '</p>' +
      '<div class="dlc-row"><button id="dlcToggle">' + (running ? 'وقّف مؤقتًا' : 'كمّل') + '</button>' +
      (failed.length ? '<span class="dlc-num dlc-warn">' + AR(failed.length) + ' درس فشل</span>' : '') + '</div>';
    if (state.storage) html += '<p class="dlc-warn">' + spaceMsg() + '</p>';
    b.innerHTML = html;
    bind('dlcToggle', function () {
      state.paused = !state.paused;
      if (state.paused) abortAll();
      if (state.storage && !state.paused) state.storage = false;
      saveState(state); paint();
      if (!state.paused) { if (!queue.length) queue = pending(); pump(); }
    });
    updateNow();
  }

  function bind(id, fn) {
    var el = box && box.querySelector('#' + id);
    if (el) el.addEventListener('click', fn);
  }

  function updateNow() {
    var now = document.getElementById('dlcNow');
    if (!now || !state || !state.running) return;
    var keys = Object.keys(cur);
    if (!keys.length) { now.textContent = state.paused ? 'واقف — كمّل وقت ما تحب' : 'بنجهّز الدرس اللي بعده…'; return; }
    var k = keys[0], c = cur[k];
    var pos = 1;
    if (plan) {
      for (var i = 0; i < plan.items.length; i++) if (String(plan.items[i].n) === String(k)) { pos = i + 1; break; }
    }
    now.textContent = 'بننزّل الدرس ' + AR(pos) + ' · ' + mb(c.got) + ' من ' + mb(c.total) + ' ميجا';
    var total = state.total || 1, done = (state.done || []).length;
    var frac = c.total ? c.got / c.total : 0;
    var pct = Math.min(99, Math.round(((done + frac * keys.length) / total) * 100));
    var fill = document.getElementById('dlcFill');
    if (fill) fill.style.width = pct + '%';
  }

  /* ---------- الأزرار ---------- */
  function onStart() {
    if (busyPlan) return;
    if (!signedIn()) { paint(); return; }
    busyPlan = true;
    var b = mount();
    b.innerHTML = '<h3>بنجهّز القايمة…</h3><p class="dlc-num">بنحسب عدد الدروس وحجمها.</p>';
    planCourse().then(function (p) {
      busyPlan = false;
      plan = p;
      if (!p.items.length) {
        b.innerHTML = '<h3>مفيش فيديوهات للتحميل</h3><p>الدروس دي لسه من غير فيديو.</p>';
        return;
      }
      Promise.all(p.items.map(function (it) {
        return has(it.n).then(function (y) { return y ? it.n : null; });
      })).then(function (rows) {
        var done = rows.filter(function (x) { return x !== null; });
        state = state || {};
        state.done = done;
        state.failed = [];
        state.total = p.items.length;
        var left = p.items.filter(function (it) { return done.indexOf(it.n) < 0; });
        var leftBytes = left.reduce(function (s, it) { return s + (it.bytes || 0); }, 0);
        confirmCard(p.items.length, done.length, left.length, leftBytes, left, p.unknown);
      });
    }, function () {
      busyPlan = false;
      b.innerHTML = '<h3>مش عارف أجهّز القايمة</h3><p>اتأكد إنك على النت وجرّب تاني.</p>';
    });
  }

  function confirmCard(total, doneCount, left, leftBytes, leftItems, unknown) {
    var b = mount();
    var cell = cellular();
    var html = '<h3>تحميل الكورس كله</h3>' +
      '<p class="dlc-num">' + AR(total) + ' درس · حوالي ' + mb(leftBytes) + ' ميجا' +
      (unknown ? ' (تقريبي)' : '') + ' · هيتحمّلوا على تليفونك.' +
      (left < total ? ' (' + AR(left) + ' فاضل، ' + AR(total - left) + ' متحمّل خلاص)' : '') + '</p>';
    if (cell) {
      html += '<p class="dlc-warn">انت على بيانات الموبايل — التحميل ده ممكن ياخد حوالي ' + mb(leftBytes) +
        ' ميجا من رصيدك. الأفضل تستنى واي فاي.</p>';
    }
    html += '<p>سيب الصفحة دي مفتوحة، أو اقفل الشاشة — التحميل بيكمّل لوحده، ولو خرجت منه بيكمّل لما ترجع.</p>';
    html += '<div class="dlc-row"><button class="go" id="dlcGo">أيوه، نزّلهم</button>' +
      '<button id="dlcNo">لأ</button></div>';
    b.innerHTML = html;
    storageLeft().then(function (free) {
      if (free >= 0 && free < leftBytes && box) {
        var w = document.createElement('p');
        w.className = 'dlc-warn';
        w.textContent = 'المساحة على التليفون ' + mb(free) + ' ميجا بس — ناقص ' + mb(leftBytes - free) + ' ميجا.';
        var row = box.querySelector('.dlc-row');
        if (row) box.insertBefore(w, row);
      }
    });
    bind('dlcGo', function () { startRun(leftItems); });
    bind('dlcNo', function () { state = null; saveState(null); paint(); });
  }

  /* ---------- الإقلاع ---------- */
  function isCoursePage() {
    var b = document.body;
    if (!b || b.getAttribute('data-lesson') !== '0') return false;   /* صفحة درس، مش كورس */
    return !!courseId();
  }

  function boot() {
    if (!isCoursePage()) return;
    mount();
    paint();
    /* كان بينزّل واتقفل / اتقفلت الشاشة: بيكمّل لوحده */
    if (state && state.running && !state.paused && !state.storage) {
      planCourse().then(function (p) {
        plan = p;
        queue = pending();
        if (queue.length) pump();
        else { state.running = false; state.finished = !(state.failed || []).length; saveState(state); paint(); }
      }, function () { /* من غير نت: بيفضل واقف لحد ما يرجع */ });
    }
    document.addEventListener('visibilitychange', function () { if (!document.hidden) paint(); });
  }

  window.BM_course = {
    start: function () { onStart(); },
    pause: function () { if (state) { state.paused = true; abortAll(); saveState(state); paint(); } },
    resume: function () {
      if (!state) return;
      state.paused = false; saveState(state); paint();
      if (!queue.length) queue = pending();
      pump();
    },
    reset: function () { state = null; saveState(null); plan = null; queue = []; paint(); },
    status: function () {
      return {
        course: courseId(),
        running: !!(state && state.running), paused: !!(state && state.paused),
        done: (state && state.done) || [], failed: (state && state.failed) || [],
        total: (state && state.total) || 0, bytes: (state && state.bytes) || 0,
        active: active, queued: queue.length, cur: cur,
        plan: plan ? { items: plan.items.length, total: plan.total, unknown: plan.unknown } : null
      };
    },
    plan: function () { return planCourse(); },
    signedIn: signedIn,
    repaint: function () { paint(); },
    downloadOne: function (n) {
      return planCourse().then(function (p) {
        var it = p.items.filter(function (x) { return x.n === +n; })[0];
        if (!it) throw new Error('no video for ' + n);
        return download(it).then(function (size) { return { n: it.n, url: it.url, bytes: size }; });
      });
    }
  };

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
