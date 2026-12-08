# -*- coding: utf-8 -*-
"""Adds levels 31-34 (files, CSV/JSON, project organization, capstone) and moves the course to 34 levels."""
import re, glob, json

AR = '٠١٢٣٤٥٦٧٨٩'
def num(n): return ''.join(AR[int(d)] for d in str(n))

TITLES = [
    ("يعني إيه برمجة وأول برنامج", "lesson-01.html"),
    ("المتغيرات", "lesson-02.html"),
    ("الحساب والنصوص", "lesson-03.html"),
    ("الشروط if", "lesson-04.html"),
    ("الحلقات", "lesson-05.html"),
    ("القوائم", "lesson-06.html"),
    ("الدوال", "lesson-07.html"),
    ("القواميس", "lesson-08.html"),
    ("النصوص", "lesson-09.html"),
    ("التوبل والمجموعات", "lesson-10.html"),
    ("enumerate و zip", "lesson-11.html"),
    ("معالجة الأخطاء", "lesson-12.html"),
    ("args و kwargs", "lesson-13.html"),
    ("المكتبات", "lesson-14.html"),
    ("الكلاسات", "lesson-15.html"),
    ("الوراثة", "lesson-16.html"),
    ("الترتيب والبحث", "lesson-17.html"),
    ("أدوات النصوص", "lesson-18.html"),
    ("الحلقات المتداخلة", "lesson-19.html"),
    ("مشروع صغير: فاتورة", "lesson-20.html"),
    ("مشروع تاني: لعبة تخمين الرقم", "lesson-21.html"),
    ("ازاي تحل مسألة: مثال أجرة تاكسي", "lesson-22.html"),
    ("مشروع تالت: إدارة مهام", "lesson-23.html"),
    ("النصوص المتقدمة: split و join و strip", "lesson-24.html"),
    ("العودية: دالة بتنادي نفسها", "lesson-25.html"),
    ("الترتيب المتقدم: key و lambda", "lesson-26.html"),
    ("كلاس عملي: حساب بنكي", "lesson-27.html"),
    ("مشروع رابع: تقرير درجات", "lesson-28.html"),
    ("كود نضيف: عادات بتفرق", "lesson-29.html"),
    ("المشروع الأخير: نظام مخزون", "lesson-30.html"),
    ("الملفات: قراءة وكتابة", "lesson-31.html"),
    ("CSV و JSON: بيانات حقيقية", "lesson-32.html"),
    ("تنظيم المشروع: ملفات و pip و venv", "lesson-33.html"),
    ("المشروع المتوسط: خط معالجة بيانات", "lesson-34.html"),
]
TOTAL = len(TITLES)

NEW = {}

NEW[31] = {
    "title": "الملفات: قراءة وكتابة",
    "lede": "لحد دلوقتي كل بياناتك كانت جوه الكود وبتمسح أول ما تقفل الصفحة. الملفات هي أول حاجة بتخلي البرنامج يفتكر: تقرا من ملف، تكتب فيه، وتضيف عليه من غير ما تضيّع اللي قبله.",
    "body": """
    <section class="read">
      <p>فتح ملف في بايثون بيمشي بتلات خطوات: تفتحه بوضع معين، تشتغل عليه، وتقفله. الـ with بتعمل التلاتة في سطر واحد وبتقفل الملف لوحدها حتى لو حصل خطأ — وده اللي بيخليها الطريقة الصح دايمًا.</p>
      <pre class="snippet" dir="ltr"><code>with open("notes.txt", "w", encoding="utf-8") as f:
    f.write("أول سطر\\n")
    f.write("تاني سطر\\n")</code></pre>
      <h3 class="sub">الأوضاع اللي هتستخدمها</h3>
      <ul class="body-list">
        <li><b>"r"</b> قراءة: بيفتح ملف موجود وبيقراه. لو الملف مش موجود، بيطلع FileNotFoundError.</li>
        <li><b>"w"</b> كتابة: بيمسح كل اللي في الملف ويكتب من الأول. خد بالك، ده بيمسح مش بيضيف.</li>
        <li><b>"a"</b> إضافة: بيحط الكلام الجديد في الآخر ويسيب القديم.</li>
        <li><b>"x"</b> إنشاء: بيكتب بس لو الملف مش موجود، وإلا يطلع خطأ. مفيد لما ما تحبش تكتب فوق ملف قديم.</li>
      </ul>
      <h3 class="sub">القراءة</h3>
      <p>أشهر طريقة: readlines بتجيب كل سطر في عنصر، وكل سطر جاي ومعاه \\n في الآخر — عشان كده بنستخدم strip() قبل ما نستخدمه. ولو الملف كبير، الأحسن تلف عليه سطر سطر بدل ما تحمّله كله في الذاكرة.</p>
      <pre class="snippet" dir="ltr"><code>with open("notes.txt", "r", encoding="utf-8") as f:
    for line in f:
        print(line.strip())</code></pre>
      <h3 class="sub">encoding مش رفاهية</h3>
      <p>لو كتبت عربي من غير encoding="utf-8" ممكن تطلع رموز غريبة أو UnicodeDecodeError على ويندوز. حدد الـ encoding بنفسك دايمًا، ده بيوفر عليك ساعات تصليح.</p>
    </section>""",
    "steps": ["افتح الملف بـ with open", "حدد الوضع: r للقراءة، w للكتابة، a للإضافة", "حدد encoding=\"utf-8\"", "اقرا سطر سطر أو اكتب بـ write", "اتأكد إن الملف اتقفل (with بتعملها لوحدها)"],
    "mistake": "أشهر غلطة: تستخدم \"w\" وانت فاكرها بتضيف، فتلاقي الملف القديم اتمسح. للإضافة استخدم \"a\".",
    "editor": 'lines = ["سطر أول\\n", "  سطر تاني  \\n"]\nfor line in lines:\n    print(line.strip())\nprint("عدد السطور:", len(lines))',
    "exercise": "اكتب برنامج بيكتب تلات سطور في ملف notes.txt (بـ \"w\")، وبعدين يقرا الملف ويطبع كل سطر لوحده من غير \\n.",
    "hints": ["with open(\"notes.txt\", \"w\", encoding=\"utf-8\") as f: وبعدين f.write لكل سطر، وخلي آخر كل سطر \\n",
              "للقراءة: with open(\"notes.txt\", \"r\", encoding=\"utf-8\") as f: وبعدين for line in f:",
              "اطبع line.strip() عشان تشيل السطر الجديد في الآخر."],
    "quiz": [
        {"q": "إيه الفرق بين \"w\" و \"a\" في open؟", "opts": ["مفيش فرق، الاتنين بيكتبوا", "\"w\" بيمسح المحتوى ويكتب من الأول، و\"a\" بيضيف في الآخر", "\"a\" بيمسح، و\"w\" بيضيف"], "a": 1, "why": "w بيفتح الملف فاضي ويمسح اللي فيه، a بيحط الجديد في الآخر ويسيب القديم."},
        {"q": "ليه بنستخدم with open؟", "opts": ["عشان الكود يبقى أقصر بس", "عشان تقفل الملف لوحدها حتى لو حصل خطأ", "عشان الملف يبقى أسرع"], "a": 1, "why": "with بتضمن إن الملف يتقفل في كل الحالات، وده بيمنع ضياع بيانات ومشاكل في النظام."},
        {"q": "قريت سطر من ملف وطلع فيه \\n في الآخر. إزاي تشيله؟", "opts": ["line.strip()", "line.replace()", "line.clean()"], "a": 0, "why": "strip بتشيل المسافات وأحرف السطر الجديد من الطرفين."},
    ],
}

NEW[32] = {
    "title": "CSV و JSON: بيانات حقيقية",
    "lede": "البيانات الحقيقية مش بتيجي جاهزة جوه الكود: بتيجي في ملف CSV من إكسل، أو JSON من تطبيق. هنا هتتعلم تقرا الشكلين وتكتبهم، وتتعامل مع بيانات فيها مشاكل.",
    "body": """
    <section class="read">
      <p>CSV معناه قيم مفصولة بفاصلة: كل سطر صف، وكل فاصلة بتفصل عمود. ده نفس شكل ملفات إكسل لما تحفظها CSV. أسهل طريقة تقراه في بايثون هي وحدة csv الجاهزة، لأنها بتتعامل مع الحالات الغريبة زي الفاصلة جوه نص بين علامات تنصيص.</p>
      <pre class="snippet" dir="ltr"><code>import csv

with open("grades.csv", "r", encoding="utf-8") as f:
    reader = csv.DictReader(f)
    for row in reader:
        print(row["name"], row["score"])</code></pre>
      <p>DictReader بياخد أول سطر كأسماء أعمدة، وكل صف بعده بيبقى قاموس. ده أسهل بكتير من إنك تعدّ الأعمدة بنفسك.</p>
      <h3 class="sub">JSON: البيانات المتداخلة</h3>
      <p>JSON بيشبه القواميس والقوائم في بايثون، وبيستخدم في معظم الـ APIs. التحويل بينهم بسطرين: json.loads من نص لقاموس، و json.dumps من قاموس لنص. ولو بتقرا من ملف: json.load.</p>
      <pre class="snippet" dir="ltr"><code>import json

data = {"name": "عمر", "scores": [80, 90]}
text = json.dumps(data, ensure_ascii=False)
print(text)
back = json.loads(text)
print(back["scores"][0])</code></pre>
      <p>ensure_ascii=False مهمة للعربي: من غيرها الحروف بتتحول لرموز \\uXXXX ويبقى الملف مش مقروء لبني آدم.</p>
      <h3 class="sub">البيانات الوسخة</h3>
      <p>في الشغل الحقيقي هتلاقي صفوف فاضية، خلايا فيها مسافات، أرقام مكتوبة كنص، وصفوف مكررة. البرنامج الشغال هو اللي بيتحمل ده كله: ينضّف، يتخطى الصفوف الغلط، ويقولك كام صف اتخطى.</p>
    </section>""",
    "steps": ["اقرا الملف بـ csv.DictReader", "نضّف كل قيمة بـ strip", "حوّل الأرقام بـ int أو float", "اتخطى الصفوف الفاضية وسجّل عددها", "اكتب الناتج كـ JSON بـ ensure_ascii=False"],
    "mistake": "أشهر غلطة: تحوّل نص فاضي لرقم بـ int(\"\") فترمي ValueError وتوقف البرنامج كله. اتأكد إن الخلية فيها قيمة الأول.",
    "editor": 'rows = [{"item": "قلم", "price": "5", "qty": "3"}, {"item": "", "price": "9", "qty": "2"}]\ntotal = 0\nskipped = 0\nfor r in rows:\n    if not r["item"].strip():\n        skipped = skipped + 1\n        continue\n    total = total + int(r["price"]) * int(r["qty"])\nprint(total, skipped)',
    "exercise": "عندك قاموس فيه اسم ودرجات. حوّله لنص JSON (بـ ensure_ascii=False)، اطبعه، وبعدين رجّعه قاموس واطبع أول درجة.",
    "hints": ["import json في أول سطر", "text = json.dumps(data, ensure_ascii=False)", "back = json.loads(text) وبعدين back[\"scores\"][0]"],
    "quiz": [
        {"q": "إيه وظيفة csv.DictReader؟", "opts": ["بيحوّل الملف لقاموس واحد", "بيقرا كل صف كقاموس مفاتيحه أسماء الأعمدة", "بيعدّ الأعمدة بس"], "a": 1, "why": "DictReader بياخد أول سطر كأسماء أعمدة، وكل صف بعده قاموس."},
        {"q": "ليه بنكتب ensure_ascii=False مع dumps؟", "opts": ["عشان يبقى أسرع", "عشان العربي يظهر زي ما هو بدل رموز \\uXXXX", "عشان الملف يبقى أصغر"], "a": 1, "why": "من غيرها الحروف العربية بتتحول لرموز، والملف يبقى صعب تقراه."},
        {"q": "خلية فاضية في CSV عايز تحولها لرقم. إيه الصح؟", "opts": ["int(cell) على طول", "تتحقق لو فاضية الأول وتتخطاها", "تحولها لـ 0 دايمًا"], "a": 1, "why": "int(\"\") بترمي ValueError. التحقق الأول هو اللي بيحمي البرنامج."},
    ],
}

NEW[33] = {
    "title": "تنظيم المشروع: ملفات و pip و venv",
    "lede": "المشروع بيكبر لما يتقسم على ملفات، ومكتبات بايثون بتتثبت بـ pip جوه بيئة افتراضية عشان مشاريعك ما تتداخلش. ده المستوى اللي بيحوّلك من كاتب سكربتات لصاحب مشروع.",
    "body": """
    <section class="read">
      <p>لحد دلوقتي كل حاجة في ملف واحد. لما المشروع يكبر، الملف الواحد بيبقى صعب: بتدور على دالة نص ساعة، وأي تعديل بيخاطر بحاجة تانية. الحل تقسيم: ملف للحسابات، ملف للطباعة، وملف رئيسي بيشغّل.</p>
      <pre class="snippet" dir="ltr"><code># calc.py
def total(prices):
    return sum(prices)

# main.py
from calc import total

print(total([10, 20, 30]))</code></pre>
      <p>from calc import total معناه: من الملف calc.py هات الدالة total. الملفات لازم تكون في نفس المجلد (أو في مسار بايثون).</p>
      <h3 class="sub">pip: المكتبات</h3>
      <p>بايثون جاي بمكتبة قياسية كبيرة، لكن فيه مكتبات بره بيستعملها الناس كل يوم. pip بيجيبها من الإنترنت:</p>
      <pre class="snippet" dir="ltr"><code>pip install requests</code></pre>
      <p>وبعدها import requests في الكود. لو المكتبة مش متثبتة هتلاقي ModuleNotFoundError، ومعناها إنها مش موجودة على الجهاز مش إن الكود غلط.</p>
      <h3 class="sub">venv: بيئة افتراضية لكل مشروع</h3>
      <p>لو ثبّتت كل المكتبات في نفس المكان، مشروع قديم ممكن يتكسر لما مشروع جديد يحتاج نسخة أحدث من نفس المكتبة. البيئة الافتراضية بتعزل كل مشروع:</p>
      <pre class="snippet" dir="ltr"><code>python -m venv .venv
# ويندوز
.venv\\Scripts\\activate
# ماك ولينكس
source .venv/bin/activate
pip install requests</code></pre>
      <p>وانت جوه البيئة، أي pip install بيروح للمشروع ده بس. وملف requirements.txt بيسجّل المكتبات عشان أي حد تاني يثبتها بأمر واحد: pip install -r requirements.txt.</p>
    </section>""",
    "steps": ["قسّم المشروع: ملف لكل مسؤولية", "استورد الدوال بـ from ملف import دالة", "اتأكد إن الملفات في نفس المجلد", "اعمل venv لكل مشروع وفعّلها", "ثبّت المكتبات بـ pip وسجّلها في requirements.txt"],
    "mistake": "أشهر غلطة: تسمّي ملفك زي مكتبة جاهزة (زي random.py) فيحصل تعارض في الاستيراد. سمّي ملفاتك بأسماء خاصة بمشروعك.",
    "editor": 'def total(prices):\n    return sum(prices)\n\ndef report(name, prices):\n    return f"{name}: {total(prices)}"\n\nprint(report("عمر", [10, 20, 30]))',
    "exercise": "في نفس الملف، اعمل دالتين: total(prices) و report(name, prices) بترجع نص فيه الاسم والمجموع، واستخدم total جوه report بدل ما تكرر sum.",
    "hints": ["def total(prices): return sum(prices)", "def report(name, prices): return f\"{name}: {total(prices)}\"", "نادي report في آخر سطر واطبع الناتج"],
    "quiz": [
        {"q": "from calc import total معناها إيه؟", "opts": ["هات ملف calc كله", "هات الدالة total من ملف calc.py", "اعمل ملف جديد اسمه calc"], "a": 1, "why": "الاستيراد بيجيب اسم محدد من ملف، مش الملف كله."},
        {"q": "ليه نستخدم بيئة افتراضية venv؟", "opts": ["عشان الكود يشتغل أسرع", "عشان كل مشروع يبقى ليه مكتباته بنسخها من غير تعارض", "عشان الملفات تبقى أصغر"], "a": 1, "why": "العزل بيمنع مشروع جديد يكسر مشروع قديم بسبب نسخة مكتبة مختلفة."},
        {"q": "ModuleNotFoundError معناها إيه؟", "opts": ["الكود فيه غلط في السطر", "المكتبة مش متثبتة في البيئة الحالية", "الملف اتقفل"], "a": 1, "why": "معناها إن بايثون مش لاقي المكتبة، والحل pip install في البيئة المفعّلة."},
    ],
}

NEW[34] = {
    "title": "المشروع المتوسط: خط معالجة بيانات",
    "lede": "ده امتحان الكورس الحقيقي: مشروع متوسط بيجمع كل حاجة اتعلمتها — ملفات، CSV، دوال، كلاسات، معالجة أخطاء، وتقرير نهائي. من غيره متقولش إنك خلّصت بايثون.",
    "body": """
    <section class="read">
      <p>المشروع: عندك ملف CSV فيه مبيعات فيها مشاكل (صفوف فاضية، أرقام كنص، أصناف مكررة). المطلوب خط معالجة بيرجع تقرير: إجمالي كل صنف، عدد الصفوف اللي اتخطت، وأعلى صنف مبيعًا.</p>
      <h3 class="sub">المرحلة ١: القراءة والتنظيف</h3>
      <p>اقرا الملف بـ csv.DictReader، ونضّف كل صف: strip لكل قيمة، تخطي الصفوف اللي مفيهاش اسم أو كمية، وحوّل الأرقام بـ try/except بدل ما البرنامج يقع.</p>
      <h3 class="sub">المرحلة ٢: الحساب</h3>
      <p>اجمع إجمالي كل صنف في قاموس: totals[item] = totals.get(item, 0) + price * qty. وبعدين رتّب الناتج بـ sorted مع key=lambda.</p>
      <h3 class="sub">المرحلة ٣: التقرير</h3>
      <p>اطبع التقرير منسّق، واكتب نسخة منه في ملف report.txt، واطبع عدد الصفوف اللي اتخطت — الشفافية جزء من المشروع، لأن اللي بيقرا التقرير لازم يعرف إن فيه بيانات ناقصة.</p>
      <h3 class="sub">إزاي تحكم إنك نجحت</h3>
      <ul class="body-list">
        <li>البرنامج بيشتغل على ملف فيه مشاكل من غير ما يقف.</li>
        <li>المجاميع صح، وتقدر تتحقق منها بأرقام صغيرة تحسبها في دماغك.</li>
        <li>عدد الصفوف المتخطاة مذكور بوضوح.</li>
        <li>التقرير مكتوب في ملف كمان، مش على الشاشة بس.</li>
        <li>الكود مقسّم على دوال، كل دالة بتعمل حاجة واحدة.</li>
      </ul>
    </section>""",
    "steps": ["اقرا CSV بـ DictReader", "نضّف الصفوف وتخطى الغلط وسجّل عدده", "اجمع إجمالي كل صنف في قاموس", "رتب الناتج بـ sorted و key", "اطبع التقرير واكتبه في ملف"],
    "mistake": "أشهر غلطة في المشاريع المتوسطة: تكتب كل حاجة في دالة واحدة طويلة. قسّم من الأول، وإلا هتضيع وقت في التصليح.",
    "editor": 'sales = [\n    {"item": "قلم", "price": "5", "qty": "3"},\n    {"item": "كراسة", "price": "15", "qty": "1"},\n    {"item": "", "price": "9", "qty": "2"}\n]\n\ntotals = {}\nskipped = 0\nfor row in sales:\n    if not row["item"].strip():\n        skipped = skipped + 1\n        continue\n    totals[row["item"]] = totals.get(row["item"], 0) + int(row["price"]) * int(row["qty"])\n\nfor item, total in sorted(totals.items(), key=lambda kv: -kv[1]):\n    print(item, total)\nprint("اتخطى:", skipped)',
    "exercise": "خد القائمة sales فوق واطبع تقرير: إجمالي كل صنف من الأعلى للأقل، وبعده عدد الصفوف اللي اتخطت (لأن الاسم فاضي).",
    "hints": ["نضّف الاسم بـ strip، ولو فاضي زوّد عدّاد skipped واعمل continue",
              "الإجمالي: totals[row[\"item\"]] = totals.get(row[\"item\"], 0) + int(row[\"price\"]) * int(row[\"qty\"])",
              "الترتيب: sorted(totals.items(), key=lambda kv: -kv[1])"],
    "quiz": [
        {"q": "ليه بنسجّل عدد الصفوف اللي اتخطت؟", "opts": ["عشان الكود يبقى أطول", "عشان اللي بيقرا التقرير يعرف إن فيه بيانات ناقصة", "مش مهمة خالص"], "a": 1, "why": "التقرير لازم يقول الحقيقة كاملة، والصفوف المتخطاة بتأثر على الأرقام."},
        {"q": "إيه أفضل طريقة تجمع إجمالي كل صنف؟", "opts": ["قائمة أرقام", "قاموس بـ totals.get(item, 0) + القيمة", "متغير لكل صنف"], "a": 1, "why": "القاموس بيجمع حسب المفتاح من غير ما تعرف الأصناف مقدّمًا."},
        {"q": "أهم علامة إن المشروع ناجح؟", "opts": ["إن الكود طويل", "إنه بيشتغل على بيانات فيها مشاكل ويطلع أرقام صح وواضحة", "إنه بيشتغل مرة واحدة بس"], "a": 1, "why": "المشروع الحقيقي بيقابل بيانات وسخة، والنجاح إنه يتحملها ويطلع نتيجة صادقة."},
    ],
}

# ---------- helpers ----------
def side_list_html(active=None):
    out = ['<nav class="side-list">']
    for i, (t, href) in enumerate(TITLES, start=1):
        cls = ' class="on"' if i == active else ''
        out.append(f'        <a href="{href}"{cls} data-lesson="{i}"><span class="sn">{num(i)}</span><span class="st">{t}</span></a>')
    out.append('        <a class="side-exam" href="exam.html"><span class="sn">🏁</span><span class="st">الامتحان النهائي</span></a>')
    out.append('      </nav>')
    return "\n".join(out)

def menu_panel_html():
    out = ['<nav class="menu-panel">']
    for i, (t, href) in enumerate(TITLES, start=1):
        out.append(f'        <a href="{href}" data-lesson="{i}"><span class="n">{num(i)}</span><span>{t}</span></a>')
    out += ['        <a href="exam.html"><span class="n">🏁</span><span>الامتحان النهائي</span></a>',
            '        <a href="leaderboard.html"><span class="n">★</span><span>الأوائل</span></a>',
            '      </nav>']
    return "\n".join(out)

def quiz_html(n, items):
    qs = []
    for i, q in enumerate(items):
        opts = "\n".join(
            f'          <label><input type="radio" name="q{n}-{i}" value="{k}"><span>{o}</span></label>'
            for k, o in enumerate(q["opts"]))
        qs.append(f'''      <li class="q" data-a="{q["a"]}">
        <p class="q-t">{q["q"]}</p>
        <div class="q-opts">
{opts}
        </div>
        <p class="q-why" hidden>{q["why"]}</p>
      </li>''')
    return f'''  <section class="quiz" data-lesson="{n}">
    <h2>كويز الدرس</h2>
    <p class="quiz-intro">٣ سؤال اختيار من متعدد. لو غلطت، اقرأ التفسير وجرّب تاني.</p>
    <ol class="q-list">
{chr(10).join(qs)}
    </ol>
    <div class="row"><button class="btn primary quiz-submit" type="button">صحّح الكويز</button></div>
    <div class="feedback quiz-fb" aria-live="polite"></div>
  </section>'''

def build_page(n):
    d = NEW[n]
    tpl = open("lesson-30.html", encoding="utf-8").read()
    s = tpl
    # numbers / totals
    s = s.replace('data-lesson="30"', f'data-lesson="{n}"')
    s = s.replace('data-total="30"', f'data-total="{TOTAL}"')
    s = s.replace('الدرس ٣٠ من ٣٠', f'الدرس {num(n)} من {num(TOTAL)}')
    s = re.sub(r'<title>.*?</title>', f'<title>برمجة في دقيقة — الدرس {num(n)}: {d["title"]}</title>', s, count=1)
    s = re.sub(r'<meta name="description" content=".*?">',
               f'<meta name="description" content="درس {num(n)} في بايثون بالمصري: {d["title"]} — شرح مكتوب، تدريبات، وتتبّع أخطاء.">', s, count=1)
    s = re.sub(r'<meta property="og:title" content=".*?">',
               f'<meta property="og:title" content="برمجة في دقيقة — الدرس {num(n)}: {d["title"]}">', s, count=1)
    s = re.sub(r'<meta property="og:description" content=".*?">',
               f'<meta property="og:description" content="درس {num(n)} في بايثون بالمصري: {d["title"]}.">', s, count=1)
    # video + download -> written-only note
    s = re.sub(r'  <div class="video">.*?</div>\n  <div class="dl">.*?</div>\n  <div class="dl-note">.*?</div>\n',
               '  <div class="m-note">المستوى ده شرح مكتوب ومحرّر كود، من غير فيديو لسه.</div>\n', s, count=1, flags=re.S)
    # h1 + lede
    s = re.sub(r'<h1 class="lesson-h1">.*?</h1>', f'<h1 class="lesson-h1">{d["title"]}</h1>', s, count=1)
    s = re.sub(r'<p class="lesson-lede">.*?</p>', f'<p class="lesson-lede">{d["lede"]}</p>', s, count=1)
    # body
    s = re.sub(r'<div id="lesson-body">.*?\n  </section>\n  <h2 class="sec">الخطوات</h2>',
               '<div id="lesson-body">' + d["body"] + '\n  <h2 class="sec">الخطوات</h2>', s, count=1, flags=re.S)
    # steps
    steps = "\n".join(f'    <li>{x}</li>' for x in d["steps"])
    s = re.sub(r'<ol class="steps">.*?</ol>', f'<ol class="steps">\n{steps}\n  </ol>', s, count=1, flags=re.S)
    # mistake
    s = re.sub(r'<div class="mistake">.*?</div>', f'<div class="mistake"><b>الغلطة الشائعة:</b> {d["mistake"]}</div>', s, count=1, flags=re.S)
    # try editor
    s = re.sub(r'(<section class="editor" data-lesson=")\d+(">\s*<div class="card-head"><span>جرّب بنفسك</span><span>بايثون</span></div>\s*<textarea[^>]*>).*?(</textarea>)',
               lambda m: m.group(1) + str(n) + m.group(2) + d["editor"] + m.group(3), s, count=1, flags=re.S)
    # exercise prompt + inner editor
    s = re.sub(r'(<section class="exercise" data-lesson=")\d+(">\s*<h2>تمرين</h2>\s*<p>).*?(</p>)',
               lambda m: m.group(1) + str(n) + m.group(2) + d["exercise"] + m.group(3), s, count=1, flags=re.S)
    s = re.sub(r'(<section class="editor ex" data-lesson=")\d+(")', lambda m: m.group(1) + str(n) + m.group(2), s, count=1)
    # quiz
    s = re.sub(r'  <section class="quiz" data-lesson="\d+">.*?</section>\n  </div>',
               quiz_html(n, d["quiz"]) + '\n  </div>', s, count=1, flags=re.S)
    # pager
    if n < TOTAL:
        nxt = f'    <a class="next" href="lesson-{n+1:02d}.html"><small>الدرس الجاي</small>{TITLES[n][0]}</a>'
    else:
        nxt = '    <a class="next" href="exam.html"><small>بعد الكورس</small>الامتحان النهائي</a>'
    s = re.sub(r'<nav class="pager">.*?</nav>', f'<nav class="pager">\n{nxt}\n  </nav>', s, count=1, flags=re.S)
    # side list
    s = re.sub(r'<nav class="side-list">.*?</nav>', side_list_html(active=n), s, count=1, flags=re.S)
    return s

def patch_existing():
    """Total, side lists, menu panel, pager for lesson-30, lessons.html list."""
    for f in sorted(glob.glob("lesson-*.html")):
        n = int(re.search(r'lesson-(\d+)\.html', f).group(1))
        s = open(f, encoding="utf-8").read()
        s = s.replace('data-total="30"', f'data-total="{TOTAL}"')
        s = s.replace('من ٣٠</span>', f'من {num(TOTAL)}</span>')
        s = re.sub(r'<nav class="side-list">.*?</nav>', side_list_html(active=n), s, count=1, flags=re.S)
        if n == 30:
            s = re.sub(r'<nav class="pager">.*?</nav>',
                       '<nav class="pager">\n    <a class="next" href="lesson-31.html"><small>الدرس الجاي</small>الملفات: قراءة وكتابة</a>\n  </nav>',
                       s, count=1, flags=re.S)
        open(f, "w", encoding="utf-8").write(s)
    # lessons.html: total, menu panel, list items
    s = open("lessons.html", encoding="utf-8").read()
    s = s.replace('data-total="30"', f'data-total="{TOTAL}"')
    s = re.sub(r'<nav class="menu-panel">.*?</nav>', menu_panel_html(), s, count=1, flags=re.S)
    items = []
    for i, (t, href) in enumerate(TITLES, start=1):
        sub = "مستوى ملفات وبيانات" if i >= 31 else "فيديو · شرح · تدريبات وتتبّع أخطاء · واجب · كويز"
        items.append(f'    <li><a href="{href}" data-lesson="{i}"><span class="ln">{num(i)}</span><span class="lt"><b>{t}</b><small>{sub}</small></span><span class="lgo">افتح الدرس</span></a></li>')
    s = re.sub(r'<ol class="lessons-list">.*?</ol>', '<ol class="lessons-list">\n' + "\n".join(items) + '\n  </ol>', s, count=1, flags=re.S)
    s = s.replace('٣٠ مستوى', f'{num(TOTAL)} مستوى').replace('٣٠ دروس', f'{num(TOTAL)} مستوى')
    open("lessons.html", "w", encoding="utf-8").write(s)
    # exam.html: total + menu panel
    s = open("exam.html", encoding="utf-8").read()
    s = s.replace('data-total="30"', f'data-total="{TOTAL}"')
    s = re.sub(r'<nav class="menu-panel">.*?</nav>', menu_panel_html(), s, count=1, flags=re.S)
    open("exam.html", "w", encoding="utf-8").write(s)
    # courses.html + index.html counts
    for f in ("courses.html", "index.html"):
        s = open(f, encoding="utf-8").read()
        s = s.replace('٣٠ مستوى', f'{num(TOTAL)} مستوى').replace('٣٠ دروس', f'{num(TOTAL)} مستوى').replace('>٣٠<', f'>{num(TOTAL)}<')
        open(f, "w", encoding="utf-8").write(s)
    # exam.js level count
    s = open("exam.js", encoding="utf-8").read()
    s = s.replace("var LEVELS = 30;", f"var LEVELS = {TOTAL};")
    open("exam.js", "w", encoding="utf-8").write(s)
    # hints.js: add hints for new levels
    s = open("hints.js", encoding="utf-8").read()
    m = re.search(r'window\.BM_HINTS = (\{.*\});', s, re.S)
    h = json.loads(m.group(1))
    for n, d in NEW.items():
        h[str(n)] = d["hints"]
    open("hints.js", "w", encoding="utf-8").write("window.BM_HINTS = " + json.dumps(h, ensure_ascii=False) + ";\n")

def main():
    for n in NEW:
        open(f"lesson-{n}.html", "w", encoding="utf-8").write(build_page(n))
    patch_existing()
    print("built levels", sorted(NEW), "total", TOTAL)

if __name__ == "__main__":
    main()
