import re, io, os

# بيبني صفحة «أدوات المبرمج» من قالب settings.html نفسه: نفس الهيدر
# والفوتر والتبويبات، عشان الصفحة تفضل متسقة مع باقي الموقع.
# الاستخدام: python3 build_tools.py   (بعد build.py)

OUT = os.environ.get('BM_OUT', '/tmp/bm/').rstrip('/') + '/'
src = io.open(OUT + 'settings.html', encoding='utf-8').read()

head = src[src.index('<head>'):src.index('</head>') + len('</head>')]
head = head.replace('<link rel="canonical" href="https://wird-omar-app.github.io/barmaga-minute/settings.html">',
                    '<link rel="canonical" href="https://wird-omar-app.github.io/barmaga-minute/tools.html">')
head = head.replace('<title>الإعدادات — برمجة في دقيقة</title>', '<title>أدوات المبرمج — برمجة في دقيقة</title>')
head = head.replace('content="بيانات حسابك والمساعدة."',
                    'content="أدوات المبرمج: JSON وBase64 وهاش وتجربة Regex ومولّد كلمات سر، كلها في المتصفح."')
head = head.replace('<meta name="robots" content="noindex">', '<meta name="robots" content="index, follow">')
head = head.replace('<meta property="og:title" content="الإعدادات — برمجة في دقيقة">',
                    '<meta property="og:title" content="أدوات المبرمج — برمجة في دقيقة">')
# ستايل الصفحة
head = head.replace('</head>', '<link rel="stylesheet" href="tools.css?v=1">\n</head>')

header = re.search(r'<header class="mk-top">.*?</header>', src, re.S).group(0)
header = re.sub(r'<nav class="drawer-panel">.*?</nav>', '<nav class="drawer-panel">{menu}</nav>', header, flags=re.S)

footer = re.search(r'<footer class="sig">.*?</footer>', src, re.S).group(0)
tabs = re.search(r'<nav class="mk-tabs".*?</div></nav>', src, re.S).group(0)

MENU = '\n'.join([
    '        <a href="index.html"><span class="n">\U0001F3E0</span><span>الرئيسية</span></a>',
    '        <a href="courses.html"><span class="n">\U0001F393</span><span>الكورسات</span></a>',
    '        <a href="my-courses.html"><span class="n">\U0001F4DA</span><span>دروسي</span></a>',
    '        <a href="favorites.html"><span class="n">\u2605</span><span>المفضلة</span></a>',
    '        <a href="tools.html"><span class="n">\u2318</span><span>أدوات المبرمج</span></a>',
    '        <a href="settings.html"><span class="n">\u2699\ufe0f</span><span>الإعدادات</span></a>',
])

BODY = u'''<main>
<div class="mk-wrap tl-wrap">
<div class="mk-h"><h2>أدوات المبرمج</h2></div>
<p class="mk-dim">أدوات بتشتغل في المتصفح على جهازك: مفيش حاجة بتتبعت لأي سيرفر، ومفيش أي تسجيل.</p>
<div class="tl">
  <aside class="tl-side">
    <input id="tlQ" class="tl-q" type="search" placeholder="دوّر على أداة…" aria-label="بحث في الأدوات">
    <nav class="tl-list" id="tlList" aria-label="قايمة الأدوات"></nav>
  </aside>
  <section class="tl-main" id="tlMain" aria-live="polite"></section>
</div>
</div>
</main>
'''

SCRIPTS = u'''<script src="config.js?v=3"></script>
<script src="auth.js?v=36"></script>
<script src="shell.js?v=6"></script>
<script src="tools.js?v=1"></script>
'''

page = (u'<!doctype html>\n<html lang="ar" dir="rtl" data-bm="2026-12-09q">\n' + head + '\n'
        + '<body class="pg-tools" data-lesson="0" data-total="35">\n'
        + '<script>try{if(0)document.documentElement.className+=" locked";}catch(e){}</script>\n'
        + '<canvas id="bg" aria-hidden="true"></canvas>\n<div class="page">\n'
        + header + '\n' + BODY + footer + '\n</div>\n' + tabs + '\n' + SCRIPTS
        + '</body>\n</html>\n')

io.open(OUT + 'tools.html', 'w', encoding='utf-8').write(page.replace('{menu}', MENU))
print('ok', len(page))
