/* شريط الصعوبة: سهل ← متوسط ← صعب ← وحش، بيتحسب من رقم المستوى */
(function () {
  'use strict';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
  var file = (location.pathname.split('/').pop() || '').replace(/\.html.*$/, '');
  var m = file.match(/(\d+)$/);
  if (!m) return;
  var idx = parseInt(m[1], 10);
  var total = 50;
  var meta = document.querySelector('.side-meta');
  if (meta) {
    var t = meta.textContent.match(/[\u0660-\u0669]+|\d+/g);
    if (t && t.length >= 2) {
      var num = function (x) { return /[\u0660-\u0669]/.test(x) ? +x.replace(/[\u0660-\u0669]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); }) : +x; };
      var tt = num(t[t.length - 1]);
      if (tt > 5) total = tt;
    }
  }
  var frac = idx / total;
  var band, label;
  if (frac <= 0.2) { band = 'easy'; label = 'سهل'; }
  else if (frac <= 0.45) { band = 'mid'; label = 'متوسط'; }
  else if (frac <= 0.75) { band = 'hard'; label = 'صعب'; }
  else { band = 'insane'; label = 'وحش'; }
  var h1 = document.querySelector('h1.lesson-h1');
  if (!h1 || document.querySelector('.lvl-band')) return;
  var sp = document.createElement('span');
  sp.className = 'lvl-band ' + band;
  sp.textContent = label + ' · المستوى ' + ar(idx) + ' من ' + ar(total);
  h1.parentNode.insertBefore(sp, h1);
})();
