/* Method layer: plan, independent problems, debug, trace, homework with checking.
   Data lives in course-data.js (BM_EXTRA) and homework in course-hw.js (BM_HW). */
(function () {
  'use strict';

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
    return normDigits(s || '')
      .replace(/\r/g, '')
      .split('\n')
      .map(function (l) { return l.trim(); })
      .filter(function (l) { return l !== ''; })
      .join('\n');
  }
  function sameValue(a, b) {
    var x = String(a).trim(), y = String(b).trim();
    if (x === y) return true;
    var fx = parseFloat(x), fy = parseFloat(y);
    if (!isNaN(fx) && !isNaN(fy) && /^[-+]?\d*\.?\d+$/.test(x) && /^[-+]?\d*\.?\d+$/.test(y)) {
      return Math.abs(fx - fy) < 1e-9;
    }
    return false;
  }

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
    var items = list.map(function (p, i) {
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
      '<p class="m-intro">واجب قصير بعد كل درس. اكتب الحل، اضغط «صحّح الواجب»، وشوف كل اختبار لوحده: صح ولا غلط وليه.</p>' +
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
      '<details class="hw-sol"><summary>شوف الحل النموذجي (بعد ما تحاول)</summary>' +
      '<pre class="snippet" dir="ltr"><code>' + esc(h.solution || '') + '</code></pre>' +
      (h.why ? '<p class="m-note">' + esc(h.why) + '</p>' : '') +
      '</details>';
  }

  function runHw(sec, n, h) {
    var ta = sec.querySelector('.hw-code');
    var out = sec.querySelector('.hw-out');
    var status = sec.querySelector('.hw-status');
    var fb = sec.querySelector('.hw-fb');
    var list = sec.querySelector('.hw-tests');
    var btn = sec.querySelector('.hw-check');
    var src = ta.value;
    var tests = h.tests || [];
    var withCalls = tests.some(function (t) { return t.call; });
    var program = src;
    if (withCalls) {
      var extra = tests.map(function (t, i) {
        return 'print("##BM' + i + '##")' + (t.call ? '\n' + t.call : '');
      }).join('\n');
      program = src + '\n' + extra;
    }
    btn.disabled = true;
    status.textContent = 'بيشغّل كودك ويختبره…';
    out.textContent = '';
    list.innerHTML = '';
    fb.className = 'feedback hw-fb';
    window.BM_runCode(program).then(function (r) {
      btn.disabled = false;
      status.textContent = '';
      if (r.err) {
        out.className = 'out err';
        out.textContent = (r.out ? r.out + '\n' : '') + r.err;
        fb.className = 'feedback hw-fb show bad';
        fb.textContent = 'كودك وقف على غلط قبل الاختبارات: ' + r.err + ' — اقرا آخر سطر في الرسالة وصلّح.';
        return;
      }
      out.className = 'out';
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
          var want = normOut(t.expect);
          ok = got === want || (got.split('\n').length === want.split('\n').length && got.split('\n').every(function (l, k) { return sameValue(l, want.split('\n')[k]); }));
        } else {
          ok = true;
        }
        if (ok) pass++;
        var detail = ok ? '' :
          '<div class="hw-d"><div>المتوقع: <code dir="ltr">' + esc(t.expect != null ? normOut(t.expect).replace(/\n/g, ' | ') : 'يطابق الشرط') + '</code></div>' +
          '<div>اللي طلع من كودك: <code dir="ltr">' + esc((got || '(فاضي)').replace(/\n/g, ' | ')) + '</code></div></div>';
        return '<li class="' + (ok ? 'ok' : 'bad') + '"><b>اختبار ' + (i + 1) + (t.name ? ' — ' + esc(t.name) : '') + ': ' + (ok ? 'تمام ✓' : 'مش مظبوط ✗') + '</b>' +
          detail + (t.why ? '<div class="hw-w">' + esc(t.why) + '</div>' : '') + '</li>';
      }).join('');
      list.innerHTML = rowsHtml;
      if (tests.length && pass === tests.length) {
        fb.className = 'feedback hw-fb show ok';
        fb.textContent = 'الواجب تمام: نجحت في ' + tests.length + ' من ' + tests.length + ' اختبار. لو عايز تتأكد إنك فهمت، شيل الحل واكتبه تاني من دماغك.';
      } else {
        fb.className = 'feedback hw-fb show bad';
        fb.textContent = 'نجحت في ' + pass + ' من ' + tests.length + '. اقرا سبب كل اختبار فشل تحت، وصلّح وجرّب تاني.';
      }
    }).catch(function () {
      btn.disabled = false;
      status.textContent = '';
      fb.className = 'feedback hw-fb show bad';
      fb.textContent = 'مش قادر أشغّل محرّك بايثون. اتأكد من النت وجرّب تاني.';
    });
  }

  function build(n) {
    var d = (window.BM_EXTRA || {})[n] || null;
    var h = (d && d.hw) || (window.BM_HW || {})[n] || null;
    if (!d && !h) return null;
    var sec = document.createElement('section');
    sec.className = 'method';
    sec.setAttribute('data-method', n);
    sec.innerHTML = (d ? planHtml(d.plan) + problemsHtml(d.problems) + debugHtml(d.debug, n) + traceHtml(d.trace) : '') + hwHtml(h, n);
    return sec;
  }

  function boot() {
    var body = document.body;
    var n = parseInt(body.getAttribute('data-lesson') || '0', 10);
    if (!n) return;
    var quiz = document.querySelector('.quiz');
    if (!quiz) return;
    var sec = build(n);
    if (!sec) return;
    quiz.parentNode.insertBefore(sec, quiz);
    /* homework wiring */
    var hw = sec.querySelector('.hw-ed');
    if (hw && window.BM_runCode) {
      var h = (window.BM_EXTRA || {})[n].hw;
      var btn = hw.querySelector('.hw-check');
      var reset = hw.querySelector('.hw-reset');
      var ta = hw.querySelector('.hw-code');
      var original = ta.value;
      btn.addEventListener('click', function () { runHw(sec, n, h); });
      reset.addEventListener('click', function () {
        ta.value = original;
        hw.querySelector('.hw-out').textContent = '';
        hw.querySelector('.hw-status').textContent = '';
        hw.querySelector('.hw-tests').innerHTML = '';
        hw.querySelector('.hw-fb').className = 'feedback hw-fb';
      });
    }
  }

  boot();
})();
