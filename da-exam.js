/* الامتحان النهائي — كورس تحليل البيانات من الصفر */
(function () {
  'use strict';
  var N = 20;          /* عدد الأسئلة في المحاولة */
  var PASS = 15;       /* النجاح من ٢٠ */
  var EXAM_LESSON = 199;
  var LEVELS = 30;
  var FIRST = 101;

  var BANK = [
    { q: 'أول حاجة تعملها قبل ما تفتح ملف البيانات إيه؟', opts: ['تفتح Excel وتشوف الأرقام', 'تكتب السؤال والقرار اللي محتاجه', 'تعمل رسم بياني على طول'], a: 1, why: 'من غير سؤال وقرار، أي رقم بيبقى رقم على الشاشة. السؤال الأول، وبعده الملف.' },
    { q: 'المتوسط الحسابي بيتأثر بالقيم المتطرفة إزاي؟', opts: ['بيتحرك معاها بشدة', 'مش بيتأثر خالص', 'بيبقى أصغر دايمًا'], a: 0, why: 'المتوسط بيجمع كل القيم ويقسم، فقيمة واحدة كبيرة أو صغيرة بتسحبه. الوسيط هو اللي بيقاوم.' },
    { q: 'بيانات فيها قيمة متطرفة واحدة. أنهي مقياس يوصّف «الوضع الطبيعي» أحسن؟', opts: ['المتوسط', 'الوسيط', 'المجموع'], a: 1, why: 'الوسيط هو الرقم اللي في النص، فالقيمة الشاذة مش بتحرّكه زي المتوسط.' },
    { q: 'المنوال (mode) بيفيد أكتر إمتى؟', opts: ['لما البيانات فئات أو أسماء مش أرقام', 'لما الأرقام كلها متساوية', 'لما عندك قيم متطرفة'], a: 0, why: 'المنوال هو القيمة الأكثر تكرارًا، فبيبان في الفئات (زي أكثر فرع أو أكثر منتج) مش في الأرقام المتصلة.' },
    { q: 'الانحراف المعياري بيقيس إيه؟', opts: ['قد إيه الأرقام متفرقة حوالين المتوسط', 'أكبر رقم في العمود', 'عدد الصفوف'], a: 0, why: 'التشتت: متوسط بُعد الأرقام عن المتوسط. متوسطين زي بعض وانحرافين مختلفين = قصتين مختلفين.' },
    { q: 'مجموعة A متوسطها ٥٠ وانحرافها ٢، ومجموعة B متوسطها ٥٠ وانحرافها ٢٠. الفرق إيه؟', opts: ['B أرقامها متفرقة أكتر', 'A أعلى في المتوسط', 'مفيش فرق'], a: 0, why: 'نفس المتوسط، تشتت مختلف. B فيها أرقام بعيدة كتير، فالقرار عليها محتاج حذر أكتر.' },
    { q: 'الـ IQR بيمثّل إيه؟', opts: ['المدى بين الربع الأول والربع التالت — الـ٥٠٪ اللي في النص', 'الفرق بين أعلى وأقل قيمة', 'المتوسط'], a: 0, why: 'IQR = Q3 - Q1، وبيلوّن نص البيانات المستقر، وبيتجاهل الذيول.' },
    { q: 'قيمة أقل من Q1 - 1.5 × IQR معناها إيه؟', opts: ['قيمة متطرفة حسب قاعدة IQR — تراجعها مش تمسحها على طول', 'غلط في الملف لازم يتمسح', 'القيمة دي هي الوسيط'], a: 0, why: 'القاعدة بتعلّمها كمتطرفة. بعدها تسأل: غلط إدخال ولا حالة حقيقية؟ والقرار بيتكتب.' },
    { q: 'معامل ارتباط = -0.85 معناها إيه؟', opts: ['علاقة عكسية قوية', 'علاقة طردية قوية', 'مفيش علاقة'], a: 0, why: 'الإشارة تقول الاتجاه (عكسي)، والرقم القريب من ١ أو -١ يقول القوة. فده عكسي قوي.' },
    { q: 'ارتباط قوي بين متغيرين معناه إن واحد سبب التاني؟', opts: ['أيوه على طول', 'لأ — الارتباط مش بيثبت السببية', 'أيوه لو الرقم فوق 0.9'], a: 1, why: 'ممكن يكون في سبب تالت، أو الاتجاه معكوس. السببية بتحتاج تجربة أو تفسير مش رقم ارتباط.' },
    { q: 'مبيعات الآيس كريم وحوادث الغرق ارتباطهم عالي في الصيف. الاستنتاج الصح؟', opts: ['الآيس كريم بيغرق الناس', 'ممكن يكون في عامل تالت (الحرارة) بيرفع الاتنين', 'الارتباط غلط'], a: 1, why: 'ده مثال كلاسيكي على المتغير الخفي. الارتباط حقيقي، لكن التفسير محتاج تفكير.' },
    { q: 'قبل ما تحسب أي مؤشر على ملف وسخ، أول خطوة؟', opts: ['تنضّفه وتكتب كل تعديل عملته', 'تحذف الصفوف اللي مش عاجبانك', 'تعمل Pivot على طول'], a: 0, why: 'التنظيف الموثّق هو اللي بيخلي الرقم قابل للدفاع عنه قدام أي حد يسأل «إنت عملت إيه في البيانات؟»' },
    { q: 'عمود مهم فيه قيم مفقودة. أحسن تصرف؟', opts: ['تحذف العمود كله', 'تفهم سبب النقص وتقرر: تحذف الصفوف أو تعوّض بقيمة، والقرار مكتوب', 'تحط صفر في كل خانة'], a: 1, why: 'الصفر كتعويض بيكذب على الإحصاء. القرار بيعتمد على سبب النقص ونسبة الفقدان، ولازم يتكتب.' },
    { q: 'لو سيبت صفوف مكررة في البيانات، إيه اللي بيحصل؟', opts: ['مفيش حاجة', 'الإجماليات والمتوسطات بتتضخم', 'الملف بيبقى أسرع'], a: 1, why: 'كل صف مكرر بيعد مرتين في المجموع وفي المتوسط، فالرقم النهائي غلط من غير ما تلاحظ.' },
    { q: 'تاريخ متسجل مرة 2026-03-05 ومرة 5/3/2026. تعمل إيه؟', opts: ['تسيبه زي ما هو', 'توحّد الصيغة كلها قبل التحليل', 'تحذف عمود التاريخ'], a: 1, why: 'صيغتين مختلفتين = ترتيب وفلترة غلط. توحيد الصيغة أول خطوة في تنظيف التواريخ.' },
    { q: 'في Excel، SUMIFS بتعمل إيه؟', opts: ['تجمع بشرط أو أكتر', 'ترتب الجدول', 'تدوّر على قيمة واحدة'], a: 0, why: 'SUMIFS بتجمع الأرقام اللي بتحقق شروط، زي إجمالي مبيعات فرع معين في شهر معين.' },
    { q: 'XLOOKUP أحسن من VLOOKUP في إيه؟', opts: ['بيدوّر في أي اتجاه ومش بيتأثر بإضافة أعمدة', 'بيشتغل بدون بيانات', 'أسرع في الملفات الكبيرة بس'], a: 0, why: 'VLOOKUP بيدوّر لليمين بس وبيبوظ لو الأعمدة اتزحزحت. XLOOKUP بيدوّر في الاتجاهين وبيتعامل مع العمود بالاسم.' },
    { q: 'Pivot Table بتفيد في إيه؟', opts: ['تلخيص سريع: إجمالي أو متوسط لكل فئة', 'تنظيف البيانات', 'رسم الخرائط'], a: 0, why: 'بتسحب الصفوف والقيَم وتشوف الإجمالي لكل فئة في ثواني، من غير ما تكتب معادلات.' },
    { q: 'أهم ميزة في Power Query؟', opts: ['خطوات التنظيف بتتسجل وتتكرر على ملف الشهر الجاي بضغطة', 'بتعمل رسوم متحركة', 'بتشارك الملف مع الناس'], a: 0, why: 'بتسجّل التنظيف كخطوات. الشهر الجاي بتغيّر الملف والتحديث بيعيد نفس الخطوات — مش بتعيد الشغل من الأول.' },
    { q: 'في SQL، أنهي أمر بيرجع إجمالي لكل مجموعة؟', opts: ['ORDER BY', 'GROUP BY مع دالة تجميع', 'LIMIT'], a: 1, why: 'GROUP BY بتجمّع الصفوف المتشابهة، و SUM/AVG/COUNT بتحسب لكل مجموعة.' },
    { q: 'الفرق بين WHERE و HAVING؟', opts: ['WHERE بتفلتر الصفوف قبل التجميع، و HAVING بعد التجميع', 'مفيش فرق', 'HAVING بتفلتر الأعمدة'], a: 0, why: 'لو الفلتر على قيمة في صف، WHERE. لو الفلتر على نتيجة تجميع (زي مجموع أكبر من رقم)، HAVING.' },
    { q: 'JOIN بيعمل إيه؟', opts: ['بيربط صفوف من جدولين على عمود مشترك', 'بيحذف التكرار', 'بيرتب النتايج'], a: 0, why: 'JOIN بيرجّع بيانات من جدولين مع بعض على أساس عمود مشترك زي رقم الفرع أو رقم العميل.' },
    { q: "في pandas، df.groupby('branch')['sales'].sum() بتطلع إيه؟", opts: ['إجمالي المبيعات لكل فرع', 'متوسط المبيعات', 'عدد الصفوف'], a: 0, why: 'groupby + sum = نفس فكرة GROUP BY في SQL: تجميع وإجمالي لكل مجموعة.' },
    { q: 'عايز تقارن مبيعات فروع مختلفة. أنهي رسم؟', opts: ['أعمدة (bar)', 'خط (line)', 'دايرة (pie)'], a: 0, why: 'المقارنة بين فئات = أعمدة. الخط للاتجاه الزمني، والدايرة لأجزاء من كل واحد.' },
    { q: 'عايز تشوف اتجاه المبيعات على مدار سنة. أنهي رسم؟', opts: ['خط (line)', 'دايرة (pie)', 'أعمدة أفقية'], a: 0, why: 'الخط هو اللي بيوضّح الاتجاه مع الوقت — صعود، هبوط، موسمية.' },
    { q: 'عايز تشوف العلاقة بين السعر والكمية. أنهي رسم؟', opts: ['نقاط (scatter)', 'خط', 'دايرة'], a: 0, why: 'الـ scatter بيحط كل نقطة على محورين، فبتشوف العلاقة والتشتت على طول.' },
    { q: 'الدايرة (pie) بتصلح لإيه؟', opts: ['أجزاء من كل واحد، وبعدد فئات قليل', 'الاتجاه الزمني', 'مقارنة ٢٠ فئة'], a: 0, why: 'الدايرة بتقرأ النسب من الكل، وبعدد فئات صغير. كتير من الفئات = أعمدة أقرأ.' },
    { q: 'عنوان الرسم البياني الحلو بيقول إيه؟', opts: ['النتيجة نفسها مش وصف المحورين', 'اسم الملف', 'اسم الشخص اللي عمل الرسم'], a: 0, why: '«مبيعات مارس أقل ١٥٪ من المتوسط» أقوى من «المبيعات حسب الشهر». العنوان بيوصّل الرسالة.' },
    { q: 'التوصية اللي صاحب قرار يقدر يتصرف بيها لازم يكون فيها إيه؟', opts: ['رقم وفعل محدد ومسؤول ووقت', 'كلمة «يُنصح» بس', 'كل الأرقام اللي في الملف'], a: 0, why: 'التوصية بتقول: نعمل إيه، مين يعمله، إمتى، وعلى أساس أنهي رقم. من غير كده دي ملاحظة مش توصية.' },
    { q: 'لوحة المتابعة (dashboard) الحلوة فيها إيه؟', opts: ['مؤشرات قليلة بتخدم قرار واحد', 'كل الأرقام اللي عندك', 'جداول كتير'], a: 0, why: 'اللوحة بتجاوب على سؤال متكرر بسرعة. كل رقم زيادة بتشوّش القرار مش بتوضّحه.' }
,
    { q: 'المتوسط المتحرك بيعمل إيه في سلسلة زمنية؟', opts: ['بيشيل الضجيج ويوضّح الاتجاه', 'بيتوقع الشهر الجاي بدقة', 'بيحسب الإجمالي السنوي'], a: 0, why: 'المتوسط المتحرك بيمسح التقلبات القصيرة فبيبان الخط العام، وبيتأخر شوية عن الواقع.' },
    { q: 'متوسط ٣ أسابيع: أول أسبوعين ليهم قيمة؟', opts: ['أيوه، بصفر', 'لأ — النافذة ناقصة فبتتساب فاضية', 'أيوه، بمتوسط الأسبوع الأول'], a: 1, why: 'النافذة الناقصة مش رقم. الصفر بيرسم نقطة كاذبة على الشاشة.' },
    { q: 'مبيعات مارس نزلت عن فبراير في بيزنس موسمي. المقارنة الصح؟', opts: ['نفس الشهر السنة اللي فاتت', 'الشهر اللي قبله', 'متوسط السنة كلها'], a: 0, why: 'الموسم بيتكرر، فالمقارنة السنوية بتشيل أثره وبتسيب التغير الحقيقي.' },
    { q: 'مؤشر الموسم لشهر = ٨٥. معناه إيه؟', opts: ['الشهر أضعف ١٥٪ من متوسط السنة، وده طبيعي لو بيتكرر', 'في مشكلة لازم تتصلح', 'البيانات غلط'], a: 0, why: 'المؤشر بيقيس الشهر بالنسبة لمتوسط سنته. الضعف الموسمي نمط مش عيب.' },
    { q: 'التحويل زاد من ٢٪ لـ٣٪. إزاي توصف الزيادة؟', opts: ['+١ نقطة مئوية، يعني +٥٠٪ في عدد الطلبات', '+١٪ في الطلبات', '+٣٣٪ في الطلبات'], a: 0, why: 'الفرق بين النسبتين نقطة مئوية، ونسبته للأساس ٥٠٪. الرقمين صح بس بمعنيين مختلفين.' },
    { q: 'CAGR بيقيس إيه؟', opts: ['متوسط النمو السنوي المركب بين فترتين', 'نمو الشهر الأخير', 'إجمالي الأرباح'], a: 0, why: 'CAGR بيحوّل الفترة كلها لمعدل سنوي واحد ثابت، مفيد للمقارنة بين فترات أو شركات.' },
    { q: 'أكبر خسارة في القمع بتقولك إيه؟', opts: ['فين تبدأ التحسين', 'إجمالي الإيراد', 'عدد الزوار'], a: 0, why: 'إصلاح أكبر خسارة بيعدّي ناس أكتر على كل الخطوات اللي بعدها، فأثره بيكبر.' },
    { q: 'الاحتفاظ (retention) بيقيس إيه؟', opts: ['نسبة اللي رجعوا من نفس الدفعة بعد فترة', 'عدد العملاء الجدد', 'إجمالي العملاء'], a: 0, why: 'الإجمالي بيخلط الداخل بالخارج. الاحتفاظ بيقيس القيمة الحقيقية للدفعة.' },
    { q: 'عميل R = ١ و F = ٣ في RFM. تصنيفه إيه؟', opts: ['في خطر: كان بيشتري كتير وبطّل', 'بطل يستاهل ولاء', 'نايم متصرفش عليه'], a: 0, why: 'كان وفي وبطّل. ده أغلى عميل تخسره، فالتصرف استرجاع مش تجاهل.' },
    { q: 'ليه LTV بيتحسب على الهامش مش الإيراد؟', opts: ['لأن الإيراد مش مكسب', 'لأن الإيراد صعب حسابه', 'لأن الهامش دايمًا أعلى'], a: 0, why: 'الحساب على الإيراد بيخلي كل عميل يبان مربح حتى لو التكلفة بتاكل المكسب.' },
    { q: 'LTV/CAC = ٣ معناه إيه؟', opts: ['كل جنيه اكتساب بيرجع ٣ جنيه هامش على عمر العميل', 'الشركة بتكسب ٣٪', 'كل عميل بيشتري ٣ مرات'], a: 0, why: 'ده مقياس كفاءة الاكتساب. فوق ٣ يبقى صحي، وتحته محتاج وقفة.' },
    { q: 'تجربة A/B: B أعلى ٠.٦ نقطة والفرق مش مؤكد. تعمل إيه؟', opts: ['متشغّلش على أساسه، وكمّل أو وسّع العينة', 'شغّل B لأن الرقم أعلى', 'شغّل B نص اليوم'], a: 0, why: 'فرق في حدود الضجيج مش دليل. التصرف على أساسه بيحوّل صدفة لسياسة.' },
    { q: 'كل فرع تحسّن والإجمالي نزل. السبب؟', opts: ['تغيّرت أوزان الشرائح بين الفترتين', 'الحساب غلط', 'الفرعين مش بيتقارنوا'], a: 0, why: 'مفارقة سيمبسون: الشرائح بتتحسن والإجمالي بيتحرك مع تغيّر الأوزان.' },
    { q: 'SUM(total) OVER (PARTITION BY branch ORDER BY month) بتعمل إيه؟', opts: ['مجموع تراكمي لكل فرع مرتب بالشهر', 'بتجمع كل الفروع في صف واحد', 'بترتب الفروع'], a: 0, why: 'دوال النوافذ بتحسب على مجموعة وبتسيب كل صف موجود. التراكمي محتاج ORDER BY جوه OVER.' },
    { q: 'LAG(total) بتجيب إيه؟', opts: ['قيمة الصف اللي قبله في الترتيب', 'إجمالي كل الصفوف', 'أعلى قيمة'], a: 0, why: 'LAG بتوفر self join لما تحتاج الفرق عن الفترة السابقة.' },
    { q: 'فيه أيام مش موجودة في ملف المبيعات. إيه أثرها على المتوسط اليومي؟', opts: ['بتضخّم المتوسط لأنه بيتقسم على أيام أقل', 'بتقلل المتوسط', 'مفيش أثر'], a: 0, why: 'الأيام الناقصة بتشيل أصفار من المقام. الـ spine بيكمّل الأيام بصفر.' },
    { q: 'بعد inner join الإجمالي نزل. إيه اللي حصل؟', opts: ['صفوف ملقتش لها تطابق في الجدول التاني', 'الأسعار اتغيرت', 'الدمج بيحسب غلط'], a: 0, why: 'inner join بيرمي الصفوف اليتيمة. عدّها وقارن الإجمالي قبل وبعد قبل أي تقرير.' },
    { q: 'الحبيبة (grain) في جدول معناها إيه؟', opts: ['الصف الواحد بيمثل إيه', 'حجم الملف', 'عدد الأعمدة'], a: 0, why: 'الحبيبة بتحدد معنى كل رقم بعدها — عدد الصفوف مش عدد الفواتير.' },
    { q: 'تعريف «عميل نشط» اتغير من ٩٠ لـ٣٠ يوم. لازم إيه؟', opts: ['يتكتب التعريف بتاريخه، والمقارنات القديمة تتعاد أو تتكتب', 'نكمل والأرقام هتتظبط', 'نرجع للتعريف القديم'], a: 0, why: 'تغيير التعريف بيغيّر الرقم من غير ما البيانات تتغير. لازم يبقى موثّق.' },
    { q: 'أول حاجة في صفحة قرار؟', opts: ['النتيجة والتوصية المطلوبة', 'اسم الأداة', 'خطوات سحب البيانات'], a: 0, why: 'صاحب القرار بيقرا أول سطرين. المنهجية مكانها الملحق.' }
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
      (passed ? 'مبروك، نجحت في امتحان تحليل البيانات! 🎉' : 'محتاج ' + arNum(PASS) + ' صح عشان تنجح. شوف التفسير تحت كل سؤال، وجرّب تاني — المحاولات مفتوحة.');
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
          var d = first - 100; var link = 'da-' + (d < 10 ? '0' + d : d) + '.html';
          gate('<p>امتحان تحليل البيانات بيفتح بعد ما تخلّص الـ' + arNum(LEVELS) + ' مستوى كلهم. باقي عندك ' + arNum(missing.length) +
               ' مستوى، وأول واحد ناقص هو المستوى ' + arNum(first) + '.</p><a class="btn g" href="' + link + '">روح للمستوى ' + arNum(first - 100) + '</a>');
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
