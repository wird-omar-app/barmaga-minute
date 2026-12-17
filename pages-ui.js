/* المفضلة، الإعدادات، والملف الشخصي: كله من بيانات الحساب الحقيقية */
(function () {
  'use strict';
  var A = window.BM_auth, ar = function (n) { return window.BM_fmt ? window.BM_fmt(n) : String(n); };
  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function wireIn() {
    Array.prototype.forEach.call(document.querySelectorAll('[data-signin]'), function (b) { b.addEventListener('click', function () { if (A) A.signIn(); }); });
  }
  function show(id, on) { var e = $(id); if (e) e.hidden = !on; }

  /* شارة المدرب: الدور من bm_profiles.role، واللقب من rpc bm_trainer_rank().
     مسجّل الدخول بس. دور مش trainer أو رد null أو نداء فاشل = مفيش شارة،
     ما عدا صاحب الموقع بيفضل يقرأ مدرب الموقع زي ما كان. */
  var OWNER = 'omarhani572011@gmail.com';
  var OWNER_TRAINER = '\u0645\u062f\u0631\u0628 \u062e\u0628\u064a\u0631';
  var BEGINNER = '\u0645\u062f\u0631\u0628 \u0645\u0628\u062a\u062f\u0626';
  function isOwner(email) { return String(email || '').trim().toLowerCase() === OWNER; }
  function trainerLabel(email, role) {
    var owner = isOwner(email), fallback = owner ? OWNER_TRAINER : null;
    if (String(role || '').trim().toLowerCase() !== 'trainer') return Promise.resolve(null);
    if (!A || !A.rpc) return Promise.resolve(fallback);
    return A.rpc('rpc/bm_trainer_rank', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (r) {
        var v = Array.isArray(r) ? r[0] : r;
        if (v && typeof v === 'object') v = v.bm_trainer_rank || v.rank || null;
        v = (v == null) ? null : String(v).trim();
        if (!v) return fallback;
        if (owner && v === BEGINNER) return OWNER_TRAINER;
        return v;
      })
      .catch(function () { return fallback; });
  }
  wireIn();

  /* ---------- المفضلة ---------- */
  if ($('favList')) {
    var render = function () {
      var a; try { a = JSON.parse(localStorage.getItem('bm_fav') || '[]') || []; } catch (e) { a = []; }
      var box = $('favList');
      box.innerHTML = a.map(function (f) {
        return '<div class="mk-li"><a href="' + esc(f.href) + '"><b>' + esc(f.title) + '</b><small>' + (f.kind === 'lesson' ? 'درس' : 'كورس') + '</small></a>' +
          '<button type="button" class="mk-fav on" data-rm="' + esc(f.href) + '" aria-label="شيل من المفضلة"><svg viewBox="0 0 24 24"><path d="M12 21s-8-5.200-8-11a4.500 4.500 0 0 1 8-2.800A4.500 4.500 0 0 1 20 10c0 5.800-8 11-8 11z"/></svg></button></div>';
      }).join('');
      show('favEmpty', a.length === 0);
    };
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-rm]'); if (!b) return;
      var h = b.getAttribute('data-rm'), a; try { a = JSON.parse(localStorage.getItem('bm_fav') || '[]') || []; } catch (x) { a = []; }
      localStorage.setItem('bm_fav', JSON.stringify(a.filter(function (f) { return f.href !== h; }))); render();
    });
    render();
  }

  /* ---------- الإعدادات ---------- */
  if ($('sName') && A) {
    A.authUser().then(function (u) {
      if (!u) { show('sIn', true); $('sName').parentNode.hidden = true; return; }
      show('sOut', true);
      $('sOut').addEventListener('click', function () { A.signOut(); });
      $('sMail').textContent = u.email || '—';
      A.profile().then(function (p) {
        var nm = p && p.first_name ? (p.first_name + ' ' + (p.last_name || '')).trim() : (p && p.display_name) || (u.user_metadata && u.user_metadata.full_name) || '—';
        $('sName').textContent = nm;
        $('sPhone').textContent = (p && p.phone) ? p.phone : '—';
      });
    });
  }

  /* ---------- الملف الشخصي ---------- */
  if ($('pfName') && A) {
    try { var cn = A.cachedName && A.cachedName(); if (cn) $('pfName').textContent = cn; } catch (e) {}
    $('pfBell').addEventListener('click', function () { var p = $('pfPop'); p.hidden = !p.hidden; });
    var ACH = { trophy: function (s) { return (s.finished || 0) >= 1; }, py: function (s) { return !!(s.per && s.per.python && s.per.python.passed); },
      dev: function (s) { return s.lessons >= 10; }, fire: function (s) { return s.lessons >= 20; } };
    /* كل قسم بيتحط في try/catch لوحده: لو قسم وقع، الباقي يتملا عادي،
       والقسم اللي مفيش له بيانات بيقول رسالة مفهومة بدل ما يفضل فاضي */
    var LIST = window.BM_COURSES || [];
    function sect(id, fn) {
      var e = $(id); if (!e) return;
      try { e.innerHTML = fn(); } catch (err) {
        e.innerHTML = '<p class="mk-dim">مش قادرين نحمّل البيانات دلوقتي — اسحب الصفحة لتحت وحدّثها.</p>';
      }
    }
    var paint = function (st) {
      if (!st) { show('pfIn', true); $('pfName').textContent = (A.cachedName && A.cachedName()) || 'متعلم برمجة في دقيقة'; Array.prototype.forEach.call(document.querySelectorAll('.pf-tiles,.pf-box,.pf-rows'), function (e) { e.style.opacity = .45; }); return; }
      var u = st.user, m = u.user_metadata || {};
      show('pfOut', true); $('pfOut').addEventListener('click', function () { A.signOut(); });
      $('pfLessons').textContent = ar(st.lessons); $('pfCourses').textContent = ar(st.finished);
      $('pfAvg').textContent = ar(st.avg) + '%'; $('pfPts').textContent = ar(st.points);
      var role = (window.BM_ROLE && window.BM_ROLE(u.email)) || null;
      var lv = $('pfLvl'); lv.hidden = false;
      lv.querySelector('b').textContent = st.level;
      lv.classList.remove('pf-trainer');
      /* شارة المدرب: bm_profiles.role + bm_trainer_rank() — مسجّل الدخول بس */
      if (true) {
        A.profile().then(function (p) { return trainerLabel(u.email, p && p.role); })
          .then(function (lab) {
            if (!lab) return;
            lv.querySelector('b').textContent = lab;
            lv.classList.add('pf-trainer');
            /* المدرب بيشوف لينك مراجعة المشاريع من ملفه */
            show('pfAdmin', true);
          }).catch(function () {});
      }
      if (role && role.admin) { var rl = $('pfRole'); if (rl) { rl.querySelector('b').textContent = role.admin; rl.hidden = false; } show('pfAdmin', true); }
      if (st.level === 'متعلم مميز') show('pfCrown', true);
      if (m.avatar_url) { var av = $('pfAv'); av.src = m.avatar_url; av.referrerPolicy = 'no-referrer'; }
      Array.prototype.forEach.call(document.querySelectorAll('[data-ach]'), function (e) {
        var k = e.getAttribute('data-ach'); e.classList.toggle('on', !!(ACH[k] && ACH[k](st)) || !!(st.badges && st.badges[k]));
      });
      if (st.bonus) {
        var achs = document.querySelector('.pf-achs');
        if (achs && !document.getElementById('pfAwardNote')) {
          var an = document.createElement('p'); an.className = 'mk-dim'; an.id = 'pfAwardNote';
          an.textContent = 'النقاط والأوسمة دي ممنوحة لحساب المدرب من إدارة الموقع، مش من دروس محلولة.';
          achs.parentNode.insertBefore(an, achs.nextSibling);
        }
      }
      var PER = st.per || {};
      sect('pfCerts', function () {
        var certs = LIST.filter(function (c) { return c.cert && PER[c.id] && PER[c.id].passed; });
        return certs.length ? certs.map(function (c) {
          return '<div class="pf-cert"><img src="assets/mock/medal.webp" alt=""><div><b>شهادة إتمام كورس</b><span>' + esc(c.name) + '</span></div><a class="mk-btn" href="' + c.cert + '">شاهد الشهادة</a></div>';
        }).join('') : '<p class="mk-dim">لسه مفيش شهادات. خلّص كورس وامتحانه عشان تظهر هنا.</p>';
      });
      A.profile().then(function (p) {
        var nm = p && p.first_name ? (p.first_name + ' ' + (p.last_name || '')).trim() : (p && p.display_name) || m.full_name || 'متعلم برمجة في دقيقة';
        $('pfName').textContent = nm;
        sect('pfAcctB', function () {
          return '<dl class="mk-dl"><dt>الاسم</dt><dd>' + esc(nm) + '</dd><dt>الإيميل</dt><dd>' + esc(u.email || '—') + '</dd><dt>الموبايل</dt><dd>' + esc((p && p.phone) || '—') + '</dd></dl>';
        });
        if (A.leaderboard && st.points > 0) A.leaderboard().then(function (rows) {
          var top = rows && rows[0];
          var dn = p && p.display_name;
          var king = top && st.points > 0 && top.points === st.points && (!dn || top.display_name === dn);
          var e = document.querySelector('[data-ach="crown"]'); if (e) e.classList.toggle('on', !!king);
        });
      });
      sect('pfStatsB', function () {
        if (!LIST.length) return '<p class="mk-dim">مفيش بيانات تقدم لسه.</p>';
        return LIST.map(function (c) {
          var p = PER[c.id] || { done: 0, levels: (c.to - c.from + 1), pct: 0 };
          return '<div class="pf-prow"><span>' + esc(c.name) + '</span><span class="mk-bar"><i style="width:' + (p.pct || 0) + '%"></i></span><b>' + ar(p.done || 0) + ' / ' + ar(p.levels || 0) + '</b></div>';
        }).join('');
      });
      sect('pfNotifB', function () { return '<p class="mk-dim">الإشعارات لسه مش متاحة على الموقع.</p>'; });
      sect('pfHelpB', function () { return '<p class="mk-dim">أي سؤال أو مشكلة، ابعتلنا.</p><a class="mk-btn" href="mailto:' + 'omarhani.python@gmail.com' + '">تواصل معنا</a>'; });
    };
    if (window.BM_STATS) paint(window.BM_STATS);
    var got = !!window.BM_STATS;
    document.addEventListener('bm:stats', function (ev) { got = true; try { paint(ev.detail); } catch (e) { console.error('pf paint', (e && e.stack) || e); } });
    /* لو الإحصائيات وصلت قبل ما نسمع الحدث، أو وصلت متأخرة: نرسمها برضه */
    if (!got && window.BM_STATS) { got = true; paint(window.BM_STATS); }
    var tries = 0;
    function anyEmpty() {
      return ['pfCerts', 'pfAcctB', 'pfStatsB', 'pfNotifB', 'pfHelpB'].some(function (id) {
        var e = $(id); return e && !e.innerHTML.trim();
      });
    }
    var iv = setInterval(function () {
      if (window.BM_STATS && anyEmpty()) {
        got = true;
        try { paint(window.BM_STATS); } catch (e) { console.error('pf paint', (e && e.stack) || e); }
      }
      if (++tries > 240 || (window.BM_STATS && !anyEmpty())) clearInterval(iv);
    }, 250);
  }
})();
