/* Method layer: plan, independent problems, debug, trace, homework (mandatory, checked).
   Data lives in course-data.js (window.BM_EXTRA). */
(function () {
  'use strict';

  var GENERIC_HINTS = [
    'شوف الاختبار اللي فشل: المتوقع كام، واللي طلع من كودك كام؟ الفرق بينهم هو اللي محتاج تصلّحه.',
    'ارجع للشرح فوق وشوف الأمر اللي بيعمل الحاجة دي بالظبط، وطبّقه على الاختبار اللي فشل.',
    'قسّم المطلوب لخطوات صغيرة: إيه اللي المفروض يحصل الأول وإيه اللي بعده؟ اكتب الخطوات في تعليق وبعدين نفّذها.',
    'شوف الحل النموذجي تحت، افهمه، وبعدين شيله واكتبه من دماغك — مش تنقله.'
  ];

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function normDigits(s) {
    return String(s).replace(/[\u0660-\u0669]/g, function (d) {
      return String('\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(d));
    });
  }
  function normOut(s) {
    return normDigits(s || '').replace(/\r/g, '').split('\n')
      .map(function (l) { return l.trim(); })
      .filter(function (l) { return l !== ''; })
      .join('\n');
  }
  function sameValue(a, b) {
    var x = String(a).trim(), y = String(b).trim();
    if (x === y) return true;
    if (/^[-+]?\d*\.?\d+$/.test(x) && /^[-+]?\d*\.?\d+$/.test(y)) {
      var fx = parseFloat(x), fy = parseFloat(y);
      if (!isNaN(fx) && !isNaN(fy) && Math.abs(fx - fy) < 1e-9) return true;
    }
    return false;
  }
  function sameOut(got, want) {
    if (got === want) return true;
    var g = got.split('\n'), w = want.split('\n');
    if (g.length !== w.length) return false;
    for (var i = 0; i < w.length; i++) if (!sameValue(g[i], w[i])) return false;
    return true;
  }
  function stripComments(src) {
    return String(src).split('\n').map(function (l) { return l.replace(/#.*$/, '').trim(); })
      .filter(Boolean).join('\n');
  }
  /* الواجب بيتسجل على السيرفر (bm_lesson_marks)، والمتصفح مابقاش مصدر الحقيقة */
  function hwPassed(n) { return !!(window.BM_marks && window.BM_marks.get(n).hw); }
  function markHwPassed(n) { return window.BM_marks ? window.BM_marks.markHw(n) : Promise.resolve({ ok: false }); }

  /* ---------------- plan / problems / debug / trace ---------------- */
  function planHtml(p) {
    if (!p) return '';
    var steps = (p.steps || []).map(function (s) { return '<li>' + esc(s) + '</li>'; }).join('');
    return '<h2 class="sec">فكّر قبل ما تكتب</h2>' +
      '<div class="m-prob"><b>المسألة:</b> ' + esc(p.problem) + '</div>' +
      (steps ? '<details class="m-rev"><summary>شوف خطوات التفكيك (بعد ما تحاول تكتبها بنفسك)</summary><ol class="steps">' + steps + '</ol></details>' : '') +
      (p.note ? '<p class="m-note">' + esc(p.note) + '</p>' : '');
  }
  function problemsHtml(list) {
    if (!list || !list.length) return '';
    var items = list.map(function (p) {
      return '<li><p class="m-pt">' + esc(p.t) + '</p>' +
        (p.hint ? '<details class="m-rev sm"><summary>تلميح (لو وقفت)</summary><p>' + esc(p.hint) + '</p></details>' : '') +
        '</li>';
    }).join('');
    return '<h2 class="sec">تمارين مستقلة</h2>' +
      '<p class="m-intro">مسائل من غير حل جاهز. اتعب فيها بنفسك، ولو غلطت صلّح. ده المكان اللي بتتعلم فيه فعلًا.</p>' +
      '<ol class="m-probs">' + items + '</ol>';
  }
  function debugHtml(d, n) {
    if (!d) return '';
    return '<h2 class="sec">اقرا الخطأ وصلّحه</h2>' +
      '<p class="m-intro">الكود ده فيه غلط. شغّله الأول وشوف رسالة الخطأ الحقيقية، بعدين صلّحه لحد ما يشتغل ويطلع الناتج الصح.</p>' +
      '<div class="m-ask">' + esc(d.ask) + '</div>' +
      '<section class="editor dbg" data-lesson="' + n + '">' +
      '<div class="card-head"><span>الكود المكسور — صلّحه هنا</span><span>بايثون</span></div>' +
      '<textarea class="code" dir="ltr" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="كود فيه غلط">' + esc(d.code) + '</textarea>' +
      '<div class="row"><button class="btn primary run" type="button">شغّل</button><button class="btn reset ghost" type="button">رجّع الكود المكسور</button></div>' +
      '<div class="status" aria-live="polite"></div>' +
      '<div class="out-label">الناتج أو رسالة الخطأ</div>' +
      '<pre class="out" dir="ltr" aria-live="polite"></pre>' +
      '</section>' +
      '<details class="m-rev"><summary>إيه الغلط بالظبط وإزاي يتصلّح؟</summary>' +
      '<p>' + esc(d.why) + '</p>' +
      (d.fixed ? '<div class="out-label">النسخة الصح</div><pre class="snippet" dir="ltr"><code>' + esc(d.fixed) + '</code></pre>' : '') +
      '</details>';
  }
  function traceHtml(t) {
    if (!t) return '';
    var rows = (t.rows || []).map(function (r) {
      return '<tr><td>' + esc(r[0]) + '</td><td dir="ltr">' + esc(r[1]) + '</td><td>' + esc(r[2]) + '</td></tr>';
    }).join('');
    return '<h2 class="sec">تتبّع الكود</h2>' +
      '<p class="m-intro">اقرا الكود من غير ما تشغّله، واكتب في دماغك قيمة كل متغير بعد كل سطر. بعدين اتأكد.</p>' +
      '<pre class="snippet" dir="ltr"><code>' + esc(t.code) + '</code></pre>' +
      '<div class="m-ask">' + esc(t.q) + '</div>' +
      '<details class="m-rev"><summary>شوف التتبّع خطوة بخطوة</summary>' +
      '<table class="trace"><thead><tr><th>السطر</th><th>الكود</th><th>اللي بيحصل / قيمة المتغير</th></tr></thead><tbody>' + rows + '</tbody></table>' +
      (t.answer ? '<p class="m-note">' + esc(t.answer) + '</p>' : '') +
      '</details>';
  }

  /* ---------------- homework ---------------- */
  function hwHtml(h, n) {
    if (!h) return '';
    return '<h2 class="sec">واجب الدرس</h2>' +
      '<p class="m-intro">الواجب إلزامي: الكويز ما بيفتحش غير لما الواجب يعدّي. اكتب حلّك، اضغط «صحّح الواجب»، وشوف كل اختبار لوحده صح ولا غلط وليه.</p>' +
      '<div class="m-prob"><b>المطلوب:</b> ' + esc(h.prompt) + '</div>' +
      '<section class="editor hw-ed" data-lesson="' + n + '">' +
      '<div class="card-head"><span>حلّك</span><span>بايثون</span></div>' +
      '<textarea class="code hw-code" dir="ltr" spellcheck="false" autocapitalize="off" autocorrect="off" aria-label="حل الواجب">' + esc(h.starter || '') + '</textarea>' +
      '<div class="row"><button class="btn primary hw-check" type="button">صحّح الواجب</button><button class="btn ghost hw-reset" type="button">رجّع البداية</button></div>' +
      '<div class="status hw-status" aria-live="polite"></div>' +
      '<div class="out-label">الناتج</div>' +
      '<pre class="out hw-out" dir="ltr" aria-live="polite"></pre>' +
      '</section>' +
      '<div class="feedback hw-fb" aria-live="polite"></div>' +
      '<ul class="hw-tests"></ul>' +
      '<div class="hw-hint" aria-live="polite"></div>' +
      '<details class="hw-sol"><summary>شوف الحل النموذجي (بعد ما تحاول)</summary>' +
      '<pre class="snippet" dir="ltr"><code>' + esc(h.solution || '') + '</code></pre>' +
      (h.why ? '<p class="m-note">' + esc(h.why) + '</p>' : '') +
      '</details>';
  }

  function runHw(sec, n, h, state) {
    var ta = sec.querySelector('.hw-code');
    var out = sec.querySelector('.hw-out');
    var status = sec.querySelector('.hw-status');
    var fb = sec.querySelector('.hw-fb');
    var list = sec.querySelector('.hw-tests');
    var hintBox = sec.querySelector('.hw-hint');
    var btn = sec.querySelector('.hw-check');
    var src = ta.value || '';
    var tests = h.tests || [];

    list.innerHTML = '';
    fb.className = 'feedback hw-fb';
    hintBox.className = 'hw-hint';
    hintBox.innerHTML = '';

    var bare = stripComments(src);
    if (!bare) {
      fb.className = 'feedback hw-fb show bad';
      fb.textContent = 'الواجب فاضي: اكتب كود فعلي الأول. الكومنتات أو المسافات لوحدها مش حل ومش بتتحسب.';
      return;
    }
    if (h.starter && src.trim() === String(h.starter).trim()) {
      fb.className = 'feedback hw-fb show bad';
      fb.textContent = 'لسه ما كتبتش حاجة: الكود لسه زي البداية. اكتب حلّك تحت البداية وجرّب.';
      return;
    }
    if (!tests.length) {
      fb.className = 'feedback hw-fb show bad';
      fb.textContent = 'مفيش اختبارات متاحة للواجب ده دلوقتي.';
      return;
    }

    var withCalls = tests.some(function (t) { return t.call; });
    var program = src;
    if (withCalls) {
      program = src + '\n' + tests.map(function (t, i) {
        return 'print("##BM' + i + '##")' + (t.call ? '\n' + t.call : '');
      }).join('\n');
    }
    btn.disabled = true;
    status.textContent = 'بيشغّل كودك ويختبره…';
    out.textContent = '';
    out.classList.remove('err');

    window.BM_runCode(program).then(function (r) {
      btn.disabled = false;
      status.textContent = '';
      if (r.err) {
        out.classList.add('err');
        out.textContent = (r.out ? r.out + '\n' : '') + r.err;
        fb.className = 'feedback hw-fb show bad';
        fb.textContent = 'كودك وقف على غلط قبل الاختبارات: ' + r.err + ' — اقرا آخر سطر في الرسالة وصلّح.';
        state.attempts++;
        showHint();
        return;
      }
      var whole = normOut(r.out);
      var segments = {};
      if (withCalls) {
        var parts = String(r.out).split(/##BM(\d+)##/);
        for (var i = 1; i < parts.length; i += 2) segments[+parts[i]] = normOut(parts[i + 1] || '');
        out.textContent = normDigits(String(r.out).replace(/##BM\d+##/g, ''));
      } else {
        out.textContent = r.out || '(مفيش ناتج)';
      }
      var pass = 0;
      var rowsHtml = tests.map(function (t, i) {
        var got = t.call ? (segments[i] || '') : whole;
        var ok;
        if (t.pattern) {
          try { ok = new RegExp(t.pattern, 's').test(got); } catch (e) { ok = false; }
        } else if (t.expect != null) {
          ok = sameOut(got, normOut(t.expect));
        } else {
          ok = false;
        }
        if (ok) pass++;
        var detail = ok ? '' :
          '<div class="hw-d"><div>المتوقع: <code dir="ltr">' + esc(t.expect != null ? normOut(t.expect).replace(/\n/g, ' | ') : 'يطابق الشرط') + '</code></div>' +
          '<div>اللي طلع من كودك: <code dir="ltr">' + esc((got || '(فاضي)').replace(/\n/g, ' | ')) + '</code></div></div>';
        return '<li class="' + (ok ? 'ok' : 'bad') + '"><b>اختبار ' + (i + 1) + (t.name ? ' — ' + esc(t.name) : '') + ': ' + (ok ? 'تمام ✓' : 'مش مظبوط ✗') + '</b>' +
          detail + (t.why ? '<div class="hw-w">' + esc(t.why) + '</div>' : '') + '</li>';
      }).join('');
      list.innerHTML = rowsHtml;

      if (pass === tests.length) {
        fb.className = 'feedback hw-fb show ok';
        fb.textContent = 'الواجب تمام: نجحت في ' + tests.length + ' من ' + tests.length + ' اختبار. بنسجّله على حسابك…';
        markHwPassed(n).then(function (r) {
          if (r && r.ok) {
            unlockQuiz();
            fb.textContent = 'الواجب تمام: نجحت في ' + tests.length + ' من ' + tests.length + ' اختبار. الكويز اتفتح — كمّل الدرس. لو عايز تتأكد إنك فهمت، شيل الحل واكتبه تاني من دماغك.';
          } else {
            fb.className = 'feedback hw-fb show bad';
            fb.textContent = 'حلّك صح في كل الاختبارات، بس مش قادرين نسجّله على حسابك دلوقتي. اتأكد إنك مسجل دخول ومن النت، واضغط «صحّح الواجب» تاني.';
          }
        });
      } else {
        state.attempts++;
        fb.className = 'feedback hw-fb show bad';
        fb.textContent = 'نجحت في ' + pass + ' من ' + tests.length + '. اقرا سبب كل اختبار فشل تحت، وصلّح وجرّب تاني. الكويز مقفول لحد ما الواجب يعدّي.';
        showHint();
      }

      function showHint() {
        var hints = (h.hints && h.hints.length) ? h.hints : GENERIC_HINTS;
        var idx = Math.min(state.attempts - 1, hints.length - 1);
        if (state.attempts < 1) return;
        hintBox.className = 'hw-hint show';
        hintBox.innerHTML = '<b>تلميح ' + (idx + 1) + ' من ' + hints.length + '</b>' + esc(hints[idx]);
      }
    }).catch(function () {
      btn.disabled = false;
      status.textContent = '';
      fb.className = 'feedback hw-fb show bad';
      fb.textContent = 'مش قادر أشغّل محرّك بايثون. اتأكد من النت وجرّب تاني.';
    });
  }

  /* ---------------- quiz gate ---------------- */
  function quizOf() { return document.querySelector('.quiz'); }
  function lockQuiz() {
    var q = quizOf();
    if (!q || q.getAttribute('data-lock') === '1') return;
    q.setAttribute('data-lock', '1');
    q.classList.add('is-locked');
    Array.prototype.forEach.call(q.querySelectorAll('input,button'), function (el) { el.disabled = true; });
    var p = document.createElement('div');
    p.className = 'quiz-lock';
    p.innerHTML = '<b>الكويز مقفول لحد ما تخلّص واجب الدرس.</b>الواجب اللي فوق هو اللي بيفتح الكويز، والكويز هو اللي بيفتح الدرس اللي بعده. ' +
      '<button type="button" class="btn ghost quiz-lock-go">روح للواجب</button>';
    var anchor = q.querySelector('.q-list');
    q.insertBefore(p, anchor || q.firstChild);
    p.querySelector('.quiz-lock-go').addEventListener('click', function () {
      var hw = document.querySelector('.hw-ed');
      if (hw) hw.scrollIntoView({ behavior: 'smooth', block: 'center' });
      var t = document.querySelector('.hw-code');
      if (t) t.focus({ preventScroll: true });
    });
  }
  function unlockQuiz() {
    var q = quizOf();
    if (!q || q.getAttribute('data-lock') !== '1') return;
    q.removeAttribute('data-lock');
    q.classList.remove('is-locked');
    Array.prototype.forEach.call(q.querySelectorAll('input,button'), function (el) { el.disabled = false; });
    var p = q.querySelector('.quiz-lock');
    if (p && p.parentNode) p.parentNode.removeChild(p);
  }

  /* ---------------- build ---------------- */
  function build(n) {
    var d = (window.BM_EXTRA || {})[n] || null;
    if (!d) return null;
    var h = d.hw || null;
    var sec = document.createElement('section');
    sec.className = 'method';
    sec.setAttribute('data-method', n);
    sec.innerHTML = planHtml(d.plan) + problemsHtml(d.problems) + debugHtml(d.debug, n) + traceHtml(d.trace) + hwHtml(h, n);
    return sec;
  }

  function boot() {
    var n = parseInt(document.body.getAttribute('data-lesson') || '0', 10);
    if (!n) return;
    var quiz = quizOf();
    if (!quiz) return;
    var sec = build(n);
    if (!sec) return;
    quiz.parentNode.insertBefore(sec, quiz);
    var d = (window.BM_EXTRA || {})[n];
    var hw = sec.querySelector('.hw-ed');
    if (hw && d.hw && window.BM_runCode) {
      var state = { attempts: 0 };
      var btn = hw.querySelector('.hw-check');
      var reset = hw.querySelector('.hw-reset');
      var ta = hw.querySelector('.hw-code');
      var original = ta.value;
      btn.addEventListener('click', function () { runHw(sec, n, d.hw, state); });
      reset.addEventListener('click', function () {
        ta.value = original;
        hw.querySelector('.hw-out').textContent = '';
        hw.querySelector('.hw-status').textContent = '';
        hw.querySelector('.hw-tests').innerHTML = '';
        hw.querySelector('.hw-fb').className = 'feedback hw-fb';
        hw.querySelector('.hw-hint').className = 'hw-hint';
      });
      if (hwPassed(n)) unlockQuiz(); else lockQuiz();
      /* الحالة بتيجي من السيرفر بعد تحميل الصفحة، فبنعيد التقييم لما توصل */
      document.addEventListener('bm-marks-loaded', function () { if (hwPassed(n)) unlockQuiz(); });
    }
  }

  boot();
})();
