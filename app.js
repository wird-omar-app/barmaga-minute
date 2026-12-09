(function () {
  'use strict';
  var SK_BASE = 'https://cdn.jsdelivr.net/npm/skulpt@1.2.0/dist/';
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
        return { out: buf, err: errText(e), vars: collectVars() };
      });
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
          status.textContent = 'الكود وقف على غلط، شوف الرسالة تحت.';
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
          show('bad', 'الكود وقف على غلط قبل ما يوصل للناتج: ' + r.err + ' — صلّح السطر ده وجرّب تاني.');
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

  /* ---------- multiple-choice quiz ---------- */
  function initQuiz(root) {
    var btn = root.querySelector('.quiz-submit');
    var fb = root.querySelector('.quiz-fb');
    if (!btn || !fb) return;
    var lessonN = +root.getAttribute('data-lesson');
    btn.addEventListener('click', function () {
      var qs = root.querySelectorAll('.q');
      var right = 0, answered = 0;
      Array.prototype.forEach.call(qs, function (q) {
        var a = +q.getAttribute('data-a');
        var picked = q.querySelector('input[type=radio]:checked');
        var why = q.querySelector('.q-why');
        q.classList.remove('ok', 'bad');
        if (why) why.hidden = false;
        if (!picked) { q.classList.add('bad'); return; }
        answered++;
        if (+picked.value === a) { right++; q.classList.add('ok'); }
        else q.classList.add('bad');
      });
      if (answered < qs.length) {
        fb.className = 'feedback quiz-fb show bad';
        fb.textContent = 'جاوب على كل الأسئلة الأول (' + answered + ' من ' + qs.length + ').';
        return;
      }
      if (right === qs.length) {
        fb.className = 'feedback quiz-fb show ok';
        fb.textContent = 'تمام! كل الإجابات صح. الدرس خلص واللي بعده اتفتح.';
        if (window.BM_onQuizPassed) window.BM_onQuizPassed(lessonN);
      } else {
        fb.className = 'feedback quiz-fb show bad';
        fb.textContent = 'عندك ' + right + ' صح من ' + qs.length + '. اقرأ التفسير تحت كل سؤال وجرّب تاني.';
      }
    });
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
