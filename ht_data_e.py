# -*- coding: utf-8 -*-
"""HTML وCSS — المستويات ٣٢٥-٣٣٠ (الجزء الخامس: أداء، ميتا، ومشاريع)."""

LESSONS_E = [
    dict(n=325, slug='ht-25', file='ht-25.html',
         short='الأداء',
         title='أداء الصفحة: تفتح بسرعة على نت ضعيف',
         lede='الصفحة البطيئة بتخسر الناس قبل ما يشوفوا التصميم. أغلب البطء مش في الكود، هو في الملفات اللي بتنزل من غير داعي.',
         body_html="""    <section class="read">
      <p>سرعة الصفحة بتتحسب من لحظة الطلب لحد ما المحتوى يبقى قابل للاستخدام. المتصفح بيجيب HTML، بيقراه، بيكتشف ملفات CSS والخطوط والصور، وبيجيبهم. كل ملف إضافي بيضيف وقت على نت ضعيف، وترتيب التحميل بيفرق أكتر من حجم الملفات نفسه.</p>
      <h3 class="sub">الخطوط</h3>
      <p>الخطوط من أكبر أسباب البطء الظاهر: النص بيبقى مخفي لحد ما الخط يوصل. حلين: <code>font-display: swap</code> بيوري نص بخط بديل فورًا وبيبدّله لما الخط يوصل، أو تستخدم خطوط النظام وتوفر التحميل كله. ولو محتاج خط عربي مخصص، حمّل وزن أو وزنين بس بدل ستة، واقتصر على الحروف اللي بتستخدمها لو الأداة بتسمح.</p>
      <h3 class="sub">الصور</h3>
      <p>الصورة لوحدها ممكن تكون ٣ ميجا. استخدم صيغة حديثة زي <code>webp</code> أو <code>avif</code>، واضغط للمقاس اللي هيظهر بيه، وحدد <code>width</code> و<code>height</code> عشان التخطيط يثبت. والصورة اللي تحت الشاشة تتأجل بـ<code>loading="lazy"</code>، واللي فوق تتحمّل بأولوية عالية.</p>
      <h3 class="sub">CSS وJavaScript</h3>
      <p>كل ملف CSS بيوقف الرسم لحد ما يوصل، فخلي الملف الأساسي صغير. ولو المشروع كبير، ابدأ بالستايل الحرج لأول شاشة والباقي بعدين. أما JavaScript، فأي سكربت مش محتاج يشتغل قبل الرسم يتأجل بـ<code>defer</code> أو <code>async</code>. الصفحة اللي مش محتاجة JavaScript خالص هي الأسرع، وده سبب إن HTML وCSS بيكفوا صفحات كتير.</p>
      <h3 class="sub">إزاي تقيس</h3>
      <p>متعتمدش على إحساسك. أدوات المطوّر فيها تاب Network بيوريك كل ملف وحجمه ووقته، و Lighthouse بيحسب لك درجات ويعرض المشاكل بالترتيب. جرّب كمان على سرعة بطيئة (Throttling) عشان تشوف اللي بيشوفه نص المستخدمين. القياس قبل وبعد أي تحسين هو اللي بيثبت إنك كسبت وقت فعلًا.</p>
      <h3 class="sub">الحد اللي تستهدفه</h3>
      <p>الهدف الواقعي: الصفحة تبقى قابلة للاستخدام في أقل من ٣ ثواني على نت متوسط. لو عدت الرقم ده، فيه ملف كبير أو ترتيب تحميل غلط. والمكسب الأكبر بيجي من شيل حاجة مش من إضافة حاجة.</p>
    </section>""",
         code="""<div class="hero">
  <h1>صفحة سريعة من الأساس</h1>
  <p>خط النظام، صورة محجوزة المساحة، ومفيش ملفات زيادة.</p>
  <img src="https://picsum.photos/id/1040/800/450" alt="مثال" width="800" height="450" loading="lazy">
</div>

<style>
  :root { --text: #e2e8f0; --muted: #94a3b8; --accent: #7dd3fc; }
  body { margin: 0; background: #0d1522; color: var(--text);
         font-family: system-ui, -apple-system, "Segoe UI", sans-serif; }
  .hero { max-width: 60ch; margin-inline: auto; padding: 24px; }
  h1 { font-size: clamp(1.3rem, 3vw, 1.9rem); color: var(--accent); margin: 0 0 10px; }
  p { color: var(--muted); line-height: 1.8; margin: 0 0 16px; }
  img { width: 100%; height: auto; aspect-ratio: 16 / 9; object-fit: cover;
        border-radius: 12px; display: block; }
</style>""",
         steps=['افتح تاب Network واعمل Reload وعدّ الملفات اللي بتنزل',
                'غيّر <code>font-family</code> لخط ويب من Google Fonts وقارن وقت الرسم',
                'شيل <code>aspect-ratio</code> و<code>width</code> وشوف الاهتزاز في التخطيط',
                'شغّل Lighthouse على نسخة محلية وقارن الدرجة قبل وبعد التحسينات',
                'جرّب Throttling على Slow 3G وشوف إيه أول حاجة بتظهر'],
         mistake='تحميل أربع أوزان من خط عربي كبير على كل صفحة. النتيجة ميجابايت ونص إضافية، والنص بيختفي ثانية كاملة قبل ما يظهر.',
         ex='خد صفحة من شغلك وشيل منها كل ملف مش محتاجه، وحط <code>font-display: swap</code> لو بتستخدم خط ويب، وقيس الفرق.',
         desc='مستوى ٢٥ في HTML وCSS: الخطوط والصور وCSS وJS وأثرهم على السرعة، القياس بأدوات المتصفح، والهدف الواقعي.'),

    dict(n=326, slug='ht-26', file='ht-26.html',
         short='ميتا ومشاركة',
         title='الميتا والمشاركة: شكل الرابط قبل ما يتفتح',
         lede='لما حد يشارك صفحتك، اللي بيظهر مش تصميمك، هو العنوان والوصف والصورة اللي انت كتبتهم. أو اللي كتبه المتصفح بدالك.',
         body_html="""    <section class="read">
      <p>وسوم <code>meta</code> في <code>head</code> هي اللي بتوصف الصفحة لمحركات البحث وللمنصات اللي بتشارك الروابط. الحاجات الأساسية قليلة: <code>title</code> واضح، <code>description</code> جملة واحدة مفيدة، <code>viewport</code> للموبايل، و<code>charset</code> للترميز.</p>
      <h3 class="sub">العنوان والوصف</h3>
      <p>العنوان هو أهم سطر في الصفحة من ناحية الظهور في البحث. خليه ٥٠ لـ٦٠ حرف، ويقول الموضوع بوضوح من غير حشو. والوصف ١٤٠ لـ١٦٠ حرف، وبيعرض فايدة الصفحة مش قايمة كلمات. العنوان والوصف مش مكان لتكرار كلمات مفتاحية، ده مكان لإقناع حد إن الصفحة تستاهل يفتحها.</p>
      <h3 class="sub">Open Graph</h3>
      <p>لما تشارك رابط على واتساب أو لينكدإن، المنصة بتقرا وسوم <code>og:</code>. أربعة بيكفوا: <code>og:title</code> و<code>og:description</code> و<code>og:image</code> و<code>og:url</code>. صورة المشاركة تكون بمقاس ١٢٠٠×٦٣٠ تقريبًا، وواضحة من غير نص صغير، لأن المنصات بتقصها. ومن غيرهم المنصة بتخمّن، والتخمين بيطلع غلط كتير.</p>
      <h3 class="sub">اللغة والاتجاه</h3>
      <p><code>lang="ar"</code> و<code>dir="rtl"</code> على وسم <code>html</code> مش تفاصيل شكل. محركات البحث وقارئات الشاشة بيستخدموهم في فهم الصفحة ونطقها. ولو الصفحة فيها أجزاء بلغة تانية، حدد اللغة على الجزء ده مش على الصفحة كلها.</p>
      <h3 class="sub">الكانونيكال والخريطة</h3>
      <p>لو نفس المحتوى متاح بأكتر من رابط، <code>link rel="canonical"</code> بيقول لمحرك البحث أي نسخة هي الأصلية. و<code>sitemap.xml</code> ملف بسيط بيسرد صفحات موقعك، بيساعد في الفهرسة. الحاجتين دول مفيدين بس مش سحر: المحتوى الجيد والروابط من مواقع تانية هما اللي بيجيبوا زيارات.</p>
      <h3 class="sub">اللي بيتجاهله الناس</h3>
      <p>الصفحة اللي عنوانها «الصفحة الرئيسية» ومفيش فيها وصف بتظهر في البحث بشكل ضعيف مهما كان تصميمها حلو. والوسوم دي بتتكتب مرة واحدة لكل صفحة، وبتتنسى، فحطها في قايمة تحقق قبل النشر.</p>
    </section>""",
         code="""<div class="prev">
  <div class="thumb"></div>
  <div class="txt">
    <p class="site">موقعي</p>
    <h3>شكل الرابط لما حد يشاركه</h3>
    <p class="desc">العنوان والوصف والصورة اللي انت كتبتهم، مش اللي المنصة تخمّنه.</p>
    <p class="url">mysite.example/ht-26</p>
  </div>
</div>

<style>
  body { background: #0d1522; font-family: system-ui, sans-serif; padding: 20px; }
  .prev { display: flex; gap: 14px; max-width: 520px; padding: 12px;
          border: 1px solid #22314d; border-radius: 14px; background: #111c2e; }
  .thumb { flex: 0 0 120px; height: 90px; border-radius: 10px;
           background: linear-gradient(135deg, #1d4ed8, #0ea5e9); }
  .txt { min-width: 0; }
  .site { margin: 0 0 4px; font-size: 12px; color: #94a3b8; }
  h3 { margin: 0 0 6px; font-size: 15px; color: #e2e8f0; }
  .desc { margin: 0 0 8px; font-size: 13px; color: #cbd5e1; line-height: 1.7; }
  .url { margin: 0; font-size: 12px; color: #7dd3fc; }
</style>""",
         steps=['اكتب عنوان ٦٠ حرف لصفحتك وعدّ الحروف فعليًا',
                'اكتب وصف ١٥٠ حرف بيقول فايدة الصفحة',
                'حط وسوم <code>og:</code> الأربعة في <code>head</code> وشوف شكلها في معاينة',
                'غيّر <code>lang</code> لـ<code>en</code> وشوف إيه اللي بيتغير في قارئ الشاشة',
                'جرّب تشوف صفحتك على شاشة الموبايل من غير وسم <code>viewport</code>'],
         mistake='نسيان <code>meta name="viewport"</code>. الصفحة بتظهر مصغّرة على الموبايل وكأنها شاشة كمبيوتر، وكل الستايل المتجاوب بيبقى بلا فايدة.',
         ex='حط لصفحتك عنوان ووصف ووسوم مشاركة أربعة و<code>viewport</code>، واعمل معاينة لشكل الرابط على منصة واحدة.',
         desc='مستوى ٢٦ في HTML وCSS: وسوم الميتا، العنوان والوصف، Open Graph، اللغة والاتجاه، والكانونيكال.'),

    dict(n=327, slug='ht-27', file='ht-27.html',
         short='مشروع تسجيل',
         title='مشروع: صفحة تسجيل كاملة',
         lede='ده أول مشروع بيجمع كل حاجة: هيكل دلالي، فورم بتحقق، حالات واضحة، وتخطيط متجاوب. صفحة واحدة بس مبنية صح.',
         body_html="""    <section class="read">
      <p>المشروع ده صفحة تسجيل كاملة: عنوان، وصف قصير، فورم فيه اسم وإيميل وكلمة مرور وتشيك بوكس شروط، وزرار إرسال، ورابط للدخول. الهدف إنك تبنيها بنفسك من غير ما تنسخ كود، وتستخدم كل حاجة اتعلمتها في المستويات اللي فاتت.</p>
      <h3 class="sub">الخطوات بالترتيب</h3>
      <p>ابدأ بالهيكل قبل الستايل: <code>main</code> جواه <code>h1</code> ووصف، وبعده <code>form</code> فيه <code>fieldset</code> و<code>legend</code>. كل حقل ليه <code>label</code> مربوط، ونوع مناسب (<code>email</code>، <code>password</code>، <code>text</code>)، وسمات تحقق (<code>required</code>، <code>minlength</code>). بعد ما الهيكل يبقى سليم، ضيف الستايل بالمتغيرات.</p>
      <h3 class="sub">قرارات التخطيط</h3>
      <p>الكارت في النص بعرض أقصى ٤٢٠ بكسل، ومسافات من نظام ثابت، وحقول بعرض كامل. الحواف والحالات بتاخد ألوان من المتغيرات، وحلقة التركيز واضحة. الفورم على الموبايل بيملأ العرض، وعلى الشاشة الكبيرة بيفضل كارت متمركز.</p>
      <h3 class="sub">حالات لازم تجربها</h3>
      <p>حقل فاضي، إيميل ناقص، كلمة مرور قصيرة، تشيك بوكس مش محدد، وحقل صح. كل حالة لازم يكون ليها شكل واضح ورسالة مفهومة. جرّب الفورم كله بالكيبورد من غير ما تلمس الماوس، وتأكد إن الترتيب منطقي وإن الزرار بيشتغل بمفتاح الدخول.</p>
      <h3 class="sub">التحقق النهائي</h3>
      <p>شوف الصفحة على عرض ٣٦٠ بكسل، وتأكد إن مفيش تمرير أفقي وإن النص مش صغير. شوفها على عرض ١٤٤٠، وتأكد إن الكارت مش متمدد بشكل غريب. وشوفها بمكبر شاشة ٢٠٠٪، وتأكد إن كل حاجة لسه مقروءة. التلات اختبارات دول بيكشفوا أغلب مشاكل التخطيط.</p>
      <h3 class="sub">التسليم</h3>
      <p>ملف واحد <code>register.html</code> فيه الستايل جواه، من غير أي مكتبة. الحجم المستهدف أقل من ١٥ كيلوبايت، ومفيش صور. لو قدرت تعملها كده، يبقى انت مش محتاج أي إطار عمل لصفحة تسجيل.</p>
    </section>""",
         code="""<main class="page">
  <h1>اعمل حسابك</h1>
  <p class="sub">دقيقة واحدة، وبعدها تبدأ من المستوى الأول.</p>

  <form class="form">
    <label for="nm">الاسم</label>
    <input id="nm" type="text" required minlength="2" autocomplete="name">

    <label for="em2">الإيميل</label>
    <input id="em2" type="email" required autocomplete="email">

    <label for="pw">كلمة المرور</label>
    <input id="pw" type="password" required minlength="8" autocomplete="new-password">
    <p class="hint">٨ حروف على الأقل.</p>

    <label class="row"><input type="checkbox" required> موافق على الشروط</label>

    <button type="submit">اعمل الحساب</button>
    <p class="alt">عندك حساب؟ <a href="#">ادخل</a></p>
  </form>
</main>

<style>
  :root { --bg: #0b1220; --panel: #111c2e; --line: #22314d;
          --text: #e2e8f0; --muted: #94a3b8; --accent: #38bdf8; --pad: 16px; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--text);
         font-family: system-ui, sans-serif; }
  .page { max-width: 420px; margin-inline: auto; padding: 32px 16px; }
  h1 { font-size: clamp(1.2rem, 3vw, 1.6rem); margin: 0 0 6px; }
  .sub { margin: 0 0 20px; color: var(--muted); font-size: 14px; }
  .form { background: var(--panel); border: 1px solid var(--line);
          border-radius: 14px; padding: var(--pad); }
  label { display: block; font-size: 13px; color: #cbd5e1; margin: 12px 0 6px; }
  input[type=text], input[type=email], input[type=password] {
    width: 100%; padding: 10px 12px; border-radius: 8px; color: var(--text);
    background: #0b1220; border: 1px solid var(--line); }
  input:user-invalid { border-color: #f87171; }
  input:focus-visible { outline: 2px solid var(--accent); outline-offset: 1px; }
  .hint { margin: 6px 0 0; font-size: 12px; color: var(--muted); }
  .row { display: flex; gap: 8px; align-items: center; }
  button { width: 100%; margin-top: 14px; padding: 11px; border: 0;
           border-radius: 9px; background: var(--accent); color: #06202e;
           font-weight: 700; cursor: pointer; }
  .alt { margin: 12px 0 0; font-size: 13px; color: var(--muted); text-align: center; }
  .alt a { color: var(--accent); }
</style>""",
         steps=['ابنِ الهيكل الأول من غير ستايل واتأكد إنه مفهوم كنص',
                'ضيف المتغيرات والحقول والحالات واحد ورا التاني',
                'جرّب إرسال الفورم فاضي وشوف رسائل المتصفح',
                'اتنقل بالفورم كله بمفتاح Tab من غير ما تلمس الماوس',
                'شوف الصفحة على عرض ٣٦٠ وعلى ١٤٤٠ وقارن'],
         mistake='بناء الفورم من <code>div</code> وحقول من غير تسميات. الشكل بيبان تمام، لكن المستخدم مش عارف حقل إيه، وقارئ الشاشة مش بيلاقي اسم.',
         ex='اعمل صفحة تسجيل كاملة بملف واحد: هيكل دلالي، فورم بتحقق، حالات واضحة، وتخطيط متجاوب على ٣٦٠ بكسل.',
         desc='مشروع مستوى ٢٧: صفحة تسجيل كاملة بفورم متحقق، حالات، وتخطيط متجاوب في ملف واحد.'),

    dict(n=328, slug='ht-28', file='ht-28.html',
         short='مشروع هبوط',
         title='مشروع: صفحة هبوط من قسم واحد',
         lede='صفحة الهبوط بتجاوب على تلات أسئلة: إيه ده، لمين، وأعمل إيه بعد كده. لو الصفحة مش بتجاوب عليهم في أول شاشة، التصميم مش هينفع.',
         body_html="""    <section class="read">
      <p>الصفحة دي بتُستخدم عشان تشرح حاجة واحدة وتخلي الزائر يعمل خطوة واحدة. الهيكل ثابت تقريبًا: عنوان واضح، سطر شرح، زرار أساسي، صورة أو شكل، وبعده تفاصيل قصيرة. اللي بيتغير هو المحتوى مش البنية.</p>
      <h3 class="sub">أول شاشة</h3>
      <p>العنوان بيقول الفايدة مش اسم المنتج. «اتعلم HTML في أسبوع بمشاريع صغيرة» أنفع من «كورس HTML». السطر اللي تحته بيضيف معلومة واحدة: لمين وليه. والزرار بيقول الخطوة بوضوح: «ابدأ المستوى الأول» أنفع من «اضغط هنا». وحاجة واحدة بس أساسية في الشاشة الأولى، مش تلات أزرار بتتنافس.</p>
      <h3 class="sub">البنية</h3>
      <p>قسم أول (عنوان + زرار + صورة)، قسم تاني فيه ٣ نقاط فايدة، قسم تالت فيه سؤال متكرر أو تفاصيل، وتذييل فيه رابط واحد. البنية دي بتشتغل في أي مجال، والتغيير بيبقى في النصوص والصور. استخدم <code>section</code> مع عنوان لكل قسم، وده بيساعد الدلالة وقارئ الشاشة.</p>
      <h3 class="sub">التخطيط</h3>
      <p>على الشاشة الكبيرة، القسم الأول عمودين: نص وصورة. على الموبايل، عمود واحد والنص الأول. استخدم <code>grid</code> مع <code>grid-template-columns: repeat(auto-fit, minmax(280px, 1fr))</code> وده بيحل الحالتين من غير media query. والمسافات بين الأقسام تبقى أكبر من المسافات جوه القسم، عشان الفصل يبان.</p>
      <h3 class="sub">الصور والألوان</h3>
      <p>صورة واحدة قوية أنفع من أربع صور متوسطة. لون أساسي واحد للزرار والروابط، وخلفية هادية، ونص بتباين كافي. أي لون زيادة لازم يكون له سبب. والزرار لازم يبان كزرار: خلفية واضحة، حواف، وحالة hover وfocus.</p>
      <h3 class="sub">قايمة تحقق</h3>
      <p>قبل ما تسلّم: هل الفايدة واضحة في أول سطر؟ هل فيه زرار واحد أساسي؟ هل الصفحة مقروءة على ٣٦٠ بكسل؟ هل كل حاجة بتوصل بالكيبورد؟ هل الصورة ليها <code>alt</code>؟ لو كل الإجابات أيوه، الصفحة جاهزة.</p>
    </section>""",
         code="""<main>
  <section class="hero">
    <div class="txt">
      <p class="tag">كورس مجاني</p>
      <h1>اتعلم HTML وCSS بمشاريع صغيرة</h1>
      <p class="lead">٣٠ مستوى، كل مستوى صفحة واحدة بتعملها بإيدك، من غير أي مكتبة.</p>
      <a class="btn" href="#">ابدأ المستوى الأول</a>
    </div>
    <div class="art"></div>
  </section>

  <section class="pts">
    <div class="pt"><b>مشروع كل مستوى</b><span>مش فيديوهات بس، بتعمل صفحة كل مرة.</span></div>
    <div class="pt"><b>بدون مكتبات</b><span>HTML وCSS بس، عشان تفهم الأساس.</span></div>
    <div class="pt"><b>عربي RTL</b><span>كل الأمثلة مبنية للاتجاه العربي.</span></div>
  </section>
</main>

<style>
  :root { --bg: #0b1220; --line: #22314d; --text: #e2e8f0;
          --muted: #94a3b8; --accent: #38bdf8; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--text); font-family: system-ui, sans-serif; }
  main { max-width: 960px; margin-inline: auto; padding: 28px 16px; }
  .hero { display: grid; gap: 20px; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
          align-items: center; }
  .tag { margin: 0 0 8px; font-size: 12px; color: var(--accent); }
  h1 { margin: 0 0 10px; font-size: clamp(1.4rem, 4vw, 2.1rem); line-height: 1.35; }
  .lead { margin: 0 0 18px; color: var(--muted); line-height: 1.8; }
  .btn { display: inline-block; padding: 12px 18px; border-radius: 10px;
         background: var(--accent); color: #06202e; font-weight: 700;
         text-decoration: none; }
  .btn:focus-visible { outline: 3px solid #fff; outline-offset: 2px; }
  .art { height: 180px; border-radius: 16px; border: 1px solid var(--line);
         background: linear-gradient(135deg, #1d4ed8, #0ea5e9); }
  .pts { display: grid; gap: 12px; margin-top: 32px;
         grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }
  .pt { padding: 14px; border: 1px solid var(--line); border-radius: 12px; background: #111c2e; }
  .pt b { display: block; margin-bottom: 6px; font-size: 14px; color: var(--accent); }
  .pt span { font-size: 13px; color: var(--muted); line-height: 1.7; }
</style>""",
         steps=['غيّر العنوان لاسم منتج وشوف الفايدة ضاعت إزاي',
                'زوّد زرار تاني بنفس البروز في أول الشاشة وقارن',
                'غيّر <code>minmax</code> لـ<code>320px</code> وشوف نقطة التحول',
                'شيل <code>align-items: center</code> وشوف محاذاة العمودين',
                'صغّر لعرض ٣٦٠ وشوف الترتيب والمسافات'],
         mistake='حط تلات أزرار بنفس الوزن في أول شاشة. الزائر مش بيعرف الخطوة الأساسية، والنتيجة إنه بيمشي من غير ما يدوس حاجة.',
         ex='اعمل صفحة هبوط بقسم أول فيه عنوان وزرار وصورة، وقسم تلات نقاط فايدة، وكلها متجاوبة من غير media query.',
         desc='مشروع مستوى ٢٨: صفحة هبوط بقسم أول ونقاط فايدة، تخطيط متجاوب، وقايمة تحقق قبل التسليم.'),

    dict(n=329, slug='ht-29', file='ht-29.html',
         short='CSS حديث',
         title='CSS الحديث: أدوات وصلت ومش محتاجة مكتبة',
         lede='حاجات كتير كانت بتحتاج JavaScript بقت في CSS. معرفتها بتوفر عليك مكتبات، بس محتاجة تعرف حدود دعم المتصفحات.',
         body_html="""    <section class="read">
      <p>CSS اتطور كتير في السنين الأخيرة، وفيه أدوات بقت بتغطي حالات كانت مستحيلة من غير سكربت. الأربعة اللي بتفرق أكتر في الشغل اليومي: استعلامات الحاوية، <code>:has</code>، التداخل (nesting)، وخصائص منطقية بدل الاتجاهية.</p>
      <h3 class="sub">استعلامات الحاوية</h3>
      <p>الـmedia query بتسأل عن عرض الشاشة. استعلام الحاوية بيسأل عن عرض الأب: <code>@container (min-width: 400px)</code>. الفرق مهم في المكوّنات: نفس الكارت ممكن يظهر في سايدبار ضيق وفي محتوى واسع، والستايل بيتظبط على حسب مكانه مش على حسب الشاشة. لازم تحدد <code>container-type: inline-size</code> على الأب الأول.</p>
      <h3 class="sub">:has</h3>
      <p><code>:has</code> بتخليك تختار الأب على حسب اللي جواه. مثال: كارت فيه صورة يبقى ليه ستايل مختلف. قبل كده كانت الحالة دي محتاجة JavaScript أو صنف زيادة في HTML. الأداة قوية، وأخطر استخدام ليها إنها تتحول لحسابات معقدة في كل مكان؛ استخدمها للحالات الواضحة بس.</p>
      <h3 class="sub">التداخل</h3>
      <p>بقى ممكن تكتب القواعد جوه بعض بـ<code>&</code> بدل تكرار المحدد. الكود بيبقى أقرب للشكل اللي بتفكر بيه، وأسهل في القراية. بس خد بالك: التداخل العميق بيصعّب تتبع الأولوية، فخليه مستوى أو مستويين بالكتير.</p>
      <h3 class="sub">الخصائص المنطقية</h3>
      <p><code>margin-inline-start</code> بدل <code>margin-left</code>، و<code>padding-block</code> بدل <code>padding-top/bottom</code>. الفايدة إن الصفحة بتشتغل صح في العربي والإنجليزي من غير نسختين من الستايل. لأي مشروع عربي، الخصائص دي بتوفر وقت حقيقي.</p>
      <h3 class="sub">قبل ما تستخدمها</h3>
      <p>كل أداة جديدة محتاجة تشوف دعم المتصفحات الحالي على caniuse، ومحتاج تعرف إيه اللي بيحصل لو مش مدعومة. القاعدة: استخدمها كتحسين، وسيب أساس الصفحة شغال من غيرها. الصفحة اللي بتشتغل على المتصفحات القديمة وبتبان أحسن على الجديدة هي الاختيار الصح.</p>
    </section>""",
         code="""<div class="wrap">
  <article class="card">
    <h3>كارت بيتظبط على حسب مكانه</h3>
    <p>صغّر نافذة المتصفح، وشوف شكل الكارت بيتغير لما الحاوية تضيق.</p>
  </article>
</div>

<style>
  body { background: #0b1220; color: #e2e8f0; font-family: system-ui, sans-serif; padding: 20px; }
  .wrap { container-type: inline-size; max-width: 520px; }
  .card { padding: 16px; border-radius: 12px; background: #111c2e;
          border: 1px solid #22314d; }
  .card h3 { margin: 0 0 8px; font-size: 15px; color: #7dd3fc; }
  .card p { margin: 0; font-size: 14px; color: #cbd5e1; line-height: 1.8; }

  @container (min-width: 380px) {
    .card { padding: 22px; border-color: #38bdf8; }
    .card h3 { font-size: 18px; }
  }

  .card:has(h3) { border-inline-start-width: 3px; border-inline-start-color: #38bdf8; }
</style>""",
         steps=['غيّر <code>min-width</code> في <code>@container</code> لـ<code>200px</code> وشوف نقطة التغير',
                'شيل <code>container-type</code> وشوف الاستعلام بيبطل يشتغل',
                'استبدل <code>margin</code> في أي قاعدة بـ<code>margin-inline-start</code> وقارن في RTL',
                'أعد كتابة قاعدة بسيطة بالتداخل مع <code>&</code>',
                'جرّب <code>:has</code> لحالة تانية زي كارت فيه زرار'],
         mistake='استخدام أدوات حديثة كأساس للصفحة من غير بديل. النتيجة إن الصفحة بتشتغل عندك وبتنهار عند نسبة من المستخدمين على متصفحات أقدم.',
         ex='اعمل كارت بيتغير شكله باستعلام حاوية، وفيه قاعدة <code>:has</code>، وكل المسافات بخصائص منطقية.',
         desc='مستوى ٢٩ في HTML وCSS: استعلامات الحاوية، :has، التداخل، الخصائص المنطقية، وحدود دعم المتصفحات.'),

    dict(n=330, slug='ht-30', file='ht-30.html',
         short='مشروع نهائي',
         title='المشروع النهائي: صفحتك الشخصية على النت',
         lede='آخر مستوى: صفحة شخصية كاملة، من الهيكل لحد النشر على GitHub Pages، بـHTML وCSS بس.',
         body_html="""    <section class="read">
      <p>المشروع ده بيجمع الكورس كله في صفحة واحدة تنشرها وتبعت لينكها لأي حد. صفحة شخصية بسيطة: مين انت، إيه اللي بتعمله، شغل اخترته، وإزاي يتواصلوا معاك. مفيش حاجة زيادة، وكل حاجة فيها ليها سبب.</p>
      <h3 class="sub">الهيكل</h3>
      <p>رأس فيه اسمك وسطر واحد بيعرّفك، قسم «عنّي» بثلاث جمل، قسم «شغل» فيه ٢ لـ٤ كروت لمشاريعك، قسم تواصل فيه إيميلك ورابط واحد تاني، وتذييل بسنة النشر. استخدم <code>header</code> و<code>main</code> و<code>section</code> و<code>footer</code>، وكل قسم ليه عنوان. الهيكل ده كافي لأي حد، ومش محتاج تعقيد.</p>
      <h3 class="sub">الستايل</h3>
      <p>متغيرات في <code>:root</code> للألوان والمسافات، خط نظام، وحاوية بعرض ٧٠٠ بكسل تقريبًا. الكروت في شبكة بتظبط نفسها، والزرار بحالة hover وfocus. اتجنب أي مكتبة: الصفحة كلها لازم تطلع في ملف واحد أقل من ٢٠ كيلوبايت.</p>
      <h3 class="sub">النشر</h3>
      <p>ارفع الملفات على مستودع GitHub، وفعّل GitHub Pages من إعدادات المستودع على الفرع الرئيسي. بعد دقيقة أو دقيقتين الصفحة بتبقى على رابط <code>username.github.io/repo</code>. لو سمّيت المستودع <code>username.github.io</code>، الصفحة بتبقى على الدومين من غير مسار.</p>
      <h3 class="sub">قبل النشر</h3>
      <p>اختبر على ٣٦٠ بكسل، وتأكد إن مفيش تمرير أفقي. اختبر بالكيبورد، وتأكد إن حلقة التركيز باينة. شوف التباين، وتأكد إن النص مقروء. راجع <code>title</code> و<code>description</code> ووسوم المشاركة. وتأكد إن كل رابط شغال، وإن الإيميل مكتوب صح حرف بحرف.</p>
      <h3 class="sub">بعد النشر</h3>
      <p>افتح الرابط من موبايل تاني، وشاركه في محادثة مع نفسك وشوف شكل المعاينة. الصفحة المنشورة بتبان مختلفة عن المحلية دايمًا، والمراجعة بعد النشر هي اللي بتكشف الفرق. وبعد كده، كل شهر ضيف مشروع جديد، الصفحة بتنمو بالتحديث مش بالتصميم.</p>
    </section>""",
         code="""<header class="hdr">
  <h1>اسمك هنا</h1>
  <p class="one">بابني صفحات ويب بـHTML وCSS، وبتعلم كل يوم حاجة جديدة.</p>
</header>

<main>
  <section>
    <h2>عنّي</h2>
    <p>ثلاث جمل بس: مين انت، إيه اللي بتعمله دلوقتي، وإيه اللي بتتعلمه.</p>
  </section>

  <section>
    <h2>شغل اخترته</h2>
    <div class="grid">
      <article class="c"><h3>صفحة تسجيل</h3><p>فورم بتحقق وحالات واضحة.</p></article>
      <article class="c"><h3>صفحة هبوط</h3><p>قسم أول وزرار واحد ونقاط فايدة.</p></article>
    </div>
  </section>

  <section>
    <h2>تواصل</h2>
    <p><a href="mailto:you@example.com">you@example.com</a></p>
  </section>
</main>

<footer class="ftr"><p>© 2026 — كل الحقوق محفوظة.</p></footer>

<style>
  :root { --bg: #0b1220; --panel: #111c2e; --line: #22314d;
          --text: #e2e8f0; --muted: #94a3b8; --accent: #38bdf8; }
  * { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--text);
         font-family: system-ui, sans-serif; line-height: 1.8; }
  .hdr, main, .ftr { max-width: 700px; margin-inline: auto; padding-inline: 16px; }
  .hdr { padding-block: 40px 20px; }
  .hdr h1 { margin: 0 0 8px; font-size: clamp(1.5rem, 4vw, 2.2rem); }
  .one { margin: 0; color: var(--muted); }
  section { padding-block: 20px; border-top: 1px solid var(--line); }
  h2 { font-size: 1.05rem; color: var(--accent); margin: 0 0 10px; }
  .grid { display: grid; gap: 12px; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); }
  .c { padding: 14px; border-radius: 12px; background: var(--panel); border: 1px solid var(--line); }
  .c h3 { margin: 0 0 6px; font-size: 14px; }
  .c p { margin: 0; font-size: 13px; color: var(--muted); }
  a { color: var(--accent); }
  a:focus-visible { outline: 3px solid #7dd3fc; outline-offset: 2px; }
  .ftr { padding-block: 24px; color: var(--muted); font-size: 13px; }
</style>""",
         steps=['بدّل النصوص ببياناتك الحقيقية واسمك وإيميلك',
                'ضيف مشروع تالت من مستويات الكورس بكارت زي الباقي',
                'اختبر الصفحة على عرض ٣٦٠ بكسل وتأكد من عدم وجود تمرير أفقي',
                'ارفع الملفات على مستودع GitHub وفعّل Pages',
                'افتح الرابط من موبايل وشاركه في محادثة وشوف المعاينة'],
         mistake='تأجيل النشر لحد ما الصفحة تبقى مثالية. الصفحة المنشورة البسيطة بتعلّمك أكتر من صفحة محلية محفوظة شهر، والنشر بيخليك تشوف مشاكل مش ظاهرة على جهازك.',
         ex='انشر صفحة شخصية كاملة بملف واحد: رأس وعنّي وشغل وتواصل، متجاوبة ومختبرة بالكيبورد، على GitHub Pages.',
         desc='مشروع مستوى ٣٠: صفحة شخصية كاملة بـHTML وCSS، مع خطوات النشر على GitHub Pages وقايمة تحقق قبل وبعد النشر.'),
]
