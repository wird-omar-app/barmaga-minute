/* سلايدر البانر في صفحة الكورسات: تبديل كل ٤ ثواني، نقط بتتضغط، سحب بالإصبع،
   ووقف مؤقت عند اللمس. مع prefers-reduced-motion مفيش تبديل تلقائي. */
(function () {
  'use strict';
  var hero = document.getElementById('mkHero');
  if (!hero) return;
  var slides = hero.querySelectorAll('.mk-sl');
  var dots = hero.querySelectorAll('.mk-dots button');
  if (slides.length < 2) return;

  var i = 0, timer = null, hold = 0;
  var calm = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function show(n, fromUser) {
    n = (n + slides.length) % slides.length;
    if (n === i && fromUser !== true) return;
    i = n;
    for (var k = 0; k < slides.length; k++) {
      slides[k].classList.toggle('on', k === i);
      slides[k].setAttribute('aria-hidden', k === i ? 'false' : 'true');
    }
    for (var d = 0; d < dots.length; d++) {
      dots[d].classList.toggle('on', d === i);
      dots[d].setAttribute('aria-selected', d === i ? 'true' : 'false');
    }
  }

  function play() {
    if (calm) return;
    stop();
    timer = setInterval(function () {
      if (document.hidden || Date.now() < hold) return;
      show(i + 1);
    }, 4000);
  }
  function stop() { if (timer) { clearInterval(timer); timer = null; } }
  function pause(ms) { hold = Date.now() + (ms || 8000); }

  for (var d = 0; d < dots.length; d++) {
    dots[d].addEventListener('click', function (e) {
      e.preventDefault();
      var n = Array.prototype.indexOf.call(dots, this);
      show(n, true);
      pause(10000);
    });
  }

  /* وقف مؤقت عند اللمس أو الماوس، وبعدها يكمّل لوحده */
  ['pointerdown', 'touchstart'].forEach(function (ev) {
    hero.addEventListener(ev, function () { pause(10000); }, { passive: true });
  });
  hero.addEventListener('mouseenter', stop);
  hero.addEventListener('mouseleave', function () { pause(1200); play(); });
  hero.addEventListener('focusin', stop);
  hero.addEventListener('focusout', function () { pause(1200); play(); });

  /* سحب بالإصبع */
  var x0 = null, y0 = null;
  hero.addEventListener('touchstart', function (e) {
    var t = e.touches[0]; x0 = t.clientX; y0 = t.clientY;
  }, { passive: true });
  hero.addEventListener('touchend', function (e) {
    if (x0 === null) return;
    var t = e.changedTouches[0], dx = t.clientX - x0, dy = t.clientY - y0;
    x0 = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) {
      show(dx > 0 ? i - 1 : i + 1, true);
      pause(10000);
    }
  }, { passive: true });

  /* الكيبورد */
  hero.addEventListener('keydown', function (e) {
    if (e.key === 'ArrowLeft') { show(i + 1, true); pause(10000); }
    if (e.key === 'ArrowRight') { show(i - 1, true); pause(10000); }
  });

  document.addEventListener('visibilitychange', function () { if (!document.hidden) play(); });

  show(0);
  play();
})();
