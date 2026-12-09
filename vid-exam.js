/* الامتحان النهائي — كورس مونتاج الفيديو */
(function () {
  'use strict';
  var N = 12;          /* عدد الأسئلة في المحاولة */
  var PASS = 9;       /* النجاح من ٢٠ */
  var EXAM_LESSON = 699;
  var LEVELS = 12;
  var FIRST = 601;

  var BANK = [
    {
      "q": "المونتاج في الأساس إيه؟",
      "opts": [
        "مؤثرات بصرية",
        "اختيار وترتيب: إيه يتشال وإيه يفضل وبأي ترتيب",
        "برنامج غالي"
      ],
      "a": 1,
      "why": "المونتاج قرارات اختيار وترتيب، والبرنامج مجرد أداة بتنفّذها."
    },
    {
      "q": "أحسن بداية للمبتدئ؟",
      "opts": [
        "برنامج واحد مجاني وخمس أدوات",
        "برنامجين مع بعض",
        "أدوات احترافية معقدة"
      ],
      "a": 0,
      "why": "برنامج واحد بيمنع التشتت، والباقي بيتعلم لما الشغل يطلبه."
    },
    {
      "q": "قبل ما تفتح البرنامج، إيه أول حاجة تحددها؟",
      "opts": [
        "الموسيقى",
        "جملة واحدة بتقول المقطع بيقول إيه",
        "الفلاتر"
      ],
      "a": 1,
      "why": "الجملة دي هي اللي بتقرر بيها كل لقطة تفضل ولا تتشال."
    },
    {
      "q": "ليه بنرتّب مجلدات المشروع قبل البداية؟",
      "opts": [
        "عشان الشكل",
        "عشان البرنامج يلاقي الملفات ومتضيعش وقت",
        "عشان المساحة"
      ],
      "a": 1,
      "why": "المشروع اللي ملفاته مبعثرة بيتعطّل وانت بتدوّر على كل مقطع."
    },
    {
      "q": "النص اللي عايزه يظهر فوق الفيديو بيتحط فين؟",
      "opts": [
        "في نفس المسار",
        "في مسار أعلى",
        "في مسار تحت"
      ],
      "a": 1,
      "why": "المسارات زي الطبقات: اللي فوق بيظهر فوق اللي تحت."
    },
    {
      "q": "إيه فايدة الخمس اختصارات الأساسية؟",
      "opts": [
        "شكل أحلى",
        "سرعة في الشغل بدل الماوس",
        "جودة أعلى"
      ],
      "a": 1,
      "why": "الاختصارات بتوفر أغلب وقت التنقل، والباقي رفاهية."
    },
    {
      "q": "المشروع ٣٠ إطار في الثانية معناه إيه؟",
      "opts": [
        "٣٠ لقطة في الثانية",
        "كل ثانية فيها ٣٠ صورة، فالتحريك الدقيق بالإطارات",
        "٣٠ دقيقة"
      ],
      "a": 1,
      "why": "الزمن بيتقاس بالإطارات، وده اللي بيفرق في دقة الحركة."
    },
    {
      "q": "ليه بنحفظ نسخة بتاريخ كل مرحلة؟",
      "opts": [
        "عشان الحجم",
        "عشان ترجع لنسخة سليمة لو حصل خطأ",
        "عشان النشر"
      ],
      "a": 1,
      "why": "النسخ المرحلية بتحميك من إعادة يوم شغل كامل."
    },
    {
      "q": "إيه أهم مهارة في المونتاج؟",
      "opts": [
        "المؤثرات",
        "القص: تشيل الزيادة",
        "التصدير"
      ],
      "a": 1,
      "why": "أغلب الشغل قص، والقص الصح بيفرق أكتر من أي مؤثر."
    },
    {
      "q": "أحسن مكان للقطع؟",
      "opts": [
        "في نص الكلمة",
        "عند نهاية الجملة أو السكتة",
        "في أي مكان"
      ],
      "a": 1,
      "why": "القطع على الصوت بيمنع الإحساس بالاقتطاع."
    },
    {
      "q": "الانتقال الافتراضي والأقوى؟",
      "opts": [
        "التلاشي",
        "القطع المباشر",
        "الدوران"
      ],
      "a": 1,
      "why": "القطع المباشر هو الأكتر استخدامًا في الشغل الاحترافي."
    },
    {
      "q": "ليه نجرب ترتيب مختلف لنفس اللقطات؟",
      "opts": [
        "عشان الوقت",
        "لأن الترتيب بيغيّر الإحساس والمعنى",
        "عشان المؤثرات"
      ],
      "a": 1,
      "why": "نفس اللقطات بترتيب مختلف بتقول حاجة مختلفة."
    },
    {
      "q": "إيه أهم حاجة في الصوت؟",
      "opts": [
        "الموسيقى",
        "وضوح الكلام",
        "الصدى"
      ],
      "a": 1,
      "why": "الكلام الواضح هو الأساس، والموسيقى بتخدمه مش بتغطيه."
    },
    {
      "q": "تقليل الضوضاء بمستوى عالي بيعمل إيه؟",
      "opts": [
        "ينضف أكتر",
        "بيخلي الصوت معدني ومزيف",
        "بيكبر الصوت"
      ],
      "a": 1,
      "why": "التقليل الزيادة بيشيل تفاصيل الصوت الطبيعي، فبيبان صناعي."
    },
    {
      "q": "ليه بنسجّل التعليق في أوضة فيها ستارة وسرير؟",
      "opts": [
        "عشان الدفا",
        "لأن الحاجات دي بتقلل الصدى",
        "عشان الصوت أعلى"
      ],
      "a": 1,
      "why": "الأثاث والمفروشات بتمتص الصدى، فالصوت بيطلع أنضف."
    },
    {
      "q": "الصمت في المقطع وظيفته إيه؟",
      "opts": [
        "غلط دايماً",
        "بيخلي الجملة المهمة توصل أقوى",
        "بيوفر وقت"
      ],
      "a": 1,
      "why": "الصمت أداة إيقاع، مش فراغ لازم يتملى."
    },
    {
      "q": "الفرق بين التصحيح والتدرّج؟",
      "opts": [
        "مفيش فرق",
        "التصحيح بيصلّح، والتدرّج بيضيف إحساس",
        "التدرّج أسرع"
      ],
      "a": 1,
      "why": "صحّح الأول لحد ما الصورة تبان طبيعية، وبعدها ضيف الإحساس."
    },
    {
      "q": "إيه أول حاجة تظبطها في الألوان؟",
      "opts": [
        "التباين",
        "التوازن الأبيض",
        "الفلاتر"
      ],
      "a": 1,
      "why": "من غير توازن أبيض صح، أي تعديل تاني هيتحسب على لون غلط."
    },
    {
      "q": "ليه لون الجلد مهم؟",
      "opts": [
        "لأنه أصعب حاجة",
        "لأن العين بتعرفه فورًا وبتلاحظ أي خلل",
        "لأنه بيأثر على الصوت"
      ],
      "a": 1,
      "why": "لون الجلد هو المرجع اللي المشاهد بيحس بيه بالخطأ حتى لو مش عارف سببه."
    },
    {
      "q": "إزاي توحّد اللقطات من نفس المكان؟",
      "opts": [
        "تعيد التعديل لكل لقطة",
        "تنسخ التعديل وتظبط الفروق الصغيرة",
        "تسيبها زي ما هي"
      ],
      "a": 1,
      "why": "نسخ التعديل بيوحّد الأساس، والتظبيط الصغير بيعالج الفروق."
    },
    {
      "q": "إزاي تتأكد إن النص مقروء؟",
      "opts": [
        "تشوفه على شاشة الكمبيوتر بس",
        "تشوفه على شاشة موبايل",
        "تكبّر الخط أوي"
      ],
      "a": 1,
      "why": "أغلب المشاهدين على الموبايل، فالاختبار الحقيقي هناك."
    },
    {
      "q": "كام كلمة في سطر النص تقريبًا؟",
      "opts": [
        "٤ لـ٧",
        "١٥",
        "كلمة واحدة"
      ],
      "a": 0,
      "why": "السطر القصير بيتقري بسرعة من غير ما يشغل المشاهد."
    },
    {
      "q": "الحركة الكبيرة في النص أثرها إيه؟",
      "opts": [
        "بتخلي المقطع احترافي",
        "بتشتت وبتخلي المشاهد يركز على الحركة",
        "بتسرّع التحميل"
      ],
      "a": 1,
      "why": "الحركة البسيطة بتخدم القراية، والكبيرة بتشتت."
    },
    {
      "q": "إمتى النص يبقى زيادة؟",
      "opts": [
        "لما يكرر اللي الصوت بيقوله بالظبط",
        "لما يكون قصير",
        "لما يكون بلون واضح"
      ],
      "a": 0,
      "why": "التكرار بين الصوت والنص بيشتت بدل ما يأكد."
    },
    {
      "q": "الإيقاع بيتحكم فيه إيه؟",
      "opts": [
        "طول اللقطات وقوة اللحظات",
        "دقة التصدير",
        "حجم الملف"
      ],
      "a": 0,
      "why": "طول كل لقطة وتباين السرعة هو اللي بيبني إحساس الإيقاع."
    },
    {
      "q": "القطع على كل ضربة موسيقى بيعمل إيه؟",
      "opts": [
        "إيقاع قوي دايماً",
        "إحساس آلي ومتعب",
        "بيحسّن الصوت"
      ],
      "a": 1,
      "why": "القطع المهم بس هو اللي بيدي قوة، والباقي بيتنفس."
    },
    {
      "q": "إزاي تعرف اللحظة اللي محتاجة قص؟",
      "opts": [
        "بالمشاهدة الكاملة من غير توقف",
        "بحساب الطول",
        "برأي حد تاني بس"
      ],
      "a": 0,
      "why": "إحساسك بالملل وقت المشاهدة هو أدق مؤشر."
    },
    {
      "q": "التباين في الإيقاع معناه إيه؟",
      "opts": [
        "كل اللقطات سريعة",
        "هادي وسريع بالتناوب",
        "كل اللقطات بطيئة"
      ],
      "a": 1,
      "why": "التباين هو اللي بيخلي السريع يبان سريع."
    },
    {
      "q": "الكيفريم بيعمل إيه؟",
      "opts": [
        "بيقص المقطع",
        "بيحدد قيمة خاصية في وقت معين فبتتحرك بينهم",
        "بيصدّر"
      ],
      "a": 1,
      "why": "كيفريمين بينهم حركة: الحجم أو الموضع أو الشفافية."
    },
    {
      "q": "التكبير البطيء المناسب؟",
      "opts": [
        "١٠٠٪ لـ١٥٠٪ في ثانية",
        "١٠٠٪ لـ١١٠٪ في ٥ ثواني",
        "من غير حركة"
      ],
      "a": 1,
      "why": "الحركة البطيئة المحسوبة بتبان طبيعية، والسريعة بتبان إعلان مزعج."
    },
    {
      "q": "منحنى السرعة بيعمل إيه؟",
      "opts": [
        "بيبطّأ المقطع",
        "بيخلي الحركة تبدأ وتخلص بهدوء",
        "بيغيّر اللون"
      ],
      "a": 1,
      "why": "ease in / ease out بيشيل الإحساس الميكانيكي من الحركة."
    },
    {
      "q": "تكبير لقطة صغيرة كتير بيعمل إيه؟",
      "opts": [
        "بيحسّن الجودة",
        "بيقلل الجودة وبيبان مشوش",
        "مفيش أثر"
      ],
      "a": 1,
      "why": "التكبير الزيادة بيكشف قلة الدقة، فخليك في حدود بسيطة."
    },
    {
      "q": "قالب المشروع بيفيد في إيه؟",
      "opts": [
        "بيحسّن الجودة",
        "بيوفر تظبيط نفس الإعدادات كل مرة",
        "بيقلل الحجم"
      ],
      "a": 1,
      "why": "القالب بيبدأ المشروع منظم: مقاس، مسارات، ونمط نص."
    },
    {
      "q": "مكتبة العناصر هي إيه؟",
      "opts": [
        "مقاطع جاهزة للنشر",
        "لوجو وخاتمة وموسيقى بتحتاجها كل مرة",
        "فلاتر"
      ],
      "a": 1,
      "why": "المكتبة بتجمع اللي بتستخدمه كتير عشان تستورد منه في أي مشروع."
    },
    {
      "q": "ليه نفصل مراحل الشغل؟",
      "opts": [
        "عشان التركيز وسرعة كل مرحلة",
        "عشان البرنامج يشتغل أسرع",
        "عشان الصوت"
      ],
      "a": 0,
      "why": "التنقل بين المهام بيضيّع التركيز، والمرحلة الكاملة أسرع."
    },
    {
      "q": "البروسيت بيفيد في إيه؟",
      "opts": [
        "تطبيق تعديل محفوظ بضغطة",
        "تصدير أسرع",
        "تقليل المساحة"
      ],
      "a": 0,
      "why": "البروسيت بيحفظ إعدادات عجبتك وتطبقها بعد كده بسرعة."
    },
    {
      "q": "أنسب صيغة للنشر على أغلب المنصات؟",
      "opts": [
        "MP4 بترميز H.264",
        "AVI",
        "GIF"
      ],
      "a": 0,
      "why": "MP4/H.264 هو المعيار اللي كل المنصات بتقبله بحجم معقول."
    },
    {
      "q": "معدل الإطارات في التصدير لازم يكون إيه؟",
      "opts": [
        "زي التصوير",
        "دايماً ٦٠",
        "دايماً ٢٤"
      ],
      "a": 0,
      "why": "اختلاف المعدل بيسبب تقطيع في الحركة."
    },
    {
      "q": "ليه نختبر النسخة النهائية على الموبايل؟",
      "opts": [
        "عشان الحجم",
        "لأن أغلب المشاهدين هيشوفوها هناك",
        "عشان الصوت"
      ],
      "a": 1,
      "why": "المشاكل في الألوان والصوت بتبان على الشاشات الصغيرة."
    },
    {
      "q": "إزاي تمنع نشر نسخة قديمة بالغلط؟",
      "opts": [
        "تسمية واضحة فيها التاريخ والنسخة",
        "تسيبه باسم final",
        "تحفظ نسخة واحدة"
      ],
      "a": 0,
      "why": "التسمية المنظمة بتمنع اللبس بين النسخ."
    },
    {
      "q": "إيه اللي بيخلي المشاهد يكمّل للآخر؟",
      "opts": [
        "مؤثرات كتير",
        "سبب واضح: سؤال أو نتيجة بيتابعها",
        "طول المقطع"
      ],
      "a": 1,
      "why": "الفضول المبني على وعد واضح هو اللي بيمسك المشاهد."
    },
    {
      "q": "أول ٣ ثواني المفروض فيها إيه؟",
      "opts": [
        "مقدمة تحضيرية",
        "أقوى لحظة أو أوضح جملة",
        "شعار"
      ],
      "a": 1,
      "why": "الخطاف في الأول هو اللي بيقرر هل المشاهد هيكمل."
    },
    {
      "q": "التشويق اللي بيكدب نتيجته؟",
      "opts": [
        "مفيد للمشاهدات",
        "بيخسر ثقة المشاهد على المدى الطويل",
        "مفيش مشكلة"
      ],
      "a": 1,
      "why": "الوعد لازم يتحقق، وإلا المشاهد مش هيكمل معاك تاني."
    },
    {
      "q": "طول المقطع الصح بيتحدد بإيه؟",
      "opts": [
        "برقم ثابت",
        "بالمحتوى: لما المعلومة تخلص",
        "بالموسيقى"
      ],
      "a": 1,
      "why": "التطويل بيضر، والمحتوى هو اللي بيحدد الطول."
    },
    {
      "q": "إيه أنسب ترتيب لمراحل المشروع؟",
      "opts": [
        "تصدير ثم قص",
        "فكرة، قص خشن، قص ناعم، صوت، نص، ألوان، تصدير",
        "ألوان ثم فكرة"
      ],
      "a": 1,
      "why": "الترتيب بيمنع إعادة الشغل، وكل مرحلة بتبني على اللي قبلها."
    },
    {
      "q": "لو مرحلة خدت وقت أكتر من ضعف المحدد؟",
      "opts": [
        "تكمل لحد الكمال",
        "تسيبها وكمّل وارجع بعدين",
        "تمسح الشغل"
      ],
      "a": 1,
      "why": "الإنهاء أهم من الكمال في مرحلة واحدة."
    },
    {
      "q": "إيه أهم حاجة بعد النشر؟",
      "opts": [
        "عدد المشاهدات",
        "مراجعة المقطع بعد يوم وكتابة تلات تعديلات",
        "مسح المشروع"
      ],
      "a": 1,
      "why": "المراجعة هي اللي بتحوّل كل مشروع لتحسن حقيقي."
    },
    {
      "q": "إزاي تبني مهارة المونتاج؟",
      "opts": [
        "مشروع واحد مثالي",
        "مشروع كل أسبوع بموعد ثابت",
        "مشاهدة دروس بس"
      ],
      "a": 1,
      "why": "التكرار المستمر بيغلب الشغل المثالي اللي بيحصل مرة في الشهر."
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
      (passed ? 'مبروك، نجحت في امتحان مونتاج الفيديو! 🎉' : 'محتاج ' + arNum(PASS) + ' صح عشان تنجح. شوف التفسير تحت كل سؤال، وجرّب تاني — المحاولات مفتوحة.');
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
          var d = first - 600; var link = 'vid-' + (d < 10 ? '0' + d : d) + '.html';
          gate('<p>امتحان مونتاج الفيديو بيفتح بعد ما تخلّص الـ' + arNum(LEVELS) + ' مستوى كلهم. باقي عندك ' + arNum(missing.length) +
               ' مستوى، وأول واحد ناقص هو المستوى ' + arNum(first) + '.</p><a class="btn g" href="' + link + '">روح للمستوى ' + arNum(first - 600) + '</a>');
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
