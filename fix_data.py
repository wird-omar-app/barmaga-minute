# -*- coding: utf-8 -*-
"""بيصلّح غلطة متكررة في ملفات nd_*.py: S('..','..'), بدل S('..','..',"""
import ast
import glob
import re

PAT = re.compile(r"(S\('[^']*', '[^']*')\),\s*\n(\s*\[)")
bad = 0
for p in sorted(glob.glob('nd_*.py')):
    s = open(p, encoding='utf-8').read()
    while True:
        s2 = PAT.sub(r"\1,\n\2", s)
        if s2 == s:
            break
        s = s2
    open(p, 'w', encoding='utf-8').write(s)
    try:
        ast.parse(s)
    except SyntaxError as e:
        bad += 1
        print('BAD', p, e.lineno, e.msg)
print('checked, bad files:', bad)
