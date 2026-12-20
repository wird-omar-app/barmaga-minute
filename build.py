# -*- coding: utf-8 -*-
import json, sys, html, os, re, struct, subprocess
SRC = os.environ.get('BM_SRC', '/home/sandbox/bm')
sys.path.insert(0, SRC)
from data import LESSONS
from quiz_data import QUIZ
try:
    from full_lessons import FULL
except Exception:
    FULL = {}

OUT = os.environ.get('BM_OUT', '/home/sandbox/bm/site/').rstrip('/') + '/'
CHANNEL = 'https://www.youtube.com/@X-mixhorror5831'
PLAYLIST = 'https://www.youtube.com/playlist?list=PLA_ehYOKI0Yo'
MAIL = 'omarhani.python@gmail.com'
AR = '٠١٢٣٤٥٦٧٨٩'
def num(n):
    return ''.join(AR[int(d)] for d in str(n))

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


def esc(s):
    return html.escape(s, quote=False)

STAMP = '2026-12-09q'
try:
    open(OUT + 'version.txt', 'w', encoding='utf-8').write(STAMP + '\n')
except Exception:
    pass
HEAD = """<!doctype html>
<html lang="ar" dir="rtl" data-bm="{stamp}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#070b1f">
<meta property="og:type" content="website">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:image" content="{base}logo.jpg">
<meta property="og:site_name" content="برمجة في دقيقة">
<meta name="author" content="OMAR HANI">
<meta name="copyright" content="جميع الحقوق محفوظة — عمر هاني — ٢٠٢٦">
<link rel="icon" href="logo.jpg">
<link rel="apple-touch-icon" href="logo.jpg">
<link rel="stylesheet" href="style.css?v=54">
<link rel="stylesheet" href="mock.css?v=20">
<link rel="stylesheet" href="theme.css?v=4">
</head>
<body data-lesson="{lesson}" data-total="{total}">
<script>try{{if({need})document.documentElement.className+=" locked";}}catch(e){{}}</script>
<canvas id="bg" aria-hidden="true"></canvas>
<div class="page">
{header}<main>
"""
HEAD = HEAD.replace('{stamp}', STAMP)

TAIL_T = """</main>
<script>/* حماية المحتوى: منع النسخ والقص والقائمة اليمين، ما عدا الكود والمحرر */
(function(){var ok=function(t){return !!(t&&t.closest&&t.closest('pre,code,textarea,.code,.editor,.ht-editor,input,[contenteditable="true"]'));};
["copy","cut"].forEach(function(ev){document.addEventListener(ev,function(e){if(!ok(e.target)){e.preventDefault();}},true);});
document.addEventListener("contextmenu",function(e){if(!ok(e.target)){e.preventDefault();}},true);})();</script>
<footer class="sig"><div class="sig-in"><span class="sig-name">OMAR HANI</span><span class="sig-tag">تعلم .. طور نفسك .. حقق أحلامك</span><span class="sig-bars"><i></i><i></i><i></i></span></div><div class="sig-links"><a href="privacy.html">سياسة الخصوصية</a><a href="rights.html">حقوق المحتوى والشروط</a><span class="sig-cr">جميع الحقوق محفوظة — عمر هاني — ٢٠٢٦</span></div></footer>
</div>
<nav class="mk-tabs" aria-label="التنقل الرئيسي"><div class="mk-tabs-in">
<a href="index.html" data-tab="home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 3 11h2.5v9h5v-6h3v6h5v-9H21z"/></svg><span>الرئيسية</span></a>
<a href="courses.html" data-tab="courses"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 1 8.5l11 5.5 9-4.5V15h2V8.5zM5 13.2V17c0 1.7 3.1 3 7 3s7-1.3 7-3v-3.8l-7 3.5z"/></svg><span>الكورسات</span></a>
<a href="my-courses.html" data-tab="lessons"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm6 4v8l6-4z"/></svg><span>دروسي</span></a>
<a href="favorites.html" data-tab="favorites"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.800-8 11-8 11z"/></svg><span>المفضلة</span></a>
<a href="settings.html" data-tab="settings"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.400 13a7.500 7.500 0 0 0 0-2l2.100-1.600-2-3.500-2.500 1a7.600 7.600 0 0 0-1.700-1L15 3.200h-4l-.4 2.700a7.600 7.600 0 0 0-1.700 1l-2.500-1-2 3.500L6.600 11a7.500 7.500 0 0 0 0 2l-2.100 1.600 2 3.500 2.500-1c.5.400 1.100.7 1.700 1l.4 2.700h4l.4-2.700c.6-.3 1.200-.6 1.700-1l2.500 1 2-3.500zM13 15.500a3.500 3.500 0 1 1 0-7 3.500 3.500 0 0 1 0 7z" transform="translate(-1 0)"/></svg><span>الإعدادات</span></a>
</div></nav>
<script src="config.js?v=3"></script>
<script src="hints.js?v=4"></script>
<script src="video-gate.js?v=8"></script>
<script src="auth.js?v=46"></script>
<script src="checks.js?v=5"></script>
<script src="app.js?v=11"></script>
<script src="path.js?v=1"></script>
<script src="path-ui.js?v=1"></script>
<script src="shell.js?v=6"></script>
{extra}</body>
</html>
"""

VIDEO_GATE_JS = r"""/* فيديو المستوى: لازم يتفرج عليه لآخره — والتقدم محفوظ في المتصفح */
(function () {
  'use strict';
  var POS = 'bm_vid_';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(n) { try { return JSON.parse(get(POS + n) || '{}') || {}; } catch (e) { return {}; } }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
  /* «اتفرجت لآخره» بقى على السيرفر، والمتصفح مش مصدر الحقيقة */
  function serverDone(n) { return !!(window.BM_marks && window.BM_marks.get(n).video); }
  window.BM_videoDone = serverDone;
  var LEVELS = window.BM_VIDEO_LEVELS || [];
  function hasVideo(n) { for (var i = 0; i < LEVELS.length; i++) if (+LEVELS[i] === n) return true; return false; }
  window.BM_hasVideo = hasVideo;

  function boot() {
    var n = parseInt(document.body.getAttribute('data-lesson') || '0', 10);
    if (!n) return;
    var v = document.querySelector('.video video');
    if (!v) {
      if (!hasVideo(n)) {
        var box0 = document.querySelector('.video-note, .m-note');
        if (box0 && box0.parentNode) {
          var p0 = document.createElement('p');
          p0.className = 'dl-note vid-note';
          var dc = document.body.getAttribute('data-course') || '';
          var noHw = !!document.querySelector('.ht-editor') ||
                     dc === 'security' || dc === 'art' || dc === 'video';
          p0.textContent = noHw
            ? 'المستوى ده من غير فيديو، والكويز هو اللي بيفتح المستوى اللي بعده.'
            : 'المستوى ده من غير فيديو، فحلّ الواجب هو اللي بيفتح المستوى اللي بعده.';
          box0.parentNode.insertBefore(p0, box0.nextSibling);
        }
      }
      return;
    }
    var note = document.createElement('p');
    note.className = 'dl-note vid-note';
    note.setAttribute('aria-live', 'polite');
    v.parentNode.insertBefore(note, v.nextSibling);

    var st = read(n);
    if (typeof st.w !== 'number') st.w = 0;
    if (typeof st.m !== 'number') st.m = 0;
    var last = null, lastSave = 0, done = window.BM_videoDone(n), marking = false;

    function pct() {
      var d = v.duration || 0;
      if (!d) return 0;
      return Math.min(100, Math.round((st.w / d) * 100));
    }
    function paint() {
      if (done) {
        note.textContent = '✓ خلصت الفيديو. لو حليت الواجب كمان، المستوى اللي بعده بيفتح.';
        return;
      }
      var d = v.duration || 0;
      if (!d) { note.textContent = 'لازم تتفرج على الفيديو لآخره + تحل الواجب عشان المستوى اللي بعده يفتح.'; return; }
      note.textContent = 'اتفرجت ' + arNum(pct()) + '٪ من الفيديو. المستوى اللي بعده بيفتح لما تخلصه لآخره وتحل الواجب.';
    }
    function save(force) {
      var now = Date.now();
      if (!force && now - lastSave < 2000) return;
      lastSave = now;
      set(POS + n, JSON.stringify({ w: Math.round(st.w * 10) / 10, m: Math.round(st.m * 10) / 10 }));
    }
    function markDone() {
      if (done || marking) return;
      marking = true;
      var send = window.BM_marks ? window.BM_marks.markVideo(n) : Promise.resolve({ ok: false });
      send.then(function (r) {
        marking = false;
        if (!r || !r.ok) {
          note.textContent = 'خلصت الفيديو، بس مش قادرين نسجّله على حسابك دلوقتي. اتأكد إنك مسجل دخول ومن النت، واضغط تحديث للصفحة.';
          return;
        }
        done = true;
        save(true);
        paint();
        try { window.dispatchEvent(new CustomEvent('bm-video-done', { detail: { lesson: n } })); } catch (e) {}
      });
    }
    function tick() {
      var t = v.currentTime || 0, d = v.duration || 0;
      if (t > st.m) st.m = t;
      if (last !== null && !v.paused && !v.seeking) {
        var delta = t - last;
        if (delta > 0 && delta < 2.5) st.w = st.w + delta;
      }
      last = t;
      if (!done && d && st.m >= d - 1.5 && st.w >= d * 0.85) markDone();
      paint();
      save(false);
    }
    v.addEventListener('loadedmetadata', paint);
    v.addEventListener('playing', function () { last = v.currentTime || 0; paint(); });
    v.addEventListener('pause', function () { save(true); });
    v.addEventListener('seeking', function () { last = v.currentTime || 0; });
    v.addEventListener('timeupdate', tick);
    v.addEventListener('ended', function () { last = null; tick(); save(true); if (!done) paint(); });
    window.addEventListener('pagehide', function () { save(true); });
    document.addEventListener('bm-marks-loaded', function () {
      var s1 = serverDone(n);
      if (s1 !== done) { done = s1; paint(); }
    });
    paint();
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(boot, 0);
  else document.addEventListener('DOMContentLoaded', boot);
})();"""

def write_video_gate():
    """قايمة مستويات الفيديو من ملفات media نفسها (ep1..ep35, ep201..ep216,
    و<كود الكورس>-NN لكل الكورسات). الكورسات الجديدة (ai/mob/cld/gam/dbs/adv)
    كانت ناقصة هنا، فشرط «اتفرج على الفيديو» ماكانش شغال فيها."""
    bases = {'da': 100, 'ht': 300, 'sec': 400, 'art': 500, 'vid': 600,
             'ai': 700, 'mob': 800, 'cld': 900, 'gam': 1000, 'dbs': 1100, 'adv': 1200}
    levels = set()
    for f in os.listdir(OUT + 'media'):
        m = re.match(r'^ep(\d+)(?:-marked)?\.mp4$', f)
        if m:
            levels.add(int(m.group(1)))
            continue
        m = re.match(r'^(da|ht|sec|art|vid|ai|mob|cld|gam|dbs|adv)-(\d+)(?:-marked)?\.mp4$', f)
        if m:
            levels.add(bases[m.group(1)] + int(m.group(2)))
    levels = sorted(levels)
    txt = 'window.BM_VIDEO_LEVELS = ' + json.dumps(levels) + ';\n' + VIDEO_GATE_JS
    open(OUT + 'video-gate.js', 'w', encoding='utf-8').write(txt)
    print('video-gate.js ok', len(levels))

def TAIL(extra=''):
    return TAIL_T.replace('{extra}', extra)

LESSON_SCRIPTS = ('<script src="course-data.js?v=5"></script>\n'
                  '<script src="coursework.js?v=2"></script>\n')

SITE_HEADER = """<header class="mk-top">
  <div class="mk-in">
    {back}
    <details class="drawer mk-menu"><summary class="burger" aria-label="القائمة">☰</summary><nav class="drawer-panel">{menu}</nav></details>
    <div class="mk-logo"><a href="index.html" aria-label="برمجة في دقيقة — الصفحة الأولى"><img src="assets/mock/logo.webp" alt="برمجة في دقيقة by Omar Hani" width="190" height="52"></a><span class="mk-coach"><i>المدرب</i><b>عمر هاني</b></span></div>
    <button class="mk-user user-chip" id="authBtn" type="button"><span class="mk-av"><img src="assets/mock/avatar.png" alt="" width="44" height="44" id="mkAv"></span><span class="mk-ut"><small id="mkHi">أهلاً بك</small><b id="authName">دخول بجوجل</b><em id="mkLevel" hidden></em></span></button>
    <a class="mk-app" href="{app_url}" download aria-label="حمّل برنامج برمجة في دقيقة على الموبايل" title="حمّل البرنامج على الموبايل"><span class="mk-app-ic" aria-hidden="true">⬇</span><span class="mk-app-tx">حمّل البرنامج</span></a>
    <a class="mk-pts" href="profile.html" aria-label="النقاط الحالية"><img src="assets/mock/trophy.webp" alt="" width="30" height="32"><span><small>النقاط الحالية</small><b id="mkPts">—</b></span></a>
  </div>
</header>
"""

LESSON_HEADER = """<header class="lbar">
  <div class="lbar-in">
    <a class="lbar-back" href="lessons.html" aria-label="كل دروس الكورس">☰ الدروس</a>
    <div class="lbar-mid">
      <a class="lbar-course" href="lessons.html">\u0628\u0627\u064a\u062b\u0648\u0646 \u0645\u0646 \u0627\u0644\u0635\u0641\u0631</a>
      <span class="lbar-pos">{pos}</span>
    </div>
    <a class="lbar-courses" href="courses.html">\u0627\u0644\u0643\u0648\u0631\u0633\u0627\u062a</a>
    <button class="icon-btn lbar-auth" id="authBtn" type="button">\u062f\u062e\u0648\u0644 \u0628\u062c\u0648\u062c\u0644</button>
  </div>
</header>"""

def nav_html(cur):
    items = [('index.html', 'الرئيسية', '🏠'), ('courses.html', 'الكورسات', '🎓'),
             ('lessons.html', 'الدروس', '📚'), ('mailto:' + MAIL, 'تواصل معنا', '💬')]
    out = []
    for href, label, icon in items:
        on = ' on' if (cur is None and href == 'index.html') else ''
        out.append('<a class="nav-pill%s" href="%s"><span class="ni">%s</span>%s</a>' % (on, href, icon, label))
    return ''.join(out)

APP_URL = 'https://wird-omar-app.github.io/tareeqak/barmaga.apk'

def site_header(cur=None, back=''):
    return SITE_HEADER.format(back=back, nav=nav_html(cur), app_url=APP_URL,
                              menu=menu_html(cur if cur is not None else 0))

def lesson_header(n):
    back = '<a class="back" href="lessons.html" aria-label="كل الدروس">&#8592;</a>'
    return site_header(n, back=back)

MENU_HTML = '\n'.join([
    '        <a href="index.html"><span class="n">\U0001F3E0</span><span>\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629</span></a>',
    '        <a href="courses.html"><span class="n">\U0001F393</span><span>\u0627\u0644\u0643\u0648\u0631\u0633\u0627\u062a</span></a>',
    '        <a href="my-courses.html"><span class="n">\U0001F4DA</span><span>\u062f\u0631\u0648\u0633\u064a</span></a>',
    '        <a href="favorites.html"><span class="n">\u2605</span><span>\u0627\u0644\u0645\u0641\u0636\u0644\u0629</span></a>',
    '        <a href="tools.html"><span class="n">\u2318</span><span>\u0623\u062f\u0648\u0627\u062a \u0627\u0644\u0645\u0628\u0631\u0645\u062c</span></a>',
    '        <a href="settings.html"><span class="n">\u2699\ufe0f</span><span>\u0627\u0644\u0625\u0639\u062f\u0627\u062f\u0627\u062a</span></a>',
])

def menu_html(cur):
    # the top menu and the bottom tab bar carry the same five destinations, in the same order
    return MENU_HTML


def track_html():
    rows = []
    for L in LESSONS:
        rows.append(
            '    <li><a href="%s" data-lesson="%d"><span class="tn">%s</span>'
            '<span class="tt"><b>%s</b><small>دقيقة واحدة · بايثون من الصفر</small></span>'
            '<span class="go">ابدأ الدرس</span></a></li>'
            % (L['file'], L['n'], num(L['n']), esc(L['short'])))
    return '\n'.join(rows)


# عدد الكورسات وصفحات الدروس الحقيقية على الموقع (بيتحسب من الملفات نفسها)
COURSE_PAGES = (
    ('python',   r'lesson-(\d+)\.html$'),
    ('data',     r'da-(\d+)\.html$'),
    ('exp',      r'exp-(\d+)\.html$'),
    ('html',     r'ht-(\d+)\.html$'),
    ('security', r'sec-(\d+)\.html$'),
    ('art',      r'art-(\d+)\.html$'),
    ('video',    r'vid-(\d+)\.html$'),
    ('ai',       r'ai-(\d+)\.html$'),
    ('mobile',   r'mob-(\d+)\.html$'),
    ('cloud',    r'cld-(\d+)\.html$'),
    ('games',    r'gam-(\d+)\.html$'),
    ('db',       r'dbs-(\d+)\.html$'),
    ('secadv',   r'adv-(\d+)\.html$'),
)


# الكورسات اللي بتطلع شهادة — مطابق لـ bm_cert_issue في الداتابيز (الـ١٣ كلهم عندهم امتحان نهائي)
CERT_COURSES = ('python', 'data', 'html', 'security', 'art', 'video', 'exp',
                'ai', 'mobile', 'cloud', 'games', 'db', 'secadv')


def page_counts():
    """(عدد الكورسات اللي ليها صفحات دروس، إجمالي صفحات الدروس) من مجلد الموقع."""
    files = os.listdir(OUT)
    courses = lessons = 0
    for _cid, pat in COURSE_PAGES:
        rx = re.compile(pat)
        k = sum(1 for f in files if rx.match(f))
        if k:
            courses += 1
            lessons += k
    return courses, lessons


STATS_FILL_JS = """<script>
/* أرقام الصفحة الرئيسية بتتحسب من بيانات الكورسات نفسها (progress.js)،
   مش أرقام ثابتة في الـHTML. الرقم المكتوب في الصفحة احتياطي لو الجافاسكريبت وقف. */
(function () {
  var AR = '\\u0660\\u0661\\u0662\\u0663\\u0664\\u0665\\u0666\\u0667\\u0668\\u0669';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  var tries = 0;
  function fill() {
    var C = window.BM_COURSES;
    if (!C || !C.length) { if (++tries < 40) setTimeout(fill, 150); return; }
    var courses = 0, lessons = 0;
    C.forEach(function (c) {
      var n = (parseInt(c.to, 10) - parseInt(c.from, 10)) + 1;
      if (n > 0) { courses++; lessons += n; }
    });
    var a = document.getElementById('statCourses');
    var b = document.getElementById('statLessons');
    var d = document.getElementById('statCerts');
    if (a) a.textContent = ar(courses);
    if (b) b.textContent = ar(lessons);
    if (d) d.textContent = ar(C.filter(function (c) { return c.cert; }).length);
  }
  window.BM_fillStats = fill;
  fill();
})();
</script>
"""

COURSES = [
    {'id': 'python', 'title': 'بايثون من الصفر', 'levels': 35,
     'desc': 'من أول print لحد المشاريع. كل درس: فيديو دقيقة، شرح بالمصري، محرّر، تدريبات، وكويز.',
     'status': 'live', 'href': 'lessons.html', 'cert': 'certificate.html'},
    {'id': 'data', 'title': 'تحليل البيانات', 'levels': 30,
     'desc': 'من السؤال والقرار لحد الرسوم والتقرير، مستوى ورا مستوى.',
     'status': 'live', 'href': 'data.html', 'cert': 'da-certificate.html'},
    {'id': 'exp', 'title': 'بناء الخبرات', 'levels': 16,
     'desc': 'مسار عملي: مشروع صغير كل مستوى، ومراجعة مكتوبة من الفريق.',
     'status': 'live', 'href': 'exp.html', 'cert': None},
    {'id': 'html', 'title': 'HTML وCSS', 'levels': 30,
     'desc': 'من أول وسم لحد صفحة كاملة. محرّر ومعاينة مباشرة في كل مستوى.',
     'status': 'live', 'href': 'html.html', 'cert': 'ht-certificate.html'},
    {'id': 'security', 'title': 'الأمن السيبراني', 'levels': 30,
     'desc': 'أساسيات الحماية للمبرمج: كلمات السر، التشفير، الشبكات، وأشهر الثغرات.',
     'status': 'live', 'href': 'security.html', 'cert': 'sec-certificate.html'},
    {'id': 'art', 'title': 'الرسم الرقمي', 'levels': 30,
     'desc': 'من أول خط لحد لوحة كاملة: الطبقات، الألوان، والظل والنور بأدوات مجانية.',
     'status': 'live', 'href': 'art.html', 'cert': 'art-certificate.html'},
    {'id': 'video', 'title': 'مونتاج الفيديو', 'levels': 30,
     'desc': 'من أول قصة لحد فيديو جاهز للنشر: القص، الصوت، الألوان، والتسليم.',
     'status': 'live', 'href': 'video.html', 'cert': 'vid-certificate.html'},
]

def course_card(c):
    if c['status'] == 'live':
        lv = c.get('levels') or len(LESSONS)
        meta = '%s \u062f\u0631\u0648\u0633 \u00b7 \u0645\u062a\u0627\u062d \u062f\u0644\u0648\u0642\u062a\u064a' % num(len(LESSONS))
        return ('    <li class="course live"><a href="%s"><span class="c-badge">\u0645\u062a\u0627\u062d</span>'
                '<b>%s</b><small>%s</small><span class="c-lv">\U0001F4DA %s \u0645\u0633\u062a\u0648\u0649</span><span class="c-meta">%s</span><span class="c-go">\u0627\u0628\u062f\u0623 \u0627\u0644\u0643\u0648\u0631\u0633 \u2190</span></a></li>'
                % (c['href'], c['title'], c['desc'], num(lv), meta))
    return ('    <li class="course soon"><span class="c-badge soon">\u0642\u0631\u064a\u0628\u064b\u0627</span>'
            '<b>%s</b><small>%s</small></li>' % (c['title'], c['desc']))

def courses_strip():
    soon = ' \u00b7 '.join(c['title'] for c in COURSES if c['status'] != 'live')
    if not soon:
        return ''
    return ('    <p class="more-courses">\u0639\u0644\u0649 \u0627\u0644\u0645\u0648\u0642\u0639 \u0643\u0645\u0627\u0646: ' + soon +
            ' \u2014 <a href="courses.html">\u0634\u0648\u0641 \u0643\u0644 \u0627\u0644\u0643\u0648\u0631\u0633\u0627\u062a</a></p>')

SITE_URL = 'https://wird-omar-app.github.io/barmaga-minute/'

def ld(obj):
    return '<script type="application/ld+json">' + json.dumps(obj, ensure_ascii=False, separators=(',', ':')) + '</script>\n'

def ld_course(cid, name, desc, page, levels):
    return {"@context": "https://schema.org", "@type": "Course",
            "name": name, "description": desc,
            "url": SITE_URL + page,
            "inLanguage": "ar",
            "isAccessibleForFree": True,
            "provider": {"@type": "Organization", "name": "\u0628\u0631\u0645\u062c\u0629 \u0641\u064a \u062f\u0642\u064a\u0642\u0629",
                          "url": SITE_URL},
            "hasCourseInstance": {"@type": "CourseInstance", "courseMode": "online"},
            "offers": {"@type": "Offer", "category": "Free", "price": 0,
                        "priceCurrency": "EGP", "availability": "https://schema.org/InStock",
                        "url": SITE_URL + page}}

def ld_site():
    return {"@context": "https://schema.org", "@type": "WebSite",
            "name": "\u0628\u0631\u0645\u062c\u0629 \u0641\u064a \u062f\u0642\u064a\u0642\u0629", "url": SITE_URL, "inLanguage": "ar",
            "publisher": {"@type": "Organization", "name": "\u0628\u0631\u0645\u062c\u0629 \u0641\u064a \u062f\u0642\u064a\u0642\u0629", "url": SITE_URL}}

def _courses_page_old():
    title = '\u0627\u0644\u0643\u0648\u0631\u0633\u0627\u062a \u2014 \u0628\u0631\u0645\u062c \u0641\u064a \u062f\u0642\u064a\u0642\u0629'
    desc = '\u0643\u0644 \u0627\u0644\u0643\u0648\u0631\u0633\u0627\u062a \u0639\u0644\u0649 \u0627\u0644\u0645\u0648\u0642\u0639\u060c \u0648\u0627\u0644\u062f\u0631\u0648\u0633 \u0628\u062a\u0631\u062a\u064a\u0628\u0647\u0627.'
    parts = [HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/', header=site_header(0, back='<a class="back" href="index.html" aria-label="\u0627\u0644\u0631\u0626\u064a\u0633\u064a\u0629">&#8592;</a>'), lesson=0, total=len(LESSONS), need=0)]
    parts.append('  <section class="hero small">\n    <p class="kick">\u0643\u0648\u0631\u0633\u0627\u062a \u0645\u062c\u0627\u0646\u064a\u0629 \u00b7 \u0628\u0627\u0644\u0645\u0635\u0631\u064a</p>\n    <h1>\u0627\u0644\u0643\u0648\u0631\u0633\u0627\u062a</h1>\n')
    parts.append('    <p class="lede">\u0643\u0644 \u0643\u0648\u0631\u0633 \u0628\u062a\u0631\u062a\u064a\u0628\u0647: \u062f\u0631\u0633 \u0648\u0631\u0627 \u062f\u0631\u0633\u060c \u0648\u0645\u0634 \u0628\u064a\u0641\u062a\u062d \u0627\u0644\u062f\u0631\u0633 \u0627\u0644\u0644\u064a \u0628\u0639\u062f\u0647 \u063a\u064a\u0631 \u0644\u0645\u0627 \u062a\u062e\u0644\u0651\u0635 \u0627\u0644\u0644\u064a \u0642\u0628\u0644\u0647 \u0648\u062a\u0639\u062f\u0651\u064a \u0643\u0648\u064a\u0632\u0647. \u0643\u0644 \u062f\u0631\u0633 \u062f\u0642\u064a\u0642\u0629\u060c \u0648\u0645\u062c\u0627\u0646\u064a \u062a\u0645\u0627\u0645\u064b\u0627.</p>\n  </section>\n')
    parts.append(ld({"@context": "https://schema.org", "@type": "ItemList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "item": ld_course('python', '\u0628\u0627\u064a\u062b\u0648\u0646 \u0645\u0646 \u0627\u0644\u0635\u0641\u0631',
            '\u0643\u0648\u0631\u0633 \u0628\u0627\u064a\u062b\u0648\u0646 \u0628\u0627\u0644\u0639\u0631\u0628\u064a \u0627\u0644\u0645\u0635\u0631\u064a \u0645\u0646 \u0627\u0644\u0635\u0641\u0631: %s \u0645\u0633\u062a\u0648\u0649\u060c \u0643\u0644 \u0645\u0633\u062a\u0648\u0649 \u0641\u064a\u0647 \u0641\u064a\u062f\u064a\u0648 \u0648\u0634\u0631\u062d \u0648\u062a\u062f\u0631\u064a\u0628\u0627\u062a \u0648\u0648\u0627\u062c\u0628 \u0648\u0643\u0648\u064a\u0632.' % num(len(LESSONS)),
            'lessons.html', len(LESSONS))},
        {"@type": "ListItem", "position": 2, "item": ld_course('data', '\u062a\u062d\u0644\u064a\u0644 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a \u0645\u0646 \u0627\u0644\u0635\u0641\u0631',
            '\u0643\u0648\u0631\u0633 \u062a\u062d\u0644\u064a\u0644 \u0628\u064a\u0627\u0646\u0627\u062a \u0645\u0646 \u0627\u0644\u0635\u0641\u0631: \u0627\u0644\u0625\u062d\u0635\u0627\u0621 \u0648\u0627\u0644\u062a\u0646\u0638\u064a\u0641 \u0648 Excel \u0648 SQL \u0648 Power BI \u0648\u0628\u0627\u064a\u062b\u0648\u0646.',
            'data.html', 14)},
    ]}) + '\n')
    _pd = path_data()
    if _pd:
        parts.append(path_section_html(_pd, with_head=True))
        parts.append('  <div class="hh-head"><h2>\u0642\u0631\u064a\u0628\u064b\u0627</h2></div>\n')
        parts.append(soon_cards_html())
    else:
        parts.append(hh_cards_html())
    parts.append(TAIL())
    return ''.join(parts)


SVG_PLAY = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.500z"/></svg>'
SVG_INFO = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20zm1 15h-2v-6h2zm0-8h-2V7h2z"/></svg>'
SVG_HEART = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 10c0 5.800-8 11-8 11z"/></svg>'
SVG_SEARCH = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.500" cy="10.500" r="6.500"/><path d="m20 20-4.800-4.800"/></svg>'
SVG_STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 2 3 6.500 7 .8-5.200 4.800 1.400 7L12 17.600 5.800 21l1.400-7L2 9.300l7-.8z"/></svg>'

def mk_course_card(c):
    live = c['live']
    cls = 'mk-c ' + ('am' if c.get('amber') else 'ok') if live else 'mk-c soon'
    chip = ('<span class="mk-chip %s">%s%s</span>' % ('am' if c.get('amber') else 'ok', 'متاح', ' ✓')) if live else '<span class="mk-chip soonc">قريباً 🕒</span>'
    btn = ('<span class="mk-btn" data-start>%s<b>ابدأ الكورس</b></span>' % SVG_PLAY) if live else ('<span class="mk-btn">%s<b>اعرف المزيد</b></span>' % SVG_INFO)
    body = ('<div class="top"><span class="art"><img src="assets/mock/%s.webp" alt="" loading="lazy"></span>'
            '<div class="tx"><h3>%s</h3><p>%s</p></div></div>' % (c['art'], c['title'], c['desc']))
    meter = ('<div class="mk-meter"><span class="mk-bar"><i data-bar="%s"></i></span><span class="mk-cnt">درس<b>%s</b></span></div>'
             % (c['id'] if live else '', num(c['n'])))
    row = '<div class="mk-cta-row">%s<span class="mk-chev">‹</span></div>' % btn
    inner = chip + body + meter + row
    if live:
        fav = '<button class="mk-fav" type="button" data-fav="%s" data-title="%s" aria-label="المفضلة">%s</button>' % (c['href'], esc(c['title']), SVG_HEART)
        return '<div class="%s" data-course="%s">%s<a class="mk-cover" href="%s" aria-label="%s" style="position:absolute;inset:0;z-index:1"></a>%s</div>' % (cls, c['id'], fav, c['href'], esc(c['title']), inner)
    return '<div class="%s mk-soon" data-soon="1" tabindex="0" role="button">%s</div>' % (cls, inner)

def mk_courses():
    n_exp = len([f for f in os.listdir(OUT) if re.match(r'exp-\d+\.html$', f)]) or 16
    return [
      {'id':'data','title':'تحليل البيانات','desc':'اكتشف أسرار البيانات وانقلها إلى معلومات','live':True,'amber':True,'art':'c-data','n':da_count() or 14,'href':'data.html'},
      {'id':'python','title':'بايثون من الصفر','desc':'ابدأ رحلتك في عالم البرمجة مع بايثون','live':True,'art':'c-py','n':len(LESSONS),'href':'lessons.html'},
      {'id':'video','title':'مونتاج الفيديو','desc':'حول أفكارك إلى مقاطع مبهرة','live':True,'art':'c-clap','n':30,'href':'video.html'},
      {'id':'htmlcss','title':'HTML و CSS','desc':'صمم صفحات ويب باحترافية','live':True,'art':'c-htmlcss','n':30,'href':'html.html'},
      {'id':'security','title':'الأمن السيبراني','desc':'احم نفسك في العالم الرقمي','live':True,'art':'c-shield','n':30,'href':'security.html'},
      {'id':'art','title':'الرسم الرقمي','desc':'أبدع في عالم الرسم الرقمي','live':True,'art':'c-tablet','n':30,'href':'art.html'},
    ], n_exp

def hero_slider():
    """Slider: slide 1 is the mock banner itself, the rest use the same look and real counts."""
    cards, n_exp = mk_courses()
    art = {'py': ('assets/mock/py-big.webp', ''), 'data': ('assets/mock/c-data.webp', ''),
           'exp': ('assets/art/exp-steps.svg', ''), 'cert': ('cert-mock.jpg', ' sl-doc')}
    slides = [
      ('lessons.html', None, None, None, None, '\u062a\u0639\u0644\u0645 \u0627\u0644\u0628\u0631\u0645\u062c\u0629 \u0628\u0633\u0647\u0648\u0644\u0629 \u0641\u064a \u062f\u0642\u064a\u0642\u0629 \u0648\u0627\u062d\u062f\u0629 \u0641\u0642\u0637!'),
      ('lessons.html', 'py', '\u0628\u0627\u064a\u062b\u0648\u0646 \u0645\u0646 \u0627\u0644\u0635\u0641\u0631',
       '%s \u062f\u0631\u0633 \u00b7 \u0645\u0646 \u0623\u0648\u0644 \u0633\u0637\u0631 \u0643\u0648\u062f \u0644\u0644\u0627\u0645\u062a\u062d\u0627\u0646 \u0627\u0644\u0646\u0647\u0627\u0626\u064a' % num(len(LESSONS)),
       '\u0627\u0628\u062f\u0623 \u0627\u0644\u0622\u0646'),
      ('data.html', 'data', '\u062a\u062d\u0644\u064a\u0644 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a \u0645\u0646 \u0627\u0644\u0635\u0641\u0631',
       '%s \u0645\u0633\u062a\u0648\u0649 \u00b7 \u0645\u0633\u0627\u0631 \u0644\u0648\u062d\u062f\u0647' % num(da_count()),
       '\u0627\u0628\u062f\u0623 \u0627\u0644\u0643\u0648\u0631\u0633'),
      ('exp.html', 'exp', '\u0628\u0646\u0627\u0621 \u0627\u0644\u062e\u0628\u0631\u0627\u062a',
       '%s \u062f\u0631\u0633 \u00b7 \u0645\u0634\u0631\u0648\u0639 \u0646\u0647\u0627\u0626\u064a \u0628\u064a\u062a\u0633\u0644\u0651\u0645 \u0648\u064a\u062a\u0635\u062d\u062d' % num(n_exp),
       '\u0627\u0628\u062f\u0623 \u0627\u0644\u0643\u0648\u0631\u0633'),
      ('certificate.html', 'cert', '\u0634\u0647\u0627\u062f\u0629 \u0627\u0644\u0625\u062a\u0645\u0627\u0645',
       '\u0627\u0645\u062a\u062d\u0627\u0646 \u0662\u0660 \u0633\u0624\u0627\u0644 \u00b7 \u0627\u0644\u0646\u062c\u0627\u062d \u0661\u0665 \u0645\u0646 \u0662\u0660 \u00b7 \u0627\u0644\u0634\u0647\u0627\u062f\u0629 \u0628\u0639\u062f \u0627\u0644\u0646\u062c\u0627\u062d',
       '\u0634\u0648\u0641 \u0627\u0644\u0634\u0647\u0627\u062f\u0629'),
    ]
    out = ['<section class="mk-hero mk-slider" id="mkHero" aria-roledescription="carousel" aria-label="\u0628\u0631\u0645\u062c\u0629 \u0641\u064a \u062f\u0642\u064a\u0642\u0629">\n',
           '  <h1 class="sr">\u062a\u0639\u0644\u0645 \u0627\u0644\u0628\u0631\u0645\u062c\u0629 \u0628\u0633\u0647\u0648\u0644\u0629 \u0641\u064a \u062f\u0642\u064a\u0642\u0629 \u0648\u0627\u062d\u062f\u0629 \u0641\u0642\u0637!</h1>\n',
           '  <div class="mk-slides">\n']
    for i, t in enumerate(slides):
        href, key = t[0], t[1]
        title, sub, cta = t[2], t[3], t[4]
        alt = t[5] if len(t) > 5 else ''
        on = ' on' if i == 0 else ''
        if key is None:
            out.append('    <a class="mk-sl mk-sl-banner%s" href="%s" aria-label="%s"><img src="assets/mock/banner-s1.webp" width="850" height="266" alt="%s"%s></a>\n'
                       % (on, href, alt, alt, ' fetchpriority="high"' if i == 0 else ''))
        else:
            if key == 'cert':
                out.append('    <a class="mk-sl mk-sl-c mk-sl-doc%s" href="%s"><img class="sl-doc" src="cert-mock.jpg" alt=""><span class="sl-tx"><b>%s</b><i>%s</i><span class="sl-cta">%s</span></span></a>\n'
                           % (on, href, title, sub, cta))
            else:
                out.append('    <a class="mk-sl mk-sl-c%s" href="%s" style="--art:url(\'%s\')"><span class="sl-tx"><b>%s</b><i>%s</i><span class="sl-cta">%s</span></span></a>\n'
                           % (on, href, art[key][0], title, sub, cta))
    out.append('  </div>\n')
    out.append('  <div class="mk-dots" role="tablist" aria-label="\u0634\u0631\u0627\u0626\u062d">')
    for i in range(len(slides)):
        out.append('<button type="button" role="tab" aria-label="%s"%s></button>'
                   % (num(i + 1), ' class="on" aria-selected="true"' if i == 0 else ' aria-selected="false"'))
    out.append('</div>\n</section>\n')
    return ''.join(out)

def courses_page():
    import re as _re
    title = 'الكورسات — برمجة في دقيقة'
    desc = 'كل الكورسات على الموقع، والدروس بترتيبها.'
    cards, n_exp = mk_courses()
    html = ''.join(mk_course_card(c) for c in cards)
    exp_card = ('<div class="mk-c am mk-wide" data-course="exp"><span class="mk-chip ok">متاح ✓</span>'
      '<button class="mk-fav" type="button" data-fav="exp.html" data-title="بناء الخبرات" aria-label="المفضلة">%s</button>'
      '<a class="mk-cover" href="exp.html" aria-label="بناء الخبرات" style="position:absolute;inset:0;z-index:1"></a>'
      '<div class="top"><span class="art"><img src="assets/art/exp-steps.svg" alt=""></span><div class="tx"><h3>بناء الخبرات</h3>'
      '<p>كل مستوى قطعة في مشروع، ومشروع نهائي بيتسلّم ويتصحح.</p></div></div>'
      '<div class="mk-meter"><span class="mk-bar"><i data-bar="exp"></i></span><span class="mk-cnt">درس<b>%s</b></span></div>'
      '<div class="mk-cta-row"><span class="mk-btn" data-start>%s<b>ابدأ الكورس</b></span><span class="mk-chev">‹</span></div></div>') % (SVG_HEART, num(n_exp), SVG_PLAY)
    parts = [HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=site_header(0), lesson=0, total=len(LESSONS), need=0)]
    parts.append('<div class="mk-wrap" id="mkCourses">\n')
    parts.append(hero_slider())
    parts.append('<form class="mk-search" id="mkSearch" role="search" onsubmit="return false"><span class="lead">%s</span><input id="mkQ" type="search" placeholder="ابحث عن كورس أو درس..." autocomplete="off" aria-label="ابحث عن كورس أو درس"><button type="submit" aria-label="بحث">%s</button></form>\n' % ('', SVG_SEARCH))
    parts.append('<div class="mk-res" id="mkRes" role="listbox"></div>\n')
    parts.append('<div class="mk-h"><h2>%s كورساتنا</h2></div>\n' % SVG_STAR)
    parts.append('<div class="mk-grid" id="mkGrid">%s%s</div>\n' % (html, exp_card))
    parts.append('<a class="mk-banner" href="lesson-01.html"><img src="assets/mock/cta.webp" alt=""><span class="bt"><b>ابدأ الآن وتحدَّ نفسك!</b><span>تعلم .. تدرب .. حقق المزيد من الإنجازات</span></span><img src="assets/mock/cup.webp" alt=""></a>\n')
    parts.append('</div>\n')
    parts.append(ld({"@context": "https://schema.org", "@type": "ItemList", "itemListElement": [
        {"@type": "ListItem", "position": 1, "item": ld_course('python', 'بايثون من الصفر', 'كورس بايثون بالعربي المصري من الصفر.', 'lessons.html', len(LESSONS))},
        {"@type": "ListItem", "position": 2, "item": ld_course('data', 'تحليل البيانات من الصفر', 'كورس تحليل بيانات من الصفر.', 'data.html', da_count() or 14)}]}) + '\n')
    parts.append(TAIL('<script src="search-index.js?v=1"></script>\n<script src="courses-ui.js?v=3"></script>\n<script src="hero-slider.js?v=1"></script>\n'))
    return ''.join(parts)

def hero_html():
    tpl = open(SRC + '/hero_tpl.html', encoding='utf-8').read()
    cards = '\n'.join(course_card(c) for c in COURSES)
    live = sum(1 for c in COURSES if c['status'] == 'live')
    lv_total = sum((c.get('levels') or 0) for c in COURSES if c['status'] == 'live')
    stats = ('<span><b>%s</b> \u0643\u0648\u0631\u0633\u0627\u062a</span>'
             '<span><b>%s</b> \u0643\u0648\u0631\u0633 \u0645تاح \u062f\u0644\u0648\u0642\u062a\u064a</span>'
             '<span><b>%s</b> \u0645\u0633\u062a\u0648\u0649 \u062c\u0627هز</span>'
             % (num(len(COURSES)), num(live), num(lv_total)))
    return (tpl.replace('{track}', track_html())
               .replace('{cards}', cards)
               .replace('{stats}', stats))

def quiz_html(n, quiz=None):
    qs = (quiz if quiz is not None else QUIZ).get(n) or []
    if not qs:
        return ''
    out = ['  <section class="quiz" data-lesson="%d">\n' % n]
    out.append('    <h2>كويز الدرس</h2>\n')
    out.append('    <p class="quiz-intro">%s سؤال اختيار من متعدد. لو غلطت، اقرأ التفسير وجرّب تاني.</p>\n' % num(len(qs)))
    out.append('    <ol class="q-list">\n')
    for qi, q in enumerate(qs):
        out.append('      <li class="q" data-a="%d">\n' % q['a'])
        out.append('        <p class="q-t">%s</p>\n' % esc(q['q']))
        out.append('        <div class="q-opts">\n')
        for oi, opt in enumerate(q['opts']):
            out.append('          <label><input type="radio" name="q%d-%d" value="%d"><span>%s</span></label>\n' % (n, qi, oi, esc(opt)))
        out.append('        </div>\n')
        out.append('        <p class="q-why" hidden>%s</p>\n' % esc(q['why']))
        out.append('      </li>\n')
    out.append('    </ol>\n')
    out.append('    <div class="row"><button class="btn primary quiz-submit" type="button">صحّح الكويز</button></div>\n')
    out.append('    <div class="feedback quiz-fb" aria-live="polite"></div>\n')
    out.append('  </section>\n')
    return ''.join(out)

def side_html(n):
    total = len(LESSONS)
    out = ['  <aside class="side" id="side">\n    <div class="side-card">\n']
    out.append('      <div class="side-head"><div class="sh-tx"><b>محتوى الكورس</b><small>بايثون من الصفر</small></div><img class="sh-logo" src="assets/python-logo.svg" alt="" width="34" height="34"></div>\n')
    out.append('      <div class="side-meta"><span id="sideCount">الدرس %s من %s</span><span class="side-pct" id="sidePct">٠٪</span></div>\n' % (num(n), num(total)))
    out.append('      <div class="side-bar"><span id="sideFill"></span></div>\n')
    out.append('      <nav class="side-list">\n')
    for L in LESSONS:
        cls = ' on' if L['n'] == n else ''
        if L['n'] == n:
            mark = '<span class="sl play">▶</span>'
        elif L['n'] > n:
            mark = '<span class="sl lock">🔒</span>'
        else:
            mark = '<span class="sl"></span>'
        out.append('        <a href="%s" data-lesson="%d" class="%s">%s<span class="sn">%s</span><span class="st">%s</span></a>\n'
                   % (L['file'], L['n'], cls.strip(), mark, num(L['n']), esc(L['short'])))
    out.append('        <a class="side-exam" href="exam.html"><span class="sl"></span><span class="sn">🏁</span><span class="st">الامتحان النهائي</span></a>\n')
    out.append('      </nav>\n    </div>\n  </aside>\n')
    return ''.join(out)

ROBOT = '<img class="lc-bot" src="assets/art/robot.svg" alt="" width="34" height="37">'

def cardify_read(html_txt):
    s = html_txt or ''
    m = re.search(r'<section class="read">(.*)</section>\s*$', s, re.S)
    inner = m.group(1) if m else s
    items = []
    for mm in re.finditer(r'<(p|h3|ul|ol|pre)\b([^>]*)>(.*?)</\1>', inner, re.S):
        items.append((mm.group(1), mm.group(2), mm.group(0), mm.group(3)))
    parts = []
    buf = []

    def flush():
        if not buf:
            return
        head = None
        out = []
        for tag, attrs, whole, body in buf:
            if head is None and tag == 'h3':
                head = re.sub(r'<[^>]+>', '', body).strip()
                continue
            out.append(whole)
        parts.append(lcard('\U0001F4D6', head or '\u0627\u0644\u0634\u0631\u062d', ''.join(out)))
        del buf[:]

    for tag, attrs, whole, body in items:
        if tag == 'pre':
            flush()
            bad = 'bad' in attrs
            parts.append(lcard('\u26a0\ufe0f' if bad else '\U0001F9EA',
                               '\u0627\u0644\u062e\u0637\u0623 \u0627\u0644\u0645\u062a\u0648\u0642\u0639' if bad else '\u0645\u062b\u0627\u0644 \u0639\u0645\u0644\u064a',
                               whole, 'cc' + (' bad' if bad else '')))
        else:
            buf.append((tag, attrs, whole, body))
    flush()
    return ''.join(parts)

def lcard(icon, head, body, cls=''):
    return ('  <section class="lcard %s"><div class="lcard-head"><span class="lc-ic">%s</span><b>%s</b></div>'
            '<div class="lcard-body">%s</div></section>\n' % (cls, icon, esc(head), body))

def page(L):
    n = L['n']
    prev = LESSONS[n-2] if n > 1 else None
    nxt = LESSONS[n] if n < len(LESSONS) else None
    title = 'برمجة في دقيقة — الدرس %s: %s' % (num(n), L['title'])
    desc = L.get('desc') or 'درس %s في بايثون بالمصري: %s — شرح في دقيقة، فيديو، ومحرّر تجرّب فيه الكود بنفسك.' % (num(n), L['title'])
    lead = L.get('lede', '')
    body_items = L['body'] if 'body' in L else []
    if body_items and not isinstance(body_items[0], dict):
        lead = body_items[0]
        body_items = body_items[1:]
    elif body_items and isinstance(body_items[0], dict) and body_items[0].get('t') == 'p':
        lead = body_items[0].get('x', '')
        body_items = body_items[1:]
    parts = []
    parts.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/', header=lesson_header(n), lesson=n, total=len(LESSONS), need=1 if n >= 3 else 0))
    parts.append('  <div class="course-card"><img class="cc-logo" src="assets/python-logo.svg" alt="" width="46" height="46"><div class="cc-body"><b>بايثون من الصفر</b><span class="cc-badge">متاح الآن ✓</span><div class="cc-prog"><span id="ccFill"></span></div><div class="cc-meta"><span id="ccCount">الدرس %s من %s</span><span class="cc-chart">▮▮▮</span></div></div></div>\n' % (num(n), num(len(LESSONS))))
    parts.append('  <div class="crumb"><a class="bc" href="courses.html"><span class="bc-home">🏠</span><span>الكورسات</span><span class="bc-sep">‹</span><span>بايثون من الصفر</span><span class="bc-sep">‹</span><span class="bc-cur">الدرس %s</span></a><span class="pill done" id="donePill" hidden></span></div>\n' % num(n))
    parts.append('  <div class="lesson-wrap">\n  <div class="lesson-main">\n')
    parts.append('  <div id="gate" class="gate" hidden><p>الدرس ده محتاج تسجيل دخول بجوجل، عشان نتقدمك ونقاطك تتحفظ في حسابك. الدخول بأي حساب جوجل، ومجاني. الفيديو والشرح والمحرّرين والتحميل بيفتحوا بعد الدخول.</p><button class="btn g" id="gateSignIn" type="button">دخول بجوجل</button><a class="gate-priv" href="privacy.html">إيه اللي بنحفظه؟</a></div>\n')
    has_player = False
    if L.get('nofilm'):
        parts.append('  <div class="m-note">المستوى ده شرح مكتوب ومحرّر كود، من غير فيديو لسه.</div>\n')
    elif mp4_plays(OUT + 'media/ep%d-marked.mp4' % n) or os.path.exists(OUT + 'media/ep%d.mp4' % n):
        poster = (' poster="media/ep%d.jpg"' % n) if os.path.exists(OUT + 'media/ep%d.jpg' % n) else ''
        cap = '<div class="player-cap"><h1 class="lesson-h1">%s</h1>%s</div>' % (esc(L['title']), ('<p class="lesson-lede">%s</p>' % esc(lead)) if lead else '')
        marked = OUT + 'media/ep%d-marked.mp4' % n
        marked_ok = mp4_plays(marked)
        vsrc = 'media/ep%d-marked.mp4' % n if marked_ok else 'media/ep%d.mp4' % n
        parts.append('  <div class="player"><div class="video"><video controls playsinline preload="metadata" controlsList="nodownload" disablePictureInPicture oncontextmenu="return false"%s src="%s" aria-label="%s"></video><span class="vwm" aria-hidden="true">برمجة في دقيقة | Omar Hani</span><button class="play-big" type="button" aria-label="تشغيل الفيديو"><span>▶</span></button><span class="hd">HD</span></div>%s</div>\n' % (poster, vsrc, esc(L['title']), cap))
        has_player = True
        if marked_ok:
            parts.append('  <div class="dl"><a class="btn" href="media/ep%d-marked.mp4" download="barmaga-fi-daqiqa-ep%d.mp4">⬇️ حمّل الفيديو (عليه علامة القناة)</a></div>\n' % (n, n))
            parts.append('  <div class="dl-note">النسخة اللي بتتحمّل عليها علامة «برمجة في دقيقة».</div>\n')
        elif os.path.exists(marked):
            parts.append('  <div class="dl"><a class="btn" href="media/ep%d.mp4" download="barmaga-fi-daqiqa-ep%d.mp4">⬇️ حمّل الفيديو</a></div>\n' % (n, n))
            parts.append('  <div class="dl-note">النسخة الأصلية من غير علامة.</div>\n')
    else:
        parts.append('  <div class="video-note">فيديو المستوى ده لسه بيتصوّر. الشرح المكتوب والأمثلة والمحرّر والكويز شغالين دلوقتي.</div>\n')
    parts.append('  <div class="tabs" id="lessonTabs" hidden><button class="tab is-active" type="button" data-tab="sharh"><span class="ti">📖</span>شرح الدرس</button><button class="tab" type="button" data-tab="code"><span class="ti">&lt;/&gt;</span>الكود</button><button class="tab" type="button" data-tab="quiz"><span class="ti">?</span>اختبر فهمك</button></div>\n')
    parts.append('  <div id="lesson-body">\n  <div class="tabpanel is-active" data-tab="sharh">\n')
    if has_player:
        if lead:
            parts.append('    <div class="panel learn panel-phone"><div class="panel-head"><span>💡</span><b>ماذا سنتعلم في هذا الدرس؟</b></div><p class="panel-body">%s</p></div>\n' % esc(lead))
    else:
        parts.append('    <div class="panel learn"><div class="panel-head"><span>💡</span><h1 class="lesson-h1">%s</h1></div>' % esc(L['title']))
        if lead:
            parts.append('<p class="panel-body">%s</p>' % esc(lead))
        parts.append('</div>\n')

    parts.append('  <section class="read">\n')
    if L.get('body_html'):
        parts.append(cardify_read(L['body_html']))
    else:
      def _flush(buf):
          if not buf:
              return
          head = None
          hi = -1
          for k, it in enumerate(buf):
              if isinstance(it, dict) and it.get('t') == 'h':
                  head = it['x']
                  hi = k
                  break
          inner = []
          for k, it in enumerate(buf):
              if k == hi:
                  continue
              if isinstance(it, dict):
                  t = it.get('t')
                  if t == 'h':
                      inner.append('    <h3 class="sub">%s</h3>\n' % esc(it['x']))
                  elif t == 'list':
                      inner.append('    <ul class="body-list">\n')
                      for i in it['x']:
                          inner.append('      <li>%s</li>\n' % esc(i))
                      inner.append('    </ul>\n')
                  else:
                      inner.append('    <p>%s</p>\n' % esc(it.get('x', '')))
              else:
                  inner.append('    <p>%s</p>\n' % esc(it))
          parts.append(lcard('\U0001F4D6', head or '\u0627\u0644\u0634\u0631\u062d', ''.join(inner)))
          del buf[:]
      buf = []
      for p in body_items:
        if isinstance(p, dict) and p.get('t') == 'code':
            _flush(buf)
            bad = bool(p.get('bad'))
            body = '<pre class="snippet%s" dir="ltr"><code>%s</code></pre>\n' % (' bad' if bad else '', esc(p['x']))
            if p.get('out'):
                body += ('<div class="lcard-sub"><span class="ls-head">%s</span><pre class="out%s" dir="ltr">%s</pre></div>\n'
                         % ('\u0627\u0644\u062e\u0637\u0623 \u0627\u0644\u0645\u062a\u0648\u0642\u0639' if bad else '\u0627\u0644\u0646\u062a\u064a\u062c\u0629',
                            ' err' if bad else '', esc(p['out'])))
            parts.append(lcard('\u26a0\ufe0f' if bad else '\U0001F9EA',
                               '\u0627\u0644\u062e\u0637\u0623 \u0627\u0644\u0645\u062a\u0648\u0642\u0639' if bad else '\u0645\u062b\u0627\u0644 \u0639\u0645\u0644\u064a',
                               body, 'cc' + (' bad' if bad else '')))
        else:
            buf.append(p)
      _flush(buf)
    parts.append(lcard('\u270d\ufe0f', '\u062c\u0631\u0651\u0628 \u0628\u0646\u0641\u0633\u0643',
                       '<ol class="steps">\n%s</ol>\n' % ''.join('    <li>%s</li>\n' % esc(s) for s in L['steps'])))
    parts.append(lcard('\U0001F916', '\u062a\u0630\u0643\u0631 \u062f\u0627\u0626\u0645\u064b\u0627',
                       '<div class="tip-row">' + ROBOT + '<p class="tip-t">%s</p></div>' % esc(L['mistake']), 'tip'))
    parts.append('  </section>\n')
    parts.append('  </div>\n  <div class="tabpanel" data-tab="code">\n')
    parts.append('''  <section class="editor" data-lesson="%d">
    <div class="card-head"><span>جرّب بنفسك</span><span>بايثون</span></div>
    <textarea class="code" dir="ltr" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="محرّر كود بايثون">%s</textarea>
    <div class="row"><button class="btn primary run" type="button">شغّل</button><button class="btn reset ghost" type="button">رجّع المثال</button></div>
    <div class="status" aria-live="polite"></div>
    <div class="out-label">الناتج</div>
    <pre class="out" dir="ltr" aria-live="polite">%s</pre>
  </section>
''' % (n, esc(L['code']), esc(L['out'].rstrip('\n'))))
    parts.append('  </div>\n  <div class="tabpanel" data-tab="quiz">\n')
    parts.append('    <div class="panel-head quiz-head"><span>🏆</span><b>اختبر نفسك</b></div>\n')
    parts.append('''  <section class="exercise" data-lesson="%d">
    <h2>تمرين</h2>
    <p>%s</p>
    <section class="editor ex" data-lesson="%d">
      <div class="card-head"><span>اكتب حلّك هنا</span><span>بايثون</span></div>
      <textarea class="code" dir="ltr" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="محرّر التمرين">%s</textarea>
      <div class="row"><button class="btn primary run" type="button">شغّل</button></div>
      <div class="status" aria-live="polite"></div>
      <div class="out-label">الناتج</div>
      <pre class="out" dir="ltr" aria-live="polite"></pre>
    </section>
    <div class="row"><button class="btn submit primary" type="button">إرسال</button><button class="btn hints" type="button">تلميحات</button></div>
    <div class="feedback" aria-live="polite"></div>
    <div class="hint" aria-live="polite"></div>
  </section>
''' % (n, esc(L['ex']), n, ''))
    parts.append(quiz_html(n))
    parts.append('  </div>\n')
    parts.append('  </div>\n')  # lesson-body
    pg = []
    if prev:
        pg.append('    <a class="prev" href="%s"><small>الدرس اللي فات</small>%s</a>' % (prev['file'], esc(prev['short'])))
    if nxt:
        pg.append('    <a class="next" href="%s"><small>الدرس الجاي</small>%s</a>' % (nxt['file'], esc(nxt['short'])))
    else:
        pg.append('    <a class="next" href="exam.html"><small>بعد الكورس</small>الامتحان النهائي</a>')
    parts.append('  <nav class="pager">\n%s\n  </nav>\n' % '\n'.join(pg))
    parts.append('  </div>\n')  # lesson-main
    parts.append(side_html(n))
    parts.append('  </div>\n')  # lesson-wrap
    parts.append('''  <section class="contact">
    <h2>تواصل معنا</h2>
    <p>سؤال في درس؟ ابعت إيميل، وهنرد عليك.</p>
    <div class="links">
      <a href="mailto:%s">✉️ %s</a>
    </div>
  </section>
''' % (MAIL, MAIL))
    parts.append(TAIL(LESSON_SCRIPTS))
    return ''.join(parts)

LESSONS[0]['file'] = 'lesson-01.html'

outs = json.load(open(SRC + '/outputs.json'))
for L in LESSONS:
    if L['n'] in FULL:
        L.update({k: v for k, v in FULL[L['n']].items()})
    L['out'] = outs.get(str(L['n']), {}).get('out') or L.get('out', '')
    html_txt = page(L)
    open(OUT + L['file'], 'w', encoding='utf-8').write(html_txt)
    print(L['file'], len(html_txt))

def lessons_list_html():
    rows = []
    for L in LESSONS:
        rows.append('    <li><a href="%s" data-lesson="%d"><span class="ln">%s</span>'
                    '<span class="lt"><b>%s</b><small>%s</small></span>'
                    '<span class="lgo">افتح الدرس</span></a></li>'
                    % (L['file'], L['n'], num(L['n']), esc(L['short']),
                       'مستوى ملفات وبيانات · شرح ومحرّر وواجب وكويز' if L['n'] >= 31 else 'فيديو · شرح · تدريبات وتتبّع أخطاء · واجب · كويز'))
    return '\n'.join(rows)


SOON_CARDS = [(['assets/art/html5.svg', 'assets/art/css3.svg'], 'HTML \u0648CSS'),
              (['assets/art/clapper.svg'], '\u0645\u0648\u0646\u062a\u0627\u062c \u0627\u0644\u0641\u064a\u062f\u064a\u0648'),
              (['assets/art/tablet.svg'], '\u0627\u0644\u0631\u0633\u0645 \u0627\u0644\u0631\u0642\u0645\u064a'),
              (['assets/art/shield.svg'], '\u0627\u0644\u0623\u0645\u0646 \u0627\u0644\u0633\u064a\u0628\u0631\u0627\u0646\u064a')]

PATH_ART = {'python': 'assets/python-logo.svg', 'exp': 'assets/art/exp-steps.svg',
            'data': 'assets/art/data-chart.svg'}

def da_count():
    try:
        import da_data
        return len(da_data.DA_LESSONS)
    except Exception:
        return 14

def path_data():
    """Order, names and the ready-made cta/note strings come from path.js (single source of truth)."""
    js = os.path.join(SRC, 'path.js')
    if not os.path.exists(js):
        return None
    code = ("var window={};require(process.argv[1]);var P=window.BM_PATH;var st=window.BM_pathState([]);"
            "console.log(JSON.stringify({order:P.order,courses:P.courses,tracks:P.tracks,state:st}));")
    try:
        out = subprocess.check_output(['node', '-e', code, js], stderr=subprocess.DEVNULL)
        return json.loads(out.decode('utf-8'))
    except Exception as e:
        print('path.js: node could not read it (%s) - falling back to the plain cards' % e)
        return None

def _ps_card(name, levels, done, note, cta, href, art):
    pct = 0 if not levels else int(round(100.0 * done / levels))
    return ('        <div class="ps-card">\n'
            '          <span class="ps-art"><img src="%s" alt="" width="120" height="90"></span>\n'
            '          <span class="ps-body">\n'
            '            <b class="ps-name">%s</b>\n'
            '            <small class="ps-meta">%s</small>\n'
            '            <span class="ps-bar"><i style="width:%d%%"></i></span>\n'
            '            <span class="ps-note">%s</span>\n'
            '          </span>\n'
            '          <a class="ps-cta" href="%s">%s</a>\n'
            '        </div>\n'
            % (art, esc(name),
               num(levels) + ' \u0645\u0633\u062a\u0648\u0649' + (' \u00b7 \u062e\u0644\u0651\u0635\u062a ' + num(done) if done else ''),
               pct, esc(note), href, esc(cta)))

def path_section_html(pd, with_head=False):
    st = pd['state']
    out = []
    if with_head:
        out.append('  <div class="hh-head"><h2>\u0645\u0633\u0627\u0631\u0643</h2></div>\n')
    out.append('  <section class="bm-pathwrap" id="bmPathWrap">\n    <div class="bm-pathrow">\n      <ol class="bm-path">\n')
    for i, cid in enumerate(pd['order']):
        c = pd['courses'][cid]
        s = st[cid]
        out.append('        <li class="ps ps--%s" data-course="%s">\n          <span class="ps-num">%s</span>\n'
                   % (s['state'], cid, num(i + 1)))
        href = c['start']
        if s['state'] == 'locked' and s.get('afterId'):
            href = pd['courses'][s['afterId']]['start']
        out.append(_ps_card(c['name'], c['levels'], s['doneCount'], s['note'], s['cta'],
                            href, PATH_ART.get(cid, 'assets/art/crown.svg')))
        out.append('        </li>\n')
    out.append('      </ol>\n      <aside class="bm-side">\n')
    for t in pd['tracks']:
        s = st[t['id']]
        out.append('        <div class="ps ps--track ps--%s" data-course="%s">\n' % (s['state'], t['id']))
        out.append(_ps_card(t['name'], t['levels'], s['doneCount'], s['note'], s['cta'],
                            t['start'], PATH_ART.get(t['id'], 'assets/art/data-chart.svg')))
        out.append('        </div>\n')
    out.append('      </aside>\n    </div>\n  </section>\n')
    return ''.join(out)

def soon_cards_html():
    art = 'assets/art/'
    out = ['  <div class="hh-grid soon-grid">\n']
    for imgs, name in SOON_CARDS:
        imgs_html = ''.join('<img src="%s" alt="" width="120" height="90">' % i for i in imgs)
        out.append('    <div class="hc soon" aria-disabled="true"><span class="hc-art">%s</span><b>%s</b><span class="hc-pill soon">\u0642\u0631\u064a\u0628\u064b\u0627</span></div>\n' % (imgs_html, name))
    out.append('  </div>\n')
    return ''.join(out)

def legacy_live_cards_html():
    art = 'assets/art/'
    out = ['    <div class="hh-grid">\n']
    for href, imgs, name, meta in [('lessons.html', ['assets/python-logo.svg'],
                                    '\u0628\u0627\u064a\u062b\u0648\u0646 \u0645\u0646 \u0627\u0644\u0635\u0641\u0631', num(len(LESSONS)) + ' \u062f\u0631\u0633'),
                                   ('data.html', [art + 'data-chart.svg'],
                                    '\u062a\u062d\u0644\u064a\u0644 \u0627\u0644\u0628\u064a\u0627\u0646\u0627\u062a', num(da_count()) + ' \u0645\u0633\u062a\u0648\u0649')]:
        imgs_html = ''.join('<img src="%s" alt="" width="120" height="90">' % i for i in imgs)
        out.append('      <a class="hc live" href="%s"><span class="hc-art">%s</span><b>%s</b><span class="hc-pill live">\u0645\u062a\u0627\u062d \u0627\u0644\u0622\u0646 \u2713</span><span class="hc-bar"><i style="width:0%%"></i></span><small>%s</small></a>\n'
                   % (href, imgs_html, name, meta))
    out.append('    </div>\n')
    return ''.join(out)

def hh_cards_html():
    art = 'assets/art/'
    out = ['  <div class="hh-grid">\n']
    live = [('lessons.html', ['assets/python-logo.svg'], 'بايثون من الصفر', num(len(LESSONS)) + ' درس'),
            ('data.html', [art + 'data-chart.svg'], 'تحليل البيانات', num(da_count()) + ' مستوى')]
    for href, imgs, name, meta in live:
        imgs_html = ''.join('<img src="%s" alt="" width="120" height="90">' % i for i in imgs)
        out.append('    <a class="hc live" href="%s"><span class="hc-art">%s</span><b>%s</b><span class="hc-pill live">متاح الآن ✓</span><span class="hc-bar"><i style="width:0%%"></i></span><small>%s</small></a>\n' % (href, imgs_html, name, meta))
    soon = [([art + 'html5.svg', art + 'css3.svg'], 'HTML وCSS'), ([art + 'clapper.svg'], 'مونتاج الفيديو'),
            ([art + 'tablet.svg'], 'الرسم الرقمي'), ([art + 'shield.svg'], 'الأمن السيبراني')]
    for imgs, name in soon:
        imgs_html = ''.join('<img src="%s" alt="" width="120" height="90">' % i for i in imgs)
        out.append('    <div class="hc soon" aria-disabled="true"><span class="hc-art">%s</span><b>%s</b><span class="hc-pill soon">قريبًا</span></div>\n' % (imgs_html, name))
    out.append('  </div>\n')
    return ''.join(out)

def rights_page():
    title = 'حقوق المحتوى والشروط — برمجة في دقيقة'
    desc = 'حقوق المحتوى والشروط: المحتوى ملك عمر هاني، والمشاهدة للاستخدام الشخصي، وممنوع إعادة النشر أو الرفع.'
    parts = [HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=site_header(0), lesson=0, total=len(LESSONS), need=0)]
    parts.append('''  <section class="hh-hero" style="grid-template-columns:1fr">
    <div class="hh-copy">
      <h1>حقوق المحتوى والشروط</h1>
      <p class="lede">الموقع ده محتواه من كتابة وتصميم عمر هاني، ومتاح لك تتعلم منه.</p>
    </div>
  </section>
  <section class="sec-body">
    <h2>الملكية</h2>
    <p>كل المحتوى على الموقع — الدروس، الشرح المكتوب، الفيديوهات، الصور والرسومات، الأسئلة والامتحانات، وتصميم الصفحات — ملك عمر هاني، ومحمي بحقوق النشر.</p>
    <h2>الاستخدام المسموح</h2>
    <p>المشاهدة والقراءة والتعلّم شخصيًا. تقدر تطبّق اللي بتتعلمه في مشاريعك، وده هدف الموقع أصلًا.</p>
    <h2>اللي ممنوع</h2>
    <p>ممنوع إعادة نشر المحتوى أو رفعه على أي منصة تانية، وممنوع بيعه أو تضمينه في كورس أو منتج مدفوع، وممنوع نسخ الشرح أو الأسئلة أو تعديلها ونشرها باسم تاني، وممنوع إزالة العلامة المائية من الفيديوهات أو الصور.</p>
    <h2>الشهادات</h2>
    <p>الشهادة اللي بتطلع من الموقع باسم صاحبها، ومتاحة للتحقق منها برقمها على صفحة التحقق. الشهادة بتاعة صاحبها بس، وممنوع تعديلها أو إعادة إصدارها باسم حد تاني.</p>
    <h2>المحتوى للتعلّم</h2>
    <p>كل المحتوى هنا لأغراض التعلّم فقط، وبيتقدم كما هو من غير أي ضمان. الأمثلة والأوامر الأمنية والتجارب معمولة بهدف الحماية والتعلّم، ومتستخدمهاش على أنظمة مش بتاعتك أو من غير إذن.</p>
    <h2>التبليغ</h2>
    <p>لو لقيت محتوى من الموقع ده منشور في مكان تاني من غير إذن، أو لقيت خطأ أو ثغرة، كلّمنا على omarhani.python@gmail.com.</p>
    <p class="muted">آخر تحديث: ديسمبر ٢٠٢٦</p>
  </section>
''')
    parts.append(TAIL_T.replace('{stamp}', STAMP))
    return ''.join(parts)


BANNER = '''  <section class="hh-banner" aria-label="برمجة في دقيقة — Learn · Code · Fast">
    <video id="bmBanner" autoplay muted loop playsinline preload="auto" poster="assets/hero-badge.jpg" width="1600" height="900">
      <source src="assets/hero-badge.mp4" type="video/mp4">
      <img src="assets/hero-badge.jpg" alt="برمجة في دقيقة — Learn · Code · Fast" width="1600" height="900">
    </video>
  </section>
  <script>try{var v=document.getElementById('bmBanner'),m=matchMedia('(prefers-reduced-motion: reduce)');function f(){try{m.matches?v.pause():v.play().catch(function(){})}catch(e){}}f();m.addEventListener&&m.addEventListener('change',f)}catch(e){}</script>
'''


def home_page():
    title = 'برمجة في دقيقة — اتعلم البرمجة بالمصري'
    desc = 'كورسات برمجة بالعربي المصري: بايثون من الصفر وتحليل البيانات، مستوى ورا مستوى، مع فيديو وشرح وكويز في كل درس.'
    live = [c for c in COURSES if c.get('status') == 'live']
    soon = [c for c in COURSES if c.get('status') != 'live']
    try:
        import da_data
        n_da = len(da_data.DA_LESSONS)
    except Exception:
        n_da = 0
    n_courses, n_lessons = page_counts()  # من صفحات الدروس الحقيقية، مش من قايمة ثابتة
    n_certs = len(CERT_COURSES)  # كل الكورسات اللي bm_cert_issue بيقبلها (اتأكدنا من bm_exam_bank)
    art = 'assets/art/'
    _head = HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/', header=site_header(0), lesson=0, total=len(LESSONS), need=0)
    _head = _head.replace('</head>', '<link rel="stylesheet" href="hero-badge.css">\n</head>')
    _head = _head.replace('</head>', '<link rel="stylesheet" href="app-page.css?v=1">\n</head>')
    parts = [_head]
    parts.append(ld(ld_site()) + '\n')
    parts.append(BANNER)
    parts.append('''  <section class="hh-hero">
    <div class="hh-art"><img src="''' + art + '''hero-laptop.svg" alt="لابتوب على الشاشة شعار بايثون" width="360" height="240"></div>
    <div class="hh-copy">
      <h1>ابدأ رحلتك في عالم البرمجة مع كورس بايثون من الصفر</h1>
      <div class="hh-chips"><span>من الصفر للاحتراف</span><span>مشاريع عملية</span><span>''' + num(len(LESSONS)) + ''' درس</span></div>
      <a class="hh-cta" href="lesson-01.html">ابدأ الآن <i>▶</i></a>
    </div>
    <div class="hh-dots" aria-hidden="true"><i class="on"></i><i></i><i></i><i></i><i></i></div>
  </section>
''')
    parts.append('''  <section class="hh-stats">
    <div><img src="''' + art + '''data-chart.svg" alt="" width="26" height="26"><b id="statCourses">''' + num(n_courses) + '''</b><small>كورس متاح</small></div>
    <div><img src="assets/python-logo.svg" alt="" width="26" height="26"><b id="statLessons">''' + num(n_lessons) + '''</b><small>درس ومستوى</small></div>
    <div><img src="''' + art + '''trophy.svg" alt="" width="26" height="26"><b id="statCerts">''' + num(n_certs) + '''</b><small>شهادة</small></div>
  </section>
''')
    parts.append('''  <section class="hh-app" aria-labelledby="hhAppT">
    <img class="hh-app-shot" src="assets/app/poster-sm.jpg" alt="" width="132" height="132" loading="lazy">
    <div class="hh-app-tx">
      <b id="hhAppT">التطبيق على موبايلك — واشتغل من غير نت</b>
      <small>نفس الكورسات والمحرر والكويزات جوه تطبيق على الموبايل. حمّله مرة واحدة وذاكر في أي وقت.</small>
    </div>
    <div class="hh-app-act">
      <a class="hh-app-btn" href="https://wird-omar-app.github.io/tareeqak/barmaga.apk" download>
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11"/><path d="M7 11l5 5 5-5"/><path d="M5 20h14"/></svg>
        حمّل التطبيق واشتغل بدون نت
      </a>
      <a class="hh-app-more" href="app.html">اعرف أكتر عن التطبيق ←</a>
    </div>
  </section>
''')
    parts.append('  <p class="greet" id="greet" hidden></p>\n')
    parts.append('  <div class="prog" id="trackProg" hidden><div class="prog-top"><span id="progTxt"></span><span class="prog-pct" id="progPct"></span></div><div class="pbar"><i id="progFill"></i></div></div>\n')
    parts.append('''  <section class="hh-courses">
    <div class="hh-head"><h2>كورساتنا</h2><a class="hh-all" href="courses.html">عرض الكل ←</a></div>
''')
    _pd = path_data()
    parts.append(path_section_html(_pd) if _pd else legacy_live_cards_html())
    more = [c for c in COURSES if c['id'] not in ('python', 'data', 'exp')]
    if more:
        parts.append('    <div class="hh-grid soon-grid">\n')
        MORE_ART = {'html': [art + 'html5.svg', art + 'css3.svg'], 'security': [art + 'shield.svg'],
                    'art': [art + 'tablet.svg'], 'video': [art + 'clapper.svg']}
        for c in more:
            imgs_html = ''.join('<img src="%s" alt="" width="120" height="90">' % i
                                for i in MORE_ART.get(c['id'], [art + 'data-chart.svg']))
            if c['status'] == 'live':
                parts.append('      <a class="hc live" href="%s"><span class="hc-art">%s</span><b>%s</b>'
                             '<span class="hc-pill live">\u0645\u062a\u0627\u062d \u0627\u0644\u0622\u0646 \u2713</span>'
                             '<small>%s \u0645\u0633\u062a\u0648\u0649</small></a>\n'
                             % (c['href'], imgs_html, c['title'], num(c.get('levels') or 0)))
            else:
                parts.append('      <div class="hc soon" aria-disabled="true"><span class="hc-art">%s</span><b>%s</b>'
                             '<span class="hc-pill soon">\u0642\u0631\u064a\u0628\u064b\u0627</span></div>\n'
                             % (imgs_html, c['title']))
        parts.append('    </div>\n')
    parts.append('''    </div>
  </section>
  <section class="hh-quote">
    <img class="hh-crown" src="''' + art + '''crown.svg" alt="" width="44" height="33">
    <b>تعلم .. طبق .. ابرع</b>
    <blockquote>«البرمجة ليست مجرد أكواد بل هي طريقة تفكير مختلفة»<cite>Omar Hani</cite></blockquote>
  </section>
  <section class="hh-updates">
    <div class="hh-head"><h2>آخر التحديثات</h2></div>
    <div class="hh-up-grid">
      <article><img src="assets/python-logo.svg" alt="" width="34" height="34"><div><b>المستويات ٣١–٣٥ بفيديوهاتها</b><small>كورس بايثون من الصفر</small></div></article>
      <article><img src="''' + art + '''data-chart.svg" alt="" width="34" height="34"><div><b>كورس تحليل البيانات بـ ''' + num(n_da) + ''' مستوى</b><small>محتوى جديد</small></div></article>
      <article><img src="''' + art + '''trophy.svg" alt="" width="34" height="34"><div><b>الشهادة بعد الامتحان النهائي</b><small>الشهادات</small></div></article>
    </div>
  </section>
  <nav class="hh-nav" aria-label="تنقل سريع">
    <a class="on" href="index.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-5v-6H10v6H5a1 1 0 0 1-1-1z"/></svg><span>الرئيسية</span></a>
    <a href="courses.html"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 4h6a3 3 0 0 1 3 3v13a3 3 0 0 0-3-3H5zm14 0h-4a3 3 0 0 0-3 3v13a3 3 0 0 1 3-3h4z"/></svg><span>كورسات</span></a>
    <a href="my-courses.html"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" stroke-width="2"/><path d="M10 8l6 4-6 4z"/></svg><span>دروسي</span></a>
    <a href="certificate.html"><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="9" r="6" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 14l-1 7 5-3 5 3-1-7z"/></svg><span>شهاداتي</span></a>
    <button type="button" data-auth><svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0z"/></svg><span>حسابي</span></button>
  </nav>
''')
    parts.append(STATS_FILL_JS)
    parts.append(TAIL())
    return ''.join(parts)

def my_courses_page():
    """دروسي: same card grid as الكورسات, filtered to the courses this learner is enrolled in."""
    import re as _re
    title = 'دروسي — برمجة في دقيقة'
    desc = 'الكورسات اللي مشترك فيها على برمجة في دقيقة، وتقدمك في كل واحد.'
    cards, n_exp = mk_courses()
    html = ''.join(mk_course_card(c) for c in cards)
    exp_card = ('<div class="mk-c am mk-wide" data-course="exp"><span class="mk-chip ok">\u0645\u062a\u0627\u062d \u2713</span>'
      '<button class="mk-fav" type="button" data-fav="exp.html" data-title="\u0628\u0646\u0627\u0621 \u0627\u0644\u062e\u0628\u0631\u0627\u062a" aria-label="\u0627\u0644\u0645\u0641\u0636\u0644\u0629">%s</button>'
      '<a class="mk-cover" href="exp.html" aria-label="\u0628\u0646\u0627\u0621 \u0627\u0644\u062e\u0628\u0631\u0627\u062a" style="position:absolute;inset:0;z-index:1"></a>'
      '<div class="top"><span class="art"><img src="assets/art/exp-steps.svg" alt=""></span><div class="tx"><h3>\u0628\u0646\u0627\u0621 \u0627\u0644\u062e\u0628\u0631\u0627\u062a</h3>'
      '<p>\u0643\u0644 \u0645\u0633\u062a\u0648\u0649 \u0642\u0637\u0639\u0629 \u0641\u064a \u0645\u0634\u0631\u0648\u0639\u060c \u0648\u0645\u0634\u0631\u0648\u0639 \u0646\u0647\u0627\u0626\u064a \u0628\u064a\u062a\u0633\u0644\u0651\u0645 \u0648\u064a\u062a\u0635\u062d\u062d.</p></div></div>'
      '<div class="mk-meter"><span class="mk-bar"><i data-bar="exp"></i></span><span class="mk-cnt">\u062f\u0631\u0633<b>%s</b></span></div>'
      '<div class="mk-cta-row"><span class="mk-btn" data-start>%s<b>\u0627\u0628\u062f\u0623 \u0627\u0644\u0643\u0648\u0631\u0633</b></span><span class="mk-chev">\u2039</span></div></div>') % (SVG_HEART, num(n_exp), SVG_PLAY)
    parts = [HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=site_header(0), lesson=0, total=len(LESSONS), need=0)]
    parts.append('<div class="mk-wrap" id="mkMine">\n')
    parts.append('<div class="mk-h"><h2>%s \u062f\u0631\u0648\u0633\u064a</h2></div>\n' % SVG_STAR)
    parts.append('<p class="mk-lede">\u0627\u0644\u0643\u0648\u0631\u0633\u0627\u062a \u0627\u0644\u0644\u064a \u0645\u0634\u062a\u0631\u0643 \u0641\u064a\u0647\u0627\u060c \u0648\u062a\u0642\u062f\u0645\u0643 \u0641\u064a \u0643\u0644 \u0648\u0627\u062d\u062f.</p>\n')
    parts.append('<div class="mk-grid" id="mkGrid">%s%s</div>\n' % (html, exp_card))
    parts.append('<section class="mk-empty" id="mkEmpty" hidden>'
                 '<h3>\u0644\u0633\u0647 \u0645\u0634 \u0645\u0634\u062a\u0631\u0643 \u0641\u064a \u0643\u0648\u0631\u0633</h3>'
                 '<p>\u0627\u062e\u062a\u0627\u0631 \u0643\u0648\u0631\u0633 \u0645\u0646 \u0627\u0644\u0643\u0648\u0631\u0633\u0627\u062a \u0648\u0627\u0634\u062a\u0631\u0643 \u0641\u064a\u0647 \u0628\u0636\u063a\u0637\u0629 \u0648\u0627\u062d\u062f\u0629\u060c \u0648\u0647\u064a\u0628\u0642\u0649 \u0645\u0648\u062c\u0648\u062f \u0647\u0646\u0627.</p>'
                 '<a class="mk-btn" href="courses.html">\u0634\u0648\u0641 \u0627\u0644\u0643\u0648\u0631\u0633\u0627\u062a</a></section>\n')
    parts.append('</div>\n')
    parts.append('<script>\n(function(){\n'
                 'function apply(){\n'
                 '  var en = window.BM_ENROLLED || null, any = false;\n'
                 '  Array.prototype.forEach.call(document.querySelectorAll(".mk-c"), function(c){\n'
                 '    var id = c.getAttribute("data-course");\n'
                 '    var show = !!(en && id && en[id]);\n'
                 '    c.hidden = !show; if (show) any = true;\n'
                 '  });\n'
                 '  var e = document.getElementById("mkEmpty"); if (e) e.hidden = any;\n'
                 '}\n'
                 'document.addEventListener("bm:enroll", apply);\n'
                 'document.addEventListener("bm:stats", function(){ setTimeout(apply, 60); });\n'
                 'setTimeout(apply, 900);\n'
                 '})();\n</script>\n')
    parts.append(TAIL('<script src="courses-ui.js?v=3"></script>\n'))
    return ''.join(parts)

def lessons_page():
    title = 'دروس كورس بايثون من الصفر — برمجة في دقيقة'
    desc = 'كل دروس كورس بايثون من الصفر بالترتيب: %s مستوى، كل واحد فيديو وشرح وكويز.' % num(len(LESSONS))
    parts = [HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/', header=site_header(0), lesson=0, total=len(LESSONS), need=0)]
    parts.append('  <section class="lp-head">\n')
    parts.append('    <p class="kick">كورس · بايثون من الصفر</p>\n')
    parts.append('    <h1>دروس الكورس</h1>\n')
    parts.append('    <p class="lede">%s مستوى بالترتيب. كل درس فيه شرح وفيديو، وتدريبات حل مشاكل، وكود فيه غلط تصلّحه، وتتبّع كود، وواجب بتصحيح. مش بيفتح الدرس اللي بعده غير لما تخلّص اللي قبله وتعدّي كويزه.</p>\n' % num(len(LESSONS)))
    parts.append('    <div class="lp-prog" id="lpProg" hidden><div class="prog-top"><span id="lpTxt">٠ من %s</span><span class="prog-pct" id="lpPct">٠٪</span></div><div class="pbar"><i id="lpFill"></i></div></div>\n' % num(len(LESSONS)))
    parts.append('    <div class="lp-cta"><a class="btn primary" href="lesson-01.html">ابدأ من الدرس ١</a><a class="btn ghost" href="courses.html">كل الكورسات</a></div>\n')
    parts.append('  </section>\n')
    parts.append('  <ol class="lessons-list">\n%s\n  </ol>\n' % lessons_list_html())
    parts.append('  <div class="exam-cta">\n    <h2 class="sec">بعد الـ%s مستوى</h2>\n    <p class="lede">امتحان نهائي ٢٠ سؤال على الكورس كله. النجاح ١٥ من ٢٠، وبعدها شهادة باسمك.</p>\n    <a class="btn primary" href="exam.html">الامتحان النهائي</a>\n  </div>\n' % num(len(LESSONS)))
    parts.append(ld(ld_course('python', '\u0628\u0627\u064a\u062b\u0648\u0646 \u0645\u0646 \u0627\u0644\u0635\u0641\u0631',
        '\u0643\u0648\u0631\u0633 \u0628\u0627\u064a\u062b\u0648\u0646 \u0628\u0627\u0644\u0639\u0631\u0628\u064a \u0627\u0644\u0645\u0635\u0631\u064a \u0645\u0646 \u0627\u0644\u0635\u0641\u0631: %s \u0645\u0633\u062a\u0648\u0649\u060c \u0643\u0644 \u0645\u0633\u062a\u0648\u0649 \u0641\u064a\u0647 \u0641\u064a\u062f\u064a\u0648 \u0648\u0634\u0631\u062d \u0648\u062a\u062f\u0631\u064a\u0628\u0627\u062a \u0648\u0648\u0627\u062c\u0628 \u0648\u0643\u0648\u064a\u0632.' % num(len(LESSONS)),
        'lessons.html', len(LESSONS))) + '\n')
    parts.append(TAIL())
    return ''.join(parts)

open(OUT + 'index.html', 'w', encoding='utf-8').write(home_page().replace('<body data-lesson="0"', '<body class="home" data-lesson="0"', 1))
print('index.html ok')
open(OUT + 'lessons.html', 'w', encoding='utf-8').write(lessons_page())
open(OUT + 'my-courses.html', 'w', encoding='utf-8').write(my_courses_page())
print('lessons.html ok')

# hints for the client
hints = {str(L['n']): L['hints'] for L in LESSONS}
open(OUT + 'hints.js', 'w', encoding='utf-8').write('window.BM_HINTS = ' + json.dumps(hints, ensure_ascii=False) + ';\n')
print('hints.js ok')


LEADER = open(SRC + '/leader_tpl.html', encoding='utf-8').read()
open(OUT + 'leaderboard.html', 'w', encoding='utf-8').write(LEADER.replace('{menu}', menu_html(0)))
print('leaderboard.html ok')


PRIV = [
    'الموقع ده مجاني، ومفيش فيه إعلانات. لو دخلت بجوجل بنحفظ حاجات بسيطة بس:',
    'اسمك وإيميلك اللي جايين من حساب جوجل. الاسم بس هو اللي يظهر في صفحة «الأوائل»، والإيميل مش بيظهر لحد.',
    'الدروس اللي خلصتها، والنقاط (١٠ نقاط لكل درس).',
    'محاولات الامتحانات (الكورس، وقت البداية، والنتيجة)، والشهادات اللي طلعت لك (رقم الشهادة، الكورس، واسم صاحبها). رقم الشهادة هو اللي بيتحقق منه في صفحة التحقق.',
    'بنحفظ الحاجات دي عشان نفتكر إنت واصل لفين، وتقدمك يفضل محفوظ لو قفلت الموقع ورجعت تاني، وعشان اسمك يظهر في «الأوائل».',
    'مش بنبيع بياناتك، ومش بنشاركها مع حد، ومفيش تتبع من شركات إعلانات.',
    'الصفحات مستضافة على GitHub Pages، وبيانات الحساب والتقدم على Supabase. الاتنين خدمات استضافة، مش بيستخدموا البيانات لأي حاجة تانية.',
    'لو مش عايز تسجل دخول خالص، الدرس ١ والدرس ٢ مفتوحين لك من غير حساب.',
    'عايز بياناتك تتمسح؟ ابعت من نفس الإيميل اللي سجلت بيه على omarhani.python@gmail.com، وهنمسح حسابك وتقدمك ونقاطك، ومعاهم محاولات الامتحانات والشهادات.',
    'بعد المسح، أي شهادة كانت طالعة من الحساب ده بتبقى لاغية: رقمها مش هيتحقق في صفحة التحقق، والصفحة هتقول إن مفيش شهادة بالرقم ده.',
]

def privacy_page():
    title = 'سياسة الخصوصية — برمجة في دقيقة'
    desc = 'إيه اللي الموقع بيحفظه عنك، وليه، وإزاي تمسحه.'
    parts = []
    parts.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/', header=site_header(0), lesson=0, total=len(LESSONS), need=0))
    parts.append('  <h1>سياسة الخصوصية</h1>\n  <section class="read">\n')
    for i, para in enumerate(PRIV):
        parts.append('    <p>%s</p>\n' % esc(para))
    parts.append('  </section>\n')
    parts.append('  <p class="dl-note">آخر تحديث: ديسمبر ٢٠٢٦</p>\n')
    parts.append(TAIL())
    return ''.join(parts)

open(OUT + 'privacy.html', 'w', encoding='utf-8').write(privacy_page())
print('privacy.html ok')
open(OUT + 'rights.html', 'w', encoding='utf-8').write(rights_page())
print('rights.html ok')

open(OUT + 'courses.html', 'w', encoding='utf-8').write(courses_page())
print('courses.html ok')

open(OUT + 'robots.txt', 'w', encoding='utf-8').write(
    'User-agent: *\nAllow: /\n\nSitemap: ' + SITE_URL + 'sitemap.xml\n')
print('robots.txt ok')

def exam_header():
    seal = ('<a class="seal" href="index.html" aria-label="\u0628\u0631\u0645\u062c\u0629 \u0641\u064a \u062f\u0642\u064a\u0642\u0629 \u2014 \u0627\u0644\u0635\u0641\u062d\u0629 \u0627\u0644\u0623\u0648\u0644\u0649">'
            '<img src="logo.jpg" alt="" width="42" height="42">'
            '<span class="wm"><b>\u0628\u0631\u0645\u062c\u0629 <i>\u0641\u064a</i> \u062f\u0642\u064a\u0642\u0629</b><small>by Omar Hani</small></span></a>')
    chip = ('<div class="score-chip hdr-score"><img src="assets/art/trophy.svg" alt="" width="22" height="22">'
            '<span><small>\u0627\u0644\u0646\u062a\u064a\u062c\u0629 \u0627\u0644\u062d\u0627\u0644\u064a\u0629</small><b id="exScore">%s \u0646\u0642\u0637\u0629</b></span></div>' % num(0))
    user = ('<button class="user-chip" id="authBtn" type="button"><span class="uc-av">\U0001F464</span>'
            '<span class="uc-tx"><small>\u0623\u0647\u0644\u0627\u064b \u0628\u0643</small><b id="authName">\u062f\u062e\u0648\u0644 \u0628\u062c\u0648\u062c\u0644</b>'
            '<img class="uc-crown" src="assets/art/crown.svg" alt="" width="18" height="14"></span></button>')
    return ('<header class="site">\n  <div class="bar bar-ex">\n'
            '    <a class="back" href="lessons.html" aria-label="\u0643\u0644 \u0627\u0644\u062f\u0631\u0648\u0633">&#8592;</a>\n'
            '    ' + seal + '\n    <nav class="nav">' + nav_html(0) + '</nav>\n'
            '    <span class="spacer"></span>\n    ' + user + '\n    ' + chip + '\n  </div>\n</header>')

def exam_page():
    title = 'الامتحان النهائي — بايثون من الصفر'
    desc = 'امتحان كورس بايثون النهائي: ٢٠ سؤال، النجاح ١٥ من ٢٠. بعد النجاح بتفتح شهادتك.'
    parts = []
    parts.append(HEAD.format(title=esc(title), desc=esc(desc), base='https://wird-omar-app.github.io/barmaga-minute/', header=exam_header(), lesson=0, total=len(LESSONS), need=0))
    parts.append('  <div class="crumb"><span class="pill">بايثون من الصفر</span><span>الامتحان النهائي</span></div>\n')
    parts.append('  <h1>الامتحان النهائي</h1>\n')
    parts.append('  <p class="lede">٢٠ سؤال على الكورس كله. النجاح ١٥ من ٢٠. المحاولة مدتها ساعتين، ولو ما نجحتش بتستنى ساعة قبل المحاولة الجاية، والحد ٣ محاولات في ٢٤ ساعة، والأسئلة بتتغير كل محاولة. بعد النجاح بتفتح شهادتك.</p>\n')
    parts.append('  <div id="gate" class="gate" hidden></div>\n')
    parts.append('  <p class="dl-note" id="examNote" hidden></p>\n')
    parts.append('  <div id="exam-body"><p class="dl-note">بيحمّل الامتحان…</p></div>\n')
    parts.append('  <p class="dl-note" id="examCert" hidden><a class="btn primary" href="certificate.html">افتح شهادتك 🎓</a></p>\n')
    parts.append(TAIL('<script src="exam.js?v=9"></script>\n'))
    return ''.join(parts)

open(OUT + 'exam.html', 'w', encoding='utf-8').write(exam_page())
print('exam.html ok')

write_video_gate()
