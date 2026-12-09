/* معاينة مباشرة لكورس HTML وCSS: الكود بيتعرض في iframe بدل تشغيل بايثون */
(function () {
  'use strict';
  function init(sec) {
    var ta = sec.querySelector('textarea.code');
    var frame = sec.querySelector('iframe.ht-prev');
    var run = sec.querySelector('.run');
    var reset = sec.querySelector('.reset');
    var status = sec.querySelector('.status');
    if (!ta || !run || !frame) return;
    var original = ta.value;
    function go() {
      frame.srcdoc = '<!DOCTYPE html><html lang="ar" dir="rtl"><head><meta charset="utf-8">'
        + '<style>body{font-family:system-ui,-apple-system,"Segoe UI",sans-serif;padding:12px;line-height:1.7;color:#111}</style>'
        + '</head><body>' + ta.value + '</body></html>';
      if (status) status.textContent = 'اتعرضت تحت. عدّل الكود وشغّل تاني.';
    }
    run.addEventListener('click', go);
    if (reset) reset.addEventListener('click', function () { ta.value = original; go(); });
    go();
  }
  function boot() {
    Array.prototype.forEach.call(document.querySelectorAll('.ht-editor'), init);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
