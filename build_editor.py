# -*- coding: utf-8 -*-
"""بيبني صفحة المحرّر لوحده (editor.html).

الصفحة دي فاضية بالقصد: مافيش هيدر ولا قايمة ولا فوتر ولا تاب بار — المحرّر وبس.
والشاشة مقسومة نصين: المحرّر (الكود) على الشمال، والناتج على اليمين.
عشان كده مش بتستورد build.py (اللي بيبني القشرة وكل الصفحات)، وبتكتب ملف واحد.

المكوّن نفسه هو مكوّن try.html بالظبط: نفس try.js و try-errors.js و try-prep.js
ونفس try.css — الفرق في الصفحة والتقسيم بس (editor.html + editor.css).

التشغيل:
    python3 build_editor.py                  # يكتب editor.html في مكان المستودع
    BM_OUT=/tmp/site python3 build_editor.py # يكتبه في مكان تاني
"""
import os

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.environ.get('BM_OUT', HERE).rstrip('/') + '/'

BASE = 'https://wird-omar-app.github.io/barmaga-minute/'
TITLE = 'محرر بايثون — برمجة في دقيقة'
DESC = ('محرر بايثون في المتصفح: صفحة فاضية فيها المحرّر وبس. '
        'الكود على الشمال والناتج على اليمين. اكتب الكود وشغّله من غير تسجيل، '
        'ولو فيه غلط الموقع يقولك السطر وإيه اللي ناقص بالمصري.')

# نفس سياسة أمان الموقع ونفس السماح اللي في try.html: محرّك بايثون في المتصفح
# بيستخدم eval، والصفحة دي مافيهاش تسجيل ولا جلسة ولا سيرفر.
CSP = (
    "default-src 'self'; "
    "script-src 'self' 'unsafe-inline' 'unsafe-eval'; "
    "connect-src 'self'; "
    "img-src 'self' data: blob:; "
    "style-src 'self' 'unsafe-inline'; "
    "font-src 'self' data:; "
    "base-uri 'self'; "
    "form-action 'self'; "
    "object-src 'none'"
)

PAGE = '''<!doctype html>
<html lang="ar" dir="rtl" data-bm="2026-12-11f">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="{csp}">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{title}</title>
<meta name="description" content="{desc}">
<meta name="theme-color" content="#0B0C0E">
<meta name="robots" content="noindex">
<link rel="icon" href="logo.jpg">
<link rel="apple-touch-icon" href="logo.jpg">
<link rel="canonical" href="{base}editor.html">
<link rel="stylesheet" href="try.css?v=1">
<link rel="stylesheet" href="editor.css?v=2">
</head>
<body>
<main class="ed-main">
  <div class="try-wrap ed-split">

    <section class="ed-pane ed-pane-code" aria-label="محرّر الكود">
      <div class="try-bar">
        <div class="try-actions">
          <button type="button" class="try-btn try-run" id="tryRun">شغّل الكود ▶</button>
          <button type="button" class="try-btn try-ghost" id="tryClear">امسح</button>
        </div>
      </div>

      <div class="try-edit">
        <div class="try-gutter" id="tryGutter" aria-hidden="true"><i>1</i></div>
        <textarea id="tryCode" class="try-code" dir="ltr" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="اكتب كود بايثون هنا">print("أهلاً بيك")
print("اكتب كودك")</textarea>
      </div>

      <p class="try-status" id="tryStatus" aria-live="polite">Ctrl + Enter بيشغّل الكود.</p>
    </section>

    <section class="ed-pane ed-pane-out" aria-label="الناتج">
      <div class="try-outhead"><b>الناتج</b><span id="tryOutNote"></span></div>

      <div class="try-outwrap" id="tryOutWrap" hidden>
        <pre class="try-out" id="tryOut" dir="ltr"></pre>
      </div>

      <div class="try-err" id="tryErr" hidden></div>

      <p class="ed-placeholder">الناتج هيظهر هنا</p>
    </section>

  </div>
</main>
<script src="try-prep.js?v=1"></script>
<script src="try-errors.js?v=1"></script>
<script src="try.js?v=1"></script>
</body>
</html>
'''


def esc(s):
    return (s.replace('&', '&amp;').replace('<', '&lt;')
            .replace('>', '&gt;').replace('"', '&quot;'))


def page():
    return PAGE.format(csp=CSP, title=esc(TITLE), desc=esc(DESC), base=BASE)


if __name__ == '__main__':
    with open(OUT + 'editor.html', 'w', encoding='utf-8') as f:
        f.write(page())
    print('editor.html ok')
