# -*- coding: utf-8 -*-
"""Lessons 15-22 content."""

DATA = {}

DATA["15"] = {
    "plan": {
        "problem": "مطلوب كلاس Book فيه title و author و year، ودالة info() ترجع نص وصفي عن الكتاب.",
        "steps": [
            "١) الكلاس هو قالب: بيوصف شكل البيانات والدوال اللي بتشتغل عليها.",
            "٢) __init__ بتشتغل أول ما تعمل كائن جديد، وبتاخد self (الكائن نفسه) وباقي القيم.",
            "٣) كل قيمة بتتحفظ على self: self.title = title.",
            "٤) info() دالة جوه الكلاس، بتقرا من self وترجع نص.",
            "٥) تحقق: b = Book(...) ثم b.info() لازم ترجع النص الصح، و b.title لازم تكون موجودة.",
        ],
        "note": "self مش كلمة سحرية: هو الكائن اللي الدالة بتشتغل عليه. لو نسيت self.title = title، القيمة بتضيع بعد ما __init__ تخلص.",
    },
    "problems": [
        {"t": "اكتب كلاس Student فيه name وقائمة درجات، ودالة average() ترجع متوسط الدرجات (وترجع 0 لو مفيش درجات).",
         "hint": "الدرجات تتحفظ في self.grades، والمتوسط = sum(self.grades) / len(self.grades)."},
        {"t": "اكتب كلاس Counter فيه عدّاد يبدأ من 0، ودالة increment() تزوده واحد، ودالة value() ترجع القيمة الحالية.",
         "hint": "self.count = 0 في __init__، وبعدين self.count = self.count + 1."},
    ],
    "debug": {
        "code": 'class Book:\n    def __init__(self, title):\n        title = title\n\nb = Book("بايثون")\nprint(b.title)',
        "ask": "شغّل الكود: AttributeError. الكلاس أخد العنوان، فليه b.title مش موجودة؟",
        "why": "title = title بيحفظ القيمة في متغير محلي جوه الدالة، ولما الدالة تخلص المتغير ده بيتمسح. عشان القيمة تفضل مع الكائن، لازم تتخزن على self: self.title = title. الرسالة AttributeError: Book object has no attribute title معناها إن الكائن مش عنده الخاصية دي.",
        "fixed": 'class Book:\n    def __init__(self, title):\n        self.title = title\n\nb = Book("بايثون")\nprint(b.title)',
    },
    "trace": {
        "code": "class A:\n    def __init__(self, v):\n        self.v = v\n    def double(self):\n        return self.v * 2\n\na = A(4)\nprint(a.double())\na.v = 10\nprint(a.double())",
        "q": "الناتج إيه؟ إيه اللي اتغير بعد a.v = 10؟",
        "rows": [
            ["١", "a = A(4)", "كائن جديد، a.v = 4"],
            ["٢", "a.double()", "4 × 2 = 8"],
            ["٣", "a.v = 10", "قيمة الخاصية اتغيرت على الكائن"],
            ["٤", "a.double()", "10 × 2 = 20"],
        ],
        "answer": "8 ثم 20. الدالة بتقرا self.v وقت النداء، فبتشوف أحدث قيمة.",
    },
    "hw": {
        "prompt": "اكتب كلاس Book فيه __init__(self, title, author, year) ودالة info() ترجع النص: العنوان — المؤلف (السنة)",
        "starter": "class Book:\n    def __init__(self, title, author, year):\n        pass\n\n    def info(self):\n        pass\n",
        "tests": [
            {"name": "نص info", "call": 'print(Book("بايثون", "عمر", 2026).info())', "expect": "بايثون — عمر (2026)", "why": "الشكل بالظبط: العنوان، مسافة، شرطة، مسافة، المؤلف، مسافة، (السنة) بين قوسين."},
        ],
        "solution": 'class Book:\n    def __init__(self, title, author, year):\n        self.title = title\n        self.author = author\n        self.year = year\n\n    def info(self):\n        return f"{self.title} — {self.author} ({self.year})"',
        "why": "كل قيمة اتخزنت على self، و info() بترجع نص مركّب من غير طباعة. الاختبار بينادي info() على كائن جديد بأرقام مختلفة، فلازم الكلاس يشتغل مع أي بيانات.",
    },
}

DATA["16"] = {
    "plan": {
        "problem": "مطلوب Vehicle فيه سرعة، و Car بيورث منه ويزود عدد الأبواب، من غير ما يكرر كود السرعة.",
        "steps": [
            "١) الأب: class Vehicle بـ __init__(self, speed).",
            "٢) الابن: class Car(Vehicle) — الوراثة بتتكتب بين قوسين.",
            "٣) الابن عنده __init__ خاص بيه، ولازم ينادي super().__init__(speed) عشان يستخدم كود الأب.",
            "٤) بعدها يزود الحاجة الجديدة: self.doors = doors.",
            "٥) تحقق: Car(120, 4).speed لازم تكون 120، و .doors لازم تكون 4.",
        ],
        "note": "من غير super()، الابن مش هياخد أي حاجة من الأب — وهتاخد AttributeError لما تقرا speed.",
    },
    "problems": [
        {"t": "اكتب كلاس Animal فيه sound() بترجع «صوت»، وكلاس Dog و Cat بيورثوا منه ويعملوا override للدالة.",
         "hint": "override معناه تعيد تعريف نفس الدالة في الابن بنفس الاسم."},
        {"t": "اكتب كلاس Person فيه name، وكلاس Employee(Person) بيزود salary، وبينادي super().",
         "hint": "super().__init__(name) في أول سطر من __init__ بتاع الابن."},
    ],
    "debug": {
        "code": 'class Vehicle:\n    def __init__(self, speed):\n        self.speed = speed\n\nclass Car(Vehicle):\n    def __init__(self, doors):\n        self.doors = doors\n\nc = Car(4)\nprint(c.speed)',
        "ask": "شغّل الكود: AttributeError على speed. Car بيورث Vehicle، فليه السرعة مش موجودة؟",
        "why": "لأن Car عرّف __init__ خاص بيه، فـ __init__ بتاع Vehicle ما اشتغلش أبدًا. الوراثة لوحدها مش بتنفّذ كود الأب — لازم تنادي super().__init__(speed) بنفسك. الرسالة AttributeError: Car object has no attribute speed.",
        "fixed": 'class Vehicle:\n    def __init__(self, speed):\n        self.speed = speed\n\nclass Car(Vehicle):\n    def __init__(self, speed, doors):\n        super().__init__(speed)\n        self.doors = doors\n\nc = Car(120, 4)\nprint(c.speed)',
    },
    "trace": {
        "code": 'class A:\n    def hi(self):\n        return "A"\n\nclass B(A):\n    def hi(self):\n        return "B"\n\nprint(A().hi())\nprint(B().hi())',
        "q": "الناتج إيه؟ B ورث A، فليه بيرجع حاجة مختلفة؟",
        "rows": [
            ["١", "A().hi()", "بيستخدم دالة A ← A"],
            ["٢", "B().hi()", "B عنده نسخة خاصة من hi ← B"],
        ],
        "answer": "A ثم B. لما الابن يعيد تعريف نفس الدالة، نسخته هي اللي بتشتغل (ده اسمه override).",
    },
    "hw": {
        "prompt": "اعمل كلاس Vehicle فيه __init__(self, speed)، وكلاس Car(Vehicle) فيه __init__(self, speed, doors) بينادي super() ويحفظ doors.",
        "starter": "class Vehicle:\n    def __init__(self, speed):\n        self.speed = speed\n\nclass Car(Vehicle):\n    def __init__(self, speed, doors):\n        pass\n",
        "tests": [
            {"name": "السرعة", "call": "print(Car(120, 4).speed)", "expect": "120", "why": "السرعة لازم تتحفظ عن طريق super().__init__(speed)."},
            {"name": "الأبواب", "call": "print(Car(120, 4).doors)", "expect": "4", "why": "الأبواب خاصية جديدة في الابن، بتتحفظ في Car نفسه."},
        ],
        "solution": "class Vehicle:\n    def __init__(self, speed):\n        self.speed = speed\n\nclass Car(Vehicle):\n    def __init__(self, speed, doors):\n        super().__init__(speed)\n        self.doors = doors",
        "why": "super() بتنادي __init__ بتاع الأب، فبتاخد السرعة، وبعدها الابن بيضيف اللي عنده. ده يخليك تعدّل مكان واحد بس لو قواعد الأب اتغيرت.",
    },
}

DATA["17"] = {
    "plan": {
        "problem": "مطلوب: ترتيب درجات تنازلي، وأعلى وأقل درجة، والبحث عن درجة معينة.",
        "steps": [
            "١) الترتيب: sorted(scores, reverse=True) — بترجع قائمة جديدة.",
            "٢) الأعلى: max(scores) أو sorted(...)[0].",
            "٣) الأقل: min(scores).",
            "٤) البحث: درجة معينة موجودة ولا لأ — in أو حلقة.",
            "٥) تحقق: [55, 90, 70, 88] ← الترتيب التنازلي [90, 88, 70, 55]، الأعلى 90، الأقل 55.",
        ],
        "note": "خد بالك من الفرق: sorted() بترجع قائمة جديدة، و sort() بترتب القائمة نفسها وبترجع None.",
    },
    "problems": [
        {"t": "ابحث عن رقم في قائمة من غير ما تستخدم in: بحلقة، واطبع «لقيت» أو «مش موجود».",
         "hint": "for x in nums: if x == target: print(...); break"},
        {"t": "رتب قائمة أسماء حسب طول كل اسم (من الأقصر للأطول).",
         "hint": "sorted(names, key=len)"},
    ],
    "debug": {
        "code": "scores = [3, 1, 2]\nsorted_scores = scores.sort()\nprint(sorted_scores)",
        "ask": "شغّل الكود: بيطبع None. الترتيب حصل فعلًا، فليه المتغير فيه None؟",
        "why": "sort() بترتب القائمة في مكانها وبترجع None، فأنت خزّنت None في sorted_scores. لو عايز قائمة جديدة مرتّبة استخدم sorted(scores) اللي بترجع القائمة. ولو عايز ترتب في المكان، اكتب scores.sort() وبعدين اطبع scores نفسه.",
        "fixed": "scores = [3, 1, 2]\nsorted_scores = sorted(scores)\nprint(sorted_scores)",
    },
    "trace": {
        "code": "a = [3, 1, 2]\nb = sorted(a)\nprint(a)\nprint(b)",
        "q": "الناتج إيه؟ a اتغيرت ولا لأ؟",
        "rows": [
            ["١", "a = [3, 1, 2]", "القائمة الأصلية"],
            ["٢", "b = sorted(a)", "b قائمة جديدة مرتّبة، و a زي ما هي"],
            ["٣", "print(a)", "[3, 1, 2]"],
            ["٤", "print(b)", "[1, 2, 3]"],
        ],
        "answer": "[3, 1, 2] ثم [1, 2, 3]. sorted بترجع نسخة مرتّبة وبتسيب الأصل.",
    },
    "hw": {
        "prompt": "scores = [55, 90, 70, 88]. اطبع تلات سطور: أعلى درجة، أقل درجة، والقائمة مرتبة تنازليًا.",
        "starter": "scores = [55, 90, 70, 88]\n",
        "tests": [
            {"expect": "90\n55\n[90, 88, 70, 55]", "why": "الأعلى 90، الأقل 55، والترتيب التنازلي بـ sorted(scores, reverse=True). طباعة القائمة بتطلع بالأقواس المربعة."},
        ],
        "solution": "scores = [55, 90, 70, 88]\nprint(max(scores))\nprint(min(scores))\nprint(sorted(scores, reverse=True))",
        "why": "max و min بيرجعوا قيمة واحدة، و sorted بترجع قائمة جديدة. لو استخدمت scores.sort(reverse=True) وطبعتها، كانت هتطلع None.",
    },
}

DATA["18"] = {
    "plan": {
        "problem": "مطلوب التحقق من رقم موبايل مصري: 11 رقم، يبدأ بـ 01، وكله أرقام — بعد ما تنضّفه من المسافات.",
        "steps": [
            "١) نضّف الأول: phone.strip() تشيل المسافات من الأول والآخر.",
            "٢) الطول: len(phone) == 11.",
            "٣) البداية: phone.startswith(\"01\").",
            "٤) كله أرقام: phone.isdigit().",
            "٥) اجمع الشروط بـ and، واطبع النتيجة.",
        ],
        "note": "لو ما نضّفتش الأول، أي مسافة زيادة بتخلي الطول 12 أو 13 والتحقق يفشل — وانت مش شايف المسافة.",
    },
    "problems": [
        {"t": "عندك نص فيه مسافات زيادة ورموز. نظّفه وخلي أول حرف كبير والباقي صغير.",
         "hint": "strip() ثم capitalize()"},
        {"t": "قسّم إيميل لاسم المستخدم والدومين، واطبعهم في سطرين.",
         "hint": "parts = email.split(\"@\") وبعدين parts[0] و parts[1]"},
    ],
    "debug": {
        "code": 'phone = " 01012345678 "\nif len(phone) == 11:\n    print("تمام")\nelse:\n    print("مش تمام")',
        "ask": "الرقم فعلًا 11 رقم، بس البرنامج بيطبع «مش تمام». من غير ما تشغّل: الطول الحقيقي للنص كام؟",
        "why": "المسافتين في الأول والآخر محسوبين في الطول، فـ len بترجع 13 مش 11. الحل: phone = phone.strip() قبل أي قياس. ده مثال كلاسيكي على إن البيانات الوسخة بتكسر الكود الصح.",
        "fixed": 'phone = " 01012345678 "\nphone = phone.strip()\nif len(phone) == 11:\n    print("تمام")\nelse:\n    print("مش تمام")',
    },
    "trace": {
        "code": 's = "  a-b  "\nprint(len(s))\nprint(len(s.strip()))\nprint(s.strip().upper())',
        "q": "التلات سطور هيطبعوا إيه؟",
        "rows": [
            ["١", 's = "  a-b  "', "نص فيه مسافات في الطرفين"],
            ["٢", "len(s)", "7 (المسافات محسوبة)"],
            ["٣", "len(s.strip())", "3 (a-b)"],
            ["٤", "s.strip().upper()", "A-B"],
        ],
        "answer": "7 ثم 3 ثم A-B. strip بتشيل المسافات، و upper بتحوّل لحروف كبيرة.",
    },
    "hw": {
        "prompt": "phone = \" 01012345678 \". اطبع سطرين: طول الرقم بعد التنظيف، وهل هو أرقام كلها (True أو False).",
        "starter": 'phone = " 01012345678 "\n',
        "tests": [
            {"expect": "11\nTrue", "why": "strip() بتشيل المسافات فالطول 11، و isdigit() بترجع True لأن كل الحروف أرقام."},
        ],
        "solution": 'phone = " 01012345678 "\nphone = phone.strip()\nprint(len(phone))\nprint(phone.isdigit())',
        "why": "التنظيف الأول، وبعدين القياس. لو قست قبل strip، الطول هيكون 13 والنتيجة هتبقى غلط.",
    },
}

DATA["19"] = {
    "plan": {
        "problem": "مطلوب جدول ضرب من 1 لـ 3 في 1 لـ 3، كل صف في سطر.",
        "steps": [
            "١) حلقة خارجية للصفوف: for i in range(1, 4).",
            "٢) حلقة داخلية للأعمدة: for j in range(1, 4).",
            "٣) اطبع i * j في نفس السطر: print(i * j, end=\" \").",
            "٤) بعد الحلقة الداخلية، اطبع سطر جديد: print() — من غير ما تنساه، وإلا كل حاجة هتطلع في سطر واحد.",
            "٥) تحقق: 3 صفوف، كل صف فيه 3 أرقام.",
        ],
    },
    "problems": [
        {"t": "اطبع مثلث نجوم: 5 صفوف، الصف الأول نجمة واحدة، والتاني نجمتين، لحد 5.",
         "hint": "for i in range(1, 6): print(\"*\" * i)"},
        {"t": "عندك قائمتين (ألوان ومقاسات). اطبع كل التوليفات: أحمر - S، أحمر - M، ...",
         "hint": "حلقتين متداخلتين، واحدة على الألوان وواحدة على المقاسات."},
    ],
    "debug": {
        "code": 'for i in range(1, 4):\n    for j in range(1, 4):\n        print(i * j, end=" ")\nprint("خلص")',
        "ask": "الكود شغال من غير خطأ، بس الجدول كله طلع في سطر واحد ورا بعضه. إيه الناقص؟",
        "why": "end=\" \" بيمنع بايثون من إنه ينزل سطر جديد بعد كل طباعة، وده مطلوب جوه الصف. الناقص إنك تنزل سطر بعد ما تخلص كل صف: print() بعد الحلقة الداخلية. الطباعة بسطر جديد هي اللي بتفصل الصفوف.",
        "fixed": 'for i in range(1, 4):\n    for j in range(1, 4):\n        print(i * j, end=" ")\n    print()',
    },
    "trace": {
        "code": "total = 0\nfor i in range(2):\n    for j in range(3):\n        total = total + 1\nprint(total)",
        "q": "الحلقة الداخلية هتلف كام مرة في المجموع كله؟",
        "rows": [
            ["١", "الحلقة الخارجية", "بتلف مرتين (0 و1)"],
            ["٢", "الحلقة الداخلية", "بتلف 3 مرات في كل لفة خارجية"],
            ["٣", "total", "2 × 3 = 6 زيادات"],
            ["٤", "print(total)", "بيطبع 6"],
        ],
        "answer": "6. عدد لفات الحلقة الداخلية = لفات الخارجية × لفات الداخلية.",
    },
    "hw": {
        "prompt": "اطبع جدول ضرب من 1 لـ 3 في 1 لـ 3، كل صف في سطر، والأرقام بينهم مسافة.",
        "starter": "",
        "tests": [
            {"expect": "1 2 3\n2 4 6\n3 6 9", "why": "كل صف = رقم الصف مضروب في 1 و2 و3، وبعد كل صف لازم print() تنزل سطر جديد."},
        ],
        "solution": 'for i in range(1, 4):\n    for j in range(1, 4):\n        print(i * j, end=" ")\n    print()',
        "why": "الحلقة الداخلية بتبني الصف، و print() الفاضية بتقفل الصف. لو شيلتها، الجدول كله بيبقى سطر واحد.",
    },
}

DATA["20"] = {
    "plan": {
        "problem": "محطة مشروع: فاتورة. عندك قائمة أصناف، كل صنف فيه الاسم والسعر والكمية. المطلوب: الإجمالي قبل الضريبة، الضريبة 14%، والإجمالي النهائي — منسّقين برقمين عشريين.",
        "steps": [
            "١) البيانات: items قائمة قواميس، كل قاموس فيه name و price و qty.",
            "٢) لف على الأصناف واجمع price * qty في subtotal — الضرب في الكمية هو أهم خطوة.",
            "٣) الضريبة: subtotal * 0.14.",
            "٤) الإجمالي: subtotal + الضريبة.",
            "٥) اطبع بـ f\"{value:.2f}\" عشان الكسور تطلع برقمين عشريين.",
            "٦) اختبر بأرقام صغيرة تقدر تحسبها في دماغك: صنف بـ 5 وكمية 3 = 15.",
        ],
        "note": "ده أول مشروع متوسط: بيجمع قوائم + قواميس + حلقات + حساب + تنسيق. لو قدرت تعمله لوحدك، يبقى عدّيت مرحلة مهمة.",
    },
    "problems": [
        {"t": "ضيف خصم 10% على الإجمالي النهائي لو الإجمالي قبل الضريبة أكبر من 500، واطبع الخصم.",
         "hint": "if subtotal > 500: discount = subtotal * 0.1"},
        {"t": "اطبع اسم أغلى صنف في الفاتورة (السعر × الكمية).",
         "hint": "احسب لكل صنف total، وقارن بأكبر قيمة شفتها."},
    ],
    "debug": {
        "code": 'items = [{"name": "قلم", "price": 5, "qty": 3}]\nsubtotal = 0\nfor it in items:\n    subtotal = subtotal + it["price"]\nprint(subtotal)',
        "ask": "الفاتورة فيها 3 أقلام بسعر 5، يعني المفروض 15. الكود طبع 5. فين الغلط؟",
        "why": "جمعت السعر بس ونسيت الكمية. الصح: subtotal = subtotal + it[\"price\"] * it[\"qty\"]. النوع ده من الغلط مش بيطلع رسالة خطأ — بيطلع رقم غلط، وده اللي لازم تكتشفه بنفسك بالتجربة بأرقام تعرف ناتجها.",
        "fixed": 'items = [{"name": "قلم", "price": 5, "qty": 3}]\nsubtotal = 0\nfor it in items:\n    subtotal = subtotal + it["price"] * it["qty"]\nprint(subtotal)',
    },
    "trace": {
        "code": 'items = [\n  {"price": 5, "qty": 3},\n  {"price": 15, "qty": 1}\n]\nsubtotal = 0\nfor it in items:\n    subtotal = subtotal + it["price"] * it["qty"]\nprint(subtotal)',
        "q": "قيمة subtotal بعد كل لفة؟ والإجمالي النهائي؟",
        "rows": [
            ["١", "الصنف الأول", "5 × 3 = 15 ← subtotal = 15"],
            ["٢", "الصنف التاني", "15 × 1 = 15 ← subtotal = 30"],
            ["٣", "print(subtotal)", "بيطبع 30"],
        ],
        "answer": "30. كل لفة بتزوّد على اللي قبله، والمجموع النهائي 30.",
    },
    "hw": {
        "prompt": "عندك items فيها صنفين: قلم (5 × 3) وكراسة (15 × 1). اطبع تلات سطور: الإجمالي قبل الضريبة، الضريبة 14%، والإجمالي النهائي — كلهم برقمين عشريين.",
        "starter": 'items = [\n    {"name": "قلم", "price": 5, "qty": 3},\n    {"name": "كراسة", "price": 15, "qty": 1}\n]\n',
        "tests": [
            {"expect": "30.00\n4.20\n34.20", "why": "الإجمالي 30، الضريبة 30 × 0.14 = 4.20، والناتج 34.20. التنسيق :.2f هو اللي بيطلع رقمين عشريين بالظبط."},
        ],
        "solution": 'items = [\n    {"name": "قلم", "price": 5, "qty": 3},\n    {"name": "كراسة", "price": 15, "qty": 1}\n]\nsubtotal = 0\nfor it in items:\n    subtotal = subtotal + it["price"] * it["qty"]\ntax = subtotal * 0.14\ntotal = subtotal + tax\nprint(f"{subtotal:.2f}")\nprint(f"{tax:.2f}")\nprint(f"{total:.2f}")',
        "why": "الحلقة بتجمع price × qty لكل صنف. والضريبة بتتحسب على المجموع كله مرة واحدة بعد الحلقة، مش جوّاها.",
    },
}

DATA["21"] = {
    "plan": {
        "problem": "محطة مشروع: لعبة تخمين الرقم. عندك رقم سري وقائمة تخمينات. لكل تخمين: صغير، كبير، أو صح — وفي الآخر عدد المحاولات.",
        "steps": [
            "١) البيانات: secret = 75، guesses = [50, 25, 75].",
            "٢) عداد محاولات يبدأ من 0.",
            "٣) لف على التخمينات: زوّد العداد، وبعدين if/elif/else للمقارنة.",
            "٤) لو صح: اطبع رسالة و break عشان توقف اللعبة.",
            "٥) بعد الحلقة اطبع عدد المحاولات.",
            "٦) تحقق: 50 أصغر، 25 أصغر، 75 صح ← 3 محاولات.",
        ],
    },
    "problems": [
        {"t": "خلي اللعبة تختار رقم سري عشوائي من 1 لـ 20 بـ random، وخلي التخمينات ثابتة في قائمة.",
         "hint": "import random ثم secret = random.randint(1, 20)"},
        {"t": "خلي اللعبة تقول كمان الفرق: «قربت» لو الفرق 10 أو أقل، و«بعيد» غير كده.",
         "hint": "diff = abs(guess - secret) وبعدين قارن diff."},
    ],
    "debug": {
        "code": 'secret = 75\nguesses = [50, 25, 75]\ntries = 0\nfor g in guesses:\n    tries = tries + 1\n    if g == secret:\n        print("صح")\n    elif g < secret:\n        print("صغير")\n    else:\n        print("كبير")\nprint(tries)',
        "ask": "الكود ده شغال صح فعلًا. جرّبه، وبعدين فكّر: لو الرقم صح في أول تخمين، إيه اللي المفروض يحصل؟ الكود بيكمّل ليه؟",
        "why": "مفيش break. بعد ما يطلع «صح»، اللعبة المفروض تخلص، لكن الحلقة بتكمل على التخمينات الباقية وبتزوّد العداد. ضيف break بعد الطباعة عشان توقف فورًا. ده مثال على إن الكود الصح منطقيًا ممكن يكون ناقص خطوة.",
        "fixed": 'secret = 75\nguesses = [50, 25, 75]\ntries = 0\nfor g in guesses:\n    tries = tries + 1\n    if g == secret:\n        print("صح")\n        break\n    elif g < secret:\n        print("صغير")\n    else:\n        print("كبير")\nprint(tries)',
    },
    "trace": {
        "code": "secret = 75\nguesses = [50, 25, 75]\ntries = 0\nfor g in guesses:\n    tries = tries + 1\nprint(tries)",
        "q": "قيمة tries بعد الحلقة كام؟ وليه؟",
        "rows": [
            ["١", "الحلقة على 50", "tries = 1"],
            ["٢", "الحلقة على 25", "tries = 2"],
            ["٣", "الحلقة على 75", "tries = 3"],
            ["٤", "print(tries)", "بيطبع 3"],
        ],
        "answer": "3. العداد بيزيد مرة لكل تخمين، بغض النظر عن نتيجة المقارنة.",
    },
    "hw": {
        "prompt": "secret = 75 و guesses = [50, 25, 75]. اطبع لكل تخمين: «صغير» لو أصغر، «كبير» لو أكبر، «صح» لو يساوي — وبعدين عدد المحاولات في سطر لوحده.",
        "starter": "secret = 75\nguesses = [50, 25, 75]\n",
        "tests": [
            {"expect": "صغير\nصغير\nصح\n3", "why": "50 أصغر من 75، و25 أصغر، و75 صح. عدد المحاولات 3 لأن فيه 3 تخمينات."},
        ],
        "solution": 'secret = 75\nguesses = [50, 25, 75]\ntries = 0\nfor g in guesses:\n    tries = tries + 1\n    if g == secret:\n        print("صح")\n    elif g < secret:\n        print("صغير")\n    else:\n        print("كبير")\nprint(tries)',
        "why": "الترتيب مهم: ابدأ بالحالة اللي بتساوي، وبعدين الأصغر، وبعدين else. لو بدأت بالأصغر، الرقم الصح هيتحسب «صغير» أو «كبير» ومش هيتقال عليه صح.",
    },
}

DATA["22"] = {
    "plan": {
        "problem": "مطلوب دالة تحسب أجرة تاكسي: 10 جنيه ثابت + 6 جنيه لكل كيلومتر، وبحد أدنى 25 جنيه.",
        "steps": [
            "١) اقرا المسألة وحوّلها لقاعدة رياضية: price = 10 + km * 6.",
            "٢) لاحظ الشرط الإضافي: الحد الأدنى 25 — يعني لو الناتج أقل من 25، خليه 25.",
            "٣) اكتب الدالة: fare(km) ترجع القيمة النهائية.",
            "٤) اختبر بأرقام على الحدود: fare(0)، fare(2) (10+12=22 ← أقل من 25)، fare(5) (40)، fare(12) (82).",
            "٥) الحالات على الحدود هي اللي بتكشف الأخطاء، مش الأرقام الكبيرة.",
        ],
        "note": "طريقة حل أي مسألة: اكتب القاعدة، بعدين الحالات الخاصة، بعدين اختبر على الحدود. مش تبدأ بالكود.",
    },
    "problems": [
        {"t": "أضف للدالة: لو الرحلة أكتر من 20 كم، فيه خصم 10% على الأجرة النهائية.",
         "hint": "احسب الأجرة، وبعدين if km > 20: price = price * 0.9"},
        {"t": "اكتب دالة بتاخد درجات وتطلع التقدير (A/B/C/راسب) — بالقواعد من درس الشروط، بس في دالة واحدة.",
         "hint": "if / elif / else جوه الدالة، و return في كل فرع."},
    ],
    "debug": {
        "code": "def fare(km):\n    price = 10 + km * 6\n    return price\n\nprint(fare(2))",
        "ask": "الأجرة على 2 كم طلعت 22، بس القاعدة بتقول الحد الأدنى 25. الكود شغال من غير خطأ — فين الغلط؟",
        "why": "الشرط بتاع الحد الأدنى مش مكتوب أصلًا. الكود بيحسب بس ومش بيتحقق من الحد الأدنى. الحل: بعد الحسبة، if price < 25: price = 25. ده الفرق بين «الكود بيشتغل» و«الكود بيحل المسألة».",
        "fixed": "def fare(km):\n    price = 10 + km * 6\n    if price < 25:\n        price = 25\n    return price\n\nprint(fare(2))",
    },
    "trace": {
        "code": "def fare(km):\n    price = 10 + km * 6\n    if price < 25:\n        price = 25\n    return price\n\nprint(fare(2))\nprint(fare(5))",
        "q": "الناتج إيه؟ ليه fare(2) مش 22؟",
        "rows": [
            ["١", "fare(2)", "10 + 12 = 22 ← أقل من 25 ← price = 25"],
            ["٢", "print(fare(2))", "25"],
            ["٣", "fare(5)", "10 + 30 = 40 ← أكبر من 25، فمفيش تغيير"],
            ["٤", "print(fare(5))", "40"],
        ],
        "answer": "25 ثم 40. الحد الأدنى بيشتغل بس لما الحسبة تطلع أقل منه.",
    },
    "hw": {
        "prompt": "اكتب دالة fare(km): 10 جنيه ثابت + 6 لكل كيلومتر، وبحد أدنى 25 جنيه. الاختبار بيناديها بأرقام مختلفة.",
        "starter": "def fare(km):\n    # اكتب هنا\n    pass\n",
        "tests": [
            {"name": "2 كم", "call": "print(fare(2))", "expect": "25", "why": "10 + 12 = 22، والحد الأدنى 25، فالناتج 25."},
            {"name": "5 كم", "call": "print(fare(5))", "expect": "40", "why": "10 + 30 = 40، وهو أكبر من الحد الأدنى فبيفضل زي ما هو."},
            {"name": "12 كم", "call": "print(fare(12))", "expect": "82", "why": "10 + 72 = 82."},
        ],
        "solution": "def fare(km):\n    price = 10 + km * 6\n    if price < 25:\n        price = 25\n    return price",
        "why": "الحسبة الأول، والشرط بعدها، و return في الآخر مرة واحدة. كده أي قيمة بتمر على نفس القواعد.",
    },
}
