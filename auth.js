(function () {
  'use strict';
  var C = window.BM_CONFIG || {};
  var KEY = 'bm_session';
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
  function rest(path, opts) {
    var o = opts || {};
    o.headers = Object.assign(headers(), o.headers || {});
    return fetch(C.supabaseUrl + '/rest/v1/' + path, o).then(function (r) {
      return r.text().then(function (t) {
        if (!r.ok) throw new Error(t || ('HTTP ' + r.status));
        return t ? JSON.parse(t) : null;
      });
    });
  }
  function authUser() {
    var s = getSession();
    if (!s) return Promise.resolve(null);
    return fetch(C.supabaseUrl + '/auth/v1/user', { headers: headers() })
      .then(function (r) { return r.ok ? r.json() : null; })
      .catch(function () { return null; });
  }
  function displayName(u) {
    var m = (u && u.user_metadata) || {};
    return (m.full_name || m.name || (u && u.email ? u.email.split('@')[0] : '') || 'متعلم').slice(0, 40);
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
          exchangeIdToken(resp.credential).catch(function () { closeOverlay(); toast('مش عارفين ندخلك دلوقتي، جرّب تاني.'); });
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
  function saveProgress(lesson) {
    return authUser().then(function (u) {
      if (!u) return { saved: false };
      return ensureProfile(u).then(function () {
        return rest('bm_progress?select=lesson&lesson=eq.' + lesson).then(function (rows) {
          if (rows && rows.length) return { saved: true, duplicate: true, points: 0 };
          return rest('bm_progress', {
            method: 'POST',
            headers: { 'Prefer': 'return=minimal' },
            body: JSON.stringify([{ user_id: u.id, lesson: lesson, points: C.pointsPerLesson }])
          }).then(function () { return { saved: true, duplicate: false, points: C.pointsPerLesson }; });
        });
      });
    }).catch(function (e) { return { saved: false, error: String((e && e.message) || e) }; });
  }
  function leaderboard() {
    return rest('bm_leaderboard?select=display_name,points,lessons&order=points.desc,display_name.asc&limit=100').catch(function () { return null; });
  }
  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'toast show';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.className = 'toast'; }, 3200);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 3800);
  }
  function paintHeader(u) {
    var b = document.getElementById('authBtn');
    if (!b) return;
    if (u) {
      b.textContent = displayName(u);
      b.classList.add('me');
      b.title = 'خروج';
      b.onclick = signOut;
    } else {
      b.textContent = 'دخول بجوجل';
      b.onclick = signIn;
    }
    var g = document.getElementById('gateSignIn');
    if (g) g.onclick = signIn;
  }
  function unlock() {
    document.documentElement.classList.remove('locked');
    var g = document.getElementById('gate');
    if (g) g.hidden = true;
  }
  window.BM_initAuth = function () {
    parseHash();
    authUser().then(function (u) {
      paintHeader(u);
      var lesson = parseInt(document.body.getAttribute('data-lesson') || '0', 10);
      if (lesson >= (C.gateFromLesson || 99) && !u) {
        document.documentElement.classList.add('locked');
        Array.prototype.forEach.call(document.querySelectorAll('.video video'), function (v) {
          try { v.pause(); } catch (e) {}
          v.removeAttribute('src');
          v.removeAttribute('poster');
          try { v.load(); } catch (e) {}
        });
        Array.prototype.forEach.call(document.querySelectorAll('.dl a'), function (a) {
          a.removeAttribute('href');
          a.removeAttribute('download');
          a.textContent = 'الفيديو بيتفتح بعد الدخول';
          a.classList.add('off');
        });
        return;
      }
      unlock();
      if (u) {
        loadProgress().then(function (rows) {
          (rows || []).forEach(function (r) {
            var a = document.querySelector('.menu-panel a[data-lesson="' + r.lesson + '"]');
            if (a) a.classList.add('done');
          });
          var rowsD = rows || [];
          var total = document.querySelectorAll('.track li').length || 6;
          function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
          var prog = document.getElementById('trackProg');
          if (prog) {
            prog.hidden = false;
            var pct = Math.round(rowsD.length / total * 100);
            var fill = document.getElementById('progFill'); if (fill) fill.style.width = pct + '%';
            var pt = document.getElementById('progTxt'); if (pt) pt.textContent = ar(rowsD.length) + ' من ' + ar(total) + ' دروس';
            var pp = document.getElementById('progPct'); if (pp) pp.textContent = ar(pct) + '\u066a';
          }
          Array.prototype.forEach.call(document.querySelectorAll('.track a[data-lesson]'), function (a) {
            var L = a.getAttribute('data-lesson');
            var hit = rowsD.some(function (r) { return String(r.lesson) === L; });
            if (hit) { a.classList.add('done'); var go = a.querySelector('.go'); if (go) go.textContent = '\u0631\u0627\u062c\u0639 \u0627\u0644\u062f\u0631\u0633'; }
          });
          var pill = document.getElementById('donePill');
          if (pill && (rows || []).some(function (r) { return r.lesson === lesson; })) {
            pill.textContent = 'خلصته ✓';
            pill.className = 'pill done';
          }
        });
      }
    });
  };
  window.BM_onSolved = function (lesson) {
    authUser().then(function (u) {
      if (!u) { toast('صح! سجّل دخولك بجوجل عشان النقاط تتحفظ.'); return; }
      saveProgress(lesson).then(function (r) {
        if (r && r.saved && !r.duplicate) toast('+ ' + r.points + ' نقطة، اتسجلت في حسابك.');
        else if (r && r.duplicate) toast('الدرس ده متسجل عندك قبل كده.');
      });
    });
  };
  window.BM_auth = { leaderboard: leaderboard, getSession: getSession, signIn: signIn, signOut: signOut, authUser: authUser };
})();
