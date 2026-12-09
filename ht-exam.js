/* الامتحان النهائي — كورس HTML وCSS */
(function () {
  'use strict';
  var N = 12;          /* عدد الأسئلة في المحاولة */
  var PASS = 9;       /* النجاح من ٢٠ */
  var EXAM_LESSON = 399;
  var LEVELS = 12;
  var FIRST = 301;

  var BANK = [
    {
      "q": "إيه وظيفة وسم الإغلاق زي </p>؟",
      "opts": [
        "بيخفي الفقرة",
        "بيقفل العنصر اللي اتفتح، وبيحدد آخر المحتوى بتاعه",
        "بيضيف فقرة جديدة"
      ],
      "a": 1,
      "why": "الوسم بيفتح ويقفل، واللي بينهم هو محتوى العنصر. من غير إغلاق، المتصفح بيخمّن والباقي بيلخبط."
    },
    {
      "q": "فين بيتحط المحتوى اللي الناس بتشوفه؟",
      "opts": [
        "جوه head",
        "جوه body",
        "جوه title"
      ],
      "a": 1,
      "why": "head فيه معلومات عن الصفحة، وbody فيه اللي بيترسم على الشاشة."
    },
    {
      "q": "السمة بتتكتب فين؟",
      "opts": [
        "جوه وسم الفتح",
        "بعد وسم الإغلاق",
        "في أي مكان"
      ],
      "a": 0,
      "why": "السمات بتتحط جوه وسم الفتح، وليها اسم وقيمة بين علامتي تنصيص."
    },
    {
      "q": "إيه الفرق بين id وclass؟",
      "opts": [
        "مفيش فرق",
        "الـid واحد بس في الصفحة، والـclass بيتكرر",
        "الـclass واحد بس"
      ],
      "a": 1,
      "why": "الـid معرّف فريد، والـclass بتتشارك بين عناصر كتير."
    },
    {
      "q": "كام h1 المفروض يكون في الصفحة؟",
      "opts": [
        "واحد",
        "تلاتة",
        "زي ما تحب"
      ],
      "a": 0,
      "why": "h1 واحد بيوصف الصفحة، وبعده h2 للأقسام وh3 للتفريعات، فالترتيب بيفضل مفهوم."
    },
    {
      "q": "عايز نص يبان كبير. تعمل إيه؟",
      "opts": [
        "تستخدم h4 بدل h2",
        "تكبّر الحجم بـCSS",
        "تحط النص في جدول"
      ],
      "a": 1,
      "why": "الحجم شغل CSS. اختيار عنوان بدرجة غلط بيكسر الترتيب المنطقي للصفحة."
    },
    {
      "q": "الرابط اللي بينط لقسم في نفس الصفحة بيبدأ بإيه؟",
      "opts": [
        "#",
        "http",
        "mailto:"
      ],
      "a": 0,
      "why": "href=\"#about\" بينط للعنصر اللي عنده id=\"about\"."
    },
    {
      "q": "القايمة المرتبة تتعمل بإيه؟",
      "opts": [
        "ul",
        "ol",
        "dl"
      ],
      "a": 1,
      "why": "ol للترتيب المرقّم، وul للنقط، وكل عنصر جواهم li."
    },
    {
      "q": "صورة زينة بس. الـalt بتاعها إيه؟",
      "opts": [
        "تسيبه من غير alt",
        "alt فاضي \"\"",
        "تكتب وصف طويل"
      ],
      "a": 1,
      "why": "alt فاضي بيقول للقارئ الصوتي يتخطاها. سيبان alt خالص بيخليه يقرا اسم الملف."
    },
    {
      "q": "ليه بنكتب width وheight للصورة؟",
      "opts": [
        "عشان الألوان",
        "عشان الصفحة تحجز المساحة وما تنطش وانت بتقرا",
        "مفيش لازمة"
      ],
      "a": 1,
      "why": "المقاسات بتحجز مساحة قبل التحميل، فالمحتوى مش بيتزحلق."
    },
    {
      "q": "إيه اللي يخلي قارئ الشاشة يفهم معنى كل عمود؟",
      "opts": [
        "الوان الصفوف",
        "خلية الرأس th مع scope",
        "عرض الجدول"
      ],
      "a": 1,
      "why": "th مع scope=\"col\" بيربط الخلية بالعمود، فالقارئ بيقول اسم العمود مع كل قيمة."
    },
    {
      "q": "ينفع أستخدم جدول لترتيب تصميم الصفحة؟",
      "opts": [
        "أيوه دايمًا",
        "لأ، الجدول للبيانات والترتيب شغل CSS",
        "أيوه على الموبايل بس"
      ],
      "a": 1,
      "why": "الجداول للبيانات اللي ليها صفوف وأعمدة. التصميم بـCSS، وإلا الترتيب بيكسر على الموبايل وقارئ الشاشة."
    },
    {
      "q": "إزاي تربط label بحقل الإدخال؟",
      "opts": [
        "بنفس الاسم",
        "بـfor في الـlabel يساوي id الحقل",
        "بـclass مشترك"
      ],
      "a": 1,
      "why": "for = id هو الربط الرسمي، وبيه الضغط على النص بينقل المؤشر للحقل."
    },
    {
      "q": "placeholder يكفي بدل label؟",
      "opts": [
        "أيوه",
        "لأ، بيختفي أول ما تكتب ومش بيتقرا زيه",
        "أيوه لو النص قصير"
      ],
      "a": 1,
      "why": "الـplaceholder مثال مؤقت، والـlabel هو الاسم الدائم للحقل."
    },
    {
      "q": "كام main في الصفحة؟",
      "opts": [
        "واحد",
        "اتنين",
        "زي ما تحب"
      ],
      "a": 0,
      "why": "main بيحتوي المحتوى الأساسي، وواحد بس عشان يفضل واضح إيه المهم في الصفحة."
    },
    {
      "q": "إمتى تستخدم article؟",
      "opts": [
        "لأي حاجة",
        "لما الجزء ينفع يتنشر لوحده زي مقال",
        "للتصميم بس"
      ],
      "a": 1,
      "why": "article للمحتوى المستقل. section لمجموعة ليها عنوان، وdiv لحاوية بلا معنى دلالي."
    },
    {
      "q": "إيه الطريقة الصح لتوصيل ملف CSS؟",
      "opts": [
        "link جوه head",
        "style على كل عنصر",
        "جوه body في الآخر"
      ],
      "a": 0,
      "why": "الملف الخارجي عبر link هو الأساس: بيتحفظ في الكاش وبيتستخدم في كل الصفحات."
    },
    {
      "q": "شكل القاعدة الصح إيه؟",
      "opts": [
        "selector { property: value; }",
        "property { selector: value; }",
        "selector = property: value"
      ],
      "a": 0,
      "why": "المحدد الأول، وبعده بين الأقواس الخاصية وقيمتها، وكل تصريح بينتهي بفاصلة منقوطة."
    },
    {
      "q": "مين الأقوى: id ولا class؟",
      "opts": [
        "id",
        "class",
        "زي بعض"
      ],
      "a": 0,
      "why": "الأولوية: id ثم class ثم اسم العنصر. وده سبب إن الـid بيلخبط لما تكثر منه."
    },
    {
      "q": "إزاي تغيّر شكل الرابط لما تقف عليه؟",
      "opts": [
        "a:hover",
        "a:active بس",
        "a.click"
      ],
      "a": 0,
      "why": "hover هي حالة الوقوف بالماوس، وبتتكتب بعد المحدد بنقطتين."
    },
    {
      "q": "الفرق بين padding وmargin إيه؟",
      "opts": [
        "مفيش فرق",
        "padding جوه الحدود، وmargin مسافة بره العنصر",
        "margin جوه وpadding بره"
      ],
      "a": 1,
      "why": "الحشو بيكبّر المساحة الداخلية، والهامش بيبعد العنصر عن اللي حواليه."
    },
    {
      "q": "box-sizing: border-box بيعمل إيه؟",
      "opts": [
        "بيخلي width تشمل الحشو والحدود",
        "بيشيل الحدود",
        "بيوسّط العنصر"
      ],
      "a": 0,
      "why": "بيمنع إن العنصر يبقى أعرض من اللي حددته لما تضيف padding وborder."
    },
    {
      "q": "إزاي تخلي عناصر الأب تترتب في صف بـFlexbox؟",
      "opts": [
        "display: flex على الأب",
        "display: flex على كل ولد",
        "float: right"
      ],
      "a": 0,
      "why": "flex بيتحط على الحاوية، والأولاد بيرتبوا جواها، وgap بتضبط المسافات."
    },
    {
      "q": "إزاي تغيّر الترتيب على الموبايل بس؟",
      "opts": [
        "media query بعرض أقصى",
        "تحذف الـflex",
        "تعمل صفحة تانية"
      ],
      "a": 0,
      "why": "@media (max-width: 600px) بيطبّق القواعد على الشاشات الصغيرة بس، والصفحة واحدة."
    }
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
    var m = String(q).match(/(print\([^)]*\)|len\([^)]*\)|range\([^)]*\)|sorted\([^)]*\)|list\(zip\([^)]*\)\)|math\.sqrt\([^)]*\)|import math|[A-Za-z_][A-Za-z0-9_]*\.sort\(\)|"[^"]*"\.split\([^)]*\)|" "\.join\([^)]*\)|\[x \* 2 for[^\]]*\]|groupby\([^)]*\)|SUMIFS\([^)]*\)|XLOOKUP\([^)]*\))/);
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
      (passed ? 'مبروك، نجحت في امتحان HTML وCSS! 🎉' : 'محتاج ' + arNum(PASS) + ' صح عشان تنجح. شوف التفسير تحت كل سؤال، وجرّب تاني — المحاولات مفتوحة.');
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
        for (var i = FIRST; i < FIRST + LEVELS; i++) if (done.indexOf(i) === -1) missing.push(i);
        state.done = done;
        if (missing.length) {
          var first = missing[0];
          var d = first - 300; var link = 'ht-' + (d < 10 ? '0' + d : d) + '.html';
          gate('<p>امتحان HTML وCSS بيفتح بعد ما تخلّص الـ' + arNum(LEVELS) + ' مستوى كلهم. باقي عندك ' + arNum(missing.length) +
               ' مستوى، وأول واحد ناقص هو المستوى ' + arNum(first) + '.</p><a class="btn g" href="' + link + '">روح للمستوى ' + arNum(first - 300) + '</a>');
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
