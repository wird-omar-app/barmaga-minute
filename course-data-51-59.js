/* Homework content for Python lessons 51–59. Uses the existing coursework renderer. */
(function () {
  "use strict";
  Object.assign(window.BM_EXTRA || (window.BM_EXTRA = {}), {
  "51": {
    "plan": {
      "problem": "اكتب sum_numbers(values) ترجع مجموع الأعداد الصحيحة والنصوص اللي ممكن تتحوّل لأعداد صحيحة. تجاهل القيم التانية، بما فيها True وFalse.",
      "steps": [
        "حدّد القيم اللي الدالة هتستقبلها.",
        "جرّب حالة سليمة وحالة مرفوضة وشوف الفرق."
      ]
    },
    "hw": {
      "prompt": "اكتب sum_numbers(values) ترجع مجموع الأعداد الصحيحة والنصوص اللي ممكن تتحوّل لأعداد صحيحة. تجاهل القيم التانية، بما فيها True وFalse.",
      "starter": "# اكتب الدالة sum_numbers هنا من غير ما تطبع من جواها.\n",
      "tests": [
        {
          "name": "حالة 1",
          "call": "print(sum_numbers([2, '3', None, 'x']))",
          "expect": "5"
        },
        {
          "name": "حالة 2",
          "call": "print(sum_numbers([True, ' -4 ', 10]))",
          "expect": "6"
        }
      ],
      "hints": [
        "اختبر النوع قبل التحويل. bool نوع فرعي من int، عشان كده المثال بيقبل int بالضبط."
      ],
      "solution": "def sum_numbers(values):\n    total = 0\n    for value in values:\n        if type(value) is int:\n            total += value\n        elif isinstance(value, str):\n            try:\n                total += int(value.strip())\n            except ValueError:\n                continue\n    return total",
      "why": "اختبر النوع قبل التحويل. bool نوع فرعي من int، عشان كده المثال بيقبل int بالضبط."
    }
  },
  "52": {
    "plan": {
      "problem": "اكتب parse_quantity(text) ترجع الكمية لو كانت عدد صحيح أكبر من صفر. في غير كده ترجع None.",
      "steps": [
        "حدّد القيم اللي الدالة هتستقبلها.",
        "جرّب حالة سليمة وحالة مرفوضة وشوف الفرق."
      ]
    },
    "hw": {
      "prompt": "اكتب parse_quantity(text) ترجع الكمية لو كانت عدد صحيح أكبر من صفر. في غير كده ترجع None.",
      "starter": "# اكتب الدالة parse_quantity هنا من غير ما تطبع من جواها.\n",
      "tests": [
        {
          "name": "حالة 1",
          "call": "print(parse_quantity(' 4 '))",
          "expect": "4"
        },
        {
          "name": "حالة 2",
          "call": "print(parse_quantity('0'))",
          "expect": "None"
        },
        {
          "name": "حالة 3",
          "call": "print(parse_quantity('x'))",
          "expect": "None"
        }
      ],
      "hints": [
        "افصل تحويل النص عن التحقق من قيمة العدد، وجرّب حالة على الحد زي الصفر."
      ],
      "solution": "def parse_quantity(text):\n    try:\n        quantity = int(text.strip())\n    except ValueError:\n        return None\n    return quantity if quantity > 0 else None",
      "why": "افصل تحويل النص عن التحقق من قيمة العدد، وجرّب حالة على الحد زي الصفر."
    }
  },
  "53": {
    "plan": {
      "problem": "اكتب validate_order(order) ترجع قاموس فيه id وtotal بعد التحقق. لو total مش رقم صالح ارفع ValueError برسالة total: number.",
      "steps": [
        "حدّد القيم اللي الدالة هتستقبلها.",
        "جرّب حالة سليمة وحالة مرفوضة وشوف الفرق."
      ]
    },
    "hw": {
      "prompt": "اكتب validate_order(order) ترجع قاموس فيه id وtotal بعد التحقق. لو total مش رقم صالح ارفع ValueError برسالة total: number.",
      "starter": "# اكتب الدالة validate_order هنا من غير ما تطبع من جواها.\n",
      "tests": [
        {
          "name": "حالة 1",
          "call": "print(validate_order({'id': 1, 'total': '250'}))",
          "expect": "{'id': 1, 'total': 250.0}"
        },
        {
          "name": "حالة 2",
          "call": "print(validate_order({'id': 2, 'total': 0}))",
          "expect": "{'id': 2, 'total': 0.0}"
        }
      ],
      "hints": [
        "خلّي رسالة الخطأ تشير للحقل الغلط، وارجع قاموس جديد بدل ما تعدّل الطلب الأصلي."
      ],
      "solution": "import math\n\ndef validate_order(order):\n    order_id = order.get('id')\n    if type(order_id) is not int or order_id < 1:\n        raise ValueError('id: positive integer')\n    amount = order.get('total')\n    if isinstance(amount, bool):\n        raise ValueError('total: number')\n    try:\n        total = float(amount)\n    except (TypeError, ValueError):\n        raise ValueError('total: number') from None\n    if not math.isfinite(total) or total < 0:\n        raise ValueError('total: number')\n    return {'id': order_id, 'total': total}",
      "why": "خلّي رسالة الخطأ تشير للحقل الغلط، وارجع قاموس جديد بدل ما تعدّل الطلب الأصلي."
    }
  },
  "54": {
    "plan": {
      "problem": "اكتب expected_quantity(n) ترجع True لما n عدد صحيح موجب. اكتب assert يتأكد إن الصفر مرفوض.",
      "steps": [
        "حدّد القيم اللي الدالة هتستقبلها.",
        "جرّب حالة سليمة وحالة مرفوضة وشوف الفرق."
      ]
    },
    "hw": {
      "prompt": "اكتب expected_quantity(n) ترجع True لما n عدد صحيح موجب. اكتب assert يتأكد إن الصفر مرفوض.",
      "starter": "# اكتب الدالة expected_quantity هنا من غير ما تطبع من جواها.\n",
      "tests": [
        {
          "name": "حالة 1",
          "call": "print(expected_quantity(0))",
          "expect": "False"
        },
        {
          "name": "حالة 2",
          "call": "print(expected_quantity(5))",
          "expect": "True"
        },
        {
          "name": "حالة 3",
          "call": "print(expected_quantity(True))",
          "expect": "False"
        }
      ],
      "hints": [
        "اكتب القيمة المتوقعة في الاختبار، وبعدها شوف لو محتاج تصلّح الدالة بدل ما تغيّر الاختبار."
      ],
      "solution": "def expected_quantity(n):\n    return type(n) is int and n > 0\n\nassert expected_quantity(0) is False",
      "why": "اكتب القيمة المتوقعة في الاختبار، وبعدها شوف لو محتاج تصلّح الدالة بدل ما تغيّر الاختبار."
    }
  },
  "55": {
    "plan": {
      "problem": "اكتب is_test_file(name) لفحص قاعدة تسمية بسيطة: الاسم يبدأ بـ test_ وينتهي بـ .py. دي قاعدة التمرين فقط، مش كل أنماط pytest.",
      "steps": [
        "حدّد القيم اللي الدالة هتستقبلها.",
        "جرّب حالة سليمة وحالة مرفوضة وشوف الفرق."
      ]
    },
    "hw": {
      "prompt": "اكتب is_test_file(name) لفحص قاعدة تسمية بسيطة: الاسم يبدأ بـ test_ وينتهي بـ .py. دي قاعدة التمرين فقط، مش كل أنماط pytest.",
      "starter": "# اكتب الدالة is_test_file هنا من غير ما تطبع من جواها.\n",
      "tests": [
        {
          "name": "حالة 1",
          "call": "print(is_test_file('test_orders.py'))",
          "expect": "True"
        },
        {
          "name": "حالة 2",
          "call": "print(is_test_file('orders.py'))",
          "expect": "False"
        },
        {
          "name": "حالة 3",
          "call": "print(is_test_file('test_orders.txt'))",
          "expect": "False"
        }
      ],
      "hints": [
        "افحص بداية الاسم وامتداده، واستخدم and عشان الشرطين يبقوا مطلوبين."
      ],
      "solution": "def is_test_file(name):\n    return name.startswith('test_') and name.endswith('.py')",
      "why": "افحص بداية الاسم وامتداده، واستخدم and عشان الشرطين يبقوا مطلوبين."
    }
  },
  "56": {
    "plan": {
      "problem": "اكتب should_test(event) ترجع True لو الحدث push أو pull_request، وFalse لأي حدث تاني. دي محاكاة لقرار تشغيل الاختبارات.",
      "steps": [
        "حدّد القيم اللي الدالة هتستقبلها.",
        "جرّب حالة سليمة وحالة مرفوضة وشوف الفرق."
      ]
    },
    "hw": {
      "prompt": "اكتب should_test(event) ترجع True لو الحدث push أو pull_request، وFalse لأي حدث تاني. دي محاكاة لقرار تشغيل الاختبارات.",
      "starter": "# اكتب الدالة should_test هنا من غير ما تطبع من جواها.\n",
      "tests": [
        {
          "name": "حالة 1",
          "call": "print(should_test('push'))",
          "expect": "True"
        },
        {
          "name": "حالة 2",
          "call": "print(should_test('pull_request'))",
          "expect": "True"
        },
        {
          "name": "حالة 3",
          "call": "print(should_test('release'))",
          "expect": "False"
        }
      ],
      "hints": [
        "الـevent بيحدد إمتى الاختبار يبدأ، لكن النتيجة نفسها بيحددها أمر الاختبار."
      ],
      "solution": "def should_test(event):\n    return event in ('push', 'pull_request')",
      "why": "الـevent بيحدد إمتى الاختبار يبدأ، لكن النتيجة نفسها بيحددها أمر الاختبار."
    }
  },
  "57": {
    "plan": {
      "problem": "اكتب may_deploy(tests_ok, branch) ترجع True بس لو الاختبارات نجحت والفرع هو main.",
      "steps": [
        "حدّد القيم اللي الدالة هتستقبلها.",
        "جرّب حالة سليمة وحالة مرفوضة وشوف الفرق."
      ]
    },
    "hw": {
      "prompt": "اكتب may_deploy(tests_ok, branch) ترجع True بس لو الاختبارات نجحت والفرع هو main.",
      "starter": "# اكتب الدالة may_deploy هنا من غير ما تطبع من جواها.\n",
      "tests": [
        {
          "name": "حالة 1",
          "call": "print(may_deploy(True, 'main'))",
          "expect": "True"
        },
        {
          "name": "حالة 2",
          "call": "print(may_deploy(False, 'main'))",
          "expect": "False"
        },
        {
          "name": "حالة 3",
          "call": "print(may_deploy(True, 'draft'))",
          "expect": "False"
        }
      ],
      "hints": [
        "افصل شرط نجاح الاختبار عن شرط الفرع. كل واحد بيمنع حالة مختلفة."
      ],
      "solution": "def may_deploy(tests_ok, branch):\n    return tests_ok is True and branch == 'main'",
      "why": "افصل شرط نجاح الاختبار عن شرط الفرع. كل واحد بيمنع حالة مختلفة."
    }
  },
  "58": {
    "plan": {
      "problem": "اكتب choose_version(current, previous, smoke_ok) ترجع النسخة الحالية لو الفحص نجح. لو فشل، رجّع السابقة لو موجودة، ولو مش موجودة ارفع ValueError.",
      "steps": [
        "حدّد القيم اللي الدالة هتستقبلها.",
        "جرّب حالة سليمة وحالة مرفوضة وشوف الفرق."
      ]
    },
    "hw": {
      "prompt": "اكتب choose_version(current, previous, smoke_ok) ترجع النسخة الحالية لو الفحص نجح. لو فشل، رجّع السابقة لو موجودة، ولو مش موجودة ارفع ValueError.",
      "starter": "# اكتب الدالة choose_version هنا من غير ما تطبع من جواها.\n",
      "tests": [
        {
          "name": "حالة 1",
          "call": "print(choose_version('v2', 'v1', True))",
          "expect": "v2"
        },
        {
          "name": "حالة 2",
          "call": "print(choose_version('v2', 'v1', False))",
          "expect": "v1"
        }
      ],
      "hints": [
        "الرجوع محتاج نسخة سابقة محفوظة وسليمة. ما تختارش نسخة عشوائي لو مش عارف رقمها."
      ],
      "solution": "def choose_version(current, previous, smoke_ok):\n    if smoke_ok:\n        return current\n    if not previous:\n        raise ValueError('no previous version')\n    return previous",
      "why": "الرجوع محتاج نسخة سابقة محفوظة وسليمة. ما تختارش نسخة عشوائي لو مش عارف رقمها."
    }
  },
  "59": {
    "plan": {
      "problem": "اكتب promote(staging_version, smoke_ok) ترجع رقم النسخة لو موجودة ونجح فحص التجربة. في غير كده ترجع None.",
      "steps": [
        "حدّد القيم اللي الدالة هتستقبلها.",
        "جرّب حالة سليمة وحالة مرفوضة وشوف الفرق."
      ]
    },
    "hw": {
      "prompt": "اكتب promote(staging_version, smoke_ok) ترجع رقم النسخة لو موجودة ونجح فحص التجربة. في غير كده ترجع None.",
      "starter": "# اكتب الدالة promote هنا من غير ما تطبع من جواها.\n",
      "tests": [
        {
          "name": "حالة 1",
          "call": "print(promote('v3', True))",
          "expect": "v3"
        },
        {
          "name": "حالة 2",
          "call": "print(promote('v3', False))",
          "expect": "None"
        },
        {
          "name": "حالة 3",
          "call": "print(promote('', True))",
          "expect": "None"
        }
      ],
      "hints": [
        "محتاج نسخة معلومة وفحص ناجح؛ وجود بيئة تجريبية لوحده مش ضمان."
      ],
      "solution": "def promote(staging_version, smoke_ok):\n    if staging_version and smoke_ok:\n        return staging_version\n    return None",
      "why": "محتاج نسخة معلومة وفحص ناجح؛ وجود بيئة تجريبية لوحده مش ضمان."
    }
  }
});
})();
