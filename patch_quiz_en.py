# -*- coding: utf-8 -*-
"""يستبدل كويز المستويات الإنجليزية في صفحات الدروس (1-35)."""
import re, sys, html

def quiz_html(n, qs):
    parts = ['<section class="quiz" data-lesson="%d" data-lang="en" dir="ltr">' % n,
             '    <h2>Level quiz</h2>',
             '    <p class="quiz-intro">Three multiple-choice questions. Nothing is graded while you answer: after you submit, correct answers turn green, wrong ones red, and you get a score and percentage. You have three attempts.</p>',
             '    <ol class="q-list">']
    for qi, (q, opts, a, why) in enumerate(qs):
        parts.append('      <li class="q" data-a="%d">' % a)
        parts.append('        <p class="q-t">%s</p>' % html.escape(q))
        parts.append('        <div class="q-opts">')
        for oi, o in enumerate(opts):
            parts.append('          <label><input type="radio" name="q%d-%d" value="%d"><span>%s</span></label>' % (n, qi, oi, html.escape(o)))
        parts.append('        </div>')
        parts.append('        <p class="q-why" hidden>%s</p>' % html.escape(why))
        parts.append('      </li>')
    parts.append('    </ol>')
    parts.append('    <div class="row"><button class="btn primary quiz-submit" type="button">Submit answers</button></div>')
    parts.append('    <div class="feedback quiz-fb" aria-live="polite"></div>')
    parts.append('  </section>')
    return '\n'.join(parts)

def patch(n, qs, dry=False):
    p = 'lesson-%02d.html' % n
    s = open(p, encoding='utf-8').read()
    m = re.search(r'<section class="quiz" data-lesson="%d">.*?</section>' % n, s, re.S)
    if not m:
        print('no quiz section in', p); return False
    s = s[:m.start()] + quiz_html(n, qs) + s[m.end():]
    if not dry:
        open(p, 'w', encoding='utf-8').write(s)
    return True

if __name__ == '__main__':
    from quiz_en_low import QUIZ_EN_LOW
    try:
        from quiz_en_low2 import QUIZ_EN_LOW2
        QUIZ_EN_LOW.update(QUIZ_EN_LOW2)
    except Exception:
        pass
    ns = [int(x) for x in sys.argv[1:]] or sorted(QUIZ_EN_LOW)
    done = 0
    for n in ns:
        if n in QUIZ_EN_LOW and patch(n, QUIZ_EN_LOW[n]):
            done += 1
    print('patched', done, 'pages')
