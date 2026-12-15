# -*- coding: utf-8 -*-
"""بيبني الست كورسات الجديدة: صفحات المستويات، صفحة كل كورس، وكروت الكورسات.

التشغيل: BM_SRC=/tmp/repo BM_OUT=/tmp/repo python3 build_new_courses.py
"""
import os
import sys

SRC = os.environ.get('BM_SRC', os.path.dirname(os.path.abspath(__file__)))
OUT = os.environ.get('BM_OUT', SRC + '/').rstrip('/') + '/'
sys.path.insert(0, SRC)

# build.py بيكتب صفحات بايثون وقت الاستيراد، فبنوجّه مخرجاته لمجلد مؤقت
# عشان ميعيدش كتابة صفحات الموقع الحقيقية.
os.environ['BM_OUT'] = os.environ.get('BM_SCRATCH', '/tmp/scratch')
os.makedirs(os.environ['BM_OUT'], exist_ok=True)

import build
from nd_index import COURSES

num = build.num
esc = build.esc
MAIL = build.MAIL

HEAD = build.HEAD.replace(
    '<body data-lesson="{lesson}" data-total="{total}">',
    '<body data-course="{cid}" data-lesson="{lesson}" data-total="{total}">')

STYLE = '''<style>
.nw-lang{display:flex;gap:6px;margin:0 0 14px}
.nw-lang button{border:1.5px solid var(--line-2);background:var(--card);color:var(--t-mid);
  font:inherit;font-size:13px;padding:6px 14px;cursor:pointer}
.nw-lang button.on{background:var(--mk-cy);border-color:var(--mk-cy);color:#FFF9EA;font-weight:700}
.nw-tools{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0 4px}
.nw-tools b{font-size:13px;color:var(--t-low);align-self:center}
.nw-tools span{border:1px dashed var(--line-3);color:var(--mk-cy);border-radius:2px;
  padding:3px 10px;font-size:13px;direction:ltr}
.nw-ex{border-right:4px solid var(--mk-cy);background:rgba(190,85,39,.06);padding:12px 14px;margin:14px 0}
.nw-ex b{color:var(--mk-cy)}
ol.steps{list-style-type:arabic-indic}
ol.steps li::marker{color:var(--mk-cy);font-weight:700}
[data-l]{display:block}
[data-l="en"]{direction:ltr;text-align:left}
[data-l="en"] .lcard-head,[data-l="en"] .lcard-head b{text-align:left}
[data-l="en"] .panel-head{justify-content:flex-start}
[data-l][hidden]{display:none!important}
</style>'''

CSP = ("default-src 'self'; script-src 'self' 'unsafe-inline' 'unsafe-eval' https://accounts.google.com "
       "https://accounts.google.com/gsi/client; connect-src 'self' https://qvsyozhqpjgipdcqisux.supabase.co "
       "wss://qvsyozhqpjgipdcqisux.supabase.co https://accounts.google.com; img-src 'self' data: blob: https:; "
       "style-src 'self' 'unsafe-inline' https://accounts.google.com https://fonts.googleapis.com; "
       "font-src 'self' data: https://fonts.gstatic.com; frame-src https://accounts.google.com "
       "https://qvsyozhqpjgipdcqisux.supabase.co; base-uri 'self'; form-action 'self' https://accounts.google.com; "
       "object-src 'none'")
CSP_TAG = '<meta http-equiv="Content-Security-Policy" content="%s">\n' % CSP
HEAD = HEAD.replace('<meta charset="utf-8">', '<meta charset="utf-8">\n' + CSP_TAG, 1)

TOGGLE = ('<div class="nw-lang" id="nwLang">'
          '<button type="button" data-lang="ar" class="on">العربية</button>'
          '<button type="button" data-lang="en">English</button></div>')

LANG_JS = '''<script>/* تبديل لغة نص الدرس: عربي / English */
(function(){var K='bm_lang';
function set(l){var ar=document.querySelectorAll('[data-l="ar"]'),en=document.querySelectorAll('[data-l="en"]');
for(var i=0;i<ar.length;i++)ar[i].hidden=(l==='en');
for(var j=0;j<en.length;j++)en[j].hidden=(l!=='en');
var bs=document.querySelectorAll('#nwLang button');
for(var k=0;k<bs.length;k++)bs[k].classList.toggle('on',bs[k].getAttribute('data-lang')===l);
try{localStorage.setItem(K,l);}catch(e){}}
var saved='ar';try{saved=localStorage.getItem(K)||'ar';}catch(e){}
var bar=document.getElementById('nwLang');
if(bar)bar.addEventListener('click',function(e){var b=e.target.closest('button');if(b)set(b.getAttribute('data-lang'));});
set(saved);})();
</script>'''


def tools_html(L):
    return ('<div class="nw-tools"><b>الأدوات / Tools:</b>%s</div>'
            % ''.join('<span>%s</span>' % esc(t) for t in L['tools'].split('·')))


def secs_html(L, lang):
    out = []
    for s in L['secs']:
        head = s['h'] if lang == 'ar' else s['h_en']
        paras = s['p'] if lang == 'ar' else s['p_en']
        bullets = s['ul'] if lang == 'ar' else s['ul_en']
        inner = ''.join('    <p>%s</p>\n' % esc(p) for p in paras)
        if bullets:
            inner += '    <ul class="body-list">\n%s    </ul>\n' % ''.join(
                '      <li>%s</li>\n' % esc(b) for b in bullets)
        out.append(build.lcard('\U0001F4D6', head, inner))
    return ''.join(out)


def header(n, C, back=None):
    back = back or '%s.html' % C['prefix']
    b = '<a class="back" href="%s" aria-label="كل المستويات">&#8592;</a>' % back
    return build.site_header(None, back=b)


def side(n, C):
    total = len(C['lessons'])
    out = ['  <aside class="side" id="side">\n    <div class="side-card">\n']
    out.append('      <div class="side-head"><b>%s</b><small>%s مستوى · شرح وتطبيق وكويز</small></div>\n'
               % (esc(C['name']), num(total)))
    out.append('      <div class="side-bar"><span id="sideFill"></span></div>\n')
    pos = num(n - C['first'] + 1) if n else num(1)
    out.append('      <div class="side-count" id="sideCount">المستوى %s من %s</div>\n'
               % (pos, num(total)))
    out.append('      <nav class="side-list">\n')
    for x in C['lessons']:
        cls = ' class="on"' if x['n'] == n else ''
        out.append('        <a href="%s"%s data-lesson="%d"><span class="sn">%s</span><span class="st">%s</span></a>\n'
                   % (C['file'](x['n']), cls, x['n'], num(x['n'] - C['first'] + 1), esc(x['short'])))
    out.append('      </nav>\n    </div>\n  </aside>\n')
    return ''.join(out)


def lesson_page(C, L, prev, nxt):
    n = L['n']
    d = n - C['first'] + 1
    slug = '%s-%02d' % (C['prefix'], d)
    title = '%s — المستوى %s: %s' % (C['name'], num(d), L['title'])
    desc = L['desc'] or ('مستوى %s في %s: %s — شرح مكتوب بالعربي والإنجليزي، أدوات مسمّاة، تمرين عملي، وكويز.'
                         % (num(d), C['name'], L['title']))
    p = []
    p.append(HEAD.format(cid=C['id'], title=esc(title), desc=esc(desc),
                         base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=header(n, C), lesson=n, total=len(C['lessons']), need=0))
    p.append(STYLE)
    p.append('  <div class="course-card"><span class="cc-logo">%s</span><div class="cc-body"><b>%s</b>'
             '<span class="cc-badge">متاح الآن ✓</span><div class="cc-prog"><span id="ccFill"></span></div>'
             '<div class="cc-meta"><span id="ccCount">المستوى %s من %s</span><span class="cc-chart">▮▮▮</span></div></div></div>\n'
             % (C['icon'], esc(C['name']), num(d), num(len(C['lessons']))))
    p.append('  <div class="crumb"><a class="bc" href="courses.html"><span class="bc-home">🏠</span>'
             '<span>الكورسات</span><span class="bc-sep">‹</span><span>%s</span><span class="bc-sep">‹</span>'
             '<span class="bc-cur">المستوى %s</span></a><span class="pill done" id="donePill" hidden></span></div>\n'
             % (esc(C['name']), num(d)))
    p.append('  <div class="lesson-wrap">\n  <div class="lesson-main">\n')
    p.append('  <div id="gate" class="gate" hidden><p>المستوى ده محتاج تسجيل دخول بجوجل واشتراك في الكورس، '
             'عشان نتقدمك ونقاطك تتحفظ في حسابك. الدخول بأي حساب جوجل، والاشتراك مجاني.</p>'
             '<button class="btn g" id="gateSignIn" type="button">دخول بجوجل</button>'
             '<a class="gate-priv" href="privacy.html">إيه اللي بنحفظه؟</a></div>\n')
    clean = OUT + 'media/%s.mp4' % slug
    marked = OUT + 'media/%s-marked.mp4' % slug
    vsrc = None
    if os.path.exists(marked):
        vsrc = '%s-marked.mp4' % slug
    elif os.path.exists(clean):
        vsrc = '%s.mp4' % slug
    if vsrc:
        poster = (' poster="media/%s.jpg"' % slug) if os.path.exists(OUT + 'media/%s.jpg' % slug) else ''
        p.append('  <div class="player"><div class="video"><video controls playsinline preload="metadata" '
                 'controlsList="nodownload" disablePictureInPicture oncontextmenu="return false"%s '
                 'src="media/%s" aria-label="%s"></video><span class="vwm" aria-hidden="true">برمجة في دقيقة | Omar Hani</span>'
                 '<button class="play-big" type="button" aria-label="تشغيل الفيديو"><span>▶</span></button>'
                 '<span class="hd">HD</span></div><div class="player-cap"><b class="lesson-h1">%s</b>'
                 '<p class="lesson-lede">%s</p></div></div>\n'
                 % (poster, vsrc, esc(L['title']), esc(L['title']), esc(L['lede'])))
        p.append('  <div class="dl"><a class="btn" href="media/%s" download="barmaga-%s.mp4">⬇️ حمّل الفيديو (عليه علامة القناة)</a></div>\n'
                 % (vsrc, slug))
        p.append('  <div class="dl-note">النسخة اللي بتتحمّل عليها علامة «برمجة في دقيقة».</div>\n')
    else:
        p.append('  <div class="m-note">فيديو المستوى ده لسه بيتسجّل. الشرح المكتوب بالعربي والإنجليزي والتمرين والكويز شغالين دلوقتي.</div>\n')
    p.append('  <div class="tabs" id="lessonTabs" hidden>'
             '<button class="tab is-active" type="button" data-tab="sharh"><span class="ti">📖</span>شرح المستوى</button>'
             '<button class="tab" type="button" data-tab="code"><span class="ti">🎯</span>التمرين</button>'
             '<button class="tab" type="button" data-tab="quiz"><span class="ti">?</span>اختبر فهمك</button></div>\n')
    p.append('  <div id="lesson-body">\n  <div class="tabpanel is-active" data-tab="sharh">\n')
    p.append(TOGGLE)
    # عربي
    p.append('  <div data-l="ar">\n')
    p.append('    <div class="panel learn"><div class="panel-head"><span>💡</span><h1 class="lesson-h1">%s</h1></div>'
             '<p class="panel-body">%s</p>%s</div>\n' % (esc(L['title']), esc(L['lede']), tools_html(L)))
    p.append('  <section class="read">\n')
    p.append(secs_html(L, 'ar'))
    p.append(build.lcard('\u270d\ufe0f', 'الخطوات',
                         '<ol class="steps">\n%s</ol>\n' % ''.join('    <li>%s</li>\n' % esc(s) for s in L['steps'])))
    p.append(build.lcard('\U0001F916', 'تذكر دائمًا',
                         '<div class="tip-row">' + build.ROBOT + '<p class="tip-t">%s</p></div>' % esc(L['mistake']), 'tip'))
    p.append('  </section>\n')
    p.append('  </div>\n')
    # English
    p.append('  <div data-l="en" hidden>\n')
    p.append('    <div class="panel learn"><div class="panel-head"><span>💡</span><h1 class="lesson-h1" dir="ltr">%s</h1></div>'
             '<p class="panel-body" dir="ltr">%s</p>%s</div>\n'
             % (esc(L['title_en']), esc(L['lede_en']), tools_html(L)))
    p.append('  <section class="read">\n')
    p.append(secs_html(L, 'en'))
    p.append(build.lcard('\u270d\ufe0f', 'Steps',
                         '<ol class="steps">\n%s</ol>\n' % ''.join('    <li>%s</li>\n' % esc(s) for s in L['steps_en'])))
    p.append(build.lcard('\U0001F916', 'Remember',
                         '<div class="tip-row">' + build.ROBOT + '<p class="tip-t">%s</p></div>' % esc(L['mistake_en']), 'tip'))
    p.append('  </section>\n')
    p.append('  </div>\n')
    p.append('  </div>\n  <div class="tabpanel" data-tab="code">\n')
    p.append('  <section class="read">\n')
    p.append(build.lcard('\U0001F3AF', 'التمرين العملي',
                         '<div class="nw-ex"><b>اعمل ده بنفسك:</b><br>%s</div>'
                         '<div class="nw-ex" dir="ltr"><b>Do it yourself:</b><br>%s</div>'
                         % (esc(L['ex']), esc(L['ex_en']))))
    p.append('  </section>\n')
    p.append('  </div>\n  <div class="tabpanel" data-tab="quiz">\n')
    p.append('    <div class="panel-head quiz-head"><span>🏆</span><b>اختبر نفسك</b></div>\n')
    p.append(build.quiz_html(n, {n: L['quiz']}))
    p.append('  </div>\n  </div>\n')
    pg = []
    if prev:
        pg.append('    <a class="prev" href="%s"><small>المستوى اللي فات</small>%s</a>'
                  % (C['file'](prev['n']), esc(prev['short'])))
    if nxt:
        pg.append('    <a class="next" href="%s"><small>المستوى الجاي</small>%s</a>'
                  % (C['file'](nxt['n']), esc(nxt['short'])))
    else:
        pg.append('    <a class="next" href="%s.html"><small>بعد الكورس</small>رجوع للكورس</a>' % C['prefix'])
    p.append('  <nav class="pager">\n%s\n  </nav>\n' % '\n'.join(pg))
    p.append('  </div>\n')
    p.append(side(n, C))
    p.append('  </div>\n')
    p.append('''  <section class="contact">
    <h2>تواصل معنا</h2>
    <p>سؤال في مستوى؟ ابعت إيميل، وهنرد عليك.</p>
    <div class="links">
      <a href="mailto:%s">✉️ %s</a>
    </div>
  </section>
''' % (MAIL, MAIL))
    p.append(LANG_JS)
    p.append(build.TAIL_T.replace('{extra}', ''))
    return ''.join(p)


def hub_page(C):
    title = '%s — برمجة في دقيقة' % C['name']
    desc = C['blurb']
    p = []
    p.append(HEAD.format(cid=C['id'], title=esc(title), desc=esc(desc),
                         base='https://wird-omar-app.github.io/barmaga-minute/',
                         header=header(0, C, 'courses.html'), lesson=0, total=len(C['lessons']), need=0))
    p.append(STYLE)
    p.append('  <h1>%s</h1>\n' % esc(C['name']))
    p.append('  <p class="lede">%s</p>\n' % esc(C['blurb']))
    p.append('  <div class="lesson-wrap">\n  <div class="lesson-main">\n')
    p.append('  <div class="m-note">كل مستوى: شرح مكتوب بالعربي والإنجليزي، أدوات مسمّاة بالاسم، تمرين عملي، وكويز. الفيديوهات بتنزل مستوى مستوى.</div>\n')
    p.append('  <ul class="lessons-list">\n')
    for X in C['lessons']:
        d = X['n'] - C['first'] + 1
        p.append('    <li><a href="%s" data-lesson="%d"><span class="ln">%s</span><span class="lt"><b>%s</b>'
                 '<small>مستوى %s · %s</small></span><span class="lgo">ابدأ المستوى</span></a></li>\n'
                 % (C['file'](X['n']), X['n'], num(d), esc(X['short']), num(d), esc(C['name'])))
    p.append('  </ul>\n')
    p.append('  </div>\n')
    p.append(side(0, C))
    p.append('  </div>\n')
    p.append(build.TAIL_T.replace('{extra}', ''))
    return ''.join(p)


def main():
    made = 0
    for C in COURSES:
        for i, L in enumerate(C['lessons']):
            prev = C['lessons'][i - 1] if i else None
            nxt = C['lessons'][i + 1] if i + 1 < len(C['lessons']) else None
            open(OUT + C['file'](L['n']), 'w', encoding='utf-8').write(lesson_page(C, L, prev, nxt))
            made += 1
        open(OUT + '%s.html' % C['prefix'], 'w', encoding='utf-8').write(hub_page(C))
    print('new courses: %d levels + %d hub pages' % (made, len(COURSES)))


if __name__ == '__main__':
    main()
