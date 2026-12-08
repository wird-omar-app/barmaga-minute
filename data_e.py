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
