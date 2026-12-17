/* قفل الامتحان: تايمر ٤٠ دقيقة + عدّاد خروج من التطبيق + منع النسخ واللصق.
   بيشتغل على أي صفحة امتحان فيها #examQuiz (النهائي وامتحانات الكورسات). */
(function () {
  'use strict';
  var MINUTES = 40;          /* مدة المحاولة */
  var MAX_EXITS = 3;         /* بعد كده المحاولة تتلغي */
  var left = MINUTES * 60;
  var exits = 0;
  var voided = false;
  var timeUp = false;
  var started = false;
  var away = false;
  var awayAt = 0;
  var ticker = null;

  function ar(n) {
    return String(n).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; });
  }
  function mmss(s) {
    var m = Math.floor(s / 60), r = s % 60;
    return ar(m < 10 ? '0' + m : m) + ':' + ar(r < 10 ? '0' + r : r);
  }
  function el(tag, cls, html) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (html != null) e.innerHTML = html;
    return e;
  }

  function bar() {
    var quiz = document.getElementById('examQuiz');
    if (!quiz) return null;
    var b = quiz.querySelector('.ex-lockbar');
    if (!b) {
      b = el('div', 'ex-lockbar');
      b.innerHTML = '<span class="ex-clock" id="exClock">' + mmss(left) + '</span>' +
        '<span class="ex-exits" id="exExits">خروج من التطبيق: ' + ar(0) + '</span>';
      quiz.insertBefore(b, quiz.firstChild);
    }
    return b;
  }

  function paint() {
    var c = document.getElementById('exClock');
    if (c) {
      c.textContent = mmss(left);
      c.className = 'ex-clock' + (left <= 300 ? ' low' : '');
    }
    var x = document.getElementById('exExits');
    if (x) x.textContent = 'خروج من التطبيق: ' + ar(exits) + ' من ' + ar(MAX_EXITS);
  }

  function warn(text, bad) {
    var quiz = document.getElementById('examQuiz');
    if (!quiz) return;
    var w = quiz.querySelector('.ex-warn');
    if (!w) { w = el('div', 'ex-warn'); quiz.insertBefore(w, quiz.firstChild.nextSibling); }
    w.className = 'ex-warn show' + (bad ? ' bad' : '');
    w.textContent = text;
  }

  function lockAll(msg) {
    voided = true;
    if (ticker) { clearInterval(ticker); ticker = null; }
    var quiz = document.getElementById('examQuiz');
    if (quiz) {
      var ins = quiz.querySelectorAll('input');
      for (var i = 0; i < ins.length; i++) ins[i].disabled = true;
    }
    var sub = document.getElementById('examSubmit');
    if (sub) { sub.disabled = true; sub.textContent = 'المحاولة اتلغت'; }
    var retry = document.getElementById('examRetry');
    if (retry) retry.hidden = false;
    /* المحاولة بتتحسب من المحاولتين: بنسلّم اللي اتجاوب وبيتصحح، والباقي بيتحسب غلط */
    var s2 = document.getElementById('examSubmit');
    if (s2) { s2.disabled = false; setTimeout(function () { try { s2.click(); } catch (e) {} }, 1200); }
    warn(msg || 'المحاولة اتلغت: خرجت من التطبيق ' + ar(exits) + ' مرات. اضغط «إعادة الاختبار» لو عايز تبدأ محاولة جديدة.', true);
  }

  function start() {
    if (started) return;
    started = true;
    bar(); paint();
    ticker = setInterval(function () {
      if (voided || timeUp) return;
      if (document.hidden) return;      /* التايمر بيقف لو الشاشة اتقفلت أو خرج من التطبيق */
      left--;
      paint();
      if (left <= 0) {
        left = 0; timeUp = true;
        clearInterval(ticker); ticker = null;
        warn('خلص الوقت (٤٠ دقيقة). بنسلّم إجاباتك اللي اخترتها.', true);
        var sub = document.getElementById('examSubmit');
        if (sub && !sub.disabled) sub.click();
        else {
          var ins = document.querySelectorAll('#examQuiz input');
          for (var i = 0; i < ins.length; i++) ins[i].disabled = true;
        }
      }
    }, 1000);
  }

  /* الخروج من التطبيق أو قلب التاب */
  function leave(why) {
    if (away) return;                  /* الحدث بيتوصل من أكتر من مصدر، بنحسبه مرة */
    away = true;
    awayAt = Date.now();
  }
  function back() {
    if (!away) return;
    away = false;
    if (voided || timeUp) return;
    exits++;
    paint();
    if (exits >= MAX_EXITS) {
      lockAll();
    } else {
      warn('خرجت من الامتحان. دي المرة ' + ar(exits) + ' من ' + ar(MAX_EXITS) + '. لو كررتها المحاولة هتتلغي.', false);
    }
  }

  window.bmAppPause = function () { leave('app'); };
  window.bmAppResume = function () { back(); };

  document.addEventListener('visibilitychange', function () {
    if (document.hidden) leave('tab'); else back();
  }, false);
  window.addEventListener('blur', function () { leave('blur'); }, false);
  window.addEventListener('focus', function () { back(); }, false);

  /* منع النسخ واللصق والتحديد والقائمة الطويلة في شاشة الامتحان */
  ['copy', 'cut', 'paste', 'selectstart', 'dragstart'].forEach(function (ev) {
    document.addEventListener(ev, function (e) {
      if (!document.getElementById('examQuiz')) return;
      var t = e.target;
      if (t && t.tagName === 'INPUT') return;
      e.preventDefault();
      return false;
    }, true);
  });
  document.addEventListener('contextmenu', function (e) {
    if (document.getElementById('examQuiz')) e.preventDefault();
  }, true);
  document.addEventListener('keydown', function (e) {
    if (!document.getElementById('examQuiz')) return;
    var k = (e.key || '').toLowerCase();
    var mod = e.ctrlKey || e.metaKey;
    if ((mod && ['c', 'v', 'x', 'a', 'p', 's', 'u'].indexOf(k) !== -1) || k === 'f12' ||
        (mod && e.shiftKey && ['i', 'j', 'c'].indexOf(k) !== -1)) {
      e.preventDefault();
      return false;
    }
  }, true);

  /* نحط سطر عدد مرات الخروج في نتيجة المحاولة كمان */
  function watchResult() {
    var fb = document.getElementById('examFb');
    if (!fb || fb.getAttribute('data-ex') === '1') return;
    fb.setAttribute('data-ex', '1');
    var p = el('p', 'ex-exitline');
    p.textContent = 'خرجت من التطبيق ' + ar(exits) + ' ' + (exits === 1 ? 'مرة' : 'مرات') + ' أثناء المحاولة.';
    fb.appendChild(p);
  }

  /* نستنى شاشة الامتحان تترسم، وبعدها نبدأ التايمر */
  var mo = new MutationObserver(function () {
    var quiz = document.getElementById('examQuiz');
    if (quiz && !started) { start(); }
    var fb = document.getElementById('examFb');
    if (fb && fb.classList.contains('show') && started) watchResult();
  });
  mo.observe(document.documentElement, { childList: true, subtree: true });

  window.BM_EXAM_LOCK = { exits: function () { return exits; }, voided: function () { return voided; } };
})();
