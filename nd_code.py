# -*- coding: utf-8 -*-
"""كود قصير بيتكتب على الشاشة في كل مستوى (مفاتيح = رقم المستوى)."""

CODE = {
    # ai
    701: [
        'text = "ai helps people build tools fast"',
        'words = text.split()',
        'nxt = {}',
        'for a, b in zip(words, words[1:]):',
        '    nxt.setdefault(a, []).append(b)',
        'print(nxt["ai"])   # [\'helps\', \'tools\']',
    ],
}
