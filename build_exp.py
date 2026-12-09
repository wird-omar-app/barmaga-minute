# -*- coding: utf-8 -*-
"""Builds the experience-building course (levels 201+).

Same shell as the Python course: one page per level, editor, exercise, quiz, and the
method layer (plan, problems, debug, trace, checked homework) rendered by coursework.js
from exp-data.js.

Run build.py first (it owns the shared pages and the Python course), then this.
"""
import json, os, sys, html, hashlib

SRC = os.environ.get('BM_SRC', '/home/sandbox/bm')
OUT = os.environ.get('BM_OUT', '/home/sandbox/bm/site/').rstrip('/') + '/'
sys.path.insert(0, SRC)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import build  # reuse the shared shell: HEAD, TAIL, esc, num, SITE_HEADER
import glob, importlib
EXP_LESSONS, EXP_QUIZ, EXP_METHOD = [], {}, {}
for _p in sorted(glob.glob(os.path.join(SRC, 'exp_l*.py'))):
    _m = importlib.import_module(os.path.basename(_p)[:-3])
    EXP_LESSONS += getattr(_m, 'LESSONS', [])
    EXP_QUIZ.update(getattr(_m, 'QUIZ', {}))
    EXP_METHOD.update(getattr(_m, 'METHOD', {}))
EXP_LESSONS.sort(key=lambda L: L['n'])

num = build.num
esc = build.esc
HEAD = build.HEAD.replace('<body data-lesson="{lesson}" data-total="{total}">',
                          '<body data-course="exp" data-lesson="{lesson}" data-total="{total}">')
COURSE = 'بناء الخبرات'
FIRST = 201
TOTAL = len(EXP_LESSONS)

DATA_JS = 'window.BM_EXTRA = ' + json.dumps({str(k): v for k, v in EXP_METHOD.items()}, ensure_ascii=False) + ';\n'
HINTS_JS = 'window.BM_HINTS = ' + json.dumps({str(L['n']): L['hints'] for L in EXP_LESSONS}, ensure_ascii=False) + ';\n'

def stamp(txt):
    return hashlib.md5(txt.encode('utf-8')).hexdigest()[:8]

TAIL_T = build.TAIL_T.replace('auth.js?v=12', 'auth.js?v=13').replace('hints.js?v=4', 'exp-hints.js?v=' + stamp(HINTS_JS))


def disp(n):
    return num(max(n - 200, 0))

def da_tail(extra=''):
    return TAIL_T.replace('{extra}', extra)

def da_header(n):
    back = '<a class="back" href="exp.html" aria-label="كل المستويات">&#8592;</a>'
    return build.SITE_HEADER.format(back=back, nav=build.nav_html(None), menu=da_menu(n))

def da_menu(cur):
    out = []
    for L in EXP_LESSONS:
        cls = ' class="on"' if L['n'] == cur else ''
        out.append('        <a href="%s"%s data-lesson="%d"><span class="n">%s</span><span>%s</span></a>'
                   % (L['file'], cls, L['n'], disp(L['n']), esc(L['short'])))
    out.append('        <a href="exp.html"><span class="n">☰</span><span>كل المستويات</span></a>')
    out.append('        <a href="exp-exam.html"><span class="n">🏁</span><span>الامتحان النهائي</span></a>')
    return '\n'.join(out)

def da_site_header(cur):
    back = '<a class="back" href="exp.html" aria-label="كل المستويات">&#8592;</a>'
    return build.SITE_HEADER.format(back=back, nav=build.nav_html(None), menu=da_menu(cur))

def da_side(n):
    out = ['  <aside class="side" id="side">\n    <div class="side-card">\n']
    out.append('      <div class="side-head"><b>%s</b><small>%s مستوى · شرح ومحرّر وواجب وكويز</small></div>\n' % (COURSE, num(TOTAL)))
    out.append('      <div class="side-bar"><span id="sideFill"></span></div>\n')
    out.append('      <div class="side-count" id="sideCount">المستوى %s من %s</div>\n' % (disp(n), num(TOTAL)))
    out.append('      <nav class="side-list">\n')
    for L in EXP_LESSONS:
        cls = ' class="on"' if L['n'] == n else ''
        out.append('        <a href="%s"%s data-lesson="%d"><span class="sn">%s</span><span class="st">%s</span></a>\n'
                   % (L['file'], cls, L['n'], disp(L['n']), esc(L['short'])))
    out.append('        <a class="side-exam" href="exp-exam.html"><span class="sn">\U0001F3C1</span><span class="st">الامتحان النهائي</span></a>\n')
    out.append('      </nav>\n    </div>\n  </aside>\n')
    return ''.join(out)

def da_page(L):
    n = L['n']
    i = n - FIRST
    prev = EXP_LESSONS[i - 1] if i > 0 else None
    nxt = EXP_LESSONS[i + 1] if i + 1 < len(EXP_LESSONS) else None
    title = 'تحليل البيانات — المستوى %s: %s' % (disp(n), L['title'])
    desc = L.get('desc') or 'مستوى %s في تحليل البيانات بالمصري: %s' % (disp(n), L['title'])
    p = []
    p.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=da_header(n), lesson=n, total=TOTAL, need=0))
    p.append('  <div class="course-card"><span class="cc-logo">📊</span><div class="cc-body"><b>%s</b><span class="cc-badge">متاح الآن ✓</span><div class="cc-prog"><span id="ccFill"></span></div><div class="cc-meta"><span id="ccCount">المستوى %s من %s</span><span class="cc-chart">▮▮▮</span></div></div></div>\n'
             % (COURSE, num(disp(n)), num(TOTAL)))
    p.append('  <div class="crumb"><a class="bc" href="courses.html"><span class="bc-home">🏠</span><span>الكورسات</span><span class="bc-sep">‹</span><span>%s</span><span class="bc-sep">‹</span><span class="bc-cur">المستوى %s</span></a><span class="pill done" id="donePill" hidden></span></div>\n'
             % (COURSE, num(disp(n))))
    p.append('  <div class="lesson-wrap">\n  <div class="lesson-main">\n')
    p.append('  <div id="gate" class="gate" hidden><p>المستوى ده محتاج تسجيل دخول بجوجل، عشان نتقدمك ونقاطك تتحفظ في حسابك. الدخول بأي حساب جوجل، ومجاني. الشرح والمحرّرين والواجب بيفتحوا بعد الدخول.</p><button class="btn g" id="gateSignIn" type="button">دخول بجوجل</button><a class="gate-priv" href="privacy.html">إيه اللي بنحفظه؟</a></div>\n')
    p.append('  <div class="m-note" style="opacity:1">المستوى ده شرح مكتوب ومحرّر كود، من غير فيديو لسه.</div>\n')
    p.append('  <div class="tabs" id="lessonTabs" hidden><button class="tab is-active" type="button" data-tab="sharh"><span class="ti">📖</span>شرح المستوى</button><button class="tab" type="button" data-tab="code"><span class="ti">&lt;/&gt;</span>الكود</button><button class="tab" type="button" data-tab="quiz"><span class="ti">?</span>اختبر فهمك</button></div>\n')
    p.append('  <div id="lesson-body">\n  <div class="tabpanel is-active" data-tab="sharh">\n')
    p.append('    <div class="panel learn"><div class="panel-head"><span>💡</span><h1 class="lesson-h1">%s</h1></div>' % esc(L['title']))
    if L.get('lede'):
        p.append('<p class="panel-body">%s</p>' % esc(L['lede']))
    p.append('</div>\n')
    p.append('  <section class="read">\n')
    p.append(build.cardify_read(L['body_html']))
    p.append(build.lcard('\u270d\ufe0f', '\u062c\u0631\u0651\u0628 \u0628\u0646\u0641\u0633\u0643',
                         '<ol class="steps">\n%s</ol>\n' % ''.join('    <li>%s</li>\n' % esc(s) for s in L['steps'])))
    p.append(build.lcard('\U0001F916', '\u062a\u0630\u0643\u0631 \u062f\u0627\u0626\u0645\u064b\u0627',
                         '<div class="tip-row">' + build.ROBOT + '<p class="tip-t">%s</p></div>' % esc(L['mistake']), 'tip'))
    p.append('  </section>\n')
    p.append('  </div>\n  <div class="tabpanel" data-tab="code">\n')
    p.append('''  <section class="editor" data-lesson="%d">
    <div class="card-head"><span>جرّب بنفسك</span><span>بايثون</span></div>
    <textarea class="code" dir="ltr" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="محرّر كود بايثون">%s</textarea>
    <div class="row"><button class="btn primary run" type="button">شغّل</button><button class="btn reset ghost" type="button">رجّع المثال</button></div>
    <div class="status" aria-live="polite"></div>
    <div class="out-label">الناتج</div>
    <pre class="out" dir="ltr" aria-live="polite">%s</pre>
  </section>
''' % (n, esc(L['code']), esc(L['out'].rstrip('\n'))))
    p.append('  </div>\n  <div class="tabpanel" data-tab="quiz">\n')
    p.append('    <div class="panel-head quiz-head"><span>🏆</span><b>اختبر نفسك</b></div>\n')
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
    p.append(build.quiz_html(n, EXP_QUIZ))
    p.append('  </div>\n')
    p.append('  </div>\n')
    pg = []
    if prev:
        pg.append('    <a class="prev" href="%s"><small>المستوى اللي فات</small>%s</a>' % (prev['file'], esc(prev['short'])))
    if nxt:
        pg.append('    <a class="next" href="%s"><small>المستوى الجاي</small>%s</a>' % (nxt['file'], esc(nxt['short'])))
    else:
        pg.append('    <a class="next" href="exp-exam.html"><small>بعد الكورس</small>الامتحان النهائي</a>')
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
    p.append(da_tail('<script src="exp-data.js?v=%s"></script>\n<script src="coursework.js?v=2"></script>\n' % stamp(DATA_JS)))
    return ''.join(p)

def hub_page():
    title = 'بناء الخبرات — برمجة في دقيقة'
    desc = 'كورس تحليل البيانات: الإحصاء اللي قبل الكود، بيانات حقيقية وسخة، Excel و SQL و Power BI وبايثون، ومن الرسم للتوصية.'
    p = []
    p.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=da_site_header(0), lesson=0, total=TOTAL, need=0))
    p.append('  <h1>تحليل البيانات من الصفر</h1>\n')
    p.append('  <p class="lede">الكورس ده بيعلّمك تجاوب سؤال بقرار: الإحصاء اللي ورا كل رقم قبل ما تحسبه، بيانات حقيقية فيها نقص وتكرار مش نماذج مرتبة، اختيار الرسم وقراءته مش رسمه بس، وأدوات السوق: Excel و SQL و Power BI مع بايثون.</p>\n')
    p.append('  <div class="lesson-wrap">\n  <div class="lesson-main">\n')
    p.append('  <div class="m-note" style="opacity:1">كل مستوى: شرح مكتوب، محرّر تجرّب فيه، تمارين، كود فيه غلط تصلّحه، تتبّع كود، وواجب بيتصحّح قبل الكويز.</div>\n')
    p.append('  <ul class="lessons-list">\n')
    for L in EXP_LESSONS:
        p.append('    <li><a href="%s" data-lesson="%d"><span class="ln">%s</span><span class="lt"><b>%s</b><small>مستوى %s · %s</small></span><span class="lgo">ابدأ المستوى</span></a></li>\n'
                 % (L['file'], L['n'], disp(L['n']), esc(L['short']), disp(L['n']), COURSE))
    p.append('  </ul>\n')
    p.append('''  <div class="exam-cta">
    <h2 class="sec">بعد الـ%s مستوى</h2>
    <p class="lede">امتحان نهائي ٢٠ سؤال على الكورس كله. النجاح ١٥ من ٢٠، وبعدها شهادة باسمك.</p>
    <a class="btn primary" href="exp-exam.html">الامتحان النهائي</a>
  </div>
''' % num(TOTAL))
    p.append('  <p class="dl-note">المستويات اللي بعده بتتبني: القيم المتطرفة، الارتباط، تنظيف البيانات الوسخة، Excel المتقدم، SQL، pandas، اختيار الرسم، التوصية، ولوحة Power BI، ومشروع كامل في الآخر.</p>\n')
    p.append('  </div>\n')
    p.append(da_side(0))
    p.append('  </div>\n')
    p.append(da_tail())
    return ''.join(p)

os.makedirs(OUT, exist_ok=True)
for L in EXP_LESSONS:
    txt = da_page(L)
    open(OUT + L['file'], 'w', encoding='utf-8').write(txt)
    print(L['file'], len(txt))
open(OUT + 'exp.html', 'w', encoding='utf-8').write(hub_page())
print('exp.html ok')
open(OUT + 'exp-data.js', 'w', encoding='utf-8').write(DATA_JS)
print('exp-data.js ok')
def submit_page():
    title = 'تسليم المشروع النهائي — بناء الخبرات'
    desc = 'سلّم ملف البايثون وملفات CSV، والتقييم بيرجع لك على نفس الصفحة.'
    p = []
    p.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=da_site_header(0), lesson=0, total=TOTAL, need=0))
    p.append('  <div class="crumb"><span class="pill">%s</span><span>تسليم المشروع النهائي</span><a class="pill to-side" href="#side">كل المستويات</a></div>\n' % COURSE)
    p.append('  <h1>تسليم المشروع النهائي</h1>\n')
    p.append('  <p class="lede">ارفع ملف البايثون اللي كتبته وملفات CSV اللي اشتغلت عليها. التقييم بيبدأ بالكود — هو الأثقل — وبعدها بيبص على جودة البيانات والنتيجة اللي طلعت. بيرجع لك هنا على نفس الصفحة.</p>\n')
    p.append('  <style>\n.frow{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin:6px 0 2px}\n.fhide{position:absolute;inline-size:1px;block-size:1px;opacity:0;pointer-events:none}\n.fbtn{display:inline-block;background:rgba(120,200,255,.14);border:1px solid rgba(120,200,255,.4);color:#cfe9ff;border-radius:10px;padding:9px 14px;font-size:.9rem;cursor:pointer}\n.fbtn:hover{background:rgba(120,200,255,.24)}\n.fname{color:#a6b3d6;font-size:.85rem;direction:ltr;unicode-bidi:plaintext}\n.m-note{opacity:1!important}\n</style>\n')
    p.append('  <div class="m-note">لازم تسجل دخول بجوجل عشان التسليم يتسجل باسمك وتشوف درجتك.</div>\n')
    p.append('''  <section class="editor">
    <div class="card-head"><span>التسليم</span><span>‎.py + CSV</span></div>
    <form id="subForm">
      <p class="dl-note">ملف البايثون (.py) — إلزامي، وهو أهم حاجة في التقييم.</p>
      <div class="frow"><input id="subPy" class="fhide" type="file" accept=".py,text/x-python" required><label class="fbtn" for="subPy">اختار ملف .py</label><span class="fname" id="subPyName">مفيش ملف مختار</span></div>
      <p class="dl-note">ملفات CSV — واحد على الأقل، وحتى ٥ ملفات (كل ملف ٥ ميجا كحد أقصى).</p>
      <div class="frow"><input id="subCsv" class="fhide" type="file" accept=".csv,text/csv" multiple required><label class="fbtn" for="subCsv">اختار ملفات CSV</label><span class="fname" id="subCsvName">مفيش ملفات مختارة</span></div>
      <p class="dl-note">ملاحظة اختيارية: قول بتفكر إزاي وإيه اللي مش عاجبك في النتيجة.</p>
      <textarea id="subNote" class="code" dir="rtl" placeholder="ملاحظة (اختياري)"></textarea>
      <div class="row"><button class="btn primary" id="subGo" type="submit">سلّم المشروع</button></div>
    </form>
    <div class="feedback" id="subStatus" aria-live="polite" hidden></div>
  </section>
''')
    p.append('  <h2 class="sec">تسليماتك</h2>\n  <div id="subList"><p class="dl-note">بنشوف تسليماتك…</p></div>\n')
    p.append(da_tail('<script src="exp-submit.js?v=2"></script>\n'))
    return ''.join(p)

open(OUT + 'exp-submit.html', 'w', encoding='utf-8').write(submit_page())
print('exp-submit.html ok')

def review_page():
    title = 'مراجعة تسليمات بناء الخبرات'
    desc = 'مراجعة تسليمات المشروع النهائي.'
    p = []
    p.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=da_site_header(0), lesson=0, total=TOTAL, need=0))
    p.append('  <h1>مراجعة التسليمات</h1>\n')
    p.append('  <p class="lede">كل تسليم: الكود، والـCSV، والدرجة والتقييم. الصفحة دي لعمر بس — الصلاحيات على قاعدة البيانات بتمنع أي حد تاني من قراءة تسليمات غيره.</p>\n')
    p.append('  <div id="reviewList"><p class="dl-note">بنحمّل…</p></div>\n')
    p.append(da_tail('<script src="exp-review.js?v=1"></script>\n'))
    return ''.join(p)

open(OUT + 'exp-review.html', 'w', encoding='utf-8').write(review_page())
print('exp-review.html ok')

def da_exam_page():
    title = 'الامتحان النهائي — تحليل البيانات من الصفر'
    desc = 'امتحان كورس تحليل البيانات: ٢٠ سؤال، النجاح ١٥ من ٢٠. بعد النجاح بتفتح شهادتك.'
    p = []
    p.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=da_site_header(0), lesson=0, total=TOTAL, need=0))
    p.append('  <div class="crumb"><span class="pill">%s</span><span>الامتحان النهائي</span><a class="pill to-side" href="#side">كل المستويات</a></div>\n' % COURSE)
    p.append('  <h1>الامتحان النهائي</h1>\n')
    p.append('  <p class="lede">٢٠ سؤال على الكورس كله: الإحصاء، التنظيف، Excel، SQL، pandas، الرسوم، والتوصية. النجاح ١٥ من ٢٠. مفيش وقت، والمحاولات مفتوحة، والأسئلة بتتغير كل محاولة. بعد النجاح بتفتح شهادتك.</p>\n')
    p.append('  <div id="gate" class="gate" hidden></div>\n')
    p.append('  <p class="dl-note" id="examNote" hidden></p>\n')
    p.append('  <div id="exam-body"><p class="dl-note">بيحمّل الامتحان…</p></div>\n')
    p.append('  <p class="dl-note" id="examCert" hidden><a class="btn primary" href="exp-certificate.html">افتح شهادتك 🎓</a></p>\n')
    p.append(da_tail('<script src="exp-exam.js?v=3"></script>\n'))
    return ''.join(p)

open(OUT + 'exp-exam.html', 'w', encoding='utf-8').write(da_exam_page())
print('exp-exam.html ok')

CERT = open(os.path.join(SRC, 'certificate.html'), encoding='utf-8').read()
cert = CERT
cert = cert.replace('<title>شهادة إتمام الكورس — برمجة في دقيقة</title>',
                    '<title>شهادة إتمام كورس تحليل البيانات — برمجة في دقيقة</title>')
cert = cert.replace('content="شهادة إتمام كورس بايثون من الصفر — برمجة في دقيقة"',
                    'content="شهادة إتمام كورس تحليل البيانات من الصفر — برمجة في دقيقة"')
cert = cert.replace('<body data-lesson="0">', '<body data-course="exp" data-lesson="0">')
cert = cert.replace("var COURSE = { id: 'python', name: 'بايثون', levels: 30, examLesson: 99 };",
                    "var COURSE = { id: 'data', name: 'تحليل البيانات', levels: %d, examLesson: 199, first: %d };" % (TOTAL, FIRST))
cert = cert.replace("for (var i = 1; i <= COURSE.levels; i++) if (!done[i]) missing.push(i);",
                    "for (var i = COURSE.first; i < COURSE.first + COURSE.levels; i++) if (!done[i]) missing.push(i);")
cert = cert.replace("return 'BM-PY-' + s;", "return 'BM-DA-' + s;")
cert = cert.replace('href="index.html#track"', 'href="exp.html"')
cert = cert.replace('<a class="btn ghost" href="index.html">رجوع للدروس</a>',
                    '<a class="btn ghost" href="exp.html">رجوع للمستويات</a>')
cert = cert.replace("say('خلّصت كل المستويات، فاضل امتحان الكورس (٢٠ سؤال). الشهادة بتطلع بعد ما تنجح فيه.');",
                    "say('خلّصت الـ%s مستوى كلهم، فاضل الامتحان النهائي (٢٠ سؤال). الشهادة بتطلع بعد ما تنجح فيه.<br><a class=\"btn primary\" href=\"exp-exam.html\" style=\"margin-top:10px\">ابدأ الامتحان</a>');" % num(TOTAL))
cert = cert.replace('<a class="seal" href="index.html"', '<a class="seal" href="exp.html"')
cert = cert.replace('auth.js?v=7', 'auth.js?v=13')
open(OUT + 'exp-certificate.html', 'w', encoding='utf-8').write(cert)
print('exp-certificate.html ok')

open(OUT + 'exp-hints.js', 'w', encoding='utf-8').write(HINTS_JS)
print('exp-hints.js ok')
