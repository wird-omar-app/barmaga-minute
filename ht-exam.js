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
      "q": "ليه بنكتب dir=\"rtl\" على وسم html؟",
      "opts": [
        "عشان الخط يبقى عربي",
        "عشان اتجاه الصفحة يبدأ من اليمين والترقيم يتحط في مكانه الصح",
        "عشان الصفحة تفتح أسرع"
      ],
      "a": 1,
      "why": "dir بتقلب اتجاه النص والترتيب. من غيرها النقط والفاصلة في آخر السطر العربي بتروح أول السطر."
    },
    {
      "q": "إيه أول سطر في صفحة HTML حديثة؟",
      "opts": [
        "<html>",
        "<!DOCTYPE html>",
        "<head>"
      ],
      "a": 1,
      "why": "الـDOCTYPE بيقول للمتصفح يتعامل مع الصفحة كـHTML حديث، قبل أي وسم تاني."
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
      "why": "الـid معرّف فريد، والـclass بتتشارك بين عناصر كتير، وده اللي بيخليها أداة الستايل الأساسية."
    },
    {
      "q": "كتبت required=\"false\" على حقل. الحقل يبقى إجباري ولا لأ؟",
      "opts": [
        "لأ، لأن القيمة false",
        "أيوه، مجرد وجود السمة معناه إجباري",
        "المتصفح بيرفض الصفحة"
      ],
      "a": 1,
      "why": "السمات المنطقية بتتحط من غير قيمة. وجودها معناه \"أيوه\"، وشيلها معناه \"لأ\"."
    },
    {
      "q": "لو نسيت علامتي التنصيص حوالين قيمة src وفيها مسافة، بيحصل إيه؟",
      "opts": [
        "المتصفح يصلّحها لوحده",
        "القيمة بتتقطع والمتصفح بيقرا جزء منها بس",
        "الصفحة متفتحش"
      ],
      "a": 1,
      "why": "التنصيص بيمنع تقطيع القيمة. من غيره المتصفح بياخد أول جزء لحد أول مسافة."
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
      "q": "إيه الفرق بين strong وem؟",
      "opts": [
        "مفيش فرق، الاتنين بيكبروا الخط",
        "strong أهمية، وem تشديد في النطق",
        "strong للأرقام بس"
      ],
      "a": 1,
      "why": "الاتنين ليهم معنى دلالي مش شكل بس: strong لأهمية المحتوى، وem لشدّة النطق."
    },
    {
      "q": "عايز تكتب علامة أصغر من كنص عادي. تكتبها إزاي؟",
      "opts": [
        "<",
        "&lt;",
        "<<"
      ],
      "a": 1,
      "why": "العلامة نفسها بتبني الوسوم، فبتتكتب ككيان &lt; عشان تتعرض كنص."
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
      "q": "إيه أنسب قايمة لمصطلح وتحته شرحه؟",
      "opts": [
        "ul",
        "ol",
        "dl"
      ],
      "a": 2,
      "why": "dl قايمة وصف: dt للمصطلح وdd لشرحه، وده معناها الأصلي."
    },
    {
      "q": "ليه بنكتب rel=\"noopener\" مع target=\"_blank\"؟",
      "opts": [
        "عشان الرابط يفتح أسرع",
        "عشان الصفحة الجديدة ما تقدرش تتحكم في صفحتك",
        "مفيش لازمة"
      ],
      "a": 1,
      "why": "noopener بيمنع الصفحة المفتوحة من الوصول لصفحتك عن طريق window.opener."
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
      "q": "إيه الوسم اللي بيربط تعليق بالصورة؟",
      "opts": [
        "figcaption",
        "caption",
        "legend"
      ],
      "a": 0,
      "why": "figure بتلف الصورة وfigcaption جواها للتعليق. caption بتاعة الجداول."
    },
    {
      "q": "إيه فايدة loading=\"lazy\"؟",
      "opts": [
        "بتسرّع الصورة نفسها",
        "بتأجل تحميل الصور اللي لسه تحت الشاشة",
        "بتخفي الصورة"
      ],
      "a": 1,
      "why": "الصور البعيدة مش بتتحمّل غير لما تقرب للشاشة، فالصفحة تفتح أسرع."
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
      "q": "الصفوف في الجدول بتتكتب بوسم إيه؟",
      "opts": [
        "td",
        "tr",
        "th"
      ],
      "a": 1,
      "why": "tr الصف، وجواه td للبيانات أو th للرأس."
    },
    {
      "q": "إيه أنسب مكان لعنوان الجدول؟",
      "opts": [
        "caption جوه table",
        "p فوق الجدول",
        "title في الـhead"
      ],
      "a": 0,
      "why": "caption بيربط العنوان بالجدول نفسه، وقارئ الشاشة بيقراه كجزء منه."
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
      "q": "الحقل من غير name بيتصرف إزاي مع الفورم؟",
      "opts": [
        "بيتبعت باسم id",
        "مش بيتبعت خالص",
        "بيتبعت باسم فاضي"
      ],
      "a": 1,
      "why": "name هو المفتاح اللي البيانات بتتبعت بيه. من غيره الحقل مش داخل الإرسال أصلًا."
    },
    {
      "q": "إيه فايدة required؟",
      "opts": [
        "بيخلي الحقل مقروء بس",
        "المتصفح بيرفض إرسال الفورم والحقل فاضي",
        "بيخلي الحقل أرقام بس"
      ],
      "a": 1,
      "why": "ده تحقق مجاني من المتصفح، ومش بديل عن التحقق في السيرفر."
    },
    {
      "q": "الزرار جوه الفورم بيعمل إيه لو مكتبتش type؟",
      "opts": [
        "مبيعملش حاجة",
        "بيرسل الفورم",
        "بيمسح الحقول"
      ],
      "a": 1,
      "why": "الافتراضي submit. لو عايز زرار عادي اكتب type=\"button\"."
    },
    {
      "q": "إيه الفرق العملي بين section وarticle؟",
      "opts": [
        "مفيش فرق",
        "article محتوى مكتمل لوحده، وsection قسم محتاج سياقه",
        "article للأرقام بس"
      ],
      "a": 1,
      "why": "لو الجزء مفهوم لوحده في مكان تاني فهو article، ولو محتاج اللي حواليه فهو section."
    },
    {
      "q": "كام عنصر main في الصفحة؟",
      "opts": [
        "واحد",
        "اتنين",
        "زي ما تحب"
      ],
      "a": 0,
      "why": "main بيحدد المحتوى الأساسي، وواحد بس في الصفحة."
    },
    {
      "q": "إيه فايدة العناصر الدلالية لقارئ الشاشة؟",
      "opts": [
        "مفيش فايدة",
        "بيبني منها قايمة معالم بينط بيها المستخدم",
        "بتخلي الصفحة أسرع"
      ],
      "a": 1,
      "why": "المعالم (landmarks) بتخلي المستخدم ينط بين الهيدر والتنقل والمحتوى بدل ما يسمع كل حاجة."
    },
    {
      "q": "إمتى تستخدم div؟",
      "opts": [
        "لكل حاجة",
        "لما تحتاج غلاف للستايل ومفيش عنصر بمعناه",
        "متعملش div خالص"
      ],
      "a": 1,
      "why": "div أداة تخطيط، بيستخدم لما مفيش عنصر دلالي مناسب."
    },
    {
      "q": "إيه الطريقة الصح لإضافة CSS في مشروع حقيقي؟",
      "opts": [
        "style على العنصر",
        "وسم style في كل صفحة",
        "ملف خارجي بـlink"
      ],
      "a": 2,
      "why": "الملف الخارجي بيتحمّل مرة وبيتخزن، وبيتعدل في مكان واحد لكل الصفحات."
    },
    {
      "q": "خصائص زي color وfont-family بتتوارث؟",
      "opts": [
        "أيوه من الأب للابن",
        "لأ خالص",
        "لو فيه class بس"
      ],
      "a": 0,
      "why": "خصائص النص بتتوارث، وخصائص الصندوق زي margin وborder لأ."
    },
    {
      "q": "لو قاعدتين بنفس الأولوية، مين بيكسب؟",
      "opts": [
        "اللي مكتوبة الأول",
        "اللي مكتوبة بعدين",
        "اللي أقصر"
      ],
      "a": 1,
      "why": "لو الوزن متساوي، الترتيب هو اللي بيحكم: الأخيرة بتغلب."
    },
    {
      "q": "إيه أول خاصية تضبطها عشان النص يبقى مقروء؟",
      "opts": [
        "line-height",
        "text-shadow",
        "letter-spacing"
      ],
      "a": 0,
      "why": "تباعد السطور هو أهم حاجة لراحة القراية، وبعده حجم الخط."
    },
    {
      "q": "مين أقوى: قاعدة بالكلاس ولا قاعدة باسم العنصر؟",
      "opts": [
        "الكلاس",
        "اسم العنصر",
        "زي بعض"
      ],
      "a": 0,
      "why": "الكلاس وزنه أعلى من اسم العنصر، مهما كان ترتيب الكتابة."
    },
    {
      "q": "ليه الكلاسات أفضل من الـid في الستايل؟",
      "opts": [
        "أسرع في التحميل",
        "بتتكرر فبتغطي عناصر كتير من غير تكرار كود",
        "الـid مش بيشتغل في CSS"
      ],
      "a": 1,
      "why": "الكلاس بيتكرر، وقوة الـid العالية بتخلي التعديل بعدين محتاج قواعد أقوى."
    },
    {
      "q": "إيه أثر !important؟",
      "opts": [
        "بيغلب القواعد التانية وبيصعّب التعديل بعدين",
        "بيخلي القاعدة تطبق على عنصر واحد",
        "مفيش أثر"
      ],
      "a": 0,
      "why": "بتغلب حتى القواعد اللي بعدها، فبتضطر تزوّد !important تاني عشان تتجاوزها."
    },
    {
      "q": "المحدد .card p بيأثر على إيه؟",
      "opts": [
        "كل الفقرات",
        "الفقرات اللي جوه عنصر عليه class=\"card\"",
        "الكارت نفسه"
      ],
      "a": 1,
      "why": "التداخل معناه: العنصر التاني جوه الأول."
    },
    {
      "q": "إيه الفرق بين padding وmargin؟",
      "opts": [
        "padding جوه الصندوق وmargin برة",
        "العكس",
        "مفيش فرق"
      ],
      "a": 0,
      "why": "الحشو جوه وخد لون الخلفية، والهامش برة وبيفصل بين العناصر."
    },
    {
      "q": "ليه بنكتب box-sizing: border-box؟",
      "opts": [
        "عشان العرض يشمل الحشو والحدود",
        "عشان الحدود تختفي",
        "عشان الهوامش تتشال"
      ],
      "a": 0,
      "why": "كده العرض اللي بتحدده هو العرض الكلي، والأرقام تبقى متوقعة."
    },
    {
      "q": "عنصرين فوق بعض، كل واحد ليه margin 20px. المسافة بينهم كام؟",
      "opts": [
        "٤٠",
        "٢٠",
        "١٠"
      ],
      "a": 1,
      "why": "الهوامش بتتصادم والمتصفح بياخد الأكبر، مش المجموع."
    },
    {
      "q": "إيه أنسب وحدة لحجم الخط؟",
      "opts": [
        "px",
        "rem",
        "cm"
      ],
      "a": 1,
      "why": "rem بيكبر مع إعدادات المستخدم، فالنص بيفضل مقروء للي محتاج خط أكبر."
    },
    {
      "q": "إيه فايدة flex-wrap؟",
      "opts": [
        "بيخلي العناصر تنزل سطر جديد لما المساحة تخلص",
        "بيخلي العناصر تتصغّر",
        "بيخفي الزيادة"
      ],
      "a": 0,
      "why": "الالتفاف بيحافظ على مقروئية العناصر بدل ما تتصغّر لحد ما تبقى غير مقروءة."
    },
    {
      "q": "إيه أنسب بداية لتصميم متجاوب؟",
      "opts": [
        "تصميم للشاشة الكبيرة وبعدين تصغّره",
        "تصميم للموبايل وبعدين توسّعه",
        "تصميمين منفصلين"
      ],
      "a": 1,
      "why": "الموبايل أولًا بيخليك تبني الأساس بأقل مساحة، والتوسيع بيبقى إضافات بسيطة."
    },
    {
      "q": "إيه الفرق بين justify-content وalign-items؟",
      "opts": [
        "justify للمحور الأساسي وalign للمحور التاني",
        "العكس",
        "زي بعض"
      ],
      "a": 0,
      "why": "في صف أفقي: justify بتوزّع أفقي وalign بتحاذي رأسي."
    },
    {
      "q": "الصور بتطلع برة الصندوق على الموبايل. إيه الحل؟",
      "opts": [
        "max-width: 100% على الصور",
        "تصغير الصفحة",
        "إخفاء الصور"
      ],
      "a": 0,
      "why": "max-width: 100% بتخلي الصورة تتصغّر مع الصندوق من غير ما تتشوه."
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
