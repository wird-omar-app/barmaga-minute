# -*- coding: utf-8 -*-
"""Builds the data-analysis course (levels 101+).

Same shell as the Python course: one page per level, editor, exercise, quiz, and the
method layer (plan, problems, debug, trace, checked homework) rendered by coursework.js
from da-data.js.

Run build.py first (it owns the shared pages and the Python course), then this.
"""
import json, os, sys, html, hashlib

SRC = os.environ.get('BM_SRC', '/home/sandbox/bm')
OUT = os.environ.get('BM_OUT', '/home/sandbox/bm/site/').rstrip('/') + '/'
sys.path.insert(0, SRC)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import build  # reuse the shared shell: HEAD, TAIL, esc, num, SITE_HEADER
from da_data import DA_LESSONS
from da_quiz import DA_QUIZ
from da_method import DA_METHOD

num = build.num
esc = build.esc
HEAD = build.HEAD.replace('<body data-lesson="{lesson}" data-total="{total}">',
                          '<body data-course="data" data-lesson="{lesson}" data-total="{total}">')
COURSE = 'تحليل البيانات من الصفر'
FIRST = 101
TOTAL = len(DA_LESSONS)

DATA_JS = 'window.BM_EXTRA = ' + json.dumps({str(k): v for k, v in DA_METHOD.items()}, ensure_ascii=False) + ';\n'
HINTS_JS = 'window.BM_HINTS = ' + json.dumps({str(L['n']): L['hints'] for L in DA_LESSONS}, ensure_ascii=False) + ';\n'

def stamp(txt):
    return hashlib.md5(txt.encode('utf-8')).hexdigest()[:8]

TAIL_T = build.TAIL_T.replace('auth.js?v=12', 'auth.js?v=13').replace('hints.js?v=4', 'da-hints.js?v=' + stamp(HINTS_JS))


def disp(n):
    return num(max(n - 100, 0))

def da_tail(extra=''):
    return TAIL_T.replace('{extra}', extra)

def da_header(n):
    return build.LESSON_HEADER.replace('بايثون من الصفر', COURSE).replace('lessons.html', 'data.html')\
        .replace('{pos}', 'المستوى %s من %s' % (disp(n), num(TOTAL)))

def da_menu(cur):
    out = []
    for L in DA_LESSONS:
        cls = ' class="on"' if L['n'] == cur else ''
        out.append('        <a href="%s"%s data-lesson="%d"><span class="n">%s</span><span>%s</span></a>'
                   % (L['file'], cls, L['n'], disp(L['n']), esc(L['short'])))
    out.append('        <a href="data.html"><span class="n">☰</span><span>كل المستويات</span></a>')
    return '\n'.join(out)

def da_site_header(cur):
    return build.SITE_HEADER.format(menu=da_menu(cur))

def da_side(n):
    out = ['  <aside class="side" id="side">\n    <div class="side-card">\n']
    out.append('      <div class="side-head"><b>%s</b><small>%s مستوى · شرح ومحرّر وواجب وكويز</small></div>\n' % (COURSE, num(TOTAL)))
    out.append('      <div class="side-bar"><span id="sideFill"></span></div>\n')
    out.append('      <div class="side-count" id="sideCount">المستوى %s من %s</div>\n' % (disp(n), num(TOTAL)))
    out.append('      <nav class="side-list">\n')
    for L in DA_LESSONS:
        cls = ' class="on"' if L['n'] == n else ''
        out.append('        <a href="%s"%s data-lesson="%d"><span class="sn">%s</span><span class="st">%s</span></a>\n'
                   % (L['file'], cls, L['n'], disp(L['n']), esc(L['short'])))
    out.append('        <a class="side-exam" href="data.html"><span class="sn">☰</span><span class="st">كل المستويات</span></a>\n')
    out.append('      </nav>\n    </div>\n  </aside>\n')
    return ''.join(out)

def da_page(L):
    n = L['n']
    i = n - FIRST
    prev = DA_LESSONS[i - 1] if i > 0 else None
    nxt = DA_LESSONS[i + 1] if i + 1 < len(DA_LESSONS) else None
    title = 'تحليل البيانات — المستوى %s: %s' % (disp(n), L['title'])
    desc = L.get('desc') or 'مستوى %s في تحليل البيانات بالمصري: %s' % (disp(n), L['title'])
    p = []
    p.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=da_header(n), lesson=n, total=TOTAL, need=0))
    p.append('  <div class="crumb"><span class="pill">المستوى %s من %s</span><span>%s</span><a class="pill to-side" href="#side">كل المستويات</a><span class="pill done" id="donePill" hidden></span></div>\n'
             % (disp(n), num(TOTAL), COURSE))
    p.append('  <div class="lesson-wrap">\n  <div class="lesson-main">\n')
    p.append('  <div id="gate" class="gate" hidden><p>المستوى ده محتاج تسجيل دخول بجوجل، عشان نتقدمك ونقاطك تتحفظ في حسابك. الدخول بأي حساب جوجل، ومجاني. الشرح والمحرّرين والواجب بيفتحوا بعد الدخول.</p><button class="btn g" id="gateSignIn" type="button">دخول بجوجل</button><a class="gate-priv" href="privacy.html">إيه اللي بنحفظه؟</a></div>\n')
    p.append('  <div class="m-note">المستوى ده شرح مكتوب ومحرّر كود، من غير فيديو لسه.</div>\n')
    p.append('  <h1 class="lesson-h1">%s</h1>\n' % esc(L['title']))
    if L.get('lede'):
        p.append('  <p class="lesson-lede">%s</p>\n' % esc(L['lede']))
    p.append('  <div id="lesson-body">\n')
    p.append(L['body_html'] + '\n')
    p.append('  <h2 class="sec">الخطوات</h2>\n  <ol class="steps">\n')
    for s in L['steps']:
        p.append('    <li>%s</li>\n' % esc(s))
    p.append('  </ol>\n')
    p.append('  <div class="mistake"><b>الغلطة الشائعة:</b> %s</div>\n' % esc(L['mistake']))
    p.append('''  <section class="editor" data-lesson="%d">
    <div class="card-head"><span>جرّب بنفسك</span><span>بايثون</span></div>
    <textarea class="code" dir="ltr" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="محرّر كود بايثون">%s</textarea>
    <div class="row"><button class="btn primary run" type="button">شغّل</button><button class="btn reset ghost" type="button">رجّع المثال</button></div>
    <div class="status" aria-live="polite"></div>
    <div class="out-label">الناتج</div>
    <pre class="out" dir="ltr" aria-live="polite">%s</pre>
  </section>
''' % (n, esc(L['code']), esc(L['out'].rstrip('\n'))))
    p.append('''  <section class="exercise" data-lesson="%d">
    <h2>تمرين</h2>
    <p>%s</p>
    <section class="editor ex" data-lesson="%d">
      <div class="card-head"><span>اكتب حلّك هنا</span><span>بايثون</span></div>
      <textarea class="code" dir="ltr" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="محرّر التمرين"></textarea>
      <div class="row"><button class="btn primary run" type="button">شغّل</button></div>
      <div class="status" aria-live="polite"></div>
      <div class="out-label">الناتج</div>
      <pre class="out" dir="ltr" aria-live="polite"></pre>
    </section>
    <div class="row"><button class="btn submit primary" type="button">إرسال</button><button class="btn hints" type="button">تلميحات</button></div>
    <div class="feedback" aria-live="polite"></div>
    <div class="hint" aria-live="polite"></div>
  </section>
''' % (n, esc(L['ex']), n))
    p.append(build.quiz_html(n, DA_QUIZ))
    p.append('  </div>\n')
    pg = []
    if prev:
        pg.append('    <a class="prev" href="%s"><small>المستوى اللي فات</small>%s</a>' % (prev['file'], esc(prev['short'])))
    if nxt:
        pg.append('    <a class="next" href="%s"><small>المستوى الجاي</small>%s</a>' % (nxt['file'], esc(nxt['short'])))
    else:
        pg.append('    <a class="next" href="data.html"><small>بعد الكورس</small>كل المستويات</a>')
    p.append('  <nav class="pager">\n%s\n  </nav>\n' % '\n'.join(pg))
    p.append('  </div>\n')
    p.append(da_side(n))
    p.append('  </div>\n')
    p.append('''  <section class="contact">
    <h2>تواصل معنا</h2>
    <p>سؤال في مستوى؟ ابعت إيميل، وهنرد عليك.</p>
    <div class="links">
      <a href="mailto:%s">✉️ %s</a>
    </div>
  </section>
''' % (build.MAIL, build.MAIL))
    p.append(da_tail('<script src="da-data.js?v=%s"></script>\n<script src="coursework.js?v=2"></script>\n' % stamp(DATA_JS)))
    return ''.join(p)

def hub_page():
    title = 'تحليل البيانات من الصفر — برمجة في دقيقة'
    desc = 'كورس تحليل البيانات: الإحصاء اللي قبل الكود، بيانات حقيقية وسخة، Excel و SQL و Power BI وبايثون، ومن الرسم للتوصية.'
    p = []
    p.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=da_site_header(0), lesson=0, total=TOTAL, need=0))
    p.append('  <h1>تحليل البيانات من الصفر</h1>\n')
    p.append('  <p class="lede">الكورس ده بيعلّمك تجاوب سؤال بقرار: الإحصاء اللي ورا كل رقم قبل ما تحسبه، بيانات حقيقية فيها نقص وتكرار مش نماذج مرتبة، اختيار الرسم وقراءته مش رسمه بس، وأدوات السوق: Excel و SQL و Power BI مع بايثون.</p>\n')
    p.append('  <div class="lesson-wrap">\n  <div class="lesson-main">\n')
    p.append('  <div class="m-note">كل مستوى: شرح مكتوب، محرّر تجرّب فيه، تمارين، كود فيه غلط تصلّحه، تتبّع كود، وواجب بيتصحّح قبل الكويز.</div>\n')
    p.append('  <ul class="lessons-list">\n')
    for L in DA_LESSONS:
        p.append('    <li><a href="%s" data-lesson="%d"><span class="ln">%s</span><span class="lt"><b>%s</b><small>مستوى %s · %s</small></span><span class="lgo">ابدأ المستوى</span></a></li>\n'
                 % (L['file'], L['n'], disp(L['n']), esc(L['short']), disp(L['n']), COURSE))
    p.append('  </ul>\n')
    p.append('  <p class="dl-note">المستويات اللي بعده بتتبني: القيم المتطرفة، الارتباط، تنظيف البيانات الوسخة، Excel المتقدم، SQL، pandas، اختيار الرسم، التوصية، ولوحة Power BI، ومشروع كامل في الآخر.</p>\n')
    p.append('  </div>\n')
    p.append(da_side(0))
    p.append('  </div>\n')
    p.append(da_tail())
    return ''.join(p)

os.makedirs(OUT, exist_ok=True)
for L in DA_LESSONS:
    txt = da_page(L)
    open(OUT + L['file'], 'w', encoding='utf-8').write(txt)
    print(L['file'], len(txt))
open(OUT + 'data.html', 'w', encoding='utf-8').write(hub_page())
print('data.html ok')
open(OUT + 'da-data.js', 'w', encoding='utf-8').write(DATA_JS)
print('da-data.js ok')
open(OUT + 'da-hints.js', 'w', encoding='utf-8').write(HINTS_JS)
print('da-hints.js ok')
