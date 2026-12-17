/* تعديل الاسم من الإعدادات: الاسم اللي بيظهر على الشهادات الجديدة */
(function () {
  'use strict';
  var C = window.BM_CONFIG || {};
  var A = window.BM_auth || {};
  function $(s) { return document.querySelector(s); }
  function tok() {
    var s = A.getSession ? A.getSession() : null;
    return s && s.access_token ? s.access_token : null;
  }
  function api(path, opt) {
    var o = opt || {};
    var t = tok();
    o.headers = Object.assign({
      apikey: C.supabaseKey,
      Authorization: 'Bearer ' + (t || C.supabaseKey),
      'Content-Type': 'application/json'
    }, o.headers || {});
    return fetch(C.supabaseUrl + '/rest/v1/' + path, o).then(function (r) {
      return r.text().then(function (txt) {
        if (!r.ok) throw new Error('HTTP ' + r.status + ' — ' + (txt || ''));
        return txt ? JSON.parse(txt) : null;
      });
    });
  }
  function feedback(box, kind, msg) {
    if (!box) return;
    box.className = 'feedback show ' + kind;
    box.textContent = msg;
    box.hidden = false;
  }
  function boot() {
    var wrap = $('#nameEdit');
    if (!wrap || !A.authUser) return;
    var N1 = $('#nmN1'), N2 = $('#nmN2'), N3 = $('#nmN3'), N4 = $('#nmN4');
    var first = N1, rest = N2;
    var save = $('#nmSave');
    var box = $('#nmFeedback');
    var uid = null;
    A.authUser().then(function (u) {
      if (!u) { wrap.hidden = true; return; }
      uid = u.id;
      wrap.hidden = false;
      api('bm_profiles?select=first_name,last_name,display_name&limit=1').then(function (rows) {
        var p = (rows && rows[0]) || {};
        var parts = String(p.display_name || '').trim().split(/\s+/).filter(Boolean);
        var ls = String(p.last_name || '').trim().split(/\s+/).filter(Boolean);
        if (N1) N1.value = p.first_name || parts[0] || '';
        if (N2) N2.value = ls[0] || parts[1] || '';
        if (N3) N3.value = ls[1] || parts[2] || '';
        if (N4) N4.value = ls[2] || parts[3] || '';
      }).catch(function () {
        feedback(box, 'bad', 'مش قادرين نقرا اسمك دلوقتي، حدّث الصفحة.');
      });
    });
    if (!save) return;
    save.addEventListener('click', function () {
      var q1 = (N1 && N1.value || '').trim();
      var q2 = (N2 && N2.value || '').trim();
      var q3 = (N3 && N3.value || '').trim();
      var q4 = (N4 && N4.value || '').trim();
      var fn = q1;
      var ln = [q2, q3, q4].filter(Boolean).join(' ');
      var full = (fn + ' ' + ln).trim();
      var err = A.checkName ? A.checkName(full) : (full.length < 2 ? 'اكتب الاسم.' : '');
      if (!err && [q1, q2, q3, q4].some(function (v) { return v.length < 2; })) err = 'اكتب الاسم الرباعي كامل: الاسم الأول واسم الأب واسم الجد واللقب.';
      if (err) { feedback(box, 'bad', err); return; }
      if (!uid) { feedback(box, 'bad', 'سجّل دخولك الأول.'); return; }
      save.disabled = true;
      var label = save.textContent;
      save.textContent = 'بنحفظ...';
      api('bm_profiles?id=eq.' + encodeURIComponent(uid), {
        method: 'PATCH',
        headers: { 'Prefer': 'return=minimal' },
        body: JSON.stringify({ first_name: fn.slice(0, 40), last_name: ln.slice(0, 60) || null, display_name: full.slice(0, 100) })
      }).then(function () {
        save.disabled = false;
        save.textContent = label;
        feedback(box, 'ok', 'تم. الاسم الجديد: ' + full + ' — هيظهر على الشهادات اللي هتطلع بعد كده.');
        if (A.setCachedName) A.setCachedName(full);
        var sName = $('#sName');
        if (sName) sName.textContent = full;
      }).catch(function () {
        save.disabled = false;
        save.textContent = label;
        feedback(box, 'bad', 'مش عارفين نحفظ دلوقتي، جرّب تاني.');
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
