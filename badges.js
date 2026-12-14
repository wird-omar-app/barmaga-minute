/* =====================================================================
 badges.js — شبكة الشارات: ٥٧ شارة من الداتابيز، والأول اللي ياخدها بياخد نقط أكتر.
 التعريف في bm_badges، والاستلام عن طريق bm_badge_claim_all على السيرفر.
 الملف ده بيقرأ ويكتب بالدوال بس، ومفيش كتابة مباشرة على الجداول.
 ===================================================================== */
(function () {
  'use strict';
  var A = window.BM_auth, C = window.BM_CONFIG || {};
  if (!A || !A.rpc) return;
  if (window.BM_badges_ready) return;
  window.BM_badges_ready = 1;

  var AR = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  function css() {
    if (document.getElementById('bmBadgeCss')) return;
    var st = document.createElement('style');
    st.id = 'bmBadgeCss';
    st.textContent =
      '.bm-badges{margin:18px 0 8px}' +
      '.bm-badges h3{margin:0 0 4px;font-size:1rem}' +
      '.bm-badges p.bm-bd-sub{margin:0 0 12px;font-size:.8rem;opacity:.7}' +
      '.bm-bd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:8px}' +
      '.bm-bd{position:relative;border:1px solid rgba(255,255,255,.12);border-radius:12px;padding:10px 6px;text-align:center;background:rgba(255,255,255,.03)}' +
      '.bm-bd.off{opacity:.38}' +
      '.bm-bd.on{border-color:#2fd18b}' +
      '.bm-bd .g{display:block;font-size:1.3rem;line-height:1.2}' +
      '.bm-bd .n{display:block;font-size:.72rem;margin-top:4px;line-height:1.35}' +
      '.bm-bd .r{position:absolute;top:4px;left:6px;font-size:.6rem;opacity:.75}';
    document.head.appendChild(st);
  }

  function host() {
    var h = document.getElementById('bmBadges');
    if (h) return h;
    var anchor = document.querySelector('.pf-achs') || document.querySelector('.hh-stats') || document.querySelector('main');
    if (!anchor) return null;
    h = document.createElement('section');
    h.id = 'bmBadges';
    h.className = 'bm-badges';
    if (anchor.parentNode) anchor.parentNode.insertBefore(h, anchor.nextSibling);
    else document.body.appendChild(h);
    return h;
  }

  function paint(badges, awards) {
    var box = host();
    if (!box) return;
    css();
    var got = {};
    (awards || []).forEach(function (a) { got[a.code] = a; });
    var n = 0;
    (badges || []).forEach(function (b) { if (got[b.code]) n++; });
    box.innerHTML =
      '<h3>الشارات</h3>' +
      '<p class="bm-bd-sub">' + ar(n) + ' من ' + ar((badges || []).length) + ' شارة. اللي يجمعها الأول بياخد نقط أكتر: الأول ٥٠، والتاني ٣٠، والتالت ٢٠، وبعد كده ١٠.</p>' +
      '<div class="bm-bd-grid">' + (badges || []).map(function (b) {
        var a = got[b.code];
        return '<div class="bm-bd ' + (a ? 'on' : 'off') + '" title="' + esc(b.hint) + '">' +
          (a ? '<span class="r">#' + ar(a.rank) + '</span>' : '') +
          '<span class="g">' + esc(b.glyph) + '</span>' +
          '<span class="n">' + esc(b.name) + '</span></div>';
      }).join('') + '</div>';
  }

  function load() {
    var signed = false;
    try { signed = !!A.getSession(); } catch (e) {}
    if (!signed) return;
    var claimed = false;
    try { claimed = sessionStorage.getItem('bm_badge_claim') === '1'; } catch (e) {}
    var step = claimed ? Promise.resolve(null) : A.rpc('rpc/bm_badge_claim_all', {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}'
    }).catch(function () { return null; });
    step.then(function (res) {
      try { sessionStorage.setItem('bm_badge_claim', '1'); } catch (e) {}
      if (res && res.claimed > 0) {
        try { A.toast('+' + res.points + ' نقطة — ' + res.claimed + ' شارة جديدة'); } catch (e) {}
      }
      return Promise.all([
        A.rpc('bm_badges?select=code,name,hint,glyph,kind,course,threshold&order=ord'),
        A.rpc('bm_badge_awards?select=code,rank,points')
      ]);
    }).then(function (r) {
      if (!r) return;
      paint(r[0] || [], r[1] || []);
    }).catch(function () {});
  }

  function boot() {
    var signed = false;
    try { signed = !!A.getSession(); } catch (e) {}
    /* الزائر مش بنجيبله حاجة: الشارات بتظهر لصاحب الحساب بس */
    if (!signed) return;
    if (window.BM_progress && window.BM_progress.refresh) {
      window.BM_progress.refresh(true).then(load, load);
    } else load();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
  window.BM_badges = { reload: load };
})();
