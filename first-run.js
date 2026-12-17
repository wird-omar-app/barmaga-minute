/* شاشة تنبيه أول تشغيل — تظهر مرة واحدة على الجهاز */
(function () {
  'use strict';
  var KEY = 'bm_notice_v1';
  try { if (localStorage.getItem(KEY) === '1') return; } catch (e) { return; }
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'[+d]; }); }
  var css = ''
    + '.bm-fr{position:fixed;inset:0;z-index:99999;background:#0f172a;color:#fff;display:flex;align-items:center;justify-content:center;padding:18px;overflow:auto}'
    + '.bm-fr-card{max-width:420px;width:100%;background:#111c33;border:1px solid #24324d;border-radius:18px;padding:20px 18px 16px}'
    + '.bm-fr-card h2{margin:0 0 6px;font-size:1.2rem}'
    + '.bm-fr-card p.bm-fr-s{margin:0 0 14px;color:#9fb0c9;font-size:.86rem;line-height:1.7}'
    + '.bm-fr-list{margin:0 0 16px;padding:0;list-style:none}'
    + '.bm-fr-list li{position:relative;padding:0 30px 0 0;margin:0 0 11px;font-size:.9rem;line-height:1.65;color:#e6edf7}'
    + '.bm-fr-list li b{display:block;color:#fff;margin-bottom:2px}'
    + '.bm-fr-list li i{position:absolute;right:0;top:1px;width:22px;height:22px;border-radius:7px;background:#1d4ed8;color:#fff;font-style:normal;font-size:.72rem;display:flex;align-items:center;justify-content:center;font-weight:700}'
    + '.bm-fr-ok{width:100%;padding:14px;border:0;border-radius:14px;background:#2563eb;color:#fff;font-size:1rem;font-weight:700}'
    + '.bm-fr-foot{margin:10px 0 0;text-align:center;color:#7f8ea8;font-size:.74rem}';
  function show() {
    var st = document.createElement('style');
    st.textContent = css;
    document.head.appendChild(st);
    var o = document.createElement('div');
    o.className = 'bm-fr';
    o.innerHTML = '<div class="bm-fr-card">' +
      '<h2>أهلاً في برمجة في دقيقة</h2>' +
      '<p class="bm-fr-s">قبل ما تبدأ، دي قواعد مهمة لازم تعرفها.</p>' +
      '<ul class="bm-fr-list">' +
      '<li><i>١</i><b>الامتحانات بالإنجليزي</b>الأسئلة والتصحيح بالإنجليزي، والواجهة عربي.</li>' +
      '<li><i>٢</i><b>ممنوع النسخ في الامتحان</b>مفيش نسخ ولا لصق ولا سكرين شوت ولا تسجيل شاشة وقت الامتحان.</li>' +
      '<li><i>٣</i><b>الخروج من التطبيق بيتحسب</b>لو خرجت من التطبيق ٣ مرات أثناء المحاولة، المحاولة بتتلغي وتتحسب عليك.</li>' +
      '<li><i>٤</i><b>الكورسات بالترتيب</b>كل مستوى بيفتح اللي بعده، والامتحان النهائي بعد الـ٥٠ مستوى.</li>' +
      '<li><i>٥</i><b>كل حاجة على الموبايل</b>الدروس والفيديوهات والكويزات شغالة من غير نت بعد أول تحميل.</li>' +
      '</ul>' +
      '<button class="bm-fr-ok" type="button" id="bmFrOk">فهمت، يلا نبدأ</button>' +
      '<p class="bm-fr-foot">تقدر تقرأ الكلام ده تاني في الإعدادات.</p>' +
      '</div>';
    document.body.appendChild(o);
    o.querySelector('#bmFrOk').onclick = function () {
      try { localStorage.setItem(KEY, '1'); } catch (e) {}
      if (o.parentNode) o.parentNode.removeChild(o);
    };
  }
  if (document.readyState === 'complete' || document.readyState === 'interactive') show();
  else document.addEventListener('DOMContentLoaded', show);
})();
