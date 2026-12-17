# -*- coding: utf-8 -*-
"""المستويات ٤١–٤٥: وراثة، generators، ديكوريتورز، APIs، SQLite."""
from data_f import _lesson

LESSONS_EXT_G = [

_lesson(41, 'الوراثة: تبني على كلاس موجود من غير ما تكرر',
        'الوراثة وإعادة الاستخدام',
        'class Account:\n'
        '    def __init__(self, owner, balance=0):\n'
        '        self.owner = owner\n'
        '        self.balance = balance\n'
        '    def deposit(self, amount):\n'
        '        self.balance += amount\n'
        '        return self.balance\n'
        '\n'
        'class Savings(Account):\n'
        '    def __init__(self, owner, balance=0, rate=0.1):\n'
        '        super().__init__(owner, balance)\n'
        '        self.rate = rate\n'
        '    def add_interest(self):\n'
        '        self.balance += self.balance * self.rate\n'
        '        return self.balance\n'
        '\n'
        's = Savings("عمر", 1000)\n'
        'print(s.deposit(500), s.add_interest())',
        '1500 1650.0',
        'لما تلاقي نفسك بتنسخ كلاس وتغيّر سطرين، الوراثة هي الحل: الكلاس الجديد بياخد كل حاجة من القديم ويزوّد عليها.',
        [('h', 'الابن بيورث كل حاجة'),
         ('p', 'Savings هنا عنده deposit وbalance من غير ما تكتبهم تاني. اللي بيفرق إنه زوّد rate وadd_interest.'),
         ('h', 'super() بينادي الأب'),
         ('p', 'جوّه __init__ بتاع الابن، super().__init__(...) بينفّذ تهيئة الأب الأول، وبعدها تزوّد اللي خاص بالابن. لو نسيتها، الحقول بتاعة الأب مش هتتعمل.'),
         ('code', 'class Savings(Account):\n    def __init__(self, owner, balance=0, rate=0.1):\n        super().__init__(owner, balance)\n        self.rate = rate\n\ns = Savings("سارة", 200)\nprint(s.owner, s.balance, s.rate)'),
         ('out', 'سارة 200 0.1'),
         ('h', 'تعديل سلوك موروث'),
         ('p', 'تقدر تعيد تعريف دالة موجودة في الأب عشان تغيّر سلوكها. ده اسمه override، وهو اللي بيخلي نفس النداء يشتغل بشكل مختلف حسب نوع الكائن.'),
         ('code', 'class Account:\n    def __init__(self, owner, balance=0):\n        self.owner = owner\n        self.balance = balance\n    def withdraw(self, amount):\n        self.balance -= amount\n        return self.balance\n\nclass Savings(Account):\n    def withdraw(self, amount):\n        if self.balance - amount < 100:\n            raise ValueError("الحساب لازم يفضل فيه ١٠٠ على الأقل")\n        return super().withdraw(amount)\n\ns = Savings("عمر", 300)\nprint(s.withdraw(150))\ntry:\n    s.withdraw(200)\nexcept ValueError as e:\n    print("مرفوض:", e)'),
         ('out', '150 | مرفوض: الحساب لازم يفضل فيه ١٠٠ على الأقل'),
         ('h', 'متى تستخدمها ومتى لأ'),
         ('p', 'استخدمها لما يكون فيه «هو نوع من» حقيقي: حساب توفير هو حساب. لو العلاقة «فيه» مش «هو»، يبقى تركيبة (كائن جوه كائن) أنضف من الوراثة.')],
        ['اكتب الكلاس الأب بالحاجات المشتركة', 'class Child(Parent) للكلاس الجديد', 'super().__init__(...) في أول __init__', 'زوّد الحقول والدوال الخاصة بالابن', 'لو محتاج تغيّر سلوك: أعد تعريف الدالة ونادي الأب بـ super()'],
        'أشهر غلطة: تنسى super().__init__ فتلاقي الحقول المشتركة مش موجودة، والخطأ بيطلع بعدين في دالة تانية — وبيضيّع وقت في التصليح.',
        'اعمل كلاس Vehicle فيه name وspeed وdescribe()، وكلاس Car بيورثه وبيزوّد doors، وبيكتب describe() بتاعه هو (بيستخدم الأب ويزوّد عدد الأبواب).',
        ['class Car(Vehicle): def __init__(self, name, speed, doors): super().__init__(name, speed); self.doors = doors', 'في describe: return super().describe() + " و" + str(self.doors) + " أبواب"', 'جرّب على عربية وموتوسيكل (Vehicle مباشرة)'],
        'درس ٤١ في بايثون بالمصري: الوراثة — شرح مكتوب، تدريبات، وتتبّع أخطاء.'),

_lesson(42, 'المولدات: قيم واحدة واحدة من غير ما تستهلك الذاكرة',
        'generators وyield',
        'def countdown(n):\n'
        '    while n > 0:\n'
        '        yield n\n'
        '        n -= 1\n'
        '\n'
        'for x in countdown(3):\n'
        '    print(x)\n'
        '\n'
        'def evens(nums):\n'
        '    for n in nums:\n'
        '        if n % 2 == 0:\n'
        '            yield n\n'
        '\n'
        'print(list(evens([1, 2, 3, 4, 5, 6])))',
        '3\n2\n1\n[2, 4, 6]',
        'لو عندك مليون سطر في ملف، مش منطقي تحمّلهم كلهم في قائمة. المولد بيديك القيمة الجاهزة ساعة ما تحتاجها، وبعدين ينساها.',
        [('h', 'yield بدل return'),
         ('p', 'أي دالة فيها yield بتبقى مولد. لما تناديها مش بتنفّذ جسمها، بل بترجّع كائن بيولّد القيم. كل ما تطلب القيمة اللي بعدها، الدالة تكمل من نفس المكان اللي وقفت فيه.'),
         ('code', 'def first_three():\n    print("بدأنا")\n    yield 1\n    yield 2\n    yield 3\n\ng = first_three()\nprint(next(g))\nprint(next(g))'),
         ('out', 'بدأنا\n1\n2'),
         ('h', 'الذاكرة'),
         ('p', 'قائمة فيها مليون رقم بتاخد مساحة مليون رقم. مولد بيدّي نفس الأرقام واحدة واحدة بياخد مساحة رقم واحد في أي لحظة. الفرق ده هو اللي بيخلي قراءة الملفات الكبيرة ممكنة.'),
         ('code', 'def read_lines(path):\n    with open(path, encoding="utf-8") as f:\n        for line in f:\n            yield line.strip()\n\nfor line in read_lines("notes.txt"):\n    print(line)'),
         ('h', 'تعبير المولد'),
         ('p', 'نفس فكرة الـcomprehension بس بأقواس دائرية. الفرق إن الأقواس المربعة بتبني القائمة كلها، والدائرية بتولّد على الطلب.')],
        ['لو الدالة بترجّع قيم بالترتيب: استخدم yield', 'لو محتاج الناتج كله مرة واحدة: list(generator)', 'للملفات الكبيرة: ولّد سطر سطر مش read()', 'اتأكد إن المولد بيتقرا مرة واحدة بس', 'استخدم sum/any/all مباشرة على المولد'],
        'أشهر غلطة: تعمل للمولد list أو for مرتين. المولد بيخلص من أول لفة، والمرة التانية هتلاقيه فاضي — مش هيرمي خطأ، هيديك صفر نتايج.',
        'اكتب مولد fib(n) بيولّد أول n رقم في متتابعة فيبوناتشي، واطبع مجموعهم، واكتب مولد تاني بيفلتر الأرقام اللي أكبر من ١٠٠ من أي قائمة.',
        ['a, b = 0, 1 وبعدين for _ in range(n): yield a; a, b = b, a + b', 'المجموع: sum(fib(10))', 'الفلتر: for x in nums: if x > 100: yield x'],
        'درس ٤٢ في بايثون بالمصري: المولدات وyield — شرح مكتوب، تدريبات، وتتبّع أخطاء.'),

_lesson(43, 'الديكوريتورز: تغلّف دالة من غير ما تلمسها',
        'الديكوريتورز',
        'import time\n'
        '\n'
        'def timer(func):\n'
        '    def wrapper(*args, **kwargs):\n'
        '        start = time.time()\n'
        '        result = func(*args, **kwargs)\n'
        '        print("استغرق", round(time.time() - start, 4), "ثانية")\n'
        '        return result\n'
        '    return wrapper\n'
        '\n'
        '@timer\n'
        'def slow_sum(n):\n'
        '    return sum(range(n))\n'
        '\n'
        'print(slow_sum(100000))',
        'استغرق 0.0021 ثانية\n4999950000',
        'الديكوريتور بيضيف سلوك لدالة موجودة (قياس وقت، تسجيل، تحقق) من غير ما تعدّل كودها. ده اللي بتشوفه في المكتبات على شكل @something.',
        [('h', 'الدالة بترجّع دالة'),
         ('p', 'في بايثون الدوال قيم زي أي حاجة: تقدر تخزّنها في متغير وتبعتها كوسيط. الديكوريتور دالة بتاخد دالة وبترجّع دالة تانية بتلفها.'),
         ('code', 'def shout(func):\n    def wrapper(name):\n        return func(name) + "!!!"\n    return wrapper\n\n@shout\ndef hello(name):\n    return "أهلاً " + name\n\nprint(hello("عمر"))'),
         ('out', 'أهلاً عمر!!!'),
         ('h', 'ليه *args و**kwargs'),
         ('p', 'الغلاف لازم يقبل أي وسائط للدالة الأصلية. من غيرهم أي دالة بوسائط هتكسر.'),
         ('h', 'الديكوريتورز اللي هتحتاجها فعلاً'),
         ('list', ['قياس الوقت للأداء.', 'تسجيل الأخطاء في ملف.', 'التحقق من الصلاحيات قبل تنفيذ دالة.', 'تكرار المحاولة عند فشل اتصال.']),
         ('p', 'مهم: @timer معناها slow_sum = timer(slow_sum). يعني الاسم بقى بيشاور على الغلاف، والغلاف هو اللي بينفّذ.')],
        ['اكتب الغلاف: def decorator(func):', 'جوه: def wrapper(*args, **kwargs):', 'نادي func جوه الغلاف واحفظ الناتج', 'رجّع الناتج من الغلاف، ورجّع الغلاف من الديكوريتور', 'حط @decorator فوق الدالة'],
        'أشهر غلطة: تنسى return wrapper في الآخر. ساعتها الدالة الأصلية بتتحول لـ None، والنداء بيديك TypeError إن None مش دالة.',
        'اعمل ديكوريتور log_calls بيطبع اسم الدالة ووسائطها كل ما تتنادى، وجرّبه على دالتين مختلفتين في عدد الوسائط.',
        ['def log_calls(func): def wrapper(*a, **k): print(func.__name__, a, k); return func(*a, **k); return wrapper', 'func.__name__ بيجيب اسم الدالة الأصلية', 'حط @log_calls فوق كل دالة'],
        'درس ٤٣ في بايثون بالمصري: الديكوريتورز — شرح مكتوب، تدريبات، وتتبّع أخطاء.'),

_lesson(44, 'JSON وواجهات البرمجة: تجيب بيانات من النت',
        'JSON وAPIs',
        'import json\n'
        '\n'
        'text = \'{"name": "عمر", "points": 125, "courses": ["بايثون", "بيانات"]}\'\n'
        'data = json.loads(text)\n'
        '\n'
        'print(data["name"], data["points"])\n'
        'print(len(data["courses"]))\n'
        '\n'
        'out = json.dumps(data, ensure_ascii=False)\n'
        'print(out[:40])',
        'عمر 125\n2\n{"name": "عمر", "points": 125, "courses"',
        'كل واجهة برمجة (API) بتكلمك بنفس اللغة: JSON. الدرس ده عن قراءة الرد وتحويله لبيانات بايثون، وكتابته تاني.',
        [('h', 'من نص لقاموس والعكس'),
         ('list', ['json.loads(text) بيحوّل نص JSON لقاموس/قائمة.', 'json.dumps(obj) بيحوّل قاموس لنص JSON.', 'json.load(file) وjson.dump(obj, file) مع الملفات.', 'ensure_ascii=False عشان العربي يطلع عربي مش \\uXXXX.']),
         ('code', 'import json\n\ndata = {"user": {"name": "عمر", "level": 3}, "points": 125}\n\nwith open("state.json", "w", encoding="utf-8") as f:\n    json.dump(data, f, ensure_ascii=False, indent=2)\n\nwith open("state.json", encoding="utf-8") as f:\n    back = json.load(f)\nprint(back["user"]["level"], back["points"])'),
         ('out', '3 125'),
         ('h', 'شكل الرد النموذجي'),
         ('p', 'معظم الواجهات بترجّع قاموس فيه قائمة: {"items": [...]}. فبتوصل للبيانات بـ response["items"] وبعدها بتلف عليها. لو الرد مش JSON (صفحة خطأ مثلاً) التحويل بيرمي JSONDecodeError — امسكه.'),
         ('code', 'import json\n\nraw = \'{"items": [{"name": "قلم", "price": 5}, {"name": "كراسة", "price": 15}]}\'\ndata = json.loads(raw)\n\ntotal = 0\nfor item in data["items"]:\n    total += item["price"]\n    print(item["name"], item["price"])\nprint("الإجمالي", total)'),
         ('out', 'قلم 5\nكراسة 15\nالإجمالي 20'),
         ('h', 'مفاتيح مش مضمونة'),
         ('p', 'في بيانات حقيقية فيه حقول ناقصة. استخدم .get("key", default) بدل data["key"] عشان السطر ما يقعش لو المفتاح مش موجود.')],
        ['حدد شكل البيانات (قاموس؟ قائمة؟)', 'حوّل النص بـ json.loads جوّه try/except', 'استخدم .get للحقول اللي ممكن تكون ناقصة', 'حوّل الأنواع: النص اللي فيه رقم مش رقم', 'للكتابة: json.dump مع ensure_ascii=False'],
        'أشهر غلطة: تفتكر إن القيمة الجاية من JSON رقم، وهي نص. "125" + 1 هيدي TypeError — حوّلها بـ int() أو float() الأول.',
        'عندك نص JSON فيه قائمة طلبات (اسم، كمية، سعر) وفيه طلب واحد ناقصه السعر. اطبع إجمالي كل طلب، وتخطى الناقص بسجل، واطبع الإجمالي الكلي.',
        ['for row in data["orders"]: price = row.get("price")', 'لو price is None: اطبع تحذير و continue', 'الإجمالي: qty * price، جمعهم في متغير'],
        'درس ٤٤ في بايثون بالمصري: JSON وواجهات البرمجة — شرح مكتوب، تدريبات، وتتبّع أخطاء.'),

_lesson(45, 'SQLite: تخزّن البيانات بشكل دائم',
        'قواعد البيانات بـSQLite',
        'import sqlite3\n'
        '\n'
        'conn = sqlite3.connect("app.db")\n'
        'cur = conn.cursor()\n'
        '\n'
        'cur.execute("CREATE TABLE IF NOT EXISTS students (name TEXT, grade INTEGER)")\n'
        'cur.execute("INSERT INTO students VALUES (?, ?)", ("عمر", 90))\n'
        'cur.execute("INSERT INTO students VALUES (?, ?)", ("سارة", 95))\n'
        'conn.commit()\n'
        '\n'
        'for row in cur.execute("SELECT name, grade FROM students ORDER BY grade DESC"):\n'
        '    print(row)\n'
        'conn.close()',
        "('سارة', 95)\n('عمر', 90)",
        'الملف بيحفظ نص، لكن لو عندك ألف سجل وعايز تسأل أسئلة عليهم، قاعدة البيانات هي الأداة الصح. SQLite جوه بايثون من غير أي تنزيل.',
        [('h', 'الاتصال والتنفيذ'),
         ('p', 'connect بيفتح ملف قاعدة البيانات (أو بيعمله لو مش موجود). cursor هو اللي بينفّذ الأوامر، وcommit هو اللي بيثبّت التغيير. من غير commit التغيير بيضيع لما تقفل.'),
         ('h', 'علامة الاستفهام مش تفصيلة'),
         ('p', 'استخدم ? مكان القيم دايمًا. لو حطيت القيمة في النص بنفسك انت بتفتح باب لحقن SQL (SQL injection) — ودي أخطر ثغرة في أي برنامج بيتعامل مع قاعدة بيانات.'),
         ('code', 'bad = "SELECT * FROM students WHERE name = \'" + name + "\'"   # ممنوع\nok  = "SELECT * FROM students WHERE name = ?"                    # صح\ncur.execute(ok, (name,))'),
         ('h', 'أربع عمليات بتعمل كل حاجة'),
         ('list', ['INSERT لإضافة سجل.', 'SELECT للقراءة.', 'UPDATE للتعديل.', 'DELETE للمسح.']),
         ('code', 'cur.execute("UPDATE students SET grade = ? WHERE name = ?", (100, "عمر"))\ncur.execute("DELETE FROM students WHERE grade < ?", (50,))\nconn.commit()\nfor row in cur.execute("SELECT COUNT(*), AVG(grade) FROM students"):\n    print(row)'),
         ('h', 'with للاتصال'),
         ('p', 'استخدم with sqlite3.connect("app.db") as conn: عشان الاتصال يتقفل لوحده. ولو حصل خطأ، التغييرات اللي ما اتعملهاش commit بترجع.')],
        ['اتصل بقاعدة البيانات واعمل cursor', 'اعمل الجدول بـ CREATE TABLE IF NOT EXISTS', 'استخدم ? للقيم دايمًا', 'commit بعد أي تعديل', 'SELECT للقراءة، واقفل الاتصال في الآخر'],
        'أشهر غلطة: تنسى commit. البرنامج بيشتغل ويطبع صح، وبعد ما تقفله تلاقي الجدول فاضي — والسبب إن التغيير ما اتثبتش.',
        'اعمل برنامج بيخزّن مصاريفك: جدول expenses (item, amount, day)، ضيف ٣ مصاريف، واطبع الإجمالي وكل مصروف مرتب بالتاريخ.',
        ['CREATE TABLE IF NOT EXISTS expenses (item TEXT, amount REAL, day TEXT)', 'cur.execute("INSERT INTO expenses VALUES (?, ?, ?)", (item, amount, day))', 'الإجمالي: SELECT SUM(amount) FROM expenses'],
        'درس ٤٥ في بايثون بالمصري: SQLite وقواعد البيانات — شرح مكتوب، تدريبات، وتتبّع أخطاء.'),
]
