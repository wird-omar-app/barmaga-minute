/* مراجعة تسليمات المشروع النهائي — لعمر بس. الحماية الحقيقية في RLS على الجدول والـbucket،
   والفحص هنا بيمنع الشاشة إنها تبان لحد تاني. */
(function () {
  'use strict';
  var C = window.BM_CONFIG || {};
  var ADMIN = 'omarhani572011@gmail.com';

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
    });
  }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
  function tok() {
    var s = window.BM_auth && window.BM_auth.getSession ? window.BM_auth.getSession() : null;
    return s && s.access_token ? s.access_token : null;
  }
  function api(path, opts) {
    var o = opts || {};
    o.headers = Object.assign({ apikey: C.supabaseKey, Authorization: 'Bearer ' + tok() }, o.headers || {});
    return fetch(C.supabaseUrl + path, o).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) throw new Error('HTTP ' + r.status + ' — ' + (t || ''));
        return t ? JSON.parse(t) : null;
      });
    });
  }
  function sign(path) {
    return api('/storage/v1/object/sign/bm-submissions/' + encodeURI(path), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ expiresIn: 3600 })
    }).then(function (r) {
      return C.supabaseUrl + '/storage/v1' + (r && r.signedURL ? r.signedURL : '');
    });
  }
  function text(url) { return fetch(url).then(function (r) { return r.text(); }); }

  function card(row) {
    var el = document.createElement('section');
    el.className = 'editor';
    var files = row.files || [];
    var py = files.filter(function (f) { return f.kind === 'py'; })[0];
    var csvs = files.filter(function (f) { return f.kind === 'csv'; });
    el.innerHTML =
      '<div class="card-head"><span>تسليم ' + esc(String(row.id).slice(0, 8)) + '</span><span dir="ltr">' + esc(new Date(row.created_at).toLocaleString('ar-EG')) + '</span></div>' +
      '<p class="dl-note">المستخدم <b dir="ltr">' + esc(String(row.user_id).slice(0, 8)) + '</b> · الحالة: ' + (row.status === 'reviewed' ? 'متراجع' : 'جديد') + '</p>' +
      (row.note ? '<p class="dl-note">ملاحظة الطالب: ' + esc(row.note) + '</p>' : '') +
      '<div class="pybox"><div class="card-head"><span>الكود — الأثقل في التقييم</span><span dir="ltr">' + esc(py ? py.name : 'مفيش') + '</span></div><pre class="out" dir="ltr"></pre></div>' +
      '<div class="csvbox"></div>' +
      '<div class="row"><input class="in" type="number" min="0" max="100" placeholder="الدرجة من ١٠٠" value="' + (row.score == null ? '' : row.score) + '"></div>' +
      '<textarea class="code" dir="rtl" placeholder="التقييم: الكود الأول، وبعده جودة البيانات والنتيجة. اكتب اللي يتصلح إزاي.">' + esc(row.feedback || '') + '</textarea>' +
      '<div class="row"><button class="btn primary save" type="button">حفظ التقييم</button></div>' +
      '<div class="feedback"></div>';

    var pre = el.querySelector('.pybox pre');
    if (py) sign(py.path).then(text).then(function (t) { pre.textContent = t; })
      .catch(function (e) { pre.textContent = 'مش قادر أقرا الملف: ' + e.message; });
    else pre.textContent = 'مفيش ملف بايثون.';

    var csvBox = el.querySelector('.csvbox');
    csvs.forEach(function (f) {
      var d = document.createElement('div');
      d.className = 'csvone';
      d.innerHTML = '<p class="dl-note" dir="ltr">' + esc(f.name) + ' · ' + ar(Math.round((f.size || 0) / 1024)) + ' كيلو</p><pre class="out" dir="ltr">…</pre>';
      csvBox.appendChild(d);
      sign(f.path).then(text).then(function (t) {
        var lines = t.split('\n');
        d.querySelector('pre').textContent = lines.slice(0, 12).join('\n') + (lines.length > 12 ? '\n… (' + ar(lines.length) + ' سطر)' : '');
      }).catch(function (e) { d.querySelector('pre').textContent = 'مش قادر أقرا الملف: ' + e.message; });
    });

    var fb = el.querySelector('.feedback');
    el.querySelector('.save').addEventListener('click', function () {
      var score = parseInt(el.querySelector('.in').value, 10);
      var text2 = el.querySelector('textarea').value.trim();
      if (isNaN(score) || score < 0 || score > 100) { fb.className = 'feedback show bad'; fb.textContent = 'الدرجة لازم تكون رقم من ٠ لـ١٠٠.'; return; }
      if (!text2) { fb.className = 'feedback show bad'; fb.textContent = 'اكتب تقييم مكتوب — الطالب محتاج يعرف يتصلح إيه.'; return; }
      var btn = el.querySelector('.save');
      btn.disabled = true;
      api('/rest/v1/bm_submissions?id=eq.' + row.id, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Prefer: 'return=representation' },
        body: JSON.stringify({ score: score, feedback: text2, status: 'reviewed', reviewed_at: new Date().toISOString() })
      }).then(function (rows) {
        if (!rows || !rows.length) throw new Error('مفيش صف اتحدّث — يمكن الصلاحية مش مظبوطة.');
        fb.className = 'feedback show ok';
        fb.textContent = 'اتحفظ. الطالب هيشوف الدرجة والتقييم أول ما يفتح الصفحة.';
      }).catch(function (e) {
        fb.className = 'feedback show bad';
        fb.textContent = 'مش اتحفظ: ' + e.message;
      }).then(function () { btn.disabled = false; });
    });
    return el;
  }

  function boot() {
    var box = $('#reviewList');
    if (!box) return;
    window.BM_auth.authUser().then(function (u) {
      var email = (u && u.email ? u.email : '').toLowerCase();
      if (!u || email !== ADMIN) {
        box.innerHTML = '<p class="dl-note">الصفحة دي للمراجعة بس. لو إنت صاحب الموقع سجّل دخول بالحساب الصح.</p>';
        return;
      }
      api('/rest/v1/bm_submissions?course=eq.exp&select=id,user_id,level,note,files,status,score,feedback,created_at&order=created_at.desc').then(function (rows) {
        if (!rows || !rows.length) { box.innerHTML = '<p class="dl-note">مفيش تسليمات لسه.</p>'; return; }
        box.innerHTML = '';
        rows.forEach(function (r) { box.appendChild(card(r)); });
      }).catch(function (e) {
        box.innerHTML = '<p class="dl-note">مش قادر أجيب التسليمات: ' + esc(e.message) + '</p>';
      });
    });
  }
  if (document.readyState === 'complete') boot();
  else window.addEventListener('load', boot);
})();
