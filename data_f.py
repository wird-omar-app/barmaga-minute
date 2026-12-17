# -*- coding: utf-8 -*-
"""المستويات ٣٦–٥٠ من كورس بايثون: بعد الأنواع والـcomprehension،
دوال متقدمة، ملفات، استثناءات، وحدات، OOP، generators، ديكوريتورز،
APIs، SQLite، اختبارات، regex، ومشروعين كبار. نفس سكيما data.py."""
import html


def _guess(code, res):
    return ('<div class="gz" data-ms="5000">\n'
            '  <p class="gz-q"><span>\u062e\u0645\u0651\u0646 \u0627\u0644\u0646\u0627\u062a\u062c \u0642\u0628\u0644 \u0645\u0627 \u064a\u0637\u0644\u0639</span>'
            '<span class="gz-timer">5</span></p>\n'
            '  <pre dir="ltr"><code>%s</code></pre>\n'
            '  <p class="gz-out" hidden>%s</p>\n'
            '  <button class="gz-btn" type="button">\u0648\u0631\u064a\u0646\u064a \u0627\u0644\u0646\u0627\u062a\u062c</button>\n'
            '  <p class="gz-hint">\u062e\u062f \u0665 \u062b\u0648\u0627\u0646\u064a \u0648\u0627\u0642\u0631\u0627 \u0627\u0644\u0643\u0648\u062f \u0641\u064a \u062f\u0645\u0627\u063a\u0643 \u0627\u0644\u0623\u0648\u0644 \u2014 \u0627\u0644\u0642\u0631\u0627\u0629 \u062f\u064a \u0647\u064a \u0645\u0647\u0627\u0631\u0629 \u0627\u0644\u0645\u0628\u0631\u0645\u062c \u0627\u0644\u062d\u0642\u064a\u0642\u064a\u0629.</p>\n'
            '</div>') % (html.escape(code), html.escape(res))


def _body(lede, blocks):
    out = ['    <section class="read">', '      <p>%s</p>' % lede]
    i = 0
    while i < len(blocks):
        b = blocks[i]
        kind = b[0]
        if kind == 'code' and i + 1 < len(blocks) and blocks[i + 1][0] == 'out':
            out.append(_guess(b[1], blocks[i + 1][1]))
            i += 2
            continue
        if kind == 'h':
            out.append('      <h3 class="sub">%s</h3>' % b[1])
        elif kind == 'p':
            out.append('      <p>%s</p>' % b[1])
        elif kind == 'code':
            out.append('<pre class="snippet" dir="ltr"><code>%s</code></pre>' % html.escape(b[1]))
        elif kind == 'out':
            out.append('      <p>\u0627\u0644\u0646\u0627\u062a\u062c: <code dir="ltr">%s</code></p>' % html.escape(b[1]))
        elif kind == 'list':
            out.append('      <ul class="body-list">' + ''.join('<li>%s</li>' % x for x in b[1]) + '</ul>')
        i += 1
    out.append('    </section>')
    return '\n'.join(out)


def _lesson(n, title, short, code, out, lede, blocks, steps, mistake, ex, hints, desc):
    return {'n': n, 'slug': 'lesson-%d' % n, 'file': 'lesson-%d.html' % n, 'video': None,
            'title': title, 'short': short, 'code': code, 'out': out, 'lede': lede,
            'body_html': _body(lede, blocks), '_blocks': blocks, 'steps': steps, 'mistake': mistake,
            'ex': ex, 'hints': hints, 'desc': desc}


LESSONS_EXT = [

_lesson(36, 'الدوال المتقدمة: وسائط افتراضية وargs وkwargs',
        'الدوال المتقدمة: args وkwargs',
        'def order(item, qty=1, *extras, **info):\n'
        '    print(item, qty, extras, info)\n'
        '\n'
        'order("قلم")\n'
        'order("كراسة", 3)\n'
        'order("مسطرة", 2, "هدية", "تغليف", note="بسرعة")\n'
        '\n'
        'def total(*nums):\n'
        '    return sum(nums)\n'
        '\n'
        'print(total(5, 10, 15))',
        'قلم 1 () {}\nكراسة 3 () {}\nمسطرة 2 (\'هدية\', \'تغليف\') {\'note\': \'بسرعة\'}\n30',
        'لحد هنا دوالك بتاخد عدد ثابت من الوسائط. في الحقيقة هتكتب دالة بتستقبل أي عدد، أو بتاخد إعدادات اختيارية كتير — والدرس ده عن الاتنين.',
        [('h', 'وسيط افتراضي: قيمة بتشتغل لو مبعتتهاش'),
         ('p', 'أي وسيط ليه قيمة افتراضية بيبقى اختياري وقت النداء. القاعدة الوحيدة: الوسائط اللي ليها قيمة افتراضية تيجي بعد اللي ملهاش.'),
         ('code', 'def greet(name, greet_word="أهلاً"):\n    return greet_word + " يا " + name\n\nprint(greet("عمر"))\nprint(greet("سارة", "صباح الخير"))'),
         ('out', 'أهلاً يا عمر | صباح الخير يا سارة'),
         ('h', 'args*: أي عدد من الوسائط'),
         ('p', 'النجمة قبل الاسم بتخلي بايثون يجمع كل الوسائط الزيادة في tuple. الاسم args عُرف مش شرط، لكنه مفهوم للكل.'),
         ('h', 'kwargs**: وسائط بأسماء'),
         ('p', 'النجمتين بتجمعوا الوسائط اللي جاية بصيغة مفتاح=قيمة في dict. ده اللي بيخلي الدالة تستقبل إعدادات مرنة من غير ما تعدّل تعريفها كل مرة.'),
         ('h', 'الترتيب اللي لازم تحفظه'),
         ('list', ['أول حاجة: الوسائط العادية.', 'بعدها: اللي ليها قيمة افتراضية.', 'بعدها: *args.', 'وفي الآخر: **kwargs.']),
         ('p', 'لو خرقت الترتيب ده بايثون بيرفض الدالة من أول سطر. وميزة عملية: تمرير **dict لدالة موجودة بيخليك تبني النداء من بيانات جاية من ملف أو من المستخدم.')],
        ['حدد الوسائط اللي ملهاش قيمة افتراضية الأول', 'ضيف اللي ليها قيمة افتراضية بعدهم', 'لو الدالة بتاخد أي عدد: *args', 'لو بتاخد إعدادات بأسماء: **kwargs', 'اختبر الدالة بنداء ناقص ونداء زيادة'],
        'أشهر غلطة: تحط وسيط ليه قيمة افتراضية قبل وسيط عادي. بايثون بيرفض الملف كله عند التعريف، مش عند النداء.',
        'اكتب دالة describe(name, *grades, **info) تطبع الاسم، ومتوسط الدرجات، وكل الإعدادات الإضافية اللي اتبعتت. اختبرها بنداءين مختلفين.',
        ['المتوسط: sum(grades) / len(grades) لو grades فيها حاجة', 'اطبع info.items() بالحلقة', 'اختبر بـ describe("عمر", 80, 90) و describe("سارة", 100, city="القاهرة")'],
        'درس ٣٦ في بايثون بالمصري: الدوال المتقدمة: args وkwargs — شرح مكتوب، تدريبات، وتتبّع أخطاء.'),

_lesson(37, 'الملفات: تقرا وتكتب من غير ما تضيع بيانات',
        'الملفات: قراءة وكتابة',
        'with open("notes.txt", "w", encoding="utf-8") as f:\n'
        '    f.write("سطر أول\\n")\n'
        '    f.write("سطر تاني\\n")\n'
        '\n'
        'with open("notes.txt", encoding="utf-8") as f:\n'
        '    for i, line in enumerate(f, 1):\n'
        '        print(i, line.strip())',
        '1 سطر أول\n2 سطر تاني',
        'كل البرامج اللي كتبتها كانت بتنسى كل حاجة أول ما تقفل. الدرس ده عن الذاكرة الدائمة: إنك تقرا من ملف وتكتب فيه.',
        [('h', 'open وwith'),
         ('p', 'with بتفتح الملف وتقفله لوحدها حتى لو حصل خطأ في النص. من غيرها الملف بيفضل مفتوح وبيتلف، وده أشهر سبب لضياع بيانات.'),
         ('code', 'with open("data.txt", "w", encoding="utf-8") as f:\n    f.write("أول سطر\\n")\n\nwith open("data.txt", "a", encoding="utf-8") as f:\n    f.write("سطر زيادة\\n")\n\nwith open("data.txt", encoding="utf-8") as f:\n    text = f.read()\nprint(text)'),
         ('out', 'أول سطر\nسطر زيادة'),
         ('h', 'الأنماط الأربعة'),
         ('list', ['"r" قراءة — الافتراضي، وبيرمي خطأ لو الملف مش موجود.', '"w" كتابة — بيمسح اللي في الملف ويبدأ من الأول.', '"a" إضافة — بيكتب في الآخر من غير ما يمسح.', '"x" إنشاء — بيرمي خطأ لو الملف موجود أصلاً.']),
         ('h', 'اقرا سطر سطر مش الملف كله'),
         ('p', 'لو الملف كبير، f.read() بيحمّله كله في الذاكرة. الحلقة على الملف بتقرا سطر سطر وبتوفر الذاكرة، وده اللي بتستخدمه مع ملفات CSV.'),
         ('code', 'with open("data.txt", encoding="utf-8") as f:\n    for line in f:\n        print(line.rstrip())\n\nwith open("data.txt", encoding="utf-8") as f:\n    lines = [l.strip() for l in f if l.strip()]'),
         ('p', 'لاحظ rstrip: الملف بيرجّع سطر جديد في آخر كل سطر، ولو مش شلته هتلاقي سطور فاضية في الطباعة.'),
         ('h', 'encoding مش تفصيلة'),
         ('p', 'من غير encoding="utf-8" بايثون بيستخدم ترميز الجهاز، والعربي بيتحول لحروف غريبة أو بيرمي UnicodeDecodeError. اكتبها دايمًا، سواء قراءة أو كتابة.')],
        ['افتح الملف بـ with و encoding="utf-8"', 'اختار النمط: r قراءة، w كتابة، a إضافة', 'لو الملف كبير: حلقة على الملف سطر سطر', 'شيل السطر الجديد بـ rstrip قبل أي مقارنة', 'اتأكد إن الملف اتقفل بعد الـwith'],
        'أشهر غلطة: تفتح الملف بـ"w" وانت عايز تضيف. الـ"w" بيمسح كل اللي في الملف قبل ما يكتب — استخدم "a" للإضافة.',
        'اكتب برنامج بياخد أسماء من المستخدم لحد ما يكتب "خلص"، ويكتبهم في ملف names.txt سطر سطر، وبعدين يقرا الملف ويطبع الأسماء مرقّمة.',
        ['while True: خد input، ولو "خلص" اعمل break', 'اكتب بـ open(..., "a", encoding="utf-8") جوّه الحلقة', 'في القراءة: enumerate(f, 1) عشان الترقيم يبدأ من ١'],
        'درس ٣٧ في بايثون بالمصري: الملفات: قراءة وكتابة — شرح مكتوب، تدريبات، وتتبّع أخطاء.'),

_lesson(38, 'الاستثناءات: برنامجك ما يقفش في وش المستخدم',
        'الاستثناءات: try وexcept',
        'def read_number(text):\n'
        '    try:\n'
        '        return int(text)\n'
        '    except ValueError:\n'
        '        print("ده مش رقم:", text)\n'
        '        return None\n'
        '\n'
        'print(read_number("12"))\n'
        'print(read_number("اثنا عشر"))',
        '12\nده مش رقم: اثنا عشر\nNone',
        'أي برنامج حقيقي بيقابل مدخلات غلط: المستخدم كتب حروف بدل رقم، ملف مش موجود، اتصال قطع. الفرق بين برنامج محترف وبرنامج بيكراش هو الدرس ده.',
        [('h', 'الخطأ نوع، مش مشكلة عامة'),
         ('p', 'بايثون بيرمي استثناء بنوع معين: ValueError للقيمة الغلط، KeyError للمفتاح الغايب، FileNotFoundError للملف الغايب. من غير ما تحدد النوع انت بتخفي كل الأخطاء — وده بيخلي التصليح أصعب.'),
         ('code', 'try:\n    qty = int("3")\n    price = 0\nexcept ValueError:\n    print("مدخل غلط")\nexcept ZeroDivisionError:\n    print("قسمة على صفر")'),
         ('h', 'else وfinally'),
         ('list', ['else بيتنفذ لو مفيش خطأ — مكانه بعد الـtry.', 'finally بيتنفذ في كل الحالات — مناسب لتقفيل ملف أو اتصال.']),
         ('code', 'try:\n    value = int("5")\nexcept ValueError:\n    print("غلط")\nelse:\n    print("تمام:", value)\nfinally:\n    print("خلصنا")'),
         ('h', 'ارمي انت كمان'),
         ('p', 'raise بيخليك ترفض قيمة مش منطقية بدل ما تكمل ببيانات بايظة. القاعدة: ارمي في المكان اللي بيكتشف المشكلة، وامسك في المكان اللي يعرف يعمل إيه.'),
         ('code', 'def withdraw(balance, amount):\n    if amount <= 0:\n        raise ValueError("المبلغ لازم يكون أكبر من صفر")\n    if amount > balance:\n        raise ValueError("الرصيد مش كفاية")\n    return balance - amount\n\nprint(withdraw(100, 30))\ntry:\n    withdraw(100, 500)\nexcept ValueError as e:\n    print("مرفوض:", e)'),
         ('out', '70 | مرفوض: الرصيد مش كفاية')],
        ['حدد الأخطاء المتوقعة في الكود', 'امسك نوع الخطأ المحدد مش Exception عام', 'استخدم else للحالة الناجحة وfinally للتنظيف', 'ارمي ValueError لو المدخل مش منطقي', 'اختبر بالمدخلات الغلط مش الصح بس'],
        'أشهر غلطة: except: لوحده من غير نوع. ده بيمسك أي خطأ — حتى اللي انت مش فاهمه — وبيخلي البرنامج يكمل ببيانات غلط.',
        'اكتب دالة avg(numbers) بترمي ValueError لو القائمة فاضية، وبتقرا قائمة أسعار من المستخدم وتطبع المتوسط، وتتعامل مع أي مدخل مش رقم من غير ما تقع.',
        ['لو not numbers: raise ValueError("مفيش أرقام")', 'حوّل كل مدخل بـ float جوّه try/except ValueError', 'المتوسط: sum(prices) / len(prices)'],
        'درس ٣٨ في بايثون بالمصري: الاستثناءات — شرح مكتوب، تدريبات، وتتبّع أخطاء.'),

_lesson(39, 'الوحدات والحزم: تنظيم الكود على ملفات',
        'الوحدات والحزم',
        'import math\nimport random\nfrom datetime import date\n\nprint(math.sqrt(49))\nprint(round(math.pi, 2))\nprint(date(2026, 12, 18).year)\nprint(random.choice(["أحمر", "أخضر", "أزرق"]))',
        '7.0\n3.14\n2026\nأخضر',
        'لما البرنامج يكبر، ملف واحد بيبقى مستحيل. الدرس ده عن تقسيم الكود: وحدات جاهزة من بايثون، وملفاتك انت اللي بتستوردها.',
        [('h', 'import و from'),
         ('p', 'import module بيجيب الوحدة كلها، و from module import name بيجيب حاجة واحدة بس. الاتنين شغالين — لكن من غير import * لأنك مش هتعرف إيه اللي اتضاف.'),
         ('code', 'import math\nfrom math import sqrt, floor\n\nprint(math.ceil(4.2))\nprint(sqrt(81), floor(4.9))'),
         ('out', '5 | 9.0 4'),
         ('h', 'ملفاتك انت'),
         ('p', 'أي ملف .py في نفس الفولدر تقدر تستورده بالاسم من غير .py. ده أبسط تقسيم: دالة الحساب في calc.py، والتشغيل في main.py.'),
         ('code', '# calc.py\ndef total(nums):\n    return sum(nums)\n\n# main.py\nfrom calc import total\nprint(total([10, 20, 30]))'),
         ('h', 'الوحدات الجاهزة اللي هتحتاجها كتير'),
         ('list', ['math للحساب المتقدم.', 'random للاختيار والخلط.', 'datetime للتاريخ والوقت.', 'json لقراءة وكتابة بيانات جاهزة.', 'os وpathlib للمسارات والملفات.', 'collections لعدّادات ومجموعات جاهزة.']),
         ('h', 'الفرق بين التشغيل والاستيراد'),
         ('p', 'الكود اللي تحت if __name__ == "__main__": بيتنفذ بس لما تشغّل الملف مباشرة، مش لما حد يستورده. ده اللي بيخلي الملف صالح للاتنين.')],
        ['قسّم الكود: كل ملف مسؤولية واحدة', 'اعمل import للحاجات الجاهزة اللي محتاجها', 'استورد ملفاتك بالاسم من غير .py', 'حط كود التشغيل تحت if __name__ == "__main__"', 'جرّب تشغّل الملف لوحده وتستورده من ملف تاني'],
        'أشهر غلطة: تسمية ملفك بنفس اسم وحدة جاهزة (زي random.py). ساعتها استيراد random بيجيب ملفك انت، والوحدة الأصلية بتختفي.',
        'اعمل ملفين: helpers.py فيه دالتين (average وclean_names)، و main.py بيستوردهم ويستخدمهم على بيانات تجريبية. وتأكد إن helpers بيشتغل لوحده من غير أخطاء.',
        ['def average(nums): return sum(nums) / len(nums) لو nums', 'def clean_names(names): return [n.strip().title() for n in names if n.strip()]', 'في main: from helpers import average, clean_names'],
        'درس ٣٩ في بايثون بالمصري: الوحدات والحزم — شرح مكتوب، تدريبات، وتتبّع أخطاء.'),

_lesson(40, 'الكلاسات: أول خطوة في البرمجة الكائنية',
        'الكلاسات والكائنات',
        'class Account:\n'
        '    def __init__(self, owner, balance=0):\n'
        '        self.owner = owner\n'
        '        self.balance = balance\n'
        '\n'
        '    def deposit(self, amount):\n'
        '        self.balance += amount\n'
        '        return self.balance\n'
        '\n'
        'acc = Account("عمر", 100)\n'
        'print(acc.owner, acc.deposit(50))\n'
        'print(acc.balance)',
        'عمر 150\n150',
        'انت لحد هنا بتفكر في دوال وقوائم. الكلاس بيفكر بطريقة تانية: بيجمع البيانات والعمليات اللي عليها في حاجة واحدة، وده اللي بيخلي الكود الكبير يبقى مفهوم.',
        [('h', 'الكلاس قالب، والكائن نسخة'),
         ('p', 'الكلاس هو التعريف: إيه البيانات اللي الكائن بيملكها وإيه العمليات اللي بيقدر يعملها. الكائن هو نسخة حقيقية من القالب، وليه بياناته لوحده.'),
         ('code', 'class Account:\n    def __init__(self, owner, balance=0):\n        self.owner = owner\n        self.balance = balance\n\na = Account("عمر")\nb = Account("سارة", 500)\nprint(a.balance, b.balance)'),
         ('out', '0 500'),
         ('h', 'self مش كلمة سحرية'),
         ('p', 'self هو الكائن نفسه. أي دالة جوه الكلاس أول وسيط ليها self، عشان تعرف تشتغل على بيانات الكائن ده بالتحديد مش على أي كائن تاني.'),
         ('h', 'قاعدة البيانات جوه الكلاس'),
         ('p', 'أهم فايدة: الكلاس بيمنع التناقض. لو عندك سحب لازم يتأكد من الرصيد، الحماية دي بتتكتب مرة واحدة جوه الكلاس، مش في كل مكان بينادي.'),
         ('code', 'class Account:\n    def __init__(self, owner, balance=0):\n        self.owner = owner\n        self.balance = balance\n\n    def withdraw(self, amount):\n        if amount <= 0:\n            raise ValueError("المبلغ لازم يكون أكبر من صفر")\n        if amount > self.balance:\n            raise ValueError("الرصيد مش كفاية")\n        self.balance -= amount\n        return self.balance\n\nacc = Account("عمر", 100)\nprint(acc.withdraw(40))\ntry:\n    acc.withdraw(500)\nexcept ValueError as e:\n    print("مرفوض:", e)'),
         ('out', '60 | مرفوض: الرصيد مش كفاية')],
        ['حدد البيانات اللي الكائن بيملكها', 'اكتب __init__ وحدد فيها كل البيانات', 'ضيف الدوال اللي بتشتغل على البيانات دي', 'خلي كل تعديل يعدي من دالة بتحمي القواعد', 'اعمل كذا كائن واتأكد إن كل واحد مستقل'],
        'أشهر غلطة: تنسى self في تعريف الدالة. ساعتها بايثون يعتبر أول وسيط هو الكائن، والنداء بيديك TypeError عن عدد الوسائط.',
        'اعمل كلاس Student فيه الاسم وقائمة درجات، ودوال: add_grade، average، وis_passed (المتوسط ٦٠ أو أكتر). جرّبه على طالبين.',
        ['self.grades = [] في __init__', 'average: sum(self.grades)/len(self.grades) مع حماية من القسمة على صفر', 'is_passed: return self.average() >= 60'],
        'درس ٤٠ في بايثون بالمصري: الكلاسات والكائنات — شرح مكتوب، تدريبات، وتتبّع أخطاء.'),
]
