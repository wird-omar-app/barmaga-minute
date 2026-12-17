/* الامتحان النهائي — كورس بايثون من الصفر */
(function () {
  'use strict';
  var N = 20;          /* عدد الأسئلة في المحاولة */
  var PASS = 15;       /* النجاح من ٢٠ */
  /* جدول الكورسات: الامتحان بياخد الكورس من ?course= في الرابط، ولو مفيش يرجع لبايثون */
  var BM_COURSES = {
    python:   { code: 'python',   examLesson: 99,   levels: 35, first: 1,    name: 'بايثون من الصفر' },
    data:     { code: 'data',     examLesson: 199,  levels: 30, first: 101,  name: 'تحليل البيانات من الصفر' },
    exp:      { code: 'exp',      examLesson: 299,  levels: 16, first: 201,  name: 'بناء الخبرات' },
    html:     { code: 'html',     examLesson: 399,  levels: 30, first: 301,  name: 'HTML وCSS' },
    security: { code: 'security', examLesson: 499,  levels: 30, first: 401,  name: 'الأمن السيبراني' },
    art:      { code: 'art',      examLesson: 599,  levels: 30, first: 501,  name: 'الرسم الرقمي' },
    video:    { code: 'video',    examLesson: 699,  levels: 30, first: 601,  name: 'مونتاج الفيديو' },
    ai:       { code: 'ai',       examLesson: 799,  levels: 30, first: 701,  name: 'الذكاء الاصطناعي' },
    mobile:   { code: 'mob',      examLesson: 899,  levels: 30, first: 801,  name: 'مطور الموبايل' },
    cloud:    { code: 'cld',      examLesson: 999,  levels: 30, first: 901,  name: 'خبير السحابة' },
    games:    { code: 'gam',      examLesson: 1099, levels: 30, first: 1001, name: 'مطور الألعاب' },
    db:       { code: 'dbs',      examLesson: 1199, levels: 30, first: 1101, name: 'قواعد البيانات' },
    secadv:   { code: 'adv',      examLesson: 1299, levels: 30, first: 1201, name: 'الأمن المتقدم' }
  };
  var BM_SLUG = (new URLSearchParams(location.search).get('course') || 'python').toLowerCase();
  var BM_META = BM_COURSES[BM_SLUG] || BM_COURSES.python;
  /* رابط الشهادة لازم يروح لكورس الامتحان نفسه، مش لبايثون */
  (function () {
    if (BM_SLUG === 'python') return;
    var c = document.getElementById('examCert');
    var a = c && c.querySelector('a');
    if (a) a.href = 'certificate.html?course=' + BM_SLUG;
  })();
  /* العنوان والكورس في الصفحة يتبعوا ?course= */
  (function () {
    try {
      var t = 'الامتحان النهائي — ' + BM_META.name;
      document.title = t;
      var og = document.querySelector('meta[property="og:title"]'); if (og) og.setAttribute('content', t);
      var pill = document.querySelector('.crumb .pill'); if (pill) pill.textContent = BM_META.name;
    } catch (e) {}
  })();
  var COURSE_ID = BM_META.code;
  var EXAM_LESSON = BM_META.examLesson;
  var LEVELS = BM_META.levels;
  var FIRST = BM_META.first;

  /* bank moved to DB - grading on server */

  var state = { items: [], picked: {}, passed: false, done: [] };

  function $(s, r) { return (r || document).querySelector(s); }
  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }
  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; });
  }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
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

  function codeOf(q) {
    var m = String(q).match(/(print\([^)]*\)|len\([^)]*\)|range\([^)]*\)|sorted\([^)]*\)|list\(zip\([^)]*\)\)|math\.sqrt\([^)]*\)|import math|[A-Za-z_][A-Za-z0-9_]*\.sort\(\)|"[^"]*"\.split\([^)]*\)|" "\.join\([^)]*\)|\[x \* 2 for[^\]]*\])/);
    return m ? m[0] : '';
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
          return { id: q.id, q: q.q, code: q.code || codeOf(q.q), opts: (q.opts || []).map(function (t) { return { text: t }; }) };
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
    out.push('<div class="ex-prog"><div class="ex-prog-row"><span class="ex-count">السؤال <b id="exQn">' + arNum(0) + '</b> / ' + arNum(N) + '</span><span class="ex-hint">أجب على جميع الأسئلة</span></div><div class="ex-bar"><i id="exBar"></i></div></div>');
    out.push('</div>');
    out.push('<p class="ex-note">' + arNum(N) + ' سؤال، والإجابات بتتسلّم كلها مرة واحدة. محتاج ' + arNum(PASS) + ' صح عشان تنجح. المحاولة مدتها ' + arNum(40) + ' دقيقة، ولك محاولتين بس. لو خرجت من التطبيق ٣ مرات المحاولة بتتلغي.');
    out.push('<ol class="q-list ex-list">');
    var letters = ['A', 'B', 'C', 'D', 'E', 'F'];
    state.items.forEach(function (it, qi) {
      out.push('<li class="q ex-q" data-i="' + qi + '">');
      out.push('<div class="ex-qhead"><span>السؤال ' + arNum(qi + 1) + '</span></div>');
      out.push('<p class="q-t">' + esc(it.q) + '</p>');
      if (it.code) out.push('<pre class="ex-code" dir="ltr"><span class="ex-ln">1</span><code>' + esc(it.code) + '</code></pre>');
      out.push('<div class="q-opts ex-opts">');
      it.opts.forEach(function (o, oi) {
        out.push('<label><input type="radio" name="ex' + qi + '" value="' + oi + '" data-q="' + qi + '"><span class="opt-b">' + letters[oi] + '</span><span class="opt-t">' + esc(o.text) + '</span></label>');
      });
      out.push('</div>');
      out.push('<p class="q-why" hidden>' + '' + '</p>');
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
    window.BM_auth.rpc('rpc/bm_exam_grade', { method: 'POST', body: JSON.stringify({ p_attempt: state.attempt, p_answers: answers }) })
      .then(function (res) { showResult(res, fb); })
      .catch(function (err) {
        fb.className = 'feedback show bad';
        fb.textContent = limitMsg(err) || 'حصلت مشكلة في تصحيح الامتحان. جرّب تبعته تاني.';
        if (btn) { btn.disabled = false; btn.textContent = 'إرسال الإجابة'; }
      });
  }

  function showResult(res, fb) {
    var right = res.right || 0;
    var byId = {};
    (res.detail || []).forEach(function (d) { byId[d.id] = d; });
    var lis = document.querySelectorAll('#examQuiz .q');
    Array.prototype.forEach.call(lis, function (li) {
      var i = +li.getAttribute('data-i');
      var it = state.items[i];
      var d = byId[it.id];
      var ok = !!(d && d.ok);
      li.classList.remove('ok', 'bad');
      li.classList.add(ok ? 'ok' : 'bad');
      var why = li.querySelector('.q-why');
      if (why) {
        /* السيرفر بيرجّع id و ok بس للمحاولة اللي فشلت: مفيش إجابة صح ومفيش تفسير.
           فبنفتح صندوق التفسير بس لما يبقى فيه كلام فعلاً. */
        if (d && d.why) { why.textContent = d.why; why.hidden = false; }
        else { why.textContent = ''; why.hidden = true; }
      }
    });
    var sc = document.getElementById('exScore');
    if (sc) sc.textContent = arNum(right) + ' نقطة';
    var passed = !!res.passed;
    fb.className = 'feedback show ' + (passed ? 'ok' : 'bad');
    fb.innerHTML = 'نتيجتك: <b>' + arNum(right) + ' من ' + arNum(N) + '</b>. ' +
      (passed ? 'مبروك، نجحت في الامتحان النهائي! 🎉' : 'محتاج ' + arNum(PASS) + ' صح عشان تنجح. المحاولة دي خلصت ومش هتتصحح تاني. تقدر تبدأ محاولة جديدة لو لسه عندك محاولة.');
    var retry = $('#examRetry');
    if (retry) retry.hidden = (state.attempt || 1) >= 2;
    var sub = $('#examSubmit');
    if (sub) { sub.disabled = passed; sub.textContent = 'إرسال الإجابة'; }
    if (passed) {
      state.passed = true;
      var cert = document.getElementById('examCert');
      if (cert) cert.hidden = false;
      if (window.BM_auth && window.BM_auth.toast) window.BM_auth.toast('الامتحان اتسجل في حسابك، والشهادة اتفتحت.');
    }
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
        gate('<p>الامتحان النهائي بيفتح بعد تسجيل الدخول بجوجل، عشان نعرف مين خلّص الكورس ونحفظ الشهادة في حسابه.</p>' +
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
          var idx = first - FIRST + 1;
          var pad = idx < 10 ? '0' + idx : String(idx);
          var link = BM_SLUG === 'python'
            ? (first === 1 ? 'index.html' : 'lesson-' + (first < 10 ? '0' + first : first) + '.html')
            : BM_SLUG + '-' + pad + '.html';
          gate('<p>الامتحان بيفتح بعد ما تخلّص الـ' + arNum(LEVELS) + ' مستوى كلهم. باقي عندك ' + arNum(missing.length) +
               ' مستوى، وأول واحد ناقص هو الدرس ' + arNum(first) + '.</p><a class="btn g" href="' + link + '">روح للدرس ' + arNum(first) + '</a>');
          return;
        }
        var g = document.getElementById('gate');
        if (g) { g.hidden = true; g.style.display = ''; }
        var body = document.getElementById('exam-body');
        if (body) body.hidden = false;
        if (done.indexOf(EXAM_LESSON) !== -1) {
          var note = document.getElementById('examNote');
          if (note) { note.hidden = false; note.textContent = 'انت نجحت في الامتحان ده قبل كده، والشهادة مفتوحة في حسابك. تقدر تعيده للتمرين، والنقاط مش بتتكرر.'; }
          var c = document.getElementById('examCert');
          if (c) c.hidden = false;
        }
        build();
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
