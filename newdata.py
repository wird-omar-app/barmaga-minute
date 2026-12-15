# -*- coding: utf-8 -*-
"""مساعدات بيانات الكورسات الجديدة (الذكاء الاصطناعي، الموبايل، السحابة،
الألعاب، قواعد البيانات، الأمن المتقدم).

كل درس: عنوان عربي + إنجليزي، شرح بالعربي + English، خطوات، غلطة شائعة،
أدوات مسمّاة بالاسم، تمرين عملي، وكويز.
"""


def L(n, short, title, title_en, lede, lede_en, secs, steps, steps_en,
      mistake, mistake_en, tools, ex, ex_en, quiz, desc=''):
    return {
        'n': n, 'short': short, 'title': title, 'title_en': title_en,
        'lede': lede, 'lede_en': lede_en, 'secs': secs,
        'steps': steps, 'steps_en': steps_en,
        'mistake': mistake, 'mistake_en': mistake_en,
        'tools': tools, 'ex': ex, 'ex_en': ex_en,
        'quiz': quiz, 'desc': desc,
    }


def S(h, h_en, paras, paras_en, bullets=None, bullets_en=None):
    return {'h': h, 'h_en': h_en, 'p': paras, 'p_en': paras_en,
            'ul': bullets or [], 'ul_en': bullets_en or []}


def Q(q, opts, a, why):
    return {'q': q, 'opts': opts, 'a': a, 'why': why}
