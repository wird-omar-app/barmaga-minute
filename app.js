(function () {
  'use strict';
  var SK_BASE = 'assets/skulpt/';
  var skPromise = null, runSeq = 0;

  /* ---------- Skulpt: loaded only when someone runs code ---------- */
  function addScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = function () { res(); };
      s.onerror = function () { rej(new Error('script ' + src)); };
      document.head.appendChild(s);
    });
  }
  function builtinRead(x) {
    if (typeof Sk.builtinFiles === 'undefined' || Sk.builtinFiles['files'][x] === undefined) {
      throw new Error("File not found: '" + x + "'");
    }
    return Sk.builtinFiles['files'][x];
  }
  function loadSkulpt() {
    if (skPromise) return skPromise;
    skPromise = addScript(SK_BASE + 'skulpt.min.js')
      .then(function () { return addScript(SK_BASE + 'skulpt-stdlib.js'); })
      .then(function () {
        Sk.configure({
          output: function () {},
          read: builtinRead,
          __future__: Sk.python3,
          inputfun: function (p) { return window.prompt(p || 'اكتب هنا'); },
          inputfunTakesPrompt: true,
          execLimit: 8000
        });
        return Sk;
      });
    skPromise.catch(function () { skPromise = null; });
    return skPromise;
  }
  function collectVars() {
    var out = {};
    try {
      Object.keys(Sk.globals || {}).forEach(function (k) {
        if (k.indexOf('__') === 0) return;
        try {
          var v = Sk.ffi.remapToJs(Sk.globals[k]);
          var t = typeof v;
          if (t === 'number' || t === 'string' || t === 'boolean' || Array.isArray(v)) out[k] = v;
        } catch (e) {}
      });
    } catch (e) {}
    return out;
  }
  function errText(e) {
    var s = String(e || '');
    if (e && e.traceback) {
      var tb = String(e.traceback).trim().split('\n').filter(Boolean);
      var last = tb[tb.length - 1] || '';
      if (last && s.indexOf(last) === -1 && /Error/.test(last)) s += ' (' + last + ')';
    }
    return s;
  }
  function runCode(code) {
    return loadSkulpt().then(function () {
      var buf = '';
      Sk.configure({ output: function (t) { buf += t; } });
      try { Sk.globals = {}; } catch (e) {}
      var name = '<stdin-' + (++runSeq) + '>';
      return Sk.misceval.asyncToPromise(function () {
        return Sk.importMainWithBody(name, false, code, true);
      }).then(function () {
        return { out: buf, err: null, vars: collectVars() };
      }, function (e) {
        return { out: buf, err: errText(e), errObj: e, vars: collectVars() };
      });
    });
  }


  /* ---------- شرح الأخطاء بالمصري (نفس مكتبة صفحة «جرّب بنفسك») ---------- */
  var exPromise = null;
  function loadExplainer() {
    if (window.BM_TRY_ERRORS) return Promise.resolve(window.BM_TRY_ERRORS);
    if (exPromise) return exPromise;
    exPromise = addScript('try-errors.js?v=4').then(function () {
      return window.BM_TRY_ERRORS;
    });
    exPromise.catch(function () { exPromise = null; });
    return exPromise;
  }

  function parseError(e) {
    var name = '', msg = '', line = 0, m;
    if (e && e.tp$name) name = String(e.tp$name);
    try {
      if (e && e.args && e.args.v && e.args.v.length && e.args.v[0] && e.args.v[0].v != null) msg = String(e.args.v[0].v);
    } catch (x) {}
    var s = String(e == null ? '' : e).trim();
    m = /^([A-Za-z]+Error|[A-Za-z]+Exception|[A-Za-z]+):\s*([\s\S]*?)\s+on line (\d+)\s*$/.exec(s);
    if (m) {
      if (!name) name = m[1];
      if (!msg) msg = m[2];
      line = parseInt(m[3], 10) || 0;
    }
    if (!name) {
      m = /^([A-Za-z]+Error|[A-Za-z]+Exception|[A-Za-z]+):/.exec(s);
      name = m ? m[1] : 'Error';
    }
    if (!msg) msg = s.replace(/^[A-Za-z]+(Error|Exception)?:\s*/, '');
    if (!line) {
      m = /line (\d+)/.exec(s);
      if (m) line = parseInt(m[1], 10) || 0;
    }
    return { name: name, message: msg, line: line || 1 };
  }

  function escHtml(v) {
    return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function copyCode(txt, btn) {
    var done = function () {
      var old = btn.textContent;
      btn.textContent = 'اتنسخ ✓';
      setTimeout(function () { btn.textContent = old; }, 2000);
    };
    var legacy = function () {
      try {
        var t = document.createElement('textarea');
        t.value = txt; t.style.position = 'fixed'; t.style.top = '-1000px';
        document.body.appendChild(t); t.select();
        var ok = document.execCommand('copy');
        document.body.removeChild(t);
        return ok;
      } catch (e) { return false; }
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done, function () { if (legacy()) done(); });
        return;
      }
    } catch (e) {}
    if (legacy()) done();
  }

  function showExplain(anchor, errObj, code) {
    if (!anchor || !anchor.parentNode) return;
    var old = anchor.parentNode.querySelector('.bm-explain');
    if (old && old.parentNode) old.parentNode.removeChild(old);
    var box = document.createElement('div');
    box.className = 'bm-explain';
    box.setAttribute('dir', 'rtl');
    box.style.cssText = 'margin-top:12px;border:1px solid #BE5527;background:#FFF9EA;padding:12px;' +
      'font-family:"Baloo Bhaijaan 2","Cairo",system-ui,sans-serif;color:#3B2C1F;line-height:1.9;font-size:14px;text-align:right';
    box.textContent = 'بنفهم الغلط…';
    anchor.parentNode.insertBefore(box, anchor.nextSibling);
    loadExplainer().then(function (E) {
      if (!E) throw new Error('no explainer');
      var info = E.explain(parseError(errObj), code);
      var ar = E.arNum || function (n) { return String(n); };
      var h = '<div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:8px">' +
        '<span style="border:1px solid #8A3B2A;color:#C4654F;padding:2px 8px;font-size:12px;font-weight:600">السطر ' +
        ar(info.line || 1) + (info.col ? ' · العمود ' + ar(info.col) : '') + '</span>' +
        '<b style="color:#C4654F">' + escHtml(info.title || '') + '</b>' +
        '<code dir="ltr" style="font-size:11px;color:#6B5641;border:1px solid #CDB994;padding:1px 6px">' + escHtml(info.ar || '') + '</code></div>';
      if (info.said) {
        h += '<p style="margin:0 0 8px;padding:8px 10px;background:#FBE9DE;border-right:3px solid #BE5527;font-weight:600">' +
          escHtml(info.said) + '</p>';
      }
      h += '<p style="margin:0 0 8px">' + escHtml(info.why || '') + '</p>';
      if (info.hint) h += '<p style="margin:0"><b style="color:#BE5527">جرّب كذا:</b> ' + escHtml(info.hint) + '</p>';
      box.innerHTML = h;
      var sug = info.fix && info.fix.code != null ? info.fix.code : info.demo;
      if (sug) {
        var wrap = document.createElement('div');
        wrap.style.cssText = 'border:1px solid #D8C6A4;margin-top:10px';
        var head = document.createElement('div');
        head.style.cssText = 'padding:6px 10px;border-bottom:1px solid #D8C6A4;font-size:12px;color:#BE5527;font-weight:600';
        head.textContent = info.fix ? 'الكود الصح' : 'مثال بيصلّح الغلط';
        var pre = document.createElement('pre');
        pre.setAttribute('dir', 'ltr');
        pre.style.cssText = 'margin:0;padding:10px;background:#F2F7EC;color:#245C3B;font-family:ui-monospace,Menlo,Consolas,monospace;' +
          'font-size:12.5px;white-space:pre-wrap;text-align:left;direction:ltr';
        pre.textContent = sug;
        wrap.appendChild(head);
        wrap.appendChild(pre);
        box.appendChild(wrap);
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.textContent = 'نسخ الكود';
        btn.style.cssText = 'margin-top:8px;padding:6px 14px;border:1px solid #BE5527;background:transparent;color:#3B2C1F;' +
          'font:inherit;cursor:pointer';
        btn.addEventListener('click', function () { copyCode(sug, btn); });
        box.appendChild(btn);
      }
    }, function () {
      box.textContent = 'مش قادرين نحمّل شرح الأخطاء دلوقتي — جرّب تحدّث الصفحة.';
    });
  }

  /* ---------- editors ---------- */
  function initEditor(root) {
    var ta = root.querySelector('textarea.code');
    var out = root.querySelector('pre.out');
    var status = root.querySelector('.status');
    var runBtn = root.querySelector('.run');
    var resetBtn = root.querySelector('.reset');
    if (!ta || !runBtn) return;
    var original = ta.value;
    runBtn.addEventListener('click', function () {
      runBtn.disabled = true;
      out.className = 'out';
      out.textContent = '';
      status.textContent = 'بيحمّل محرّك بايثون أول مرة (حوالي ٢٤٠ كيلو)…';
      runCode(ta.value).then(function (r) {
        out.textContent = r.out || (r.err ? '' : '(مفيش ناتج)');
        if (r.err) {
          out.textContent = (r.out ? r.out + '\n' : '') + r.err;
          out.className = 'out err';
          status.textContent = 'الكود وقف على غلط، والشرح بالمصري تحت.';
          showExplain(out, r.errObj, ta.value);
        } else {
          status.textContent = 'خلص.';
        }
      }).catch(function () {
        status.textContent = 'مش قادر يحمّل محرّك بايثون. اتأكد من النت وجرّب تاني.';
      }).then(function () { runBtn.disabled = false; });
    });
    if (resetBtn) resetBtn.addEventListener('click', function () {
      ta.value = original; out.className = 'out'; out.textContent = ''; status.textContent = '';
    });
  }

  /* ---------- exercise ---------- */
  function initExercise(root, lessonN) {
    var submit = root.querySelector('.submit');
    var hintsBtn = root.querySelector('.hints');
    var fb = root.querySelector('.feedback');
    var hintBox = root.querySelector('.hint');
    var exEd = root.querySelector('.editor');
    var ta = exEd ? exEd.querySelector('textarea.code') : null;
    var status = exEd ? exEd.querySelector('.status') : null;
    var hints = (window.BM_HINTS && window.BM_HINTS[lessonN]) || [];
    var shown = 0;

    function show(cls, msg) {
      fb.className = 'feedback show ' + cls;
      fb.textContent = msg;
    }
    if (submit && ta) submit.addEventListener('click', function () {
      var check = window.BM_CHECKS && window.BM_CHECKS[lessonN];
      if (!check) return;
      submit.disabled = true;
      show('', 'بنتحقق من الكود…');
      if (status) status.textContent = 'بيحمّل محرّك بايثون أول مرة (حوالي ٢٤٠ كيلو)…';
      runCode(ta.value).then(function (r) {
        if (status) status.textContent = '';
        if (r.err) {
          show('bad', 'الكود وقف على غلط قبل ما يوصل للناتج — الشرح بالمصري تحت، صلّحه وجرّب تاني.');
          showExplain(fb, r.errObj, ta.value);
          return;
        }
        var res = check.check(ta.value, r.out, r.vars);
        show(res.ok ? 'ok' : 'bad', res.msg);
        if (res.ok && window.BM_onSolved) window.BM_onSolved(lessonN);
      }).catch(function () {
        if (status) status.textContent = '';
        show('bad', 'مش قادر أشغّل محرّك بايثون. اتأكد من النت وجرّب تاني.');
      }).then(function () { submit.disabled = false; });
    });
    if (hintsBtn && hintBox) hintsBtn.addEventListener('click', function () {
      if (shown >= hints.length) return;
      var h = hints[shown];
      shown++;
      hintBox.className = 'hint show';
      hintBox.innerHTML = '<b>تلميح ' + shown + ' من ' + hints.length + '</b>';
      hintBox.appendChild(document.createTextNode(h));
      if (shown >= hints.length) {
        hintsBtn.disabled = true;
        hintsBtn.textContent = 'مفيش تلميحات تانية';
      } else {
        hintsBtn.textContent = 'تلميح تاني (' + shown + '/' + hints.length + ')';
      }
    });
  }

  /* ---------- multiple-choice quiz ----------
     قواعد أومر: ٣ محاولات كحد أقصى، الصح أخضر والغلط أحمر، درجة ونسبة،
     ومفيش تعديل بعد التسليم لحد ما يضغط «محاولة تانية». لو كله صح خلاص. */
  function initQuiz(root) {
    var QUIZ_LANG = root.getAttribute('data-lang') === 'en' ? 'en' : 'ar';
    var T = QUIZ_LANG === 'en' ? {
      again: 'Try again',
      done: 'You finished this quiz with every answer correct. No need to retake it.',
      unanswered: function (a, n) { return 'Answer all questions first (' + a + ' of ' + n + ').'; },
      allright: function (sc) { return 'All answers correct (' + sc + '). Level complete, the next one is unlocked.'; },
      score: function (sc, left) {
        return 'Your score ' + sc + '. The correct answer is green, your wrong pick is red, and the explanation is under each wrong question.' +
          (left > 0 ? ' You have ' + left + ' attempt(s) left.' : ' That was your last attempt on this quiz.');
      },
      serverNo: function () { return 'You have used all three attempts on this quiz.'; },
      already: function () { return 'This attempt was already submitted.'; },
      lockedLesson: function () { return 'This level is locked. Finish the previous level first.'; },
      notEnrolled: function () { return 'This course is for subscribers. Sign in and subscribe to open it.'; }
    } : {
      again: 'محاولة تانية',
      done: 'خلصت الكويز ده بنجاح — كل الإجابات صح. مش محتاج تعيده.',
      unanswered: function (a, n) { return 'جاوب على كل الأسئلة الأول (' + a + ' من ' + n + ').'; },
      allright: function (sc) { return 'تمام! كل الإجابات صح (' + sc + '). الدرس خلص واللي بعده اتفتح.'; },
      score: function (sc, left) {
        return 'درجتك ' + sc + '. الإجابة الصح بالأخضر والغلط بالأحمر، واقرأ التفسير تحت كل سؤال غلط.' +
          (left > 0 ? ' فاضل لك ' + left + ' محاولة.' : ' دي كانت آخر محاولة في الكويز.');
      },
      serverNo: function () { return 'خلصت محاولاتك التلاتة في الكويز ده.'; },
      already: function () { return 'المحاولة دي اتسلّمت قبل كده.'; },
      lockedLesson: function () { return 'المستوى ده مقفول — خلّص المستوى اللي قبله الأول.'; },
      notEnrolled: function () { return 'الكورس ده للمشتركين — سجّل دخولك واشترك عشان يفتح.'; }
    };
    var btn = root.querySelector('.quiz-submit');
    var fb = root.querySelector('.quiz-fb');
    if (!btn || !fb) return;
    var lessonN = +root.getAttribute('data-lesson');
    var KEY = 'bm_quiz_try_' + lessonN;
    var KEY_DONE = 'bm_quiz_done_' + lessonN;
    var MAX = 3;
    var tries = 0, done = false;
    var server = { attempt: null, items: null, left: null, blocked: false };
    try {
      tries = parseInt(localStorage.getItem(KEY) || '0', 10) || 0;
      done = localStorage.getItem(KEY_DONE) === '1';
    } catch (e) {}

    /* ---------- نتيجة مختصرة فوق الأسئلة + زرار «ابدأ الاختبار» ---------- */
    function arNum(x) {
      return String(x).replace(/[0-9]/g, function (d) {
        return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d];
      });
    }
    function nextLessonHref() {
      if (root.getAttribute('data-next-href') === 'exam.html') return 'exam.html';
      var n = lessonN + 1;
      var a = document.querySelector('a[data-lesson="' + n + '"], .side-list a[href$="-' + (n < 10 ? '0' + n : n) + '.html"]');
      if (a) return a.getAttribute('href');
      return 'lesson-' + (n < 10 ? '0' + n : n) + '.html';
    }
    function showResult(right, total, passed, pts, note) {
      var box = root.querySelector('.quiz-result');
      if (!box) {
        box = document.createElement('div');
        box.className = 'quiz-result';
        root.insertBefore(box, root.querySelector('.q-list'));
      }
      var pct = total ? Math.round(right / total * 100) : 0;
      var ptsLine = '';
      if (pts != null && pts > 0) {
        ptsLine = '<div class="qr-pts">+' + arNum(pts) + (QUIZ_LANG === 'en' ? ' points' : ' نقاط') + '</div>';
      } else if (passed) {
        ptsLine = '<div class="qr-note">' + (QUIZ_LANG === 'en'
          ? 'Your grade was saved — points are awarded the first time only.'
          : 'الدرجة اتسجلت — النقاط بتتاخد أول مرة بس') + '</div>';
      }
      if (note) ptsLine += '<div class="qr-note">' + note + '</div>';
      box.innerHTML = '<div class="qr-row"><span class="qr-score">' + arNum(right) + '/' + arNum(total) + '</span>' +
        '<span class="qr-pct">' + arNum(pct) + '٪</span></div>' + ptsLine +
        (passed ? '<a class="btn primary qr-next" href="' + nextLessonHref() + '">ادخل الدرس اللي بعده</a>' : '');
      box.hidden = false;
      if (fb) { fb.className = 'feedback quiz-fb'; fb.textContent = ''; fb.hidden = true; }
    }

    var startBtn = document.createElement('button');
    startBtn.type = 'button';
    startBtn.className = 'btn primary quiz-start';
    startBtn.textContent = QUIZ_LANG === 'en' ? 'Start the quiz' : 'ابدأ الاختبار';
    (function () {
      var list = root.querySelector('.q-list');
      if (list && list.parentNode) list.parentNode.insertBefore(startBtn, list);
      if (list) { list.hidden = true; list.style.display = 'none'; }
      btn.hidden = true;
      btn.style.display = 'none';
    })();
    startBtn.addEventListener('click', function () {
      startBtn.hidden = true;
      startBtn.style.display = 'none';
      var list = root.querySelector('.q-list');
      if (list) { list.hidden = false; list.style.display = ''; }
      btn.hidden = false;
      btn.style.display = '';
      startServer();
    });

    var again = document.createElement('button');
    again.type = 'button';
    again.className = 'btn quiz-again';
    again.textContent = T.again;
    again.hidden = true;
    again.addEventListener('click', function () {
      Array.prototype.forEach.call(root.querySelectorAll('.q'), function (q) {
        q.classList.remove('ok', 'bad');
        Array.prototype.forEach.call(q.querySelectorAll('label'), function (l) { l.classList.remove('opt-ok', 'opt-bad'); });
        Array.prototype.forEach.call(q.querySelectorAll('input[type=radio]'), function (i) { i.checked = false; i.disabled = false; });
        var why = q.querySelector('.q-why'); if (why) why.hidden = true;
      });
      fb.className = 'feedback quiz-fb';
      fb.textContent = '';
      again.hidden = true;
      btn.disabled = false;
      btn.hidden = false;
      if (server.blocked) { btn.disabled = true; btn.hidden = true; fb.className = 'feedback quiz-fb show bad'; fb.textContent = T.serverNo(); return; }
      startServer();
    });
    btn.parentNode.insertBefore(again, btn.nextSibling);

    function lock() {
      Array.prototype.forEach.call(root.querySelectorAll('input[type=radio]'), function (i) { i.disabled = true; });
      btn.disabled = true;
      btn.hidden = true;
    }

    /* كود خطأ من السيرفر بياخد رسالته، ومش بيروح للتصحيح المحلي */
    function serverCode(err) {
      var msg = '';
      try { msg = String(err && err.message || err); } catch (e) {}
      if (msg.indexOf('LESSON_LOCKED') !== -1) return 'LESSON_LOCKED';
      if (msg.indexOf('NOT_ENROLLED') !== -1) return 'NOT_ENROLLED';
      if (msg.indexOf('TOO_MANY_ATTEMPTS') !== -1) return 'TOO_MANY_ATTEMPTS';
      if (msg.indexOf('ALREADY_SUBMITTED') !== -1) return 'ALREADY_SUBMITTED';
      if (msg.indexOf('ATTEMPT_NOT_FOUND') !== -1) return 'ATTEMPT_NOT_FOUND';
      return '';
    }

    function showCode(code) {
      fb.className = 'feedback quiz-fb show bad';
      if (code === 'LESSON_LOCKED') fb.textContent = T.lockedLesson();
      else if (code === 'NOT_ENROLLED') fb.textContent = T.notEnrolled();
      else if (code === 'TOO_MANY_ATTEMPTS') fb.textContent = T.serverNo();
      else if (code === 'ALREADY_SUBMITTED' || code === 'ATTEMPT_NOT_FOUND') fb.textContent = T.already();
      lock();
      again.hidden = true;
    }

    /* ---- أسئلة السيرفر: بترجع من غير الإجابة الصح، والتصحيح بعد التسليم بس ---- */
    function startServer() {
      if (!window.BM_auth || !window.BM_auth.rpc) return;
      server.attempt = null; server.items = null;
      window.BM_auth.rpc('rpc/bm_quiz_start', { method: 'POST', body: JSON.stringify({ p_lesson: lessonN }) })
        .then(function (d) {
          if (!d || !d.questions || !d.questions.length || !d.attempt) return;
          server.attempt = d.attempt;
          server.items = d.questions;
          renderServer(d.questions);
        })
        .catch(function (err) {
          var code = serverCode(err);
          if (code) {
            if (code === 'TOO_MANY_ATTEMPTS') server.blocked = true;
            showCode(code);
            return;
          }
          /* خطأ شبكة أو غير معروف → التصحيح المحلي عشان الدرس ميقفلش في وش الطالب */
        });
    }

    function renderServer(items) {
      var list = root.querySelector('.q-list');
      if (!list) return;
      /* نحفظ نص السؤال → (الإجابة الصح، التفسير) من النسخة المحلية قبل الاستبدال،
         عشان لو السيرفر رجّع نفس الأسئلة نعرض التفسير والإجابة الصح بالأخضر. */
      var local = {};
      Array.prototype.forEach.call(root.querySelectorAll('.q'), function (q) {
        var t = q.querySelector('.q-t');
        var w = q.querySelector('.q-why');
        if (t) local[t.textContent.trim()] = { a: q.getAttribute('data-a'), why: w ? w.textContent : '' };
      });
      var html = '';
      items.forEach(function (it, qi) {
        html += '<li class="q" data-i="' + qi + '" data-qid="' + (it.id != null ? it.id : qi) + '">';
        html += '<p class="q-t">' + esc(it.q || '') + '</p>';
        if (it.code) html += '<pre class="snippet" dir="ltr"><code>' + esc(it.code) + '</code></pre>';
        html += '<div class="q-opts">';
        (it.opts || []).forEach(function (o, oi) {
          html += '<label><input type="radio" name="sq' + lessonN + '-' + qi + '" value="' + oi + '"><span>' + esc(o) + '</span></label>';
        });
        html += '</div><p class="q-why" hidden></p></li>';
      });
      list.innerHTML = html;
      Array.prototype.forEach.call(list.querySelectorAll('.q'), function (q) {
        var t = q.querySelector('.q-t');
        var hit = t ? local[t.textContent.trim()] : null;
        if (!hit) return;
        if (hit.a != null) q.setAttribute('data-a', hit.a);
        var w = q.querySelector('.q-why');
        if (w && hit.why) w.textContent = hit.why;
      });
    }

    function esc(s) {
      return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
        return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
      });
    }

    function paintLocal(answers, correctIds) {
      var qs = root.querySelectorAll('.q');
      Array.prototype.forEach.call(qs, function (q) {
        var qid = q.getAttribute('data-qid');
        var li = q.getAttribute('data-i');
        var picked = q.querySelector('input[type=radio]:checked');
        var ok = qid != null && correctIds && correctIds.indexOf(+qid) !== -1;
        q.classList.remove('ok', 'bad');
        q.classList.add(ok ? 'ok' : 'bad');
        Array.prototype.forEach.call(q.querySelectorAll('label'), function (l) { l.classList.remove('opt-ok', 'opt-bad'); });
        if (picked) {
          var labels = q.querySelectorAll('label');
          if (labels[+picked.value]) labels[+picked.value].classList.add(ok ? 'opt-ok' : 'opt-bad');
        }
      });
    }

    if (done) {
      fb.className = 'feedback quiz-fb show ok';
      try { if (window.BMFX) { window.BMFX.ok(); window.BMFX.anim(fb); } } catch (e) {}
      fb.textContent = T.done;
      lock();
      return;
    }

    btn.addEventListener('click', function () {
      if (done) return;
      var qs = root.querySelectorAll('.q');
      var answered = 0, answers = {}, localRight = 0;
      Array.prototype.forEach.call(qs, function (q) {
        var picked = q.querySelector('input[type=radio]:checked');
        if (picked) {
          answered++;
          var qid = q.getAttribute('data-qid');
          if (qid != null) answers[String(qid)] = +picked.value;
          if (+picked.value === +q.getAttribute('data-a')) localRight++;
        }
      });
      if (answered < qs.length) {
        fb.className = 'feedback quiz-fb show bad';
        try { if (window.BMFX) { window.BMFX.bad(); window.BMFX.anim(fb); } } catch (e) {}
        fb.textContent = T.unanswered(answered, qs.length);
        return;
      }

      /* ---- تسليم للسيرفر لو المحاولة اتفتحت هناك ---- */
      if (server.attempt && window.BM_auth && window.BM_auth.rpc) {
        btn.disabled = true;
        window.BM_auth.rpc('rpc/bm_quiz_submit', { method: 'POST', body: JSON.stringify({ p_attempt: server.attempt, p_answers: answers }) })
          .then(function (res) {
            var right = res && res.score != null ? +res.score : localRight;
            var total = res && res.total ? +res.total : qs.length;
            var pct = total ? Math.round(right / total * 100) : 0;
            var sc = QUIZ_LANG === 'en' ? (right + ' of ' + total + ' — ' + pct + '%') : (right + ' of ' + total + ' — ' + pct + '%');
            paintLocal(answers, res && res.correct_ids);
            server.left = res && res.attempts_left != null ? +res.attempts_left : null;
            if (res && res.passed) {
              done = true;
              try { localStorage.setItem(KEY_DONE, '1'); } catch (e) {}
              fb.className = 'feedback quiz-fb show ok';
              try { if (window.BMFX) { window.BMFX.ok(); window.BMFX.anim(fb); } } catch (e) {}
              showResult(right, total, true, res && res.points_awarded != null ? +res.points_awarded : null);
              lock();
              if (window.BM_onQuizPassed) window.BM_onQuizPassed(lessonN);
              return;
            }
            lock();
            fb.className = 'feedback quiz-fb show bad';
            try { if (window.BMFX) { window.BMFX.bad(); window.BMFX.anim(fb); } } catch (e) {}
            showResult(right, total, false, null,
              (server.left == null || server.left > 0) ? '' :
              (QUIZ_LANG === 'en' ? 'You have used all three attempts on this quiz.' : 'خلصت المحاولات التلاتة في الكويز ده.'));
            if (server.left == null || server.left > 0) again.hidden = false;
            else { server.blocked = true; fb.textContent = T.score(sc, 0) + ' ' + T.serverNo(); }
          })
          .catch(function (err) {
            var code = serverCode(err);
            btn.disabled = false;
            if (code) { showCode(code); return; }
            /* السيرفر مش متاح → نصحح محليًا عشان الطالب يكمل */
            localGrade(qs, localRight);
          });
        return;
      }
      localGrade(qs, localRight);
    });

    function localGrade(qs, right) {
      Array.prototype.forEach.call(qs, function (q) {
        var a = +q.getAttribute('data-a');
        var picked = q.querySelector('input[type=radio]:checked');
        var why = q.querySelector('.q-why');
        q.classList.remove('ok', 'bad');
        Array.prototype.forEach.call(q.querySelectorAll('label'), function (l) { l.classList.remove('opt-ok', 'opt-bad'); });
        if (why) why.hidden = true;
        var labels = q.querySelectorAll('label');
        if (+picked.value === a) { q.classList.add('ok'); if (labels[a]) labels[a].classList.add('opt-ok'); }
        else {
          q.classList.add('bad');
          if (labels[+picked.value]) labels[+picked.value].classList.add('opt-bad');
          if (labels[a]) labels[a].classList.add('opt-ok');
          if (why) why.hidden = false;
        }
      });
      tries += 1;
      try { localStorage.setItem(KEY, String(tries)); } catch (e) {}
      var pct = Math.round(right / qs.length * 100);
      var score = QUIZ_LANG === 'en' ? (right + ' of ' + qs.length + ' — ' + pct + '%') : (right + ' من ' + qs.length + ' — ' + pct + '%');
      if (right === qs.length) {
        done = true;
        try { localStorage.setItem(KEY_DONE, '1'); } catch (e) {}
        fb.className = 'feedback quiz-fb show ok';
        try { if (window.BMFX) { window.BMFX.ok(); window.BMFX.anim(fb); } } catch (e) {}
        showResult(right, qs.length, true);
        lock();
        if (window.BM_onQuizPassed) window.BM_onQuizPassed(lessonN);
        return;
      }
      lock();
      var left = MAX - tries;
      showResult(right, qs.length, false);
      if (left > 0) again.hidden = false;
    }

    startServer();
  }

  /* ---------- animated background ---------- */
  function initBackground() {
    var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var c = document.getElementById('bg');
    if (!c || reduce) { if (c) c.style.display = 'none'; return; }
    var ctx = c.getContext('2d');
    var W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
    var lines = ['print("أهلاً")', 'if x >= 50:', 'for i in range(5):', 'name = "عمر"', 'total = price * count',
      'while True:', 'fruits = ["تفاح"]', 'print(total)', 'else:', 'len(fruits)', 'age = 15', 'def main():',
      'input("اسمك؟ ")', 'x = x + 1', 'print("ناجح")', 'return total'];
    var items = [];
    function size() {
      W = c.clientWidth; H = c.clientHeight;
      c.width = Math.floor(W * dpr); c.height = Math.floor(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = W < 520 ? 9 : 15;
      items = [];
      for (var i = 0; i < count; i++) items.push(newItem(true));
    }
    function newItem(spread) {
      return {
        t: lines[(Math.random() * lines.length) | 0],
        x: Math.random() * W,
        y: spread ? Math.random() * H : H + 30,
        v: 8 + Math.random() * 14,
        a: 0.05 + Math.random() * 0.1
      };
    }
    var last = 0, acc = 0;
    function frame(ts) {
      if (document.hidden) { requestAnimationFrame(frame); return; }
      if (!last) last = ts;
      var dt = Math.min((ts - last) / 1000, 0.05); last = ts;
      acc += dt;
      if (acc >= 0.05) {                     /* ~20fps, cheap on battery */
        acc = 0;
        ctx.clearRect(0, 0, W, H);
        ctx.font = '13px ui-monospace, Menlo, Consolas, monospace';
        ctx.textAlign = 'left';
        for (var i = 0; i < items.length; i++) {
          var it = items[i];
          it.y -= it.v * 0.05;
          if (it.y < -24) items[i] = newItem(false);
          var guard = W < 520 ? 320 : 240;
          var fade = Math.max(0, Math.min(1, (it.y - guard) / 60));
          if (fade <= 0) continue;
          ctx.fillStyle = 'rgba(120, 190, 255, ' + (it.a * fade) + ')';
          ctx.fillText(it.t, it.x, it.y);
        }
      }
      requestAnimationFrame(frame);
    }
    size();
    window.addEventListener('resize', function () { clearTimeout(window.__bgT); window.__bgT = setTimeout(size, 250); });
    document.addEventListener('visibilitychange', function () { last = 0; });
    requestAnimationFrame(frame);
  }

  /* ---------- boot ---------- */
  /* كل خطوة معزولة: قالب ناقصه بلوك (زي صفحات الخبرات) مايقدرش يوقّع
     تسجيل الدخول معاه. تسجيل الدخول بيتظبط الأول، وأي خطأ بيظهر في الكونسول. */
  function step(name, fn) {
    try { fn(); } catch (e) { console.error('[bm] ' + name + ' failed', e); }
  }
  function boot() {
    step('auth', function () { if (window.BM_initAuth) window.BM_initAuth(); });
    step('background', initBackground);
    step('editor', function () {
      Array.prototype.forEach.call(document.querySelectorAll('.editor'), initEditor);
    });
    step('exercise', function () {
      Array.prototype.forEach.call(document.querySelectorAll('.exercise'), function (el) {
        initExercise(el, +el.getAttribute('data-lesson'));
      });
    });
    step('quiz', function () {
      Array.prototype.forEach.call(document.querySelectorAll('.quiz'), function (el) {
        initQuiz(el);
      });
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.BM_runCode = runCode;
  window.BM_loadSkulpt = loadSkulpt;
})();

/* ---- calm reveal: blocks fade/rise in as they come into view ----
   Content is visible by default; only a browser that runs this script and
   supports IntersectionObserver hides a block before revealing it, and
   prefers-reduced-motion turns the whole thing off. */
(function () {
  'use strict';
  var sel = '.read>p,.read>ul.body-list,.read>ol.steps,.read>pre.snippet,.read>h3.sub,' +
            '.mistake,.card,.m-prob,.m-note,.m-ask,.m-rev,.q,.course,.lessons-list li,.track li';
  var els = [].slice.call(document.querySelectorAll(sel));
  if (!els.length) return;
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduce || !('IntersectionObserver' in window)) return;
  var root = document.documentElement;
  root.className += ' rv-on';
  els.forEach(function (el) { el.classList.add('rv'); });
  var fired = false;
  var io = new IntersectionObserver(function (entries) {
    fired = true;
    entries.forEach(function (e) {
      if (e.isIntersecting) { e.target.classList.add('rv-in'); io.unobserve(e.target); }
    });
  }, { rootMargin: '0px 0px -6% 0px', threshold: 0.06 });
  els.forEach(function (el) { io.observe(el); });
  setTimeout(function () {
    if (!fired) root.className = root.className.replace(/\s*rv-on\b/, '');
  }, 1500);
})();


/* ---- lesson tabs, player overlay, copy buttons, drawer ---- */
(function () {
  'use strict';
  /* tabs: without this script every panel simply stays visible */
  var bar = document.getElementById('lessonTabs');
  if (bar) {
    var panels = [].slice.call(document.querySelectorAll('#lesson-body > .tabpanel'));
    if (panels.length) {
      bar.hidden = false;
      document.body.classList.add('tabs-on');
      var pick = function (name) {
        [].forEach.call(bar.querySelectorAll('.tab'), function (b) {
          b.classList.toggle('is-active', b.getAttribute('data-tab') === name);
        });
        panels.forEach(function (p) {
          p.classList.toggle('is-active', p.getAttribute('data-tab') === name);
        });
      };
      bar.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.tab') : null;
        if (b) pick(b.getAttribute('data-tab'));
      });
      pick('sharh');
    }
  }
  /* big play button over the poster */
  var big = document.querySelector('.play-big');
  if (big) {
    var vid = document.querySelector('.video video');
    var hide = function () { big.classList.add('hide'); };
    big.addEventListener('click', function () {
      if (!vid) return;
      hide();
      try { vid.play(); } catch (e) {}
    });
    if (vid) {
      vid.addEventListener('play', hide);
      vid.addEventListener('pause', function () { if (vid.currentTime === 0) big.classList.remove('hide'); });
    }
  }
  /* line numbers + copy button on code snippets */
  [].forEach.call(document.querySelectorAll('.read pre.snippet'), function (pre) {
    var code = pre.querySelector('code');
    if (!code || pre.querySelector('.ln-gutter')) return;
    var lines = code.textContent.replace(/\n$/, '').split('\n');
    var g = document.createElement('span');
    g.className = 'ln-gutter';
    g.textContent = lines.map(function (_, i) { return i + 1; }).join('\n');
    pre.insertBefore(g, code);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'copy-btn';
    btn.textContent = 'نسخ';
    btn.addEventListener('click', function () {
      var txt = code.textContent;
      var done = function () { btn.textContent = 'تم ✓'; setTimeout(function () { btn.textContent = 'نسخ'; }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, done);
      else done();
    });
    pre.appendChild(btn);
  });
  /* close the level drawer after picking a lesson */
  var dr = document.querySelector('details.drawer');
  if (dr) dr.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a')) dr.open = false; });
})();

/* ---- home bottom nav: account opens the same sign-in as the header chip ---- */
(function () {
  'use strict';
  [].forEach.call(document.querySelectorAll('[data-auth]'), function (b) {
    b.addEventListener('click', function () {
      var a = document.getElementById('authBtn');
      if (a) a.click();
    });
  });
})();
