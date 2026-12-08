# Build order

Two generators produce this site. Run them in this order.

1. `python3 build.py` — the original generator. Builds the course pages 1-30 from `data.py` and `quiz_data.py`.
   It writes into its own `OUT` directory and its paths are absolute to the workspace it was written in;
   adjust `sys.path` / `OUT` if you run it somewhere else.
2. `python3 build_new_levels.py && python3 nl2.py` — adds levels 31-34 (files, CSV/JSON, project
   organization, capstone) and rewrites the totals, side lists, lessons list, exam level count and
   course cards to 34 levels. `nl2.py` is the one that actually writes pages; it reads the content
   dict from `build_new_levels.py`. Running `nl2.py` twice is safe.

The method layer (plan, independent problems, debugging, code tracing, checked homework) is data, not pages:

3. `python3 build_course.py` — merges `data_b.py` (7-14), `data_c.py` (15-22), `data_d.py` (23-30) and
   `data_e.py` (31-34) into `course-data.js` (`window.BM_EXTRA`). `coursework.js` renders it into every
   lesson page at load time and enforces the homework gate on the quiz.

Notes

- Every lesson page must load `course-data.js` and `coursework.js` after `app.js`.
- Bump the `?v=` on `course-data.js` / `coursework.js` / `style.css` when you change them, or browsers
  keep the old file.
- A rebuild with `build.py` alone resets the course to 30 levels and drops the four new pages. Always
  run step 2 after it.
- The in-page Python runner is Skulpt, so it has no file system. Levels 31-33 teach real file I/O in the
  written lesson, while the editor and homework practise the same logic on lines and rows held in lists.
