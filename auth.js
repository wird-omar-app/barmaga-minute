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
  function signIn() {
    if (!C.googleReady) { alert('الدخول بجوجل لسه بيتظبط، جرّب تاني بعد شوية.'); return; }
    var to = location.origin + location.pathname;
    location.href = C.supabaseUrl + '/auth/v1/authorize?provider=google&redirect_to=' + encodeURIComponent(to);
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
        return;
      }
      unlock();
      if (u) {
        loadProgress().then(function (rows) {
          (rows || []).forEach(function (r) {
            var a = document.querySelector('.menu-panel a[data-lesson="' + r.lesson + '"]');
            if (a) a.classList.add('done');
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
