window.BM_VIDEO_LEVELS = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 101, 102, 103, 104, 105, 106, 107, 108, 109, 110, 111, 112, 113, 114, 115, 116, 117, 118, 119, 120, 121, 122, 123, 124, 125, 126, 127, 128, 129, 130, 201, 202, 203, 204, 205, 206, 207, 208, 209, 210, 211, 212, 213, 214, 215, 216, 301, 302, 303, 304, 305, 306, 307, 308, 309, 310, 311, 312, 313, 314, 315, 316, 317, 318, 319, 320, 321, 322, 323, 324, 325, 326, 327, 328, 329, 330, 401, 402, 403, 404, 405, 406, 407, 408, 409, 410, 411, 412, 413, 414, 415, 416, 417, 418, 419, 420, 421, 422, 423, 424, 425, 426, 427, 428, 429, 430, 501, 502, 503, 504, 505, 506, 507, 508, 509, 510, 511, 512, 513, 514, 515, 516, 517, 518, 519, 520, 521, 522, 523, 524, 525, 526, 527, 528, 529, 530, 601, 602, 603, 604, 605, 606, 607, 608, 609, 610, 611, 612, 613, 614, 615, 616, 617, 618, 619, 620, 621, 622, 623, 624, 625, 626, 627, 628, 629, 630, 701, 702, 703, 704, 705, 706, 707, 708, 709, 710, 711, 712, 713, 714, 715, 716, 717, 718, 719, 720, 721, 722, 723, 724, 725, 726, 727, 728, 729, 730, 801, 802, 803, 804, 805, 806, 807, 808, 809, 810, 811, 812, 813, 814, 815, 816, 817, 818, 819, 820, 821, 822, 823, 824, 825, 826, 827, 828, 829, 830, 901, 902, 903, 904, 905, 906, 907, 908, 909, 910, 911, 912, 913, 914, 915, 916, 917, 918, 919, 920, 921, 922, 923, 924, 925, 926, 927, 928, 929, 930, 1001, 1002, 1003, 1004, 1005, 1006, 1007, 1008, 1009, 1010, 1011, 1012, 1013, 1014, 1015, 1016, 1017, 1018, 1019, 1020, 1021, 1022, 1023, 1024, 1025, 1026, 1027, 1028, 1029, 1030, 1101, 1102, 1103, 1104, 1105, 1106, 1107, 1108, 1109, 1110, 1111, 1112, 1113, 1114, 1115, 1116, 1117, 1118, 1119, 1120, 1121, 1122, 1123, 1124, 1125, 1126, 1127, 1128, 1129, 1130, 1201, 1202, 1203, 1204, 1205, 1206, 1207, 1208, 1209, 1210, 1211, 1212, 1213, 1214, 1215, 1216, 1217, 1218, 1219, 1220, 1221, 1222, 1223, 1224, 1225, 1226, 1227, 1228, 1229, 1230];
/* فيديو المستوى: لازم يتفرج عليه لآخره — والتقدم محفوظ في المتصفح */
(function () {
  'use strict';
  var POS = 'bm_vid_';
  function get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function set(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function read(n) { try { return JSON.parse(get(POS + n) || '{}') || {}; } catch (e) { return {}; } }
  function arNum(n) { return String(n).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
  /* «اتفرجت لآخره» بقى على السيرفر، والمتصفح مش مصدر الحقيقة */
  function serverDone(n) { return !!(window.BM_marks && window.BM_marks.get(n).video); }
  window.BM_videoDone = serverDone;
  var LEVELS = window.BM_VIDEO_LEVELS || [];
  function hasVideo(n) { for (var i = 0; i < LEVELS.length; i++) if (+LEVELS[i] === n) return true; return false; }
  window.BM_hasVideo = hasVideo;

  function boot() {
    var n = parseInt(document.body.getAttribute('data-lesson') || '0', 10);
    if (!n) return;
    var v = document.querySelector('.video video');
    if (!v) {
      if (!hasVideo(n)) {
        var box0 = document.querySelector('.video-note, .m-note');
        if (box0 && box0.parentNode) {
          var p0 = document.createElement('p');
          p0.className = 'dl-note vid-note';
          var dc = document.body.getAttribute('data-course') || '';
          var noHw = !!document.querySelector('.ht-editor') ||
                     dc === 'security' || dc === 'art' || dc === 'video';
          p0.textContent = noHw
            ? 'المستوى ده من غير فيديو، والكويز هو اللي بيفتح المستوى اللي بعده.'
            : 'المستوى ده من غير فيديو، فحلّ الواجب هو اللي بيفتح المستوى اللي بعده.';
          box0.parentNode.insertBefore(p0, box0.nextSibling);
        }
      }
      return;
    }
    var note = document.createElement('p');
    note.className = 'dl-note vid-note';
    note.setAttribute('aria-live', 'polite');
    v.parentNode.insertBefore(note, v.nextSibling);

    var st = read(n);
    if (typeof st.w !== 'number') st.w = 0;
    if (typeof st.m !== 'number') st.m = 0;
    var last = null, lastSave = 0, done = window.BM_videoDone(n), marking = false;

    function pct() {
      var d = v.duration || 0;
      if (!d) return 0;
      return Math.min(100, Math.round((st.w / d) * 100));
    }
    function paint() {
      if (done) {
        note.textContent = '✓ خلصت الفيديو. لو حليت الواجب كمان، المستوى اللي بعده بيفتح.';
        return;
      }
      var d = v.duration || 0;
      if (!d) { note.textContent = 'لازم تتفرج على الفيديو لآخره + تحل الواجب عشان المستوى اللي بعده يفتح.'; return; }
      note.textContent = 'اتفرجت ' + arNum(pct()) + '٪ من الفيديو. المستوى اللي بعده بيفتح لما تخلصه لآخره وتحل الواجب.';
    }
    function save(force) {
      var now = Date.now();
      if (!force && now - lastSave < 2000) return;
      lastSave = now;
      set(POS + n, JSON.stringify({ w: Math.round(st.w * 10) / 10, m: Math.round(st.m * 10) / 10 }));
    }
    function markDone() {
      if (done || marking) return;
      marking = true;
      var send = window.BM_marks ? window.BM_marks.markVideo(n) : Promise.resolve({ ok: false });
      send.then(function (r) {
        marking = false;
        if (!r || !r.ok) {
          note.textContent = 'خلصت الفيديو، بس مش قادرين نسجّله على حسابك دلوقتي. اتأكد إنك مسجل دخول ومن النت، واضغط تحديث للصفحة.';
          return;
        }
        done = true;
        save(true);
        paint();
        try { window.dispatchEvent(new CustomEvent('bm-video-done', { detail: { lesson: n } })); } catch (e) {}
      });
    }
    function tick() {
      var t = v.currentTime || 0, d = v.duration || 0;
      if (t > st.m) st.m = t;
      if (last !== null && !v.paused && !v.seeking) {
        var delta = t - last;
        if (delta > 0 && delta < 2.5) st.w = st.w + delta;
      }
      last = t;
      if (!done && d && st.m >= d - 1.5 && st.w >= d * 0.85) markDone();
      paint();
      save(false);
    }
    v.addEventListener('loadedmetadata', paint);
    v.addEventListener('playing', function () { last = v.currentTime || 0; paint(); });
    v.addEventListener('pause', function () { save(true); });
    v.addEventListener('seeking', function () { last = v.currentTime || 0; });
    v.addEventListener('timeupdate', tick);
    v.addEventListener('ended', function () { last = null; tick(); save(true); if (!done) paint(); });
    window.addEventListener('pagehide', function () { save(true); });
    document.addEventListener('bm-marks-loaded', function () {
      var s1 = serverDone(n);
      if (s1 !== done) { done = s1; paint(); }
    });
    paint();
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') setTimeout(boot, 0);
  else document.addEventListener('DOMContentLoaded', boot);
})();

/* ---------- «فهمت» في آخر تبويب الشرح ----------
   بيتسجل على السيرفر بـbm_mark_read، وبيقى شرط فتح المستوى اللي بعده.
   BM_READ_GATE = true يتفعّل لما عمود read_done يبقى موجود في الداتابيز. */
(function () {
  'use strict';
  function boot() {
    var n = parseInt((document.body && document.body.getAttribute('data-lesson')) || '0', 10);
    var panel = document.querySelector('.tabpanel[data-tab="sharh"]');
    if (!n || !panel || panel.querySelector('.read-done-btn')) return;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn primary read-done-btn';
    btn.style.cssText = 'margin:20px auto 6px;display:block;min-width:200px';
    function done() { return !!(window.BM_marks && window.BM_marks.get(n).read); }
    function paint() {
      var d = done();
      btn.textContent = d ? 'فهمت \u2705' : 'فهمت';
      btn.disabled = d;
      btn.setAttribute('aria-pressed', d ? 'true' : 'false');
    }
    btn.addEventListener('click', function () {
      btn.disabled = true;
      btn.textContent = '...';
      var p = window.BM_marks ? window.BM_marks.markRead(n) : Promise.resolve({ ok: false });
      p.then(function (r) {
        if (r && r.ok) { paint(); return; }
        btn.disabled = false;
        btn.textContent = 'فهمت';
        if (window.BM_auth && window.BM_auth.toast) {
          window.BM_auth.toast('مش قادرين نسجّل إنك قريت الشرح دلوقتي. جرّب تاني.');
        }
      });
    });
    panel.appendChild(btn);
    paint();
    document.addEventListener('bm-marks-loaded', paint);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
