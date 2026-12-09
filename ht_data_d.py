# -*- coding: utf-8 -*-
"""HTML وCSS — المستويات ٣١٩-٣٢٤ (الجزء الرابع: صور، نماذج، وصول، تنظيم)."""

LESSONS_D = [
    dict(n=319, slug='ht-19', file='ht-19.html',
         short='صور متجاوبة',
         title='الصور المتجاوبة: مقاس مناسب لكل شاشة',
         lede='صورة واحدة بحجم كبير بتتحمّل على الموبايل ببلاش. srcset وpicture بيخلوا المتصفح يختار الملف الأنسب قبل ما ينزّله.',
         body_html="""    <section class="read">
      <p>الصورة الكبيرة بتاكل أغلب حجم الصفحة، وأغلب الوقت المتصفح بينزّل ملف أكبر من اللي الشاشة محتاجاه. الحل مش ضغط صورة واحدة لكل الحالات، الحل إنك تدي المتصفح اختيارات وتسيب له يختار.</p>
      <h3 class="sub">srcset والمقاسات</h3>
      <p><code>srcset</code> بياخد أكتر من ملف مع وصف لكل واحد: إما كثافة بكسلات <code>2x</code>، أو عرض حقيقي <code>640w</code>. ولما تستخدم <code>w</code>، لازم معاه <code>sizes</code> يقول للمتصفح الصورة هتاخد قد إيه من عرض الشاشة. من غير <code>sizes</code>، المتصفح مش عارف يختار وبياخد أول ملف. السطر ده بيوفر ميجابايتات على الموبايل من غير ما تشوف فرق في الشكل.</p>
      <h3 class="sub">picture لما الصورة نفسها تتغير</h3>
      <p><code>srcset</code> بيختار نفس الصورة بمقاسات مختلفة. لكن لو محتاج صورة تانية خالص على الموبايل (تكوين رأسي مثلًا)، فـ<code>picture</code> مع <code>source</code> و<code>media</code> هو الأداة. كمان <code>picture</code> بيسمح بصيغ حديثة: تحط <code>avif</code> أو <code>webp</code> الأول، والصيغة القديمة كـ<code>img</code> احتياطي للمتصفحات القديمة.</p>
      <h3 class="sub">منع الاهتزاز في التخطيط</h3>
      <p>لما الصورة تتحمّل بعد النص، الصفحة بتنط ويبقى فيه اهتزاز مزعج. الحل إنك تحدد المساحة من الأول: <code>aspect-ratio</code> مع <code>width: 100%</code>. المتصفح بيحجز المكان قبل ما الملف يوصل، والصفحة بتفضل ثابتة. و<code>object-fit: cover</code> بيخلي الصورة تملأ الكادر من غير تشويه، مع <code>object-position</code> لو محتاج تحدد الجزء المهم.</p>
      <h3 class="sub">التحميل المتأخر</h3>
      <p><code>loading="lazy"</code> بيأجل تحميل الصور اللي تحت الشاشة لحد ما المستخدم يقرب منها. مفيد للصور الكتير، وبيضر لو حطيته على صورة أول الشاشة لأنها هتتأخر عن اللازم. وصور أول الشاشة تفضل عادية، ومعاها <code>fetchpriority="high"</code> لو هي أهم عنصر في الصفحة.</p>
      <h3 class="sub">الحدود العملية</h3>
      <p>متولّدش عشر مقاسات لكل صورة. تلات مقاسات كافيين لأغلب الحالات: صغير للموبايل، متوسط للتابلت، كبير للشاشة. والـ<code>alt</code> بيتكتب حسب وظيفة الصورة: لو بتنقل معلومة اكتبها، ولو زينة سيبها فاضية <code>alt=""</code> عشان قارئ الشاشة يتخطاها.</p>
    </section>""",
         code="""<figure class="shot">
  <img src="https://picsum.photos/id/1015/1200/675"
       alt="مثال لصورة بتحافظ على نسبتها"
       width="1200" height="675" loading="lazy">
  <figcaption>الصورة بتحجز مساحتها قبل التحميل، فالصفحة مش بتتنط.</figcaption>
</figure>

<style>
  body { background: #0d1522; color: #cbd5e1; font-family: system-ui, sans-serif; padding: 20px; }
  .shot { margin: 0; max-width: 520px; }
  .shot img { width: 100%; height: auto; aspect-ratio: 16 / 9;
              object-fit: cover; border-radius: 12px; display: block;
              border: 1px solid #22314d; }
  figcaption { font-size: 13px; color: #94a3b8; margin-top: 8px; line-height: 1.7; }
</style>""",
         steps=['غيّر <code>aspect-ratio</code> لـ<code>1 / 1</code> وشوف الكادر اتقص إزاي',
                'غيّر <code>object-fit</code> لـ<code>contain</code> وقارن',
                'شيل <code>aspect-ratio</code> وسيب <code>width</code> بس، وشوف الفرق في الاهتزاز',
                'ضيف <code>object-position: top</code> وشوف الجزء الظاهر اتغير',
                'حط <code>loading="lazy"</code> على صورة تانية تحت وشوف سلوك التحميل في Network'],
         mistake='كتابة <code>width</code> و<code>height</code> بالبكسل من غير <code>max-width: 100%</code>. النتيجة صورة بتطلع برة الكادر على الموبايل وتعمل تمرير أفقي.',
         ex='اعمل صورة بكادر ١٦:٩ بتملأ عرض الحاوية من غير تشويه، وليها تعليق تحتها، ومساحتها محجوزة قبل التحميل.',
         desc='مستوى ١٩ في HTML وCSS: srcset وsizes، picture والصيغ الحديثة، aspect-ratio وobject-fit، والتحميل المتأخر.'),

    dict(n=320, slug='ht-20', file='ht-20.html',
         short='نماذج متقدمة',
         title='النماذج المتقدمة: تحقق وحالات ومجموعات',
         lede='الفورم اللي بيقول للمستخدم غلطه قبل ما يبعت بيفرق أكتر من أي تصميم. HTML فيه تحقق مدمج كفاية لأغلب الحالات.',
         body_html="""    <section class="read">
      <p>المتصفح بيعرف يتحقق من الفورم من غير JavaScript لو استخدمت الأنواع والسمات الصح. <code>type="email"</code> بيرفض النص اللي مش بريد، و<code>required</code> بيمنع الإرسال الفاضي، و<code>minlength</code> و<code>pattern</code> بيحددوا الشكل. التحقق ده سريع وبيفهم لغة المستخدم، ومش محتاج مكتبة.</p>
      <h3 class="sub">الحالات اللي المتصفح بيحسبها</h3>
      <p><code>:invalid</code> بتشتغل من أول ما الصفحة تفتح، وده بيخلي الحقول تبان غلط قبل ما المستخدم يكتب حاجة. الحل الأفضل هو <code>:user-invalid</code>، اللي بتشتغل بعد ما المستخدم يتفاعل مع الحقل ويسيبه. لو محتاج دعم أوسع، استخدم <code>:invalid:not(:placeholder-shown)</code> كبديل قريب من نفس السلوك.</p>
      <h3 class="sub">المجموعات والتسميات</h3>
      <p><code>fieldset</code> مع <code>legend</code> بيجمعوا حقول ليها علاقة، وده مفيد لقارئ الشاشة وللشكل. كل حقل لازم يكون له <code>label</code> مربوط بـ<code>for</code> مطابق للـ<code>id</code>. الـ<code>placeholder</code> مش بديل عن التسمية، لأنه بيختفي أول ما المستخدم يكتب، والناس بتنسى الحقل بيسأل عن إيه.</p>
      <h3 class="sub">رسائل مساعدة وخطأ</h3>
      <p>الحقل محتاج وصف مساعد (مثال: رقم الموبايل بالصيغة الكاملة) ورسالة خطأ واضحة. اربطهم بـ<code>aria-describedby</code> عشان قارئ الشاشة يقراهم مع الحقل. والرسالة تكون محددة: «اكتب ١١ رقم» أنفع من «قيمة غير صحيحة».</p>
      <h3 class="sub">ترتيب الحقول وطولها</h3>
      <p>حقل واحد في السطر بيبقى أسهل في الموبايل، وحقلين جنب بعض مقبولين لو قصيرين زي الاسم الأول واسم العيلة. وحقول كتير في فورم واحد بتخلي الناس تسيبه، فاسأل بس عن اللي محتاجه فعلًا. والزرار الأساسي يبقى واضح، والثانوي أقل بروز، وميكنش فيه زرارين بنفس الوزن البصري.</p>
      <h3 class="sub">التحقق مش أمان</h3>
      <p>التحقق في المتصفح بيحسّن التجربة، لكنه مش حماية. أي حد يقدر يبعت بيانات من غير المتصفح، فالتحقق الحقيقي بيحصل على السيرفر. القاعدة: المتصفح للراحة، والسيرفر للأمان.</p>
    </section>""",
         code="""<form class="f" novalidate>
  <fieldset>
    <legend>بياناتك</legend>

    <label for="em">الإيميل</label>
    <input id="em" name="em" type="email" required placeholder="name@site.com">
    <p class="hint" id="emh">هنستخدمه في تسجيل الدخول بس.</p>

    <label for="ph">رقم الموبايل</label>
    <input id="ph" name="ph" type="tel" inputmode="numeric"
           pattern="01[0-9]{9}" required placeholder="01xxxxxxxxx">
    <p class="hint">١١ رقم يبدأ بـ٠١.</p>

    <label class="chk"><input type="checkbox" required> موافق على الشروط</label>
  </fieldset>
  <button type="submit">كمّل</button>
</form>

<style>
  body { background: #0d1522; color: #e2e8f0; font-family: system-ui, sans-serif; padding: 20px; }
  .f { max-width: 380px; }
  fieldset { border: 1px solid #22314d; border-radius: 12px; padding: 14px; }
  legend { color: #7dd3fc; font-size: 14px; padding: 0 6px; }
  label { display: block; font-size: 13px; margin: 10px 0 6px; color: #cbd5e1; }
  input[type=email], input[type=tel] {
    width: 100%; padding: 10px 12px; border-radius: 8px;
    background: #0b1220; border: 1px solid #22314d; color: #e2e8f0; }
  input:user-invalid { border-color: #f87171; }
  input:focus-visible { outline: 2px solid #7dd3fc; outline-offset: 1px; }
  .hint { font-size: 12px; color: #94a3b8; margin: 6px 0 0; }
  .chk { display: flex; gap: 8px; align-items: center; font-size: 13px; }
  button { margin-top: 12px; padding: 10px 16px; border: 0; border-radius: 8px;
           background: #2563eb; color: #fff; cursor: pointer; }
</style>""",
         steps=['جرّب تكتب إيميل ناقص واضغط إرسال وشوف رسالة المتصفح',
                'غيّر <code>pattern</code> لـ<code>01[0-9]{8}</code> وشوف التحقق اختلف إزاي',
                'غيّر <code>:user-invalid</code> لـ<code>:invalid</code> وشوف اللون ظهر من أول لحظة',
                'ضيف <code>aria-describedby="emh"</code> على حقل الإيميل',
                'زوّد <code>maxlength="40"</code> وجرّب تكتب أكتر من كده'],
         mistake='استخدام <code>placeholder</code> بدل <code>label</code>. أول ما المستخدم يكتب، وصف الحقل بيختفي، واللي بيستخدم قارئ شاشة بيسمع حقل من غير اسم.',
         ex='اعمل فورم فيه إيميل ورقم موبايل باترن مصري وتشيك بوكس شروط، وكل حقل ليه تسمية ووصف مساعد.',
         desc='مستوى ٢٠ في HTML وCSS: التحقق المدمج، :user-invalid، fieldset وlegend، التسميات والوصف المساعد، وحدود التحقق.'),

    dict(n=321, slug='ht-21', file='ht-21.html',
         short='إمكانية الوصول',
         title='إمكانية الوصول: صفحة تنفع لكل الناس',
         lede='الصفحة اللي شغالة بالكيبورد وبتباين كويس وبتقرا بقارئ شاشة بتبقى أسهل لكل الناس، مش لبعضهم.',
         body_html="""    <section class="read">
      <p>إمكانية الوصول مش إضافات في الآخر، هي قرارات بتتاخد وانت بتكتب. أكتر أربع حاجات بتفرق: HTML دلالي صح، تباين ألوان كافي، إمكانية التنقل بالكيبورد، ونصوص بديلة للصور. الأربعة دول بيغطوا أغلب مشاكل الصفحات الحقيقية.</p>
      <h3 class="sub">الدلالي قبل aria</h3>
      <p>أفضل aria هي اللي مش محتاجة تكتبها. <code>button</code> بيتقرا زرار وبينفّذ بالكيبورد لوحده. لو عملت <code>div</code> وسميته زرار بـ<code>role="button"</code>، هتحتاج تضيف <code>tabindex</code> وتعالج مفتاح المسافة والدخول بنفسك، ولو نسيت حاجة بتبوظ. استخدم العنصر الصح الأول، وaria للتغطية الناقصة مش للاستبدال.</p>
      <h3 class="sub">التباين والقراية</h3>
      <p>النص العادي محتاج تباين ٤.٥ لـ١ مع الخلفية، والنص الكبير ٣ لـ١. النسب دي مش ذوق، هي حد أدنى مقاس. رمادي باهت على خلفية غامقة بيبان شيك في التصميم وبينمّس في الشمس. وارتفاع السطر ١.٦ لـ١.٨ بيخلي النص الطويل أسهل، وعرض السطر ميتعداش ٧٥ حرف.</p>
      <h3 class="sub">الكيبورد ورابط التخطي</h3>
      <p>كل حاجة بتتعمل بالماوس لازم تتعمل بالكيبورد. زرار، رابط، حقل، قايمة. وحلقة التركيز لازم تبان. ولو الصفحة فيها شريط تنقل طويل، حط رابط «تخطي للمحتوى» أول حاجة، بيظهر بس لما ياخد تركيز، وبينقل للمحتوى الرئيسي مباشرة.</p>
      <h3 class="sub">الصور والنماذج</h3>
      <p>الصورة اللي بتنقل معلومة محتاجة <code>alt</code> بيوصف المعلومة، مش الصورة. الصورة الزينة <code>alt=""</code> عشان تتخطى. والفورم محتاج تسميات مربوطة، ورسائل خطأ قريبة من الحقل. ولو الحقل إجباري، اكتب ده في النص مش بالنجمة الحمراء بس.</p>
      <h3 class="sub">اختبار سريع</h3>
      <p>اتنقل في الصفحة بـTab من أولها لآخرها: لو ضعت أو مشفتش مؤشر، فيه مشكلة. وشغّل قارئ شاشة مجاني على الصفحة واسمع أول دقيقة. الاختبارين دول بيكشفوا أغلب المشاكل في دقايق، وأي مشكلة بتظهر بيهم بتأثر على ناس كتير غيرك.</p>
    </section>""",
         code="""<a class="skip" href="#main">تخطي للمحتوى</a>
<nav class="nav">
  <a href="#">الرئيسية</a>
  <a href="#">المقالات</a>
  <a href="#">تواصل</a>
</nav>
<main id="main" tabindex="-1">
  <h1>محتوى الصفحة</h1>
  <p>النص ده بيظهر بعد ما تتنقل بالكيبورد وتدوس على رابط التخطي.</p>
  <button type="button">زرار بيشتغل بالكيبورد</button>
</main>

<style>
  body { background: #0d1522; color: #e2e8f0; font-family: system-ui, sans-serif; margin: 0; }
  .skip { position: absolute; inset-inline-start: -9999px; top: 8px;
          background: #38bdf8; color: #06202e; padding: 8px 12px;
          border-radius: 8px; text-decoration: none; font-weight: 700; }
  .skip:focus { inset-inline-start: 8px; }
  .nav { display: flex; gap: 16px; padding: 16px; background: #111c2e; }
  .nav a { color: #cbd5e1; text-decoration: none; }
  .nav a:focus-visible, .skip:focus-visible { outline: 3px solid #7dd3fc; outline-offset: 2px; }
  main { padding: 20px; max-width: 60ch; }
  main h1 { font-size: 1.3rem; color: #7dd3fc; }
  main p { color: #cbd5e1; line-height: 1.8; }
  button { padding: 10px 16px; border: 0; border-radius: 8px; background: #2563eb; color: #fff; }
  button:focus-visible { outline: 3px solid #7dd3fc; outline-offset: 2px; }
</style>""",
         steps=['اضغط Tab من أول الصفحة وشوف رابط التخطي بيظهر إمتى',
                'غيّر لون النص لـ<code>#5b6b82</code> وقارن التباين قبل وبعد',
                'شيل <code>:focus-visible</code> من الروابط وجرّب التنقل بالكيبورد',
                'بدّل <code>button</code> بـ<code>div role="button"</code> وجرّب تدوس عليه بمسافة',
                'ضيف <code>aria-label</code> لرابط أيقونة من غير نص وشوف الفرق في شجرة الوصول'],
         mistake='شيل حلقة التركيز بـ<code>outline: none</code> عشان الشكل يبقى أنضف. النتيجة إن اللي بيتنقل بالكيبورد مش عارف هو فين، والصفحة بتبقى مستحيلة عمليًا لناس كتير.',
         ex='اعمل صفحة فيها رابط تخطي وشريط تنقل وزرار، واتأكد إن كل حاجة بتوصل بالكيبورد وبتوري مؤشر تركيز واضح.',
         desc='مستوى ٢١ في HTML وCSS: الدلالي قبل aria، حدود التباين، التنقل بالكيبورد، رابط التخطي، والنصوص البديلة.'),

    dict(n=322, slug='ht-22', file='ht-22.html',
         short='جداول متجاوبة',
         title='جداول متجاوبة: بيانات كتير على شاشة صغيرة',
         lede='الجدول العريض على الموبايل بيكسر الصفحة. فيه حلين عمليين، والاختيار بينهم بيعتمد على البيانات نفسها.',
         body_html="""    <section class="read">
      <p>الجدول مش تصميم، هو تمثيل بيانات ليها صفوف وأعمدة. على الشاشة الصغيرة، المشكلة إن الأعمدة أوسع من الشاشة. الحل الأول إنك تسيب الجدول بمقاسه وتحطّه في حاوية بتمرر أفقيًا، والحل التاني إنك تعيد ترتيب الصف كأنه كارت.</p>
      <h3 class="sub">التمرير الأفقي المنضبط</h3>
      <p>حاوية بـ<code>overflow-x: auto</code> و<code>max-width: 100%</code> بتمنع كسر الصفحة، والجدول بيفضل مقروء بترتيبه الأصلي. أضف <code>tabindex="0"</code> على الحاوية عشان اللي بيستخدم الكيبورد يقدر يمرر، و<code>role="region"</code> مع <code>aria-label</code> عشان قارئ الشاشة يعرف إن ده جدول قابل للتمرير. الطريقة دي هي الأنسب للجداول اللي فيها أعمدة كتير ومقارنة بينها مهمة.</p>
      <h3 class="sub">تحويل الصف لكارت</h3>
      <p>في الشاشات الصغيرة، ممكن تخلي كل صف يبقى كارت: الجدول والعناصر تبقى <code>block</code>، وكل خلية تاخد تسمية من عمودها. الطريقة دي مريحة في القراية لكنها بتضعف المقارنة بين الصفوف، فتنفع لجدول فيه صفوف قليلة أو بيانات تفاصيل مش مقارنة.</p>
      <h3 class="sub">رأس ثابت في جدول طويل</h3>
      <p>لو الجدول طويل، <code>position: sticky</code> على <code>thead th</code> بيخلي الرأس ثابت وانت بتنزل. محتاج حاوية بارتفاع محدود و<code>overflow</code> مناسب. وحط <code>background</code> على الخلية، لأن الخلفية الشفافة بتخلي الصفوف تبان من تحت الرأس.</p>
      <h3 class="sub">أرقام ونصوص</h3>
      <p>الأرقام بتتقرا أسرع لو محاذية في عمود واحد، والأفضل <code>text-align: start</code> مع خطوط ثابتة العرض لو الأرقام كتير. النصوص بتفضل محاذية لبداية السطر. وأي رقم مهم بيبقى أنفع لو معاه وحدة واضحة في الرأس بدل ما تتكرر في كل خلية.</p>
      <h3 class="sub">الدلالة قبل الشكل</h3>
      <p>استخدم <code>thead</code> و<code>tbody</code> و<code>th</code> بـ<code>scope</code>. من غيرهم، الجدول شكله جدول ومش مقروء كجدول. والقارئ بيستخدم الوسوم دي عشان يقول للمستخدم هو في أي عمود وصف. الشكل بيتظبط بـCSS، والدلالة بتتظبط بالوسوم، والاتنين مش بدائل لبعض.</p>
    </section>""",
         code="""<div class="wrap" role="region" aria-label="جدول المصاريف" tabindex="0">
  <table>
    <caption>مصاريف الشهر</caption>
    <thead>
      <tr><th scope="col">البند</th><th scope="col">المبلغ</th><th scope="col">ملاحظة</th></tr>
    </thead>
    <tbody>
      <tr><td>مواصلات</td><td>120</td><td>رايح جاي</td></tr>
      <tr><td>أكل</td><td>350</td><td>أسبوع كامل</td></tr>
      <tr><td>إنترنت</td><td>180</td><td>باقة الشهر</td></tr>
    </tbody>
  </table>
</div>

<style>
  body { background: #0d1522; color: #e2e8f0; font-family: system-ui, sans-serif; padding: 16px; }
  .wrap { overflow-x: auto; max-width: 100%; border: 1px solid #22314d; border-radius: 12px; }
  table { border-collapse: collapse; width: 100%; min-width: 420px; }
  caption { text-align: start; padding: 10px 12px; color: #7dd3fc; font-size: 14px; }
  th, td { padding: 10px 12px; border-bottom: 1px solid #1b2740; font-size: 14px; }
  th { background: #111c2e; text-align: start; color: #cbd5e1; position: sticky; top: 0; }
  td:last-child { color: #94a3b8; }
</style>""",
         steps=['صغّر نافذة المتصفح وشوف التمرير الأفقي بيشتغل',
                'شيل <code>min-width</code> وشوف الأعمدة بتنضغط إزاي',
                'جرّب تحوّل الصفوف لكروت بـ<code>display: block</code> وقارن القراية',
                'شيل <code>background</code> من <code>th</code> وشوف الصفوف بتبان من تحت الرأس',
                'غيّر <code>scope="col"</code> لـ<code>row</code> ولاحظ إيه اللي بيتغير في الدلالة'],
         mistake='حط <code>overflow: hidden</code> على الجدول عشان الشكل يبقى نضيف. النتيجة أعمدة بتختفي تمامًا والمستخدم مش عارف إن فيه بيانات ناقصة.',
         ex='اعمل جدول مصاريف بـ٤ أعمدة، وحاوية بتمرر أفقيًا على الموبايل، ورأس ثابت، وcaption بيوصف الجدول.',
         desc='مستوى ٢٢ في HTML وCSS: تمرير الجداول بأمان، تحويل الصف لكارت، رأس ثابت، ومحاذاة الأرقام والنصوص.'),

    dict(n=323, slug='ht-23', file='ht-23.html',
         short='عناصر زائفة',
         title='العناصر الزائفة وطبقات الأولوية',
         lede='قبل ما تضيف عنصر HTML جديد للزينة، اعرف إن CSS يقدر يضيف عنصر من غير ما تلمس الملف. وده مفيد لو عرفت قواعده.',
         body_html="""    <section class="read">
      <p><code>::before</code> و<code>::after</code> بيضيفوا محتوى مرئي جوه العنصر من غير ما يبقى في HTML. لازم يكون معاهم <code>content</code>، ولو فاضي <code>content: ""</code> بيكفي. الاستخدام الصح إنهم للزينة: خط صغير، أيقونة، طبقة خلفية، شكل قرين. الاستخدام الغلط إنهم يحملوا محتوى مهم، لأن قارئ الشاشة مش بيتعامل معاهم زي النص العادي.</p>
      <h3 class="sub">أمثلة عملية</h3>
      <p>علامة قبل عنصر قايمة: <code>::before</code> بنقطة أو سهم. خط تحت رابط بيتحرك: <code>::after</code> بخط بيتغير عرضه. طبقة تعتيم على صورة: <code>::after</code> بخلفية شبه شفافة فوق الصورة. الحالات دي كلها زينة، ومفيش مشكلة إنها تختفي لو الستايل مامتش.</p>
      <h3 class="sub">الأولوية بتتحسب إزاي</h3>
      <p>لما قاعدتين بيتعارضوا، المتصفح بيحسب وزن المحدد: <code>id</code> أقوى من <code>class</code>، والـ<code>class</code> أقوى من اسم العنصر. ولو الوزن متساوي، الأخر في الترتيب بيفوز. <code>!important</code> بيتخطى الحساب كله، وده سبب إنه بيكسر الصفحات مع الوقت: بعد أول استخدام، بتحتاج واحد تاني وبتدخل في حلقة.</p>
      <h3 class="sub">الطبقات</h3>
      <p><code>@layer</code> بيحل مشكلة الأولوية بشكل منظم: بتعرّف ترتيب الطبقات من الأضعف للأقوى، والستايل اللي في طبقة أقوى بيفوز مهما كان المحدد. النتيجة إن ستايل الأساسيات ما بيكسرش ستايل المكوّنات، من غير <code>!important</code> ولا محددات طويلة.</p>
      <h3 class="sub">متى تستخدم إيه</h3>
      <p>لو بتكتب صفحة صغيرة، محددات بسيطة وترتيب واضح بيكفي. لو المشروع بيكبر وفيه ستايل أساسي وستايل مكوّنات، الطبقات بتوفر وقت كبير. والأهم في الحالتين: متكتبش محدد بـ٤ مستويات عشان تكسب معركة أولوية، صلّح السبب بدل ما تزوّد القوة.</p>
    </section>""",
         code="""<ul class="list">
  <li>عنصر فيه علامة قبل النص</li>
  <li>عنصر تاني بنفس العلامة</li>
</ul>
<a class="lnk" href="#">رابط بخط بيتحرك تحته</a>
<div class="ph">صورة عليها طبقة تعتيم<span class="cap">تعليق فوق الطبقة</span></div>

<style>
  body { background: #0d1522; color: #e2e8f0; font-family: system-ui, sans-serif; padding: 20px; }
  .list { list-style: none; padding: 0; margin: 0 0 20px; }
  .list li { position: relative; padding-inline-start: 20px; margin-bottom: 8px; }
  .list li::before { content: ""; position: absolute; inset-inline-start: 0; top: .55em;
                     width: 8px; height: 8px; border-radius: 50%; background: #38bdf8; }
  .lnk { position: relative; color: #7dd3fc; text-decoration: none; display: inline-block; }
  .lnk::after { content: ""; position: absolute; inset-inline: 0; bottom: -3px;
                height: 2px; background: #7dd3fc; transform: scaleX(.2);
                transform-origin: right; transition: transform .2s ease; }
  .lnk:hover::after { transform: scaleX(1); }
  .ph { position: relative; margin-top: 20px; height: 120px; border-radius: 12px;
        background: linear-gradient(135deg, #1d4ed8, #0ea5e9); overflow: hidden;
        display: grid; place-items: center; }
  .ph::after { content: ""; position: absolute; inset: 0; background: rgba(0,0,0,.35); }
  .cap { position: relative; z-index: 1; font-size: 14px; }
</style>""",
         steps=['غيّر <code>transform-origin</code> لـ<code>left</code> وشوف اتجاه الخط اتغير',
                'شيل <code>z-index</code> من التعليق وشوف إيه اللي حصل',
                'غيّر محتوى <code>::before</code> لنص وشوف إزاي بيظهر',
                'ضيف قاعدة بمحدد <code>#x</code> وقاعدة بـ<code>class</code> وقارن مين بيفوز',
                'جرّب تحط القاعدتين في <code>@layer</code> بترتيب معاكس وشوف النتيجة'],
         mistake='استخدام <code>::before</code> لمحتوى مهم زي رقم أو كلمة مفتاحية. قارئ الشاشة ممكن يتخطاه، والمحتوى بيضيع لو الستايل مامتش.',
         ex='اعمل قايمة بعلامات قبل العناصر، ورابط بخط بيتحرك تحته، وصورة عليها طبقة تعتيم وتعليق ظاهر فوقها.',
         desc='مستوى ٢٣ في HTML وCSS: العناصر الزائفة، أمثلة عملية، حساب الأولوية، ومتى تستخدم طبقات CSS.'),

    dict(n=324, slug='ht-24', file='ht-24.html',
         short='تنظيم CSS',
         title='تنظيم CSS: ملف بيكبر من غير ما يبوظ',
         lede='أي ملف ستايل بيكبر. الفرق بين مشروع بيكبر بهدوء ومشروع بيتحول لفوضى هو نظام تسمية وترتيب من الأول.',
         body_html="""    <section class="read">
      <p>المشكلة الحقيقية في CSS مش كتابة الستايل، هي إنك ترجع لملف بعد شهر وتفهمه. التنظيم بيساعدك على ده، وأبسط نظام بيفرق أكتر من أي أداة.</p>
      <h3 class="sub">أسماء بتقول الوظيفة</h3>
      <p>التسمية بنمط واضح بتخلي أي حد يعرف العلاقة بين الستايل والعنصر. نمط <code>block__element--modifier</code> (BEM) بيقول: الكارت اسمه <code>card</code>، الجزء اللي جواه <code>card__title</code>، والحالة <code>card--featured</code>. الفايدة إن الاسم بيوصف الدور، ومفيش تعارض مع أسماء تانية في الصفحة. مش لازم تمشي على BEM بالحرف، المهم يكون عندك نمط ثابت.</p>
      <h3 class="sub">ترتيب الملف</h3>
      <p>ترتيب ثابت بيوفر وقت: المتغيرات، إعادة الضبط الأساسية، العناصر العامة، المكوّنات، ثم أدوات مساعدة صغيرة. الترتيب ده بيتبع نفس منطق الطبقات: العام الأول والخاص بعده، فالستايل الأكثر تحديدًا بيفوز بشكل متوقع.</p>
      <h3 class="sub">تقسيم الملفات</h3>
      <p>لو الملف عدى ألف سطر، قسّمه: ملف أساسي، ملف مكوّنات، وملف للصفحات. أو استخدم <code>@import</code> في ملف واحد بيجمع الباقي. متقسّمش لمجرد التقسيم: كل ملف لازم يكون ليه موضوع واضح، وإلا هتدوّر على كل حاجة في كل مكان.</p>
      <h3 class="sub">قواعد بتقلل الفوضى</h3>
      <p>متكتبش ستايل لعنصر عام زي <code>div</code> أو <code>p</code> بخصائص تصميمية كتير، لأن كل صفحة هتتأثر. استخدم أسماء مكوّنات بدل أسماء عناصر. وقلل الأعماق: محدد بمستويين أسهل في التتبع من أربعة. وشيل الستايل الميت بانتظام، لأنه بيبطّأ القراية أكتر من حجم الملف.</p>
      <h3 class="sub">التحقق قبل النشر</h3>
      <p>قبل ما تسلّم، شغّل الصفحة وشوف لو فيه قواعد مكتوبة ومش مستخدمة، وشوف لو فيه <code>!important</code> ظهر من غير سبب واضح. الحاجتين دول أول علامة على إن الملف بدأ يخرج عن السيطرة.</p>
    </section>""",
         code="""<article class="card card--featured">
  <h3 class="card__title">كارت بنمط تسمية واضح</h3>
  <p class="card__text">الاسم بيوصف الدور، والحالة بتتكتب كتعديل على نفس المكوّن.</p>
  <a class="card__link" href="#">اقرأ أكتر</a>
</article>

<style>
  :root { --radius: 12px; --pad: 16px; --accent: #38bdf8; --line: #22314d; }

  body { background: #0d1522; color: #e2e8f0; font-family: system-ui, sans-serif; padding: 20px; }

  .card { background: #111c2e; border: 1px solid var(--line);
          border-radius: var(--radius); padding: var(--pad); max-width: 380px; }
  .card__title { margin: 0 0 8px; font-size: 16px; color: var(--accent); }
  .card__text { margin: 0 0 12px; font-size: 14px; color: #cbd5e1; line-height: 1.8; }
  .card__link { color: var(--accent); font-size: 14px; text-decoration: none; }

  .card--featured { border-color: var(--accent); box-shadow: 0 0 0 1px rgba(56,189,248,.25); }
</style>""",
         steps=['ضيف <code>.card--compact</code> بيقلل المسافات وشوف إنه مش بيكسر الكارت العادي',
                'انقل المتغيرات لملف تاني افتراضي وفكّر إزاي هتقسّم الملفات',
                'غيّر اسم <code>.card__title</code> لـ<code>.title</code> وشوف لو بقى ملتبس',
                'زوّد محدد عميق زي <code>.card .inner .row .x</code> وقارن سهولة القراية',
                'دوّر على أي قاعدة مكتوبة ومش مستخدمة وشيلها'],
         mistake='تسمية الأصناف بأشكالها: <code>blue-box</code> و<code>big-text</code>. أول ما اللون أو المقاس يتغير الاسم بيبقى غلط، والستايل بيبقى مبني على أسماء كدابة.',
         ex='اعمل كارت بنمط تسمية واضح فيه عناصر وحالة واحدة على الأقل، ومتغيرات في <code>:root</code>، وترتيب ملف منظم.',
         desc='مستوى ٢٤ في HTML وCSS: أنماط التسمية، ترتيب الملف، تقسيم الملفات، وقواعد بتقلل فوضى الستايل.'),
]
