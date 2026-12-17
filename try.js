/* صفحة «جرّب بنفسك»: محرّر بايثون بيشتغل في المتصفح، وبيشرح الغلط بالمصري.
   مافيش سيرفر ولا تسجيل ولا مفتاح: محرّك بايثون (Skulpt) بيتحمّل من نفس الموقع
   أول مرة حد يدوس «شغّل»، وبعدها بيشتغل من الكاش. */
(function () {
  'use strict';

  var SK = ['assets/skulpt/skulpt.min.js', 'assets/skulpt/skulpt-stdlib.js'];
  var E = window.BM_TRY_ERRORS;
  var engine = null, seq = 0;

  var codeEl, gutterEl, runBtn, clearBtn, statusEl, outEl, outWrap, outNote, errBox, exSel;

  /* ---------- تحميل محرّك بايثون مرة واحدة ---------- */
  function addScript(src) {
    return new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = src; s.async = true;
      s.onload = function () { res(); };
      s.onerror = function () { rej(new Error('script ' + src)); };
      document.head.appendChild(s);
    });
  }
  function loadEngine() {
    if (engine) return engine;
    engine = addScript(SK[0]).then(function () { return addScript(SK[1]); }).then(function () {
      Sk.configure({
        output: function () {},
        read: function (x) {
          if (typeof Sk.builtinFiles === 'undefined' || Sk.builtinFiles['files'][x] === undefined) {
            throw new Error("File not found: '" + x + "'");
          }
          return Sk.builtinFiles['files'][x];
        },
        __future__: Sk.python3,
        inputfun: function (p) { return window.prompt(p || 'اكتب هنا'); },
        inputfunTakesPrompt: true,
        execLimit: 8000
      });
      return Sk;
    });
    engine.catch(function () { engine = null; });
    return engine;
  }

  /* ---------- تشغيل الكود ---------- */
  function runCode(code) {
    return loadEngine().then(function () {
      var buf = '';
      Sk.configure({ output: function (t) { buf += t; } });
      try { Sk.globals = {}; } catch (e) {}
      var name = '<stdin-' + (++seq) + '>';
      return Sk.misceval.asyncToPromise(function () {
        return Sk.importMainWithBody(name, false, code, true);
      }).then(function () {
        return { out: buf, err: null };
      }, function (e) {
        return { out: buf, err: e };
      });
    });
  }

  function parseError(e) {
    var name = '', msg = '', line = 0;
    if (e && e.tp$name) name = String(e.tp$name);
    try {
      if (e && e.args && e.args.v && e.args.v.length && e.args.v[0] && e.args.v[0].v != null) msg = String(e.args.v[0].v);
    } catch (x) {}
    var s = String(e == null ? '' : e).trim();
    var m = /^([A-Za-z]+Error|[A-Za-z]+Exception|[A-Za-z]+):\s*([\s\S]*?)\s+on line (\d+)\s*$/.exec(s);
    if (m) {
      if (!name) name = m[1];
      if (!msg) msg = m[2];
      line = parseInt(m[3], 10) || 0;
    }
    if (!name) {
      var m2 = /^([A-Za-z]+Error|[A-Za-z]+Exception|[A-Za-z]+):/.exec(s);
      name = m2 ? m2[1] : 'Error';
    }
    if (!msg) msg = s.replace(/^[A-Za-z]+(Error|Exception)?:\s*/, '');
    if (!line) {
      var m3 = /line (\d+)/.exec(s);
      if (m3) line = parseInt(m3[1], 10) || 0;
    }
    return { name: name, message: msg, line: line || 1 };
  }

  /* ---------- رسم الأخطاء ---------- */
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function snippet(code, line) {
    var lines = String(code).split('\n');
    var from = Math.max(1, line - 1), to = Math.min(lines.length, line + 1), out = [];
    for (var i = from; i <= to; i++) {
      out.push('<span class="try-ln' + (i === line ? ' bad' : '') + '"><i>' + i + '</i>' + esc(lines[i - 1]) + '</span>');
    }
    return out.join('');
  }

  function snippet(code, line, col, span) {
    var lines = String(code).split('\n');
    var from = Math.max(1, line - 1), to = Math.min(lines.length, line + 1), out = [];
    for (var i = from; i <= to; i++) {
      var txt = lines[i - 1];
      var body = esc(txt);
      if (i === line && col && col >= 1 && col <= txt.length + 1) {
        var n = span || 1;
        var a = txt.slice(0, col - 1), b = txt.slice(col - 1, col - 1 + n), c = txt.slice(col - 1 + n);
        if (!b) b = ' ';
        body = esc(a) + '<b class="try-hit">' + esc(b) + '</b>' + esc(c);
      }
      out.push('<span class="try-ln' + (i === line ? ' bad' : '') + '"><i>' + i + '</i>' + body + '</span>');
    }
    return out.join('');
  }

  var copyTexts = [];

  function copyText(txt, btn) {
    var done = function () {
      if (btn.getAttribute('data-busy')) return;
      var old = btn.textContent;
      btn.setAttribute('data-busy', '1');
      btn.textContent = 'اتنسخ ✓';
      btn.className = btn.className.replace(' try-copied', '') + ' try-copied';
      setTimeout(function () {
        btn.textContent = old;
        btn.className = btn.className.replace(' try-copied', '');
        btn.removeAttribute('data-busy');
      }, 2000);
    };
    var fail = function () {
      var old = btn.textContent;
      btn.textContent = 'حدد الكود وانسخه';
      setTimeout(function () { btn.textContent = old; }, 2200);
    };
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(txt).then(done, function () { legacyCopy(txt) ? done() : fail(); });
        return;
      }
    } catch (e) {}
    if (legacyCopy(txt)) done(); else fail();
  }

  function legacyCopy(txt) {
    try {
      var ta = document.createElement('textarea');
      ta.value = txt;
      ta.setAttribute('readonly', '');
      ta.style.position = 'fixed';
      ta.style.top = '-1000px';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      ta.setSelectionRange(0, txt.length);
      var ok = document.execCommand('copy');
      document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  }

  function showError(info, code, canForce) {
    var ar = E && E.arNum ? E.arNum : function (n) { return String(n); };
    var auto = (E && E.autofix) ? E.autofix(code) : null;
    var canAuto = !!(auto && auto.changes.length && auto.code !== code);
    copyTexts = [];
    errBox.hidden = false;
    errBox.innerHTML =
      '<div class="try-err-top">' +
      '<span class="try-where">السطر ' + ar(info.line || 1) + (info.col ? ' · العمود ' + ar(info.col) : '') + '</span>' +
      '<b class="try-err-title">' + esc(info.title || 'مشكلة في الكود') + '</b>' +
      '<code class="try-err-type" dir="ltr">' + esc(info.ar || '') + '</code>' +
      '</div>' +
      (info.said ? '<p class="try-said">' + esc(info.said) + '</p>' : '') +
      '<p class="try-err-why">' + esc(info.why || '') + '</p>' +
      (info.hint ? '<p class="try-err-hint"><b>جرّب كذا:</b> ' + esc(info.hint) + '</p>' : '') +
      fixBlock(info) +
      '<pre class="try-err-code" dir="ltr">' + snippet(code, info.line || 1, info.col, info.span) + '</pre>' +
      '<div class="try-err-actions">' +
      (canForce ? '<button type="button" class="try-link" id="tryForce">شغّله برضه</button>' : '') +
      (canAuto ? '<button type="button" class="try-link" id="tryAuto">صلّح كل اللي ينفع يتصلّح (' + ar(auto.changes.length) + ')</button>' : '') +
      '</div>';
    if (canForce) {
      var f = document.getElementById('tryForce');
      if (f) f.addEventListener('click', function () { execute(true); });
    }
    var ap = document.getElementById('tryApply');
    if (ap) ap.addEventListener('click', function () { applyLineFix(info.fix); });
    var au = document.getElementById('tryAuto');
    if (au) au.addEventListener('click', function () { applyAuto(auto); });
    var cps = errBox.querySelectorAll('.try-copy');
    for (var ci = 0; ci < cps.length; ci++) {
      (function (btn, idx) {
        btn.addEventListener('click', function () { copyText(copyTexts[idx], btn); });
      })(cps[ci], ci);
    }
  }

  /* كارت التصحيح: السطر الصح + زرار نسخ وزرار تطبيق، أو مثال بيوضّح الحل */
  function fixBlock(info) {
    var h = '';
    if (info.fix && info.fix.code != null) {
      copyTexts.push(info.fix.code);
      h += '<div class="try-fix">' +
        '<div class="try-fix-h"><b>الكود الصح</b>' + (info.fix.label ? '<span>' + esc(info.fix.label) + '</span>' : '') + '</div>' +
        '<pre class="try-fix-code" dir="ltr">' + esc(info.fix.code) + '</pre>' +
        '<div class="try-fix-act">' +
        '<button type="button" class="try-btn try-copy">نسخ الكود</button>' +
        '<button type="button" class="try-btn try-apply" id="tryApply">طبّق التصحيح على الكود</button>' +
        '</div></div>';
    }
    if (info.demo) {
      copyTexts.push(info.demo);
      h += '<div class="try-fix try-fix-demo">' +
        '<div class="try-fix-h"><b>مثال بيصلّح الغلط</b><span>جرّبه في المحرّر</span></div>' +
        '<pre class="try-fix-code" dir="ltr">' + esc(info.demo) + '</pre>' +
        '<div class="try-fix-act"><button type="button" class="try-btn try-copy">نسخ الكود</button></div>' +
        '</div>';
    }
    return h;
  }

  function setCode(txt) {
    codeEl.value = txt;
    paintGutter();
    try { codeEl.setSelectionRange(txt.length, txt.length); } catch (e) {}
  }

  function applyLineFix(fix) {
    if (!fix || fix.code == null) return;
    var lines = codeEl.value.replace(/\r\n?/g, '\n').split('\n');
    if (fix.line >= 1 && fix.line <= lines.length) {
      lines[fix.line - 1] = fix.code;
      setCode(lines.join('\n'));
      execute(false);
    }
  }

  function applyAuto(auto) {
    if (!auto || !auto.changes.length) return;
    setCode(auto.code);
    statusEl.textContent = 'اتصلّح ' + auto.changes.length + ' غلط. بنشغّل الكود تاني…';
    execute(false);
  }
  function hideError() { errBox.hidden = true; errBox.innerHTML = ''; }

  function setOut(text, kind) {
    outWrap.hidden = false;
    outEl.className = 'try-out' + (kind ? ' ' + kind : '');
    outEl.textContent = text;
  }

  /* ---------- التنفيذ ---------- */
  function execute(force) {
    var code = codeEl.value;    hideError();
    outWrap.hidden = true;
    outEl.textContent = '';
    outNote.textContent = '';

    if (!code.trim()) {
      statusEl.textContent = 'اكتب كود الأول.';
      return;
    }

    /* الفحص بتاعنا أسرع وأدق من رسالة المحرّك، وبيشتغل من غير ما ينزّل حاجة */
    if (!force && E) {
      var issues = E.analyze(code);
      if (issues.length) {
        statusEl.textContent = 'لقينا مشكلة قبل ما نشغّل.';
        showError(issues[0], code, true);
        return;
      }
    }

    /* الـ f-string بيتحوّل لـ .format() قبل التشغيل، لأن المحرّك بينفّذها بـ eval
       وسياسة أمان الموقع بتمنع eval. التحويل مابيغيّرش أرقام السطور. */
    var prep = window.BM_TRY_PRE ? window.BM_TRY_PRE(code) : { code: code };

    runBtn.disabled = true;
    statusEl.textContent = engine ? 'بيشتغل…' : 'بيحمّل محرّك بايثون أول مرة (حوالي ١ ميجا)…';
    runCode(prep.code).then(function (r) {
      if (r.err) {
        var info = E ? E.explain(parseError(r.err), code) : { line: 1, title: 'الكود وقف', why: String(r.err), hint: '' };
        statusEl.textContent = 'الكود وقف على غلط.';
        if (r.out) setOut(r.out, '');
        showError(info, code, false);
      } else if (!r.out) {
        statusEl.textContent = 'الكود اشتغل تمام، بس مفيش ناتج يظهر.';
        setOut('(مفيش ناتج)', 'empty');
        outNote.textContent = 'لو كنت مستني حاجة تظهر، اتأكد إنك كاتب print(...)';
      } else {
        statusEl.textContent = 'تمام، الكود شغّل وطلع الناتج ده.';
        setOut(r.out, 'ok');
      }
    }).catch(function () {
      statusEl.textContent = 'مش قادرين نحمّل محرّك بايثون. اتأكد من النت وجرّب تاني.';
    }).then(function () {
      runBtn.disabled = false;
      paintGutter();
    });
  }

  /* ---------- المحرّر: أرقام سطور، تاب، مسافات أوتوماتيك ---------- */
  function paintGutter() {
    var n = codeEl.value.split('\n').length;
    var html = '';
    for (var i = 1; i <= n; i++) html += '<i>' + i + '</i>';
    gutterEl.innerHTML = html;
    gutterEl.scrollTop = codeEl.scrollTop;
  }

  function insertText(txt, back) {
    var s = codeEl.selectionStart, e = codeEl.selectionEnd, v = codeEl.value;
    codeEl.value = v.slice(0, s) + txt + v.slice(e);
    var pos = s + txt.length - (back || 0);
    codeEl.selectionStart = codeEl.selectionEnd = pos;
    paintGutter();
  }

  function currentLineIndent() {
    var s = codeEl.selectionStart, v = codeEl.value;
    var start = v.lastIndexOf('\n', s - 1) + 1;
    var m = /^[ \t]*/.exec(v.slice(start, s));
    return m ? m[0] : '';
  }

  function bindEditor() {
    codeEl.addEventListener('input', paintGutter);
    codeEl.addEventListener('scroll', function () { gutterEl.scrollTop = codeEl.scrollTop; });
    codeEl.addEventListener('keydown', function (ev) {
      if ((ev.ctrlKey || ev.metaKey) && ev.key === 'Enter') { ev.preventDefault(); execute(false); return; }
      if (ev.key === 'Tab') {
        ev.preventDefault();
        if (ev.shiftKey) {
          var s = codeEl.selectionStart, v = codeEl.value;
          var start = v.lastIndexOf('\n', s - 1) + 1;
          var head = v.slice(start, s);
          var cut = head.match(/^ {1,4}/);
          if (cut) {
            codeEl.value = v.slice(0, start) + v.slice(start + cut[0].length);
            codeEl.selectionStart = codeEl.selectionEnd = s - cut[0].length;
          }
        } else {
          insertText('    ');
        }
        return;
      }
      if (ev.key === 'Enter') {
        var before = codeEl.value.slice(0, codeEl.selectionStart);
        var lineStart = before.lastIndexOf('\n') + 1;
        var line = before.slice(lineStart);
        var ind = (/^[ \t]*/.exec(line) || [''])[0];
        var opens = /:\s*(#.*)?$/.test(line);
        ev.preventDefault();
        insertText('\n' + ind + (opens ? '    ' : ''));
      }
    });
  }

  /* ---------- أمثلة جاهزة ---------- */
  var SAMPLES = {
    hello: 'name = "عمر"\nprint(f"أهلاً يا {name}")\nprint("ده أول سطر بايثون ليك")\n',
    loop: 'total = 0\nfor i in range(1, 11):\n    total += i\n\nprint("مجموع الأرقام من 1 لـ 10 =", total)\n',
    list: 'marks = [80, 95, 70]\nfor m in marks:\n    if m >= 90:\n        print(m, "ممتاز")\n    else:\n        print(m, "كويس")\n\nprint("أعلى درجة:", max(marks))\n',
    func: 'def greet(name):\n    return "أهلاً يا " + name\n\nprint(greet("عمر"))\n',
    dict: 'student = {"name": "عمر", "age": 15}\nfor key, value in student.items():\n    print(key, "=", value)\n'
  };

  var BUGS = [
    { k: 'colon', label: 'نسيت النقطتين', code: 'x = 5\nif x > 3\n    print("كبير")\n' },
    { k: 'bracket', label: 'قوس مش مقفول', code: 'print("مرحبا"\n' },
    { k: 'quote', label: 'علامة تنصيص مفتوحة', code: 'print("أهلاً)\n' },
    { k: 'indent', label: 'نسيت الزحزحة', code: 'x = 5\nif x > 3:\nprint("كبير")\n' },
    { k: 'extra', label: 'زحزحة زيادة', code: 'x = 5\n    print(x)\n' },
    { k: 'elseif', label: 'else if', code: 'x = 5\nelse if x > 3:\n    print("كبير")\n' },
    { k: 'defparen', label: 'دالة من غير أقواس', code: 'def greet:\n    return "أهلاً"\n' },
    { k: 'smart', label: 'علامات تنصيص من وورد', code: 'print(“أهلاً يا عمر”)\n' },
    { k: 'arcomma', label: 'فاصلة عربية', code: 'print("أهلاً"، "عمر")\n' },
    { k: 'ardigit', label: 'أرقام عربية', code: 'x = ٥\nprint(x)\n' },
    { k: 'name', label: 'اسم متغير غلط', code: 'name = "عمر"\nprint(nmae)\n' },
    { k: 'type', label: 'جمع نص ورقم', code: 'age = 15\nprint("عندي " + age + " سنة")\n' },
    { k: 'len', label: 'len على رقم', code: 'x = 5\nprint(len(x))\n' },
    { k: 'call', label: 'بتنادي متغير', code: 'x = 5\nprint(x())\n' },
    { k: 'arg', label: 'دالة ناقصة قيمة', code: 'def greet(name):\n    return name\n\nprint(greet())\n' },
    { k: 'eq', label: '= بدل ==', code: 'x = 5\nif x = 5:\n    print("خمسة")\n' },
    { k: 'value', label: 'تحويل نص مش رقم', code: 'age = "خمستاشر"\nprint(int(age))\n' },
    { k: 'zero', label: 'قسمة على صفر', code: 'marks = []\ntotal = 0\nprint("المتوسط:", total / len(marks))\n' },
    { k: 'index', label: 'عنصر مش موجود', code: 'marks = [80, 90]\nprint(marks[2])\n' },
    { k: 'key', label: 'مفتاح غلط', code: 'student = {"name": "عمر"}\nprint(student["age"])\n' },
    { k: 'attr', label: 'append على نص', code: 'name = "عمر"\nname.append(" هاني")\nprint(name)\n' },
    { k: 'unpack', label: 'عدد المتغيرات غلط', code: 'pair = (1, 2)\na, b, c = pair\n' },
    { k: 'import', label: 'مكتبة مش موجودة', code: 'import numpy as np\nprint(np.array([1, 2]))\n' },
    { k: 'recursion', label: 'دالة بتلف على نفسها', code: 'def f(n):\n    return f(n + 1)\n\nf(1)\n' },
    { k: 'print', label: 'print من غير أقواس', code: 'print "أهلاً"\n' }
  ];

  function loadSample(txt, run) {
    codeEl.value = txt;
    paintGutter();
    codeEl.focus();
    try { codeEl.setSelectionRange(txt.length, txt.length); } catch (e) {}
    if (run) execute(false);
  }

  /* ---------- التركيب ---------- */
  function boot() {
    codeEl = document.getElementById('tryCode');
    if (!codeEl) return;
    gutterEl = document.getElementById('tryGutter');
    runBtn = document.getElementById('tryRun');
    clearBtn = document.getElementById('tryClear');
    statusEl = document.getElementById('tryStatus');
    outEl = document.getElementById('tryOut');
    outWrap = document.getElementById('tryOutWrap');
    outNote = document.getElementById('tryOutNote');
    errBox = document.getElementById('tryErr');
    exSel = document.getElementById('tryExamples');

    bindEditor();
    paintGutter();
    runBtn.addEventListener('click', function () { execute(false); });
    clearBtn.addEventListener('click', function () {
      codeEl.value = '';
      paintGutter();
      hideError();
      outWrap.hidden = true;
      statusEl.textContent = '';
      codeEl.focus();
    });

    if (exSel) exSel.addEventListener('change', function () {
      var v = SAMPLES[exSel.value];
      if (v) loadSample(v, false);
      exSel.value = '';
    });

    var chips = document.getElementById('tryChips');
    if (chips) {
      BUGS.forEach(function (b) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'try-chip';
        btn.textContent = b.label;
        btn.addEventListener('click', function () { loadSample(b.code, true); });
        chips.appendChild(btn);
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
