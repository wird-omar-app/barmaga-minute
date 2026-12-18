/* صفحة المشروع النهائي — بناء الخبرات.
   البريف والخطوات ثابتين في الصفحة، والجزء ده بيتعامل مع التسليم والحالة:
   لينك + شرح (+ فيديو اختياري)، ومراجعة المدرب، وحد أقصى ٣ محاولات.
   الحماية الحقيقية في الداتابيز: التسليم والمراجعة بدوال وقواعد هناك. */
(function () {
  'use strict';
  var C = window.BM_CONFIG || {};
  var A = window.BM_auth;
  var MAX = 3;

  function $(id) { return document.getElementById(id); }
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
  function msg(kind, html) {
    var b = $('pjMsg');
    if (!b) return;
    b.className = 'pj-msg ' + kind;
    b.innerHTML = html;
    b.hidden = false;
  }
  function gate(html) {
    var g = $('pjGate');
    if (!g) return;
    g.innerHTML = html;
    g.hidden = false;
    var box = $('pjBox');
    if (box) box.hidden = true;
  }

  /* لينك المشروع جاي من الطالب: http/https بس، وأي سكيم تاني بيتشال. */
  function safeUrl(u) {
    var s = String(u == null ? '' : u).trim();
    return /^https?:\/\//i.test(s) ? s : '';
  }
  function fmtDate(t) {
    try {
      var d = new Date(t);
      return ar(d.getFullYear()) + '/' + ar(d.getMonth() + 1) + '/' + ar(d.getDate());
    } catch (e) { return ''; }
  }

  function renderList(rows) {
    var box = $('pjList');
    if (!box) return;
    if (!rows || !rows.length) { box.innerHTML = '<p class="pj-dim">لسه مفيش تسليم من حسابك.</p>'; return; }
    box.innerHTML = rows.map(function (r) {
      var st = r.verdict === 'passed' ? ('تم القبول ✓' + (r.score != null ? ' — ' + ar(r.score) + '/١٠٠' : ''))
             : r.verdict === 'sent_back' ? 'رجع لك'
             : 'مستلم، مستني المراجعة';
      return '<div class="pj-item"><b>محاولة ' + ar(r.attempt) + ' — ' + st + '</b>' +
        '<small>' + fmtDate(r.created_at) + '</small>' +
        (safeUrl(r.link) ? '<div><a href="' + esc(safeUrl(r.link)) + '" target="_blank" rel="noopener noreferrer" dir="ltr">' + esc(r.link) + '</a></div>' : '') +
        (r.feedback ? '<div class="pj-dim">تعليق المدرب: ' + esc(r.feedback) + '</div>' : '') +
        '</div>';
    }).join('');
  }

  function showForm(on, count) {
    var f = $('pjForm');
    if (f) f.hidden = !on;
    var c = $('pjCount');
    if (c) c.textContent = on && count != null ? ('محاولة ' + ar(count + 1) + ' من ' + ar(MAX)) : '';
  }

  function certButton() {
    return '<div class="pj-row"><button class="pj-btn" id="pjCert" type="button">هات شهادتي</button></div><div id="pjCertOut" class="pj-dim"></div>';
  }
  function wireCert() {
    var b = $('pjCert');
    if (!b) return;
    b.addEventListener('click', function () {
      b.disabled = true;
      var u = null;
      try { u = A && A.authUser ? null : null; } catch (e) {}
      api('/rest/v1/rpc/bm_cert_issue', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_course: 'exp', p_name: (window.BM_STATS && window.BM_STATS.user && (window.BM_STATS.user.user_metadata || {}).full_name) || 'متعلم' })
      }).then(function (num) {
        var out = $('pjCertOut');
        if (out) out.innerHTML = 'رقم الشهادة: <b dir="ltr">' + esc(num) + '</b> — ' +
          '<a href="verify.html?number=' + encodeURIComponent(num) + '">اتأكد منها</a>';
      }).catch(function (e) {
        var out = $('pjCertOut');
        var bd = String((e && e.body) || '');
        if (out) out.textContent = bd.indexOf('PROJECT_REQUIRED') > -1 ? 'الشهادة محتاجة قبول المشروع الأول.'
          : bd.indexOf('EXAM_REQUIRED') > -1 ? 'الشهادة محتاجة نجاح الامتحان الإنجليزي الأول.' : 'مش قادرين نطلع الشهادة دلوقتي، جرّب تاني.';
        b.disabled = false;
      });
    });
  }

  function showGrade() {
    api('/rest/v1/rpc/bm_exp_grade', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (g) {
        var box = $('pjGrade');
        if (!box || !g || g.ok === false) return;
        box.innerHTML = 'المشروع: ' + (g.project_score != null ? ar(g.project_score) + '/١٠٠' : '—') +
          ' · الامتحان: ' + (g.exam_percent != null ? ar(Math.round(g.exam_percent)) + '٪' : 'لسه') +
          (g.grade != null ? ' · الدرجة النهائية: <b>' + ar(g.grade) + '/١٠٠</b>' : '');
        if (g.passed) {
          box.innerHTML += '<div style="margin-top:8px"><b>الكورس خلص ✓</b></div>' + certButton();
          wireCert();
        }
      }).catch(function () { });
  }

  function state(rows) {
    var last = rows && rows[0];
    var used = rows ? rows.length : 0;
    if (!last) { showForm(true, 0); return; }
    if (last.verdict === 'passed') {
      showForm(false);
      msg('ok', '<b>تم القبول ✓</b>' + (last.score != null ? ' درجة مشروعك ' + ar(last.score) + ' من ١٠٠.' : '') +
        '<br>فاضل الامتحان الإنجليزي (٢٠٪ من الدرجة). الشهادة بتطلع لما تنجح فيه، والدرجة النهائية = ٠٫٨ × المشروع + ٠٫٢ × الامتحان.' +
        '<div class="pj-row"><a class="pj-btn" href="exp-exam.html">روح للامتحان</a></div>' +
        '<div id="pjGrade" class="pj-dim"></div>');
      showGrade();
      return;
    }
    if (last.verdict === 'sent_back') {
      msg('bad', '<b>رجع لك</b><br>' + (last.feedback ? esc(last.feedback) : 'شوف تعليق المدرب.') +
        (used >= MAX ? '<br>خلصت ال' + ar(MAX) + ' محاولات. كلّم المدرب من <a href="chat.html">شات المدربين</a>.' : ''));
      showForm(used < MAX, used);
      return;
    }
    showForm(false);
    msg('', '<b>وصلنا مشروعك، مستني مراجعة المدرب.</b><br>هنرد هنا بالقبول أو بتعليق تقيل في إيه.');
  }

  function load() {
    if (!tok()) {
      gate('سجّل دخولك الأول عشان تسلّم مشروعك وتشوف حالة التسليم.' +
        '<div class="pj-row"><button class="pj-btn" id="pjIn" type="button">دخول بجوجل</button></div>');
      var b = $('pjIn');
      if (b) b.addEventListener('click', function () { if (A) A.signIn(); });
      var f = $('pjForm'); if (f) f.hidden = true;
      return;
    }
    api('/rest/v1/rpc/bm_exp_state', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (s) {
        if (s && s.signed_in && !s.unlocked) {
          gate('<b>المسار ده بيفتح لما تخلص دروس الكورسات كلها وتعدّي امتحاناتها.</b><br>باقي عليك ' +
            ar(s.lessons_left || 0) + ' درس و' + ar(s.exams_left || 0) + ' امتحان. ' +
            'خلّص الدروس والامتحانات، وساعتها المسار ده يفتح لوحده. ' +
            '<a href="courses.html">روح للكورسات</a>');
          return;
        }
        return api('/rest/v1/bm_submissions?course=eq.exp&select=id,created_at,note,link,recording_url,verdict,status,feedback,attempt,score&order=created_at.desc')
          .then(function (rows) { renderList(rows); state(rows); });
      })
      .catch(function () { showForm(true, 0); });
  }

  function submit(e) {
    if (e) e.preventDefault();
    var link = ($('pjLink').value || '').trim();
    var note = ($('pjNote').value || '').trim();
    var vid = ($('pjVid').value || '').trim();
    if (!/^https?:\/\/\S+\.\S+/.test(link)) { msg('bad', 'اكتب لينك المشروع كامل، يبدأ بـ https://'); return; }
    if (note.length < 40) { msg('bad', 'الشرح قصير. اكتب ٥ لـ١٠ سطور: إيه اللي اكتشفته، أصعب حاجة، وأي مساعدة استعنت بيها.'); return; }
    var go = $('pjGo');
    go.disabled = true;
    A.authUser().then(function (u) {
      if (!u) { msg('bad', 'الجلسة خلصت. اضغط دخول بجوجل تاني.'); go.disabled = false; return; }
      return api('/rest/v1/bm_submissions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Prefer: 'return=minimal' },
        body: JSON.stringify([{
          user_id: u.id, course: 'exp', level: 299,
          note: note, link: link, recording_url: vid || null, files: []
        }])
      }).then(function () {
        msg('ok', 'وصلنا مشروعك ✓ مستني مراجعة المدرب، وهنرد هنا.');
        $('pjForm').reset();
        load();
      }).catch(function (err) {
        var b = String((err && err.body) || '');
        if (b.indexOf('PENDING_REVIEW') > -1) msg('bad', 'عندك تسليم مستني المراجعة. استنى رد المدرب قبل ما تسلّم تاني.');
        else if (b.indexOf('ATTEMPTS_EXHAUSTED') > -1) msg('bad', 'خلصت ال٣ محاولات. كلّم المدرب من <a href="chat.html">شات المدربين</a>.');
        else if (b.indexOf('ALREADY_PASSED') > -1) msg('ok', 'مشروعك مقبول بالفعل ✓');
        else msg('bad', 'التسليم ماحصلش. جرّب تاني، ولو كررت المشكلة كلّم المدرب.');
      });
    }).then(function () { go.disabled = false; }, function () { go.disabled = false; });
  }

  function boot() {
    if (!A) return;
    var f = $('pjForm');
    if (f) f.addEventListener('submit', submit);
    load();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
