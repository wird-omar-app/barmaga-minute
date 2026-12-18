/* تحميل الكورس كله — درسين في نفس الوقت بالكتير، بيكمّل لو التطبيق اتصغّر،
   وبيقف لو المساحة خلصت ويقول محتاج كام ميجا.
   بيستخدم نفس مخزن download.js عشان الدرس يبقى «محمّل ✓» ويلعب من الملف المحلي. */
(function () {
  'use strict';

  var CONC = 2;                                   /* ٢ في نفس الوقت: مش بيسخّن التليفون */
  var DB = 'bm_media_v1', STORE = 'videos', SKEY = 'bm_dl_course';
  var DEFAULT_BYTES = 19 * 1048576;               /* لو الحجم مش معروف */
  var CDN = 'https://barmaga-media.pages.dev/';   /* نفس الفيديوهات، video/mp4 + CORS */

  /* أحجام الفيديوهات بالبايت — مقاسة من السيرفر نفسه */
  var SIZES = {
    1: 16942159, 2: 16870411, 3: 12826498, 4: 19415791, 5: 18530768, 6: 20801744,
    7: 19374234, 8: 18354536, 9: 2614669, 10: 2253746, 11: 2295712, 12: 2350629,
    13: 2381228, 14: 2507063, 15: 2261314, 16: 2116086, 17: 2580596, 18: 2430626,
    19: 2270178, 20: 2419625, 21: 2257374, 22: 2443470, 23: 2296158, 24: 2374806,
    25: 2160324, 26: 2469101, 27: 2341983, 28: 2493057, 29: 2232720, 30: 2279258,
    31: 2473709, 32: 2546785, 33: 2542487, 34: 2531295, 35: 2614398, 36: 15477146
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
  function mb(b) { var m = b / 1048576; return AR(m >= 100 ? Math.round(m) : Math.round(m * 10) / 10); }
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

  /* ---------- الحالة ---------- */
  function loadState() {
    try { return JSON.parse(localStorage.getItem(SKEY) || 'null'); } catch (e) { return null; }
  }
  function saveState(s) { try { localStorage.setItem(SKEY, JSON.stringify(s)); } catch (e) {} }
  function clearState() { try { localStorage.removeItem(SKEY); } catch (e) {} }

  var state = loadState();
  var queue = [], active = 0, cur = {}, plan = null, box = null, busyPlan = false;

  /* ---------- قايمة الدروس من الصفحة ---------- */
  function lessonLinks() {
    var out = [], seen = {};
    var as = document.querySelectorAll('a[data-lesson]');
    for (var i = 0; i < as.length; i++) {
      var n = parseInt(as[i].getAttribute('data-lesson'), 10);
      if (!n || seen[n]) continue;
      seen[n] = 1;
      out.push({ n: n, href: as[i].getAttribute('href') || ('lesson-' + (n < 10 ? '0' + n : n) + '.html') });
    }
    out.sort(function (a, b) { return a.n - b.n; });
    return out;
  }

  /* الفيديو بيتحوّل لرابط ينفع ننزّله: نفس الأصل زي ما هو، وغير كده من الـCDN */
  function dlUrl(src) {
    if (!src) return '';
    if (/^https?:/i.test(src)) {
      if (/github\.com|githubusercontent\.com/i.test(src)) {
        var base = src.split('#')[0].split('?')[0].split('/').pop();
        return CDN + base;
      }
      return src;
    }
    return src;
  }

  function planCourse() {
    var links = lessonLinks();
    var total = 0;
    return Promise.all(links.map(function (l) {
      return fetch(l.href, { cache: 'force-cache' }).then(function (r) { return r.text(); }).then(function (html) {
        var doc = new DOMParser().parseFromString(html, 'text/html');
        var v = doc.querySelector('video');
        var src = v ? (v.getAttribute('src') || '') : '';
        if (!src) return null;
        var b = SIZES[l.n] || DEFAULT_BYTES;
        total += b;
        return { n: l.n, url: dlUrl(src), bytes: b };
      }).catch(function () { return null; });
    })).then(function (rows) {
      return { items: rows.filter(Boolean), total: total };
    });
  }

  /* ---------- التنزيل ---------- */
  function download(item) {
    cur[item.n] = { got: 0, total: item.bytes };
    return fetch(item.url, { mode: 'cors', cache: 'no-store' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var len = +(r.headers.get('content-length') || 0);
      if (len) { cur[item.n].total = len; }
      if (!r.body || !r.body.getReader) return r.blob();
      var reader = r.body.getReader(), chunks = [], got = 0;
      return (function pump() {
        return reader.read().then(function (s) {
          if (s.done) return new Blob(chunks, { type: 'video/mp4' });
          chunks.push(s.value); got += s.value.length;
          cur[item.n].got = got;
          paint();
          return pump();
        });
      })();
    }).then(function (blob) {
      if (!blob || !blob.size) throw new Error('empty');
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
    state.running = false; state.paused = false; state.finished = true;
    saveState(state); paint();
  }

  function pump() {
    if (!state || !state.running || state.paused || state.stopped) return;
    while (active < CONC && queue.length) {
      (function (item) {
        active++;
        download(item).then(function (size) {
          active--;
          state.done.push(item.n);
          state.bytes = (state.bytes || 0) + size;
          delete cur[item.n];
          saveState(state); paint(); pump(); finishIfDone();
        }).catch(function (err) {
          active--;
          delete cur[item.n];
          if (err && (err.name === 'QuotaExceededError' || /quota/i.test(String(err.message || '')))) {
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
      return (done.indexOf(it.n) < 0 && failed.indexOf(it.n) < 0) ? s + it.bytes : s;
    }, 0);
  }

  function spaceMsg() {
    var need = remainingBytes();
    if (plan && need > 0) return 'المساحة خلصت — محتاج ' + mb(need) + ' ميجا كمان عشان تكمّل.';
    return 'المساحة خلصت على تليفونك — فضّي شوية مساحة وبعدها اضغط «كمّل».';
  }

  function stopForSpace() {
    state.running = false; state.paused = true; state.storage = true;
    saveState(state); paint();
  }

  function startRun(items) {
    state = state || {};
    state.running = true; state.paused = false; state.stopped = false; state.storage = false; state.finished = false;
    state.done = state.done || []; state.failed = state.failed || [];
    state.total = (plan && plan.items.length) || items.length; state.at = Date.now();
    saveState(state);
    queue = items.slice();
    paint(); pump();
  }

  /* ---------- الواجهة ---------- */
  function css() {
    return '' +
      '.dlc{background:#0f172a;border:1px solid #24304a;border-radius:16px;padding:14px;margin:14px 0;color:#e7ecf5;' +
      'font-family:inherit;text-align:start}' +
      '.dlc h3{margin:0 0 6px;font-size:15px}' +
      '.dlc p{margin:0 0 10px;font-size:13px;color:#9fb0c9;line-height:1.7}' +
      '.dlc .dlc-row{display:flex;gap:10px;align-items:center;flex-wrap:wrap}' +
      '.dlc button{border:0;border-radius:12px;padding:11px 16px;font-size:14px;font-weight:800;font-family:inherit;' +
      'background:#1b2740;color:#e7ecf5;cursor:pointer}' +
      '.dlc button.go{background:#ffd23f;color:#101418}' +
      '.dlc button:disabled{opacity:.5}' +
      '.dlc .dlc-bar{height:8px;border-radius:99px;background:#1a2436;overflow:hidden;margin:10px 0 6px}' +
      '.dlc .dlc-bar i{display:block;height:100%;width:0;background:linear-gradient(90deg,#ffd23f,#ff9d2e)}' +
      '.dlc .dlc-num{font-variant-numeric:tabular-nums}' +
      '.dlc .dlc-warn{color:#ffb4a8;font-size:13px;margin:0 0 10px}' +
      '#dlcBox h3,#dlcBox p,#dlcBox b,#dlcBox span,#dlcBox a{color:#ffffff}' +
      '#dlcBox .dlc-warn{color:#ffb4a8}' +
      '#dlcBox button.go{color:#101418}' +
      '.dlc .dlc-ok{color:#7ff0b3}';
  }

  function mount() {
    if (box) return box;
    var st = document.createElement('style');
    st.textContent = css();
    document.head.appendChild(st);
    box = document.createElement('div');
    box.className = 'dlc';
    box.id = 'dlcBox';
    var host = document.querySelector('.lp-head');
    if (host && host.parentNode) host.parentNode.insertBefore(box, host.nextSibling);
    else {
      var w = document.querySelector('.page') || document.body;
      w.insertBefore(box, w.firstChild);
    }
    return box;
  }

  function paint() {
    var b = mount();
    var total = (plan && plan.items.length) || (state && state.total) || lessonLinks().length;
    var done = (state && state.done) || [];
    var failed = (state && state.failed) || [];
    var running = state && state.running && !state.paused;
    var paused = state && state.running && state.paused;
    var html = '';

    if (!state || !state.running) {
      var n = lessonLinks().length;
      if (state && state.finished && !state.storage) {
        var dn = (state.done || []).length;
        var by = (state.bytes || 0);
        b.innerHTML = '<h3>الكورس كله على تليفونك ✓</h3>' +
          '<p class="dlc-num">' + AR(dn) + ' درس · حوالي ' + mb(by) + ' ميجا · بيشتغلوا من غير نت.</p>' +
          '<div class="dlc-row"><a class="dlc-link" href="lesson-01.html" style="background:#ffd23f;color:#101418;' +
          'border-radius:12px;padding:11px 16px;font-weight:800;text-decoration:none">افتح الدرس الأول</a></div>' +
          ((state.failed || []).length ? '<p class="warn num">' + AR(state.failed.length) + ' درس ماحملش — اضغط «حمّل الكورس كله» تاني عشان يعيدهم.</p>' : '');
        return;
      }
      if (!signedIn()) {
        b.innerHTML = '<h3>حمّل الكورس كله على تليفونك</h3>' +
          '<p>الفيديوهات بتتفتح بعد الدخول — ادخل بجوجل الأول وبعدها تقدر تنزّل الكورس كله وتشغّله من غير نت.</p>';
        return;
      }
      html = '<h3>حمّل الكورس كله على تليفونك</h3>' +
        '<p>يتحمّل مرة واحدة ويشتغل من غير نت بعد كده.</p>' +
        '<div class="dlc-row"><button class="go" id="dlcStart">حمّل الكورس كله</button>' +
        '<span class="dlc-num" id="dlcInfo">' + AR(n) + ' درس</span></div>';
      if (state && state.storage) {
        html += '<p class="dlc-warn">' + spaceMsg() + '</p>';
      }
      b.innerHTML = html;
      var sb = b.querySelector('#dlcStart');
      if (sb) sb.addEventListener('click', onStart);
      return;
    }

    var pct = total ? Math.round(done.length / total * 100) : 0;
    var line = running ? 'بننزّل…' : 'واقف';
    if (paused) line = 'واقف — كمّل وقت ما تحب';
    html = '<h3>' + (running ? 'بنحمّل الكورس' : 'تحميل الكورس') + '</h3>' +
      '<div class="dlc-row"><b class="dlc-num" id="dlcCount">' + AR(done.length) + ' من ' + AR(total) + '</b>' +
      '<span class="dlc-num" style="color:#9fb0c9" id="dlcPct">' + AR(pct) + '٪</span></div>' +
      '<div class="dlc-bar"><i id="dlcFill" style="width:' + pct + '%"></i></div>' +
      '<p class="dlc-num" id="dlcNow">' + line + '</p>' +
      '<div class="dlc-row">' +
      '<button id="dlcToggle">' + (running ? 'وقّف مؤقتًا' : 'كمّل') + '</button>' +
      (failed.length ? '<span class="dlc-num" style="color:#ffb4a8">' + AR(failed.length) + ' درس فشل</span>' : '') +
      '</div>';
    if (state.storage) {
      html += '<p class="dlc-warn">' + spaceMsg() + '</p>';
    }
    b.innerHTML = html;
    var t = b.querySelector('#dlcToggle');
    if (t) t.addEventListener('click', function () {
      state.paused = !state.paused; saveState(state); paint();
      if (!state.paused) pump();
    });
    updateNow();
  }

  function updateNow() {
    var now = document.getElementById('dlcNow');
    if (!now || !state || !state.running) return;
    var keys = Object.keys(cur);
    if (!keys.length) return;
    var k = keys[0], c = cur[k];
    now.textContent = 'بننزّل الدرس ' + AR(k) + ' · ' + mb(c.got) + ' من ' + mb(c.total) + ' ميجا';
    var total = state.total || 1, done = (state.done || []).length;
    var frac = c.total ? c.got / c.total : 0;
    var pct = Math.min(100, Math.round(((done + frac * keys.length) / total) * 100));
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
      /* اللي متحمّل خلاص مبيتحمّلش تاني */
      Promise.all(p.items.map(function (it) {
        return has(it.n).then(function (y) { return y ? it.n : null; });
      })).then(function (rows) {
        var done = rows.filter(function (x) { return x !== null; });
        state = state || {};
        state.done = done;
        state.failed = [];
        state.total = p.items.length;
        var left = p.items.filter(function (it) { return done.indexOf(it.n) < 0; });
        var leftBytes = left.reduce(function (s, it) { return s + it.bytes; }, 0);
        confirmCard(p.items.length, left.length, leftBytes, left);
      });
    }, function () {
      busyPlan = false;
      b.innerHTML = '<h3>مش عارف أجهّز القايمة</h3><p>جرّب تاني.</p>';
    });
  }

  function confirmCard(total, left, leftBytes, leftItems) {
    var b = mount();
    var cell = cellular();
    var html = '<h3>تحميل الكورس كله</h3>' +
      '<p class="dlc-num">' + AR(total) + ' درس · حوالي ' + mb(leftBytes) + ' ميجا · هيتحمّلوا على تليفونك.' +
      (left < total ? ' (' + AR(left) + ' فاضل، ' + AR(total - left) + ' متحمّل خلاص)' : '') + '</p>';
    if (cell) {
      html += '<p class="dlc-warn">انت على بيانات الموبايل — التحميل ده ممكن ياخد حوالي ' + mb(leftBytes) +
        ' ميجا من رصيدك. الأفضل تستنى واي فاي.</p>';
    }
    html += '<div class="dlc-row"><button class="go" id="dlcGo">أيوه، نزّلهم</button>' +
      '<button id="dlcNo">لأ</button></div>';
    b.innerHTML = html;
    storageLeft().then(function (free) {
      if (free >= 0 && free < leftBytes) {
        var w = document.createElement('p');
        w.className = 'warn';
        w.textContent = 'المساحة على التليفون ' + mb(free) + ' ميجا بس — ناقص ' + mb(leftBytes - free) + ' ميجا.';
        b.insertBefore(w, b.querySelector('.row'));
      }
    });
    b.querySelector('#dlcGo').addEventListener('click', function () { startRun(leftItems); });
    b.querySelector('#dlcNo').addEventListener('click', function () {
      state = state && state.running ? state : null;
      paint();
    });
  }

  /* ---------- الإقلاع ---------- */
  function boot() {
    if (!document.querySelector('a[data-lesson]')) return;   /* مش صفحة كورس */
    mount();
    paint();
    /* لو كان بينزّل واتقفل، بيكمّل لوحده */
    if (state && state.running && !state.paused && !state.storage) {
      planCourse().then(function (p) {
        plan = p;
        queue = pending();
        if (queue.length) pump();
        else { state.running = false; state.finished = true; saveState(state); paint(); }
      });
    }
  }

  window.BM_course = {
    start: function () { onStart(); },
    pause: function () { if (state) { state.paused = true; saveState(state); paint(); } },
    resume: function () { if (state) { state.paused = false; saveState(state); paint(); pump(); } },
    reset: function () { clearState(); state = null; plan = null; queue = []; paint(); },
    status: function () {
      return {
        running: !!(state && state.running), paused: !!(state && state.paused),
        done: (state && state.done) || [], failed: (state && state.failed) || [],
        total: (state && state.total) || 0, active: active, queued: queue.length,
        cur: cur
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
