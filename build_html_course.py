# -*- coding: utf-8 -*-
"""Builds the HTML وCSS course (levels 301-312).

Same shell as the data course, but the editor renders the snippet in a live preview
instead of running Python.
"""
import json, os, sys, html, hashlib

SRC = os.environ.get('BM_SRC', '/tmp/bm')
OUT = os.environ.get('BM_OUT', '/tmp/bm/').rstrip('/') + '/'
sys.path.insert(0, SRC)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))

import build
from ht_data import HT_LESSONS, HT_QUIZ, COURSE, FIRST, EXAM

num = build.num
esc = build.esc
HEAD = build.HEAD.replace('<body data-lesson="{lesson}" data-total="{total}">',
                          '<body data-course="html" data-lesson="{lesson}" data-total="{total}">')
TOTAL = len(HT_LESSONS)
SLUG = 'ht'


def disp(n):
    return num(max(n - FIRST + 1, 1))


def stamp(txt):
    return hashlib.md5(txt.encode('utf-8')).hexdigest()[:8]


def ht_tail(extra=''):
    return build.TAIL_T.replace('{extra}', extra)


def ht_menu(cur):
    out = []
    for L in HT_LESSONS:
        cls = ' class="on"' if L['n'] == cur else ''
        out.append('        <a href="%s"%s data-lesson="%d"><span class="n">%s</span><span>%s</span></a>'
                   % (L['file'], cls, L['n'], disp(L['n']), esc(L['short'])))
    out.append('        <a href="html.html"><span class="n">☰</span><span>كل المستويات</span></a>')
    out.append('        <a href="ht-exam.html"><span class="n">🏁</span><span>الامتحان النهائي</span></a>')
    return '\n'.join(out)


def ht_header(n):
    back = '<a class="back" href="html.html" aria-label="كل المستويات">&#8592;</a>'
    return build.SITE_HEADER.format(back=back, nav=build.nav_html(None), menu=ht_menu(n))


def ht_side(n):
    out = ['  <aside class="side" id="side">\n    <div class="side-card">\n']
    out.append('      <div class="side-head"><b>%s</b><small>%s مستوى · شرح ومحرّر ومعاينة وكويز</small></div>\n' % (COURSE, num(TOTAL)))
    out.append('      <div class="side-bar"><span id="sideFill"></span></div>\n')
    out.append('      <div class="side-count" id="sideCount">المستوى %s من %s</div>\n' % (disp(n), num(TOTAL)))
    out.append('      <nav class="side-list">\n')
    for L in HT_LESSONS:
        cls = ' class="on"' if L['n'] == n else ''
        out.append('        <a href="%s"%s data-lesson="%d"><span class="sn">%s</span><span class="st">%s</span></a>\n'
                   % (L['file'], cls, L['n'], disp(L['n']), esc(L['short'])))
    out.append('        <a class="side-exam" href="ht-exam.html"><span class="sn">\U0001F3C1</span><span class="st">الامتحان النهائي</span></a>\n')
    out.append('      </nav>\n    </div>\n  </aside>\n')
    return ''.join(out)


def ht_page(L):
    n = L['n']
    i = n - FIRST
    prev = HT_LESSONS[i - 1] if i > 0 else None
    nxt = HT_LESSONS[i + 1] if i + 1 < len(HT_LESSONS) else None
    title = '%s — المستوى %s: %s' % (COURSE, disp(n), L['title'])
    desc = L.get('desc') or 'مستوى %s في HTML وCSS بالمصري: %s' % (disp(n), L['title'])
    p = []
    p.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=ht_header(n), lesson=n, total=TOTAL, need=0))
    p.append('  <div class="course-card"><span class="cc-logo">🌐</span><div class="cc-body"><b>%s</b><span class="cc-badge">متاح الآن ✓</span><div class="cc-prog"><span id="ccFill"></span></div><div class="cc-meta"><span id="ccCount">المستوى %s من %s</span><span class="cc-chart">▮▮▮</span></div></div></div>\n'
             % (COURSE, disp(n), num(TOTAL)))
    p.append('  <div class="crumb"><a class="bc" href="courses.html"><span class="bc-home">🏠</span><span>الكورسات</span><span class="bc-sep">‹</span><span>%s</span><span class="bc-sep">‹</span><span class="bc-cur">المستوى %s</span></a><span class="pill done" id="donePill" hidden></span></div>\n'
             % (COURSE, disp(n)))
    p.append('  <div class="lesson-wrap">\n  <div class="lesson-main">\n')
    p.append('  <div id="gate" class="gate" hidden><p>المستوى ده محتاج تسجيل دخول بجوجل واشتراك في الكورس، عشان نتقدمك ونقاطك تتحفظ في حسابك. الدخول بأي حساب جوجل، والاشتراك مجاني.</p><button class="btn g" id="gateSignIn" type="button">دخول بجوجل</button><a class="gate-priv" href="privacy.html">إيه اللي بنحفظه؟</a></div>\n')
    slug = 'ht-%02d' % (n - FIRST + 1)
    if os.path.exists(OUT + 'media/%s.mp4' % slug):
        poster = (' poster="media/%s.jpg"' % slug) if os.path.exists(OUT + 'media/%s.jpg' % slug) else ''
        cap = '<b class="lesson-h1">%s</b>%s' % (esc(L['title']), ('<p class="lesson-lede">%s</p>' % esc(L['lede'])) if L.get('lede') else '')
        p.append('  <div class="player"><div class="video"><video controls playsinline preload="metadata"%s src="media/%s.mp4" aria-label="%s"></video><button class="play-big" type="button" aria-label="\u062a\u0634\u063a\u064a\u0644 \u0627\u0644\u0641\u064a\u062f\u064a\u0648"><span>\u25b6</span></button><span class="hd">HD</span></div><div class="player-cap">%s</div></div>\n' % (poster, slug, esc(L['title']), cap))
    else:
        p.append('  <div class="m-note">\u0627\u0644\u0645\u0633\u062a\u0648\u0649 \u062f\u0647 \u0634\u0631\u062d \u0645\u0643\u062a\u0648\u0628 \u0648\u0645\u062d\u0631\u0651\u0631 \u0628\u0645\u0639\u0627\u064a\u0646\u0629 \u0645\u0628\u0627\u0634\u0631\u0629\u060c \u0645\u0646 \u063a\u064a\u0631 \u0641\u064a\u062f\u064a\u0648 \u0644\u0633\u0647.</div>\n')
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
    p.append('''  <section class="editor ht-editor" data-lesson="%d">
    <div class="card-head"><span>جرّب بنفسك</span><span>HTML و CSS</span></div>
    <textarea class="code" dir="ltr" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="محرّر HTML">%s</textarea>
    <div class="row"><button class="btn primary run" type="button">شغّل وشوف</button><button class="btn reset ghost" type="button">رجّع المثال</button></div>
    <div class="status" aria-live="polite"></div>
    <div class="out-label">المعاينة</div>
    <iframe class="ht-prev" title="معاينة الكود" sandbox="allow-same-origin" dir="ltr"></iframe>
  </section>
''' % (n, esc(L['code'])))
    p.append('  </div>\n  <div class="tabpanel" data-tab="quiz">\n')
    p.append('    <div class="panel-head quiz-head"><span>🏆</span><b>اختبر نفسك</b></div>\n')
    p.append(build.quiz_html(n, HT_QUIZ))
    p.append('  </div>\n')
    p.append('  </div>\n')
    pg = []
    if prev:
        pg.append('    <a class="prev" href="%s"><small>المستوى اللي فات</small>%s</a>' % (prev['file'], esc(prev['short'])))
    if nxt:
        pg.append('    <a class="next" href="%s"><small>المستوى الجاي</small>%s</a>' % (nxt['file'], esc(nxt['short'])))
    else:
        pg.append('    <a class="next" href="ht-exam.html"><small>بعد الكورس</small>الامتحان النهائي</a>')
    p.append('  <nav class="pager">\n%s\n  </nav>\n' % '\n'.join(pg))
    p.append('  </div>\n')
    p.append(ht_side(n))
    p.append('  </div>\n')
    p.append('''  <section class="contact">
    <h2>تواصل معنا</h2>
    <p>سؤال في مستوى؟ ابعت إيميل، وهنرد عليك.</p>
    <div class="links">
      <a href="mailto:%s">✉️ %s</a>
    </div>
  </section>
''' % (build.MAIL, build.MAIL))
    p.append(ht_tail('<script src="ht-run.js?v=1"></script>\n'))
    return ''.join(p)


def hub_page():
    title = 'HTML وCSS من الصفر — برمجة في دقيقة'
    desc = 'كورس HTML وCSS بالمصري: من أول صفحة لحد تصميم مستجيب، مع محرّر ومعاينة مباشرة وكويز في كل مستوى.'
    p = []
    p.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=ht_header(0), lesson=0, total=TOTAL, need=0))
    p.append('  <h1>HTML وCSS من الصفر</h1>\n')
    p.append(build.ld(build.ld_course('html', 'HTML وCSS من الصفر',
        'كورس HTML وCSS بالعربي المصري: الوسوم والسمات، النصوص والقوايم والصور والجداول والفورمز، ثم CSS والصندوق وFlexbox والاستجابة للموبايل.',
        'html.html', TOTAL)) + '\n')
    p.append('  <p class="lede">الكورس بيبدأ من أول صفحة HTML، ويمشي لحد صفحة بتتظبط على الموبايل. كل مستوى فيه شرح مكتوب، محرّر بتكتب فيه وتشوف النتيجة على طول، وكويز في الآخر.</p>\n')
    p.append('  <div class="lesson-wrap">\n  <div class="lesson-main">\n')
    p.append('  <div class="m-note">كل مستوى: فيديو شرح بالصوت، وشرح مكتوب، ومحرّر بمعاينة مباشرة، وكويز.</div>\n')
    p.append('  <ul class="lessons-list">\n')
    for L in HT_LESSONS:
        p.append('    <li><a href="%s" data-lesson="%d"><span class="ln">%s</span><span class="lt"><b>%s</b><small>مستوى %s · %s</small></span><span class="lgo">ابدأ المستوى</span></a></li>\n'
                 % (L['file'], L['n'], disp(L['n']), esc(L['short']), disp(L['n']), COURSE))
    p.append('  </ul>\n')
    p.append('''  <div class="exam-cta">
    <h2 class="sec">بعد الـ%s مستوى</h2>
    <p class="lede">امتحان نهائي ٢٠ سؤال على الكورس كله. النجاح ١٥ من ٢٠، وبعدها شهادة باسمك.</p>
    <a class="btn primary" href="ht-exam.html">الامتحان النهائي</a>
  </div>
''' % num(TOTAL))
    p.append('  </div>\n')
    p.append(ht_side(0))
    p.append('  </div>\n')
    p.append(ht_tail())
    return ''.join(p)


def exam_page():
    title = 'الامتحان النهائي — HTML وCSS'
    desc = 'امتحان كورس HTML وCSS: ٢٠ سؤال، النجاح ١٥ من ٢٠. بعد النجاح بتفتح شهادتك.'
    p = []
    p.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=ht_header(0), lesson=0, total=TOTAL, need=0))
    p.append('  <div class="crumb"><span class="pill">%s</span><span>الامتحان النهائي</span><a class="pill to-side" href="#side">كل المستويات</a></div>\n' % COURSE)
    p.append('  <h1>الامتحان النهائي</h1>\n')
    p.append('  <p class="lede">٢٠ سؤال على الكورس كله: الوسوم، النصوص، الصور، الفورمز، الدلالي، CSS والصندوق وFlexbox والاستجابة. النجاح ١٥ من ٢٠. مفيش وقت، والمحاولات مفتوحة. بعد النجاح بتفتح شهادتك.</p>\n')
    p.append('  <div id="gate" class="gate" hidden></div>\n')
    p.append('  <p class="dl-note" id="examNote" hidden></p>\n')
    p.append('  <div id="exam-body"><p class="dl-note">بيحمّل الامتحان…</p></div>\n')
    p.append('  <p class="dl-note" id="examCert" hidden><a class="btn primary" href="ht-certificate.html">افتح شهادتك 🎓</a></p>\n')
    p.append(ht_tail('<script src="ht-exam.js?v=1"></script>\n'))
    return ''.join(p)


def exam_js():
    bank = []
    for n in sorted(HT_QUIZ):
        for q in HT_QUIZ[n]:
            bank.append(q)
    src = open(os.path.join(SRC, 'da-exam.js'), encoding='utf-8').read()
    head = src[:src.index('  var BANK = [')]
    tail = src[src.index('  ];', src.index('  var BANK = [')) + len('  ];'):]
    head = head.replace("/* الامتحان النهائي — كورس تحليل البيانات من الصفر */", "/* الامتحان النهائي — كورس HTML وCSS */")
    head = head.replace('var N = 20;', 'var N = 20;').replace('var PASS = 15;', 'var PASS = 15;')
    head = head.replace('var EXAM_LESSON = 199;', 'var EXAM_LESSON = %d;' % EXAM)
    head = head.replace('var LEVELS = 30;', 'var LEVELS = %d;' % TOTAL)
    head = head.replace('var FIRST = 101;', 'var FIRST = %d;' % FIRST)
    tail = tail.replace("var d = first - 100; var link = 'da-' + (d < 10 ? '0' + d : d) + '.html';",
                        "var d = first - 300; var link = 'ht-' + (d < 10 ? '0' + d : d) + '.html';")
    tail = tail.replace('امتحان تحليل البيانات', 'امتحان HTML وCSS')
    tail = tail.replace('روح للمستوى ', 'روح للمستوى ')
    tail = tail.replace('(first - 100)', '(first - 300)')
    body = '  var BANK = ' + json.dumps(bank, ensure_ascii=False, indent=2).replace('\n', '\n  ') + ';'
    return head + body + tail


os.makedirs(OUT, exist_ok=True)
for L in HT_LESSONS:
    open(OUT + L['file'], 'w', encoding='utf-8').write(ht_page(L))
open(OUT + 'html.html', 'w', encoding='utf-8').write(hub_page())
open(OUT + 'ht-exam.html', 'w', encoding='utf-8').write(exam_page())
open(OUT + 'ht-exam.js', 'w', encoding='utf-8').write(exam_js())

CERT = open(os.path.join(SRC, 'certificate.html'), encoding='utf-8').read()
cert = CERT
cert = cert.replace('<title>شهادة إتمام الكورس — برمجة في دقيقة</title>',
                    '<title>شهادة إتمام كورس HTML وCSS — برمجة في دقيقة</title>')
cert = cert.replace('content="شهادة إتمام كورس بايثون من الصفر — برمجة في دقيقة"',
                    'content="شهادة إتمام كورس HTML وCSS — برمجة في دقيقة"')
cert = cert.replace('<body data-lesson="0">', '<body data-course="html" data-lesson="0">')
cert = cert.replace("var COURSE = { id: 'python', name: 'بايثون', levels: 35, examLesson: 99 };",
                    "var COURSE = { id: 'html', name: 'HTML وCSS', levels: %d, examLesson: %d, first: %d };" % (TOTAL, EXAM, FIRST))
cert = cert.replace("for (var i = 1; i <= COURSE.levels; i++) if (!done[i]) missing.push(i);",
                    "for (var i = COURSE.first; i < COURSE.first + COURSE.levels; i++) if (!done[i]) missing.push(i);")
cert = cert.replace("return 'BM-PY-' + s;", "return 'BM-HT-' + s;")
cert = cert.replace('href="index.html#track"', 'href="html.html"')
cert = cert.replace('<a class="btn ghost" href="index.html">رجوع للدروس</a>',
                    '<a class="btn ghost" href="html.html">رجوع للمستويات</a>')
cert = cert.replace("say('خلّصت كل المستويات، فاضل امتحان الكورس (٢٠ سؤال). الشهادة بتطلع بعد ما تنجح فيه.');",
                    "say('خلّصت الـ%s مستوى كلهم، فاضل الامتحان النهائي. الشهادة بتطلع بعد ما تنجح فيه.<br><a class=\"btn primary\" href=\"ht-exam.html\" style=\"margin-top:10px\">ابدأ الامتحان</a>');" % num(TOTAL))
cert = cert.replace('<a class="seal" href="index.html"', '<a class="seal" href="html.html"')
open(OUT + 'ht-certificate.html', 'w', encoding='utf-8').write(cert)

print('html course:', len(HT_LESSONS), 'levels + hub + exam + certificate')
