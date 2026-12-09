/* الامتحان النهائي — كورس بايثون من الصفر */
(function () {
  'use strict';
  var N = 20;          /* عدد الأسئلة في المحاولة */
  var PASS = 15;       /* النجاح من ٢٠ */
  var EXAM_LESSON = 99;
  var LEVELS = 35;

  var BANK = [
    { q: 'ناتج print("5" + "3") إيه؟', opts: ['53', '8', 'خطأ'], a: 0, why: 'النص + النص بيلزقهم، فبيطلع "53". لو عايز 8 لازم تحوّلهم لأرقام الأول.' },
    { q: 'قيمة 7 // 2 إيه؟', opts: ['3.5', '3', '4'], a: 1, why: '// قسمة صحيحة: بتاخد الجزء الصحيح من القسمة، فبتطلع 3.' },
    { q: 'len("بايثون") بتساوي كام؟', opts: ['5', '6', '7'], a: 1, why: 'بايثون = ٦ حروف، و len بترجع عدد الحروف.' },
    { q: 'القائمة x = [10, 20, 30]. قيمة x[1] إيه؟', opts: ['10', '20', '30'], a: 1, why: 'الفهرسة بتبدأ من صفر، فالعنصر رقم ١ هو التاني = 20.' },
    { q: 'إزاي تضيف عنصر في آخر قائمة؟', opts: ['append', 'add', 'push'], a: 0, why: 'append بتضيف عنصر واحد في آخر القائمة.' },
    { q: 'القاموس في بايثون بيمثّل إيه؟', opts: ['قائمة مرتبة بأرقام', 'أزواج مفتاح وقيمة', 'مجموعة أرقام بدون تكرار'], a: 1, why: 'القاموس مفاتيح وقيم، والوصول بيبقى بالمفتاح مش بالموضع.' },
    { q: 'في if / elif / else، لو الشرط الأول اتحقق، الباقي بيتنفّذ؟', opts: ['أيوه كله', 'لأ، بيتخطى', 'بيتنفّذ آخر شرط بس'], a: 1, why: 'أول شرط يتحقق بيتنفّذ، وباقي الفروع بتتخطى.' },
    { q: 'range(3) بيولّد إيه؟', opts: ['1, 2, 3', '0, 1, 2', '0, 1, 2, 3'], a: 1, why: 'range بيبدأ من صفر افتراضيًا وبيقف قبل الرقم اللي انت بتحطه.' },
    { q: 'إزاي دالة ترجّع قيمة؟', opts: ['print', 'return', 'def'], a: 1, why: 'return بترجع القيمة للّي بينادي الدالة. print بتطبع بس ومش بترجع حاجة.' },
    { q: 'try / except بيعمل إيه؟', opts: ['بيمنع الأخطاء من الحدوث', 'بيمسك الخطأ ويكمّل بدل ما البرنامج يقف', 'بيصلّح الكود لوحده'], a: 1, why: 'except بتمسك الخطأ وتتعامل معاه، فالبرنامج يكمّل بدل ما يقف.' },
    { q: 'f"{2 + 3}" بيطبع إيه؟', opts: ['2 + 3', '5', 'خطأ'], a: 1, why: 'الـ f-string بتحسب اللي جوه الأقواس وتطبع الناتج = 5.' },
    { q: 'التوبل (1, 2, 3) ينفع تعدّل فيه؟', opts: ['أيوه زي القائمة', 'لأ، التوبل ثابت', 'أيوه بس بالـ append'], a: 1, why: 'التوبل غير قابل للتعديل بعد الإنشاء، وده اللي بيفرقه عن القائمة.' },
    { q: 'len(set([1, 1, 2, 3, 3])) بتساوي كام؟', opts: ['5', '3', '2'], a: 1, why: 'set بيشيل التكرار، فبيفضل {1, 2, 3} وطوله 3.' },
    { q: 'enumerate بيرجع إيه في كل لفة؟', opts: ['العنصر بس', 'الرقم والعنصر مع بعض', 'طول القائمة'], a: 1, why: 'enumerate بيرجع (الموضع، العنصر) فتقدر تستخدم الاتنين في نفس الحلقة.' },
    { q: 'list(zip([1, 2], ["a", "b"])) بتطلع إيه؟', opts: ['[(1, "a"), (2, "b")]', '[1, 2, "a", "b"]', '[("a", 1), ("b", 2)]'], a: 0, why: 'zip بتضم عناصر القوائم بالترتيب في tuples.' },
    { q: 'lambda إيه بالظبط؟', opts: ['دالة صغيرة بدون اسم', 'متغير ثابت', 'نوع من الحلقات'], a: 0, why: 'lambda بتكتب دالة قصيرة في سطر، مفيدة مع sorted و key.' },
    { q: 'import math بعدين math.sqrt(16) بيطلع إيه؟', opts: ['4', '4.0', '8'], a: 1, why: 'math.sqrt بترجع float دايمًا، فبتطلع 4.0.' },
    { q: '__init__ بتشتغل إمتى؟', opts: ['عند إنشاء كائن جديد', 'لما تطبع الكائن', 'لما تحذف الكائن'], a: 0, why: '__init__ هي المُهيّئ اللي بيشتغل مع إنشاء الكائن وبيحدد بياناته.' },
    { q: 'class Student(Person) معناها إيه؟', opts: ['Student بيورث من Person', 'Person بيورث من Student', 'الاتنين نفس الكلاس'], a: 0, why: 'الكلاس اللي بين القوسين هو الأب، فStudent بيورث من Person.' },
    { q: 'الفرق بين sorted(x) و x.sort()؟', opts: ['مفيش فرق', 'sorted بترجع قائمة جديدة، و sort بترتب في مكانها وبترجع None', 'sort أسرع دايمًا'], a: 1, why: 'sorted بترجع قائمة جديدة، و sort بتعدّل القائمة نفسها وبترجع None.' },
    { q: 'key في sorted بتحدد إيه؟', opts: ['شكل الطباعة', 'القيمة اللي عليها الترتيب', 'عدد العناصر'], a: 1, why: 'key دالة بترجع القيمة اللي بايثون بتقارن بيها أثناء الترتيب.' },
    { q: '"a,b,c".split(",") بتطلع إيه؟', opts: ['["a,b,c"]', '["a", "b", "c"]', '"abc"'], a: 1, why: 'split بتقسم النص عند الفاصل وترجع قائمة.' },
    { q: '" ".join([1, 2, 3]) بتعمل إيه؟', opts: ['بتطبع 1 2 3', 'TypeError لأن العناصر أرقام', 'بتحوّل الأرقام لنصوص لوحدها'], a: 1, why: 'join بتشتغل على النصوص بس، فلازم تحوّل الأرقام بـ str الأول.' },
    { q: 'أي دالة عودية محتاجة إيه عشان توقف؟', opts: ['حالة أساسية', 'حلقة for', 'متغير عام'], a: 0, why: 'الحالة الأساسية هي اللي بتوقف النداء، ومن غيرها بيطلع RecursionError.' },
    { q: '[x * 2 for x in [1, 2, 3]] بتطلع إيه؟', opts: ['[1, 2, 3]', '[2, 4, 6]', '[1, 4, 9]'], a: 1, why: 'قائمة الفهم بتضرب كل عنصر في ٢، فبتطلع [2, 4, 6].' },
    { q: 'لو عندك بيانات لازم تفضل موجودة بعد ما البرنامج يقفل، تحفظها فين؟', opts: ['في متغير عام', 'في ملف أو قاعدة بيانات', 'في print'], a: 1, why: 'المتغيرات بتضيع لما البرنامج يقفل. الحفظ بيحتاج ملف (زي JSON) أو قاعدة بيانات.' }
  ];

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
    var pool = shuffle(BANK.slice()).slice(0, N);
    state.items = pool.map(function (q) {
      var opts = q.opts.map(function (text, i) { return { text: text, ok: i === q.a }; });
      shuffle(opts);
      return { q: q.q, why: q.why, code: codeOf(q.q), opts: opts };
    });
    state.picked = {};
    state.passed = false;
    var body = $('#exam-body');
    var out = ['<section class="quiz ex" id="examQuiz">'];
    out.push('<div class="ex-top">');
    out.push('<div class="score-chip"><img src="assets/art/trophy.svg" alt="" width="26" height="26"><span><small>النتيجة الحالية</small><b id="exScore">' + arNum(0) + ' نقطة</b></span></div>');
    out.push('<div class="ex-prog"><div class="ex-prog-row"><span class="ex-count">السؤال <b id="exQn">' + arNum(0) + '</b> / ' + arNum(N) + '</span><span class="ex-hint">أجب على جميع الأسئلة</span></div><div class="ex-bar"><i id="exBar"></i></div></div>');
    out.push('</div>');
    out.push('<p class="ex-note">' + arNum(N) + ' سؤال. محتاج ' + arNum(PASS) + ' صح عشان تنجح. الامتحان من غير وقت، وتقدر تعيده كتير.</p>');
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
      out.push('<p class="q-why" hidden>' + esc(it.why) + '</p>');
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
    if (answered < N) {
      fb.className = 'feedback show bad';
      fb.textContent = 'جاوب على كل الأسئلة الأول (' + arNum(answered) + ' من ' + arNum(N) + ').';
      return;
    }
    var right = 0;
    var lis = document.querySelectorAll('#examQuiz .q');
    Array.prototype.forEach.call(lis, function (li) {
      var i = +li.getAttribute('data-i');
      var it = state.items[i];
      var picked = state.picked[i];
      var ok = it.opts[picked] && it.opts[picked].ok;
      li.classList.remove('ok', 'bad');
      li.classList.add(ok ? 'ok' : 'bad');
      var why = li.querySelector('.q-why');
      if (why) why.hidden = false;
      if (ok) right++;
    });
    var sc = document.getElementById('exScore');
    if (sc) sc.textContent = arNum(right) + ' نقطة';
    var passed = right >= PASS;
    fb.className = 'feedback show ' + (passed ? 'ok' : 'bad');
    fb.innerHTML = 'نتيجتك: <b>' + arNum(right) + ' من ' + arNum(N) + '</b>. ' +
      (passed ? 'مبروك، نجحت في الامتحان النهائي! 🎉' : 'محتاج ' + arNum(PASS) + ' صح عشان تنجح. شوف التفسير تحت كل سؤال، وجرّب تاني — المحاولات مفتوحة.');
    $('#examRetry').hidden = false;
    $('#examSubmit').disabled = passed;
    if (passed) {
      state.passed = true;
      window.BM_auth.authUser().then(function (u) {
        if (!u) return;
        window.BM_auth.save(EXAM_LESSON).then(function (r) {
          var cert = document.getElementById('examCert');
          if (cert) cert.hidden = false;
          if (r && r.saved && !r.duplicate) window.BM_auth.toast('الامتحان اتسجل في حسابك، والشهادة اتفتحت.');
          else if (r && r.duplicate) window.BM_auth.toast('الامتحان مسجل عندك قبل كده، والشهادة مفتوحة.');
        });
      });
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
        for (var i = 1; i <= LEVELS; i++) if (done.indexOf(i) === -1) missing.push(i);
        state.done = done;
        if (missing.length) {
          var first = missing[0];
          var link = first === 1 ? 'index.html' : 'lesson-' + (first < 10 ? '0' + first : first) + '.html';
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
