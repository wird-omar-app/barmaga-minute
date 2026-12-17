# -*- coding: utf-8 -*-
"""يحط Content-Security-Policy meta في كل صفحات HTML اللي لسه مافيهاش.
بيتشغّل آخر حاجة في سلسلة البناء، وبيشتغل أكتر من مرة بأمان (idempotent)."""
import glob
import os
import re

OUT = os.environ.get('BM_OUT', '/tmp/bm/').rstrip('/') + '/'

CSP = (
    "default-src 'self'; "
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://accounts.google.com https://accounts.google.com/gsi/client; "
    "connect-src 'self' https://qvsyozhqpjgipdcqisux.supabase.co wss://qvsyozhqpjgipdcqisux.supabase.co https://accounts.google.com https://barmaga-try-ai.omarhani-python.workers.dev; "
    "img-src 'self' data: blob: https:; "
    "style-src 'self' 'unsafe-inline' https://accounts.google.com https://fonts.googleapis.com; "
    "font-src 'self' data: https://fonts.gstatic.com; "
    "frame-src https://accounts.google.com https://qvsyozhqpjgipdcqisux.supabase.co; "
    "base-uri 'self'; "
    "form-action 'self' https://accounts.google.com; "
    "object-src 'none'"
)

TAG = '<meta http-equiv="Content-Security-Policy" content="%s">\n' % CSP

# bump cache-busting version for scripts that changed in this batch
BUMPS = {'auth.js': 36, 'shell.js': 6, 'pages-ui.js': 6, 'app.js': 11}

BASE = 'https://wird-omar-app.github.io/barmaga-minute/'
NOINDEX = {'profile.html','settings.html','favorites.html','my-courses.html','leaderboard.html',
           'certificate.html','art-certificate.html','da-certificate.html','ht-certificate.html',
           'sec-certificate.html','vid-certificate.html'}

# رابط ثيم «المحرر»: أي صفحة ناقصها الرابط بيتضاف لها هنا (آخر خطوة، idempotent)
THEME = '<link rel="stylesheet" href="theme.css?v=4">'
themed = 0
for path in sorted(glob.glob(OUT + '*.html')):
    with open(path, encoding='utf-8') as f:
        s0 = f.read()
    if 'theme.css' in s0:
        s2 = re.sub(r'theme\.css\?v=\d+', 'theme.css?v=4', s0)
        if s2 != s0:
            with open(path, 'w', encoding='utf-8') as f:
                f.write(s2)
            themed += 1
        continue
    m = re.search(r'<link[^>]+href="(?:mock|style)\.css\?v=\d+"[^>]*>\s*\n', s0)
    if m:
        s1 = s0[:m.end()] + THEME + '\n' + s0[m.end():]
    else:
        m = re.search(r'</head>', s0)
        if not m:
            continue
        s1 = s0[:m.start()] + THEME + '\n' + s0[m.start():]
    with open(path, 'w', encoding='utf-8') as f:
        f.write(s1)
    themed += 1

changed = 0
skipped = 0
bumped = [0]
canon = 0
for path in sorted(glob.glob(OUT + '*.html')):
    with open(path, encoding='utf-8') as f:
        s = f.read()
    # صفحات فيها بيانات ناس: ممنوع تظهر في البحث
    if os.path.basename(path) in NOINDEX and 'name="robots"' not in s:
        _tag = '<meta name="robots" content="noindex, follow">\n'
        _m = re.search(r'<meta charset="utf-8">\s*\n', s) or re.search(r'<head[^>]*>\s*\n', s)
        if _m:
            s = s[:_m.end()] + _tag + s[_m.end():]
            with open(path, 'w', encoding='utf-8') as f:
                f.write(s)
    # canonical: صفحة واحدة لكل عنوان، وindex.html بيرجع للجذر
    if not re.search(r'<link[^>]+rel=["\']canonical["\']', s) and not os.path.basename(path).endswith('_tpl.html'):
        name = os.path.basename(path)
        href = BASE if name == 'index.html' else BASE + name
        tag = '<link rel="canonical" href="%s">\n' % href
        m = re.search(r'<meta charset="utf-8">\s*\n', s) or re.search(r'<head[^>]*>\s*\n', s)
        if m:
            s = s[:m.end()] + tag + s[m.end():]
            with open(path, 'w', encoding='utf-8') as f:
                f.write(s)
            canon += 1
    if 'Content-Security-Policy' in s:
        before = s
        # لو الصفحة فيها CSP قديم، بنستبدل محتواه بالنسخة الحالية
        s = re.sub(r'(<meta http-equiv="Content-Security-Policy" content=")[^"]*(")',
                   lambda m: m.group(1) + CSP + m.group(2), s, count=1)
        for asset, ver in BUMPS.items():
            s = re.sub(re.escape(asset) + r'\?v=\d+', asset + '?v=' + str(ver), s)
        if s != before:
            with open(path, 'w', encoding='utf-8') as f:
                f.write(s)
            bumped[0] += 1
        skipped += 1
        continue
    m = re.search(r'<meta charset="utf-8">\s*\n', s)
    if m:
        s = s[:m.end()] + TAG + s[m.end():]
    else:
        m = re.search(r'<head[^>]*>\s*\n', s)
        if not m:
            continue
        s = s[:m.end()] + TAG + s[m.end():]
    for asset, ver in BUMPS.items():
        s = re.sub(re.escape(asset) + r'\?v=\d+', asset + '?v=' + str(ver), s)
    with open(path, 'w', encoding='utf-8') as f:
        f.write(s)
    changed += 1

print('theme: %d pages linked' % themed)
print('csp: %d pages tagged, %d already had it, %d re-bumped, %d canonical added' % (changed, skipped, bumped[0], canon))
