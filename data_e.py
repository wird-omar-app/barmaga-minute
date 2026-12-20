# -*- coding: utf-8 -*-
"""Levels 31-34 content: files, CSV/JSON, project organization, capstone.
Exercises here stay runnable in the browser (no real file I/O in the in-page runner),
so the file lessons practise the same logic on lines held in a list."""

DATA = {}

DATA["31"] = {
    "plan": {
        "problem": "مطلوب برنامج بيتعامل مع محتوى ملف: عندك سطور مقروءة من ملف في قائمة، نضّفها من \\n والمسافات، اطبعها، وعدّ السطور والكلمات.",
        "steps": [
            "١) كل سطر جاي من الملف وفي آخره \\n — لازم strip قبل أي استخدام.",
            "٢) اطبع السطر النظيف، مش الخام.",
            "٣) عدد السطور: len(lines).",
            "٤) عدد الكلمات: اجمع len(line.split()) لكل سطر.",
            "٥) تحقق: سطرين فيهم 4 كلمات ← يطلع 2 و4.",
        ],
        "note": "نفس المنطق بالظبط في الملف الحقيقي: with open(...) as f: for line in f. الفرق إنك بتاخد السطور من f بدل القائمة، وباقي الكود ما بيتغيرش.",
    },
    "problems": [
        {"t": "اكتب برنامج بيضيف سطر جديد على ملف موجود بـ \"a\" من غير ما يمسح القديم، وبعدين اقرا الملف كله واطبعه.",
         "hint": "open(..., \"a\") بيضيف في الآخر، و open(..., \"w\") بيمسح — خد بالك من الفرق."},
        {"t": "من قائمة سطور، اطبع أطول سطر بعد التنظيف، وعدد حروفه.",
         "hint": "نضّف السطور في قائمة جديدة، وبعدين max(clean, key=len)."},
    ],
    "debug": {
        "code": 'lines = ["سطر أول\\n", "سطر تاني\\n"]\nfor line in lines:\n    print(line)\nprint("عدد السطور:", len(lines))',
        "ask": "شغّل الكود: بين كل سطر وسطر مسافة فاضية زيادة. إيه اللي بيعملها؟",
        "why": "كل سطر جاي ومعاه \\n في الآخر، و print بتحط سطر جديد كمان، فبيطلع سطر فاضي بينهم. الحل: print(line.strip()) — تشيل \\n من الآخر الأول. نفس المشكلة بتحصل بالظبط لما تقرا من ملف حقيقي.",
        "fixed": 'lines = ["سطر أول\\n", "سطر تاني\\n"]\nfor line in lines:\n    print(line.strip())\nprint("عدد السطور:", len(lines))',
    },
    "trace": {
        "code": 'lines = ["  عمر , 15  \\n"]\nclean = lines[0].strip()\nprint(len(lines[0]))\nprint(len(clean))\nprint(clean.split(","))',
        "q": "الناتج إيه؟ الفرق بين الطولين جاي منين؟",
        "rows": [
            ["١", "lines[0]", "نص فيه مسافات و \\n في الآخر"],
            ["٢", "len(lines[0])", "14 (المسافات محسوبة)"],
            ["٣", "len(clean)", "10"],
            ["٤", "clean.split(\",\")", "['عمر ', ' 15']"],
        ],
        "answer": "14 ثم 10 ثم القائمة. strip شالت المسافات و \\n، لكن المسافات اللي جوه السطر لسه موجودة — عشان كده بنضّف كل جزء لوحده.",
    },
    "hw": {
        "prompt": "lines فيها سطرين مقروءين من ملف. اطبع كل سطر بعد strip، وبعدهم سطر فيه عدد السطور.",
        "starter": 'lines = ["سطر أول\\n", "  سطر تاني  \\n"]\n',
        "tests": [
            {"expect": "سطر أول\nسطر تاني\n2", "why": "strip بتشيل \\n والمسافات، والعدّ len(lines) = 2. من غير strip كان هيطلع سطر فاضي بينهم."},
        ],
        "solution": 'lines = ["سطر أول\\n", "  سطر تاني  \\n"]\nfor line in lines:\n    print(line.strip())\nprint(len(lines))',
        "why": "التنظيف قبل الطباعة، والعدّ على القائمة نفسها. نفس الكود بيشتغل مع الملف لو بدلت القائمة بحلقة على f.",
    },
}

DATA["32"] = {
    "plan": {
        "problem": "مطلوب تجهيز صفوف بيانات للتحليل: عندك صفوف جاية من CSV كقواميس، والقيم كلها نص وفيها مسافات. المطلوب تنظيفها، تحويل الأرقام، وتخطي الصفوف الناقصة.",
        "steps": [
            "١) نضّف كل قيمة: row[\"price\"].strip().",
            "٢) حوّل الرقم بـ int، ولف التحويل في try/except لو القيمة مش رقم.",
            "٣) تخطى الصف اللي اسمه فاضي، وزوّد عدّاد skipped.",
            "٤) اجمع الإجمالي: price * qty.",
            "٥) تحقق: صفين صالحين + صف ناقص ← المجموع من الصفين، وskipped = 1.",
        ],
        "note": "نفس الخطوات بالظبط في الملف الحقيقي: csv.DictReader بيرجع قواميس بنفس الشكل، فالكود اللي بتكتبه هنا هو نفسه اللي هيشتغل على الملف.",
    },
    "problems": [
        {"t": "عندك صفوف فيها سعر مكتوب \"5.0\". جرّب int(\"5.0\") وشوف الخطأ، وبعدين حوّلها بـ float.",
         "hint": "float(\"5.0\") بتشتغل، و int(\"5.0\") بترمي ValueError — لأن int مش بيقبل النقطة."},
        {"t": "من قائمة قواميس، اطبع الأصناف اللي إجماليها أكبر من 20.",
         "hint": "احسب إجمالي كل صف، وقارن قبل الطباعة."},
    ],
    "debug": {
        "code": 'row = {"item": "قلم", "price": "5.0", "qty": "3"}\ntotal = int(row["price"]) * int(row["qty"])\nprint(total)',
        "ask": "شغّل الكود: ValueError. السعر 5.0 مقروء كنص، فليه int مش قادر يحوّله؟",
        "why": "int() بتقبل نص فيه رقم صحيح بس. \"5.0\" فيها نقطة، فبتطلع ValueError: invalid literal for int() with base 10. في البيانات الحقيقية الأسعار بتيجي بكسور، فاستخدم float(row[\"price\"]) — أو نظّف وحوّل بـ int لو انت متأكد إنها أعداد صحيحة.",
        "fixed": 'row = {"item": "قلم", "price": "5.0", "qty": "3"}\ntotal = float(row["price"]) * int(row["qty"])\nprint(total)',
    },
    "trace": {
        "code": 'rows = [{"item": "قلم", "price": "5", "qty": "3"}, {"item": "", "price": "9", "qty": "2"}]\ntotal = 0\nskipped = 0\nfor r in rows:\n    if not r["item"].strip():\n        skipped = skipped + 1\n        continue\n    total = total + int(r["price"]) * int(r["qty"])\nprint(total, skipped)',
        "q": "الناتج إيه؟ الصف التاني اتخطى ولا اتحسب؟",
        "rows": [
            ["١", "الصف الأول", "item موجود ← total = 15"],
            ["٢", "الصف التاني", "item فاضي ← skipped = 1 و continue"],
            ["٣", "print(total, skipped)", "15 1"],
        ],
        "answer": "15 1. continue بتقفز لباقي الصفوف فورًا، فالصف الناقص ما دخلش الحسبة.",
    },
    "hw": {
        "prompt": "rows فيها تلات صفوف، واحد منهم اسمه فاضي. اطبع الإجمالي (price × qty) للصفوف الصالحة، وبعده عدد الصفوف اللي اتخطت.",
        "starter": 'rows = [\n    {"item": "قلم", "price": "5", "qty": "3"},\n    {"item": "كراسة", "price": "10", "qty": "2"},\n    {"item": "  ", "price": "9", "qty": "1"}\n]\n',
        "tests": [
            {"expect": "35\n1", "why": "15 + 20 = 35، والصف اللي اسمه فاضي اتخطى (1). لو طلع 44 يبقى حسبت الصف الناقص كمان."},
        ],
        "solution": 'rows = [\n    {"item": "قلم", "price": "5", "qty": "3"},\n    {"item": "كراسة", "price": "10", "qty": "2"},\n    {"item": "  ", "price": "9", "qty": "1"}\n]\ntotal = 0\nskipped = 0\nfor r in rows:\n    if not r["item"].strip():\n        skipped = skipped + 1\n        continue\n    total = total + int(r["price"]) * int(r["qty"])\nprint(total)\nprint(skipped)',
        "why": "التحقق من الاسم الأول، والتخطي بـ continue، وبعدين الحسبة. الترتيب ده هو اللي بيمنع بيانات ناقصة تدخل التقرير.",
    },
}

DATA["33"] = {
    "plan": {
        "problem": "مطلوب تقسيم الكود على دوال بمسؤولية واحدة: دالة للحساب، دالة للتقرير، ودالة رئيسية بتربطهم.",
        "steps": [
            "١) حدد المسؤوليات: حساب، تنسيق، وتشغيل.",
            "٢) total(prices) بترجع رقم.",
            "٣) report(name, prices) بتنادي total جواها وترجع نص.",
            "٤) main() بتنادي report وتطبع — نقطة تشغيل واحدة.",
            "٥) تحقق: report لازم تطلع نفس الناتج لو نادتها أي حاجة تانية، من غير طباعة جواها.",
        ],
        "note": "في المشروع الحقيقي كل دالة دي بتسكن في ملف: calc.py و report.py و main.py، والاستيراد بـ from calc import total. نفس الفكرة، بس على ملفات.",
    },
    "problems": [
        {"t": "قسّم برنامج الفاتورة اللي كتبته قبل كده لثلاث دوال: حساب، تنسيق، وتشغيل.",
         "hint": "لو الدالة بتطبع، خليها ترجع نص، والطباعة تبقى في main بس."},
        {"t": "اكتب requirements.txt وهمي فيه مكتبتين، واشرح في تعليق الأمر اللي بيثبتهم.",
         "hint": "# pip install -r requirements.txt في أول سطر، وبعدين اسم مكتبة في كل سطر."},
    ],
    "debug": {
        "code": 'def total(prices):\n    return sum(prices)\n\nprint(total(10, 20, 30))',
        "ask": "شغّل الكود: TypeError. الدالة بتاخد قائمة واحدة، وانت باعتلها تلات أرقام. إزاي تصلّحها؟",
        "why": "الدالة معرّفة بوسيط واحد اسمه prices، فبايثون بياخد وسيط واحد بس. لما تبعت تلاتة بيرمي TypeError: total() takes 1 positional argument but 3 were given. الحل: ابعت قائمة total([10, 20, 30]) — أو غيّر التعريف لـ *prices لو انت عايز تقبل أي عدد. اختار واحد وثبّت عليه.",
        "fixed": 'def total(prices):\n    return sum(prices)\n\nprint(total([10, 20, 30]))',
    },
    "trace": {
        "code": 'def total(prices):\n    return sum(prices)\n\ndef report(name, prices):\n    return f"{name}: {total(prices)}"\n\nprint(report("عمر", [10, 20]))\nprint(report("سارة", []))',
        "q": "الناتج إيه؟ report بتنادي مين جواها؟",
        "rows": [
            ["١", 'report("عمر", [10, 20])', "total بترجع 30 ← «عمر: 30»"],
            ["٢", 'report("سارة", [])', "sum([]) = 0 ← «سارة: 0»"],
        ],
        "answer": "عمر: 30 ثم سارة: 0. report بتعتمد على total، فأي تعديل في الحساب بيتطبق على كل التقارير.",
    },
    "hw": {
        "prompt": "اكتب دالتين: total(prices) ترجع المجموع، و report(name, prices) ترجع نص «الاسم: المجموع» باستخدام total. الاختبار بينادي report بأرقام مختلفة.",
        "starter": "def total(prices):\n    pass\n\ndef report(name, prices):\n    pass\n",
        "tests": [
            {"name": "تقرير عمر", "call": 'print(report("عمر", [10, 20]))', "expect": "عمر: 30", "why": "total([10, 20]) = 30، والتقرير بيستخدمها."},
            {"name": "تقرير سارة", "call": 'print(report("سارة", [5]))', "expect": "سارة: 5", "why": "نفس الدالة لازم تشتغل مع أي قائمة، من غير ما تكرر الحساب."},
        ],
        "solution": 'def total(prices):\n    return sum(prices)\n\ndef report(name, prices):\n    return f"{name}: {total(prices)}"',
        "why": "كل دالة بمسؤولية واحدة: total بتحسب، و report بتنسّق. لو الحساب اتغير، بتعدّل مكان واحد.",
    },
}

DATA["34"] = {
    "plan": {
        "problem": "المشروع المتوسط: خط معالجة بيانات. صفوف فيها مشاكل ← تنضيف ← إجمالي لكل صنف ← ترتيب ← تقرير + عدد المتخطى.",
        "steps": [
            "١) نضّف وتخطى: اسم فاضي أو كمية مش رقم ← skipped.",
            "٢) اجمع لكل صنف: totals[item] = totals.get(item, 0) + price * qty.",
            "٣) رتّب: sorted(totals.items(), key=lambda kv: -kv[1]).",
            "٤) اطبع التقرير سطر لكل صنف، وبعده عدد المتخطى.",
            "٥) تحقق بأرقام صغيرة تحسبها في دماغك قبل ما تشغّل.",
        ],
        "note": "ده المشروع اللي بيجمع الكورس كله. لو قدرت تعمله لوحدك من غير ما تبص على الحل، يبقى انت جاهز للمرحلة اللي بعده.",
    },
    "problems": [
        {"t": "أضف للتقرير نسبة كل صنف من الإجمالي الكلي (مقرّبة لرقم عشري واحد).",
         "hint": "share = total / grand_total * 100 وبعدين round(share, 1)."},
        {"t": "اكتب نفس الخط لكن بدالة process(rows) ترجع قاموس النتائج، والطباعة تبقى بره.",
         "hint": "الدالة تجهّز وتنضّف وترجع dict، و main هي اللي بتطبع."},
    ],
    "debug": {
        "code": 'rows = [{"item": "قلم", "price": 5, "qty": 3}, {"item": "قلم", "price": 2, "qty": 1}]\ntotals = {}\nfor r in rows:\n    totals[r["item"]] = r["price"] * r["qty"]\nprint(totals)',
        "ask": "شغّل الكود: الصنف «قلم» اتكرر مرتين بس الإجمالي طلع 2 مش 17. إيه اللي ناقص؟",
        "why": "السطر بيعيّن القيمة الجديدة بدل ما يزوّد عليها، فآخر صف بيمسح اللي قبله. الصح: totals[r[\"item\"]] = totals.get(r[\"item\"], 0) + r[\"price\"] * r[\"qty\"]. من غير get(item, 0) هتاخد KeyError في أول مرة.",
        "fixed": 'rows = [{"item": "قلم", "price": 5, "qty": 3}, {"item": "قلم", "price": 2, "qty": 1}]\ntotals = {}\nfor r in rows:\n    totals[r["item"]] = totals.get(r["item"], 0) + r["price"] * r["qty"]\nprint(totals)',
    },
    "trace": {
        "code": 'totals = {}\nrows = [{"item": "قلم", "price": 5, "qty": 2}, {"item": "ورق", "price": 3, "qty": 1}, {"item": "قلم", "price": 1, "qty": 1}]\nfor r in rows:\n    totals[r["item"]] = totals.get(r["item"], 0) + r["price"] * r["qty"]\nprint(totals)\nprint(sorted(totals.items(), key=lambda kv: -kv[1]))',
        "q": "إجمالي قلم كام؟ وليه الترتيب طلع كده؟",
        "rows": [
            ["١", "الصف الأول", "قلم = 10"],
            ["٢", "الصف التاني", "ورق = 3"],
            ["٣", "الصف التالت", "قلم = 10 + 1 = 11"],
            ["٤", "sorted بـ -kv[1]", "قلم 11 الأول، وبعده ورق 3"],
        ],
        "answer": "قلم = 11، والترتيب تنازلي بالإجمالي. السالب في key بيخلي sorted يرتب من الأكبر للأصغر.",
    },
    "hw": {
        "prompt": "rows فيها صفوف مبيعات، واحد منهم اسمه فاضي. اطبع تقرير: إجمالي كل صنف من الأعلى للأقل (سطر لكل صنف)، وبعده عدد الصفوف اللي اتخطت.",
        "starter": 'rows = [\n    {"item": "قلم", "price": 5, "qty": 3},\n    {"item": "كراسة", "price": 15, "qty": 1},\n    {"item": "", "price": 9, "qty": 2},\n    {"item": "قلم", "price": 2, "qty": 1}\n]\n',
        "tests": [
            {"expect": "قلم 17\nكراسة 15\n1", "why": "قلم: 15 + 2 = 17، كراسة: 15، والصف الفاضي اتخطى (1). الترتيب تنازلي، وعدد المتخطى في سطر لوحده."},
        ],
        "solution": 'rows = [\n    {"item": "قلم", "price": 5, "qty": 3},\n    {"item": "كراسة", "price": 15, "qty": 1},\n    {"item": "", "price": 9, "qty": 2},\n    {"item": "قلم", "price": 2, "qty": 1}\n]\ntotals = {}\nskipped = 0\nfor r in rows:\n    if not r["item"].strip():\n        skipped = skipped + 1\n        continue\n    totals[r["item"]] = totals.get(r["item"], 0) + r["price"] * r["qty"]\nfor item, total in sorted(totals.items(), key=lambda kv: -kv[1]):\n    print(item, total)\nprint(skipped)',
        "why": "نفس خط المعالجة اللي في الشرح: تحقق، تجميع بـ get، ترتيب بـ lambda، وتقرير بيقول الحقيقة كاملة بما فيها الصفوف المتخطاة.",
    },
}

DATA['35'] = {'plan': {'problem': 'الأنواع الأربعة وlist comprehension: النوع الصح بيمنع الغلط من الأصل. list للترتيب والتعديل، tuple للسجل الثابت، set لشيل التكرار وسؤال الوجود، dict للتجميع بالمفتاح، وcomprehension لتحويل قائمة في سطر.', 'steps': ['١) اسأل نفسك: محتاج ترتيب؟ محتاج تعديل؟ محتاج أسماء وقيم؟ محتاج أعرف «موجود ولا لأ» بسرعة؟', '٢) شيل التكرار بـ set، ولو محتاج ترتيب حط sorted حواليه.', '٣) جمّع حسب مفتاح بـ totals[k] = totals.get(k, 0) + v.', '٤) حوّل الحلقات البسيطة لcomprehension: [f(x) for x in xs if شرط].', '٥) اتأكد من الناتج على مثال صغير تحسبه في دماغك قبل ما تشغّل.'], 'note': 'لو لقيت نفسك بتكتب حلقة عشان تشيل تكرار أو تسأل «موجود ولا لأ»، يبقى النوع غلط من الأول.'}, 'problems': [{'t': 'عندك قائمة أسماء فيها تكرار. اطبع الأسماء المختلفة مرتّبة، وعدد كل اسم من غير Counter.', 'hint': 'uniq = sorted(set(names))، والعدّاد بـ count[n] = count.get(n, 0) + 1.'}, {'t': 'اكتب نفس الناتج مرة بـ comprehension ومرة بـ set، وقارن الطول والترتيب.', 'hint': '[n for n in xs if شرط] مقابل set(n for n in xs if شرط) — التاني بيشيل التكرار بس بلا ترتيب.'}], 'debug': {'code': 'nums = [5, 3, 5, 8, 3]\nuniq = set(nums)\nprint(uniq[0])', 'ask': 'المطلوب أول عنصر من غير تكرار، والكود بيرمي TypeError. ليه؟', 'why': 'set مش بتتقرا بالفهرس: مفيش uniq[0] لأن مفيش ترتيب مضمون. لو محتاج أول عنصر حوّله لقائمة الأول: sorted(set(nums))[0].', 'fixed': 'nums = [5, 3, 5, 8, 3]\nuniq = sorted(set(nums))\nprint(uniq[0])'}, 'trace': {'code': 'nums = [3, 8, 1, 6]\nbig = [n * 10 for n in nums if n > 2]\nprint(big)', 'q': 'الناتج كام؟ وليه 1 مش موجود فيه؟', 'rows': [['١', 'nums', '[3, 8, 1, 6]'], ['٢', 'n = 3 ← 3 > 2؟', 'آه ← 30'], ['٣', 'n = 8', 'آه ← 80'], ['٤', 'n = 1', 'لأ ← اتخطى'], ['٥', 'n = 6', 'آه ← 60'], ['٦', 'big', '[30, 80, 60]']], 'answer': 'الناتج [30, 80, 60]. الشرط if n > 2 بيتنفذ قبل الضرب، فالعنصر 1 اتخطى بدل ما يتحول ل10.'}, 'hw': {'prompt': 'عندك صفوف فيها أسماء أصناف، فيهم اسم فاضي وتكرار. اطبع الأصناف المختلفة (بعد شيل الفاضي) مرتبة أبجديًا في سطر واحد مفصولة بمسافة، وبعده عددهم في سطر لوحده.', 'starter': 'rows = ["قلم", "كراسة", "", "قلم", "مسطرة", "كراسة", "حاسبة"]\n# اكتب حلّك تحت السطر ده\n', 'tests': [{'expect': 'حاسبة قلم كراسة مسطرة\n4', 'why': 'الأصناف المختلفة 4 (حاسبة، قلم، كراسة، مسطرة)، مرتبة أبجديًا ومفصولة بمسافة، والفاضي والتكرار اتشالوا.'}], 'solution': 'rows = ["قلم", "كراسة", "", "قلم", "مسطرة", "كراسة", "حاسبة"]\nnames = [r.strip() for r in rows if r.strip()]\nuniq = sorted(set(names))\nprint(" ".join(uniq))\nprint(len(uniq))', 'why': 'comprehension بتنضّف وتشيل الفاضي، و set بيشيل التكرار، و sorted بيرجّع ترتيب ثابت، و join بتجمعهم في سطر.'}}


# واجبات الدروس ٣٦–٥٠ (نفس اللي في course-data.js) — بتتضاف هنا عشان build_course.py ميمسحهاش
DATA.update({
"36": {
"hw": {
"prompt": "اكتب دالة summary(*nums, **labels) تطبع مجموع الأرقام في سطر، وبعده مفاتيح labels مرتبة أبجديًا مفصولة بمسافة. ناديها بالشكل: summary(3, 4, 5, city=\"Cairo\", level=\"beginner\")",
"starter": "def summary(*nums, **labels):\n    # اكتب الحل هنا\n    pass\n\nsummary(3, 4, 5, city=\"Cairo\", level=\"beginner\")\n",
"tests": [
{
"expect": "12\ncity level",
"why": "الناتج لازم يطلع بالظبط كده: نفس السطور ونفس الترتيب."
}
],
"solution": "def summary(*nums, **labels):\n    print(sum(nums))\n    print(\" \".join(sorted(labels)))\n\nsummary(3, 4, 5, city=\"Cairo\", level=\"beginner\")",
"why": "nums بتلم أي عدد من القيم الموضعية، وlabels بتلم أي عدد من القيم المسماة في قاموس، فالدالة بتشتغل مع أي عدد من الوسائط من غير ما تغيّر توقيعها."
}
},
"37": {
"hw": {
"prompt": "عندك محتوى ملف في قائمة سطور (زي ما بتقراه بـreadlines). اطبع عدد السطور اللي فيها كلام فعلًا (من غير الفاضية)، وبعده أول سطر فيه كلمة «خطأ» أو كلمة «مفيش» لو مفيش.",
"starter": "lines = [\"بداية التقرير\", \"\", \"خطأ: الملف ناقص\", \"سطر عادي\", \"   \"]\n# اكتب الحل هنا\n",
"tests": [
{
"expect": "3\nخطأ: الملف ناقص",
"why": "الناتج لازم يطلع بالظبط كده: نفس السطور ونفس الترتيب."
}
],
"solution": "lines = [\"بداية التقرير\", \"\", \"خطأ: الملف ناقص\", \"سطر عادي\", \"   \"]\nreal = [l.strip() for l in lines if l.strip()]\nprint(len(real))\nbad = \"مفيش\"\nfor l in real:\n    if \"خطأ\" in l:\n        bad = l\n        break\nprint(bad)",
"why": "strip() بتشيل المسافات وتخلي السطر الفاضي فاضي فعلًا، والبريك بعد أول نتيجة بيمنع اللف على الباقي من غير داعي — نفس اللي بيحصل لما تقرا ملف سطر سطر وتقف عند أول مشكلة."
}
},
"38": {
"hw": {
"prompt": "اكتب دالة to_int(x) ترجّع الرقم لو النص رقم، وترجّع None لو مش رقم (من غير ما البرنامج يقف). بعدها اطبع مجموع الأرقام الصح، وبعده عدد القيم اللي مش أرقام.",
"starter": "values = [\"12\", \"abc\", \"7\", \"3.5\", \"\"]\n\ndef to_int(x):\n    # اكتب الحل هنا\n    pass\n\n# اطبع المجموع وعدد اللي مش أرقام\n",
"tests": [
{
"expect": "19\n3",
"why": "الناتج لازم يطلع بالظبط كده: نفس السطور ونفس الترتيب."
}
],
"solution": "values = [\"12\", \"abc\", \"7\", \"3.5\", \"\"]\n\ndef to_int(x):\n    try:\n        return int(x)\n    except ValueError:\n        return None\n\ngood = [to_int(v) for v in values]\nnums = [g for g in good if g is not None]\nprint(sum(nums))\nprint(len(good) - len(nums))",
"why": "int() بترمي ValueError على أي نص مش رقم، وexcept بتمسك الغلط ده بس وترجّع None، فالحلقة بتكمّل بدل ما البرنامج يقف في وش المستخدم."
}
},
"39": {
"hw": {
"prompt": "عندك قايمة سطور. اكتب دالتين: clean(line) بتشيل المسافات الزايدة، وcount_words(lines) بتستدعي clean وترجّع عدد الكلمات في كل السطور. اطبع العدد النهائي.",
"starter": "lines = [\"  بايثون سهلة  \", \"بس محتاجة تدريب\"]\n\ndef clean(line):\n    pass\n\ndef count_words(lines):\n    pass\n\nprint(count_words(lines))\n",
"tests": [
{
"expect": "5",
"why": "الناتج لازم يطلع بالظبط كده: نفس السطور ونفس الترتيب."
}
],
"solution": "lines = [\"  بايثون سهلة  \", \"بس محتاجة تدريب\"]\n\ndef clean(line):\n    return line.strip()\n\ndef count_words(lines):\n    total = 0\n    for line in lines:\n        total = total + len(clean(line).split())\n    return total\n\nprint(count_words(lines))",
"why": "نفس فكرة الوحدات: كل دالة مسؤولة عن خطوة واحدة، والدالة الكبيرة بتستدعي الصغيرة. لو غيّرت طريقة التنظيف بعدين، بتتغيّر في مكان واحد بس."
}
},
"40": {
"hw": {
"prompt": "اعمل كلاس Meter فيه قيمة value بتبدأ من صفر، ودالة add(x) بتزوّد، ودالة reset() بترجّعها صفر. زوّد 5 وبعدها 7 واطبع value، وبعدين اعمل reset واطبع value تاني.",
"starter": "class Meter:\n    def __init__(self):\n        # اكتب الحل هنا\n        pass\n\nm = Meter()\n# زوّد واطبع\n",
"tests": [
{
"expect": "12\n0",
"why": "الناتج لازم يطلع بالظبط كده: نفس السطور ونفس الترتيب."
}
],
"solution": "class Meter:\n    def __init__(self):\n        self.value = 0\n\n    def add(self, x):\n        self.value = self.value + x\n\n    def reset(self):\n        self.value = 0\n\nm = Meter()\nm.add(5)\nm.add(7)\nprint(m.value)\nm.reset()\nprint(m.value)",
"why": "الكلاس بيلمّ البيانات والدوال اللي بتشتغل عليها في مكان واحد، وself.value هي الحالة اللي بتفضل مع الكائن بين النداءات."
}
},
"41": {
"hw": {
"prompt": "اعمل كلاس Animal فيه دالة sound() بترجّع نص عام، وكلاس Dog وCat بيورّثوا منه وبيغيّروا sound. اطبع صوت الكلب والقطة بالشكل: «كلب: هو هو» و«قطة: مياو».",
"starter": "class Animal:\n    def sound(self):\n        return \"صوت\"\n\nclass Dog(Animal):\n    pass\n\nclass Cat(Animal):\n    pass\n\n# اطبع الصوتين\n",
"tests": [
{
"expect": "كلب: هو هو\nقطة: مياو",
"why": "الناتج لازم يطلع بالظبط كده: نفس السطور ونفس الترتيب."
}
],
"solution": "class Animal:\n    def sound(self):\n        return \"صوت\"\n\nclass Dog(Animal):\n    def sound(self):\n        return \"هو هو\"\n\nclass Cat(Animal):\n    def sound(self):\n        return \"مياو\"\n\nprint(\"كلب: \" + Dog().sound())\nprint(\"قطة: \" + Cat().sound())",
"why": "الوراثة بتورّث كل حاجة مشتركة، وكل كلاس بيغيّر اللي يخصه بس. لو ضفت نوع جديد، بتكتب الجديد بس ومش بتلمس القديم."
}
},
"42": {
"hw": {
"prompt": "اكتب generator اسمه squares(n) بيرجّع مربعات الأرقام من 1 لـn واحدة واحدة، وبعدين اطبع قايمة بمربعات 1 لـ5.",
"starter": "def squares(n):\n    # استخدم yield\n    pass\n\nprint(list(squares(5)))\n",
"tests": [
{
"expect": "[1, 4, 9, 16, 25]",
"why": "الناتج لازم يطلع بالظبط كده: نفس السطور ونفس الترتيب."
}
],
"solution": "def squares(n):\n    for i in range(1, n + 1):\n        yield i * i\n\nprint(list(squares(5)))",
"why": "yield بيرجّع قيمة ويسيب الدالة واقفة مكانها، فالقيم بتتحسب واحدة واحدة وقت الحاجة بدل ما تتحط كلها في الذاكرة."
}
},
"43": {
"hw": {
"prompt": "اعمل decorator اسمه logged بيطبع «قبل» قبل ما الدالة تشتغل و«بعد» بعدها، وطبّقه على دالة add(a, b) بترجّع المجموع، وبعدين اطبع ناتج add(3, 4) بـprint(\"النتيجة\", ...).",
"starter": "def logged(fn):\n    def wrapper(a, b):\n        # اكتب الحل هنا\n        pass\n    return wrapper\n\n@logged\ndef add(a, b):\n    return a + b\n\nprint(\"النتيجة\", add(3, 4))\n",
"tests": [
{
"expect": "قبل\nبعد\nالنتيجة 7",
"why": "الناتج لازم يطلع بالظبط كده: نفس السطور ونفس الترتيب."
}
],
"solution": "def logged(fn):\n    def wrapper(a, b):\n        print(\"قبل\")\n        r = fn(a, b)\n        print(\"بعد\")\n        return r\n    return wrapper\n\n@logged\ndef add(a, b):\n    return a + b\n\nprint(\"النتيجة\", add(3, 4))",
"why": "الديكوريتور بياخد الدالة الأصلية ويرجّع دالة جديدة بتلفّها، فبتضيف سلوك من غير ما تلمس كود الدالة نفسها."
}
},
"44": {
"hw": {
"prompt": "عندك نص JSON بسيط. استخرج منه اسم المستخدم والمستوى من غير مكتبة json (بالـsplit والتنظيف)، واطبع الاسم في سطر والمستوى في سطر.",
"starter": "raw = '{\"user\": \"omar\", \"level\": 3}'\n# اكتب الحل هنا\n",
"tests": [
{
"expect": "omar\n3",
"why": "الناتج لازم يطلع بالظبط كده: نفس السطور ونفس الترتيب."
}
],
"solution": "raw = '{\"user\": \"omar\", \"level\": 3}'\nparts = raw.strip(\"{}\").split(\",\")\ninfo = {}\nfor p in parts:\n    k, v = p.split(\":\")\n    info[k.strip().strip('\"')] = v.strip().strip('\"')\nprint(info[\"user\"])\nprint(info[\"level\"])",
"why": "الـJSON مجرد نص بقواعد ثابتة: أقواس ومفتاح وقيمة. لو فهمت الشكل ده، تقدر تقرا الردود من أي API وتفهم منين جاية كل قيمة."
}
},
"45": {
"hw": {
"prompt": "عندك صفوف (id, name) في قايمة. اطبع الأسماء مرتبة بالـid — نفس اللي بيعمله SELECT name FROM t ORDER BY id.",
"starter": "rows = [(3, \"سارة\"), (1, \"عمر\"), (2, \"هدى\")]\n# اكتب الحل هنا\n",
"tests": [
{
"expect": "عمر\nهدى\nسارة",
"why": "الناتج لازم يطلع بالظبط كده: نفس السطور ونفس الترتيب."
}
],
"solution": "rows = [(3, \"سارة\"), (1, \"عمر\"), (2, \"هدى\")]\nfor r in sorted(rows):\n    print(r[1])",
"why": "قواعد البيانات بتخزّن صفوف ومفاتيح؛ الترتيب والاختيار مجرد خطوة على الصفوف. لو عرفت تعملها في بايثون، هتفهم الـSQL أسرع."
}
},
"46": {
"hw": {
"prompt": "اكتب دالة avg(nums) بترجّع المتوسط، واختبرها بـassert على حالتين (قايمة عادية وقايمة فاضية بترجّع 0). اطبع «كل الاختبارات عدّت» في الآخر.",
"starter": "def avg(nums):\n    # اكتب الحل هنا\n    pass\n\n# اكتب الاختبارات هنا\nprint(\"كل الاختبارات عدّت\")\n",
"tests": [
{
"expect": "كل الاختبارات عدّت",
"why": "الناتج لازم يطلع بالظبط كده: نفس السطور ونفس الترتيب."
}
],
"solution": "def avg(nums):\n    if not nums:\n        return 0\n    return sum(nums) / len(nums)\n\nassert avg([2, 4, 6]) == 4\nassert avg([]) == 0\nprint(\"كل الاختبارات عدّت\")",
"why": "الـassert بيفشل فورًا لو التوقع غلط، فبتكتشف الغلط وإنت بتكتب مش بعد ما المستخدم يشوفه."
}
},
"47": {
"hw": {
"prompt": "عندك سطور فيها إيميلات مبعوتة في نص. استخرج كل إيميل (كلمة فيها @ ونقطة بعدها) واطبعهم في سطر واحد مفصولين بمسافة، من غير مكتبة re.",
"starter": "lines = [\"كلمني على omar@barmaga.dev\", \"والتاني huda.python@gmail.com\"]\n# اكتب الحل هنا\n",
"tests": [
{
"expect": "omar@barmaga.dev huda.python@gmail.com",
"why": "الناتج لازم يطلع بالظبط كده: نفس السطور ونفس الترتيب."
}
],
"solution": "lines = [\"كلمني على omar@barmaga.dev\", \"والتاني huda.python@gmail.com\"]\nfound = []\nfor line in lines:\n    for word in line.split():\n        if \"@\" in word and \".\" in word.split(\"@\")[1]:\n            found.append(word)\nprint(\" \".join(found))",
"why": "البحث عن نمط هو نفس الفكرة سواء بمكتبة re أو يدوي: دور على علامة @، وبعدها اتأكد إن فيه نقطة في الجزء اللي بعدها."
}
},
"48": {
"hw": {
"prompt": "عندك تاريخين مكتوبين نص بالشكل YYYY-MM-DD. احسب الفرق بينهم بالأيام من غير مكتبات (حوّل كل تاريخ لعدد أيام من بداية سنته). اطبع الفرق.",
"starter": "a = \"2026-12-01\"\nb = \"2026-12-20\"\n# اكتب الحل هنا\n",
"tests": [
{
"expect": "19",
"why": "الناتج لازم يطلع بالظبط كده: نفس السطور ونفس الترتيب."
}
],
"solution": "a = \"2026-12-01\"\nb = \"2026-12-20\"\n\ndef day_of_year(s):\n    y, m, d = [int(p) for p in s.split(\"-\")]\n    days = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31]\n    return sum(days[:m - 1]) + d\n\nprint(day_of_year(b) - day_of_year(a))",
"why": "التاريخ مجرد رقم يوم في السنة: بتحوّل الشهر لعدد أيام وتجمع. لو عرفت ده، مش هتحتاج مكتبة عشان تحسب مدة بسيطة."
}
},
"49": {
"hw": {
"prompt": "عندك صفوف مبيعات (صنف، كمية، سعر). اطبع إجمالي الإيراد في سطر، وبعده الصنف الأعلى إيراد في سطر لوحده.",
"starter": "rows = [(\"قلم\", 10, 5), (\"كراسة\", 4, 20), (\"مسطرة\", 6, 7)]\n# اكتب الحل هنا\n",
"tests": [
{
"expect": "172\nكراسة",
"why": "الناتج لازم يطلع بالظبط كده: نفس السطور ونفس الترتيب."
}
],
"solution": "rows = [(\"قلم\", 10, 5), (\"كراسة\", 4, 20), (\"مسطرة\", 6, 7)]\ntotals = {}\ntotal = 0\nfor name, qty, price in rows:\n    v = qty * price\n    total = total + v\n    totals[name] = totals.get(name, 0) + v\nbest = max(totals, key=lambda k: totals[k])\nprint(total)\nprint(best)",
"why": "التقرير بيتبني على تجميع واحد: بتحسب لكل صنف وبتحسب الإجمالي في نفس اللفة، وبعدها تختار الأعلى من القاموس."
}
},
"50": {
"hw": {
"prompt": "اكتب تقرير نهائي من صفوف (صنف، إيراد): اطبعه مرتّب بالإيراد من الأعلى، كل صنف في سطر بالشكل «الصنف: الإيراد»، وبعده سطر «الإجمالي: X».",
"starter": "rows = [(\"قلم\", 50), (\"كراسة\", 80), (\"مسطرة\", 42)]\n# اكتب الحل هنا\n",
"tests": [
{
"expect": "كراسة: 80\nقلم: 50\nمسطرة: 42\nالإجمالي: 172",
"why": "الناتج لازم يطلع بالظبط كده: نفس السطور ونفس الترتيب."
}
],
"solution": "rows = [(\"قلم\", 50), (\"كراسة\", 80), (\"مسطرة\", 42)]\ntotal = 0\nfor name, amount in sorted(rows, key=lambda r: r[1], reverse=True):\n    print(name + \": \" + str(amount))\n    total = total + amount\nprint(\"الإجمالي: \" + str(total))",
"why": "الكود المنظم بيطلع تقرير مقروء: ترتيب واضح، سطر لكل صنف، وإجمالي في الآخر — وده اللي بيفرق بين سكربت وبرنامج حد يقدر يستخدمه."
}
}
})
