# -*- coding: utf-8 -*-
"""Builds levels 31-34 and updates the course to 34 levels (marker-based, no regex escapes)."""
import re, glob, json
from build_new_levels import NEW, TITLES, TOTAL, num, side_list_html, menu_panel_html, quiz_html


def between(s, start, end, new):
    i = s.index(start)
    j = s.index(end, i + len(start))
    return s[:i + len(start)] + new + s[j:]


def build_page(n):
    d = NEW[n]
    s = open("lesson-30.html", encoding="utf-8").read()
    s = s.replace('data-lesson="30"', f'data-lesson="{n}"')
    s = s.replace('data-total="30"', f'data-total="{TOTAL}"')
    s = s.replace('الدرس ٣٠ من ٣٠', f'الدرس {num(n)} من {num(TOTAL)}')
    s = between(s, '<title>', '</title>', f'برمجة في دقيقة — الدرس {num(n)}: {d["title"]}')
    s = between(s, '<meta name="description" content="', '">',
                f'درس {num(n)} في بايثون بالمصري: {d["title"]} — شرح مكتوب، تدريبات، وتتبّع أخطاء.')
    s = between(s, '<meta property="og:title" content="', '">',
                f'برمجة في دقيقة — الدرس {num(n)}: {d["title"]}')
    s = between(s, '<meta property="og:description" content="', '">',
                f'درس {num(n)} في بايثون بالمصري: {d["title"]}.')
    # video + download block -> written-only note
    i = s.index('  <div class="video">')
    j = s.index('  <h1 class="lesson-h1">')
    s = s[:i] + '  <div class="m-note">المستوى ده شرح مكتوب ومحرّر كود، من غير فيديو لسه.</div>\n' + s[j:]
    s = between(s, '<h1 class="lesson-h1">', '</h1>', d["title"])
    s = between(s, '<p class="lesson-lede">', '</p>', d["lede"])
    s = between(s, '<div id="lesson-body">', '  <h2 class="sec">الخطوات</h2>', d["body"] + '\n')
    steps = "\n".join(f'    <li>{x}</li>' for x in d["steps"])
    s = between(s, '<ol class="steps">', '</ol>', '\n' + steps + '\n  ')
    s = between(s, '<div class="mistake">', '</div>', f'<b>الغلطة الشائعة:</b> {d["mistake"]}')
    s = between(s, 'aria-label="محرّر كود بايثون">', '</textarea>', d["editor"])
    s = between(s, '<h2>تمرين</h2>\n    <p>', '</p>', d["exercise"])
    i = s.index('  <section class="quiz" data-lesson=')
    j = s.index('  <nav class="pager">')
    s = s[:i] + quiz_html(n, d["quiz"]) + '\n  </div>\n' + s[j:]
    if n < TOTAL:
        nxt = f'    <a class="next" href="lesson-{n+1:02d}.html"><small>الدرس الجاي</small>{TITLES[n][0]}</a>'
    else:
        nxt = '    <a class="next" href="exam.html"><small>بعد الكورس</small>الامتحان النهائي</a>'
    s = between(s, '<nav class="pager">', '</nav>', '\n' + nxt + '\n  ')
    s = between(s, '<nav class="side-list">', '</nav>', '\n' + side_list_html(active=n)[len('<nav class="side-list">'):-len('</nav>')])
    return s


def patch_existing():
    for f in sorted(glob.glob("lesson-*.html")):
        m = re.search(r'lesson-(\d+)\.html', f)
        if not m:
            continue
        n = int(m.group(1))
        s = open(f, encoding="utf-8").read()
        s = s.replace('data-total="30"', f'data-total="{TOTAL}"')
        s = s.replace('من ٣٠</span>', f'من {num(TOTAL)}</span>')
        if '<nav class="side-list">' in s:
            s = between(s, '<nav class="side-list">', '</nav>',
                        '\n' + side_list_html(active=n)[len('<nav class="side-list">'):-len('</nav>')])
        if n == 30 and '<nav class="pager">' in s:
            s = between(s, '<nav class="pager">', '</nav>',
                        '\n    <a class="next" href="lesson-31.html"><small>الدرس الجاي</small>الملفات: قراءة وكتابة</a>\n  ')
        open(f, "w", encoding="utf-8").write(s)

    s = open("lessons.html", encoding="utf-8").read()
    s = s.replace('data-total="30"', f'data-total="{TOTAL}"')
    s = between(s, '<nav class="menu-panel">', '</nav>', '\n' + menu_panel_html()[len('<nav class="menu-panel">'):-len('</nav>')])
    items = []
    for i, (t, href) in enumerate(TITLES, start=1):
        sub = "مستوى ملفات وبيانات · شرح ومحرّر وواجب وكويز" if i >= 31 else "فيديو · شرح · تدريبات وتتبّع أخطاء · واجب · كويز"
        items.append(f'    <li><a href="{href}" data-lesson="{i}"><span class="ln">{num(i)}</span><span class="lt"><b>{t}</b><small>{sub}</small></span><span class="lgo">افتح الدرس</span></a></li>')
    s = between(s, '<ol class="lessons-list">', '</ol>', '\n' + "\n".join(items) + '\n  ')
    s = s.replace('٣٠ مستوى', f'{num(TOTAL)} مستوى').replace('٣٠ دروس', f'{num(TOTAL)} مستوى')
    open("lessons.html", "w", encoding="utf-8").write(s)

    s = open("exam.html", encoding="utf-8").read()
    s = s.replace('data-total="30"', f'data-total="{TOTAL}"')
    s = between(s, '<nav class="menu-panel">', '</nav>', '\n' + menu_panel_html()[len('<nav class="menu-panel">'):-len('</nav>')])
    open("exam.html", "w", encoding="utf-8").write(s)

    for f in ("courses.html", "index.html"):
        s = open(f, encoding="utf-8").read()
        s = s.replace('٣٠ مستوى', f'{num(TOTAL)} مستوى').replace('٣٠ دروس', f'{num(TOTAL)} مستوى')
        open(f, "w", encoding="utf-8").write(s)

    s = open("exam.js", encoding="utf-8").read()
    s = s.replace("var LEVELS = 30;", f"var LEVELS = {TOTAL};")
    open("exam.js", "w", encoding="utf-8").write(s)

    s = open("hints.js", encoding="utf-8").read()
    m = re.search(r'window\.BM_HINTS = (\{.*\});', s, re.S)
    h = json.loads(m.group(1))
    for n, d in NEW.items():
        h[str(n)] = d["hints"]
    open("hints.js", "w", encoding="utf-8").write("window.BM_HINTS = " + json.dumps(h, ensure_ascii=False) + ";\n")


if __name__ == "__main__":
    for n in NEW:
        open(f"lesson-{n}.html", "w", encoding="utf-8").write(build_page(n))
    patch_existing()
    print("built levels", sorted(NEW), "total", TOTAL)
