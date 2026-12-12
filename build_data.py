# -*- coding: utf-8 -*-
"""Builds the data-analysis course (levels 101+).

Same shell as the Python course: one page per level, editor, exercise, quiz, and the
method layer (plan, problems, debug, trace, checked homework) rendered by coursework.js
from da-data.js.

Run build.py first (it owns the shared pages and the Python course), then this.
"""
import json, os, sys, html, hashlib, struct

SRC = os.environ.get('BM_SRC', '/home/sandbox/bm')
OUT = os.environ.get('BM_OUT', '/home/sandbox/bm/site/').rstrip('/') + '/'
sys.path.insert(0, SRC)
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))


def mp4_plays(path):
    """الفيديو ده بيتشغّل فعلاً؟ بنمشي على صناديق MP4: لو آخر صندوق بيعدّي آخر
    الملف يبقى الملف مقطوع (تحميل ناقص)، ولو مفيش moov/mdat يبقى مش فيديو سليم."""
    try:
        size = os.path.getsize(path)
    except OSError:
        return False
    if size < 1024:
        return False
    pos, boxes = 0, []
    with open(path, 'rb') as f:
        while pos < size:
            f.seek(pos)
            head = f.read(8)
            if len(head) < 8:
                return False
            bsize = struct.unpack('>I', head[:4])[0]
            boxes.append(head[4:8])
            hdr = 8
            if bsize == 1:
                ext = f.read(8)
                if len(ext) < 8:
                    return False
                bsize = struct.unpack('>Q', ext)[0]
                hdr = 16
            elif bsize == 0:
                bsize = size - pos
            if bsize < hdr or pos + bsize > size:
                return False
            pos += bsize
    return b'moov' in boxes and b'mdat' in boxes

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
    back = '<a class="back" href="data.html" aria-label="كل المستويات">&#8592;</a>'
    return build.SITE_HEADER.format(back=back, nav=build.nav_html(None), menu=da_menu(n))

def da_menu(cur):
    return build.MENU_HTML

def da_site_header(cur, back_href='data.html'):
    back = '<a class="back" href="%s" aria-label="كل المستويات">&#8592;</a>' % back_href
    return build.SITE_HEADER.format(back=back, nav=build.nav_html(None), menu=da_menu(cur))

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
    out.append('        <a class="side-exam" href="da-exam.html"><span class="sn">\U0001F3C1</span><span class="st">الامتحان النهائي</span></a>\n')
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
    p.append('  <div class="course-card"><span class="cc-logo">📊</span><div class="cc-body"><b>%s</b><span class="cc-badge">متاح الآن ✓</span><div class="cc-prog"><span id="ccFill"></span></div><div class="cc-meta"><span id="ccCount">المستوى %s من %s</span><span class="cc-chart">▮▮▮</span></div></div></div>\n'
             % (COURSE, num(disp(n)), num(TOTAL)))
    p.append('  <div class="crumb"><a class="bc" href="courses.html"><span class="bc-home">🏠</span><span>الكورسات</span><span class="bc-sep">‹</span><span>%s</span><span class="bc-sep">‹</span><span class="bc-cur">المستوى %s</span></a><span class="pill done" id="donePill" hidden></span></div>\n'
             % (COURSE, num(disp(n))))
    p.append('  <div class="lesson-wrap">\n  <div class="lesson-main">\n')
    p.append('  <div id="gate" class="gate" hidden><p>المستوى ده محتاج تسجيل دخول بجوجل، عشان نتقدمك ونقاطك تتحفظ في حسابك. الدخول بأي حساب جوجل، ومجاني. الشرح والمحرّرين والواجب بيفتحوا بعد الدخول.</p><button class="btn g" id="gateSignIn" type="button">دخول بجوجل</button><a class="gate-priv" href="privacy.html">إيه اللي بنحفظه؟</a></div>\n')
    slug = 'da-%02d' % (n - FIRST + 1)
    clean = OUT + 'media/%s.mp4' % slug
    marked = OUT + 'media/%s-marked.mp4' % slug
    # المشغّل بيلعب نسخة العلامة، والتنزيل نفس الملف، فالبوابة على اللي بيتلعب فعلاً
    vsrc = ('%s-marked.mp4' % slug if mp4_plays(marked)
            else ('%s.mp4' % slug if mp4_plays(clean) else None))
    if vsrc:
        poster = (' poster="media/%s.jpg"' % slug) if os.path.exists(OUT + 'media/%s.jpg' % slug) else ''
        cap = '<b class="lesson-h1">%s</b>%s' % (esc(L['title']), ('<p class="lesson-lede">%s</p>' % esc(L['lede'])) if L.get('lede') else '')
        p.append('  <div class="player"><div class="video"><video controls playsinline preload="metadata" controlsList="nodownload" disablePictureInPicture oncontextmenu="return false"%s src="media/%s" aria-label="%s"></video><span class="vwm" aria-hidden="true">برمجة في دقيقة | Omar Hani</span><button class="play-big" type="button" aria-label="\u062a\u0634\u063a\u064a\u0644 \u0627\u0644\u0641\u064a\u062f\u064a\u0648"><span>\u25b6</span></button><span class="hd">HD</span></div><div class="player-cap">%s</div></div>\n' % (poster, vsrc, esc(L['title']), cap))
        if vsrc.endswith('-marked.mp4'):
            p.append('  <div class="dl"><a class="btn" href="media/%s-marked.mp4" download="barmaga-%s.mp4">⬇️ حمّل الفيديو (عليه علامة القناة)</a></div>\n' % (slug, slug))
            p.append('  <div class="dl-note">النسخة اللي بتتحمّل عليها علامة «برمجة في دقيقة».</div>\n')
        elif os.path.exists(marked):
            p.append('  <div class="dl"><a class="btn" href="media/%s.mp4" download="barmaga-%s.mp4">⬇️ حمّل الفيديو</a></div>\n' % (slug, slug))
            p.append('  <div class="dl-note">النسخة الأصلية من غير علامة.</div>\n')
    else:
        p.append('  <div class="m-note">المستوى ده شرح مكتوب ومحرّر كود، من غير فيديو لسه.</div>\n')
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
    p.append(build.quiz_html(n, DA_QUIZ))
    p.append('  </div>\n')
    p.append('  </div>\n')
    pg = []
    if prev:
        pg.append('    <a class="prev" href="%s"><small>المستوى اللي فات</small>%s</a>' % (prev['file'], esc(prev['short'])))
    if nxt:
        pg.append('    <a class="next" href="%s"><small>المستوى الجاي</small>%s</a>' % (nxt['file'], esc(nxt['short'])))
    else:
        pg.append('    <a class="next" href="da-exam.html"><small>بعد الكورس</small>الامتحان النهائي</a>')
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
                         header=da_site_header(0, 'courses.html'), lesson=0, total=TOTAL, need=0))
    p.append('  <h1>تحليل البيانات من الصفر</h1>\n')
    p.append(build.ld(build.ld_course('data', 'تحليل البيانات من الصفر',
        'كورس تحليل بيانات بالعربي المصري من الصفر: الإحصاء اللي قبل الكود، بيانات حقيقية فيها نقص وتكرار، Excel و SQL و Power BI وبايثون، ومن الرسم للتوصية.',
        'data.html', TOTAL)) + '\n')
    p.append('  <p class="lede">الكورس ده بيعلّمك تجاوب سؤال بقرار: الإحصاء اللي ورا كل رقم قبل ما تحسبه، بيانات حقيقية فيها نقص وتكرار مش نماذج مرتبة، اختيار الرسم وقراءته مش رسمه بس، وأدوات السوق: Excel و SQL و Power BI مع بايثون.</p>\n')
    p.append('  <div class="lesson-wrap">\n  <div class="lesson-main">\n')
    p.append('  <div class="m-note">كل مستوى: فيديو شرح بالصوت، وشرح مكتوب، ومحرّر تجرّب فيه، وتمارين، وكويز.</div>\n')
    p.append('  <ul class="lessons-list">\n')
    for L in DA_LESSONS:
        p.append('    <li><a href="%s" data-lesson="%d"><span class="ln">%s</span><span class="lt"><b>%s</b><small>مستوى %s · %s</small></span><span class="lgo">ابدأ المستوى</span></a></li>\n'
                 % (L['file'], L['n'], disp(L['n']), esc(L['short']), disp(L['n']), COURSE))
    p.append('  </ul>\n')
    p.append('''  <div class="exam-cta">
    <h2 class="sec">بعد الـ%s مستوى</h2>
    <p class="lede">امتحان نهائي ٢٠ سؤال على الكورس كله. النجاح ١٥ من ٢٠، وبعدها شهادة باسمك.</p>
    <a class="btn primary" href="da-exam.html">الامتحان النهائي</a>
  </div>
''' % num(TOTAL))
    p.append('  <p class="dl-note">الكورس ٣٠ مستوى: الإحصاء قبل الكود، تنظيف بيانات حقيقية، Excel وSQL وpandas، اختيار الرسم والتوصية، وبعدها الجزء التاني: الوقت والموسمية، مقاييس النمو، القمع والاحتفاظ وتقسيم العملاء، اقتصاديات الوحدة، تجارب A/B، العينات، SQL المتقدم، نموذج البيانات، قاموس المؤشرات، عرض القرار، ومشروع نهائي في الآخر.</p>\n')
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
def da_exam_page():
    title = 'الامتحان النهائي — تحليل البيانات من الصفر'
    desc = 'امتحان كورس تحليل البيانات: ٢٠ سؤال، النجاح ١٥ من ٢٠. بعد النجاح بتفتح شهادتك.'
    p = []
    p.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=da_site_header(0), lesson=0, total=TOTAL, need=0))
    p.append('  <div class="crumb"><span class="pill">%s</span><span>الامتحان النهائي</span><a class="pill to-side" href="#side">كل المستويات</a></div>\n' % COURSE)
    p.append('  <h1>الامتحان النهائي</h1>\n')
    p.append('  <p class="lede">٢٠ سؤال على الكورس كله: الإحصاء، التنظيف، Excel، SQL، pandas، الرسوم، والتوصية. النجاح ١٥ من ٢٠. المحاولة مدتها ساعتين، ولو ما نجحتش بتستنى ساعة قبل المحاولة الجاية، والحد ٣ محاولات في ٢٤ ساعة، والأسئلة بتتغير كل محاولة. بعد النجاح بتفتح شهادتك.</p>\n')
    p.append('  <div id="gate" class="gate" hidden></div>\n')
    p.append('  <p class="dl-note" id="examNote" hidden></p>\n')
    p.append('  <div id="exam-body"><p class="dl-note">بيحمّل الامتحان…</p></div>\n')
    p.append('  <p class="dl-note" id="examCert" hidden><a class="btn primary" href="da-certificate.html">افتح شهادتك 🎓</a></p>\n')
    p.append(da_tail('<script src="da-exam.js?v=6"></script>\n'))
    return ''.join(p)

open(OUT + 'da-exam.html', 'w', encoding='utf-8').write(da_exam_page())
print('da-exam.html ok')

CERT = open(os.path.join(SRC, 'certificate.html'), encoding='utf-8').read()
cert = CERT
cert = cert.replace('<title>شهادة إتمام الكورس — برمجة في دقيقة</title>',
                    '<title>شهادة إتمام كورس تحليل البيانات — برمجة في دقيقة</title>')
cert = cert.replace('content="شهادة إتمام كورس بايثون من الصفر — برمجة في دقيقة"',
                    'content="شهادة إتمام كورس تحليل البيانات من الصفر — برمجة في دقيقة"')
cert = cert.replace('<body data-lesson="0">', '<body data-course="data" data-lesson="0">')
cert = cert.replace("var COURSE = { id: 'python', name: 'بايثون', levels: 35, examLesson: 99 };",
                    "var COURSE = { id: 'data', name: 'تحليل البيانات', levels: %d, examLesson: 199, first: %d };" % (TOTAL, FIRST))
cert = cert.replace("for (var i = 1; i <= COURSE.levels; i++) if (!done[i]) missing.push(i);",
                    "for (var i = COURSE.first; i < COURSE.first + COURSE.levels; i++) if (!done[i]) missing.push(i);")
cert = cert.replace("return 'BM-PY-' + s;", "return 'BM-DA-' + s;")
cert = cert.replace('href="index.html#track"', 'href="data.html"')
cert = cert.replace('<a class="btn ghost" href="index.html">رجوع للدروس</a>',
                    '<a class="btn ghost" href="data.html">رجوع للمستويات</a>')
cert = cert.replace("say('خلّصت كل المستويات، فاضل امتحان الكورس (٢٠ سؤال). الشهادة بتطلع بعد ما تنجح فيه.');",
                    "say('خلّصت الـ%s مستوى كلهم، فاضل الامتحان النهائي (٢٠ سؤال). الشهادة بتطلع بعد ما تنجح فيه.<br><a class=\"btn primary\" href=\"da-exam.html\" style=\"margin-top:10px\">ابدأ الامتحان</a>');" % num(TOTAL))
cert = cert.replace('<a class="seal" href="index.html"', '<a class="seal" href="data.html"')
cert = cert.replace('auth.js?v=7', 'auth.js?v=13')
open(OUT + 'da-certificate.html', 'w', encoding='utf-8').write(cert)
print('da-certificate.html ok')

open(OUT + 'da-hints.js', 'w', encoding='utf-8').write(HINTS_JS)
print('da-hints.js ok')

# sitemap.xml: every page the build actually produced, so it can never drift
import glob, datetime
_lastmod = datetime.date.today().isoformat()
_prio = {'index.html': '1.0', 'courses.html': '0.9', 'lessons.html': '0.9', 'data.html': '0.9',
         'exam.html': '0.6', 'da-exam.html': '0.6',
         'leaderboard.html': '0.4', 'certificate.html': '0.3', 'da-certificate.html': '0.3',
         'privacy.html': '0.3'}
def _rank(f):
    if f == 'index.html': return (0, f)
    if f in ('courses.html', 'lessons.html', 'data.html'): return (1, f)
    if f.startswith('lesson-'): return (2, f)
    if f.startswith('da-') and f[3:5].isdigit(): return (3, f)
    return (4, f)
_private = {'profile.html','settings.html','favorites.html','my-courses.html','leaderboard.html',
            'certificate.html','art-certificate.html','da-certificate.html','ht-certificate.html',
            'sec-certificate.html','vid-certificate.html'}  # صفحات فيها بيانات ناس، مش للفهرسة
_skip = lambda f: f.startswith('_') or f.endswith('_tpl.html') or f in _private
_pages = sorted((os.path.basename(f) for f in glob.glob(OUT + '*.html') if not _skip(os.path.basename(f))), key=_rank)
_rows = []
for f in _pages:
    _loc = build.SITE_URL if f == 'index.html' else build.SITE_URL + f
    _rows.append('  <url><loc>%s</loc><lastmod>%s</lastmod><priority>%s</priority></url>'
                 % (_loc, _lastmod, _prio.get(f, '0.7')))
open(OUT + 'sitemap.xml', 'w', encoding='utf-8').write(
    '<?xml version="1.0" encoding="UTF-8"?>\n'
    '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    + '\n'.join(_rows) + '\n</urlset>\n')
print('sitemap.xml ok', len(_rows), 'urls')
