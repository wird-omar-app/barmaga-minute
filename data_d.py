# -*- coding: utf-8 -*-
"""Lessons 23-30 content."""

DATA = {}

DATA["23"] = {
    "plan": {
        "problem": "محطة مشروع: إدارة مهام. قائمة مهام، تضيف مهمة جديدة، تعلّم مهمة إنها خلصت، وتعدّ اللي خلص.",
        "steps": [
            "١) الشكل: كل مهمة قاموس فيه title و done (True أو False).",
            "٢) الإضافة: دالة add_task(title) بتعمل append لقاموس جديد بحالة False.",
            "٣) الإنهاء: دالة finish(title) بتلف على القائمة، ولما تلاقي الاسم تغيّر done لـ True.",
            "٤) العدّ: لف وعدّ اللي done بتاعها True.",
            "٥) تحقق: 2 مهام + إضافة واحدة = 3، وبعد إنهاء واحدة = 1 خلصت.",
        ],
        "note": "ده أول مشروع بيستخدم قائمة + قواميس + دوال مع بعض. لو الأجزاء دي لوحدها مفهومة، المشروع كله بيتجمّع من غير تعقيد.",
    },
    "problems": [
        {"t": "ضيف دالة remove_task(title) بتشيل المهمة من القائمة، واطبع عدد المهام قبل وبعد.",
         "hint": "ابني قائمة جديدة من غير المهمة دي، أو استخدم حلقة مع append للباقي."},
        {"t": "اطبع كل المهام اللي لسه ما خلصتش في سطر واحد، مفصولة بفاصلة.",
         "hint": "اجمع العناوين في قائمة وبعدين \", \".join(...)"},
    ],
    "debug": {
        "code": 'tasks = [{"title": "مذاكرة", "done": False}]\ntasks.append({"title": "تمرين", "done": False})\nprint(tasks[0]["title"])\nprint(len(tasks))',
        "ask": "الكود ده شغال. لكن جرّب تعدّل المهمة الأولى: tasks[0][\"done\"] = True واطبع القائمة. هل المهمة التانية اتغيرت؟ وليه؟",
        "why": "كل مهمة قاموس مستقل، فالتعديل على واحد مش بيأثر على التاني. المشكلة بتحصل لو حطيت نفس القاموس مرتين في القائمة: ساعتها الاتنين بيشاوروا على نفس البيانات. لو عايز نسخة مستقلة، اعمل قاموس جديد في كل مرة.",
        "fixed": 'tasks = [{"title": "مذاكرة", "done": False}]\ntasks.append({"title": "تمرين", "done": False})\ntasks[0]["done"] = True\nprint(tasks[0]["done"])\nprint(tasks[1]["done"])',
    },
    "trace": {
        "code": 'tasks = []\ntasks.append({"title": "أ", "done": False})\ntasks.append({"title": "ب", "done": False})\ntasks[1]["done"] = True\ndone = 0\nfor t in tasks:\n    if t["done"]:\n        done = done + 1\nprint(len(tasks))\nprint(done)',
        "q": "عدد المهام كام؟ وعدد اللي خلص كام؟",
        "rows": [
            ["١", "append مرتين", "قائمة فيها مهمتين"],
            ["٢", 'tasks[1]["done"] = True', "المهمة التانية بقت خلصت"],
            ["٣", "الحلقة والعدّ", "done = 1"],
            ["٤", "print", "2 ثم 1"],
        ],
        "answer": "2 ثم 1. العدّ بيلف على القائمة كلها ويحسب اللي done بتاعها True بس.",
    },
    "hw": {
        "prompt": "عندك tasks فيها مهمتين. اكتب دالة add_task(title) تضيف قاموس جديد بحالة False، ودالة finish(title) تحوّل done لـ True للمهمة دي. الاختبار بيضيف «قراءة» وينهي «مذاكرة».",
        "starter": 'tasks = [{"title": "مذاكرة", "done": False}, {"title": "تمرين", "done": False}]\n\ndef add_task(title):\n    pass\n\ndef finish(title):\n    pass\n',
        "tests": [
            {"name": "الإضافة", "call": 'add_task("قراءة")\nprint(len(tasks))', "expect": "3", "why": "الإضافة بتعمل append لقاموس جديد، فالقائمة بتزيد واحد."},
            {"name": "الإنهاء", "call": 'finish("مذاكرة")\nprint(sum(1 for t in tasks if t["done"]))', "expect": "1", "why": "finish بتدوّر على العنوان وتغيّر done لـ True، فالعدّ بيطلع 1."},
        ],
        "solution": 'tasks = [{"title": "مذاكرة", "done": False}, {"title": "تمرين", "done": False}]\n\ndef add_task(title):\n    tasks.append({"title": title, "done": False})\n\ndef finish(title):\n    for t in tasks:\n        if t["title"] == title:\n            t["done"] = True',
        "why": "add_task بتبني قاموس جديد كل مرة (مش نفس القاموس)، و finish بتلف وتقارن العنوان وتعدّل القاموس اللي في القائمة مباشرة.",
    },
}

DATA["24"] = {
    "plan": {
        "problem": "مطلوب تنظيف سطر CSV: \"  عمر , 15 , القاهرة \" ← قائمة نظيفة، وبعدين نص واحد مفصول بشرطة.",
        "steps": [
            "١) قسّم السطر بفاصلة: line.split(\",\") — هيرجع أجزاء فيها مسافات.",
            "٢) نظّف كل جزء لوحده: [p.strip() for p in parts] — ده list comprehension.",
            "٣) اطبع القائمة النظيفة.",
            "٤) جمّعها في نص واحد: \" - \".join(clean).",
            "٥) تحقق: كل جزء لازم يكون من غير مسافات في الطرفين، والعدد 3.",
        ],
        "note": "list comprehension هي طريقة مختصرة لبناء قائمة من حلقة: [التعبير for العنصر in القائمة if شرط].",
    },
    "problems": [
        {"t": "عندك نص فيه كلمات مفصولة بمسافات. اطبع عدد الكلمات، وأطول كلمة.",
         "hint": "words = text.split() وبعدين len(words) و max(words, key=len)"},
        {"t": "اقلب ترتيب الكلمات في جملة من غير ما تستخدم reverse.",
         "hint": "words = text.split() ثم \" \".join(words[::-1]) — أو حلقة من الآخر."},
    ],
    "debug": {
        "code": 'line = "  عمر , 15 , القاهرة "\nparts = line.split(",")\nprint(parts)',
        "ask": "شغّل الكود: الأجزاء طلعت فيها مسافات زيادة. المسافات دي هتسبب مشاكل بعدين لما تقارن القيم. إزاي تنضّفها؟",
        "why": "split بيقسّم بس، ومش بينضّف. المسافة قبل «عمر» وبعد «القاهرة» بتفضل جوه الأجزاء، فلما تقارن \"عمر\" بـ \"  عمر\" المقارنة بتفشل. الحل: strip لكل جزء، أو باختصار [p.strip() for p in parts].",
        "fixed": 'line = "  عمر , 15 , القاهرة "\nparts = [p.strip() for p in line.split(",")]\nprint(parts)',
    },
    "trace": {
        "code": 'line = "a,b,c"\nparts = line.split(",")\nprint(len(parts))\nprint("-".join(parts))',
        "q": "الناتج إيه؟ split بترجع إيه بالظبط؟",
        "rows": [
            ["١", 'line.split(",")', "قائمة: [a, b, c]"],
            ["٢", "len(parts)", "3"],
            ["٣", '"-".join(parts)', "نص واحد: a-b-c"],
        ],
        "answer": "3 ثم a-b-c. split بترجع قائمة، و join بتاخد قائمة وترجع نص.",
    },
    "hw": {
        "prompt": "line = \"  عمر , 15 , القاهرة \". اطبع القائمة النظيفة (من غير مسافات)، وبعدها النص المتجمّع مفصول بشرطة.",
        "starter": 'line = "  عمر , 15 , القاهرة "\n',
        "tests": [
            {"expect": "['عمر', '15', 'القاهرة']\nعمر - 15 - القاهرة", "why": "strip لكل جزء بيشيل المسافات، و join بيرجّع نص واحد. طباعة القائمة بتطلع بالأقواس والعلامات."},
        ],
        "solution": 'line = "  عمر , 15 , القاهرة "\nparts = [p.strip() for p in line.split(",")]\nprint(parts)\nprint(" - ".join(parts))',
        "why": "list comprehension بتنضّف كل جزء في سطر واحد. الترتيب مهم: نظّف الأول وبعدين اجمع، مش العكس.",
    },
}

DATA["25"] = {
    "plan": {
        "problem": "مطلوب دالة عودية total(n) ترجع مجموع الأرقام من 1 لـ n.",
        "steps": [
            "١) الحالة الأساسية: لو n == 1 ارجع 1. من غيرها الدالة هتلف للأبد.",
            "٢) الخطوة العودية: n + total(n - 1) — الدالة بتنادي نفسها برقم أصغر.",
            "٣) تتبّعها في دماغك: total(3) = 3 + total(2) = 3 + (2 + total(1)) = 3 + 2 + 1.",
            "٤) اطبع total(5) وتأكد إنها 15.",
            "٥) لو حصل RecursionError يبقى الحالة الأساسية ناقصة أو الشرط غلط.",
        ],
        "note": "أي دالة عودية محتاجة حاجتين: حالة أساسية توقفها، وخطوة بتقرّب من الحالة الأساسية.",
    },
    "problems": [
        {"t": "اكتب دالة عودية factorial(n) ترجع مضروب الرقم (5! = 120).",
         "hint": "الحالة الأساسية n == 1 ترجع 1، والخطوة n * factorial(n - 1)."},
        {"t": "اكتب دالة عودية countdown(n) تطبع من n لـ 1 وبعدين «انطلق».",
         "hint": "اطبع n، وبعدين نادي countdown(n - 1) لو n > 1."},
    ],
    "debug": {
        "code": "def total(n):\n    return n + total(n - 1)\n\nprint(total(3))",
        "ask": "شغّل الكود: RecursionError. الدالة بتنادي نفسها، فليه ما بتوقفش؟",
        "why": "مفيش حالة أساسية. كل نداء بينزل بـ n واحد للأبد (3، 2، 1، 0، -1…) لحد ما بايثون يقول كفاية: RecursionError: maximum recursion depth exceeded. الحل: if n == 1: return 1 في أول الدالة.",
        "fixed": "def total(n):\n    if n == 1:\n        return 1\n    return n + total(n - 1)\n\nprint(total(3))",
    },
    "trace": {
        "code": "def total(n):\n    if n == 1:\n        return 1\n    return n + total(n - 1)\n\nprint(total(3))",
        "q": "اتتبّع النداءات: total(3) بتنادي مين؟ وترجع إيه؟",
        "rows": [
            ["١", "total(3)", "3 + total(2)"],
            ["٢", "total(2)", "2 + total(1)"],
            ["٣", "total(1)", "1 (الحالة الأساسية)"],
            ["٤", "الرجوع", "2 + 1 = 3، بعدين 3 + 3 = 6"],
        ],
        "answer": "6. النداءات بتنزل لتحت لحد الحالة الأساسية، وبعدين القيم بترجع لفوق واحدة واحدة.",
    },
    "hw": {
        "prompt": "اكتب دالة عودية total(n) ترجع مجموع الأرقام من 1 لـ n (باستخدام العودية، مش sum).",
        "starter": "def total(n):\n    # اكتب هنا\n    pass\n",
        "tests": [
            {"name": "total(5)", "call": "print(total(5))", "expect": "15", "why": "1+2+3+4+5 = 15."},
            {"name": "total(10)", "call": "print(total(10))", "expect": "55", "why": "نفس الدالة لازم تشتغل لأي n — لو طلعت 45 يبقى الحالة الأساسية عند 0 مش 1."},
        ],
        "solution": "def total(n):\n    if n == 1:\n        return 1\n    return n + total(n - 1)",
        "why": "الحالة الأساسية بتمنع اللف اللانهائي، والخطوة العودية بتنادي نفس الدالة برقم أصغر لحد ما توصل لـ 1.",
    },
}

DATA["26"] = {
    "plan": {
        "problem": "مطلوب ترتيب قائمة طلاب حسب الدرجة، وإظهار الأوائل، وترتيب حسب أكتر من معيار.",
        "steps": [
            "١) الترتيب العادي: sorted(students, key=lambda s: s[\"score\"]).",
            "٢) التنازلي: reverse=True.",
            "٣) الترتيب حسب معيارين: key=lambda s: (-s[\"score\"], s[\"name\"]) — السالب بيخلي الترتيب تنازلي في الدرجة، والاسم تصاعدي.",
            "٤) أعلى طالب: الناتج[0] بعد الترتيب.",
            "٥) تحقق: راجع أول عنصر وأخير عنصر بعد الترتيب.",
        ],
    },
    "problems": [
        {"t": "رتب قائمة كلمات حسب طولها من الأطول للأقصر، ولو الطول متساوي رتب أبجديًا.",
         "hint": "key=lambda w: (-len(w), w)"},
        {"t": "رتب قائمة أرقام بحيث الأرقام الزوجية تيجي الأول (بدون تغيير ترتيبها الداخلي).",
         "hint": "key=lambda n: n % 2 — الزوجي باقيه 0 فييجي الأول."},
    ],
    "debug": {
        "code": 'students = [{"name": "عمر", "score": 80}, {"name": "سارة", "score": 95}]\nranked = sorted(students, key=students[0]["score"])\nprint(ranked)',
        "ask": "شغّل الكود: TypeError. الـ key المفروض يكون دالة، وإنت باعت رقم. إزاي تصلّحها؟",
        "why": "key بتاخد دالة بتتنادى على كل عنصر. students[0][\"score\"] ده رقم (80) مش دالة، فبايثون بيرمي TypeError: int object is not callable. الصح: key=lambda s: s[\"score\"] — دالة بتاخد الطالب وترجع درجته.",
        "fixed": 'students = [{"name": "عمر", "score": 80}, {"name": "سارة", "score": 95}]\nranked = sorted(students, key=lambda s: s["score"], reverse=True)\nprint(ranked)',
    },
    "trace": {
        "code": 'words = ["bb", "a", "ccc"]\nprint(sorted(words, key=len))\nprint(sorted(words, key=lambda w: -len(w)))',
        "q": "الناتج إيه في السطرين؟ lambda هنا بتعمل إيه؟",
        "rows": [
            ["١", "sorted(words, key=len)", "الأقصر الأول: [a, bb, ccc]"],
            ["٢", "key=lambda w: -len(w)", "الأطول الأول: [ccc, bb, a]"],
        ],
        "answer": "[a, bb, ccc] ثم [ccc, bb, a]. lambda دالة صغيرة في سطر، والسالب بيعكس الترتيب.",
    },
    "hw": {
        "prompt": "students فيها تلات طلاب. رتبهم بالدرجة من الأعلى للأقل، واطبع أول اسم (الأول) وآخر اسم (الأخير) في الترتيب.",
        "starter": 'students = [\n    {"name": "عمر", "score": 80},\n    {"name": "سارة", "score": 95},\n    {"name": "علي", "score": 70}\n]\n',
        "tests": [
            {"expect": "سارة\nعلي", "why": "الترتيب تنازلي: سارة 95، عمر 80، علي 70. فأول اسم سارة وآخر اسم علي."},
        ],
        "solution": 'students = [\n    {"name": "عمر", "score": 80},\n    {"name": "سارة", "score": 95},\n    {"name": "علي", "score": 70}\n]\nranked = sorted(students, key=lambda s: s["score"], reverse=True)\nprint(ranked[0]["name"])\nprint(ranked[-1]["name"])',
        "why": "sorted مع key=lambda بتديك قائمة جديدة مرتّبة، و ranked[0] هو الأول و ranked[-1] هو الأخير.",
    },
}

DATA["27"] = {
    "plan": {
        "problem": "مطلوب كلاس Account لحساب بنكي: رصيد، إيداع، وسحب يرفض لو الرصيد مش كفاية.",
        "steps": [
            "١) __init__(self, owner, balance=0) — قيمة افتراضية للرصيد.",
            "٢) deposit(amount) بتزود الرصيد.",
            "٣) withdraw(amount) بتتحقق الأول: لو amount > self.balance ترجع False من غير ما تغيّر حاجة.",
            "٤) لو كفاية: تنقّص وترجع True.",
            "٥) تحقق: رصيد 100 + إيداع 50 = 150، وسحب 200 لازم يرفض والرصيد يفضل 150.",
        ],
        "note": "أهم حاجة في الكلاس ده: التحقق قبل التغيير. لو غيّرت الرصيد وبعدين اكتشفت إنه مش كفاية، البيانات بتبقى غلط.",
    },
    "problems": [
        {"t": "ضيف للكلاس دالة transfer(other, amount) تحوّل مبلغ لحساب تاني، وترفض لو الرصيد مش كفاية.",
         "hint": "لو withdraw نجحت، نادي other.deposit(amount)."},
        {"t": "ضيف دالة statement() ترجع نص فيه اسم صاحب الحساب ورصيده.",
         "hint": "استخدم f-string مع self.owner و self.balance."},
    ],
    "debug": {
        "code": 'class Account:\n    def __init__(self, balance=0):\n        self.balance = balance\n    def withdraw(self, amount):\n        self.balance = self.balance - amount\n        return True\n\nacc = Account(100)\nacc.withdraw(200)\nprint(acc.balance)',
        "ask": "شغّل الكود: الرصيد بقى -100. السحب نجح مع إن الرصيد مش كفاية. فين الغلط المنطقي؟",
        "why": "مفيش تحقق قبل الخصم. الدالة بتنقّص وترجع True على طول، فالرصيد بقى سالب. الصح: if amount > self.balance: return False قبل أي تغيير. وده مثال إن الكود ممكن يشتغل من غير أخطاء ويطلع نتيجة مستحيلة.",
        "fixed": 'class Account:\n    def __init__(self, balance=0):\n        self.balance = balance\n    def withdraw(self, amount):\n        if amount > self.balance:\n            return False\n        self.balance = self.balance - amount\n        return True\n\nacc = Account(100)\nprint(acc.withdraw(200))\nprint(acc.balance)',
    },
    "trace": {
        "code": 'class Account:\n    def __init__(self, balance=0):\n        self.balance = balance\n    def deposit(self, amount):\n        self.balance = self.balance + amount\n\nacc = Account(100)\nacc.deposit(50)\nacc.deposit(25)\nprint(acc.balance)',
        "q": "الرصيد النهائي كام؟",
        "rows": [
            ["١", "Account(100)", "balance = 100"],
            ["٢", "deposit(50)", "balance = 150"],
            ["٣", "deposit(25)", "balance = 175"],
            ["٤", "print(acc.balance)", "175"],
        ],
        "answer": "175. كل نداء بيعدّل الرصيد على نفس الكائن.",
    },
    "hw": {
        "prompt": "اكتب كلاس Account فيه __init__(self, balance=0) و deposit(amount) و withdraw(amount). السحب لازم يرفض (يرجع False) لو الرصيد مش كفاية من غير ما يغيّر الرصيد.",
        "starter": "class Account:\n    def __init__(self, balance=0):\n        self.balance = balance\n\n    def deposit(self, amount):\n        pass\n\n    def withdraw(self, amount):\n        pass\n",
        "tests": [
            {"name": "إيداع", "call": "acc = Account(100)\nacc.deposit(50)\nprint(acc.balance)", "expect": "150", "why": "100 + 50 = 150."},
            {"name": "سحب مرفوض", "call": "print(acc.withdraw(200))", "expect": "False", "why": "200 أكبر من الرصيد 150، فلازم ترجع False."},
            {"name": "الرصيد ما اتغيرش", "call": "print(acc.balance)", "expect": "150", "why": "السحب المرفوض ما لازمش يلمس الرصيد — التحقق قبل التغيير."},
        ],
        "solution": "class Account:\n    def __init__(self, balance=0):\n        self.balance = balance\n\n    def deposit(self, amount):\n        self.balance = self.balance + amount\n\n    def withdraw(self, amount):\n        if amount > self.balance:\n            return False\n        self.balance = self.balance - amount\n        return True",
        "why": "التحقق الأول، والتغيير بعدين. كده أي عملية مرفوضة بتسيب البيانات زي ما هي.",
    },
}

DATA["28"] = {
    "plan": {
        "problem": "محطة مشروع: تقرير درجات. عندك درجات كل طالب في مادة أو أكتر. المطلوب: متوسط كل طالب، تقرير مرتّب، وقائمة الراسبين.",
        "steps": [
            "١) البيانات: قاموس فيه اسم الطالب وقائمة درجاته.",
            "٢) دالة average(grades) بترجع المتوسط (مع الحماية من القائمة الفاضية).",
            "٣) ابني تقرير: قائمة قواميس فيها name و avg.",
            "٤) رتب التقرير بـ key=lambda r: r[\"avg\"], reverse=True.",
            "٥) الراسبين: [r[\"name\"] for r in report if r[\"avg\"] < 50].",
            "٦) تحقق: مجموع الدرجات ÷ عددها لكل طالب، وراجع مين أقل من 50.",
        ],
    },
    "problems": [
        {"t": "أضف للتقرير أعلى مادة لكل طالب، واطبع الطالب اللي أعلى متوسط في سطر لوحده.",
         "hint": "max(grades) بترجع أعلى درجة، ولو محتاج المادة نفسها خزّن الدرجات في قاموس."},
        {"t": "اطبع عدد الطلاب في كل فئة: ناجح (50+) وراسب.",
         "hint": "عدّادين، وحلقة واحدة على التقرير."},
    ],
    "debug": {
        "code": 'grades = {"عمر": [80, 90], "سارة": []}\nfor name, g in grades.items():\n    print(name, sum(g) / len(g))',
        "ask": "شغّل الكود: ZeroDivisionError على سارة. الدرجات موجودة بس القائمة فاضية. إزاي تحمي الحسبة؟",
        "why": "سارة عندها قائمة فاضية، فـ len(g) = 0 والقسمة على صفر بترمي ZeroDivisionError. في البيانات الحقيقية القيم الفاضية موجودة دايمًا، فلازم تتحقق: if not g: اطبع «مفيش درجات» وكمّل، بدل ما البرنامج يقف.",
        "fixed": 'grades = {"عمر": [80, 90], "سارة": []}\nfor name, g in grades.items():\n    if not g:\n        print(name, "مفيش درجات")\n        continue\n    print(name, sum(g) / len(g))',
    },
    "trace": {
        "code": 'grades = {"عمر": [80, 90], "علي": [40, 60]}\ntotal = 0\nfor g in grades.values():\n    total = total + len(g)\nprint(total)',
        "q": "الناتج إيه؟ الكود بيجمع إيه بالظبط؟",
        "rows": [
            ["١", "grades.values()", "قائمتين درجات"],
            ["٢", "len(g) للأولى", "2 ← total = 2"],
            ["٣", "len(g) للتانية", "2 ← total = 4"],
            ["٤", "print(total)", "4"],
        ],
        "answer": "4. الكود بيجمع عدد الدرجات، مش قيم الدرجات — الفرق بين len(g) و sum(g).",
    },
    "hw": {
        "prompt": "grades فيها تلات طلاب. اطبع متوسط كل طالب في سطر (الاسم ثم المتوسط)، مرتّبين من الأعلى للأقل، وبعدهم سطر فيه عدد الراسبين (متوسط أقل من 50).",
        "starter": 'grades = {"عمر": [80, 90], "سارة": [40, 45], "علي": [60, 70]}\n',
        "tests": [
            {"expect": "عمر 85.0\nعلي 65.0\nسارة 42.5\n1", "why": "المتوسطات: عمر 85، علي 65، سارة 42.5. الترتيب تنازلي، والراسب واحد (سارة لأن 42.5 < 50)."},
        ],
        "solution": 'grades = {"عمر": [80, 90], "سارة": [40, 45], "علي": [60, 70]}\nreport = []\nfor name, g in grades.items():\n    report.append({"name": name, "avg": sum(g) / len(g)})\nreport = sorted(report, key=lambda r: r["avg"], reverse=True)\nfor r in report:\n    print(r["name"], r["avg"])\nfailed = [r["name"] for r in report if r["avg"] < 50]\nprint(len(failed))',
        "why": "بنبني تقرير في قائمة قواميس، نرتبه مرة واحدة، وبعدين نطبع ونعدّ. الحسبة مرة واحدة أفضل من تكرارها في الطباعة.",
    },
}

DATA["29"] = {
    "plan": {
        "problem": "مطلوب تنظيف كود مكرر: نفس حسبة الضريبة مكتوبة في مكانين، والمطلوب توحيدها في دالة واحدة بأسماء واضحة.",
        "steps": [
            "١) حدد التكرار: لو نفس الحسبة اتكتبت مرتين، دي فرصة لدالة.",
            "٢) اكتب الدالة: def price_with_tax(price): return price * 1.14.",
            "٣) استبدل كل نسخة بنداء للدالة.",
            "٤) سمّي المتغيرات بأسماء معبّرة: total_price مش x.",
            "٥) تحقق: الناتج قبل التعديل وبعده لازم يكون نفسه.",
        ],
        "note": "الكود النضيف مش كود أشيك، هو كود أسهل في التعديل. لو الضريبة اتغيرت، هتعدّلها في مكان واحد مش تلاتة.",
    },
    "problems": [
        {"t": "خد كود كتبته قبل كده فيه أسماء زي a و b و x، وغيّرها لأسماء بتوصف معناها، وشوف الفرق في القراءة.",
         "hint": "ابدأ بالأرقام والمعادلات، وسمّي كل حاجة باسم بيقول هي إيه."},
        {"t": "اكتب دالة print_invoice(items) تطبع الفاتورة كاملة، بحيث الصفحة كلها تناديها بسطر واحد.",
         "hint": "الدالة بتلف على الأصناف وتطبع، ومحتاجة بس قائمة items."},
    ],
    "debug": {
        "code": 'price = 100\ntotal = price * 1.14\nprint(f"{total:.2f}")\n\nprice2 = 200\ntotal2 = price2 * 1.14\nprint(f"{total2:.2f}")',
        "ask": "الكود ده شغال صح، بس فيه مشكلة في التنظيم. إيه اللي هيتعبك بعد شهر لو الضريبة بقت 15%؟",
        "why": "الحسبة مكررة في مكانين. لو الضريبة اتغيرت لازم تفتكر كل مكان كتبت فيه 1.14، ولو نسيت واحد النتائج هتبقى مختلفة من غير أي رسالة خطأ. الحل: دالة واحدة price_with_tax وتستخدمها في المكانين.",
        "fixed": 'def price_with_tax(price):\n    return price * 1.14\n\nprint(f"{price_with_tax(100):.2f}")\nprint(f"{price_with_tax(200):.2f}")',
    },
    "trace": {
        "code": "def price_with_tax(price):\n    return price * 1.14\n\nx = price_with_tax(100)\ny = price_with_tax(x)\nprint(f\"{y:.2f}\")",
        "q": "قيمة x و y كام؟ ليه الناتج مش 114؟",
        "rows": [
            ["١", "price_with_tax(100)", "114.0 ← x"],
            ["٢", "price_with_tax(x)", "114 × 1.14 = 129.96 ← y"],
            ["٣", "print", "129.96"],
        ],
        "answer": "129.96. الضريبة اتحسبت مرتين، لأن y بتحسب على الناتج اللي فيه ضريبة أصلًا.",
    },
    "hw": {
        "prompt": "اكتب دالة price_with_tax(price) بترجع السعر مع ضريبة 14%، واستخدمها في طباعة سطرين: سعر 100 وسعر 200 برقمين عشريين.",
        "starter": "def price_with_tax(price):\n    pass\n",
        "tests": [
            {"name": "سعر 100", "call": 'print(f"{price_with_tax(100):.2f}")', "expect": "114.00", "why": "100 × 1.14 = 114.00."},
            {"name": "سعر 200", "call": 'print(f"{price_with_tax(200):.2f}")', "expect": "228.00", "why": "200 × 1.14 = 228.00 — نفس الدالة بتشتغل لأي سعر."},
        ],
        "solution": "def price_with_tax(price):\n    return price * 1.14\n\nprint(f\"{price_with_tax(100):.2f}\")\nprint(f\"{price_with_tax(200):.2f}\")",
        "why": "دالة واحدة للحسبة تعني مكان واحد للتعديل. لو الضريبة اتغيرت لـ 15%، بتغيّر رقم واحد بس.",
    },
}

DATA["30"] = {
    "plan": {
        "problem": "المشروع الأخير: نظام مخزون. مخزون فيه أصناف وكميات، عملية بيع بتتحقق من الكمية، ورفض واضح لو الكمية مش كفاية.",
        "steps": [
            "١) البيانات: stock قاموس، المفتاح اسم الصنف والقيمة الكمية.",
            "٢) البيع: دالة sell(item, qty) بتتحقق الأول: الصنف موجود؟ الكمية كفاية؟",
            "٣) لو فيه مشكلة: ترجع رسالة واضحة من غير ما تغيّر المخزون.",
            "٤) لو تمام: تنقّص الكمية وترجع «تم البيع».",
            "٥) تحقق: بيع 2 قلم من 5 ← يبقى 3، وبيع ورق بكمية صفر ← «الكمية مش كفاية».",
            "٦) بعد المشروع ده، الخطوة الجاية: مشاريع بايثون صافية أكبر، وبعدها تحليل البيانات.",
        ],
        "note": "لاحظ إن المشروع ده بيجمع كل حاجة: قاموس، دالة، شرط، رسالة واضحة، وتعديل بيانات. ده المستوى اللي بيخليك جاهز لأي تخصص بعده.",
    },
    "problems": [
        {"t": "ضيف دالة restock(item, qty) تزوّد الكمية، وتضيف الصنف لو مش موجود.",
         "hint": "stock[item] = stock.get(item, 0) + qty"},
        {"t": "اطبع تقرير المخزون: كل صنف وكميته، والأصناف اللي كميتها صفر في الآخر.",
         "hint": "لف على stock.items()، وخزّن الناقص في قائمة."},
    ],
    "debug": {
        "code": 'stock = {"قلم": 5, "ورق": 0}\nitem = "ورق"\nqty = 1\nif stock[item] < qty:\n    print("الكمية مش كفاية")\nstock[item] = stock[item] - qty\nprint(stock)',
        "ask": "شغّل الكود: طبع «الكمية مش كفاية» ومع ذلك الكمية بقت -1. إيه اللي ناقص؟",
        "why": "الرسالة اتنزلت بس التنفيذ كمّل، لأن مفيش شيء بيوقف الدالة بعد الرسالة. محتاج return أو else. في دالة، return بيوقف التنفيذ فورًا — ده الفرق بين إنك تقول للمستخدم إن فيه مشكلة وإنك تمنعها فعلًا.",
        "fixed": 'stock = {"قلم": 5, "ورق": 0}\n\ndef sell(item, qty):\n    if stock.get(item, 0) < qty:\n        return "الكمية مش كفاية"\n    stock[item] = stock[item] - qty\n    return "تم البيع"\n\nprint(sell("ورق", 1))\nprint(stock)',
    },
    "trace": {
        "code": 'stock = {"قلم": 5}\n\ndef sell(item, qty):\n    if stock.get(item, 0) < qty:\n        return "الكمية مش كفاية"\n    stock[item] = stock[item] - qty\n    return "تم البيع"\n\nprint(sell("قلم", 2))\nprint(stock["قلم"])',
        "q": "الناتج إيه؟ المخزون بعد البيع كام؟",
        "rows": [
            ["١", 'sell("قلم", 2)', "5 ≥ 2 فمفيش رفض"],
            ["٢", "التنقيص", 'stock["قلم"] = 3'],
            ["٣", "الرجوع", "«تم البيع»"],
            ["٤", "print", "تم البيع ثم 3"],
        ],
        "answer": "«تم البيع» ثم 3. الدالة بترجع رسالة، والمخزون بيتعدّل قبل الرجوع.",
    },
    "hw": {
        "prompt": "stock = {\"قلم\": 5, \"ورق\": 0}. اكتب دالة sell(item, qty) ترجع «الكمية مش كفاية» لو الكمية مش موجودة، و«تم البيع» لو تمت، وتنقّص المخزون. الاختبار بيبيع 2 قلم وبيحاول يبيع 1 ورق.",
        "starter": 'stock = {"قلم": 5, "ورق": 0}\n\ndef sell(item, qty):\n    pass\n',
        "tests": [
            {"name": "بيع ناجح", "call": 'print(sell("قلم", 2))', "expect": "تم البيع", "why": "5 ≥ 2، فالبيع بيتم والمخزون بينقص."},
            {"name": "بيع مرفوض", "call": 'print(sell("ورق", 1))', "expect": "الكمية مش كفاية", "why": "كمية الورق 0، فالدالة لازم ترجع الرسالة من غير ما تنقّص."},
            {"name": "المخزون", "call": 'print(stock["قلم"])', "expect": "3", "why": "5 - 2 = 3، والبيع المرفوض ما لازمش يغيّر أي حاجة."},
        ],
        "solution": 'stock = {"قلم": 5, "ورق": 0}\n\ndef sell(item, qty):\n    if stock.get(item, 0) < qty:\n        return "الكمية مش كفاية"\n    stock[item] = stock[item] - qty\n    return "تم البيع"',
        "why": "return بيرجع فورًا لو الكمية مش كفاية، فالسطر اللي بعده مش بيتنفّذ. و stock.get(item, 0) بتحمي من صنف مش موجود أصلًا.",
    },
}
