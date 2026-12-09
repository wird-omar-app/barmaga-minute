# -*- coding: utf-8 -*-
"""بيبني ملفات الشكل الجديد: search-index.js (من عناوين صفحات الدروس الفعلية) ثم الصفحات الجديدة.
شغّله بعد build.py و build_data.py و build_exp.py."""
import os, re, json, html as _h
OUT = os.environ.get('BM_OUT', '/tmp/bm/').rstrip('/') + '/'
def title_of(f):
    t = open(OUT + f, encoding='utf-8').read()
    m = re.search(r'<title>(.*?)</title>', t, re.S)
    if not m: return None
    s = _h.unescape(m.group(1)).replace('— برمجة في دقيقة', '').replace('برمجة في دقيقة —', '').replace('— برمج في دقيقة', '').strip(' —-')
    return s
def build_search():
    items = []
    courses = [('بايثون من الصفر', 'lessons.html', 'كورس'), ('تحليل البيانات', 'data.html', 'كورس'), ('بناء الخبرات', 'exp.html', 'كورس')]
    for t, h, c in courses: items.append({'t': t, 'h': h, 'c': c})
    for pre, label in (('lesson', 'بايثون'), ('da', 'تحليل البيانات'), ('exp', 'بناء الخبرات')):
        for f in sorted(os.listdir(OUT)):
            if re.match(r'%s-\d+\.html$' % pre, f):
                t = title_of(f)
                if t: items.append({'t': t, 'h': f, 'c': 'درس · ' + label})
    open(OUT + 'search-index.js', 'w', encoding='utf-8').write('window.BM_SEARCH = ' + json.dumps(items, ensure_ascii=False) + ';\n')
    print('search-index.js', len(items))

# ---------------------------------------------------------------- pages
import sys
sys.path.insert(0, os.environ.get('BM_SRC', '/tmp/bm'))
import build as B
BASE = 'https://wird-omar-app.github.io/barmaga-minute/'
def _page(title, desc, header, body, extra='', body_cls=''):
    h = B.HEAD.format(title=B.esc(title), desc=B.esc(desc), base=BASE, header=header, lesson=0, total=len(B.LESSONS), need=0)
    h = h.replace('<body data-lesson="0"', '<body class="%s" data-lesson="0"' % body_cls) if body_cls else h
    h = h.replace('</head>', '<meta name="robots" content="noindex">\n</head>', 1)
    return h + body + B.TAIL(extra)
SIGNIN = ('<div class="mk-note" id="%s" hidden><p>%s</p><button class="mk-btn" type="button" data-signin>دخول بجوجل</button></div>')
HEART = B.SVG_HEART
def favorites_page():
    body = ('<div class="mk-wrap">\n<div class="mk-h"><h2><svg viewBox="0 0 24 24" aria-hidden="true" style="fill:#ff5d8f"><path d="M12 21s-8-5.200-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 10c0 5.800-8 11-8 11z"/></svg> المفضلة</h2></div>\n'
            '<div id="favList" class="mk-list"></div>\n'
            '<div class="mk-note" id="favEmpty" hidden><p>مفيش حاجة في المفضلة لسه. اضغط على القلب في أي كورس أو درس عشان تلاقيه هنا.</p><a class="mk-btn" href="courses.html">شوف الكورسات</a></div>\n</div>\n')
    return _page('المفضلة — برمجة في دقيقة', 'الكورسات والدروس اللي حفظتها في المفضلة.', B.site_header(0), body, '<script src="pages-ui.js?v=1"></script>\n', 'pg-fav')
def settings_page():
    body = ('<div class="mk-wrap">\n<div class="mk-h"><h2>⚙️ الإعدادات</h2></div>\n'
      '<section class="mk-panel" id="acct"><h3>معلومات الحساب</h3>'
      '<dl class="mk-dl"><dt>الاسم</dt><dd id="sName">—</dd><dt>الإيميل</dt><dd id="sMail">—</dd><dt>الموبايل</dt><dd id="sPhone">—</dd></dl>'
      '<div class="mk-note" id="sIn" hidden><p>سجّل دخولك بجوجل عشان تشوف بيانات حسابك.</p><button class="mk-btn" type="button" data-signin>دخول بجوجل</button></div></section>\n'
      '<section class="mk-panel"><h3>المساعدة والدعم</h3><p class="mk-dim">أي سؤال أو مشكلة، ابعتلنا على الإيميل.</p><a class="mk-btn" href="mailto:' + B.MAIL + '">تواصل معنا</a></section>\n'
      '<section class="mk-panel"><h3>الخصوصية</h3><p class="mk-dim">اعرف إيه البيانات اللي بنحفظها وليه.</p><a class="mk-btn" href="privacy.html">سياسة الخصوصية</a></section>\n'
      '<button class="mk-out" id="sOut" type="button" hidden>تسجيل الخروج</button>\n</div>\n')
    return _page('الإعدادات — برمجة في دقيقة', 'بيانات حسابك والمساعدة.', B.site_header(0), body, '<script src="pages-ui.js?v=1"></script>\n', 'pg-set')
CROWN = '<img class="pf-crown" src="assets/art/crown.svg" alt="" width="22" height="18">'
def profile_page():
    hdr = ('<header class="mk-top"><div class="mk-in">'
      '<a class="pf-ic" href="settings.html" aria-label="الإعدادات"><svg viewBox="0 0 24 24"><path d="M19.400 13a7.500 7.500 0 0 0 0-2l2.100-1.600-2-3.500-2.500 1a7.600 7.600 0 0 0-1.700-1L15 3.200h-4l-.4 2.700a7.600 7.600 0 0 0-1.700 1l-2.500-1-2 3.500L6.600 11a7.500 7.500 0 0 0 0 2l-2.100 1.600 2 3.500 2.500-1c.5.400 1.100.7 1.700 1l.4 2.700h4l.4-2.700c.6-.3 1.200-.6 1.700-1l2.500 1 2-3.500zM12 15.500a3.500 3.500 0 1 1 0-7 3.500 3.500 0 0 1 0 7z"/></svg></a>'
      '<a class="mk-logo" href="index.html"><img src="assets/mock/logo.webp" alt="برمجة في دقيقة by Omar Hani" width="190" height="52"></a>'
      '<button class="pf-ic pf-bell" id="pfBell" type="button" aria-label="الإشعارات"><svg viewBox="0 0 24 24"><path d="M12 22a2.500 2.500 0 0 0 2.400-2h-4.800A2.500 2.500 0 0 0 12 22zm7-6v-5a7 7 0 0 0-5.500-6.800V3.500a1.500 1.500 0 0 0-3 0v.7A7 7 0 0 0 5 11v5l-2 2v1h18v-1z"/></svg><i class="pf-badge" id="pfBadge" hidden></i></button>'
      '</div></header>\n<div class="pf-pop" id="pfPop" hidden>مفيش إشعارات جديدة.</div>\n')
    tiles = [('pfLessons', '١٢', 'دروس مشاهدة', 'book'), ('pfCourses', '٦', 'كورسات مكتملة', 'play'), ('pfAvg', '', 'معدل التقدم', 'chart'), ('pfPts', '', 'نقطة خبرة', 'cup')]
    icons = {'book': '<svg viewBox="0 0 24 24"><path d="M3 5h7a2 2 0 0 1 2 2v13a2 2 0 0 0-2-2H3zm18 0h-7a2 2 0 0 0-2 2v13a2 2 0 0 1 2-2h7z"/></svg>',
             'play': '<svg viewBox="0 0 24 24"><path d="M7 4.500v15l13-7.500z"/></svg>',
             'chart': '<svg viewBox="0 0 24 24"><path d="M3 20h18v2H3zm2-8h3v7H5zm5-4h3v11h-3zm5-4h3v15h-3z"/></svg>',
             'cup': '<svg viewBox="0 0 24 24"><path d="M7 3h10v4a5 5 0 0 1-10 0zM5 4H2v2a4 4 0 0 0 4 4zm14 0h3v2a4 4 0 0 1-4 4zM11 13h2v4h3v2H8v-2h3z"/></svg>'}
    t = ''.join('<div class="pf-tile"><span class="ti">%s</span><b id="%s">—</b><small>%s</small></div>' % (icons[i], idd, lab) for idd, _, lab, i in tiles)
    ach = [('ach-crown', 'ملك التحديات', 'crown'), ('ach-fire', 'المتعلم النشط', 'fire'), ('ach-dev', 'مطور مبتدئ', 'dev'), ('ach-py', 'خبير بايثون', 'py'), ('ach-trophy', 'مُجتاز أول كورس', 'trophy')]
    a = ''.join('<div class="pf-ach" data-ach="%s"><img src="assets/mock/%s.webp" alt=""><span>%s</span></div>' % (k, img, lab) for img, lab, k in ach)
    rows = [('معلومات الحساب', 'user', 'pfAcct'), ('إحصائياتي وتقدمي', 'bars', 'pfStats'), ('إعدادات الإشعارات', 'bell', 'pfNotif'), ('المساعدة والدعم', 'help', 'pfHelp')]
    r = ''.join('<details class="pf-row" id="%s"><summary><span class="ri"></span><b>%s</b><i>‹</i></summary><div class="pf-body" id="%sB"></div></details>' % (idd, lab, idd) for lab, _, idd in rows)
    body = ('<div class="mk-wrap pf">\n'
      '<section class="pf-head"><div class="pf-av"><img id="pfAv" src="assets/mock/avatar.png" alt="" width="120" height="120">%s</div>'
      '<div class="pf-id"><h1><span id="pfName">—</span> <span id="pfCrown" hidden>%s</span></h1>'
      '<span class="pf-lvl" id="pfLvl" hidden>★ <b></b></span><p class="pf-tag">” معاً نحو مستقبل أرقى “</p></div></section>\n'
      '<div class="mk-note" id="pfIn" hidden><p>سجّل دخولك بجوجل عشان تشوف ملفك الشخصي وتقدمك.</p><button class="mk-btn" type="button" data-signin>دخول بجوجل</button></div>\n'
      '<section class="pf-tiles">%s</section>\n'
      '<section class="mk-panel pf-box"><div class="pf-title"><b>★ إنجازاتي</b></div><div class="pf-achs">%s</div></section>\n'
      '<section class="mk-panel pf-box"><div class="pf-title"><b>شهاداتي</b><a href="settings.html" hidden>عرض الكل ←</a></div><div id="pfCerts"></div></section>\n'
      '<section class="pf-rows">%s</section>\n'
      '<button class="mk-out" id="pfOut" type="button" hidden>⎋ تسجيل الخروج</button>\n</div>\n') % ('', CROWN.replace('class="pf-crown"', 'class="pf-crown"'), t, a, r)
    return _page('الملف الشخصي — برمجة في دقيقة', 'ملفك الشخصي: النقاط والإنجازات والشهادات.', hdr, body, '<script src="pages-ui.js?v=1"></script>\n', 'pg-prof')

def write_pages():
    for name, fn in (('favorites.html', favorites_page), ('settings.html', settings_page), ('profile.html', profile_page)):
        open(OUT + name, 'w', encoding='utf-8').write(fn())
        print(name, 'ok')
if __name__ == '__main__':
    build_search()
    write_pages()
