/* =====================================================================
 badges.js — شبكة الشارات: ٦٠ شارة في ١٠ أقسام (b01..b60).
 التعريف في bm_badges، والتقدم من bm_badge_progress، والاستلام على السيرفر
 عن طريق bm_badge_claim_all. الملف ده بيقرأ ويكتب بالدوال بس.
 ===================================================================== */
(function () {
  'use strict';
  var A = window.BM_auth, C = window.BM_CONFIG || {};
  if (!A || !A.rpc) return;
  if (window.BM_badges_ready) return;
  window.BM_badges_ready = 1;

  var AR = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function imgv(u){ return u ? (u + (u.indexOf('?') < 0 ? '?v=2' : '&v=2')) : ''; }
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }

  /* أقسام الشارات: نفس ترتيب ورقته، ٦ في كل قسم */
  var GROUPS = [
    { n: 1,  name: 'البدايات',                 color: '#2C5FA8' },
    { n: 2,  name: 'المهارة',                  color: '#6C4BB6' },
    { n: 3,  name: 'الالتزام',                 color: '#D96C32' },
    { n: 4,  name: 'الامتحانات والمشاهدة',      color: '#2E8B57' },
    { n: 5,  name: 'المسارات',                 color: '#12807A' },
    { n: 6,  name: 'الإبداع والتعاون',          color: '#B6467E' },
    { n: 7,  name: 'الأدوات',                  color: '#4A6FA5' },
    { n: 8,  name: 'التقدم',                   color: '#B8860B' },
    { n: 9,  name: 'المجتمع',                  color: '#B4433F' },
    { n: 10, name: 'القمة',                    color: '#7A4E2D' }
  ];

  function css() {
    if (document.getElementById('bmBadgeCss')) return;
    var st = document.createElement('style');
    st.id = 'bmBadgeCss';
    st.textContent = [
      '.bm-badges{margin:20px 0 10px}',
      '.bm-bd-head{display:flex;align-items:center;justify-content:space-between;gap:12px;margin:0 0 14px;flex-wrap:wrap}',
      '.bm-bd-head h3{margin:0;font-size:1.15rem}',
      '.bm-bd-total{display:flex;align-items:center;gap:10px;font-size:.82rem;opacity:.85}',
      '.bm-bd-bar{width:150px;height:9px;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden}',
      '.bm-bd-bar i{display:block;height:100%;border-radius:99px;background:linear-gradient(90deg,#2fd18b,#7bd6ff)}',
      '.bm-bd-leg{display:grid;grid-template-columns:repeat(2,1fr);gap:6px;margin:0 0 14px}',
      '.bm-bd-leg span{display:flex;align-items:center;gap:7px;font-size:.72rem;font-weight:600;padding:5px 9px;border-radius:9px;border:1.5px solid;background:rgba(0,0,0,.02)}',
      '.bm-bd-leg i{width:12px;height:12px;border-radius:4px;flex:0 0 auto}',
      '.bm-sec{margin:0 0 18px;border-radius:16px;padding:12px 12px 14px;background:rgba(255,255,255,.028);border:1px solid rgba(255,255,255,.07)}',
      '.bm-sec-h{display:flex;align-items:center;gap:8px;margin:0 0 10px;font-size:.92rem;font-weight:700}',
      '.bm-sec-h .dot{width:10px;height:10px;border-radius:99px;display:inline-block}',
      '.bm-sec-h .cnt{margin-inline-start:auto;font-size:.72rem;font-weight:400;opacity:.6}',
      '.bm-sec .bm-bd-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(148px,1fr));gap:10px}',
      '.bm-bd{position:relative;display:flex;flex-direction:column;align-items:center;text-align:center;gap:5px;height:auto;min-height:246px;padding:10px 8px 10px;border-radius:14px;border:1.5px solid rgba(255,255,255,.10);background:rgba(255,255,255,.035);cursor:pointer;overflow:hidden}',
      '.bm-bd:hover{background:rgba(255,255,255,.07)}',
      '.bm-bd img{width:110px;height:110px;object-fit:contain;display:block;margin:0 auto;filter:grayscale(1) opacity(.45)}',
      '.bm-bd.on img{filter:none}',
      '.bm-bd .nm{font-size:.8rem;font-weight:700;line-height:1.25;min-height:2.5em;display:flex;align-items:center;justify-content:center}',
      '.bm-bd .cd{font-size:.66rem;line-height:1.35;opacity:.66;min-height:2.7em;display:flex;align-items:center;justify-content:center}',
      '.bm-bd .pb{width:100%;height:6px;border-radius:99px;background:rgba(255,255,255,.12);overflow:hidden;margin-top:auto}',
      '.bm-bd .pb i{display:block;height:100%;border-radius:99px}',
      '.bm-bd .pv{font-size:.6rem;opacity:.6}',
      '.bm-bd .rk{position:absolute;top:6px;inset-inline-start:8px;font-size:.6rem;opacity:.8;background:rgba(0,0,0,.28);border-radius:99px;padding:1px 7px}',
      '.bm-bd .lock{position:absolute;top:8px;inset-inline-end:8px;font-size:.8rem;opacity:.75}',
      '.bm-bd.soon{opacity:.55;border-style:dashed}',
      '.bm-bd.soon .nm{color:#cfc9c0}',
      '.bm-ov{position:fixed;inset:0;background:rgba(6,10,18,.72);display:flex;align-items:center;justify-content:center;padding:18px;z-index:9999}',
      '.bm-ov-c{max-width:340px;width:100%;background:#141a24;color:#f2efe8;border-radius:18px;padding:18px;border:1.5px solid rgba(255,255,255,.12);text-align:center}',
      '.bm-ov-c img{width:78%;height:auto;max-height:170px;object-fit:contain;margin:2px auto 0;display:block}',
      '.bm-ov-c h4{margin:8px 0 4px;font-size:1.05rem}',
      '.bm-ov-c p{margin:0 0 10px;font-size:.82rem;opacity:.8;line-height:1.6}',
      '.bm-ov-c .big{font-size:.9rem;font-weight:700;margin:10px 0 4px}',
      '.bm-ov-c .pb{height:9px}',
      '.bm-ov-c button{margin-top:14px;border:0;border-radius:12px;padding:9px 18px;font:inherit;font-size:.85rem;background:#2fd18b;color:#06231a;font-weight:700;cursor:pointer}',
      '.bm-ov-c .st{display:inline-block;font-size:.72rem;border-radius:99px;padding:2px 10px;margin-bottom:6px}',
      '.bm-ov-c .st.on{background:#2fd18b;color:#06231a}',
      '.bm-ov-c .st.off{background:rgba(255,255,255,.12);color:#ddd}',
      '@media(max-width:430px){.bm-badges{margin-left:-12px;margin-right:-12px}.bm-badges .bm-sec{padding-left:6px;padding-right:6px}.bm-sec .bm-bd-grid{grid-template-columns:repeat(2,1fr);gap:8px}.bm-bd{padding:10px 6px;min-height:252px}.bm-bd img{width:108px;height:108px}}'
    ].join('');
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

  function rgb(hex, a) {
    var n = parseInt(hex.slice(1), 16);
    return 'rgba(' + ((n >> 16) & 255) + ',' + ((n >> 8) & 255) + ',' + (n & 255) + ',' + a + ')';
  }

  var STATE = { badges: [], got: {}, prog: {}, byCode: {} };

  function card(b) {
    var p = STATE.prog[b.code] || {};
    var a = STATE.got[b.code];
    var col = (GROUPS[b.grp - 1] || GROUPS[0]).color;
    var pct = (p.target > 0) ? Math.min(100, Math.round((p.cur / p.target) * 100)) : 0;
    var pb = '';
    if (!b.soon) {
      pb = '<div class="pb"><i style="width:' + pct + '%;background:' + col + '"></i></div>' +
           '<span class="pv">' + ar(Math.min(p.cur || 0, p.target || 0)) + ' / ' + ar(p.target || 0) + '</span>';
    } else {
      pb = '<div class="pb" style="opacity:.25"></div><span class="pv">قريبًا بإذن الله</span>';
    }
    return '<div class="bm-bd ' + (a ? 'on' : '') + (b.soon ? ' soon' : '') + '" data-code="' + esc(b.code) + '" ' +
      'style="border-color:' + (a ? col : rgb(col, .35)) + '">' +
      (a ? '<span class="rk">#' + ar(a.rank) + '</span>' : '') +
      (b.soon ? '<span class="lock">🔒</span>' : '') +
      '<img src="' + esc(imgv(b.img)) + '" alt="" loading="lazy">' +
      '<span class="nm">' + esc(b.name) + '</span>' +
      '<span class="cd">' + esc(b.hint) + '</span>' + pb + '</div>';
  }

  function paint() {
    var box = host();
    if (!box) return;
    css();
    var meas = STATE.badges.filter(function (b) { return !b.soon; });
    var gotN = meas.filter(function (b) { return STATE.got[b.code]; }).length;
    var pctAll = meas.length ? Math.round(gotN / meas.length * 100) : 0;
    var html = '<div class="bm-bd-head"><h3>الشارات</h3>' +
      '<div class="bm-bd-total"><span>' + ar(gotN) + ' من ' + ar(meas.length) + ' شارة</span>' +
      '<span class="bm-bd-bar"><i style="width:' + pctAll + '%"></i></span>' +
      '<span>' + ar(pctAll) + '٪</span></div></div>' +
      '<div class="bm-bd-leg">' + GROUPS.map(function (g) {
        return '<span style="border-color:' + rgb(g.color, .45) + ';color:' + g.color + '"><i style="background:' + g.color + '"></i>' + esc(g.name) + '</span>';
      }).join('') + '</div>';
    GROUPS.forEach(function (g) {
      var items = STATE.badges.filter(function (b) { return b.grp === g.n; });
      if (!items.length) return;
      var gi = items.filter(function (b) { return STATE.got[b.code]; }).length;
      html += '<section class="bm-sec" style="border-color:' + rgb(g.color, .28) + '">' +
        '<div class="bm-sec-h" style="color:' + g.color + '"><span class="dot" style="background:' + g.color + '"></span>' +
        '<span>' + esc(g.name) + '</span>' +
        '<span class="cnt">' + ar(gi) + ' / ' + ar(items.length) + '</span></div>' +
        '<div class="bm-bd-grid">' + items.map(card).join('') + '</div></section>';
    });
    box.innerHTML = html;
    box.onclick = function (e) {
      var el = e.target.closest ? e.target.closest('.bm-bd') : null;
      if (!el) return;
      open(el.getAttribute('data-code'));
    };
  }

  function open(code) {
    var b = STATE.byCode[code];
    if (!b) return;
    var p = STATE.prog[code] || {}, a = STATE.got[code];
    var col = (GROUPS[b.grp - 1] || GROUPS[0]).color;
    var pct = p.target > 0 ? Math.min(100, Math.round(p.cur / p.target * 100)) : 0;
    var ov = document.createElement('div');
    ov.className = 'bm-ov';
    var st = b.soon ? '<span class="st off">قريبًا بإذن الله</span>'
           : (a ? '<span class="st on">خدتها' + (a.rank ? ' — #' + ar(a.rank) : '') + '</span>'
                : '<span class="st off">لسه ما خدتهاش</span>');
    ov.innerHTML = '<div class="bm-ov-c">' + st +
      '<img src="' + esc(imgv(b.img)) + '" alt="">' +
      '<h4>' + esc(b.name) + '</h4>' +
      '<p>' + esc(b.hint) + '</p>' +
      (b.soon ? '' :
        '<div class="big">' + ar(Math.min(p.cur || 0, p.target || 0)) + ' من ' + ar(p.target || 0) + ' — ' + ar(pct) + '٪</div>' +
        '<div class="pb bm-bd-bar" style="width:100%"><i style="width:' + pct + '%;background:' + col + '"></i></div>') +
      '<button type="button">تمام</button></div>';
    ov.addEventListener('click', function (e) {
      if (e.target === ov || (e.target.tagName || '').toLowerCase() === 'button') ov.remove();
    });
    document.body.appendChild(ov);
  }

  function load() {
    var signed = false;
    try { signed = !!A.getSession(); } catch (e) {}
    if (!signed) return;

    /* ١) اعرض الشارات على طول من البيانات المحفوظة */
    Promise.all([
      A.rpc('bm_badges?select=code,name,hint,img,soon,grp,ord&active=eq.true&order=ord'),
      A.rpc('bm_badge_awards?select=code,rank,points'),
      A.rpc('rpc/bm_badge_progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(function () { return []; })
    ]).then(function (r) {
      STATE.badges = r[0] || [];
      STATE.got = {};
      (r[1] || []).forEach(function (a) { STATE.got[a.code] = a; });
      STATE.prog = {};
      (r[2] || []).forEach(function (p) { STATE.prog[p.code] = p; });
      STATE.byCode = {};
      STATE.badges.forEach(function (b) { STATE.byCode[b.code] = b; });
      paint();
      background();
    }).catch(function () {});
  }

  /* ٢) في الخلفية: لقطة الترتيب اليومية + استلام الشارات الجديدة (مش بتأخر الرسم) */
  function background() {
    var today = new Date().toISOString().slice(0, 10);
    try {
      if (sessionStorage.getItem('bm_rank_snap') !== today) {
        A.rpc('rpc/bm_rank_snapshot', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
          .then(function () { try { sessionStorage.setItem('bm_rank_snap', today); } catch (e) {} })
          .catch(function () {});
      }
    } catch (e) {}
    var claimed = false;
    try { claimed = sessionStorage.getItem('bm_badge_claim') === '1'; } catch (e) {}
    if (claimed) return;
    A.rpc('rpc/bm_badge_claim_all', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' })
      .then(function (res) {
        try { sessionStorage.setItem('bm_badge_claim', '1'); } catch (e) {}
        if (!res || !res.claimed) return;
        try { A.toast('+' + res.points + ' نقطة — ' + res.claimed + ' شارة جديدة'); } catch (e) {}
        return Promise.all([
          A.rpc('bm_badge_awards?select=code,rank,points'),
          A.rpc('rpc/bm_badge_progress', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: '{}' }).catch(function () { return []; })
        ]).then(function (r) {
          STATE.got = {};
          (r[0] || []).forEach(function (a) { STATE.got[a.code] = a; });
          STATE.prog = {};
          (r[1] || []).forEach(function (p) { STATE.prog[p.code] = p; });
          paint();
        });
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
  window.BM_badges = { reload: load, open: open };
})();
