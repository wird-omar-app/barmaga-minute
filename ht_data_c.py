# -*- coding: utf-8 -*-
"""HTML وCSS — المستويات ٣١٣-٣١٨ (الجزء التالت: تخطيط متقدم وحركة)."""

LESSONS_C = [
    dict(n=313, slug='ht-13', file='ht-13.html',
         short='فليكس عملي',
         title='Flexbox عملي: توزيع العناصر على محور',
         lede='Flex مش أداة "تحط العناصر جنب بعض" وبس. هو نظام محاور: انت بتقول العناصر تترتب على محور، وتحدد مين يتمدد ومين يقف مكانه.',
         body_html="""    <section class="read">
      <p>لما تحط <code>display: flex</code> على عنصر، كل أولاده المباشرين بيبقوا عناصر مرنة بتترتب على محور واحد. المحور الأساسي هو اتجاه الترتيب، والمحور المتقاطع هو العمودي عليه. في صفحة عربية <code>dir="rtl"</code>، المحور الأساسي بيمشي من اليمين للشمال، وده اللي بيخلي <code>flex-direction: row</code> يبدأ من اليمين من غير ما تكتب حاجة إضافية.</p>
      <h3 class="sub">التلات خصائص اللي بتغطي ٩٠٪ من الشغل</h3>
      <p><code>justify-content</code> بيوزّع العناصر على المحور الأساسي، و<code>align-items</code> بيظبطهم على المحور المتقاطع، و<code>gap</code> بيحط مسافة بينهم من غير هوامش. الفرق بين التلاتة ده هو أول حاجة بتتلخبط فيها، والقاعدة بسيطة: لو عايز حركة في اتجاه الترتيب استخدم justify، ولو عايز حركة في الاتجاه العمودي استخدم align، ولو عايز مسافة استخدم gap ومتلمسش الهوامش.</p>
      <h3 class="sub">مين يتمدد ومين يفضل زي ما هو</h3>
      <p><code>flex: 1</code> معناه العنصر ياخد مساحة متساوية مع إخوته ويتمدد لو فيه فاضي. الاختصار ده بيفك لثلاث خصائص: <code>flex-grow</code> قد إيه يتمدد، و<code>flex-shrink</code> قد إيه ينضغط، و<code>flex-basis</code> طوله قبل التمدد. لو عايز عنصر ثابت زي أيقونة أو زرار، حط <code>flex: 0 0 auto</code> عشان ما يتمددش ولا ينضغط، وسيب الباقي يتمدد.</p>
      <h3 class="sub">الغلطة اللي بتتكرر</h3>
      <p>لما النص جوه عنصر مرن يفيض برة الكادر، السبب في الغالب إن العنصر مش عارف ينضغط. الحل <code>min-width: 0</code> على العنصر نفسه، لأن العناصر المرنة افتراضيًا بترفض تصغر أكتر من أصغر محتوى جواها. وحاجة تانية: <code>flex-wrap: wrap</code> بيسمح للعناصر تنزل سطر جديد بدل ما تنضغط لحد ما تبوظ الشكل.</p>
      <h3 class="sub">فين يخلص الفليكس</h3>
      <p>Flex مصمم للتوزيع في بعد واحد: شريط، صف أزرار، كارت فيه أيقونة ونص. لما تحتاج صفوف وأعمدة مع بعض، الفليكس بيبقى حل ملتوي، والـGrid هو الأداة الصح. اختار الأداة على حسب عدد الأبعاد اللي بتوزع فيها، مش على حسب اللي اتعودت عليه.</p>
    </section>""",
         code="""<div class="bar">
  <span class="logo">موقعي</span>
  <nav class="links">
    <a href="#">الرئيسية</a>
    <a href="#">المقالات</a>
    <a href="#">عنّي</a>
  </nav>
  <button class="cta">اشترك</button>
</div>

<style>
  .bar { display: flex; align-items: center; gap: 12px; padding: 12px 16px;
         background: #101a2b; border: 1px solid #22314d; border-radius: 12px; }
  .logo { font-weight: 700; color: #7dd3fc; }
  .links { display: flex; gap: 14px; margin-inline-start: auto; }
  .links a { color: #cbd5e1; text-decoration: none; font-size: 14px; }
  .cta { flex: 0 0 auto; padding: 8px 14px; border: 0; border-radius: 8px;
         background: #2563eb; color: #fff; cursor: pointer; }
</style>""",
         steps=['شيل <code>margin-inline-start: auto</code> من الروابط وشوف مكانها اتغير إزاي',
                'غيّر <code>align-items</code> لـ<code>flex-start</code> و<code>stretch</code> وقارن ارتفاع الزرار',
                'حط <code>flex: 1</code> على اللوجو وشوف المساحة اتوزعت إزاي',
                'زوّد <code>flex-wrap: wrap</code> على الشريط وصغّر نافذة المتصفح',
                'زوّد رابط رابع طويل وشوف الأزرار بتنضغط ولا بتنزل سطر جديد'],
         mistake='نسيان <code>gap</code> والاعتماد على هوامش على كل عنصر. النتيجة مسافات غير متساوية على الأطراف، وأول عنصر وآخر عنصر ليهم مسافة زيادة.',
         ex='اعمل شريط علوي فيه لوجو على اليمين وثلاث روابط في النص وزرار على الشمال، والزرار ما يتمددش ولا ينضغط.',
         desc='مستوى ١٣ في HTML وCSS: المحور الأساسي والمتقاطع، justify وalign وgap، تمدد العناصر بـflex، وحل مشكلة فيضان النص.'),

    dict(n=314, slug='ht-14', file='ht-14.html',
         short='شبكات Grid',
         title='Grid: شبكة صفوف وأعمدة في نفس الوقت',
         lede='لما تحتاج صفوف وأعمدة مع بعض، Flex بيبقى حل ملتوي. Grid بيحل ده في سطرين، وبيعمل كروت متساوية من غير أي حسابات.',
         body_html="""    <section class="read">
      <p>الـGrid بيحوّل العنصر الأب لشبكة: انت بتعرّف الأعمدة، والصفوف بتتولد لوحدها مع المحتوى. <code>display: grid</code> مع <code>grid-template-columns: repeat(3, 1fr)</code> معناه تلات أعمدة متساوية، و<code>1fr</code> وحدة بتقسم المساحة الفاضية بالتساوي بعد ما تتشال المسافات.</p>
      <h3 class="sub">الشبكة اللي بتظبط نفسها</h3>
      <p>أقوى سطر في Grid للمبتدئ هو <code>repeat(auto-fit, minmax(220px, 1fr))</code>. معناه: اعمل أعمدة بعرض ٢٢٠ بكسل على الأقل، ولو المساحة سمحت زوّد عدد الأعمدة، ولو ضاقت قلّلها. النتيجة إن الكروت بتترتب تلاتة على الشاشة الكبيرة وواحد على الموبايل من غير أي media query. الفرق بين <code>auto-fit</code> و<code>auto-fill</code>: الأول بيمدّد الأعمدة الفاضية، والتاني بيسيبها فاضية، فاختار على حسب اللي عايزه.</p>
      <h3 class="sub">المناطق المسمّاة</h3>
      <p>لما التخطيط فيه رأس وسايدبار ومحتوى وتذييل، <code>grid-template-areas</code> بيخلي الشكل مكتوب كنص:</p>
      <p>بتكتب الاسم في كل خانة، وبعدين تسند كل عنصر بمنطقته. الميزة إن التخطيط بقى مقروء، وتغيير ترتيب الشاشة الصغيرة بيبقى بسطر واحد بدل ما تلغبط كل الأرقام.</p>
      <h3 class="sub">إمتى تختار Grid وإمتى Flex</h3>
      <p>القاعدة العملية: لو بتوزّع في بعد واحد (شريط أو صف) اختار Flex. لو بتبني هيكل صفحة أو شبكة كروت في بعدين، اختار Grid. والاتنين بيتعايشوا: كارت جوه شبكة Grid ممكن يكون هو نفسه Flex جواه أيقونة ونص وزرار. مفيش تعارض، كل أداة في مكانها.</p>
      <h3 class="sub">حاجات صغيرة بتفرق</h3>
      <p><code>gap</code> شغال في الاتنين وبيلغي الحاجة لهوامش سالبة. و<code>align-content</code> في Grid بيوزّع الصفوف لو فيه مساحة زيادة، وده اللي بيفرق بين شبكة فوق وشبكة متمددة. و<code>place-items</code> اختصار لـalign-items وjustify-items مع بعض، مفيد في توسيط عنصر واحد في خانته.</p>
    </section>""",
         code="""<div class="grid">
  <article class="card"><h3>كارت أول</h3><p>نص قصير.</p></article>
  <article class="card"><h3>كارت تاني</h3><p>نص أطول شوية عشان نشوف الصفوف بتتمدد.</p></article>
  <article class="card"><h3>كارت تالت</h3><p>نص.</p></article>
</div>

<style>
  .grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
          gap: 12px; }
  .card { padding: 14px; border-radius: 12px; background: #111c2e;
          border: 1px solid #22314d; }
  .card h3 { margin: 0 0 6px; font-size: 16px; color: #7dd3fc; }
  .card p { margin: 0; color: #cbd5e1; font-size: 14px; }
</style>""",
         steps=['غيّر <code>auto-fit</code> لـ<code>auto-fill</code> وصغّر الشاشة، وقارن الفرق',
                'غيّر <code>200px</code> لـ<code>120px</code> وشوف عدد الأعمدة اتغير إزاي',
                'زوّد كارت رابع وخامس وشوف الصفوف بتتولد لوحدها',
                'استبدل التخطيط بـ<code>grid-template-areas</code> لرأس وسايدبار ومحتوى',
                'حط <code>place-items: center</code> على كارت واحد وشوف النص اتوسّط'],
         mistake='الاعتماد على Grid في كل حاجة، حتى شريط فيه تلات عناصر. النتيجة كود أطول من اللازم؛ في بعد واحد Flex أوضح وأسرع.',
         ex='اعمل شبكة كروت تظبط نفسها من تلات أعمدة على الشاشة الكبيرة لعمود واحد على الموبايل من غير media query.',
         desc='مستوى ١٤ في HTML وCSS: تعريف الأعمدة، repeat وminmax، auto-fit، مناطق الشبكة، والفرق بين Grid وFlex.'),

    dict(n=315, slug='ht-15', file='ht-15.html',
         short='متغيرات CSS',
         title='متغيرات CSS: نظام تصميم بدل أرقام مبعثرة',
         lede='لو اللون الأزرق مكتوب في عشرين مكان، تغييره بيبقى مشوار. المتغيرات بتحوّل الأرقام دي لاسم واحد بيتغير من مكان واحد.',
         body_html="""    <section class="read">
      <p>المتغير في CSS بيتكتب بـ<code>--</code> في الأول، وبيتقرا بـ<code>var()</code>. أشهر مكان لتعريفه هو <code>:root</code>، وده العنصر الأعلى في الصفحة، فالمتغير بيبقى متاح في كل حاجة تحته. الفايدة مش الاختصار، الفايدة إن القرار بقى في مكان واحد.</p>
      <h3 class="sub">إيه اللي يبقى متغير وإيه اللي لأ</h3>
      <p>خلي المتغيرات للأشياء اللي بتتكرر وتتغير مع بعض: الألوان، نصف قطر الحواف، الظلال، مقاسات المسافات، وعرض المحتوى الأقصى. متعملش متغير لكل رقم في الصفحة، لأن اللي بيكتر بلا سبب بيصعّب القراية بدل ما يسهّلها. نظام مسافات بسيط (٤، ٨، ١٢، ١٦، ٢٤) بيكفي أغلب الصفحات.</p>
      <h3 class="sub">الثيم الغامق والفاتح</h3>
      <p>أسهل طريقة لثيمين: عرّف المتغيرات في <code>:root</code> للفاتح، وأعد تعريف نفس الأسماء جوه <code>[data-theme="dark"]</code>، وبعد كده بدّل السمة على وسم <code>html</code>. كل العناصر اللي بتستخدم <code>var()</code> هتتغير لوحدها من غير ما تلمس أي قاعدة تانية. الطريقة دي أنضف من كتابة نسختين من كل ستايل.</p>
      <h3 class="sub">قيمة بديلة وحساب</h3>
      <p><code>var(--pad, 12px)</code> بيستخدم ١٢ بكسل لو المتغير مش معرّف. وده مفيد في المكوّنات اللي بتستخدم في أكتر من مكان. والمتغيرات بتشتغل جوه <code>calc()</code> عادي، فتقدر تعمل <code>calc(var(--gap) * 2)</code>. ملاحظة مهمة: المتغيرات مش بتشتغل في تعريف الـmedia query نفسه، لأنها بتتحسب بعد ما الشرط بيتقرا.</p>
      <h3 class="sub">وراثة وتوريث القيم</h3>
      <p>المتغيرات بتتورث زي أي خاصية تانية، وده معناه إنك تقدر تعيد تعريف متغير على مكوّن واحد بس، وكل اللي جواه ياخد القيمة الجديدة. الفكرة دي بتبني مكوّنات قابلة للتخصيص من غير ما تكرر الستايل: نفس الكارت بلون مختلف لمجرد إنك كتبت <code>--card-accent</code> جوه العنصر.</p>
    </section>""",
         code="""<div class="box">
  <h3>لوحة بسيطة</h3>
  <p>كل الألوان والمسافات جاية من متغيرات.</p>
  <button>زرار</button>
</div>

<style>
  :root {
    --bg: #0d1522;
    --panel: #111c2e;
    --line: #22314d;
    --text: #e2e8f0;
    --muted: #94a3b8;
    --accent: #38bdf8;
    --radius: 12px;
    --pad: 16px;
  }
  body { background: var(--bg); color: var(--text); font-family: system-ui, sans-serif; }
  .box { background: var(--panel); border: 1px solid var(--line);
         border-radius: var(--radius); padding: var(--pad); max-width: 360px; }
  .box h3 { margin: 0 0 8px; color: var(--accent); font-size: 16px; }
  .box p { margin: 0 0 12px; color: var(--muted); font-size: 14px; }
  button { background: var(--accent); color: #06202e; border: 0;
           border-radius: 8px; padding: 8px 14px; font-weight: 700; cursor: pointer; }
</style>""",
         steps=['غيّر <code>--accent</code> لأخضر وشوف كل حاجة اتغيرت من مكان واحد',
                'غيّر <code>--radius</code> لـ<code>4px</code> و<code>24px</code> وقارن',
                'ضيف <code>--pad: 28px</code> على <code>.box</code> نفسه بس وشوف الفرق',
                'ضيف سطر <code>calc()</code> بيستخدم <code>--pad</code> مضروب في ٢',
                'جرّب <code>var(--nope, 999px)</code> على الهوامش وشوف القيمة البديلة بتشتغل'],
         mistake='تسمية المتغيرات بأسماء شكلية زي <code>--blue</code>. لما اللون يتغير للبرتقالي الاسم بيبقى كذبة؛ سمّي بالدور: <code>--accent</code> أو <code>--text-muted</code>.',
         ex='اعمل نظام ألوان ومسافات في <code>:root</code>، واستخدمه في كارت واحد، وبعد كده غيّر لون واحد وشوف الصفحة كلها اتغيرت.',
         desc='مستوى ١٥ في HTML وCSS: تعريف المتغيرات، var والقيمة البديلة، نظام المسافات، والثيم الغامق بسمة واحدة.'),

    dict(n=316, slug='ht-16', file='ht-16.html',
         short='حالات وتفاعل',
         title='الحالات والانتقالات: الصفحة بترد على المستخدم',
         lede='الصفحة الساكنة بتبان ميتة. اللمسة اللي بتخليها حية هي إن العنصر يقول للمستخدم إنه شايفه، وإن حاجة هتحصل لما يدوس.',
         body_html="""    <section class="read">
      <p>لكل عنصر في الصفحة حالات: الحالة العادية، لما الماوس يعدي عليه <code>:hover</code>، لما ياخد تركيز بالكيبورد <code>:focus</code>، ولما يتداس عليه <code>:active</code>. الحالات دي مش زينة، هي اللي بتقول للمستخدم إن العنصر ده قابل للتفاعل.</p>
      <h3 class="sub">focus قبل hover</h3>
      <p>كتير بيكتبوا hover وبس، والنتيجة إن اللي بيتنقل بالكيبورد مش شايف هو فين. <code>:focus-visible</code> هو الحل الحديث: بيوري حلقة التركيز لما التنقل بالكيبورد، وبيخفيها لما الدوس بالماوس. أهم قاعدة: متشيلش حلقة التركيز بـ<code>outline: none</code> من غير ما تحط بديل واضح، لأن ده بيصعّب الاستخدام على ناس كتير.</p>
      <h3 class="sub">الانتقال بيفرق إزاي</h3>
      <p><code>transition</code> بيمرّر التغيير على مدة بدل ما يحصل فجأة. الشكل الكامل: الخاصية، المدة، منحنى السرعة، والتأخير. للتفاعلات الصغيرة، ١٥٠ لـ٢٥٠ مللي ثانية هي المنطقة الصح: أسرع من كده المستخدم مش بيلاحظ، وأبطأ من كده بيحس إن الواجهة بطيئة. ومنحنى <code>ease</code> أو <code>ease-out</code> بيدي إحساس طبيعي، و<code>linear</code> بيدي إحساس ميكانيكي.</p>
      <h3 class="sub">الخاصية الصح للانتقال</h3>
      <p>متعملش <code>transition: all</code>. ده بيعمل انتقال لكل خاصية بتتغير، بما فيها حاجات مش عايزها، وبيبطّأ الصفحة. اكتب الخاصية بالاسم: <code>background-color</code>، <code>transform</code>، <code>border-color</code>. ولو محتاج أكتر من خاصية، افصلهم بفاصلة. الخاصيتين الأرخص في الأداء هما <code>transform</code> و<code>opacity</code>، لأن المتصفح بيعالجهم من غير ما يعيد حساب التخطيط.</p>
      <h3 class="sub">احترام تفضيل المستخدم</h3>
      <p>فيه ناس بتفضل حركة أقل، وبعضهم بيحس بالدوار من الحركة الزيادة. سطر واحد بيحترم التفضيل ده: <code>@media (prefers-reduced-motion: reduce)</code> وبتقلل فيه المدد أو بتشيلها. السطر ده مش رفاهية، هو فرق بين صفحة مريحة وصفحة متعبة لنسبة من المستخدمين.</p>
    </section>""",
         code="""<button class="btn">دوس عليّ</button>
<a class="link" href="#">رابط بيتنقل بالكيبورد</a>

<style>
  body { background: #0d1522; font-family: system-ui, sans-serif; padding: 20px; }
  .btn { background: #1d4ed8; color: #fff; border: 0; border-radius: 10px;
         padding: 12px 18px; font-size: 15px; cursor: pointer;
         transition: background-color .2s ease, transform .15s ease; }
  .btn:hover { background: #2563eb; }
  .btn:active { transform: scale(.97); }
  .btn:focus-visible { outline: 3px solid #7dd3fc; outline-offset: 2px; }
  .link { display: inline-block; margin-inline-start: 16px; color: #7dd3fc; }
  .link:hover { text-decoration: none; }
  .link:focus-visible { outline: 3px solid #7dd3fc; outline-offset: 2px; }
  @media (prefers-reduced-motion: reduce) {
    .btn { transition: none; }
  }
</style>""",
         steps=['غيّر مدة الانتقال لـ<code>.6s</code> ولاحظ الإحساس البطء',
                'شيل <code>:focus-visible</code> وجرّب التنقل بمفتاح Tab',
                'استبدل <code>transform: scale(.97)</code> بتغيير <code>padding</code> وقارن سلاسة الحركة',
                'ضيف <code>transition: all</code> بدل الخاصيتين وشوف الفرق في السلوك',
                'زوّد حالة <code>:disabled</code> بلون باهت ومؤشر ممنوع'],
         mistake='كتابة hover بس من غير focus. اللي بيستخدم الكيبورد بيضيع في الصفحة، والزرار بيبقى مش باين إنه متحدد.',
         ex='اعمل زرار و رابط، كل واحد فيه hover وfocus-visible وactive، ومدد الانتقال بين ١٥٠ و٢٥٠ مللي ثانية.',
         desc='مستوى ١٦ في HTML وCSS: حالات العناصر، focus-visible، الانتقالات، الخاصيات الرخيصة في الأداء، واحترام تقليل الحركة.'),

    dict(n=317, slug='ht-17', file='ht-17.html',
         short='حركة وتحويل',
         title='transform وanimation: حركة من غير ما تتعب الصفحة',
         lede='الحركة الحلوة بتبان بسيطة. الأدوات اللي بتحتاجها قليلة: تحريك، تكبير، دوران، ونسبة شفافية، ومعاهم توقيت صح.',
         body_html="""    <section class="read">
      <p><code>transform</code> بيغيّر شكل العنصر ومكانه المرئي من غير ما يغيّر مكانه في التخطيط. يعني لو كبّرت عنصر بـ<code>scale(1.1)</code>، العناصر اللي حواليه مش هتتحرك. الفايدة دي هي اللي بتخلي التحويلات رخيصة وسريعة، ومش بتعمل إعادة حساب للصفحة كلها.</p>
      <h3 class="sub">الأربع تحويلات الأساسية</h3>
      <p><code>translate</code> بيحرك، <code>scale</code> بيكبّر أو يصغّر، <code>rotate</code> بيلف، و<code>skew</code> بيميّل. بتكتبهم ورا بعض في خاصية واحدة، والترتيب بيفرق: التحريك قبل التكبير مش زي التكبير قبل التحريك. و<code>transform-origin</code> بيحدد النقطة اللي التحويل بيحصل حواليها، وهي افتراضيًا النص.</p>
      <h3 class="sub">الأنيميشن المتكرر</h3>
      <p>لما الحركة محتاجة تكرر أو تمر بمراحل، <code>@keyframes</code> هو الأداة. بتعرّف الحالة عند ٠٪ و١٠٠٪، وبعدها تستخدمها بـ<code>animation</code> وتحدد المدة وعدد التكرار والاتجاه. <code>animation-iteration-count: infinite</code> بتخليها تلف على طول، و<code>alternate</code> بتخليها ترجع بالعكس بدل ما تنط من الأول.</p>
      <h3 class="sub">الحركة اللي بتزوّد الإحساس</h3>
      <p>الحركة الحلوة بتحصل في ٢٠٠ لـ٤٠٠ مللي ثانية، وبتبدأ من حالة قريبة من الحالة النهائية. الحركة اللي بتبدأ من بعيد أوي أو بتاخد ثانية كاملة بتبان بطيئة ومزعجة. وحاجة مهمة: حرّك عنصر واحد في اللقطة، مش كل حاجة. لو كل عنصر بيطير ويلف، العين مش بتعرف تثبت على إيه، والشكل بيبقى فوضى.</p>
      <h3 class="sub">الحدود</h3>
      <p>الحركة بتحل مشكلة أو بتوضّح تغيير، ومش مجرد إضافة شكل. لو مش عارف الحركة بتخدم إيه، شيلها. وقبل ما تسلّم، شوفها على جهاز بطيء، واتأكد إن الصفحة لسه مقروءة لو الحركة اتشالت بالكامل، لأن ده اللي هيحصل مع ناس كتير عندها تقليل الحركة مفعّل.</p>
    </section>""",
         code="""<div class="row">
  <div class="dot"></div>
  <div class="card">كارت بيرفع شوية</div>
</div>

<style>
  body { background: #0d1522; font-family: system-ui, sans-serif; padding: 24px; }
  .row { display: flex; align-items: center; gap: 20px; }
  .dot { width: 18px; height: 18px; border-radius: 50%; background: #38bdf8;
         animation: pulse 1.6s ease-in-out infinite alternate; }
  @keyframes pulse {
    from { transform: scale(1); opacity: .6; }
    to   { transform: scale(1.35); opacity: 1; }
  }
  .card { padding: 14px 18px; border-radius: 12px; background: #111c2e;
          color: #e2e8f0; border: 1px solid #22314d;
          transition: transform .2s ease, box-shadow .2s ease; }
  .card:hover { transform: translateY(-4px); box-shadow: 0 8px 20px rgba(0,0,0,.35); }
  @media (prefers-reduced-motion: reduce) {
    .dot { animation: none; }
    .card { transition: none; }
  }
</style>""",
         steps=['غيّر <code>alternate</code> لـ<code>normal</code> وشوف الفرق في النبض',
                'زوّد <code>animation-duration</code> لـ<code>4s</code> وقارن',
                'غيّر <code>translateY(-4px)</code> لـ<code>scale(1.05)</code> وشوف أي إحساس أوضح',
                'ضيف <code>transform-origin: bottom center</code> وشوف نقطة الدوران اتغيرت',
                'شيل بلوك <code>prefers-reduced-motion</code> وشوف إيه اللي بيتحرك'],
         mistake='تحريك خصائص التخطيط زي <code>top</code> و<code>width</code> في حلقة مستمرة. ده بيعمل إعادة حساب في كل إطار وبيبطّأ الصفحة على الموبايل؛ استخدم <code>transform</code> بدلها.',
         ex='اعمل نقطة بتن pulsing وكارت بيرتفع لما الماوس يعدي عليه، واتأكد إن الحركة بتتوقف لو المستخدم طالب حركة أقل.',
         desc='مستوى ١٧ في HTML وCSS: تحويلات transform، نقطة الأصل، keyframes، مدة الحركة المناسبة، وحدود الحركة المفيدة.'),

    dict(n=318, slug='ht-18', file='ht-18.html',
         short='مقاسات مرنة',
         title='وحدات مرنة وclamp: نص بيتظبط مع الشاشة',
         lede='حجم الخط الثابت بيبقى كبير على الموبايل وصغير على الشاشة الكبيرة. الوحدات المرنة بتحل ده من غير عشرين media query.',
         body_html="""    <section class="read">
      <p>فيه وحدات كتير في CSS، وكل واحدة بتقيس حاجة مختلفة. <code>px</code> بكسل ثابت. <code>rem</code> بيعتمد على حجم خط الصفحة الأساسي، وده اللي بيخلي المستخدم يقدر يكبّر النص من إعدادات المتصفح. <code>em</code> بيعتمد على حجم خط العنصر الأب. <code>vw</code> نسبة من عرض الشاشة، و<code>%</code> نسبة من الأب.</p>
      <h3 class="sub">rem للنص وpx للحواف</h3>
      <p>قاعدة عملية بتمشي مع أغلب الصفحات: استخدم <code>rem</code> لأحجام النص والمسافات الكبيرة، و<code>px</code> للحواف والخطوط الرفيعة. السبب إن <code>rem</code> بيحترم إعدادات المستخدم، فحد عنده مشكلة في النظر بيكبّر الخط من المتصفح والنص بيكبر معاه. لو كتبت كل حاجة <code>px</code>، التكبير ده مش هيشتغل.</p>
      <h3 class="sub">clamp: أصغر وأكبر</h3>
      <p><code>clamp(min, preferred, max)</code> بيحل مشكلة الخط المتجاوب في سطر واحد. مثال: <code>clamp(1.5rem, 4vw, 2.5rem)</code> معناه: مش أصغر من ١.٥rem، وكبّر مع الشاشة بنسبة ٤٪ من عرضها، ومتعديش ٢.٥rem. النتيجة إن العنوان بيكبر مع الشاشة لحد حد معين، من غير ما تكتب أي media query. نفس الفكرة تنفع للمسافات وعرض الحاويات.</p>
      <h3 class="sub">الحاوية والحد الأقصى</h3>
      <p>أغلب الصفحات محتاجة حاوية بتوسّط المحتوى: <code>max-width</code> مع <code>margin-inline: auto</code> و<code>padding-inline</code>. الحاوية بتمنع السطور الطويلة اللي بتتعب العين، وبتحافظ على الشكل على الشاشات الكبيرة. عرض ٦٥ لـ٧٥ حرف في السطر هو المدى المريح للقراية، وده اللي بيحدد <code>max-width</code> مش رقم عشوائي.</p>
      <h3 class="sub">ترتيب نقاط التوقف</h3>
      <p>اكتب الـmedia queries من الصغير للكبير بـ<code>min-width</code>. الطريقة دي بتخلي الأساس للموبايل، وكل نقطة توقف بتضيف تحسين للشاشة الأكبر. الاختيار العكسي (من الكبير للصغير) بيكتر الاستثناءات وبيسهّل نسيان حالة. ونقط التوقف تختارها على حسب المحتوى اللي بيكسر، مش على حسب أجهزة معينة.</p>
    </section>""",
         code="""<main class="wrap">
  <h1>عنوان بيتظبط مع الشاشة</h1>
  <p>جرّب تصغّر النافذة وتكبّرها، وشوف حجم العنوان والمسافات بيتغيروا من غير أي media query.</p>
</main>

<style>
  :root { --accent: #7dd3fc; }
  body { margin: 0; background: #0d1522; color: #e2e8f0;
         font-family: system-ui, sans-serif; }
  .wrap { max-width: 68ch; margin-inline: auto;
          padding-inline: clamp(16px, 4vw, 40px);
          padding-block: clamp(24px, 6vw, 64px); }
  h1 { font-size: clamp(1.4rem, 4vw, 2.4rem); line-height: 1.3;
       margin: 0 0 clamp(12px, 2vw, 20px); color: var(--accent); }
  p { font-size: clamp(.95rem, 1.6vw, 1.1rem); line-height: 1.8; margin: 0; }
</style>""",
         steps=['غيّر <code>68ch</code> لـ<code>120ch</code> ولاحظ طول السطر',
                'غيّر <code>4vw</code> في العنوان لـ<code>2vw</code> وقارن سرعة التغير',
                'شيل <code>clamp</code> وحط <code>2rem</code> ثابت وشوف الفرق على شاشة صغيرة',
                'زوّد <code>padding-inline</code> بحاوية تانية وشوف المحتوى على الموبايل',
                'كبّر خط المتصفح من الإعدادات وشوف النص بيتكبر ولا لأ'],
         mistake='استخدام <code>vw</code> لحجم النص على طول. على الشاشات الكبيرة الخط بيبقى ضخم، وعلى الصغيرة بيبقى صغير أوي؛ الحل دايمًا <code>clamp</code> بحد أدنى وأقصى.',
         ex='اعمل حاوية محتواها عنوان وفقرة، وحجم العنوان والمسافات بـ<code>clamp</code>، واتأكد إن السطور مش طويلة على الشاشة الكبيرة.',
         desc='مستوى ١٨ في HTML وCSS: وحدات القياس، rem للنص، clamp للخط المتجاوب، عرض الحاوية المريح، وترتيب نقاط التوقف.'),
]
