/* الامتحان النهائي — كورس الرسم الرقمي */
(function () {
  'use strict';
  var N = 12;          /* عدد الأسئلة في المحاولة */
  var PASS = 9;       /* النجاح من ٢٠ */
  var EXAM_LESSON = 599;
  var LEVELS = 12;
  var FIRST = 501;

  var BANK = [
    {
      "q": "الرسم الحر (اللي بيتعمل بالفرشاة) بيتحفظ بأي طريقة؟",
      "opts": [
        "خطوط (vector)",
        "نقط (raster)",
        "نصوص"
      ],
      "a": 1,
      "why": "الرسم الحر نقط: شبكة مربعات ملونة، ولو كبّرت كتير بتشوف المربعات."
    },
    {
      "q": "إيه أنسب طريقة تبدأ بيها الرسم الرقمي؟",
      "opts": [
        "برنامج واحد وخمس أدوات",
        "عشرة برامج ومئات الفرش",
        "شراء تابلت غالي"
      ],
      "a": 0,
      "why": "برنامج واحد وخمس أدوات بيعملوا ٩٠٪ من الشغل، والباقي بيتعلم مع الوقت."
    },
    {
      "q": "الرسم الحلو بيعتمد على إيه أساسًا؟",
      "opts": [
        "نوع الجهاز",
        "الأساسيات: الشكل والنسبة والقيمة والتكوين",
        "الفرشاة الغالية"
      ],
      "a": 1,
      "why": "الأساسيات هي اللي بتخلي الرسمة حلوة، على ورق أو على شاشة."
    },
    {
      "q": "إيه أول تمرين مفيد للمبتدئ؟",
      "opts": [
        "رسم بورتريه كامل",
        "رسم كوباية بخط متصل واحد",
        "تلوين رسمة جاهزة"
      ],
      "a": 1,
      "why": "تمرين بسيط بيوريك مستوى يدك وبيبقى مرجع تقيس بيه تقدمك."
    },
    {
      "q": "لو هتطبع الرسمة، الدقة المناسبة كام؟",
      "opts": [
        "٧٢ نقطة في البوصة",
        "٣٠٠ نقطة في البوصة",
        "١٥٠"
      ],
      "a": 1,
      "why": "الطباعة محتاجة ٣٠٠ نقطة في البوصة عشان التفاصيل تطلع واضحة."
    },
    {
      "q": "إيه فايدة الطبقات؟",
      "opts": [
        "بتسرّع النت",
        "بتخليك تعدّل جزء من غير ما تلمس الباقي",
        "بتكبّر الصورة"
      ],
      "a": 1,
      "why": "كل طبقة ورقة شفافة مستقلة، فتعدّل وتخفي وتشيل من غير ما تخرب الباقي."
    },
    {
      "q": "وضع الطبقة Multiply بيستخدم في إيه؟",
      "opts": [
        "الإضاءة",
        "الظل",
        "النصوص"
      ],
      "a": 1,
      "why": "Multiply بتغمّق، فهي الأداة الطبيعية للظل. الإضاءة بـScreen."
    },
    {
      "q": "ليه نحفظ بصيغة المشروع مش صورة مسطّحة بس؟",
      "opts": [
        "عشان الحجم أصغر",
        "عشان الطبقات تفضل موجودة وتقدر تعدّل",
        "عشان الألوان أحلى"
      ],
      "a": 1,
      "why": "الصيغة المسطّحة بتدمج كل حاجة، ووقتها أي تعديل معناه إعادة الشغل."
    },
    {
      "q": "الفرشاة الناعمة الشفافة مناسبة لإيه؟",
      "opts": [
        "الخطوط النهائية",
        "التدرج والظل",
        "الكتابة"
      ],
      "a": 1,
      "why": "الخطوط محتاجة فرشاة صلبة بشفافية كاملة، والتدرج محتاج نعومة."
    },
    {
      "q": "ليه نبدأ الأشكال الأساسية قبل التفاصيل؟",
      "opts": [
        "عشان الشكل يبان أسرع",
        "عشان النسب تبقى صح قبل أي تفصيلة",
        "عشان الألوان"
      ],
      "a": 1,
      "why": "لو النسب غلط، مفيش تفصيل هينقذ الرسمة، والتصحيح بيبقى أصعب بكتير."
    },
    {
      "q": "الخط المتردد اللي بيترسم على مراحل بيطلع إيه؟",
      "opts": [
        "أقوى",
        "متقطع وضعيف",
        "أرفع بس"
      ],
      "a": 1,
      "why": "الخط محتاج ضربة واحدة واثقة من الكتف، والتراجع أسرع من التصليح فوق الخط."
    },
    {
      "q": "إيه أسرع طريقة تصلّح خط غلط؟",
      "opts": [
        "ترسم خط تاني فوقه",
        "تمسحه وترسمه من جديد",
        "تخفيه بلون"
      ],
      "a": 1,
      "why": "الخطوط المتراكمة بتبان في الآخر، والمسح وإعادة الرسم أنضف وأسرع."
    },
    {
      "q": "الرسمة شكلها مسطّح. إيه أول حاجة تصلّحها؟",
      "opts": [
        "الألوان",
        "القيم (الفاتح والغامق)",
        "حجم الفرشاة"
      ],
      "a": 1,
      "why": "لو القيم مش متوزعة، الشكل مش بيبان مجسّم مهما لوّنت."
    },
    {
      "q": "الظل المحيط اللي تحت الجسم بيعمل إيه؟",
      "opts": [
        "بيخلي الجسم يبان طاير",
        "بيثبت الجسم في المكان",
        "بيغيّر اللون"
      ],
      "a": 1,
      "why": "الظل الأرضي هو اللي بيربط الشكل بالأرض."
    },
    {
      "q": "الظل الصح لونه إيه؟",
      "opts": [
        "أسود صريح",
        "لون أغمق وأبرد من اللون الأساسي",
        "أبيض"
      ],
      "a": 1,
      "why": "الأسود بيخنق اللون، والظل الطبيعي أغمق وأبرد وفيه ضوء مرتد خفيف."
    },
    {
      "q": "إيه أنسب طريقة تبني بيها الظل؟",
      "opts": [
        "غامق مرة واحدة",
        "طبقات خفيفة بشفافية قليلة",
        "فرشاة صلبة ١٠٠٪"
      ],
      "a": 1,
      "why": "البناء التدريجي بيتحكم فيه، والغامق مرة واحدة صعب يتصلّح."
    },
    {
      "q": "لوحة من تلات ألوان، إيه أنسب نسبة؟",
      "opts": [
        "٧٠ / ٢٥ / ٥",
        "٣٣ / ٣٣ / ٣٣",
        "٥٠ / ٥٠ / ٠"
      ],
      "a": 0,
      "why": "لون أساسي مسيطر، ولون تاني، ولون صغير للتباين. النسبة هي اللي بتخلي اللوحة متوازنة."
    },
    {
      "q": "إزاي تعمل ظل بلون أحمر؟",
      "opts": [
        "أسود",
        "أحمر غامق بلمسة بنفسجي",
        "أبيض"
      ],
      "a": 1,
      "why": "الظل الملوّن أغمق وأبرد من الأساسي، وده اللي بيدي إحساس طبيعي."
    },
    {
      "q": "طبقة Screen بتستخدم في إيه؟",
      "opts": [
        "الظل",
        "الإضاءة",
        "المسح"
      ],
      "a": 1,
      "why": "Screen بتفتّح، فهي مناسبة للنور واللمسات الدافية."
    },
    {
      "q": "إيه اللي بيدي إحساس بالواقع في التلوين؟",
      "opts": [
        "لون واحد مسطّح",
        "تنوع بسيط في درجة اللون جوه نفس المساحة",
        "تدرج رمادي فوق اللون"
      ],
      "a": 1,
      "why": "البشرة والحيطة والشجر كلهم فيهم اختلاف درجات، مش لون واحد ثابت."
    },
    {
      "q": "العينين بتتحط فين في الوش؟",
      "opts": [
        "فوق خالص",
        "في نص الوش بالظبط",
        "تحت الأنف"
      ],
      "a": 1,
      "why": "خط نص الوش هو مكان العينين، وده أشهر تصحيح للمبتدئين."
    },
    {
      "q": "المسافة بين العينين قد إيه؟",
      "opts": [
        "عرض عين واحدة",
        "عرض تلات عيون",
        "نص عين"
      ],
      "a": 0,
      "why": "المسافة بين العينين حوالي عرض عين واحدة."
    },
    {
      "q": "الأذن بتمتد من فين لفين؟",
      "opts": [
        "من خط الشعر للذقن",
        "من مستوى العين لمستوى الأنف",
        "من الفم للذقن"
      ],
      "a": 1,
      "why": "الأذن بتبدأ عند مستوى العين وتنتهي عند مستوى الأنف تقريبًا."
    },
    {
      "q": "ليه بنضيف خط الفك؟",
      "opts": [
        "لتلوين الوش",
        "لأن الجمجمة دايرة لكن الوش مش دايرة",
        "لتكبير الراس"
      ],
      "a": 1,
      "why": "خط الفك من الأذن للذقن هو اللي بيدي شكل الوش الحقيقي بدل الدايرة."
    },
    {
      "q": "طول الجسم البالغ العادي كام راس تقريبًا؟",
      "opts": [
        "٤",
        "٧ ونص",
        "١٢"
      ],
      "a": 1,
      "why": "نسب الجسم البالغ حوالي ٧ ونص راس، وده بيختلف شوية بين الناس."
    },
    {
      "q": "إيه أول حاجة ترسمها في الوضعية؟",
      "opts": [
        "التفاصيل",
        "خط الحركة",
        "الملابس"
      ],
      "a": 1,
      "why": "خط الحركة المنحني هو اللي بيدي إحساس بالحركة، والباقي بيتبني عليه."
    },
    {
      "q": "تمرين الوضعية السريع (٣٠ ثانية) بيفيد في إيه؟",
      "opts": [
        "إنهاء الرسمة",
        "بناء إحساس بالحركة والكتل بسرعة",
        "التلوين"
      ],
      "a": 1,
      "why": "التمرين السريع بيمنعك من التفاصيل وبيخليك تركز على الحركة والنسب."
    },
    {
      "q": "الكوع بيقعد فين؟",
      "opts": [
        "عند البطن",
        "عند آخر القفص الصدري",
        "عند الرقبة"
      ],
      "a": 1,
      "why": "الكوع قريب من آخر القفص الصدري، والرسغ عند منتصف الفخذ تقريبًا."
    },
    {
      "q": "استخدام المراجع في الرسم حكمه إيه؟",
      "opts": [
        "غش",
        "أداة تعلم عادية بيستخدمها المحترفين",
        "ممنوع قانونًا"
      ],
      "a": 1,
      "why": "كل الرسامين بيستخدموا مراجع. المشكلة في النسخ من غير فهم، مش في المرجع."
    },
    {
      "q": "إيه الخطوة اللي بتفرق بين النسخ والدراسة؟",
      "opts": [
        "الرسم بسرعة",
        "فهم الكتل والنسب قبل التفاصيل",
        "استخدام فرشاة ناعمة"
      ],
      "a": 1,
      "why": "لما تختصر لكتل وتتحقق من النسب، انت بتفهم البنية بدل ما تنقل خطوط."
    },
    {
      "q": "الرسم من الحياة أحسن من الصورة في إيه؟",
      "opts": [
        "أسرع",
        "بيديك إحساس بالعمق وتفاصيل الصورة بتضيّعها",
        "أسهل"
      ],
      "a": 1,
      "why": "العين بتشوف العمق اللي الكاميرا بتضغطة، فالتعلم أسرع حتى لو النتيجة أبسط."
    },
    {
      "q": "مرجع من النت وعايز تنشر الرسمة، تعمل إيه؟",
      "opts": [
        "تنشر عادي",
        "تستخدم مرجع مسموح بيه أو صورة من تصويرك",
        "تنشر وتكتب إنه مرجع"
      ],
      "a": 1,
      "why": "الاستخدام للتعلم مش للنشر، وحقوق الصور لازم تتحترم."
    },
    {
      "q": "القناع (mask) بيعمل إيه؟",
      "opts": [
        "بيمسح نهائي",
        "بيخفي جزء من الطبقة من غير مسح",
        "بيلوّن"
      ],
      "a": 1,
      "why": "القناع بيخفي ويظهر في أي وقت، والممحاة بتشيل نهائي."
    },
    {
      "q": "إمتى تدمج الطبقات؟",
      "opts": [
        "في أول الشغل",
        "في الآخر خالص",
        "بعد كل خط"
      ],
      "a": 1,
      "why": "الدمج بيمنع التعديل، فبيتعمل في النهاية أو على نسخة."
    },
    {
      "q": "إيه فايدة مجموعات الطبقات؟",
      "opts": [
        "بتخفي وتظبط مجموعة كاملة مرة واحدة",
        "بتزوّد الجودة",
        "بتقلل الحجم"
      ],
      "a": 0,
      "why": "المجموعة بتخليك تتحكم في جزء كامل من الشغل بضغطة."
    },
    {
      "q": "طبقة تعديل (adjustment) أحسن من التعديل المباشر ليه؟",
      "opts": [
        "أسرع",
        "قابلة للشيل والرجوع في أي وقت",
        "بتشتغل لوحدها"
      ],
      "a": 1,
      "why": "التعديل غير المدمّر بيسيب الأصل زي ما هو، فتغيّر رأيك من غير خسارة."
    },
    {
      "q": "قاعدة التلت بتقول حط نقطة التركيز فين؟",
      "opts": [
        "في النص بالظبط",
        "على خط من خطوط التلت أو تقاطع بينهم",
        "في الركن"
      ],
      "a": 1,
      "why": "النص بالظبط بيدي إحساس ساكن، وخطوط التلت بتدي توازن."
    },
    {
      "q": "الخطوط القائدة وظيفتها إيه؟",
      "opts": [
        "تزيين الرسمة",
        "توجيه عين المشاهد للنقطة المهمة",
        "تقسيم الكادر"
      ],
      "a": 1,
      "why": "الخطوط القائدة بتوصل العين للنقطة الأساسية من غير ما المشاهد يتوه."
    },
    {
      "q": "إزاي تختبر التكوين؟",
      "opts": [
        "تكبّر الرسمة",
        "تصغّرها وتشوف لو الشكل العام مفهوم",
        "تحوّلها أبيض وأسود"
      ],
      "a": 1,
      "why": "الصورة الصغيرة بتوريك الشكل العام، ولو مش مفهوم يبقى التكوين محتاج تعديل."
    },
    {
      "q": "الفراغ في التكوين وظيفته إيه؟",
      "opts": [
        "ملء الكادر",
        "إعطاء العين راحة وإبراز العنصر",
        "تقليل الوقت"
      ],
      "a": 1,
      "why": "الفراغ بيمنع الزحمة وبيخلي العنصر الأساسي يبان."
    },
    {
      "q": "الخط التخين بيتحط فين؟",
      "opts": [
        "في النور",
        "في الظل والأجزاء اللي تحت",
        "في النص"
      ],
      "a": 1,
      "why": "سماكة الخط بتوصف الوزن والإضاءة: تخين في الظل، رفيع في النور."
    },
    {
      "q": "إزاي ترسم خط واثق؟",
      "opts": [
        "ضربات صغيرة متتالية",
        "ضربة واحدة من الكتف",
        "بالممحاة بعدين"
      ],
      "a": 1,
      "why": "الحركة من الكتف بتدي خط متصل، والضربات الصغيرة بتطلع متقطعة."
    },
    {
      "q": "التبسيط في الخطوط معناه إيه؟",
      "opts": [
        "نقص مهارة",
        "مهارة: وصف الشكل بأقل خطوط",
        "إهمال"
      ],
      "a": 1,
      "why": "التبسيط اختيار واعي، وهو اللي بيفرق بين رسمة نظيفة ومزحومة."
    },
    {
      "q": "إزاي يتكوّن أسلوبك؟",
      "opts": [
        "بالبحث عنه",
        "بتكرار اختياراتك في الشغل",
        "بتقليد رسام واحد بالظبط"
      ],
      "a": 1,
      "why": "الأسلوب نتيجة طبيعية لتكرار قرارات زي سماكة الخط وطريقة التظليل."
    },
    {
      "q": "إيه أنسب ترتيب للمراحل؟",
      "opts": [
        "تلوين ثم اسكتش",
        "تكوين ثم اسكتش ثم خطوط ثم لون ثم ظل ثم إضاءة",
        "خطوط ثم تكوين"
      ],
      "a": 1,
      "why": "الترتيب بيمنع إعادة الشغل، وكل مرحلة بتبني على اللي قبلها."
    },
    {
      "q": "لو مرحلة خدت وقت أكتر من ضعف المحدد، تعمل إيه؟",
      "opts": [
        "تكمل لحد ما تخلص",
        "تسيبها وكمّل وارجع بعدين",
        "تمسح الشغل"
      ],
      "a": 1,
      "why": "الإنهاء أهم من الكمال في مرحلة واحدة، والرجوع بعدين أسهل من التوقف."
    },
    {
      "q": "إمتى تصدّر PNG؟",
      "opts": [
        "لما تحتاج خلفية شفافة",
        "لما تحتاج حجم صغير جدًا",
        "لما تطبع"
      ],
      "a": 0,
      "why": "PNG بيدعم الشفافية، وJPG أحسن لو الحجم أهم من الشفافية."
    },
    {
      "q": "إيه أهم حاجة تعملها بعد ما تخلص الرسمة؟",
      "opts": [
        "تنشرها وخلاص",
        "تقارنها بأول رسمة وتكتب ملاحظات",
        "تمسحها"
      ],
      "a": 1,
      "why": "المقارنة بتوريك تقدمك، والملاحظات بتمنعك تعيد نفس الأخطاء."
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
      (passed ? 'مبروك، نجحت في امتحان الرسم الرقمي! 🎉' : 'محتاج ' + arNum(PASS) + ' صح عشان تنجح. شوف التفسير تحت كل سؤال، وجرّب تاني — المحاولات مفتوحة.');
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
          var d = first - 500; var link = 'art-' + (d < 10 ? '0' + d : d) + '.html';
          gate('<p>امتحان الرسم الرقمي بيفتح بعد ما تخلّص الـ' + arNum(LEVELS) + ' مستوى كلهم. باقي عندك ' + arNum(missing.length) +
               ' مستوى، وأول واحد ناقص هو المستوى ' + arNum(first) + '.</p><a class="btn g" href="' + link + '">روح للمستوى ' + arNum(first - 500) + '</a>');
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
