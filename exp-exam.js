/* التقييم النهائي لبناء الخبرات — امتحان إنجليزي ٢٠ سؤال (٢٠٪ من الدرجة)، والمشروع ٨٠٪.
   الحماية والتصحيح في الداتابيز: bm_exam_start / bm_exam_grade، والدرجة في bm_exp_grade. */
(function () {
  'use strict';
  var N = 20;            /* عدد الأسئلة في المحاولة */
  var PASS = 15;         /* النجاح من ٢٠ = ٧٥٪ زي باقي الكورسات */
  var EXAM_LESSON = 299;
  var COURSE_ID = 'exp';
  var LEVELS = 16;
  var FIRST = 1;

  var state = { items: [], picked: {}, passed: false, done: [] };

  function $(s, r) { return (r || document).querySelector(s); }
  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function tok() {
    var A = window.BM_auth;
    var s = A && A.getSession ? A.getSession() : null;
    return s && s.access_token ? s.access_token : null;
  }
  function rpc(path, body) {
    var C = window.BM_CONFIG || {};
    return fetch(C.supabaseUrl + path, {
      method: 'POST',
      headers: {
        apikey: C.supabaseKey,
        Authorization: 'Bearer ' + (tok() || C.supabaseKey),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(body || {})
    }).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) { var e = new Error(t || ('HTTP ' + r.status)); e.body = t; throw e; }
        return t ? JSON.parse(t) : null;
      });
    });
  }

  /* رسايل حدود السيرفر: كول داون بعد الرسوب، حد ٣ محاولات في ٢٤ ساعة، ومحاولة عدّت ساعتين */
  function limitMsg(err) {
    var s = String((err && err.message) || err || '');
    if (s.indexOf('COOLDOWN') !== -1) return 'آخر محاولة كانت من غير نجاح، والقاعدة إنك تستنى ساعة قبل المحاولة الجاية. جرّب تاني بعد ساعة.';
    if (s.indexOf('TOO_MANY_ATTEMPTS') !== -1) return 'وصلت للحد الأقصى: ٣ محاولات في ٢٤ ساعة. أول محاولة من التلاتة لما تكمل ٢٤ ساعة، تقدر تبدأ محاولة جديدة.';
    if (s.indexOf('ATTEMPT_EXPIRED') !== -1) return 'المحاولة دي خلص وقتها (ساعتين) قبل ما تتسلّم، فمش هتتصحح. اضغط «إعادة الاختبار» عشان تبدأ محاولة جديدة.';
    return '';
  }

  function updProg() {
    var n = Object.keys(state.picked).length;
    var qn = document.getElementById('exQn');
    var bar = document.getElementById('exBar');
    if (qn) qn.textContent = arNum(n);
    if (bar) bar.style.width = Math.round(n / N * 100) + '%';
  }

  function build() {
    var host = $('#exam-body');
    if (host) host.innerHTML = '<p class="ex-note" id="exLoading">بنحمّل الأسئلة…</p>';
    window.BM_auth.rpc('rpc/bm_exam_start', { method: 'POST', body: JSON.stringify({ p_course: COURSE_ID, p_n: N }) })
      .then(function (d) {
        state.attempt = d.attempt;
        state.items = (d.questions || []).map(function (q) {
          return { id: q.id, q: q.q, opts: (q.opts || []).map(function (t) { return { text: t }; }) };
        });
        renderQuiz();
      })
      .catch(function (err) {
        if (host) host.innerHTML = '<p class="feedback show bad">' + esc(limitMsg(err) || 'مش قادرين نحمّل الامتحان دلوقتي. حدّث الصفحة وجرّب تاني.') + '</p>';
      });
  }

  function renderQuiz() {
    state.picked = {};
    state.passed = false;
    var body = $('#exam-body');
    var out = ['<section class="quiz ex" id="examQuiz">'];
    out.push('<div class="ex-top">');
    out.push('<div class="score-chip"><img src="assets/art/trophy.svg" alt="" width="26" height="26"><span><small>النتيجة الحالية</small><b id="exScore">' + arNum(0) + ' نقطة</b></span></div>');
    out.push('<div class="ex-prog"><div class="ex-prog-row"><span class="ex-count">السؤال <b id="exQn">' + arNum(0) + '</b> / ' + arNum(N) + '</span><span class="ex-hint">أجب على جميع الأسئلة</span></div><div class="ex-bar"><i id="exBar"></i></div></div>');
    out.push('</div>');
    out.push('<p class="ex-note">الامتحان ده إنجليزي بالكامل: الأسئلة والاختيارات والتفسير. ' + arNum(N) + ' سؤال، ومحتاج ' + arNum(PASS) + ' صح عشان تنجح. المحاولة مدتها ساعتين، ولو ما نجحتش بتستنى ساعة قبل ما تبدأ تاني، والحد الأقصى ٣ محاولات في ٢٤ ساعة. الامتحان ده ٢٠٪ من درجة الكورس.</p>');
    out.push('<ol class="q-list ex-list">');
    var letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    state.items.forEach(function (it, qi) {
      out.push('<li class="q ex-q" data-i="' + qi + '">');
      out.push('<div class="ex-qhead"><span dir="ltr" style="display:inline-block;text-align:left;color:#4a3b28;opacity:.85;font-weight:700">Question ' + (qi + 1) + ' / ' + N + '</span></div>');
      out.push('<p class="q-t" dir="ltr" style="text-align:left">' + esc(it.q) + '</p>');
      out.push('<div class="q-opts ex-opts">');
      it.opts.forEach(function (o, oi) {
        out.push('<label dir="ltr" style="flex-direction:row;text-align:left;direction:ltr"><input type="radio" name="ex' + qi + '" value="' + oi + '" data-q="' + qi + '"><span class="opt-b">' + letters[oi] + '</span><span class="opt-t" style="text-align:left">' + esc(o.text) + '</span></label>');
      });
      out.push('</div>');
      out.push('<p class="q-why" dir="ltr" style="text-align:left" hidden></p>');
      out.push('</li>');
    });
    out.push('</ol>');
    out.push('<div class="ex-tip"><img src="assets/art/robot.svg" alt="" width="96" height="105"><div><b>تذكر دائمًا</b><p>الممارسة تصنع الفرق.. أنت على الطريق الصحيح!</p></div></div>');
    out.push('<div class="ex-actions"><button class="ex-btn ghost" id="examRetry" type="button">إعادة الاختبار</button><button class="ex-btn go" id="examSubmit" type="button">إرسال الإجابة</button></div>');
    out.push('<div class="feedback" id="examFb" aria-live="polite"></div>');
    out.push('</section>');
    body.innerHTML = out.join('');
    $('#examSubmit').addEventListener('click', grade);
    $('#examRetry').addEventListener('click', function () {
      build();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });
  }

  function grade() {
    var fb = $('#examFb');
    var answered = Object.keys(state.picked).length;
    var totalQ = state.items.length || N;
    if (answered < totalQ && !(window.BM_EXAM_LOCK && window.BM_EXAM_LOCK.voided())) {
      fb.className = 'feedback show bad';
      fb.textContent = 'جاوب على كل الأسئلة الأول (' + arNum(answered) + ' من ' + arNum(totalQ) + ').';
      return;
    }
    var answers = {};
    state.items.forEach(function (it, i) {
      if (state.picked[i] !== undefined) answers[it.id] = +state.picked[i];
    });
    var btn = $('#examSubmit');
    if (btn) { btn.disabled = true; btn.textContent = 'بيتصحح…'; }

    window.BM_auth.rpc('rpc/bm_exam_grade', {
      method: 'POST',
      body: JSON.stringify({ p_attempt: state.attempt, p_answers: answers })
    }).then(function (res) {
      var right = res && res.right != null ? res.right : 0;
      var detail = (res && (res.detail || res.results)) || [];
      var byId = {};
      detail.forEach(function (r) { byId[String(r.id)] = r; });
      state.items.forEach(function (it, i) {
        var r = byId[String(it.id)];
        var li = document.querySelector('.ex-q[data-i="' + i + '"]');
        if (!li || !r) return;
        li.classList.remove('ok', 'bad');
        li.classList.add(r.ok ? 'ok' : 'bad');
        var why = li.querySelector('.q-why');
        if (why) {
          if (r.why) { why.textContent = r.why; why.hidden = false; }
          else { why.textContent = ''; why.hidden = true; }
        }
      });
      var sc = document.getElementById('exScore');
      if (sc) sc.textContent = arNum(right) + ' نقطة';
      var passed = !!res.passed;
      state.passed = passed;
      fb.className = 'feedback show ' + (passed ? 'ok' : 'bad');
      fb.innerHTML = 'نتيجتك: <b>' + arNum(right) + ' من ' + arNum(N) + '</b>. ' +
        (passed ? 'مبروك، نجحت في امتحان بناء الخبرات! 🎉' : 'محتاج ' + arNum(PASS) + ' صح عشان تنجح. المحاولة دي خلصت ومش هتتصحح تاني. تقدر تبدأ محاولة جديدة لو لسه عندك محاولة.');
      var retry = $('#examRetry');
      if (retry) retry.hidden = false;
      if (btn) { btn.disabled = passed; btn.textContent = 'إرسال الإجابة'; }
      if (passed && window.BM_auth && window.BM_auth.toast) window.BM_auth.toast('الامتحان اتسجل في حسابك.');
      showGrade();
    }).catch(function (err) {
      fb.className = 'feedback show bad';
      fb.textContent = limitMsg(err) || 'مش قادرين نصحح دلوقتي. جرّب تاني.';
      if (btn) { btn.disabled = false; btn.textContent = 'إرسال الإجابة'; }
    });
  }

  /* لوحة الدرجة: المشروع ٨٠٪ + الامتحان ٢٠٪، والشهادة بعد الجزئين */
  function showGrade() {
    var box = document.getElementById('gradePanel');
    if (!box || !tok()) return;
    rpc('/rest/v1/rpc/bm_exp_grade', {}).then(function (g) {
      if (!g || g.ok === false) return;
      var rows = [];
      rows.push('<b style="display:block;margin-bottom:8px">درجة الكورس</b>');
      rows.push('<div>المشروع (٨٠٪): ' + (g.project_score != null ? '<b>' + arNum(g.project_score) + ' / ١٠٠</b>' : 'لسه ما اتقبلش') + '</div>');
      rows.push('<div>الامتحان (٢٠٪): ' + (g.exam_percent != null ? '<b>' + arNum(Math.round(g.exam_percent)) + '٪</b>' : 'لسه ما اتعملش') + '</div>');
      if (g.grade != null) rows.push('<div style="margin-top:6px">الدرجة النهائية: <b>' + arNum(g.grade) + ' / ١٠٠</b></div>');
      if (g.passed) {
        rows.push('<div style="margin-top:8px">الكورس خلص ✓ الشهادة جاهزة.</div>');
      } else if (g.project_passed) {
        rows.push('<div style="margin-top:8px">المشروع مقبول، فاضل الامتحان الإنجليزي والشهادة تطلع.</div>');
      } else if (g.exam_passed) {
        rows.push('<div style="margin-top:8px">الامتحان تمام ✓ فاضل قبول المشروع. سلّم مشروعك من <a href="project.html">صفحة المشروع</a>.</div>');
      } else {
        rows.push('<div style="margin-top:8px">فاضل الجزئين: المشروع من <a href="project.html">صفحة المشروع</a>، والامتحان من هنا.</div>');
      }
      box.innerHTML = rows.join('');
      box.hidden = false;
      if (g.passed) showCert();
    }).catch(function () { });
  }

  function showCert() {
    var out = document.getElementById('examCert');
    if (!out) return;
    out.hidden = false;
    out.innerHTML = '<button class="btn primary" id="certGo" type="button">اطلع شهادتك 🎓</button><span id="certNum" style="margin-inline-start:10px"></span>';
    var b = document.getElementById('certGo');
    if (!b) return;
    b.addEventListener('click', function () {
      b.disabled = true;
      window.BM_auth.authUser().then(function (u) {
        var name = (u && (u.user_metadata && (u.user_metadata.full_name || u.user_metadata.name))) || (u && u.email) || '';
        return rpc('/rest/v1/rpc/bm_cert_issue', { p_course: 'exp', p_name: name });
      }).then(function (num) {
        var n = document.getElementById('certNum');
        if (n && num) n.innerHTML = 'رقم الشهادة: <b dir="ltr">' + esc(num) + '</b>';
        b.disabled = false;
      }).catch(function (e) {
        var s = String((e && e.body) || '');
        var n = document.getElementById('certNum');
        if (n) n.textContent = s.indexOf('PROJECT_REQUIRED') > -1 ? 'الشهادة محتاجة قبول المشروع الأول.'
          : s.indexOf('EXAM_REQUIRED') > -1 ? 'الشهادة محتاجة نجاح الامتحان الأول.' : 'مش قادرين نطلع الشهادة دلوقتي.';
        b.disabled = false;
      });
    });
  }

  function gate(html) {
    var g = document.getElementById('gate');
    var body = document.getElementById('exam-body');
    if (body) body.hidden = true;
    if (g) { g.innerHTML = html; g.hidden = false; g.style.display = 'block'; }
    var c = document.getElementById('examCert');
    if (c) c.hidden = true;
  }

  function start() {
    window.BM_auth.authUser().then(function (u) {
      if (!u) {
        gate('<p>الامتحان بيفتح بعد تسجيل الدخول بجوجل، عشان نعرف مين خلّص المسار ونحفظ الدرجة في حسابه.</p>' +
             '<button class="btn g" id="gateSignIn2" type="button">دخول بجوجل</button>' +
             '<a class="gate-priv" href="privacy.html">إيه اللي بنحفظه؟</a>');
        var b = document.getElementById('gateSignIn2');
        if (b) b.addEventListener('click', window.BM_auth.signIn);
        return;
      }
      window.BM_auth.loadProgress().then(function (rows) {
        var done = (rows || []).map(function (r) { return r.lesson; });
        var missing = [];
        for (var i = FIRST; i < FIRST + LEVELS; i++) if (done.indexOf(i) === -1) missing.push(i);
        state.done = done;
        if (missing.length) {
          var first = missing[0];
          var link = 'exp-' + (first < 10 ? '0' + first : first) + '.html';
          gate('<p>امتحان بناء الخبرات بيفتح بعد ما تخلّص الـ' + arNum(LEVELS) + ' مستوى كلهم. باقي عندك ' + arNum(missing.length) +
               ' مستوى، وأول واحد ناقص هو المستوى ' + arNum(first) + '.</p><a class="btn g" href="' + link + '">روح للمستوى ' + arNum(first) + '</a>');
          return;
        }
        var g = document.getElementById('gate');
        if (g) { g.hidden = true; g.style.display = ''; }
        var body = document.getElementById('exam-body');
        if (body) body.hidden = false;
        if (done.indexOf(EXAM_LESSON) !== -1) {
          var note = document.getElementById('examNote');
          if (note) { note.hidden = false; note.textContent = 'انت نجحت في الامتحان ده قبل كده، ودرجته محفوظة في حسابك. تقدر تعيده للتمرين، والنقاط مش بتتكرر.'; }
        }
        build();
        showGrade();
      });
    });
  }

  var bodyEl = document.getElementById('exam-body');
  if (bodyEl) bodyEl.addEventListener('change', function (e) {
    var t = e.target;
    if (t && t.type === 'radio') { state.picked[t.getAttribute('data-q')] = +t.value; updProg(); }
  });

  function boot() { if (window.BM_auth) start(); }
  if (document.readyState === 'complete') boot();
  else window.addEventListener('load', boot);
})();
