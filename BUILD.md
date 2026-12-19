# How to build this site

Two generators. Run both after any content change.

1. `python3 build.py` — builds every page from the data: all 35 lesson pages, `index.html`,
   `lessons.html`, `courses.html`, `exam.html`, `privacy.html`, `leaderboard.html`, `hints.js`.
   Content comes from `data.py` (lesson text, editor output, hints) and `quiz_data.py` (quiz questions).
   Lesson count, page headers ("الدرس ٣١ من ٣٤"), side lists, prev/next links, menus and the exam gate
   all follow `len(LESSONS)`, so adding a level to `data.py` + `quiz_data.py` is enough.
   Its paths (`sys.path`, `OUT`, templates) are absolute to the machine it was written on; point them at
   your checkout before running it elsewhere.

2. `python3 build_course.py` — merges `data_b.py` (levels 7-14), `data_c.py` (15-22), `data_d.py` (23-30)
   and `data_e.py` (31-35) into `course-data.js` (`window.BM_EXTRA`). This is the method layer: plan,
   independent problems, debugging, code tracing and the checked homework. `coursework.js` renders it
   into every lesson page at load time and enforces the homework gate on the quiz. It is data, not pages,
   which is why `build.py` does not produce it.

3. `python3 build_data.py` — builds the data-analysis course: `da-01.html` … one page per level,
   `data.html` (its list page), `da-data.js` (the method layer for those levels) and `da-hints.js`.
   Content lives in `da_data.py`, `da_quiz.py` and `da_method.py`; levels are numbered 101+ internally so
   progress and points never collide with the Python course, and each page shows the level as n-100.
   It imports `build.py` for the shared shell, so run `build.py` first.

Notes

- Every lesson page must load `course-data.js` and `coursework.js` after `app.js`. `build.py` adds both.
- Bump the `?v=` on `course-data.js` / `coursework.js` / `style.css` when you change them, or browsers
  keep the old file.
- `build.py` writes `hints.js`, so edit hints in `data.py`, never in `hints.js`.
- The data course pages carry `data-course="data"` on the body; `auth.js` uses it to gate and count progress
  within 101+ only, and `coursework.js` renders their method layer from `da-data.js`.
- Level 35 (the four types + list comprehension) was added after the big port: its content is appended at
  the end of `data.py` (`LESSONS.append`), `quiz_data.py` (`QUIZ[35]`) and `data_e.py` (`DATA["35"]`), so a
  rewrite of those literals would drop it. Move it inside the literals if you ever restructure them.
- The in-page Python runner is Skulpt, so it has no file system and no `json` module. Levels 31-33 teach
  real file I/O and CSV/JSON in the written lesson, while the editor and homework practise the same logic
  on lines and rows held in lists.
- `build_new_levels.py` and `nl2.py` were the temporary patch scripts that first added levels 31-34.
  Their content now lives in `data.py` / `quiz_data.py`, `build.py` reproduces every page byte for byte
  without them, and they were deleted. Do not bring them back into the chain.

## شات المدربين

- `python3 build_chat.py` — بيبني `chat.html` لوحده من قالبه في نفس الملف. مش بيعيد بناء أي صفحة تانية.
- المنطق في `trainer-chat.js`، والستايل في `chat.css` (مستقل تماماً، مش بيلمس `style.css`).
- السكيمة والصلاحيات في `sql/2026-12-10_trainer_chat.sql`: `bm_chat_threads` و`bm_chat_messages`
  و`bm_trainer_heads` (مين رئيس المدربين)، وكل الحماية بـ RLS.
- لينك الشات في القايمة والتبويب بيتضاف من `shell.js` للمدربين ورئيس المدربين بس،
  والإخفاء ده شكلي — RLS هي اللي بتمنع الباقي.
- لو غيّرت `chat.css` أو `trainer-chat.js` زوّد `?v=` في `build_chat.py`.

## أدوات المبرمج والنقاط والحركة

- `python3 build_tools.py` — بيبني `tools.html` من قالب `settings.html` (نفس الهيدر والفوتر والتبويبات).
  الأدوات نفسها في `tools.js` والستايل في `tools.css`. أي أداة جديدة = عنصر في مصفوفة `TOOLS`
  جوه `tools.js` وبس؛ القايمة والبحث واللينك المباشر (`tools.html#json`) بيتبنوا لوحدهم.
  كل الحساب في المتصفح، ومفيش أي أداة بتبعت بيانات لأي سيرفر.
- `bits.css` + `bits.js` — طبقة الحركة (مستوحاة من React Bits): تقسيم العنوان كلمات، ظهور عند
  التمرير، عدّاد أرقام، ميل خفيف للكروت، وزراير بتتحرك مع الماوس. مسطّحة زي `theme.css`:
  مفيش تدرجات ولا ظلال ولا حواف مدوّرة، وبتحترم `prefers-reduced-motion`. بتتحمّل من `shell.js`
  وبتشتغل على العناصر الموجودة، فمفيش صفحة HTML اتلمست.
- `progress.css` + `progress.js` — النقاط والمستويات والشارات وسلسلة الأيام. بيبني
  `window.BM_STATS` اللي `pages-ui.js` و`courses-ui.js` مستنيينه (كان مش بيتبني من أي حاجة،
  فصفحة الملف الشخصي كانت بتفضل على حالة «سجّل دخولك»). سلّم المستويات والشارات في أول
  `progress.js`. قراءة بس: مفيش كتابة في الداتابيز من الملف ده.
- `shell.js` هو اللي بيحمّل الأربعة ملفات دول في كل الصفحات. لو غيّرت أي ملف منهم، زوّد الرقم
  في `?v=` بتاعه جوه `shell.js`، وزوّد `?v=` بتاع `shell.js` نفسه في الصفحات (أو شغّل `build.py`).

## بانر الفيديو في الرئيسية

- `assets/hero-badge.mp4` — بانر البادج: ١٠ ثواني بيلف على طول (البادج بيعمل زوم ويرجع مكانه)،
  و`assets/hero-badge.jpg` أول فريم منه كـ`poster` عشان الصفحة تبان قبل ما الفيديو يجهز.
- الماركب في `hero-badge.css` + أول سكشن في `index.html` (`.hh-banner`)، و`build.py` بيولّد نفس
  السكشن (`BANNER` جوه `home_page`) وبيحط لينك الـCSS في هيد الرئيسية بس.
- الفيديو `muted` + `loop` + `playsinline` — لازم كده عشان المتصفحات تشغّله لوحدها من غير كليك،
  وبيقف لو المستخدم عامل `prefers-reduced-motion`.
- لو غيّرت الفيديو، غيّر اسمه أو زوّد `?v=` في `BANNER` عشان الكاش.

## صفحة المحرّر لوحدها (editor.html)

- `editor.html` صفحة فاضية بالقصد: مفيش هيدر ولا قايمة ولا فوتر ولا تاب بار — المحرّر وبس.
  الشاشة مقسومة نصين: المحرّر (الكود) على الشمال، والناتج على اليمين. الصفحة RTL، والتقسيم
  بـ`flex-direction: row-reverse` على `.try-wrap` عشان المحرّر (أول عنصر في الـHTML) يقع على الشمال.
- المكوّن نفسه هو مكوّن `try.html` بالظبط: نفس `try.js` و`try-errors.js` و`try-prep.js` ونفس
  `try.css`. متلمسش الملفات دي عشان الصفحتين شغالين بيها — أي تغيير فيها بيأثر على `try.html` كمان.
- `editor.css` هو ستايل الصفحة بس: الخطوط، الخلفية، تقسيم الشاشة، ومقاسات الموبايل. `?v=` بتاعه
  في `editor.html` وفي `build_editor.py` لازم يتغيّروا مع بعض لو عدّلت فيه.
- هيدر «الناتج» ثابت فوق خانة الناتج، وقبل التشغيل مكتوب في الخانة «الناتج هيظهر هنا»؛ الاتنين
  بيتظبطوا بـCSS على `[hidden]` من غير JS زيادة. كارت شرح الغلط بالمصري بيظهر برضه في خانة الناتج.
- تحت ٦٤٠px نفس التقسيم بس بخطوط وأزرار أصغر (٦٠٪ كود / ٤٠٪ ناتج)، ومفيش سكرول للصفحة نفسها.
- الصفحة بتتولّد من `build_editor.py` (مش `build.py`): `python3 build_editor.py`، أو
  `BM_OUT=/tmp/site python3 build_editor.py` تكتبها في مكان تاني. الملف بيطلع مطابق لـ`editor.html`
  حرف بحرف، فأي تعديل في الصفحة يتعمل في الاتنين.

## Deploy: how the site is published, and the fallback switch

- The site publishes through GitHub Actions: every push to `main` runs "pages build and deployment",
  which builds a Jekyll artifact and deploys it. The repo is about 490 MB, of which ~448 MB is lesson
  video the pages play themselves, so each deploy uploads and publishes that whole artifact. That is the
  price of hosting the videos here, and it is the reason a deploy can take several minutes.
- On Dec 13, 2026 one deploy published `style.css` and `shell.js` as 0-byte objects: the CDN answered
  `content-length: 0` with an etag ending in `-0` and a Range request answered `bytes */0`, while the repo
  copies were 79,118 and 5,180 bytes. Visitors got an unstyled page. The objects came back correct on
  their own, with no commit and no new deploy, so nothing in the repo was wrong.
- A queued or failed deploy is not a repo problem. Check the run first, re-run the failed job from the
  Actions page, and re-measure before changing anything.

### Fallback: serve the branch directly (no Actions artifact)

Use this only if a public asset serves 0 bytes while the repo copy has its real size, and a fresh deploy
does not fix it. Serving the branch root takes Actions out of the path, so Pages publishes the repo bytes
as they are.

1. Add an empty `.nojekyll` file at the repo root. It stops Jekyll preprocessing, so files and folders
   that start with `_` are published as they are.
2. Repo Settings → Pages → Build and deployment → Source: switch "GitHub Actions" to "Deploy from a
   branch", Branch `main`, Folder `/ (root)`. Save.
3. Wait for the "pages build and deployment" run for that change to finish.
4. Verify from outside, with a cache-buster so you are not reading a cached copy:

   ```
   curl -s -o /dev/null -w "%{size_download}\n" "https://wird-omar-app.github.io/barmaga-minute/style.css?cb=$(date +%s)"
   curl -s -o /dev/null -w "%{size_download}\n" "https://wird-omar-app.github.io/barmaga-minute/shell.js?cb=$(date +%s)"
   ```

   `style.css` must print 79118 and `shell.js` 5180 (compare any file against
   `https://raw.githubusercontent.com/wird-omar-app/barmaga-minute/main/<file>`). Then open `index.html`
   and one lesson page at phone width: dark background, green CTA, cards laid out. Check `lesson-32.html`
   and one `da-*.html` page load too.
5. Nothing in the pages or the CSS changes for the switch: every asset is linked with a relative path.
6. To go back to Actions later: Settings → Pages → Source: "GitHub Actions".

Do not re-point pages at `raw.githubusercontent.com` URLs to work around a bad deploy. Raw serves
`text/plain`, so the CSS would not apply, and the site would then depend on a second host.

## تحميل الكورس كله (download-course.js)

- كارت «حمّل الكورس كله» في صفحة الكورس. عدد الدروس من `a[data-lesson]` في الصفحة نفسها،
  والحجم من `media.json` (مقاس وهاش كل فيديو). درس جديد من غير سطر في `media.json` بياخد
  حجم تقريبي والكارت بيقول «تقريبي».
- الملف بيتحمّل من الصفحة: `<script src="download-course.js?v=2"></script>` قبل `</body>`.
  الصفحات المشمولة: `lessons.html` (بايثون) و`data.html` و`html.html` و`security.html`
  و`video.html` و`art.html` و`ai.html` و`mob.html` و`cld.html` و`gam.html` و`dbs.html`
  و`adv.html`. `montage.html` مش مشمول: كل فيديوهاته في صفحة واحدة ومفيش دروس منفصلة.
- التحميل بيكتب في نفس مخزن `download.js` (IndexedDB `bm_media_v1`) بمفتاح رقم الدرس،
  فحالة «محمّل ✓» في صفحة الدرس وصفحة الإعدادات بتشتغل لوحدها من غير أي ربط زيادة.
- CSP كل صفحة فيها فيديو لازم يكون فيها `media-src 'self' blob: https:` وإلا المتصفح
  بيرفض يشغّل الفيديو من الملف المحلي (blob:) ويرجّع خطأ في الفيديو.
- `download.js` بيحطّ الملف المحلي في `src` وفي `data-src` مع بعض، عشان لو الصفحة رجّعت
  الفيديو من `data-src` بعد الدخول يفضل بيشغّل من الملف مش من النت.
- أي تغيير في `download-course.js` أو `download.js` = زوّد `?v=` بتاعه في الصفحات.
