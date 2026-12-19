/* تحميل الدروس أوفلاين — التحميل عند الطلب فقط، بمزاج الطالب.
   الفيديو بيتخزن في IndexedDB وبيتشغّل من blob لو موجود. */
(function () {
  'use strict';
  var DB = 'bm_media_v1', STORE = 'videos', KEY_NEXT = 'bm_auto_next';
  var CDN = 'https://barmaga-media.pages.dev/';
  /* فيديوهات الدروس ١-٨ على GitHub ومفيهاش CORS، فبننزّلها من الـCDN بنفس الاسم */
  function dlUrl(src) {
    if (!src) return '';
    if (/^https?:/i.test(src) && /github\.com|githubusercontent\.com/i.test(src)) {
      return CDN + src.split('#')[0].split('?')[0].split('/').pop();
    }
    return src;
  }
  var dbp = null;

  function openDB() {
    if (dbp) return dbp;
    dbp = new Promise(function (res, rej) {
      var r = indexedDB.open(DB, 1);
      r.onupgradeneeded = function () { r.result.createObjectStore(STORE); };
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
        t.oncomplete = res; t.onerror = function () { rej(t.error); };
      });
    });
  }
  function get(k) {
    return openDB().then(function (db) {
      return new Promise(function (res, rej) {
        var t = db.transaction(STORE, 'readonly');
        var q = t.objectStore(STORE).get(String(k));
        q.onsuccess = function () { res(q.result || null); };
        q.onerror = function () { rej(q.error); };
      });
    });
  }
  function del(k) {
    return openDB().then(function (db) {
      return new Promise(function (res) {
        var t = db.transaction(STORE, 'readwrite');
        t.objectStore(STORE).delete(String(k));
        t.oncomplete = res;
      });
    });
  }
  function allKeys() {
    return openDB().then(function (db) {
      return new Promise(function (res) {
        var t = db.transaction(STORE, 'readonly');
        var q = t.objectStore(STORE).getAllKeys();
        q.onsuccess = function () { res(q.result || []); };
      });
    });
  }
  function usedBytes() {
    return openDB().then(function (db) {
      return new Promise(function (res) {
        var t = db.transaction(STORE, 'readonly');
        var q = t.objectStore(STORE).getAll();
        q.onsuccess = function () {
          var s = 0;
          (q.result || []).forEach(function (v) { s += (v && v.size) || 0; });
          res(s);
        };
      });
    });
  }

  var AR = function (n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); };
  function mb(b) { return Math.round(b / 1048576 * 10) / 10; }

  /* تنزيل مع نسبة تقدم */
  function download(url, onProgress) {
    return fetch(url, { mode: 'cors' }).then(function (r) {
      if (!r.ok) throw new Error('HTTP ' + r.status);
      var total = +(r.headers.get('content-length') || 0);
      if (!r.body || !r.body.getReader) return r.blob().then(function (b) { return b; });
      var reader = r.body.getReader(), chunks = [], got = 0;
      return (function pump() {
        return reader.read().then(function (s) {
          if (s.done) return new Blob(chunks, { type: 'video/mp4' });
          chunks.push(s.value); got += s.value.length;
          if (onProgress) onProgress(got, total);
          return pump();
        });
      })();
    });
  }

  window.BM_download = {
    boot: function () { waitBoot(); },
    get: get, put: put, del: del, allKeys: allKeys, usedBytes: usedBytes, mb: mb, ar: AR,
    autoNext: function () { try { return localStorage.getItem(KEY_NEXT) === '1'; } catch (e) { return false; } },
    setAutoNext: function (on) { try { localStorage.setItem(KEY_NEXT, on ? '1' : '0'); } catch (e) {} }
  };

  /* ---- زر التحميل في صفحة الدرس ---- */
  /* auth.js بيشيل src من الفيديو لحد ما الطالب يدخل، فبنستنى لحد ما يرجع
     (أو نلاقيه في data-src) وبعد كده بنركّب الزرار. */
  /* الملف المحلي هو المصدر: بنحطّه في src وفي data-src كمان، عشان لو الصفحة
     رجّعت الفيديو من data-src بعد الدخول، تفضل بتشغّل من الملف مش من النت. */
  var lastURL = null;
  function playLocal(v, rec) {
    try {
      if (lastURL) URL.revokeObjectURL(lastURL);
      lastURL = URL.createObjectURL(rec.blob);
      v.setAttribute('data-src', lastURL);
      v.setAttribute('src', lastURL);
      v.style.visibility = '';
      try { v.load(); } catch (e) {}
    } catch (e) {}
  }

  function srcOf(v) { return v.getAttribute('src') || v.getAttribute('data-src') || ''; }
  function bootLesson() {
    var n = parseInt((document.body && document.body.getAttribute('data-lesson')) || '0', 10);
    var v = document.querySelector('.video video');
    if (!n || !v) return false;
    if (document.querySelector('.dl-box')) return true;
    var url = dlUrl(srcOf(v));
    if (!url) return false;

    var box = document.createElement('div');
    box.className = 'dl-box';
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn dl-btn';
    var bar = document.createElement('div');
    bar.className = 'dl-bar';
    var fill = document.createElement('i');
    bar.appendChild(fill);
    bar.hidden = true;
    var msg = document.createElement('span');
    msg.className = 'dl-msg';
    box.appendChild(btn); box.appendChild(bar); box.appendChild(msg);
    /* .video قصّاصة (overflow:hidden) — الزرار بيتحط بعدها جوه .player عشان يبان */
    var holder = v.parentNode, outer = holder.parentNode || holder;
    outer.insertBefore(box, holder.nextSibling);

    function paintIdle() {
      btn.hidden = false; bar.hidden = true; fill.style.width = '0%'; msg.textContent = '';
      btn.textContent = 'تحميل الدرس للجهاز';
    }
    function paintDone(size) {
      btn.hidden = true; bar.hidden = true;
      msg.textContent = 'محمّل ✓ · ' + AR(mb(size)) + ' ميجا · بيشتغل من غير نت';
      msg.classList.add('ok');
    }

    get(n).then(function (rec) {
      if (rec && rec.blob) {
        paintDone(rec.size);
        playLocal(v, rec);
      } else paintIdle();
    }, paintIdle);

    btn.addEventListener('click', function () {
      btn.hidden = true; bar.hidden = false; msg.classList.remove('ok');
      msg.textContent = 'بننزّل…';
      download(url, function (got, total) {
        var p = total ? Math.round(got / total * 100) : 0;
        fill.style.width = p + '%';
        msg.textContent = 'بننزّل ' + AR(mb(got)) + (total ? ' من ' + AR(mb(total)) : '') + ' ميجا · ' + AR(p) + '٪';
      }).then(function (blob) {
        return put(n, { blob: blob, size: blob.size, url: url, at: Date.now() });
      }).then(function () {
        return get(n);
      }).then(function (rec) {
        paintDone(rec.size);
        playLocal(v, rec);
        if (window.BM_download.autoNext()) {
          var nx = document.querySelector('a.next-lesson, nav a[href*="lesson-"]');
          if (nx) { /* التحميل التلقائي للدرس اللي بعده بيحصل من صفحته */ }
        }
      }).catch(function () {
        paintIdle();
        msg.textContent = 'التحميل وقف. جرّب تاني.';
      });
    });
    return true;
  }

  function waitBoot() {
    if (bootLesson()) return;
    var tries = 0;
    var t = setInterval(function () {
      tries++;
      if (bootLesson() || tries > 240) clearInterval(t);
    }, 500);
  }
  window.BM_downloadBoot = waitBoot;

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', waitBoot);
  else waitBoot();
})();
