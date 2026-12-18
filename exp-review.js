/* مراجعة مشاريع بناء الخبرات — للمدرب الكبير بس.
   الحماية الحقيقية في الداتابيز: الدالة bm_project_review بترفض أي حد مش مدرب كبير،
   وسياسة القراءة بتسمح للمدربين بس. الفحص هنا بيمنع الشاشة إنها تبان لحد تاني. */
(function () {
  'use strict';
  var C = window.BM_CONFIG || {};
  var A = window.BM_auth;

  function $(s, r) { return (r || document).querySelector(s); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var AR = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function tok() {
    var s = A && A.getSession ? A.getSession() : null;
    return s && s.access_token ? s.access_token : null;
  }
  function api(path, opts) {
    var o = opts || {};
    o.headers = Object.assign({ apikey: C.supabaseKey, Authorization: 'Bearer ' + (tok() || C.supabaseKey) }, o.headers || {});
    return fetch(C.supabaseUrl + path, o).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) { var e = new Error(t || ('HTTP ' + r.status)); e.body = t; throw e; }
        return t ? JSON.parse(t) : null;
      });
    });
  }
  /* لينك المشروع جاي من الطالب، فبنقبل http/https بس. أي سكيم تاني (javascript: وغيره)
     بيتشال قبل ما يتحط في href. نفس القيد موجود في الداتابيز (bm_sub_link_http_chk). */
  function safeUrl(u) {
    var s = String(u == null ? '' : u).trim();
    return /^https?:\/\//i.test(s) ? s : '';
  }
  function fmt(t) {
    try { var d = new Date(t); return ar(d.getFullYear()) + '/' + ar(d.getMonth() + 1) + '/' + ar(d.getDate()); }
    catch (e) { return ''; }
  }

  function card(row) {
    var el = document.createElement('article');
    el.className = 'pj-item';
    el.style.cssText = 'border:1.5px solid #e8dcc4;border-radius:12px;padding:14px 16px;margin:12px 0;background:#FFFDF7';
    var state = row.verdict === 'passed' ? ('مقبول ✓' + (row.score != null ? ' — ' + ar(row.score) + '/١٠٠' : ''))
              : row.verdict === 'sent_back' ? 'رجع للطالب'
              : 'مستني المراجعة';
    el.innerHTML =
      '<b style="display:block;margin-bottom:6px">محاولة ' + ar(row.attempt) + ' — ' + state + '</b>' +
      '<small style="opacity:.7">' + fmt(row.created_at) + ' · الطالب <span dir="ltr">' + esc(String(row.user_id).slice(0, 8)) + '</span></small>' +
      (safeUrl(row.link) ? '<div style="margin-top:8px">لينك المشروع: <a href="' + esc(safeUrl(row.link)) + '" target="_blank" rel="noopener noreferrer" dir="ltr">' + esc(row.link) + '</a></div>' : '<div style="margin-top:8px;opacity:.7">مفيش لينك</div>') +
      (safeUrl(row.recording_url) ? '<div>فيديو: <a href="' + esc(safeUrl(row.recording_url)) + '" target="_blank" rel="noopener noreferrer" dir="ltr">' + esc(row.recording_url) + '</a></div>' : '') +
      (row.note ? '<div style="margin-top:8px;line-height:1.9;white-space:pre-wrap">' + esc(row.note) + '</div>' : '') +
      (row.feedback ? '<div style="margin-top:8px;opacity:.85">تعليقك السابق: ' + esc(row.feedback) + '</div>' : '') +
      (row.verdict === 'passed' ? '' :
        '<div style="margin-top:12px"><input class="rv-score" type="number" min="0" max="100" inputmode="numeric" placeholder="درجة المشروع من ١٠٠ (القبول محتاج ٧٥ على الأقل)" style="width:100%;max-width:340px;padding:10px 12px;border:1.5px solid #d9cbb2;border-radius:10px;font:inherit;margin-bottom:8px">' +
        '<textarea class="rv-note" dir="rtl" rows="3" placeholder="لو هترجّعه: اكتب الناقص بالظبط (إلزامي). ولو بتقبل، ممكن تكتب ملاحظة." style="width:100%;padding:10px 12px;border:1.5px solid #d9cbb2;border-radius:10px;font:inherit;line-height:1.8"></textarea>' +
        '<div style="display:flex;gap:10px;margin-top:10px;flex-wrap:wrap">' +
        '<button class="rv-pass" type="button" style="background:#2f8f63;color:#fff;border:0;border-radius:10px;padding:10px 20px;font:inherit;font-weight:700;cursor:pointer">قبول</button>' +
        '<button class="rv-back" type="button" style="background:#BE5527;color:#fff;border:0;border-radius:10px;padding:10px 20px;font:inherit;font-weight:700;cursor:pointer">رجّع بتعليق</button>' +
        '</div><div class="rv-msg" style="margin-top:8px"></div></div>');
    if (row.verdict !== 'passed') {
      var box = el.querySelector('.rv-msg');
      function review(verdict) {
        var note = (el.querySelector('.rv-note').value || '').trim();
        var raw = (el.querySelector('.rv-score').value || '').trim();
        var score = raw === '' ? null : parseInt(raw, 10);
        if (verdict === 'sent_back' && !note) { box.textContent = 'الرجوع لازم يكون بتعليق مكتوب.'; return; }
        if (verdict === 'passed' && (score === null || isNaN(score) || score < 75 || score > 100)) {
          box.textContent = 'القبول محتاج درجة من ٧٥ لـ١٠٠. أقل من ٧٥ يبقى «رجّع بتعليق».';
          return;
        }
        el.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
        api('/rest/v1/rpc/bm_project_review', {
          method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ p_id: row.id, p_verdict: verdict, p_note: note || null, p_score: verdict === 'passed' ? score : null })
        }).then(function (r) {
          if (r && r.ok) { box.textContent = verdict === 'passed' ? ('اتقبل ✓ — درجة ' + ar(score) + '/١٠٠') : 'رجع للطالب ✓'; setTimeout(load, 700); }
          else box.textContent = 'مش حصل: ' + ((r && r.error) || 'خطأ');
        }).catch(function (e) {
          var b = String((e && e.body) || '');
          box.textContent = b.indexOf('not_reviewer') > -1 ? 'الحساب ده مش مدرب كبير.' : 'مش قادرين نسجل المراجعة دلوقتي.';
          el.querySelectorAll('button').forEach(function (x) { x.disabled = false; });
        });
      }
      el.querySelector('.rv-pass').addEventListener('click', function () { review('passed'); });
      el.querySelector('.rv-back').addEventListener('click', function () { review('sent_back'); });
    }
    return el;
  }

  function load() {
    var box = $('#reviewList');
    if (!box) return;
    if (!tok()) { box.innerHTML = '<p class="dl-note">سجّل دخولك بحساب المدرب.</p>'; return; }
    api('/rest/v1/bm_submissions?course=eq.exp&select=id,user_id,created_at,note,link,recording_url,verdict,status,feedback,attempt,score&order=created_at.desc&limit=100')
      .then(function (rows) {
        box.innerHTML = '';
        if (!rows || !rows.length) { box.innerHTML = '<p class="dl-note">مفيش تسليمات لسه.</p>'; return; }
        rows.forEach(function (r) { box.appendChild(card(r)); });
      })
      .catch(function () { box.innerHTML = '<p class="dl-note">مش قادرين نجيب التسليمات. لو حسابك مش مدرب كبير، الصفحة دي مش لك.</p>'; });
  }

  function boot() {
    if (!A) return;
    load();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
