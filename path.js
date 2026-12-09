/* ترتيب الكورسات على الموقع — مصدر واحد للحقيقة.
   عشان تضيف كورس جديد: ضيفه في courses وحدد after بكورس قبله، وضيفه في order.
   الكورس المقفول بيتفتح لما امتحان اللي قبله يتنجح. */
(function () {
  'use strict';
  window.BM_PATH = {
    order: ['python', 'exp'],
    courses: {
      python: { id: 'python', name: 'بايثون من الصفر', start: 'lesson-01.html', levels: 35, examLesson: 99, after: null },
      exp: { id: 'exp', name: 'بناء الخبرات', start: 'exp.html', levels: 16, examLesson: 299, after: 'python' }
    },
    /* مسارات مفتوحة بالتوازي، مش على خط الترتيب */
    tracks: [
      { id: 'data', name: 'تحليل البيانات من الصفر', start: 'data.html', levels: 30, examLesson: 199, open: true }
    ]
  };

  function arNum(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; });
  }

  /* rows: [{lesson: number}, ...] زي ما بترجع من BM_auth.loadProgress() */
  window.BM_pathState = function (rows) {
    var P = window.BM_PATH;
    var done = {};
    (rows || []).forEach(function (r) { done[parseInt(r.lesson, 10)] = true; });
    var out = {};
    P.order.forEach(function (id, i) {
      var c = P.courses[id];
      var prev = c.after ? out[c.after] : null;
      var isDone = !!done[c.examLesson];
      var open = !c.after || (prev && prev.state === 'done');
      var doneCount = 0;
      var first = c.id === 'python' ? 1 : (c.id === 'exp' ? 201 : 101);
      for (var n = first; n < first + c.levels; n++) if (done[n]) doneCount++;
      out[id] = {
        id: id, name: c.name, start: c.start, levels: c.levels, step: i + 1,
        doneCount: doneCount,
        state: isDone ? 'done' : (open ? 'open' : 'locked'),
        afterId: c.after || null,
        afterName: c.after ? P.courses[c.after].name : null,
        /* نص جاهز للكارت */
        cta: isDone ? 'راجع الكورس' : (open ? 'ابدأ الكورس' : 'كمّل ' + P.courses[c.after].name),
        note: isDone ? 'خلصته ✓' : (open ? 'مفتوح دلوقتي' : 'بيفتح بعد ما تخلص ' + P.courses[c.after].name)
      };
    });
    P.tracks.forEach(function (t) {
      var first = t.id === 'data' ? 101 : (t.id === 'exp' ? 201 : 1);
      var n = 0;
      for (var i = first; i < first + t.levels; i++) if (done[i]) n++;
      out[t.id] = {
        id: t.id, name: t.name, start: t.start, levels: t.levels, track: true,
        doneCount: n,
        state: done[t.examLesson] ? 'done' : 'open',
        cta: done[t.examLesson] ? 'راجع الكورس' : 'ابدأ الكورس',
        note: done[t.examLesson] ? 'خلصته ✓' : 'مفتوح دلوقتي — مسار لوحده'
      };
    });
    return out;
  };

  window.BM_pathNum = arNum;
})();
