# -*- coding: utf-8 -*-
"""بيسجّل الكورسات الجديدة في الموقع: نطاقات auth.js، وقائمة progress.js،
وكروت courses.html، وبنود البحث. بيتشغّل بعد كل بناء، وبيشتغل أكتر من مرة بأمان."""
import json
import os
import re
import sys

SRC = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, SRC)
os.environ['BM_OUT'] = '/tmp/scratch'
from nd_index import COURSES  # noqa: E402

LIVE = [c for c in COURSES if len(c['lessons']) >= 30]


def read(p):
    return open(os.path.join(SRC, p), encoding='utf-8').read()


def write(p, s):
    open(os.path.join(SRC, p), 'w', encoding='utf-8').write(s)


# 1) auth.js — نطاقات المستويات وأسماء الكورسات
s = read('auth.js')
m = re.search(r'var COURSE_RANGES = \{(.*?)\};', s, re.S)
ranges = m.group(1)
names = re.search(r'var COURSE_NAMES = \{(.*?)\};', s, re.S).group(1)
for c in LIVE:
    last = c['first'] + 30
    if not re.search(r'(^|[\s{,])%s\s*:', ranges):
        ranges = ranges.rstrip() + (" " if ranges.rstrip().endswith(',') else ", ") + "%s: [%d, %d]" % (c['id'], c['first'], last)
    if not re.search(r'(^|[\s{,])%s\s*:', names):
        names = names.rstrip() + (" " if names.rstrip().endswith(',') else ", ") + "%s: '%s'" % (c['id'], c['name'])
def _dedupe(body):
    """يشيل التكرار ويحتفظ بآخر قيمة لكل مفتاح."""
    pairs = re.findall(r"([A-Za-z_]+)\s*:\s*(\[[^\]]*\]|'[^']*')", body)
    seen = {}
    order = []
    for k, v in pairs:
        if k not in seen:
            order.append(k)
        seen[k] = v
    return ', '.join('%s: %s' % (k, seen[k]) for k in order)

ranges = _dedupe(ranges)
names = _dedupe(names)
s = re.sub(r'var COURSE_RANGES = \{.*?\};', 'var COURSE_RANGES = {%s};' % ranges, s, flags=re.S)
s = re.sub(r'var COURSE_NAMES = \{.*?\};', 'var COURSE_NAMES = {%s};' % names, s, flags=re.S)
s = s.replace("function courseStart(c) { return c === 'data' ? 101 : (c === 'exp' ? 201 : (c === 'html' ? 301 : (c === 'security' ? 401 : (c === 'art' ? 501 : (c === 'video' ? 601 : 1))))); }",
              "function courseStart(c) { var r = COURSE_RANGES[c]; return r ? r[0] + 1 : 1; }")
write('auth.js', s)

# 2) progress.js — قائمة الكورسات
s = read('progress.js')
m = re.search(r'var COURSES = \[(.*?)\n  \];', s, re.S)
body = m.group(1)
for c in LIVE:
    if "id: '%s'" % c['id'] not in body:
        body = body.rstrip() + ("\n" if body.rstrip().endswith(',') else ",\n") + \
            "    { id: '%s', name: '%s', from: %d, to: %d, href: '%s-01.html' }," % (
                c['id'], c['name'], c['first'], c['first'] + 29, c['prefix'])
s = s.replace(m.group(0), 'var COURSES = [%s\n  ];' % body)
write('progress.js', s)

# 3) courses.html — كارت لكل كورس
s = read('courses.html')
anchor = '<div class="mk-c am mk-wide" data-course="exp">'
for c in LIVE:
    if 'data-course="%s"' % c['id'] in s:
        continue
    card = (
        '<div class="mk-c ok" data-course="%s"><button class="mk-fav" type="button" data-fav="%s.html" '
        'data-title="%s" aria-label="المفضلة"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.200-8-11a4.500 '
        '4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 10c0 5.800-8 11-8 11z"/></svg></button><a class="mk-cover" href="%s.html" '
        'aria-label="%s" style="position:absolute;inset:0;z-index:1"></a><span class="mk-chip ok">متاح ✓</span><div class="top">'
        '<span class="art"><img src="%s" alt="" loading="lazy"></span><div class="tx"><h3>%s</h3><p>%s</p></div></div>'
        '<div class="mk-meter"><span class="mk-bar"><i data-bar="%s"></i></span><span class="mk-cnt">درس<b>٣٠</b></span></div>'
        '<div class="mk-cta-row"><span class="mk-btn" data-start><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 4.5v15l13-7.500z"/>'
        '</svg><b>ابدأ الكورس</b></span><span class="mk-chev">‹</span></div></div>'
        % (c['id'], c['prefix'], c['name'], c['prefix'], c['name'], c['art'], c['name'],
           c['blurb'].split('،')[0].split(':')[0][:60], c['id']))
    s = s.replace(anchor, card + anchor, 1)
write('courses.html', s)

# 4) search-index.js — الكورسات ودروسها
s = read('search-index.js')
m = re.search(r'window\.BM_SEARCH = (\[.*\]);', s, re.S)
idx = json.loads(m.group(1))
have = set(i['h'] for i in idx)
for c in LIVE:
    if '%s.html' % c['prefix'] not in have:
        idx.append({'t': c['name'], 'h': '%s.html' % c['prefix'], 'c': 'كورس'})
    for L in c['lessons']:
        f = c['file'](L['n'])
        if f not in have:
            idx.append({'t': 'المستوى %s: %s' % (L['n'] - c['first'] + 1, L['title']),
                        'h': f, 'c': 'درس · %s' % c['name']})
write('search-index.js', 'window.BM_SEARCH = ' + json.dumps(idx, ensure_ascii=False) + ';\n')
print('registered:', [c['id'] for c in LIVE], 'search items:', len(idx))
