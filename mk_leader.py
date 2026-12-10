import re, io, os

OUT = os.environ.get('BM_OUT', '/tmp/bm/').rstrip('/') + '/'
src = io.open(OUT + 'settings.html', encoding='utf-8').read()

head = src[src.index('<head>'):src.index('</head>') + len('</head>')]
head = head.replace('<link rel="canonical" href="https://wird-omar-app.github.io/barmaga-minute/settings.html">',
                    '<link rel="canonical" href="https://wird-omar-app.github.io/barmaga-minute/leaderboard.html">')
head = head.replace('<title>الإعدادات — برمجة في دقيقة</title>', '<title>الأوائل — برمجة في دقيقة</title>')
head = head.replace('content="بيانات حسابك والمساعدة."', 'content="ترتيب المتعلمين في برمجة في دقيقة حسب النقاط."')
head = head.replace('<meta name="robots" content="noindex">', '<meta name="robots" content="noindex, follow">')

header = re.search(r'<header class="mk-top">.*?</header>', src, re.S).group(0)
header = re.sub(r'<nav class="drawer-panel">.*?</nav>', '<nav class="drawer-panel">{menu}</nav>', header, flags=re.S)
header = header.replace('<a class="mk-logo"', '<a class="mk-logo"', 1)

footer = re.search(r'<footer class="sig">.*?</footer>', src, re.S).group(0)
tabs = re.search(r'<nav class="mk-tabs".*?</div></nav>', src, re.S).group(0)

MENU = '\n'.join([
    '        <a href="index.html"><span class="n">\U0001F3E0</span><span>الرئيسية</span></a>',
    '        <a href="courses.html"><span class="n">\U0001F393</span><span>الكورسات</span></a>',
    '        <a href="my-courses.html"><span class="n">\U0001F4DA</span><span>دروسي</span></a>',
    '        <a href="favorites.html"><span class="n">\u2605</span><span>المفضلة</span></a>',
    '        <a href="settings.html"><span class="n">\u2699\ufe0f</span><span>الإعدادات</span></a>',
])

BODY = u'''<main>
<div class="mk-wrap lb-wrap">
<div class="mk-h"><h2>\U0001F3C6 الأوائل</h2></div>
<p class="mk-dim">الترتيب بالنقاط اللي بتاخدها لما تحل تمرين درس. كل درس صح = ١٠ نقاط، ومرة واحدة بس لكل حساب.</p>
<div id="board" aria-live="polite"><div class="skel" aria-label="بنحمّل النتايج"><div class="skel-row"></div><div class="skel-row"></div><div class="skel-row"></div></div></div>
<div class="row" style="margin-top:16px"><a class="btn primary" href="index.html">ابدأ من الدرس الأول</a></div>
</div>
</main>
'''

STYLE = u'''<style>
#board{overflow-x:auto;-webkit-overflow-scrolling:touch}
#board table.board{min-width:0}
@media(max-width:420px){.lb-wrap{padding-inline:12px}}
</style>
'''

SCRIPTS = u'''<script src="config.js?v=3"></script>
<script src="hints.js?v=4"></script>
<script src="auth.js?v=36"></script>
<script src="app.js?v=10"></script>
<script src="shell.js?v=5"></script>
<script>
document.addEventListener('DOMContentLoaded', function () {
  var box = document.getElementById('board');
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'})[c]; }); }
  function empty() {
    box.innerHTML = '<div class="state"><span class="st-ic">\u2605</span><b>لسه محدش على اللوحة</b>' +
      '<p>خد الدرس الأول، حل التمرين، وفعّل ظهورك من الإعدادات — واسمك يظهر هنا.</p></div>';
  }
  function failed() {
    box.innerHTML = '<div class="state err"><span class="st-ic">!</span><b>النتايج ماجاتش</b>' +
      '<p>النت مش راضي يجيب اللوحة دلوقتي. جرّب تاني بعد شوية.</p>' +
      '<button class="btn" type="button" id="lbRetry">جرّب تاني</button></div>';
    var b = document.getElementById('lbRetry');
    if (b) b.addEventListener('click', function () { load(); });
  }
  function load() {
    if (!window.BM_auth || !window.BM_auth.leaderboard) { empty(); return; }
    window.BM_auth.leaderboard().then(function (rows) {
      if (rows === null) { failed(); return; }
      if (!rows || !rows.length) { empty(); return; }
      var h = '<table class="board"><thead><tr><th>#</th><th>الاسم</th><th>النقاط</th><th>دروس</th></tr></thead><tbody>';
      rows.forEach(function (r, i) {
        h += '<tr' + (i < 3 ? ' class="top"' : '') + '><td class="rank">' + (i + 1) + '</td><td class="nm">' + esc(String(r.display_name || '')) + '</td><td class="pts">' + r.points + '</td><td>' + r.lessons + '</td></tr>';
      });
      box.innerHTML = h + '</tbody></table>';
    }).catch(function () { failed(); });
  }
  load();
});
</script>
'''

page = (u'<!doctype html>\n<html lang="ar" dir="rtl" data-bm="2026-12-09q">\n' + head + '\n'
        + STYLE
        + '<body class="pg-board" data-lesson="0" data-total="35">\n'
        + '<script>try{if(0)document.documentElement.className+=" locked";}catch(e){}</script>\n'
        + '<canvas id="bg" aria-hidden="true"></canvas>\n<div class="page">\n'
        + header + '\n' + BODY + footer + '\n</div>\n' + tabs + '\n' + SCRIPTS
        + '</body>\n</html>\n')

io.open(OUT + 'leader_tpl.html', 'w', encoding='utf-8').write(page)
io.open(OUT + 'leaderboard.html', 'w', encoding='utf-8').write(page.replace('{menu}', MENU))
print('ok', len(page))
