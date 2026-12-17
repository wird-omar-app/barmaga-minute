/* =====================================================================
   update.js — خانة «التحديثات» في الأبلكيشن.
   بتقارن نسخة التطبيق المثبتة (app-version.json اللي بتتكتب وقت البناء)
   بآخر نسخة على الموقع (version.json على نفس الاستضافة اللي فيها الـAPK).
   أوفلاين: بتقرا آخر حالة معروفة من localStorage، ولو مفيش نت مابتعملش أي خطأ.
   ===================================================================== */
(function () {
  'use strict';
  var LOCAL_VER = 'app-version.json';
  var REMOTE_VER = window.BM_UPDATE_VER || 'https://wird-omar-app.github.io/barmaga-minute/version.json';
  var APK_URL = 'https://wird-omar-app.github.io/barmaga-minute/barmaga.apk';
  var KEY = 'bm_update_state';
  var AR = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';
  function ar(n) { return String(n == null ? '' : n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function load() { try { return JSON.parse(localStorage.getItem(KEY) || 'null') || {}; } catch (e) { return {}; } }
  function save(o) { try { localStorage.setItem(KEY, JSON.stringify(o)); } catch (e) {} }

  var st = load();            /* { cur:{code,name}, latest:{code,name,size}, checkedAt:ts } */
  var cur = null;

  function newer(latest, cur) {
    if (!latest || !latest.code) return false;
    if (!cur || !cur.code) return false;
    return +latest.code > +cur.code;
  }

  function when(ts) {
    if (!ts) return '';
    try {
      var d = new Date(ts), now = new Date();
      var sameDay = d.toDateString() === now.toDateString();
      var t = ('0' + d.getHours()).slice(-2) + ':' + ('0' + d.getMinutes()).slice(-2);
      return sameDay ? ('النهاردة ' + t) : (ar(d.getDate()) + '/' + ar(d.getMonth() + 1) + ' ' + t);
    } catch (e) { return ''; }
  }

  /* ---------- الشريط اللي بيظهر لما فيه تحديث ---------- */
  function chip() {
    var old = document.getElementById('bmUpdChip');
    if (!newer(st.latest, cur)) { if (old && old.parentNode) old.parentNode.removeChild(old); return; }
    if (old) return;
    var el = document.createElement('a');
    el.id = 'bmUpdChip';
    el.href = APK_URL;
    el.setAttribute('rel', 'noopener');
    el.innerHTML = '<span class="bm-upd-i">↓</span><span>فيه تحديث جديد (' + esc(st.latest.name || '') + ') — دوس للتنزيل</span>';
    el.style.cssText = 'position:fixed;left:10px;right:10px;bottom:84px;z-index:9999;display:flex;gap:8px;' +
      'align-items:center;justify-content:center;padding:11px 14px;border-radius:14px;' +
      'background:#BE5527;color:#FFF9EA;font:600 13px/1.5 "Cairo",system-ui,sans-serif;' +
      'text-decoration:none;box-shadow:0 6px 18px rgba(0,0,0,.22);text-align:center';
    document.body.appendChild(el);
    /* الموقع بيحط color على كل اللينكات بـ!important، فلازم نفس القوة */
    el.style.setProperty('color', '#FFF9EA', 'important');
    el.style.setProperty('background', '#BE5527', 'important');
    Array.prototype.forEach.call(el.querySelectorAll('span'), function (sp) {
      sp.style.setProperty('color', '#FFF9EA', 'important');
    });
  }

  /* ---------- خانة «التحديثات» في الملف الشخصي ---------- */
  function box() {
    var host = document.getElementById('pfUpdate');
    if (!host) return;
    var has = newer(st.latest, cur);
    var lines = [];
    if (cur && cur.name) {
      lines.push('<div class="pf-prow"><span>النسخة المثبتة</span><b>' +
        esc(cur.name) + (cur.code ? ' (' + ar(cur.code) + ')' : '') + '</b></div>');
    }
    if (st.latest && st.latest.name) {
      lines.push('<div class="pf-prow"><span>آخر نسخة على الموقع</span><b>' + esc(st.latest.name) +
        (st.latest.code ? ' (' + ar(st.latest.code) + ')' : '') + '</b></div>');
    }
    if (has) {
      lines.push('<p class="mk-dim">فيه نسخة أحدث نزلت. نزّلها وسطّبها فوق النسخة الحالية — بياناتك وتقدمك بيفضلوا زي ما هما.</p>');
      lines.push('<a class="mk-btn" href="' + APK_URL + '" rel="noopener">نزّل النسخة ' + esc(st.latest.name || 'الجديدة') + '</a>');
    } else if (!cur && st.latest && st.latest.name) {
      lines.push('<p class="mk-dim">تطبيق الأندرويد بيشتغل من غير نت — الدروس والفيديوهات والاختبارات كلها جواه.</p>');
      lines.push('<a class="mk-btn" href="' + APK_URL + '" rel="noopener">نزّل التطبيق ' + esc(st.latest.name) + '</a>');
    } else if (st.latest && st.latest.code) {
      lines.push('<p class="mk-dim">أنت على أحدث نسخة ✓</p>');
    } else {
      lines.push('<p class="mk-dim">لسه مافيش بيانات تحديث محفوظة. اتأكد من النت وجرّب تاني.</p>');
    }
    lines.push('<p class="mk-dim" id="pfUpdateWhen">' + (st.checkedAt
      ? ('آخر فحص: ' + when(st.checkedAt) + (st.offline ? ' — كان مفيش نت' : ''))
      : 'لسه مافيش فحص.') + '</p>');
    lines.push('<button class="mk-btn" type="button" id="pfUpdateBtn">اتأكد من التحديثات دلوقتي</button>');
    host.innerHTML = lines.join('');
    var b = document.getElementById('pfUpdateBtn');
    if (b) b.addEventListener('click', function () {
      b.disabled = true; b.textContent = 'بنتأكد…';
      check(true).then(function () { box(); });
    });
  }

  function paint() { chip(); box(); }

  /* ---------- القراءة ---------- */
  function getJSON(url, ms) {
    return new Promise(function (res) {
      var done = false;
      var t = setTimeout(function () { if (!done) { done = true; res(null); } }, ms || 6000);
      try {
        fetch(url, { cache: 'no-store' }).then(function (r) {
          if (!r.ok) throw new Error('http');
          return r.json();
        }).then(function (j) {
          if (!done) { done = true; clearTimeout(t); res(j); }
        }).catch(function () { if (!done) { done = true; clearTimeout(t); res(null); } });
      } catch (e) { if (!done) { done = true; clearTimeout(t); res(null); } }
    });
  }

  function check(manual) {
    return getJSON(LOCAL_VER, 4000).then(function (v) {
      if (v && v.versionCode) cur = { code: v.versionCode, name: v.versionName };
      st.cur = cur || st.cur;
      return getJSON(REMOTE_VER, 7000);
    }).then(function (r) {
      if (r && r.versionCode) {
        st.latest = { code: r.versionCode, name: r.versionName, size: r.size || 0 };
        st.checkedAt = Date.now();
        st.offline = false;
      } else {
        /* مفيش نت أو الملف مش موجود: آخر حالة معروفة بتفضل زي ما هي */
        st.offline = true;
      }
      save(st);
      paint();
      return st;
    }).catch(function () { paint(); return st; });
  }

  function boot() {
    cur = st.cur || null;
    paint();                  /* أول رسم من الكاش: بيبان فورًا حتى أوفلاين */
    check(false);
    document.addEventListener('visibilitychange', function () { if (!document.hidden) check(false); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.BM_UPDATE = { check: check, state: function () { return st; }, url: APK_URL };
})();
