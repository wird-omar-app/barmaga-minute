#!/usr/bin/env python3
"""بيقرا lessons.json ويكتب بلوك الفيديو في كل صفحة درس.

قاعدة واحدة: لو `lessonVideo` فاضي، الصفحة بتفضل على حلقة القناة (`episodeVideo`)
زي ما هي بالظبط. ولو فيه فيديو درس عميق، هو اللي يبقى الأساسي وحلقة القناة
تظهر تحته كـ«شوف الحلقة السريعة».

بيعدّل حاجة واحدة بس في الصفحة: تاج <video> والبلوك اللي بعده المعلّم بـclass="ep-alt".
آمن إنه يتشغّل كل مرة (idempotent)، وفيه --dry لمعاينة الفرق من غير كتابة.

الاستخدام: python3 tools/apply_lessons.py [--dry] [--only 36]
"""
import json, os, re, sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CONF = os.path.join(ROOT, 'lessons.json')
MEDIA_JSON = os.path.join(ROOT, 'media.json')


def remote_url(rel):
    """لو الملف على Release (فيه u في media.json) نستخدم الرابط المطلق."""
    try:
        d = json.load(open(MEDIA_JSON, encoding='utf-8'))
    except Exception:
        return ''
    for pk in d.get('packs', []):
        for f in pk.get('files', []):
            if f.get('p') == rel:
                return (f.get('u') or '').strip()
    return ''
VID = re.compile(r'<video\b[^>]*>', re.S)
ALT = re.compile(r'\n?\s*<p class="ep-alt".*?</p>', re.S)

def attr(tag, name):
    m = re.search(name + r'="([^"]*)"', tag)
    return m.group(1) if m else ''

def set_attr(tag, name, value):
    if re.search(name + r'="[^"]*"', tag):
        return re.sub(name + r'="[^"]*"', '%s="%s"' % (name, value), tag, count=1)
    return tag.replace('<video', '<video %s="%s"' % (name, value), 1)

def main():
    dry = '--dry' in sys.argv
    only = None
    for i, a in enumerate(sys.argv):
        if a == '--only':
            only = sys.argv[i + 1]
    conf = json.load(open(CONF, encoding='utf-8'))
    levels = conf.get('levels', conf)
    changed = 0
    for key, row in sorted(levels.items(), key=lambda kv: int(kv[0])):
        n = int(key)
        if only and str(n) != str(int(only)):
            continue
        if row.get('_pending'):
            print('SKIP lesson-%02d (معلّم _pending: الملفات لسه مش موجودة)' % n); continue
        page = os.path.join(ROOT, 'lesson-%02d.html' % n)
        if not os.path.exists(page):
            print('SKIP %s (مفيش صفحة)' % page); continue
        s = open(page, encoding='utf-8').read()
        m = VID.search(s)
        if not m:
            print('SKIP lesson-%02d (مفيش فيديو)' % n); continue
        tag = m.group(0)
        lesson_v = (row.get('lessonVideo') or '').strip()
        episode_v = (row.get('episodeVideo') or '').strip() or attr(tag, 'src')
        poster = (row.get('poster') or '').strip() or attr(tag, 'poster')
        src = lesson_v or episode_v
        src = remote_url(src) or src
        new = set_attr(tag, 'src', src)
        if poster:
            new = set_attr(new, 'poster', poster)
        out = s[:m.start()] + new + s[m.end():]
        out = ALT.sub('', out)
        if lesson_v and episode_v and episode_v != lesson_v:
            alt = ('\n    <p class="ep-alt" style="margin:10px 0 0;font:600 13px/1.6 \'Cairo\',system-ui,sans-serif">'
                   '<a href="%s">▶ شوف الحلقة السريعة</a></p>' % episode_v)
            end = out.find('</video>', out.index(new))
            pos = (end + len('</video>')) if end > 0 else (out.index(new) + len(new))
            out = out[:pos] + alt + out[pos:]
        if out != s:
            changed += 1
            if dry:
                print('DIFF lesson-%02d: src %s -> %s' % (n, attr(tag, 'src'), src))
            else:
                open(page, 'w', encoding='utf-8').write(out)
                print('UPDATED lesson-%02d -> %s' % (n, src))
    print(('معاينة: %d صفحة هتتغيّر' if dry else 'خلص: %d صفحة اتغيّرت') % changed)

if __name__ == '__main__':
    main()
