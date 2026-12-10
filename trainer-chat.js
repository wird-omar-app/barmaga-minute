/* شات المدربين: المدرب بيكلم رئيس المدربين، ورئيس المدربين بيرد.
   كل اللي هنا عرض بس. اللي بيمنع أي حد يقرا أو يكتب هو RLS في الداتابيز،
   فالطالب اللي يفتح الصفحة أو ينادي الـAPI بنفسه مش هيلاقي حاجة. */
(function () {
  'use strict';

  var A = window.BM_auth;
  var $ = function (id) { return document.getElementById(id); };
  var POLL_MS = 6000;

  var state = { mode: null, thread: null, me: null, headName: 'رئيس المدربين', seen: {}, lastKey: '', timer: null, busy: false };

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return '٠١٢٣٤٥٦٧٨٩'[+d]; }); }
  function clock(iso) {
    var d = new Date(iso);
    if (isNaN(d)) return '';
    var h = d.getHours(), m = d.getMinutes();
    var ap = h < 12 ? 'ص' : 'م';
    h = h % 12; if (h === 0) h = 12;
    return arNum(h) + ':' + arNum(m < 10 ? '0' + m : m) + ' ' + ap;
  }
  function dayLabel(iso) {
    var d = new Date(iso), now = new Date();
    var same = function (a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); };
    if (same(d, now)) return 'النهارده';
    var y = new Date(now.getTime() - 86400000);
    if (same(d, y)) return 'امبارح';
    return arNum(d.getDate()) + '/' + arNum(d.getMonth() + 1) + '/' + arNum(d.getFullYear());
  }
  function dayKey(iso) { var d = new Date(iso); return d.getFullYear() + '-' + d.getMonth() + '-' + d.getDate(); }

  function post(path, body) {
    return A.rpc(path, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body || {})
    });
  }
  function errText(e) {
    var raw = String((e && e.message) || e || '');
    if (raw.indexOf('NOT_TRAINER') > -1) return 'الصفحة دي للمدربين بس.';
    if (raw.indexOf('NOT_SIGNED_IN') > -1) return 'سجّل دخولك الأول.';
    if (raw.indexOf('TOO_LONG') > -1) return 'الرسالة طويلة أوي.';
    if (raw.indexOf('EMPTY') > -1) return 'اكتب رسالة الأول.';
    if (raw.indexOf('FORBIDDEN') > -1) return 'مش مسموحلك تكتب في المحادثة دي.';
    if (raw.indexOf('NO_THREAD') > -1) return 'المحادثة دي مش موجودة.';
    return 'حصلت مشكلة، جرّب تاني.';
  }

  function showGate(html) {
    var g = $('tcGate');
    if (!g) return;
    g.innerHTML = html;
    g.hidden = false;
    $('tcBody').hidden = true;
    var btn = g.querySelector('[data-signin]');
    if (btn && A && A.signIn) btn.addEventListener('click', function () { A.signIn(); });
  }

  /* ---------- الرسم ---------- */
  function renderMessages(rows) {
    var box = $('tcMsgs');
    var empty = $('tcEmpty');
    if (!rows.length) {
      box.innerHTML = '';
      if (empty) {
        empty.hidden = false;
        empty.textContent = state.mode === 'head'
          ? 'المدرب لسه مابعتش حاجة. أول ما يكتب هتلاقي رسالته هنا.'
          : 'لسه مفيش رسايل. اكتب أول رسالة لرئيس المدربين وهيرد عليك من هنا.';
      }
      return;
    }
    if (empty) empty.hidden = true;
    var out = [], lastDay = '';
    rows.forEach(function (m) {
      var k = dayKey(m.created_at);
      if (k !== lastDay) { out.push('<div class="tc-day">' + esc(dayLabel(m.created_at)) + '</div>'); lastDay = k; }
      var mine = m.sender_role === (state.mode === 'head' ? 'head' : 'trainer');
      out.push('<div class="tc-b ' + (mine ? 'mine' : 'them') + '">' + esc(m.body) +
        '<small>' + esc(clock(m.created_at)) + '</small></div>');
    });
    box.innerHTML = out.join('');
    box.scrollTop = box.scrollHeight;
  }

  function loadMessages() {
    if (!state.thread) return Promise.resolve();
    return A.rpc('bm_chat_messages?select=id,sender_role,body,created_at&thread_id=eq.' +
      encodeURIComponent(state.thread) + '&order=created_at.asc')
      .then(function (rows) {
        rows = rows || [];
        var key = rows.length + '|' + (rows.length ? rows[rows.length - 1].id : '');
        if (key === state.lastKey) return;
        state.lastKey = key;
        renderMessages(rows);
        if (state.mode === 'head' || rows.length) markRead();
      })
      .catch(function () {});
  }

  function markRead() {
    if (!state.thread) return;
    post('rpc/bm_chat_mark_read', { p_thread: state.thread }).catch(function () {});
  }

  /* ---------- قايمة رئيس المدربين ---------- */
  function loadInbox() {
    return post('rpc/bm_chat_inbox', {}).then(function (rows) {
      rows = rows || [];
      var box = $('tcThreads');
      var total = rows.reduce(function (a, r) { return a + (r.unread || 0); }, 0);
      var badge = $('tcBadge');
      if (badge) { badge.textContent = arNum(total); badge.hidden = total === 0; }
      if (!rows.length) {
        box.innerHTML = '<div class="tc-empty">مفيش رسايل من المدربين لسه. أول ما حد يبعت هتلاقيه هنا.</div>';
        return rows;
      }
      box.innerHTML = rows.map(function (r) {
        var initial = String(r.trainer_name || 'م').trim().charAt(0);
        return '<button type="button" class="tc-thread-row' + (r.thread_id === state.thread ? ' on' : '') + '" data-thread="' + esc(r.thread_id) + '">' +
          '<span class="tc-av">' + esc(initial) + '</span>' +
          '<span class="tc-row-t"><b>' + esc(r.trainer_name || 'مدرب') + '</b><small>' +
          esc(r.last_body ? (r.last_role === 'head' ? 'أنت: ' : '') + r.last_body : 'محادثة جديدة') + '</small></span>' +
          '<span class="tc-row-m"><time>' + esc(r.last_at ? clock(r.last_at) : '') + '</time>' +
          (r.unread ? '<span class="tc-dot">' + arNum(r.unread) + '</span>' : '') + '</span></button>';
      }).join('');
      return rows;
    }).catch(function () { return []; });
  }

  function openThreadForHead(id, name) {
    state.thread = id;
    state.lastKey = '';
    $('tcWho').textContent = name || 'مدرب';
    $('tcWhoSub').textContent = 'محادثة المدرب مع رئيس المدربين';
    var body = $('tcBody');
    if (body) body.classList.add('is-open');
    $('tc').classList.add('is-open');
    document.querySelectorAll('.tc-thread-row').forEach(function (b) {
      b.classList.toggle('on', b.getAttribute('data-thread') === id);
    });
    $('tcMsgs').innerHTML = '';
    return loadMessages().then(function () { markRead(); return loadInbox(); });
  }

  /* ---------- بدء الصفحة ---------- */
  function startTrainer() {
    state.mode = 'trainer';
    $('tc').classList.remove('is-head');
    $('tcWho').textContent = state.headName;
    $('tcWhoSub').textContent = 'رئيس المدربين';
    var sub = $('tcSub');
    if (sub) sub.textContent = 'رسايلك مع رئيس المدربين. محدش تاني بيشوف المحادثة دي.';
    return post('rpc/bm_chat_open', {}).then(function (id) {
      state.thread = id;
      $('tcBody').hidden = false;
      $('tcBody').classList.add('is-open');
      $('tc').classList.add('is-open');
      return loadMessages();
    });
  }

  function startHead() {
    state.mode = 'head';
    $('tc').classList.add('is-head');
    $('tcList').hidden = false;
    $('tcBody').hidden = false;
    $('tcWho').textContent = 'اختار مدرب';
    $('tcWhoSub').textContent = 'محادثات المدربين';
    var sub = $('tcSub');
    if (sub) sub.textContent = 'كل رسايل المدربين في مكان واحد، وترد على أي حد منهم.';
    return loadInbox().then(function (rows) {
      /* على الموبايل بنبدأ بالقايمة، وعلى الشاشة الكبيرة بنفتح أول محادثة على طول */
      if (rows.length && window.innerWidth >= 900) return openThreadForHead(rows[0].thread_id, rows[0].trainer_name);
    });
  }

  function poll() {
    if (document.hidden) return;
    if (state.mode === 'head') { loadInbox().then(function () { return loadMessages(); }); }
    else loadMessages();
  }

  function boot() {
    if (!A || !A.rpc) return;
    A.authUser().then(function (u) {
      if (!u) {
        showGate('<p class="tc-h">شات المدربين</p><p>الصفحة دي للمدربين ورئيس المدربين بس. سجّل دخولك بحساب جوجل بتاعك.</p>' +
          '<button class="tc-send" type="button" data-signin>دخول بجوجل</button>');
        return;
      }
      return post('rpc/bm_chat_whoami', {}).then(function (w) {
        if (!w || !(w.is_trainer || w.is_head)) {
          /* الطالب العادي: نشيل اللينك من التبويب والقايمة كمان، مش بس نخفي المحتوى */
          document.querySelectorAll('[data-chat-link]').forEach(function (el) { el.parentNode.removeChild(el); });
          showGate('<p class="tc-h">الصفحة دي للمدربين بس</p><p>حسابك مسجّل كمتعلم، والشات ده بين المدربين ورئيس المدربين. تقدر تكمل تعلّم من <a href="courses.html" style="color:#7fb2ff">الكورسات</a>.</p>');
          return;
        }
        state.me = w.me;
        state.headName = w.head_name || 'رئيس المدربين';
        var start = w.is_head ? startHead() : startTrainer();
        return start.then(function () {
          var form = $('tcForm');
          if (form) form.addEventListener('submit', onSubmit);
          var input = $('tcInput');
          if (input) {
            input.addEventListener('input', function () {
              input.style.height = 'auto';
              input.style.height = Math.min(input.scrollHeight, 132) + 'px';
            });
            input.addEventListener('keydown', function (e) {
              if (e.key === 'Enter' && !e.shiftKey && window.innerWidth >= 900) { e.preventDefault(); onSubmit(e); }
            });
          }
          var list = $('tcThreads');
          if (list) list.addEventListener('click', function (e) {
            var b = e.target.closest && e.target.closest('[data-thread]');
            if (!b) return;
            var name = b.querySelector('.tc-row-t b');
            openThreadForHead(b.getAttribute('data-thread'), name ? name.textContent : '');
          });
          var back = $('tcBack');
          if (back) back.addEventListener('click', function () {
            $('tcBody').classList.remove('is-open');
            $('tc').classList.remove('is-open');
            loadInbox();
          });
          state.timer = setInterval(poll, POLL_MS);
        });
      });
    }).catch(function () {
      showGate('<p class="tc-h">حصلت مشكلة</p><p>مش قادرين نحمّل الشات دلوقتي. جرّب تحديث الصفحة.</p>');
    });
  }

  function onSubmit(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (state.busy || !state.thread) return;
    var input = $('tcInput');
    var btn = $('tcSend');
    var err = $('tcErr');
    var body = (input.value || '').trim();
    if (!body) return;
    if (err) { err.textContent = ''; err.hidden = true; }
    state.busy = true;
    if (btn) btn.disabled = true;
    post('rpc/bm_chat_send', { p_thread: state.thread, p_body: body }).then(function () {
      input.value = '';
      input.style.height = 'auto';
      state.lastKey = '';
      return loadMessages();
    }).catch(function (ex) {
      if (err) { err.textContent = errText(ex); err.hidden = false; }
    }).then(function () {
      state.busy = false;
      if (btn) btn.disabled = false;
      if (input) input.focus();
    });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
