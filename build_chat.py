#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""بيبني صفحة شات المدربين (chat.html) من قالب واحد.

الصفحة بتتحط جنب باقي صفحات الموقع وبتاخد نفس الهيدر والفوتر والتبويب السفلي.
المنطق كله في trainer-chat.js والستايل في chat.css (مستقل، مش بيلمس style.css).

التشغيل: python3 build_chat.py
"""

import os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'chat.html')

CSP = ("default-src 'self'; script-src 'self' 'unsafe-inline' https://accounts.google.com "
       "https://accounts.google.com/gsi/client; connect-src 'self' "
       "https://qvsyozhqpjgipdcqisux.supabase.co wss://qvsyozhqpjgipdcqisux.supabase.co "
       "https://accounts.google.com; img-src 'self' data: blob: https:; "
       "style-src 'self' 'unsafe-inline' https://accounts.google.com https://fonts.googleapis.com; "
       "font-src 'self' data: https://fonts.gstatic.com; frame-src https://accounts.google.com "
       "https://qvsyozhqpjgipdcqisux.supabase.co; base-uri 'self'; "
       "form-action 'self' https://accounts.google.com; object-src 'none'")

BASE = 'https://wird-omar-app.github.io/barmaga-minute/'
STAMP = '2026-12-10a'
TITLE = 'شات المدربين — برمجة في دقيقة'
DESC = 'محادثة المدربين مع رئيس المدربين جوه منصة برمجة في دقيقة.'

HEADER = '''<header class="mk-top">
  <div class="mk-in">
    <details class="drawer mk-menu"><summary class="burger" aria-label="القائمة">☰</summary><nav class="drawer-panel">
        <a href="index.html"><span class="n">🏠</span><span>الرئيسية</span></a>
        <a href="courses.html"><span class="n">🎓</span><span>الكورسات</span></a>
        <a href="my-courses.html"><span class="n">📚</span><span>دروسي</span></a>
        <a href="favorites.html"><span class="n">★</span><span>المفضلة</span></a>
        <a href="settings.html"><span class="n">⚙️</span><span>الإعدادات</span></a></nav></details>
    <div class="mk-logo"><a href="index.html" aria-label="برمجة في دقيقة — الصفحة الأولى"><img src="assets/mock/logo.webp" alt="برمجة في دقيقة by Omar Hani" width="190" height="52"></a><span class="mk-coach"><i>المدرب</i><b>عمر هاني</b></span></div>
    <button class="mk-user user-chip" id="authBtn" type="button"><span class="mk-av"><img src="assets/mock/avatar.png" alt="" width="44" height="44" id="mkAv"></span><span class="mk-ut"><small id="mkHi">أهلاً بك</small><b id="authName">دخول بجوجل</b><em id="mkLevel" hidden></em></span></button>
    <a class="mk-pts" href="profile.html" aria-label="النقاط الحالية"><img src="assets/mock/trophy.webp" alt="" width="30" height="32"><span><small>النقاط الحالية</small><b id="mkPts">—</b></span></a>
  </div>
</header>'''

TABS = '''<nav class="mk-tabs" aria-label="التنقل الرئيسي"><div class="mk-tabs-in">
<a href="index.html" data-tab="home"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 3 11h2.5v9h5v-6h3v6h5v-9H21z"/></svg><span>الرئيسية</span></a>
<a href="courses.html" data-tab="courses"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3 1 8.5l11 5.5 9-4.5V15h2V8.5zM5 13.2V17c0 1.7 3.1 3 7 3s7-1.3 7-3v-3.8l-7 3.5z"/></svg><span>الكورسات</span></a>
<a href="my-courses.html" data-tab="lessons"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2zm6 4v8l6-4z"/></svg><span>دروسي</span></a>
<a href="favorites.html" data-tab="favorites"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-8-5.2-8-11a4.5 4.5 0 0 1 8-2.8A4.5 4.5 0 0 1 20 10c0 5.800-8 11-8 11z"/></svg><span>المفضلة</span></a>
<a href="settings.html" data-tab="settings"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M19.400 13a7.500 7.500 0 0 0 0-2l2.100-1.600-2-3.500-2.500 1a7.600 7.600 0 0 0-1.700-1L15 3.200h-4l-.4 2.700a7.600 7.600 0 0 0-1.700 1l-2.500-1-2 3.500L6.600 11a7.500 7.500 0 0 0 0 2l-2.100 1.600 2 3.500 2.500-1c.5.400 1.100.7 1.700 1l.4 2.700h4l.4-2.700c.6-.3 1.200-.6 1.700-1l2.500 1 2-3.500zM13 15.500a3.500 3.500 0 1 1 0-7 3.500 3.500 0 0 1 0 7z" transform="translate(-1 0)"/></svg><span>الإعدادات</span></a>
<a href="chat.html" data-tab="chat" data-chat-link="1"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg><span>شات</span></a>
</div></nav>'''

MAIN = '''<div class="tc" id="tc">
  <div class="tc-top"><h1><svg class="tc-ico" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 4h16a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4v-4H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z"/></svg>شات المدربين</h1><span class="tc-tag">للمدربين بس</span></div>
  <p class="tc-sub" id="tcSub" style="margin:-6px 0 12px;color:#9db3e6;font-size:.875rem;line-height:1.8">محادثة بين المدرب ورئيس المدربين.</p>

  <section class="tc-card" id="tcGate" hidden></section>

  <div class="tc-body" id="tcBody" hidden>
    <aside class="tc-list" id="tcList" hidden>
      <div class="tc-list-h"><span>محادثات المدربين</span><span class="tc-badge" id="tcBadge" hidden>٠</span></div>
      <div class="tc-threads" id="tcThreads"></div>
    </aside>

    <section class="tc-thread" id="tcThread">
      <header class="tc-th">
        <button class="tc-back" id="tcBack" type="button" aria-label="رجوع للقايمة">›</button>
        <div><b id="tcWho">رئيس المدربين</b><small id="tcWhoSub"></small></div>
      </header>
      <div class="tc-msgs" id="tcMsgs" aria-live="polite" aria-label="الرسايل"></div>
      <div class="tc-empty" id="tcEmpty" hidden></div>
      <p class="tc-err" id="tcErr" hidden></p>
      <form class="tc-form" id="tcForm" autocomplete="off">
        <textarea id="tcInput" rows="1" maxlength="2000" placeholder="اكتب رسالتك لرئيس المدربين..." aria-label="نص الرسالة"></textarea>
        <button class="tc-send" id="tcSend" type="submit">إرسال</button>
      </form>
    </section>
  </div>
</div>'''

TAIL = '''<script>/* حماية المحتوى: منع النسخ والقص والقائمة اليمين، ما عدا الكود والمحرر */
(function(){var ok=function(t){return !!(t&&t.closest&&t.closest('pre,code,textarea,.code,.editor,.ht-editor,input,[contenteditable="true"]'));};
["copy","cut"].forEach(function(ev){document.addEventListener(ev,function(e){if(!ok(e.target)){e.preventDefault();}},true);});
document.addEventListener("contextmenu",function(e){if(!ok(e.target)){e.preventDefault();}},true);})();</script>
<footer class="sig"><div class="sig-in"><span class="sig-name">OMAR HANI</span><span class="sig-tag">تعلم .. طور نفسك .. حقق أحلامك</span><span class="sig-bars"><i></i><i></i><i></i></span></div><div class="sig-links"><a href="privacy.html">سياسة الخصوصية</a><a href="rights.html">حقوق المحتوى والشروط</a><span class="sig-cr">جميع الحقوق محفوظة — عمر هاني — ٢٠٢٦</span></div></footer>
</div>
''' + TABS + '''
<script src="config.js?v=3"></script>
<script src="auth.js?v=36"></script>
<script src="checks.js?v=5"></script>
<script src="app.js?v=10"></script>
<script src="path.js?v=1"></script>
<script src="path-ui.js?v=1"></script>
<script src="shell.js?v=6"></script>
<script src="trainer-chat.js?v=2"></script>
</body>
</html>
'''

HTML = '''<!doctype html>
<html lang="ar" dir="rtl" data-bm="{stamp}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<link rel="canonical" href="{base}chat.html">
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
<link rel="stylesheet" href="mock.css?v=16">
<link rel="stylesheet" href="theme.css?v=1">
<link rel="stylesheet" href="chat.css?v=4">
<meta name="robots" content="noindex">
</head>
<body class="pg-chat" data-lesson="0" data-total="35">
<script>try{if(0)document.documentElement.className+=" locked";}catch(e){}</script>
<canvas id="bg" aria-hidden="true"></canvas>
<div class="page">
{header}
<main>
{main}
</main>
{tail}'''


def build():
    html = HTML
    for k, v in (('{stamp}', STAMP), ('{csp}', CSP), ('{base}', BASE), ('{title}', TITLE),
                 ('{desc}', DESC), ('{header}', HEADER), ('{main}', MAIN), ('{tail}', TAIL)):
        html = html.replace(k, v)
    with open(OUT, 'w', encoding='utf-8') as f:
        f.write(html)
    print('wrote', OUT, len(html), 'bytes')


if __name__ == '__main__':
    build()
