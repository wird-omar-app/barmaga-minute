/* إعدادات الخصوصية: الظهور في قائمة الأوائل (opt-in) + حذف البيانات */
(function () {
  'use strict';
  var C = window.BM_CONFIG || {};
  var A = window.BM_auth || {};
  function $(s) { return document.querySelector(s); }
  function say(box, kind, msg) {
    if (!box) return;
    box.className = 'feedback show ' + kind;
    box.textContent = msg;
    box.hidden = false;
  }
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
  function boot() {
    var panel = $('#privPanel');
    if (!panel || !A.authUser) return;
    var chk = $('#lbOptIn');
    var nick = $('#lbNick');
    var nickHint = $('#lbNickHint');
    var nickErr = $('#lbNickErr');
    var note = $('#privNote');
    function hintState() { if (nickHint) nickHint.hidden = !(chk && chk.checked); }
    function nickSay(msg) {
      if (!nickErr) return;
      nickErr.textContent = msg || '';
      nickErr.hidden = !msg;
      if (nick) nick.classList.toggle('bad', !!msg);
    }
    var delBtn = $('#delData');
    var delBox = $('#privFeedback');
    A.authUser().then(function (u) {
      if (!u) { panel.hidden = true; return; }
      panel.hidden = false;
      api('bm_profiles?select=show_in_leaderboard,nickname&limit=1').then(function (rows) {
        var row = (rows && rows[0]) || {};
        if (chk) chk.checked = !!row.show_in_leaderboard;
        if (nick) nick.value = row.nickname || '';
        hintState();
      }).catch(function () {
        if (note) { note.textContent = 'مش قادرين نقرا إعداد الظهور دلوقتي.'; note.hidden = false; }
      });
      if (nick) nick.addEventListener('blur', function () {
        var v = String(nick.value || '').trim().replace(/\s+/g, ' ');
        nick.value = v;
        nickSay('');
        if (v && (v.length < 2 || v.length > 20)) { nickSay('الاسم لازم يكون من ٢ لـ ٢٠ حرف.'); return; }
        api('bm_profiles?id=eq.' + encodeURIComponent(u.id), {
          method: 'PATCH',
          headers: { 'Prefer': 'return=minimal' },
          body: JSON.stringify({ nickname: v || null })
        }).then(function () {
          say(delBox, 'ok', v ? 'الاسم المستعار اتحفظ.' : 'الاسم المستعار اتشال.');
        }).catch(function (e) {
          nickSay('مش اتحفظ: ' + e.message);
        });
      });
      if (chk) chk.addEventListener('change', function () {
        chk.disabled = true;
        hintState();
        api('bm_profiles?id=eq.' + encodeURIComponent(u.id), {
          method: 'PATCH',
          headers: { 'Prefer': 'return=minimal' },
          body: JSON.stringify({ show_in_leaderboard: !!chk.checked })
        }).then(function () {
          say(delBox, 'ok', chk.checked ? 'اسمك الأول هيظهر في قائمة الأوائل.' : 'اسمك مش هيظهر في قائمة الأوائل.');
        }).catch(function (e) {
          chk.checked = !chk.checked;
          say(delBox, 'bad', 'مش اتحفظ: ' + e.message);
        }).then(function () { chk.disabled = false; });
      });
      if (delBtn) delBtn.addEventListener('click', function () {
        if (delBtn.getAttribute('data-armed') !== '1') {
          delBtn.setAttribute('data-armed', '1');
          delBtn.textContent = 'متأكد؟ اضغط تاني للحذف';
          say(delBox, 'bad', 'ده هيمسح تقدمك ونقاطك وواجباتك نهائي، ومش هيترجع.');
          return;
        }
        delBtn.disabled = true;
        /* امسح ملفات الواجبات من التخزين الأول (مجلد المستخدم بس) */
        api('bm_submissions?select=files').then(function (rows) {
          var paths = [];
          (rows || []).forEach(function (row) {
            (row.files || []).forEach(function (f) { if (f && f.path) paths.push(f.path); });
          });
          return paths.reduce(function (chain, p) {
            return chain.then(function () {
              return fetch(C.supabaseUrl + '/storage/v1/object/bm-submissions/' + p.split('/').map(encodeURIComponent).join('/'), {
                method: 'DELETE',
                headers: { apikey: C.supabaseKey, Authorization: 'Bearer ' + tok() }
              }).catch(function () { /* الملف ممكن يكون متمسوح أصلاً */ });
            });
          }, Promise.resolve());
        }).catch(function () {}).then(function () {
          return api('rpc/bm_delete_my_data', { method: 'POST', body: JSON.stringify({}) });
        }).then(function (r) {
          say(delBox, 'ok', 'بياناتك اتمسحت. جاري تسجيل الخروج…');
          setTimeout(function () { if (A.signOut) A.signOut(); else location.href = 'index.html'; }, 1800);
        }).catch(function (e) {
          delBtn.disabled = false;
          say(delBox, 'bad', 'مش اتمسح: ' + e.message + ' — ابعتلنا على الإيميل ونمسحه بإيدينا.');
        });
      });
    }).catch(function () { panel.hidden = true; });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
