(function () {
  'use strict';
  var C = window.BM_CONFIG || {};
  var KEY = 'bm_session_qvsyozh', OLD_KEY = 'bm_session';
  /* مرة واحدة: ننقل الجلسة القديمة للمفتاح الجديد عشان محدش يطلع بره الحساب */
  try { if (!localStorage.getItem(KEY) && localStorage.getItem(OLD_KEY)) localStorage.setItem(KEY, localStorage.getItem(OLD_KEY)); if (localStorage.getItem(OLD_KEY)) localStorage.removeItem(OLD_KEY); } catch (e) {}
  function getSession() { try { return JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (e) { return null; } }
  function setSession(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch (e) {} }
  function clearSession() { try { localStorage.removeItem(KEY); } catch (e) {} }
  function parseHash() {
    if (location.hash.indexOf('access_token=') === -1) return false;
    var p = new URLSearchParams(location.hash.slice(1));
    var tok = p.get('access_token');
    if (!tok) return false;
    setSession({ access_token: tok, refresh_token: p.get('refresh_token'), expires_at: Date.now() + (parseInt(p.get('expires_in') || '3600', 10) * 1000) });
    history.replaceState(null, '', location.pathname + location.search);
    return true;
  }
  function headers() {
    var s = getSession();
    return { 'apikey': C.supabaseKey, 'Authorization': 'Bearer ' + (s && s.access_token ? s.access_token : C.supabaseKey), 'Content-Type': 'application/json' };
  }
  /* التوكن بيعيش ساعة. قبل كده أي طلب بعد ما ينتهي كان بيرجع 401 والطالب شايف
     «حصلت مشكلة» وهو لسه مسجل دخول (بيحصل كتير في امتحان مدته ساعتين).
     دلوقتي لو الطلب رجع 401 بنجدد الجلسة مرة واحدة ونعيد نفس الطلب. */
  function rest(path, opts) {
    var o = opts || {};
    function send() {
      var oo = Object.assign({}, o);
      oo.headers = Object.assign(headers(), o.headers || {});
      return fetch(C.supabaseUrl + '/rest/v1/' + path, oo).then(function (r) {
        return r.text().then(function (t) {
          if (!r.ok) {
            var e = new Error(t || ('HTTP ' + r.status));
            e.status = r.status;
            throw e;
          }
          return t ? JSON.parse(t) : null;
        });
      });
    }
    return send().catch(function (err) {
      if (!err || err.status !== 401) throw err;
      var s = getSession();
      if (!s || !s.refresh_token) throw err;
      return refreshSession().then(function (d) {
        if (!d) throw err;
        return send();
      });
    });
  }
  /* تجديد الجلسة: التوكن بيعيش ساعة، وكان الموقع مابي جددهوش، فأول ما ينتهي
     كان بيرجع لشكل «مش مسجل» والجلسة لسه متخزنة. دلوقتي بنجدد بالـrefresh_token
     قبل ما نقول للمستخدم إنه خرج. */
  function refreshSession() {
    var s = getSession();
    if (!s || !s.refresh_token) return Promise.resolve(null);
    return fetch(C.supabaseUrl + '/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      headers: { 'apikey': C.supabaseKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ refresh_token: s.refresh_token })
    }).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) { clearSession(); return null; }
        var d = JSON.parse(t);
        setSession({ access_token: d.access_token, refresh_token: d.refresh_token || s.refresh_token, expires_at: Date.now() + ((d.expires_in || 3600) * 1000) });
        return d;
      });
    }).catch(function () { return null; });
  }
  function authUser() {
    var s = getSession();
    if (!s) return Promise.resolve(null);
    var expired = s.expires_at && Date.now() > (s.expires_at - 60000);
    var first = expired ? refreshSession().then(function (d) { return d ? d.user : null; }) : Promise.resolve(null);
    return first.then(function (u0) {
      if (u0) return u0;
      return fetch(C.supabaseUrl + '/auth/v1/user', { headers: headers() })
        .then(function (r) {
          if (r.ok) return r.json();
          if (r.status === 401 || r.status === 403) {
            return refreshSession().then(function (d) {
              if (!d) return null;
              return fetch(C.supabaseUrl + '/auth/v1/user', { headers: headers() }).then(function (r2) { return r2.ok ? r2.json() : null; }).catch(function () { return null; });
            });
          }
          return null;
        })
        .catch(function () { return null; });
    });
  }
  var NAME_KEY = 'bm_name_v1';
  function cachedName() { try { return localStorage.getItem(NAME_KEY) || ''; } catch (e) { return ''; } }
  function setCachedName(n) {
    n = String(n || '').trim().slice(0, 40);
    if (!n) return;
    try { localStorage.setItem(NAME_KEY, n); } catch (e) {}
    var nm = document.getElementById('authName');
    if (nm) nm.textContent = n;
  }
  function metaName(u) {
    var m = (u && u.user_metadata) || {};
    var full = (m.full_name || m.name || '').trim();
    var two = ((m.given_name || '') + ' ' + (m.family_name || '')).trim();
    return full || two;
  }
  function displayName(u) {
    var c = cachedName();
    if (c) return c;
    var n = metaName(u);
    if (n) return n.slice(0, 40);
    return ((u && u.email ? u.email.split('@')[0] : '') || 'متعلم').slice(0, 40);
  }
  var gsiLoading = null;
  function loadGsi() {
    if (window.google && window.google.accounts && window.google.accounts.id) return Promise.resolve();
    if (gsiLoading) return gsiLoading;
    gsiLoading = new Promise(function (resolve, reject) {
      var s = document.createElement('script');
      s.src = 'https://accounts.google.com/gsi/client';
      s.async = true; s.defer = true;
      s.onload = function () { resolve(); };
      s.onerror = function () { reject(new Error('gsi')); };
      document.head.appendChild(s);
    });
    return gsiLoading;
  }
  function closeOverlay() {
    var o = document.getElementById('bmLoginOverlay');
    if (o && o.parentNode) o.parentNode.removeChild(o);
  }
  function exchangeIdToken(credential) {
    return fetch(C.supabaseUrl + '/auth/v1/token?grant_type=id_token', {
      method: 'POST',
      headers: { 'apikey': C.supabaseKey, 'Content-Type': 'application/json' },
      body: JSON.stringify({ provider: 'google', id_token: credential })
    }).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) throw new Error(t || ('HTTP ' + r.status));
        return JSON.parse(t);
      });
    }).then(function (d) {
      setSession({ access_token: d.access_token, refresh_token: d.refresh_token, expires_at: Date.now() + ((d.expires_in || 3600) * 1000) });
      try { sessionStorage.setItem('bm_just_signed_in', '1'); } catch (e) {}
      location.reload();
    });
  }
  function signIn() {
    if (!C.googleReady || !C.googleClientId) { toast('الدخول بجوجل لسه بيتظبط، جرّب تاني بعد شوية.'); return; }
    loadGsi().then(function () {
      var o = document.createElement('div');
      o.id = 'bmLoginOverlay';
      o.innerHTML = '<div class="bm-lo-card"><button class="bm-lo-x" type="button" aria-label="قفل">×</button><p class="bm-lo-t">ادخل بأي حساب جوجل (مجاني) عشان تقدمك ونقاطك يتحفظوا</p><div id="bmGbtn"></div><p class="bm-lo-s">مش بناخد غير اسمك وإيميلك، وبيتحفظ تقدمك ونقاطك بس. <a href="privacy.html" style="color:#7fb2ff">سياسة الخصوصية</a></p></div>';
      document.body.appendChild(o);
      if (!document.getElementById('bmLoginStyle')) {
        var st = document.createElement('style');
        st.id = 'bmLoginStyle';
        st.textContent = '#bmLoginOverlay{position:fixed;inset:0;background:rgba(3,7,18,.74);z-index:9999;display:flex;align-items:center;justify-content:center;padding:20px}' +
          '#bmLoginOverlay .bm-lo-card{background:#0f172a;border:1px solid #24304a;border-radius:16px;padding:22px 18px;max-width:340px;width:100%;text-align:center;position:relative;box-shadow:0 20px 60px rgba(0,0,0,.5)}' +
          '#bmLoginOverlay .bm-lo-t{font-weight:700;margin:0 0 14px;color:#e7ecf5;font-size:15px}' +
          '#bmLoginOverlay .bm-lo-s{font-size:12px;color:#8b98ad;margin:12px 0 0}' +
          '#bmLoginOverlay .bm-lo-x{position:absolute;left:10px;top:4px;background:none;border:0;color:#8b98ad;font-size:22px;cursor:pointer}';
        document.head.appendChild(st);
      }
      o.querySelector('.bm-lo-x').onclick = closeOverlay;
      o.addEventListener('click', function (e) { if (e.target === o) closeOverlay(); });
      window.google.accounts.id.initialize({
        client_id: C.googleClientId,
        callback: function (resp) {
          if (!resp || !resp.credential) return;
          exchangeIdToken(resp.credential).catch(function (e) {
            closeOverlay();
            var m = String((e && e.message) || '');
            if (m.indexOf('signup_disabled') > -1 || /signups not allowed/i.test(m)) toast('الحساب ده مش مسجل عندنا، والتسجيل الجديد مقفول دلوقتي. جرّب بحساب مسجل أو كلّمنا.');
            else toast('مش عارفين ندخلك دلوقتي، جرّب تاني.');
          });
        }
      });
      window.google.accounts.id.renderButton(document.getElementById('bmGbtn'), { theme: 'filled_blue', size: 'large', text: 'signin_with', locale: 'ar', width: 260 });
    }).catch(function () { toast('مش قادرين نحمّل دخول جوجل، جرّب تاني.'); });
  }
  function signOut() { clearSession(); location.reload(); }
  function ensureProfile(u) {
    return rest('bm_profiles?on_conflict=id', {
      method: 'POST',
      headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
      body: JSON.stringify([{ id: u.id, display_name: displayName(u), avatar_url: (u.user_metadata || {}).avatar_url || null }])
    });
  }
  function loadProgress() {
    return rest('bm_progress?select=lesson,points&order=lesson').catch(function () { return []; });
  }
  /* منح المدرب: صفوف مختومة في bm_awards. مش بتتحسب في ترتيب الطلبة،
     ومفيش دالة بتعيد حسابها، فمش بتتمسح ولا بتقل مع أي إعادة حساب. */
  function awards() {
    return rest('bm_awards?select=kind,code,points&order=created_at').catch(function () { return []; });
  }
  function saveProgress(lesson) {
    return authUser().then(function (u) {
      if (!u) return { saved: false };
      return ensureProfile(u).then(function () {
        /* النقاط بتتحسب في السيرفر بس. مفيش كتابة مباشرة على bm_progress من المتصفح. */
        return rest('rpc/bm_record_lesson', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ p_lesson: lesson })
        }).then(function (d) {
          if (d && d.saved) return { saved: true, duplicate: !!d.duplicate, points: d.points || 0 };
          throw new Error('rpc-empty');
        });
      });
    }).catch(function (e) {
      var msg = String((e && e.message) || e);
      console.error('[bm] حفظ التقدّم فشل:', msg);
      return { saved: false, error: msg };
    });
  }
  function leaderboard() {
    /* الاسم الأول + النقاط بس، واللي مش عامل opt-in مش بيظهر. */
    return rest('rpc/bm_leaderboard_data', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_limit: 50 })
    }).catch(function () { return null; });
  }
  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'toast show';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.className = 'toast'; }, 3200);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3800);
  }
  var currentUser = null;
  function onSignInClick(e) {
    if (e && e.preventDefault) e.preventDefault();
    if (currentUser) { location.href = 'profile.html'; } else signIn();
  }
  /* الأزرار بتتظبط هنا على طول، مش مستنية نتيجة فحص الجلسة.
     لو الفحص علّق في الشبكة أو رمى، الضغطة لسه بتوصل لـ signIn. */
  function wireSignIn() {
    ['authBtn', 'gateSignIn'].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el || el.getAttribute('data-bm-wired') === '1') return;
      el.setAttribute('data-bm-wired', '1');
      el.addEventListener('click', onSignInClick);
    });
  }
  window.BM_wireSignIn = wireSignIn;
  function paintHeader(u) {
    currentUser = u || null;
    var b = document.getElementById('authBtn');
    var nm = document.getElementById('authName');
    if (b) {
      if (u) {
        if (nm) nm.textContent = displayName(u); else b.textContent = displayName(u);
        b.classList.add('me');
        b.title = 'خروج';
      } else {
        if (nm) nm.textContent = 'دخول بجوجل'; else b.textContent = 'دخول بجوجل';
        b.classList.remove('me');
        b.title = 'دخول بجوجل';
      }
    }
    wireSignIn();
  }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
  /* مدى أرقام دروس كل كورس: بايثون 0-100، تحليل البيانات 101-200، بناء الخبرات 201-300.
     من غير حالة الخبرات، دروسها (201-216) كانت بتقع من فلتر التقدم وتظهر كأنها مش متسجلة. */
  function courseRange(course) {
    return COURSE_RANGES[course] || [0, 100];
  }
  function stripLocked() {
    document.documentElement.classList.add('locked');
    Array.prototype.forEach.call(document.querySelectorAll('.video video'), function (v) {
      try { v.pause(); } catch (e) {}
      if (v.getAttribute('src')) v.setAttribute('data-src', v.getAttribute('src'));
      if (v.getAttribute('poster')) v.setAttribute('data-poster', v.getAttribute('poster'));
      v.removeAttribute('src');
      v.removeAttribute('controls');
      try { v.load(); } catch (e) {}
      /* المتصفح بيرسم أيقونة فيديو مكسور لما نشيل src، فبنخفي العنصر ونحط البوستر خلفية للحاوية */
      var pv = v.getAttribute('data-poster') || v.getAttribute('poster');
      if (pv && v.parentNode) {
        v.parentNode.style.backgroundImage = 'url("' + pv + '")';
        v.parentNode.style.backgroundSize = 'cover';
        v.parentNode.style.backgroundPosition = 'center';
      }
      v.style.visibility = 'hidden';
      var box = v.parentNode;
      if (box && !box.querySelector('.vlock')) {
        var ov = document.createElement('div');
        ov.className = 'vlock';
        ov.textContent = '\uD83D\uDD12 \u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0628\u064a\u062a\u0641\u062a\u062d \u0628\u0639\u062f \u0627\u0644\u062f\u062e\u0648\u0644';
        box.appendChild(ov);
      }
    });
    Array.prototype.forEach.call(document.querySelectorAll('.dl a'), function (a) {
      if (a.getAttribute('href')) a.setAttribute('data-href', a.getAttribute('href'));
      if (a.getAttribute('download')) a.setAttribute('data-download', a.getAttribute('download'));
      a.removeAttribute('href');
      a.removeAttribute('download');
      a.textContent = '\u0627\u0644\u0641\u064a\u062f\u064a\u0648 \u0628\u064a\u062a\u0641\u062a\u062d \u0628\u0639\u062f \u0627\u0644\u062f\u062e\u0648\u0644';
      a.classList.add('off');
    });
  }
  /* حالة الدرس (الفيديو لآخره + الواجب) بقت على السيرفر في bm_lesson_marks.
     المتصفح مابقاش مصدر الحقيقة: مسح بيانات المتصفح مابيفتحش الدروس، والتقدم
     بيتنقل مع الحساب على أي جهاز. القراءة من الجدول، والكتابة بس عن طريق
     دالتين على السيرفر (مفيش insert/update من المتصفح). */
  var MARKS = { rows: {}, ok: false };
  function applyMarks(rows) {
    var m = {};
    (rows || []).forEach(function (r) {
      m[parseInt(r.lesson, 10)] = { v: !!r.video_done, h: !!r.hw_done, r: !!r.read_done };
    });
    MARKS.rows = m;
    MARKS.ok = true;
    try { document.dispatchEvent(new CustomEvent('bm-marks-loaded')); } catch (e) {}
    return m;
  }
  function loadMarks() {
    /* read_done بييجي من الهجرة الجديدة. لو العمود لسه مش موجود، السيرفر بيرفض
       الطلب كله — فبنجرّب من غيره عشان الصفحة ما تقفش. */
    return rest('bm_lesson_marks?select=lesson,video_done,hw_done,read_done').then(applyMarks, function () {
      return rest('bm_lesson_marks?select=lesson,video_done,hw_done').then(applyMarks, function () {
        MARKS.ok = false; return {};
      });
    });
  }
  function markRemote(fn, n, key) {
    return rest('rpc/' + fn, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ p_lesson: n })
    }).then(function (d) {
      if (!d || !d.ok) {
        var why = (d && d.error) || 'rpc';
        console.error('[bm] ' + fn + ' رفض السيرفر: ' + why + ' (الدرس ' + n + ')');
        if (why === 'enroll') toast('محتاج تشترك في الكورس الأول عشان نتسجل تقدمك.');
        else if (why === 'locked') toast('خلّص المستوى اللي قبله الأول.');
        return { ok: false, error: why };
      }
      var r = MARKS.rows[n] || { v: false, h: false };
      r[key] = true;
      MARKS.rows[n] = r;
      try { document.dispatchEvent(new CustomEvent('bm-marks-loaded')); } catch (e) {}
      return { ok: true };
    }, function (e) {
      var msg = String((e && e.message) || e);
      console.error('[bm] ' + fn + ' فشل:', msg);
      return { ok: false, error: msg };
    });
  }
  function marksOf(n) {
    var r = MARKS.rows[parseInt(n, 10)] || {};
    return { video: !!r.v, hw: !!r.h, read: !!r.r };
  }
  /* الواجهة اللي video-gate.js وcoursework.js بيستخدموها */
  window.BM_marks = {
    ready: function () { return MARKS.ok; },
    get: marksOf,
    reload: loadMarks,
    markVideo: function (n) { return markRemote('bm_mark_video', n, 'v'); },
    markHw: function (n) { return markRemote('bm_mark_hw', n, 'h'); },
    markRead: function (n) { return markRemote('bm_mark_read', n, 'r'); }
  };
  function hasVideo(n) {
    var L = window.BM_VIDEO_LEVELS || [];
    for (var i = 0; i < L.length; i++) if (+L[i] === n) return true;
    return false;
  }
  /* الكورسات اللي فيها واجب مكتوب (coursework.js + BM_EXTRA). الباقي كويز وبس،
     فمينفعش نطلب واجب في كورس مالوش واجب وإلا الدروس بعده تقفل للأبد. */
  function hasHw(course) { return course === 'python' || course === 'data' || course === 'exp'; }
  function lockForOrder(prev, why) {
    stripLocked();
    var g = document.getElementById('gate');
    if (g) {
      var link = document.querySelector('.side-list a[data-lesson="' + prev + '"], .lessons-list a[data-lesson="' + prev + '"], .menu-panel a[data-lesson="' + prev + '"]');
      var href = link ? link.getAttribute('href') : 'lesson-01.html';
      var msg;
      if (why && !why.row && (why.vid || why.hw)) {
        var missing = [];
        if (why.vid) missing.push('الفيديو لآخره');
        if (why.read) missing.push('الشرح (دوس «فهمت» في آخر تبويب الشرح)');
        if (why.hw) missing.push('حلّ الواجب');
        msg = '<p>المستوى ده بيفتح لما تخلّص المستوى اللي فات كامل: ' + missing.join(' و') + '. وبعدها المستوى ده يفتح لوحده.</p>' +
          '<p class="dl-note">لو كنت خلّصت المستوى ده قبل كده ومش فاتح، اضغط تحديث للصفحة.</p>';
      } else {
        msg = '<p>\u0627\u0644\u062f\u0631\u0633 \u062f\u0647 \u0628\u064a\u0641\u062a\u062d \u0628\u0639\u062f \u0645\u0627 \u062a\u062e\u0644\u0651\u0635 \u0627\u0644\u062f\u0631\u0633 ' + arNum(prev) + ' \u0627\u0644\u0623\u0648\u0644. \u0627\u0644\u0643\u0648\u0631\u0633 \u0628\u0627\u0644\u062a\u0631\u062a\u064a\u0628\u060c \u062f\u0631\u0633 \u0648\u0631\u0627 \u062f\u0631\u0633.</p>';
      }
      g.innerHTML = msg + '<a class="btn g" href="' + href + '">\u0631\u0648\u062d \u0644\u0644\u062f\u0631\u0633 ' + arNum(prev) + '</a>';
      g.hidden = false;
    }
  }
  function unlock() {
    document.documentElement.classList.remove('locked');
    Array.prototype.forEach.call(document.querySelectorAll('.video video'), function (v) {
      var s0 = v.getAttribute('data-src'), p0 = v.getAttribute('data-poster');
      if (s0 && !v.getAttribute('src')) v.setAttribute('src', s0);
      if (p0 && !v.getAttribute('poster')) v.setAttribute('poster', p0);
      v.setAttribute('controls', 'controls');
      v.style.visibility = '';
      if (v.parentNode) v.parentNode.style.backgroundImage = '';
      var ov = v.parentNode && v.parentNode.querySelector('.vlock');
      if (ov) ov.parentNode.removeChild(ov);
    });
    Array.prototype.forEach.call(document.querySelectorAll('.dl a'), function (a) {
      var h = a.getAttribute('data-href'), d = a.getAttribute('data-download');
      if (h) a.setAttribute('href', h);
      if (d) a.setAttribute('download', d);
      a.classList.remove('off');
    });
    var g = document.getElementById('gate');
    if (g) g.hidden = true;
  }
  /* حالة شريط التقدم في كارت الجانب: بتفضل ظاهرة حتى قبل ما المتعلم يسجل دخول أو يبدأ،
     بدل الرقم الثابت «المستوى ١ من ٣٠» اللي مكانش بيقول أي حاجة عن التقدم الحقيقي. */
  function paintProgressState(level, total, state) {
    var lvl = '\u0627\u0644\u0645\u0633\u062a\u0648\u0649 ' + arNum(level) + ' \u0645\u0646 ' + arNum(total);
    var sCount = document.getElementById('sideCount');
    var sFill = document.getElementById('sideFill');
    var sPct = document.getElementById('sidePct');
    var cCount = document.getElementById('ccCount');
    var cFill = document.getElementById('ccFill');
    if (state === 'guest') {
      if (sCount) sCount.textContent = lvl + ' \u00b7 \u0633\u062c\u0651\u0644 \u062f\u062e\u0648\u0644\u0643 \u0646\u062d\u0641\u0638 \u062a\u0642\u062f\u0645\u0643';
      if (cCount) cCount.innerHTML = '<i>' + arNum(level) + '</i> / <em>' + arNum(total) + '</em>';
      if (sFill) sFill.style.width = '0%';
      if (cFill) cFill.style.width = '0%';
      if (sPct) sPct.textContent = '\u0660\u066a';
      return;
    }
    if (state === 'zero') {
      if (sCount) sCount.textContent = lvl + ' \u00b7 \u0644\u0633\u0651\u0647 \u0645\u0627\u0628\u062f\u0623\u062a\u0634';
      if (cCount) cCount.textContent = '\u0660 \u0645\u0646 ' + arNum(total) + ' \u062f\u0631\u0648\u0633';
      if (sFill) sFill.style.width = '0%';
      if (cFill) cFill.style.width = '0%';
      if (sPct) sPct.textContent = '\u0660\u066a';
    }
  }

  function markProgress(rows, lesson) {
    var rowsD = rows || [];
    rowsD.forEach(function (r) {
      Array.prototype.forEach.call(document.querySelectorAll('a[data-lesson="' + r.lesson + '"]'), function (a) {
        a.classList.add('done');
      });
    });
    var total = parseInt(document.body.getAttribute('data-total') || '0', 10) || document.querySelectorAll('.side-list a[data-lesson]').length || document.querySelectorAll('.track li').length || 6;
    var prog = document.getElementById('trackProg');
    if (prog) {
      prog.hidden = false;
      var pct = Math.round(rowsD.length / total * 100);
      var fill = document.getElementById('progFill'); if (fill) fill.style.width = pct + '%';
      var pt = document.getElementById('progTxt'); if (pt) pt.textContent = arNum(rowsD.length) + ' \u0645\u0646 ' + arNum(total) + ' \u062f\u0631\u0648\u0633';
      var pp = document.getElementById('progPct'); if (pp) pp.textContent = arNum(pct) + '\u066a';
    }
    var lp = document.getElementById('lpProg');
    if (lp) {
      lp.hidden = false;
      var lpPct = Math.round(rowsD.length / total * 100);
      var lpFill = document.getElementById('lpFill'); if (lpFill) lpFill.style.width = lpPct + '%';
      var lpTxt = document.getElementById('lpTxt'); if (lpTxt) lpTxt.textContent = arNum(rowsD.length) + ' \u0645\u0646 ' + arNum(total);
      var lpP = document.getElementById('lpPct'); if (lpP) lpP.textContent = arNum(lpPct) + '\u066a';
    }
    var pctAll = Math.round(rowsD.length / total * 100);
    var sFill = document.getElementById('sideFill');
    if (sFill) sFill.style.width = pctAll + '%';
    var sPct = document.getElementById('sidePct');
    if (sPct) sPct.textContent = arNum(pctAll) + '\u066a';
    var cFill = document.getElementById('ccFill');
    if (cFill) cFill.style.width = pctAll + '%';
    var cPct = document.getElementById('ccPct'); if (cPct) cPct.textContent = pctAll + '%';
    var sCount = document.getElementById('sideCount');
    if (sCount) sCount.textContent = '\u062e\u0644\u0651\u0635\u062a ' + arNum(rowsD.length) + ' \u0645\u0646 ' + arNum(total) + ' \u062f\u0631\u0648\u0633';
    Array.prototype.forEach.call(document.querySelectorAll('.track a[data-lesson]'), function (a) {
      var L = a.getAttribute('data-lesson');
      if (rowsD.some(function (r) { return String(r.lesson) === L; })) {
        a.classList.add('done');
        var go = a.querySelector('.go'); if (go) go.textContent = '\u0631\u0627\u062c\u0639 \u0627\u0644\u062f\u0631\u0633';
      }
    });
    var pill = document.getElementById('donePill');
    if (pill && rowsD.some(function (r) { return r.lesson === lesson; })) {
      pill.textContent = '\u062e\u0644\u0635\u062a\u0647 \u2713';
      pill.className = 'pill done';
    }
  }

  /* ---------- الاشتراك في الكورسات (مجاني، بضغطة) ---------- */
  var ADMIN_EMAIL = 'omarhani572011@gmail.com';
  var COURSE_RANGES = {python: [0, 100], data: [101, 200], exp: [201, 300], html: [301, 400], security: [401, 500], art: [501, 600], video: [601, 700], ai: [701, 731], mobile: [801, 831], cloud: [901, 931], games: [1001, 1031], db: [1101, 1131], secadv: [1201, 1231]};
  var COURSE_NAMES = {python: 'بايثون من الصفر', data: 'تحليل البيانات من الصفر', exp: 'بناء الخبرات', html: 'HTML وCSS', security: 'الأمن السيبراني', art: 'الرسم الرقمي', video: 'مونتاج الفيديو', ai: 'الذكاء الاصطناعي', mobile: 'مطور الموبايل', cloud: 'خبير السحابة', games: 'مطور الألعاب', db: 'قواعد البيانات', secadv: 'الأمن المتقدم'};
  /* أسماء الكورسات في الصفحات مختلفة عن أكوادها في الداتابيز (mob/cld/gam/dbs/adv).
     من غير الخريطة دي الطالب مش يقدر يسجّل في الكورسات الستة الجديدة. */
  var COURSE_ALIAS = { mobile: 'mob', cloud: 'cld', games: 'gam', db: 'dbs', secadv: 'adv' };
  var COURSE_ALIAS_REV = {};
  (function () { for (var k in COURSE_ALIAS) COURSE_ALIAS_REV[COURSE_ALIAS[k]] = k; })();
  function dbCourse(c) { return COURSE_ALIAS[c] || c; }
  function courseStart(c) { var r = COURSE_RANGES[c]; if (!r) return 1; return c === 'python' ? r[0] + 1 : r[0]; }
  function loadEnrollments() {
    return rest('bm_enrollments?select=course').then(function (rows) {
      return (rows || []).map(function (r) { return COURSE_ALIAS_REV[r.course] || r.course; });
    }).catch(function () { return null; });
  }
  function enrollIn(course) {
    return authUser().then(function (u) {
      if (!u) return { ok: false, needSignIn: true };
      /* الاشتراك بقى دالة على السيرفر بترجّع خطأ واضح.
         لو الدالة لسه ما اتنشرتش (404/PGRST202) بنرجع للطريقة القديمة مؤقتًا
         عشان الزرار ما يبقاش ميت في الفترة بين الرفع والنشر. */
      return rest('rpc/bm_enroll', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ p_course: dbCourse(course) })
      }).then(function (d) {
        if (d && d.ok) return { ok: true, already: !!d.already };
        var err = (d && d.error) || 'server_error';
        console.error('[bm] bm_enroll فشل:', err, d);
        return { ok: false, error: err };
      }, function (e) {
        var msg = String((e && e.message) || e);
        var missing = /PGRST202|404|not find the function|does not exist/i.test(msg);
        console.warn('[bm] bm_enroll مش متاح (' + msg + ') — بنجرّب الطريقة القديمة');
        if (!missing) return { ok: false, error: msg };
        return rest('bm_enrollments?on_conflict=user_id,course', {
          method: 'POST',
          headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
          body: JSON.stringify([{ user_id: u.id, course: dbCourse(course) }])
        }).then(function () { return { ok: true, legacy: true }; }, function (e2) {
          var m2 = String((e2 && e2.message) || e2);
          console.error('[bm] الاشتراك فشل (الطريقة القديمة كمان):', m2);
          return { ok: false, error: m2 };
        });
      });
    });
  }
  function doneIn(rows, course) {
    var r = COURSE_RANGES[course] || COURSE_RANGES.python;
    return (rows || []).filter(function (x) {
      var n = parseInt(x.lesson, 10) || 0; return n >= r[0] && n <= r[1];
    }).length;
  }
  /* ---------- مفاتيح بوابة الاشتراك: مكان واحد بس ----------
     BM_SUB_GATE   = true  → البوابة شغالة زي دلوقتي. false → مفيش بوابة خالص.
     BM_FREE_LEVELS = 0    → أول N مستوى مفتوح للكل من غير اشتراك (0 = مفيش).
     السلوك الحالي = gate شغالة و free = 0، يعني مفيش أي تغيير ظاهر. */
  if (typeof window.BM_SUB_GATE === 'undefined') window.BM_SUB_GATE = true;
  if (typeof window.BM_FREE_LEVELS === 'undefined') window.BM_FREE_LEVELS = 0;

  /** هل المستوى الحالي مفتوح للكل من غير اشتراك؟ */
  function subOpen() {
    if (window.BM_SUB_GATE === false) return true;
    var n = parseInt((document.body && document.body.getAttribute('data-lesson')) || '0', 10);
    return n > 0 && n <= (+window.BM_FREE_LEVELS || 0);
  }
  window.BM_subOpen = subOpen;

  function subscribePanel(course, signedIn) {
    var host = document.getElementById('lesson-body') || document.querySelector('.wrap') || document.body;
    var box = document.getElementById('mkSub');
    if (!box) {
      box = document.createElement('section');
      box.id = 'mkSub';
      box.className = 'mk-sub';
      if (host.parentNode) host.parentNode.insertBefore(box, host); else document.body.appendChild(box);
    }
    box.hidden = false;
    box.innerHTML = '<span class="mk-sub-k">كورس للمشتركين</span>'
      + '<h2>اشترك عشان تكمّل «' + esc(COURSE_NAMES[course] || 'الكورس') + '»</h2>'
      + '<p>كل دروس الكورس بتتفتح بعد الاشتراك. الاشتراك مجاني وبضغطة واحدة.</p>'
      + '<button type="button" class="mk-btn mk-sub-btn" id="mkSubBtn">'
      + (signedIn ? 'اشترك في الكورس' : 'سجّل دخولك واشترك') + '</button>'
      + '<small>مجاني تمامًا، مفيش أي دفع.</small>';
    var btn = document.getElementById('mkSubBtn');
    btn.addEventListener('click', function () {
      if (!signedIn) { var a = document.getElementById('authBtn'); if (a) a.click(); return; }
      btn.disabled = true;
      enrollIn(course).then(function (r) {
        if (r && r.ok) { location.reload(); return; }
        btn.disabled = false;
        toast('مش قادرين نسجّل الاشتراك دلوقتي، جرّب تاني.');
      });
    });
  }
  function paintEnrollCards() {
    var cards = document.querySelectorAll('.mk-c[data-course]');
    var hasCards = cards.length > 0;
    authUser().then(function (u) {
      var jobs = [u ? loadEnrollments() : null, u ? loadProgress() : null];
      Promise.all(jobs).then(function (res) {
        var list = res[0] || [];
        var rows = res[1] || [];
        var admin = !!u && (u.email || '').toLowerCase() === ADMIN_EMAIL;
        /* كل الكورسات، مش السبعة القديمة بس: الكورسات الجديدة كانت بتظهر
           «اشترك في الكورس» لصاحبها حتى وهو مشترك، ومكانتش بتظهر في «دروسي». */
        var EN = {};
        Object.keys(COURSE_RANGES).forEach(function (c) {
          EN[c] = admin || (!!u && (list.indexOf(c) !== -1 || doneIn(rows, c) > 0));
        });
        EN.htmlcss = EN.html; /* كارت HTML في الصفحات اسمه htmlcss */
        window.BM_ENROLLED = EN;
        try { document.dispatchEvent(new CustomEvent('bm:enroll', { detail: window.BM_ENROLLED })); } catch (e) {}
        if (hasCards) Array.prototype.forEach.call(cards, function (card) {
          var c = card.getAttribute('data-course');
          if (card.classList.contains('soon') || !COURSE_RANGES[c]) return;
          var done = doneIn(rows, c);
          var enrolled = admin || (!!u && (list.indexOf(c) !== -1 || done > 0));
          var label = card.querySelector('.mk-cta-row .mk-btn b');
          if (label) label.textContent = (!u || !enrolled) ? 'اشترك في الكورس' : (done > 0 ? 'كمّل' : 'ابدأ الكورس');
        });
        if (!u) return;
        document.addEventListener('click', function (ev) {
          var a = ev.target && ev.target.closest ? ev.target.closest('a[data-lesson]') : null;
          if (!a) return;
          var n = parseInt(a.getAttribute('data-lesson'), 10) || 0;
          var c = null;
          Object.keys(COURSE_RANGES).forEach(function (k) {
            var rr = COURSE_RANGES[k];
            if (n >= rr[0] && n <= rr[1]) c = k;
          });
          if (!c || n !== courseStart(c)) return;
          if (admin || list.indexOf(c) !== -1 || doneIn(rows, c) > 0) return;
          ev.preventDefault();
          enrollIn(c).then(function (r) { if (r && r.ok) location.href = a.getAttribute('href'); });
        }, true);
      });
    });
  }

  var repaintProgress = null;
  function initAuthInner() {
    parseHash();
    authUser().then(function (u) {
      paintHeader(u);
      if (!u && getSession()) toast('\u0627\u0644\u062c\u0644\u0633\u0629 \u062e\u0644\u0635\u062a. \u0627\u0636\u063a\u0637 \u00ab\u062f\u062e\u0648\u0644 \u0628\u062c\u0648\u062c\u0644\u00bb \u062a\u0627\u0646\u064a.');
      try {
        if (u && sessionStorage.getItem('bm_just_signed_in') === '1') {
          sessionStorage.removeItem('bm_just_signed_in');
          toast('تم تسجيل الدخول ✓ أهلاً ' + displayName(u));
        }
      } catch (e) {}
      if (u) {
        var mn = metaName(u);
        if (!cachedName() && mn) setCachedName(mn);
        loadProfile().then(function (p) {
          paintGreet(p, u);
          if (!p || !p.first_name) maybeProfileModal(u, p);
        });
      }
      var lesson = parseInt(document.body.getAttribute('data-lesson') || '0', 10);
      var course = document.body.getAttribute('data-course') || 'python';
      var range = courseRange(course);
      var firstOfCourse = courseStart(course);
      var repaint = function () {
        return loadProgress().then(function (rows) { markProgress(mine(rows), lesson); });
      };
      repaintProgress = repaint;
      var mine = function (rows) {
        return (rows || []).filter(function (r) {
          var n = parseInt(r.lesson, 10) || 0;
          return n >= range[0] && n <= range[1];
        });
      };
      paintEnrollCards();
      /* كل الدروس محتاجة اشتراك في الكورس: دخول + صف في bm_enrollments. صفحات الكورس نفسها مفتوحة. */
      if (!lesson) {
        unlock();
        if (u) loadProgress().then(function (rows) { markProgress(mine(rows), lesson); });
        return;
      }
      if (!u) {
        if (subOpen()) {
          unlock();
          return;
        }
        stripLocked();
        subscribePanel(course, false);
        paintProgressState(lesson - firstOfCourse + 1, parseInt(document.body.getAttribute('data-total') || '0', 10) || 30, 'guest');
        return;
      }
      if ((u.email || '').toLowerCase() === ADMIN_EMAIL) {
        unlock();
        loadProgress().then(function (rows) { markProgress(mine(rows), lesson); });
        return;
      }
      Promise.all([loadEnrollments(), loadProgress(), loadMarks()]).then(function (res) {
        var list = res[0] || [];
        var own = mine(res[1] || []);
        var enrolled = list.indexOf(course) !== -1 || own.length > 0;
        if (!enrolled && !subOpen()) { stripLocked(); subscribePanel(course, true); return; }
        /* بوابة بناء الخبرات: دروس الكورسات كلها + امتحاناتها. مفيش شارات ولا انتظار أيام في الشرط */
        if (course === 'exp') {
          rest('rpc/bm_exp_state', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
            .then(function (s) {
              if (s && s.unlocked) { unlock(); loadProgress().then(function (rows) { markProgress(mine(rows), lesson); }); return; }
              stripLocked();
              var g = document.getElementById('gate');
              if (g) {
                g.innerHTML = '<b>بناء الخبرات بيفتح لما تخلص دروس الكورسات كلها وتعدّي امتحاناتها.</b><br>' +
                  'باقي عليك ' + arNum((s && s.lessons_left) || 0) + ' درس و' +
                  arNum((s && s.exams_left) || 0) + ' امتحان. خلّص الدروس والامتحانات، ' +
                  'وساعتها المسار ده يفتح لوحده. ' +
                  '<a href="courses.html">روح للكورسات</a>';
                g.hidden = false;
              }
            }).catch(function () { unlock(); });
          return;
        }
        var done = own.map(function (r) { return r.lesson; });
        if (lesson > firstOfCourse) {
          var prev = lesson - 1;
          var mk = marksOf(prev);
          var noRow = done.indexOf(prev) === -1;
          var noVid = hasVideo(prev) && !mk.video;
          var noHw = hasHw(course) && !mk.hw;
          var noRead = !mk.read;
          if (noRow || noVid || noHw || noRead) {
            lockForOrder(prev, { row: noRow, vid: noVid, hw: noHw, read: noRead });
            return;
          }
        }
        unlock();
        markProgress(own, lesson);
        if (!own.length) paintProgressState(lesson - firstOfCourse + 1, parseInt(document.body.getAttribute('data-total') || '0', 10) || 30, 'zero');
      }, function () { unlock(); });
    }, function (err) {
      console.error('[bm] session check failed', err);
      paintHeader(null);
    });
  }
  /* الأزرار الأول، وأي خطأ هنا بيبان في الكونسول بدل ما يعدي في صمت */
  window.BM_initAuth = function () {
    wireSignIn();
    try { initAuthInner(); } catch (e) { console.error('[bm] BM_initAuth failed', e); wireSignIn(); }
  };
  wireSignIn();
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', wireSignIn);
  window.BM_onSolved = function (lesson) {
    authUser().then(function (u) {
      if (!u) { toast('صح! سجّل دخولك بجوجل عشان النقاط تتحفظ.'); return; }
      saveProgress(lesson).then(function (r) {
        if (r && r.saved && !r.duplicate) toast('+ ' + r.points + ' نقطة، اتسجلت في حسابك.');
        else if (r && r.duplicate) toast('الدرس ده متسجل عندك قبل كده.');
        if (repaintProgress) repaintProgress();
      });
    });
  };
  window.BM_onQuizPassed = function (lesson) {
    authUser().then(function (u) {
      if (!u) { toast('\u062a\u0645\u0627\u0645! \u0633\u062c\u0651\u0644 \u062f\u062e\u0648\u0644\u0643 \u0639\u0634\u0627\u0646 \u0627\u0644\u062f\u0631\u0633 \u064a\u062a\u0633\u062c\u0644 \u0648\u0627\u0644\u0644\u064a \u0628\u0639\u062f\u0647 \u064a\u0641\u062a\u062d.'); return; }
      saveProgress(lesson).then(function (r) {
        if (r && r.saved && !r.duplicate) toast('+ ' + r.points + ' \u0646\u0642\u0637\u0629\u060c \u0648\u0627\u0644\u062f\u0631\u0633 \u0627\u0644\u0644\u064a \u0628\u0639\u062f\u0647 \u0627\u062a\u0641\u062a\u062d.');
        else if (r && r.duplicate) toast('\u0627\u0644\u062f\u0631\u0633 \u062f\u0647 \u0645\u062a\u0633\u062c\u0644 \u0639\u0646\u062f\u0643 \u0642\u0628\u0644 \u0643\u062f\u0647\u060c \u0648\u0627\u0644\u0644\u064a \u0628\u0639\u062f\u0647 \u0645\u0641\u062a\u0648\u062d.');
        if (repaintProgress) repaintProgress();
      });
    });
  };
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  var profilePromise = null;
  function loadProfile() {
    if (profilePromise) return profilePromise;
    profilePromise = rest('bm_profiles?select=id,display_name,first_name,last_name,phone,role,award_sealed&limit=1').then(function (rows) {
      var p = (rows && rows[0]) || null;
      if (p) {
        var nm = ((p.first_name || '') + ' ' + (p.last_name || '')).trim() || p.display_name || '';
        if (nm) { setCachedName(nm); if (window.BM_splashTry) window.BM_splashTry(nm); }
      }
      return p;
    }).catch(function () { profilePromise = null; return null; });
    return profilePromise;
  }
  function firstNameOf(p, u) {
    if (p && p.first_name) return String(p.first_name).slice(0, 30);
    var m = (u && u.user_metadata) || {};
    if (m.given_name) return String(m.given_name).slice(0, 30);
    var dn = displayName(u);
    return dn ? dn.split(' ')[0] : '';
  }
  function paintGreet(p, u) {
    var nm = firstNameOf(p, u);
    if (!nm) return;
    var g = document.getElementById('greet');
    if (g) { g.hidden = false; g.textContent = '\u0623\u0647\u0644\u0627\u064b \u064a\u0627 ' + nm + ' \ud83d\udc4b'; }
    var b = document.getElementById('authBtn');
    if (b && b.classList.contains('me')) b.textContent = nm;
  }
  var PROFILE_LATER = 'bm_prof_later';
  function closeProfile() {
    var o = document.getElementById('bmProfileModal');
    if (o && o.parentNode) o.parentNode.removeChild(o);
  }
  function maybeProfileModal(u, p) {
    var later = 0;
    try { later = parseInt(localStorage.getItem(PROFILE_LATER) || '0', 10) || 0; } catch (e) {}
    if (later && Date.now() - later < 3 * 24 * 3600 * 1000) return;
    if (document.getElementById('bmProfileModal')) return;
    var m = (u && u.user_metadata) || {};
    var o = document.createElement('div');
    o.id = 'bmProfileModal';
    o.className = 'bm-pm';
    o.innerHTML = '<div class="bm-pm-card">' +
      '<p class="bm-pm-t">\u0623\u0648\u0644 \u062d\u0627\u062c\u0629: \u0627\u0633\u0645\u0643</p>' +
      '<p class="bm-pm-s">\u0627\u0643\u062a\u0628 \u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0631\u0628\u0627\u0639\u064a \u0632\u064a \u0645\u0627 \u0647\u0648 \u0641\u064a \u0627\u0644\u0628\u0637\u0627\u0642\u0629. \u0627\u0644\u0627\u0633\u0645 \u0628\u064a\u0638\u0647\u0631 \u0641\u064a \u0635\u0641\u062d\u0629 \u0627\u0644\u0623\u0648\u0627\u0626\u0644\u060c \u0648\u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644 \u0628\u0646\u0633\u062a\u062e\u062f\u0645\u0647 \u0639\u0634\u0627\u0646 \u0646\u062a\u0623\u0643\u062f \u0645\u0646 \u0627\u0644\u062d\u0633\u0627\u0628\u060c \u0648\u0645\u0634 \u0628\u0646\u0634\u0631\u0647.</p>' +
      '<label class="bm-pm-l">\u0627\u0644\u0627\u0633\u0645 \u0627\u0644\u0623\u0648\u0644<input id="bmN1" type="text" autocomplete="given-name" maxlength="40" value="' + esc(m.given_name || '') + '"></label>' +
      '<label class="bm-pm-l">\u0627\u0633\u0645 \u0627\u0644\u0623\u0628<input id="bmN2" type="text" maxlength="40" value=""></label>' +
      '<label class="bm-pm-l">\u0627\u0633\u0645 \u0627\u0644\u062c\u062f<input id="bmN3" type="text" maxlength="40" value=""></label>' +
      '<label class="bm-pm-l">\u0627\u0644\u0644\u0642\u0628 \u0028\u0627\u0644\u0639\u0627\u0626\u0644\u0629\u0029<input id="bmN4" type="text" autocomplete="family-name" maxlength="40" value="' + esc(m.family_name || '') + '"></label>' +
      '<label class="bm-pm-l">\u0631\u0642\u0645 \u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644<input id="bmPh" type="tel" inputmode="tel" autocomplete="tel" placeholder="01xxxxxxxxx" value="' + esc((p && p.phone) || '') + '"></label>' +
      '<p class="bm-pm-mail">\u0627\u0644\u0625\u064a\u0645\u064a\u0644: ' + esc((u && u.email) || '') + ' <b>\u0645\u062a\u0623\u0643\u062f \u2713</b></p>' +
      '<div class="bm-pm-err" id="bmPmErr"></div>' +
      '<p class="bm-pm-note">\u0631\u0642\u0645 \u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644 \u0645\u0634 \u0645\u062a\u0623\u0643\u062f \u062f\u0644\u0648\u0642\u062a\u064a\u060c \u0648\u0647\u0646\u0623\u0643\u062f\u0647 \u0628\u0639\u062f\u064a\u0646.</p>' +
      '<div class="bm-pm-row"><button class="btn primary" type="button" id="bmPmSave">\u062d\u0641\u0638</button><button class="btn" type="button" id="bmPmSkip">\u0628\u0639\u062f\u064a\u0646</button></div>' +
      '</div>';
    document.body.appendChild(o);
    o.querySelector('#bmPmSkip').onclick = function () {
      try { localStorage.setItem(PROFILE_LATER, String(Date.now())); } catch (e) {}
      closeProfile();
    };
    o.querySelector('#bmPmSave').onclick = function () {
      var btn = o.querySelector('#bmPmSave');
      var err = o.querySelector('#bmPmErr');
      var p1 = o.querySelector('#bmN1').value.trim();
      var p2 = o.querySelector('#bmN2').value.trim();
      var p3 = o.querySelector('#bmN3').value.trim();
      var p4 = o.querySelector('#bmN4').value.trim();
      var fn = p1;
      var ln = [p2, p3, p4].filter(Boolean).join(' ');
      var ph = o.querySelector('#bmPh').value.trim();
      var digits = ph.replace(/[^0-9]/g, '');
      err.textContent = '';
      var nmErr = checkName((fn + ' ' + ln).trim());
      var parts4 = [p1, p2, p3, p4];
      for (var pi = 0; pi < 4; pi++) {
        if (!nmErr && parts4[pi].length < 2) nmErr = 'اكتب الاسم الرباعي كامل: الاسم الأول واسم الأب واسم الجد واللقب.';
      }
      if (nmErr) { err.textContent = nmErr; return; }
      if (ph && digits.length < 8) { err.textContent = '\u0631\u0642\u0645 \u0627\u0644\u0645\u0648\u0628\u0627\u064a\u0644 \u0645\u0634 \u0645\u0638\u0628\u0648\u0637\u060c \u0627\u0643\u062a\u0628\u0647 \u0628\u0627\u0644\u0623\u0631\u0642\u0627\u0645.'; return; }
      btn.disabled = true;
      btn.textContent = '\u0628\u0646\u062d\u0641\u0638...';
      rest('bm_profiles?on_conflict=id', {
        method: 'POST',
        headers: { 'Prefer': 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify([{ id: u.id, display_name: (fn + ' ' + ln).trim().slice(0, 100), first_name: fn.slice(0, 40), last_name: ln.slice(0, 60) || null, phone: digits || null }])
      }).then(function () {
        try { localStorage.removeItem(PROFILE_LATER); } catch (e) {}
        closeProfile();
        setCachedName((fn + ' ' + ln).trim());
        paintGreet({ first_name: fn }, u);
        toast('\u062a\u0645\u0627\u0645 \u064a\u0627 ' + fn + '\u060c \u0627\u062a\u0633\u062c\u0644\u062a.');
      }).catch(function () {
        btn.disabled = false;
        btn.textContent = '\u062d\u0641\u0638';
        err.textContent = '\u0645\u0634 \u0639\u0627\u0631\u0641\u064a\u0646 \u0646\u062d\u0641\u0638 \u062f\u0644\u0648\u0642\u062a\u064a\u060c \u062c\u0631\u0651\u0628 \u062a\u0627\u0646\u064a.';
      });
    };
  }
  /* تحقق الاسم: مش فاضي، مش إيميل، مش يوزرنيم */
  function checkName(v) {
    var t = String(v || '').replace(/\s+/g, ' ').trim();
    if (t.length < 2) return 'اكتب الاسم.';
    if (t.indexOf('@') !== -1) return 'الاسم مش إيميل.';
    if (!/[\u0600-\u06FFA-Za-z]/.test(t)) return 'اكتب الاسم بحروف.';
    if (/^[A-Za-z0-9._-]+$/.test(t) && /[0-9._-]/.test(t)) return 'الاسم مش يوزرنيم.';
    return '';
  }
  /* اسم صاحب الشهادة المسجّل وقت الإصدار (لو الشهادة اتصدرت قبل كده) */
  function certHolder(course) {
    return rest('rpc/bm_cert_holder', { method: 'POST', body: JSON.stringify({ p_course: course }) })
      .then(function (h) { return (typeof h === 'string' && h) || ''; })
      .catch(function () { return ''; });
  }
  window.BM_auth = { leaderboard: leaderboard, awards: awards, getSession: getSession, signIn: signIn, signOut: signOut, authUser: authUser, loadProgress: loadProgress, profile: loadProfile, save: saveProgress, toast: toast, rpc: rest, displayName: displayName, setCachedName: setCachedName, cachedName: cachedName, checkName: checkName, certHolder: certHolder };
})();
