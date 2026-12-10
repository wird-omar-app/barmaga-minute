# -*- coding: utf-8 -*-
"""بيبني صفحة «جرّب بنفسك» (try.html).

زي أي صفحة تانية في الموقع، الصفحة دي بتتكتب من المولّد مش بإيد:
الهيدر والفوتر والتاب بار بيتجيبوا من build.py، فأي تغيير في القشرة المشتركة
بيوصل هنا لوحده. الستايل كله في try.css ومتحوّط تحت .try- عشان مايتعارضش
مع style.css / mock.css.

التشغيل:
    python3 build_try.py                  # يكتب try.html في مكان المستودع
    BM_OUT=/tmp/site python3 build_try.py # يكتبه في مكان تاني
"""
import os
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
SRC = os.environ.get('BM_SRC', HERE)
OUT = os.environ.get('BM_OUT', HERE).rstrip('/') + '/'

# build.py بيبني كل الصفحات أول ما يتستورد، فبنوجّهه لمجلد مؤقت
# عشان مايكتبش على الموقع الحقيقي وإحنا عايزين صفحة واحدة بس.
SHELL_OUT = os.environ.get('BM_SHELL_OUT', '/tmp/bm-shell-out/')
os.makedirs(SHELL_OUT, exist_ok=True)
os.environ['BM_SRC'] = SRC
os.environ['BM_OUT'] = SHELL_OUT.rstrip('/') + '/'
sys.path.insert(0, SRC)
import build  # noqa: E402  (لازم بعد ضبط BM_OUT)

os.environ['BM_OUT'] = OUT

BASE = 'https://wird-omar-app.github.io/barmaga-minute/'
TITLE = 'جرّب بنفسك — اكتب كود بايثون وشغّله'
DESC = ('محرّر بايثون في المتصفح: اكتب الكود وشغّله من غير تسجيل. ولو فيه غلط، '
        'الموقع يقولك السطر وإيه اللي ناقص بالعربي المصري.')

# نفس سياسة أمان الموقع، بفرق واحد: الصفحة دي بتسمح بـ 'unsafe-eval' لأن محرّك
# بايثون اللي في المتصفح بيبني الكود عن طريق eval. الصفحة دي بس هي اللي بتاخد
# السماح ده؛ باقي صفحات الموقع سايبينها زي ما هي.
CSP = (
    "default-src 'self'; "
    "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://accounts.google.com https://accounts.google.com/gsi/client; "
    "connect-src 'self' https://qvsyozhqpjgipdcqisux.supabase.co wss://qvsyozhqpjgipdcqisux.supabase.co https://accounts.google.com; "
    "img-src 'self' data: blob: https:; "
    "style-src 'self' 'unsafe-inline' https://accounts.google.com https://fonts.googleapis.com; "
    "font-src 'self' data: https://fonts.gstatic.com; "
    "frame-src https://accounts.google.com https://qvsyozhqpjgipdcqisux.supabase.co; "
    "base-uri 'self'; "
    "form-action 'self' https://accounts.google.com; "
    "object-src 'none'"
)

SAMPLES = [
    ('hello', 'مثال ١: أول طباعة'),
    ('loop', 'مثال ٢: لوب وجمع'),
    ('list', 'مثال ٣: ليستة وشروط'),
    ('func', 'مثال ٤: دالة'),
    ('dict', 'مثال ٥: ديكشنري'),
]

BODY = '''  <div class="try-wrap">
    <section class="try-hero">
      <h1>جرّب بنفسك</h1>
      <p>اكتب أي كود بايثون هنا وشغّله على طول — <b>من غير تسجيل</b> ومن غير ما تنزّل أي حاجة.
      ولو الكود فيه غلط، مش هنسيبك مع رسالة إنجليزي: هنقولك الغلط في السطر الكام، وإيه اللي ناقص، وتجرّب إيه.</p>
    </section>

    <section class="try-box" aria-label="محرّر الكود">
      <div class="try-bar">
        <label class="try-pick"><span>مثال جاهز</span>
          <select id="tryExamples">
            <option value="">اختار مثال…</option>
{samples}
          </select>
        </label>
        <div class="try-actions">
          <button type="button" class="try-btn try-run" id="tryRun">شغّل الكود ▶</button>
          <button type="button" class="try-btn try-ghost" id="tryClear">امسح</button>
        </div>
      </div>

      <div class="try-edit">
        <div class="try-gutter" id="tryGutter" aria-hidden="true"><i>1</i></div>
        <textarea id="tryCode" class="try-code" dir="ltr" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" aria-label="اكتب كود بايثون هنا">print("أهلاً بيك في جرّب بنفسك")
print("عدّل السطر ده أو اكتب كودك من الأول")</textarea>
      </div>

      <p class="try-status" id="tryStatus" aria-live="polite">دوس «شغّل الكود» أو Ctrl + Enter.</p>

      <div class="try-err" id="tryErr" hidden></div>

      <div class="try-outwrap" id="tryOutWrap" hidden>
        <div class="try-outhead"><b>الناتج</b><span id="tryOutNote"></span></div>
        <pre class="try-out" id="tryOut" dir="ltr"></pre>
      </div>
    </section>

    <section class="try-chips">
      <h2>جرّب غلطة من دول</h2>
      <p>دوس على أي واحدة: الكود بيتحط في المحرّر، والموقع يقولك الغلط فين وإيه اللي ناقص.</p>
      <div class="try-chipwrap" id="tryChips"></div>
    </section>

    <p class="try-foot">المحرّك بيشتغل جوه المتصفح، وأول تشغيل بيحمّل حوالي ١ ميجا مرة واحدة وبعدها بيبقى جاهز.
    الكود اللي بتكتبه مابيتبعتش لأي سيرفر ومابيتحفظش — أول ما تقفل الصفحة بيروح.</p>
  </div>
'''


def page():
    samples = '\n'.join(
        '            <option value="%s">%s</option>' % (k, label) for k, label in SAMPLES)
    body = BODY.replace('{samples}', samples)
    parts = [
        build.HEAD.format(
            title=build.esc(TITLE), desc=build.esc(DESC), base=BASE,
            header=build.site_header(0), lesson=0, total=len(build.LESSONS), need=0),
        body,
        build.TAIL('<script src="try-prep.js?v=1"></script>\n'
                   '<script src="try-errors.js?v=1"></script>\n'
                   '<script src="try.js?v=1"></script>\n'),
    ]
    html = ''.join(parts)
    html = html.replace(
        '<meta charset="utf-8">\n',
        '<meta charset="utf-8">\n'
        '<meta http-equiv="Content-Security-Policy" content="%s">\n' % CSP, 1)
    html = html.replace(
        '</head>',
        '<link rel="canonical" href="%stry.html">\n'
        '<link rel="stylesheet" href="try.css?v=1">\n</head>' % BASE, 1)
    return html


if __name__ == '__main__':
    open(OUT + 'try.html', 'w', encoding='utf-8').write(page())
    print('try.html ok')
