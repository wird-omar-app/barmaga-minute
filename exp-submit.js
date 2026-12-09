/* تسليم المشروع النهائي: ملف بايثون + ملفات CSV. أي فشل بيظهر بالعربي وبيمنع التسليم. */
(function () {
  'use strict';
  var C = window.BM_CONFIG || {};
  var LEVEL = 299;
  var MAX_MB = 5;

  function $(s) { return document.querySelector(s); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
  function say(kind, html) {
    var box = $('#subStatus');
    if (!box) return;
    box.className = 'feedback show ' + kind;
    box.innerHTML = html;
    box.hidden = false;
  }
  function tok() {
    var s = window.BM_auth && window.BM_auth.getSession ? window.BM_auth.getSession() : null;
    return s && s.access_token ? s.access_token : null;
  }
  function api(path, opts) {
    var t = tok();
    var o = opts || {};
    o.headers = Object.assign({ apikey: C.supabaseKey, Authorization: 'Bearer ' + t }, o.headers || {});
    return fetch(C.supabaseUrl + path, o).then(function (r) {
      return r.text().then(function (txt) {
        if (!r.ok) throw new Error('HTTP ' + r.status + ' — ' + (txt || 'بدون تفاصيل'));
        return txt ? JSON.parse(txt) : null;
      });
    });
  }

  function uploadOne(uid, file, stamp) {
    var name = file.name.replace(/[^\w.\-\u0600-\u06FF]+/g, '_');
    var path = uid + '/' + stamp + '/' + name;
    var t = tok();
    return fetch(C.supabaseUrl + '/storage/v1/object/bm-submissions/' + encodeURI(path), {
      method: 'POST',
      headers: {
        apikey: C.supabaseKey,
        Authorization: 'Bearer ' + t,
        'Content-Type': file.type || 'application/octet-stream',
        'x-upsert': 'false'
      },
      body: file
    }).then(function (r) {
      return r.text().then(function (txt) {
        if (!r.ok) throw new Error('ملف «' + file.name + '» ما اترفعش (HTTP ' + r.status + '). ' + (txt || ''));
        return { name: file.name, path: path, size: file.size, kind: /\.py$/i.test(file.name) ? 'py' : 'csv' };
      });
    });
  }

  function submit(e) {
    if (e) e.preventDefault();
    var py = $('#subPy').files[0];
    var csvs = Array.prototype.slice.call($('#subCsv').files || []);
    var note = ($('#subNote').value || '').trim();
    if (!tok()) { say('bad', 'لازم تسجل دخول بجوجل الأول عشان التسليم يتسجل باسمك.'); return; }
    if (!py) { say('bad', 'ملف البايثون (.py) مطلوب — ده أهم حاجة في التسليم.'); return; }
    if (!/\.py$/i.test(py.name)) { say('bad', 'الملف الأول لازم يكون .py (الكود اللي كتبته).'); return; }
    if (!csvs.length) { say('bad', 'لازم ملف CSV واحد على الأقل — التقييم بيبص على البيانات والنتيجة كمان.'); return; }
    for (var i = 0; i < csvs.length; i++) if (!/\.csv$/i.test(csvs[i].name)) { say('bad', 'الملف «' + esc(csvs[i].name) + '» مش CSV.'); return; }
    var all = [py].concat(csvs);
    if (csvs.length > 5) { say('bad', 'أقصى عدد ملفات CSV هو ٥.'); return; }
    for (var j = 0; j < all.length; j++) if (all[j].size > MAX_MB * 1024 * 1024) { say('bad', 'الملف «' + esc(all[j].name) + '» أكبر من ' + ar(MAX_MB) + ' ميجا.'); return; }

    var btn = $('#subGo');
    btn.disabled = true;
    say('ok', 'بنرفع الملفات… (' + ar(all.length) + ' ملف)');
    window.BM_auth.authUser().then(function (u) {
      if (!u) throw new Error('الجلسة خلصت. سجّل دخول تاني.');
      var uid = u.id;
      var stamp = String(Date.now());
      var done = [];
      var chain = Promise.resolve();
      all.forEach(function (f) {
        chain = chain.then(function () { return uploadOne(uid, f, stamp).then(function (r) { done.push(r); }); });
      });
      return chain.then(function () {
        if (done.length !== all.length) throw new Error('مش كل الملفات اترفعت — التسليم ما اتسجلش.');
        return api('/rest/v1/bm_submissions', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
          body: JSON.stringify([{ user_id: uid, course: 'exp', level: LEVEL, note: note || null, files: done }])
        });
      });
    }).then(function (rows) {
      if (!rows || !rows.length || !rows[0].id) throw new Error('السيرفر مردّش بتأكيد التسليم — اعتبره ما اتسلمش وجرّب تاني.');
      say('ok', 'اتسلم ✓ رقم التسليم <b dir="ltr">' + esc(rows[0].id.slice(0, 8)) + '</b>. التصحيح بيوصلك هنا على نفس الصفحة، وهتشوف الدرجة والتقييم أول ما يتراجع.');
      $('#subForm').reset();
      loadMine();
    }).catch(function (err) {
      var m = (err && err.message) ? String(err.message) : '';
      var reason = /failed to fetch|networkerror|load failed|network|timeout/i.test(m)
        ? 'مشكلة في الاتصال — النت فصل أو السيرفر مردّش.'
        : 'حصل خطأ وإحنا بنرفع الملفات.';
      say('bad', 'التسليم ما تمّش. <b>' + reason + '</b><br>ملفاتك لسه معاك — صلّح المشكلة وجرّب تاني.');
    }).then(function () { btn.disabled = false; });
  }

  function loadMine() {
    var box = $('#subList');
    if (!box) return;
    if (!tok()) { box.innerHTML = ''; return; }
    api('/rest/v1/bm_submissions?course=eq.exp&select=id,created_at,status,score,feedback,files&order=created_at.desc').then(function (rows) {
      if (!rows || !rows.length) { box.innerHTML = '<p class="dl-note">لسه مفيش تسليم من حسابك.</p>'; return; }
      var out = ['<ul class="lessons-list">'];
      rows.forEach(function (r) {
        var d = new Date(r.created_at);
        var st = r.status === 'reviewed' ? ('متراجع — الدرجة ' + ar(r.score == null ? 0 : r.score) + ' من ١٠٠') : 'مستلم، مستني التصحيح';
        out.push('<li><b>' + st + '</b><small dir="ltr">' + d.toLocaleDateString('ar-EG') + '</small>' +
          (r.feedback ? '<div class="dl-note">التقييم: ' + esc(r.feedback) + '</div>' : '') + '</li>');
      });
      out.push('</ul>');
      box.innerHTML = out.join('');
    }).catch(function () { box.innerHTML = '<p class="dl-note">مش قادرين نجيب تسليماتك دلوقتي.</p>'; });
  }

  function fileLabel(id, empty) {
    var el = document.getElementById(id);
    var nm = document.getElementById(id + 'Name');
    if (!el || !nm) return;
    el.addEventListener('change', function () {
      var fs = Array.prototype.slice.call(el.files || []);
      nm.textContent = fs.length ? fs.map(function (f) { return f.name; }).join(' · ') : empty;
    });
  }

  /* الزائر اللي مش داخل بيشوف رسالة الدخول على طول، مش فورم بيقع عند التسليم */
  function gateNotice() {
    if (tok()) return;
    var btn = $('#subGo');
    if (btn) { btn.disabled = true; btn.setAttribute('aria-disabled', 'true'); }
    say('bad', 'لازم تسجل دخول بجوجل الأول عشان التسليم يتسجل باسمك، وترجع تشوف الدرجة والتقييم هنا. ' +
      '<button type="button" class="btn g" id="subSignIn">دخول بجوجل</button>');
    var b = document.getElementById('subSignIn');
    if (b) b.addEventListener('click', function () {
      if (window.BM_auth && window.BM_auth.signIn) window.BM_auth.signIn();
    });
  }

  function boot() {
    var f = $('#subForm');
    if (f) f.addEventListener('submit', submit);
    fileLabel('subPy', 'مفيش ملف مختار');
    fileLabel('subCsv', 'مفيش ملفات مختارة');
    gateNotice();
    loadMine();
  }
  if (document.readyState === 'complete') boot();
  else window.addEventListener('load', boot);
})();
