(function () {
  'use strict';
  function init() {
    Array.prototype.forEach.call(document.querySelectorAll('.gz'), function (box) {
      if (box.getAttribute('data-ready')) return;
      box.setAttribute('data-ready', '1');
      var out = box.querySelector('.gz-out');
      var timer = box.querySelector('.gz-timer');
      var btn = box.querySelector('.gz-btn');
      if (!out || !timer) return;
      var ms = parseInt(box.getAttribute('data-ms') || '5000', 10);
      var left = Math.ceil(ms / 1000);
      var done = false;
      timer.textContent = left;
      function reveal() {
        if (done) return;
        done = true;
        clearInterval(iv);
        out.hidden = false;
        box.classList.add('done');
        try { if (window.BMFX) { window.BMFX.reveal(); window.BMFX.anim(out); } } catch (e) {}
        timer.textContent = '\u2713';
        if (btn) btn.textContent = '\u0627\u0644\u0646\u0627\u062a\u062c \u0638\u0627\u0647\u0631';
      }
      var iv = setInterval(function () {
        left -= 1;
        if (left <= 0) { reveal(); return; }
        timer.textContent = left;
        try { if (left <= 3 && window.BMFX) window.BMFX.tick(); } catch (e) {}
      }, 1000);
      if (btn) btn.addEventListener('click', reveal);
      var pre = box.querySelector('pre');
      if (pre) pre.addEventListener('click', reveal);
    });
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
  window.BM_guess = init;
})();
