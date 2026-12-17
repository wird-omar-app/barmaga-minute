# -*- coding: utf-8 -*-
"""بيركّب تمارين «خمّن الناتج» على المستويات ٣٦–٥٠:
- أي بلوك كود ملوش ناتج مكتوب، بيتشغّل فعلاً والناتج بيتحسب.
- بعدين بيضيف قسم «خمّن الناتج» فيه ٣ أسئلة سريعة لكل مستوى."""
import os, subprocess, sys, tempfile
from data_f import _body
from data_beats import EXTRA


def run(src):
    d = tempfile.mkdtemp()
    p = os.path.join(d, 'm.py')
    open(p, 'w', encoding='utf-8').write(src)
    try:
        r = subprocess.run([sys.executable, p], capture_output=True, text=True, timeout=6, cwd=d)
        if r.returncode == 0 and r.stdout.strip():
            return r.stdout.strip()
        if r.returncode != 0 and r.stderr.strip():
            last = [l for l in r.stderr.strip().splitlines() if l.strip()]
            if last and ('Error' in last[-1] or 'Exception' in last[-1]):
                return '(خطأ متوقع) ' + last[-1]
    except Exception:
        pass
    return None


def apply(lessons):
    for L in lessons:
        blocks = list(L.get('_blocks') or [])
        fixed = []
        i = 0
        while i < len(blocks):
            b = blocks[i]
            if b[0] == 'code' and not (i + 1 < len(blocks) and blocks[i + 1][0] == 'out'):
                res = run(b[1])
                if res:
                    fixed.append(b)
                    fixed.append(('out', res))
                    i += 1
                    continue
            fixed.append(b)
            i += 1
        extra = EXTRA.get(L['n'], [])
        if extra:
            fixed.append(('h', 'خمّن الناتج — ٣ أسئلة سريعة'))
            fixed.append(('p', 'شوف الكود، خد ٥ ثواني تقراه في دماغك، وبعدها الناتج هيظهر لوحده. لو خمّنت صح قبل ما يظهر يبقى فهمت الدرس فعلاً.'))
            for src in extra:
                res = run(src)
                if res:
                    fixed.append(('code', src))
                    fixed.append(('out', res))
        L['_blocks'] = fixed
        L['body_html'] = _body(L['lede'], fixed)
    return lessons
