# -*- coding: utf-8 -*-
"""Builds the الأمن السيبراني course (levels 401-412).

Same shell as the data course. No code editor: each level has a written lesson,
an implementation checklist and a quiz.
"""
import json, os, sys, html, hashlib, struct

SRC = os.environ.get('BM_SRC', '/tmp/bm')
OUT = os.environ.get('BM_OUT', '/tmp/bm/').rstrip('/') + '/'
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

import build
from sec_data import SEC_LESSONS, SEC_QUIZ, COURSE, FIRST, EXAM

num = build.num
esc = build.esc
HEAD = build.HEAD.replace('<body data-lesson="{lesson}" data-total="{total}">',
                          '<body data-course="security" data-lesson="{lesson}" data-total="{total}">')
TOTAL = len(SEC_LESSONS)
SLUG = 'sec'


def disp(n):
    return num(max(n - FIRST + 1, 1))


def stamp(txt):
    return hashlib.md5(txt.encode('utf-8')).hexdigest()[:8]


def sec_tail(extra=''):
    return build.TAIL_T.replace('{extra}', extra)


def sec_menu(cur):
    return build.MENU_HTML


def sec_header(n, back_href='security.html'):
    back = '<a class="back" href="%s" aria-label="كل المستويات">&#8592;</a>' % back_href
    return build.SITE_HEADER.format(back=back, nav=build.nav_html(None), menu=sec_menu(n))


def sec_side(n):
    out = ['  <aside class="side" id="side">\n    <div class="side-card">\n']
    out.append('      <div class="side-head"><b>%s</b><small>%s مستوى · شرح وخطوات تطبيق وكويز</small></div>\n' % (COURSE, num(TOTAL)))
    out.append('      <div class="side-bar"><span id="sideFill"></span></div>\n')
    out.append('      <div class="side-count" id="sideCount">المستوى %s من %s</div>\n' % (disp(n), num(TOTAL)))
    out.append('      <nav class="side-list">\n')
    for L in SEC_LESSONS:
        cls = ' class="on"' if L['n'] == n else ''
        out.append('        <a href="%s"%s data-lesson="%d"><span class="sn">%s</span><span class="st">%s</span></a>\n'
                   % (L['file'], cls, L['n'], disp(L['n']), esc(L['short'])))
    out.append('        <a class="side-exam" href="sec-exam.html"><span class="sn">\U0001F3C1</span><span class="st">الامتحان النهائي</span></a>\n')
    out.append('      </nav>\n    </div>\n  </aside>\n')
    return ''.join(out)


def sec_page(L):
    n = L['n']
    i = n - FIRST
    prev = SEC_LESSONS[i - 1] if i > 0 else None
    nxt = SEC_LESSONS[i + 1] if i + 1 < len(SEC_LESSONS) else None
    title = '%s — المستوى %s: %s' % (COURSE, disp(n), L['title'])
    desc = L.get('desc') or 'مستوى %s في الأمن السيبراني بالمصري: %s' % (disp(n), L['title'])
    p = []
    p.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=sec_header(n), lesson=n, total=TOTAL, need=0))
    p.append('  <div class="course-card"><span class="cc-logo">🌐</span><div class="cc-body"><b>%s</b><span class="cc-badge">متاح الآن ✓</span><div class="cc-prog"><span id="ccFill"></span></div><div class="cc-meta"><span id="ccCount">المستوى %s من %s</span><span class="cc-chart">▮▮▮</span></div></div></div>\n'
             % (COURSE, disp(n), num(TOTAL)))
    p.append('  <div class="crumb"><a class="bc" href="courses.html"><span class="bc-home">🏠</span><span>الكورسات</span><span class="bc-sep">‹</span><span>%s</span><span class="bc-sep">‹</span><span class="bc-cur">المستوى %s</span></a><span class="pill done" id="donePill" hidden></span></div>\n'
             % (COURSE, disp(n)))
    p.append('  <div class="lesson-wrap">\n  <div class="lesson-main">\n')
    p.append('  <div id="gate" class="gate" hidden><p>المستوى ده محتاج تسجيل دخول بجوجل واشتراك في الكورس، عشان نتقدمك ونقاطك تتحفظ في حسابك. الدخول بأي حساب جوجل، والاشتراك مجاني.</p><button class="btn g" id="gateSignIn" type="button">دخول بجوجل</button><a class="gate-priv" href="privacy.html">إيه اللي بنحفظه؟</a></div>\n')
    slug = 'sec-%02d' % (n - FIRST + 1)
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
        p.append('  <div class="m-note">\u0627\u0644\u0645\u0633\u062a\u0648\u0649 \u062f\u0647 \u0634\u0631\u062d \u0645\u0643\u062a\u0648\u0628 \u0648\u062e\u0637\u0648\u0627\u062a \u062a\u0637\u0628\u064a\u0642 \u0648\u0643\u0648\u064a\u0632. \u0645\u0641\u064a\u0634 \u0641\u064a\u062f\u064a\u0648 \u0644\u0633\u0647.</div>\n')
    p.append('  <div class="tabs" id="lessonTabs" hidden><button class="tab is-active" type="button" data-tab="sharh"><span class="ti">📖</span>شرح المستوى</button><button class="tab" type="button" data-tab="code"><span class="ti">✅</span>طبّقها</button><button class="tab" type="button" data-tab="quiz"><span class="ti">?</span>اختبر فهمك</button></div>\n')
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
    p.append('''  <section class="read">
    <div class="panel learn"><div class="panel-head"><span>\u2705</span><h2 class="lesson-h1">طبّقها بنفسك</h2></div>
      <p class="panel-body">الخطوات دي هي التطبيق العملي للمستوى. اعملها بالترتيب، ولو خطوة مش متاحة عندك سيبهالك واكتب السبب.</p></div>
    <div class="m-prob" style="white-space:pre-line">%s</div>
  </section>
''' % esc(L['code']))
    p.append('  </div>\n  <div class="tabpanel" data-tab="quiz">\n')
    p.append('    <div class="panel-head quiz-head"><span>🏆</span><b>اختبر نفسك</b></div>\n')
    p.append(build.quiz_html(n, SEC_QUIZ))
    p.append('  </div>\n')
    p.append('  </div>\n')
    pg = []
    if prev:
        pg.append('    <a class="prev" href="%s"><small>المستوى اللي فات</small>%s</a>' % (prev['file'], esc(prev['short'])))
    if nxt:
        pg.append('    <a class="next" href="%s"><small>المستوى الجاي</small>%s</a>' % (nxt['file'], esc(nxt['short'])))
    else:
        pg.append('    <a class="next" href="sec-exam.html"><small>بعد الكورس</small>الامتحان النهائي</a>')
    p.append('  <nav class="pager">\n%s\n  </nav>\n' % '\n'.join(pg))
    p.append('  </div>\n')
    p.append(sec_side(n))
    p.append('  </div>\n')
    p.append('''  <section class="contact">
    <h2>تواصل معنا</h2>
    <p>سؤال في مستوى؟ ابعت إيميل، وهنرد عليك.</p>
    <div class="links">
      <a href="mailto:%s">✉️ %s</a>
    </div>
  </section>
''' % (build.MAIL, build.MAIL))
    p.append(sec_tail())
    return ''.join(p)


def hub_page():
    title = 'الأمن السيبراني من الصفر — برمجة في دقيقة'
    desc = 'كورس الأمن السيبراني بالمصري: من معنى الأمان لحد خطة حماية شخصية تنفّذها بنفسك، مع كويز في كل مستوى.'
    p = []
    p.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=sec_header(0, 'courses.html'), lesson=0, total=TOTAL, need=0))
    p.append('  <h1>الأمن السيبراني من الصفر</h1>\n')
    p.append(build.ld(build.ld_course('security', 'الأمن السيبراني من الصفر',
        'كورس الأمن السيبراني بالعربي المصري: حماية الحسابات وكلمات المرور والمصادقة الثنائية، التصيّد والاحتيال، تحديثات الأجهزة، الخصوصية، والاستجابة لو حصل اختراق.',
        'security.html', TOTAL)) + '\n')
    p.append('  <p class="lede">الكورس بيبدأ من معنى الأمان، ويمشي لحد خطة حماية شخصية بتنفّذها في ساعة. كل مستوى فيه شرح مكتوب، خطوات تطبيق على أجهزتك وحساباتك، وكويز في الآخر.</p>\n')
    p.append('  <div class="lesson-wrap">\n  <div class="lesson-main">\n')
    p.append('  <div class="m-note">كل مستوى: فيديو شرح بالصوت، وشرح مكتوب، خطوات تطبيق، وكويز.</div>\n')
    p.append('  <ul class="lessons-list">\n')
    for L in SEC_LESSONS:
        p.append('    <li><a href="%s" data-lesson="%d"><span class="ln">%s</span><span class="lt"><b>%s</b><small>مستوى %s · %s</small></span><span class="lgo">ابدأ المستوى</span></a></li>\n'
                 % (L['file'], L['n'], disp(L['n']), esc(L['short']), disp(L['n']), COURSE))
    p.append('  </ul>\n')
    p.append('''  <div class="m-note" id="secPrivacy">
    <b>الخصوصية والإبلاغ</b>
    <p>الكورس ده لطلبة تحت ١٨ سنة كمان، فخلّي بالك من حاجتين. الأولى: اللي بيظهر منك على الموقع هو اسمك على لوحة الأوائل لو فعّلت الظهور، وده بتقدر تقفله من الإعدادات؛ وتفاصيل اللي بنحفظه واللي مش بنحفظه كلها في <a href="privacy.html">سياسة الخصوصية</a>، واقراها مع حد من أهلك.</p>
    <p>التانية: لو لقيت ثغرة أو حاجة مكسورة في الموقع، ابعت لنا على <a href="mailto:omarhani.python@gmail.com">omarhani.python@gmail.com</a> واكتب الخطوات اللي عملتها. عنوان الإبلاغ الرسمي منشور في <a href=".well-known/security.txt">security.txt</a>، ومتشاركش الثغرة على السوشيال قبل ما تتصلح.</p>
  </div>
''')

    p.append('''  <div class="exam-cta">
    <h2 class="sec">بعد الـ%s مستوى</h2>
    <p class="lede">امتحان نهائي ٢٠ سؤال على الكورس كله. النجاح ١٥ من ٢٠، وبعدها شهادة باسمك.</p>
    <a class="btn primary" href="sec-exam.html">الامتحان النهائي</a>
  </div>
''' % num(TOTAL))
    p.append('  </div>\n')
    p.append(sec_side(0))
    p.append('  </div>\n')
    p.append(sec_tail())
    return ''.join(p)


def exam_page():
    title = 'الامتحان النهائي — الأمن السيبراني'
    desc = 'امتحان كورس الأمن السيبراني: ٢٠ سؤال، النجاح ١٥ من ٢٠. بعد النجاح بتفتح شهادتك.'
    p = []
    p.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=sec_header(0), lesson=0, total=TOTAL, need=0))
    p.append('  <div class="crumb"><span class="pill">%s</span><span>الامتحان النهائي</span><a class="pill to-side" href="#side">كل المستويات</a></div>\n' % COURSE)
    p.append('  <h1>الامتحان النهائي</h1>\n')
    p.append('  <p class="lede">٢٠ سؤال على الكورس كله: مثلث الأمان، التصيّد، كلمات المرور، المصادقة الثنائية، التحديثات، الشبكات، النسخ الاحتياطي، الخصوصية، والاستجابة للحوادث. النجاح ١٥ من ٢٠. المحاولة مدتها ساعتين، ولو ما نجحتش بتستنى ساعة قبل المحاولة الجاية، والحد ٣ محاولات في ٢٤ ساعة. بعد النجاح بتفتح شهادتك.</p>\n')
    p.append('  <div id="gate" class="gate" hidden></div>\n')
    p.append('  <p class="dl-note" id="examNote" hidden></p>\n')
    p.append('  <div id="exam-body"><p class="dl-note">بيحمّل الامتحان…</p></div>\n')
    p.append('  <p class="dl-note" id="examCert" hidden><a class="btn primary" href="sec-certificate.html">افتح شهادتك 🎓</a></p>\n')
    p.append(sec_tail('<script src="sec-exam.js?v=4"></script>\n'))
    return ''.join(p)


def exam_js():
    js = open(os.path.join(SRC, 'da-exam.js'), encoding='utf-8').read()
    js = js.replace("/* الامتحان النهائي — كورس تحليل البيانات من الصفر */", "/* الامتحان النهائي — كورس الأمن السيبراني */")
    js = js.replace("var COURSE_ID = 'data';", "var COURSE_ID = 'security';")
    js = js.replace('var EXAM_LESSON = 199;', 'var EXAM_LESSON = %d;' % EXAM)
    js = js.replace('var LEVELS = 30;', 'var LEVELS = %d;' % TOTAL)
    js = js.replace('var FIRST = 101;', 'var FIRST = %d;' % FIRST)
    js = js.replace("var d = first - 100; var link = 'da-' + (d < 10 ? '0' + d : d) + '.html';",
                    "var d = first - 400; var link = 'sec-' + (d < 10 ? '0' + d : d) + '.html';")
    js = js.replace('امتحان تحليل البيانات', 'امتحان الأمن السيبراني')
    js = js.replace('(first - 100)', '(first - 400)')
    return js


os.makedirs(OUT, exist_ok=True)
for L in SEC_LESSONS:
    open(OUT + L['file'], 'w', encoding='utf-8').write(sec_page(L))
open(OUT + 'security.html', 'w', encoding='utf-8').write(hub_page())
open(OUT + 'sec-exam.html', 'w', encoding='utf-8').write(exam_page())
open(OUT + 'sec-exam.js', 'w', encoding='utf-8').write(exam_js())

CERT = open(os.path.join(SRC, 'certificate.html'), encoding='utf-8').read()
cert = CERT
cert = cert.replace('<title>شهادة إتمام الكورس — برمجة في دقيقة</title>',
                    '<title>شهادة إتمام كورس الأمن السيبراني — برمجة في دقيقة</title>')
cert = cert.replace('content="شهادة إتمام كورس بايثون من الصفر — برمجة في دقيقة"',
                    'content="شهادة إتمام كورس الأمن السيبراني — برمجة في دقيقة"')
cert = cert.replace('<body data-lesson="0">', '<body data-course="security" data-lesson="0">')
cert = cert.replace("var COURSE = { id: 'python', name: 'بايثون', levels: 35, examLesson: 99 };",
                    "var COURSE = { id: 'security', name: 'الأمن السيبراني', levels: %d, examLesson: %d, first: %d };" % (TOTAL, EXAM, FIRST))
cert = cert.replace("for (var i = 1; i <= COURSE.levels; i++) if (!done[i]) missing.push(i);",
                    "for (var i = COURSE.first; i < COURSE.first + COURSE.levels; i++) if (!done[i]) missing.push(i);")
cert = cert.replace("return 'BM-PY-' + s;", "return 'BM-SEC-' + s;")
cert = cert.replace('href="index.html#track"', 'href="security.html"')
cert = cert.replace('<a class="btn ghost" href="index.html">رجوع للدروس</a>',
                    '<a class="btn ghost" href="security.html">رجوع للمستويات</a>')
cert = cert.replace("say('خلّصت كل المستويات، فاضل امتحان الكورس (٢٠ سؤال). الشهادة بتطلع بعد ما تنجح فيه.');",
                    "say('خلّصت الـ%s مستوى كلهم، فاضل الامتحان النهائي. الشهادة بتطلع بعد ما تنجح فيه.<br><a class=\"btn primary\" href=\"sec-exam.html\" style=\"margin-top:10px\">ابدأ الامتحان</a>');" % num(TOTAL))
cert = cert.replace('<a class="seal" href="index.html"', '<a class="seal" href="security.html"')
open(OUT + 'sec-certificate.html', 'w', encoding='utf-8').write(cert)

print('security course:', len(SEC_LESSONS), 'levels + hub + exam + certificate')
