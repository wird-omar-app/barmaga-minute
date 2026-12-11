/* =====================================================================
   tools.js — أدوات المبرمج، كلها في المتصفح (فكرة IT-Tools، تنفيذ نيتف).
   مفيش أي مكتبة بره، ومفيش أي بيانات بتطلع من جهازك: كل الحساب هنا.
   ===================================================================== */
(function () {
  'use strict';

  var AR = '\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function $(id) { return document.getElementById(id); }
  function out(id, html, cls) {
    var e = $(id); if (!e) return;
    e.className = 'tl-out' + (cls ? ' ' + cls : '');
    e.innerHTML = html;
    var plain = e.textContent;
    if (!plain || !plain.trim()) return;
    var b = document.createElement('button');
    b.className = 'tl-copy'; b.type = 'button'; b.textContent = 'نسخ';
    b.onclick = function () {
      if (copyText(plain.trim())) { b.textContent = 'اتنسخ ✓'; setTimeout(function () { b.textContent = 'نسخ'; }, 1400); }
    };
    e.appendChild(b);
  }
  function bytes(s) { return new TextEncoder().encode(s); }
  function hex(buf) {
    return Array.prototype.map.call(new Uint8Array(buf), function (b) { return ('0' + b.toString(16)).slice(-2); }).join('');
  }
  function copyText(t) {
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) { navigator.clipboard.writeText(t); return true; }
    } catch (e) {}
    try {
      var ta = document.createElement('textarea');
      ta.value = t; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); document.execCommand('copy');
      document.body.removeChild(ta); return true;
    } catch (e) { return false; }
  }

  /* ---------- تعريف الأدوات ---------- */
  var TOOLS = [
    {
      id: 'json', ic: '{ }', name: 'تنسيق JSON', desc: 'تنسيق أو تصغير JSON، وكشف الخطأ برقم السطر.',
      build: function (h) {
        h.innerHTML = '<div class="tl-f"><label for="jIn">النص</label>' +
          '<textarea id="jIn" class="tl-ta" spellcheck="false" placeholder=\'{"name":"Omar","skills":["python","js"]}\'></textarea></div>' +
          '<div class="tl-row"><button class="tl-btn go" id="jFmt">تنسيق</button>' +
          '<button class="tl-btn" id="jMin">تصغير</button>' +
          '<button class="tl-btn" id="jChk">تحقق بس</button>' +
          '<button class="tl-btn" id="jClr">مسح</button></div>' +
          '<div class="tl-out" id="jOut"></div>';
        function parse() {
          var t = $('jIn').value;
          if (!t.trim()) { out('jOut', '<span class="tl-dim">اكتب JSON الأول.</span>'); return null; }
          try { return JSON.parse(t); }
          catch (e) {
            var msg = String(e.message || e);
            out('jOut', '<span class="tl-err">خطأ: ' + esc(msg) + '</span>');
            return null;
          }
        }
        $('jFmt').onclick = function () { var v = parse(); if (v !== null) out('jOut', esc(JSON.stringify(v, null, 2))); };
        $('jMin').onclick = function () { var v = parse(); if (v !== null) out('jOut', esc(JSON.stringify(v))); };
        $('jChk').onclick = function () {
          var v = parse();
          if (v !== null) out('jOut', '<span class="tl-ok">JSON سليم ✓</span>');
        };
        $('jClr').onclick = function () { $('jIn').value = ''; out('jOut', ''); };
      }
    },
    {
      id: 'base64', ic: 'b64', name: 'Base64', desc: 'تشفير وفك تشفير Base64 للنصوص العربية والإنجليزية.',
      build: function (h) {
        h.innerHTML = '<div class="tl-f"><label for="bIn">النص</label>' +
          '<textarea id="bIn" class="tl-ta" spellcheck="false" placeholder="اكتب أي نص"></textarea></div>' +
          '<div class="tl-row"><button class="tl-btn go" id="bEnc">شفّر</button>' +
          '<button class="tl-btn" id="bDec">فك التشفير</button>' +
          '<button class="tl-btn" id="bSw">اقلب الاتجاه</button></div>' +
          '<div class="tl-out" id="bOut"></div>';
        function enc() {
          try { out('bOut', esc(btoa(String.fromCharCode.apply(null, bytes($('bIn').value))))); }
          catch (e) { out('bOut', '<span class="tl-err">مش قادرين نشفّر النص ده.</span>'); }
        }
        function dec() {
          try {
            var s = $('bIn').value.replace(/\s+/g, '');
            var bin = atob(s);
            var arr = new Uint8Array(bin.length);
            for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
            out('bOut', esc(new TextDecoder().decode(arr)));
          } catch (e) { out('bOut', '<span class="tl-err">النص ده مش Base64 سليم.</span>'); }
        }
        $('bEnc').onclick = enc; $('bDec').onclick = dec;
        $('bSw').onclick = function () { var v = $('bOut').textContent; if (v) $('bIn').value = v; };
      }
    },
    {
      id: 'url', ic: '://', name: 'ترميز الروابط', desc: 'ترميز وفك ترميز الروابط، وتفكيك أي لينك لأجزائه.',
      build: function (h) {
        h.innerHTML = '<div class="tl-f"><label for="uIn">اللينك أو النص</label>' +
          '<textarea id="uIn" class="tl-ta" spellcheck="false" placeholder="https://example.com/search?q=بايثون&amp;page=2"></textarea></div>' +
          '<div class="tl-row"><button class="tl-btn go" id="uEnc">رمّز</button>' +
          '<button class="tl-btn" id="uDec">فك الترميز</button>' +
          '<button class="tl-btn" id="uParse">فكّك اللينك</button></div>' +
          '<div class="tl-out" id="uOut"></div>';
        $('uEnc').onclick = function () { out('uOut', esc(encodeURIComponent($('uIn').value))); };
        $('uDec').onclick = function () {
          try { out('uOut', esc(decodeURIComponent($('uIn').value))); }
          catch (e) { out('uOut', '<span class="tl-err">الترميز في النص مش مظبوط.</span>'); }
        };
        $('uParse').onclick = function () {
          try {
            var u = new URL($('uIn').value.trim());
            var rows = [['البروتوكول', u.protocol], ['الدومين', u.hostname], ['البورت', u.port || '—'],
              ['المسار', u.pathname], ['الاستعلام', u.search || '—'], ['الهاش', u.hash || '—']];
            var q = [];
            u.searchParams.forEach(function (v, k) { q.push('<span class="tl-chip">' + esc(k) + ' = ' + esc(v) + '</span>'); });
            out('uOut', '<div class="tl-grid">' + rows.map(function (r) {
              return '<div><small>' + esc(r[0]) + '</small><b>' + esc(r[1]) + '</b></div>';
            }).join('') + '</div>' + (q.length ? q.join('') : ''));
          } catch (e) { out('uOut', '<span class="tl-err">ده مش لينك كامل. جرّب لينك بيبدأ بـ https://</span>'); }
        };
      }
    },
    {
      id: 'hash', ic: '#', name: 'الهاش', desc: 'SHA-1 وSHA-256 وSHA-384 وSHA-512 للنص.',
      build: function (h) {
        h.innerHTML = '<div class="tl-f"><label for="hIn">النص</label>' +
          '<textarea id="hIn" class="tl-ta" spellcheck="false"></textarea></div>' +
          '<div class="tl-row"><select class="tl-sel" id="hAlg" style="max-width:190px">' +
          '<option value="SHA-256">SHA-256</option><option value="SHA-1">SHA-1</option>' +
          '<option value="SHA-384">SHA-384</option><option value="SHA-512">SHA-512</option></select>' +
          '<button class="tl-btn go" id="hGo">احسب</button></div>' +
          '<div class="tl-out" id="hOut"></div>';
        $('hGo').onclick = function () {
          var alg = $('hAlg').value, txt = $('hIn').value;
          if (!txt) { out('hOut', '<span class="tl-dim">اكتب النص الأول.</span>'); return; }
          if (!window.crypto || !crypto.subtle) { out('hOut', '<span class="tl-err">المتصفح ده مش بيدعم الحساب ده.</span>'); return; }
          crypto.subtle.digest(alg, bytes(txt)).then(function (buf) {
            out('hOut', esc(hex(buf)));
          }).catch(function () { out('hOut', '<span class="tl-err">الحساب فشل.</span>'); });
        };
      }
    },
    {
      id: 'uuid', ic: 'id', name: 'UUID', desc: 'توليد معرفات عشوائية v4، واحد أو دفعة.',
      build: function (h) {
        h.innerHTML = '<div class="tl-row"><select class="tl-sel" id="uuN" style="max-width:170px">' +
          '<option value="1">واحد</option><option value="5">٥</option><option value="10">١٠</option></select>' +
          '<button class="tl-btn go" id="uuGo">ولّد</button></div>' +
          '<div class="tl-out" id="uuOut"></div>';
        $('uuGo').onclick = function () {
          var n = parseInt($('uuN').value, 10) || 1, list = [];
          for (var i = 0; i < n; i++) {
            var b = new Uint8Array(16);
            (window.crypto || {}).getRandomValues ? crypto.getRandomValues(b) : (function () { for (var k = 0; k < 16; k++) b[k] = Math.floor(Math.random() * 256); })();
            b[6] = (b[6] & 0x0f) | 0x40; b[8] = (b[8] & 0x3f) | 0x80;
            var s = hex(b);
            list.push(s.slice(0, 8) + '-' + s.slice(8, 12) + '-' + s.slice(12, 16) + '-' + s.slice(16, 20) + '-' + s.slice(20));
          }
          out('uuOut', list.map(function (u) { return '<div>' + u + '</div>'; }).join(''));
        };
      }
    },
    {
      id: 'time', ic: '⏱', name: 'وقت يونكس', desc: 'تحويل التايم ستامب لتاريخ، والتاريخ لتايم ستامب.',
      build: function (h) {
        h.innerHTML = '<div class="tl-f"><label for="tIn">تايم ستامب (ثواني أو مللي)</label>' +
          '<input id="tIn" class="tl-in" inputmode="numeric" placeholder="1765450000"></div>' +
          '<div class="tl-row"><button class="tl-btn go" id="tToDate">حوّل لتاريخ</button>' +
          '<button class="tl-btn" id="tNow">دلوقتي</button></div>' +
          '<div class="tl-out" id="tOut"></div>' +
          '<div class="tl-f" style="margin-top:14px"><label for="tDate">أو تاريخ</label>' +
          '<input id="tDate" class="tl-in" type="datetime-local"></div>' +
          '<div class="tl-row"><button class="tl-btn" id="tToTs">حوّل لتايم ستامب</button></div>' +
          '<div class="tl-out" id="tOut2"></div>';
        function show(d) {
          var rows = [['Unix (ثواني)', Math.floor(d.getTime() / 1000)], ['Unix (مللي)', d.getTime()],
            ['ISO', d.toISOString()], ['بتوقيت القاهرة', d.toLocaleString('ar-EG', { timeZone: 'Africa/Cairo' })],
            ['UTC', d.toUTCString()]];
          out('tOut', '<div class="tl-grid">' + rows.map(function (r) {
            return '<div><small>' + esc(r[0]) + '</small><b>' + esc(String(r[1])) + '</b></div>';
          }).join('') + '</div>');
        }
        $('tToDate').onclick = function () {
          var v = ($('tIn').value || '').trim();
          if (!v) { out('tOut', '<span class="tl-dim">اكتب تايم ستامب.</span>'); return; }
          var n = Number(v);
          if (!isFinite(n)) { out('tOut', '<span class="tl-err">ده مش رقم.</span>'); return; }
          var d = new Date(v.length <= 10 ? n * 1000 : n);
          if (isNaN(d.getTime())) { out('tOut', '<span class="tl-err">الرقم ده مش تاريخ صالح.</span>'); return; }
          show(d);
        };
        $('tNow').onclick = function () { $('tIn').value = Math.floor(Date.now() / 1000); show(new Date()); };
        $('tToTs').onclick = function () {
          var v = $('tDate').value;
          if (!v) { out('tOut2', '<span class="tl-dim">اختار تاريخ.</span>'); return; }
          var d = new Date(v);
          out('tOut2', '<div class="tl-grid"><div><small>ثواني</small><b>' + Math.floor(d.getTime() / 1000) +
            '</b></div><div><small>مللي</small><b>' + d.getTime() + '</b></div><div><small>ISO</small><b>' + esc(d.toISOString()) + '</b></div></div>');
        };
        show(new Date());
      }
    },
    {
      id: 'regex', ic: '.*', name: 'تجربة Regex', desc: 'اختبر تعبير نمطي على نص وشوف المطابقات.',
      build: function (h) {
        h.innerHTML = '<div class="tl-f"><label for="rPat">التعبير</label>' +
          '<input id="rPat" class="tl-in" spellcheck="false" placeholder="\\d+" value="\\d+"></div>' +
          '<div class="tl-f"><label for="rFlags">الأعلام (g i m)</label>' +
          '<input id="rFlags" class="tl-in" value="g" style="max-width:120px"></div>' +
          '<div class="tl-f"><label for="rTxt">النص</label>' +
          '<textarea id="rTxt" class="tl-ta">الدرس 12 فيه 3 تمارين و 45 سؤال</textarea></div>' +
          '<div class="tl-row"><button class="tl-btn go" id="rGo">اختبر</button></div>' +
          '<div class="tl-out" id="rOut"></div>';
        $('rGo').onclick = function () {
          var pat = $('rPat').value, fl = $('rFlags').value.replace(/[^gimsu]/g, ''), txt = $('rTxt').value;
          var re;
          try { re = new RegExp(pat, fl); }
          catch (e) { out('rOut', '<span class="tl-err">التعبير فيه خطأ: ' + esc(e.message) + '</span>'); return; }
          if (fl.indexOf('g') === -1) {
            var m = re.exec(txt);
            out('rOut', m ? '<span class="tl-ok">مطابقة واحدة</span>\n' + esc(m[0]) : '<span class="tl-dim">مفيش مطابقة.</span>');
            return;
          }
          var count = 0, marks = '', last = 0, mm;
          var safe = 0;
          while ((mm = re.exec(txt)) !== null && safe++ < 500) {
            count++;
            marks += esc(txt.slice(last, mm.index)) + '<span class="tl-mark">' + esc(mm[0]) + '</span>';
            last = mm.index + mm[0].length;
            if (mm[0] === '') re.lastIndex++;
          }
          marks += esc(txt.slice(last));
          out('rOut', (count ? '<span class="tl-ok">' + ar(count) + ' مطابقة</span>\n\n' + marks
            : '<span class="tl-dim">مفيش مطابقة.</span>'));
        };
        $('rGo').onclick();
      }
    },
    {
      id: 'color', ic: '◐', name: 'الألوان', desc: 'HEX وRGB وHSL، ودرجات فاتحة وغامقة من نفس اللون.',
      build: function (h) {
        h.innerHTML = '<div class="tl-row"><input id="cIn" class="tl-in" value="#5FD08A" style="max-width:180px">' +
          '<input id="cPick" type="color" value="#5fd08a" style="width:52px;height:38px;border:1px solid #242830;background:#0B0C0E">' +
          '<button class="tl-btn go" id="cGo">حوّل</button></div>' +
          '<div class="tl-out" id="cOut"></div>';
        function norm(s) {
          s = String(s || '').trim().replace(/^#/, '');
          if (/^[0-9a-f]{3}$/i.test(s)) s = s[0] + s[0] + s[1] + s[1] + s[2] + s[2];
          if (!/^[0-9a-f]{6}$/i.test(s)) return null;
          return { r: parseInt(s.slice(0, 2), 16), g: parseInt(s.slice(2, 4), 16), b: parseInt(s.slice(4, 6), 16) };
        }
        function hsl(c) {
          var r = c.r / 255, g = c.g / 255, b = c.b / 255;
          var mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
          var hh = 0, s = 0, l = (mx + mn) / 2;
          if (d) {
            s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn);
            if (mx === r) hh = ((g - b) / d + (g < b ? 6 : 0));
            else if (mx === g) hh = (b - r) / d + 2;
            else hh = (r - g) / d + 4;
            hh *= 60;
          }
          return [Math.round(hh), Math.round(s * 100), Math.round(l * 100)];
        }
        function hexOf(c) { return '#' + [c.r, c.g, c.b].map(function (v) { return ('0' + Math.round(v).toString(16)).slice(-2); }).join('').toUpperCase(); }
        function mix(c, to, k) {
          return { r: c.r + (to - c.r) * k, g: c.g + (to - c.g) * k, b: c.b + (to - c.b) * k };
        }
        function render() {
          var c = norm($('cIn').value);
          if (!c) { out('cOut', '<span class="tl-err">اكتب لون HEX زي #5FD08A.</span>'); return; }
          var hh = hsl(c);
          var shades = [0.6, 0.35, 0, -0.3, -0.55].map(function (k) {
            var cc = mix(c, k >= 0 ? 255 : 0, Math.abs(k));
            return '<span class="tl-sw" style="background:' + hexOf(cc) + '" title="' + hexOf(cc) + '"></span>';
          }).join('');
          var lum = (0.2126 * c.r + 0.7152 * c.g + 0.0722 * c.b) / 255;
          out('cOut', '<div class="tl-grid">' +
            '<div><small>HEX</small><b>' + hexOf(c) + '</b></div>' +
            '<div><small>RGB</small><b>' + c.r + ', ' + c.g + ', ' + c.b + '</b></div>' +
            '<div><small>HSL</small><b>' + hh[0] + '°, ' + hh[1] + '%, ' + hh[2] + '%</b></div>' +
            '<div><small>السطوع</small><b>' + Math.round(lum * 100) + '% — ' + (lum > 0.55 ? 'فاتح' : 'غامق') + '</b></div>' +
            '</div><div style="margin-top:8px">' + shades + '</div>');
        }
        $('cGo').onclick = render;
        $('cIn').oninput = render;
        $('cPick').oninput = function () { $('cIn').value = $('cPick').value; render(); };
        render();
      }
    },
    {
      id: 'num', ic: '01', name: 'أنظمة الأرقام', desc: 'ثنائي وثماني وعشري وست عشري في نفس الوقت.',
      build: function (h) {
        h.innerHTML = '<div class="tl-f"><label for="nIn">الرقم</label>' +
          '<input id="nIn" class="tl-in" value="255" style="max-width:220px"></div>' +
          '<div class="tl-row"><select class="tl-sel" id="nBase" style="max-width:190px">' +
          '<option value="10">عشري (10)</option><option value="2">ثنائي (2)</option>' +
          '<option value="8">ثماني (8)</option><option value="16">ست عشري (16)</option></select></div>' +
          '<div class="tl-out" id="nOut"></div>';
        function render() {
          var b = parseInt($('nBase').value, 10), v = ($('nIn').value || '').trim().replace(/\s+/g, '');
          var n = parseInt(v, b);
          if (!isFinite(n) || isNaN(n)) { out('nOut', '<span class="tl-err">الرقم مش مظبوط في النظام ده.</span>'); return; }
          out('nOut', '<div class="tl-grid">' +
            '<div><small>ثنائي</small><b>' + n.toString(2) + '</b></div>' +
            '<div><small>ثماني</small><b>' + n.toString(8) + '</b></div>' +
            '<div><small>عشري</small><b>' + n.toString(10) + '</b></div>' +
            '<div><small>ست عشري</small><b>' + n.toString(16).toUpperCase() + '</b></div></div>');
        }
        $('nIn').oninput = render; $('nBase').onchange = render; render();
      }
    },
    {
      id: 'text', ic: '¶', name: 'عدّاد النص', desc: 'حروف وكلمات وسطور ووقت قراءة تقريبي.',
      build: function (h) {
        h.innerHTML = '<div class="tl-f"><label for="xIn">النص</label>' +
          '<textarea id="xIn" class="tl-ta" placeholder="الصق أي نص"></textarea></div>' +
          '<div class="tl-out" id="xOut"></div>';
        function render() {
          var t = $('xIn').value;
          var chars = t.length;
          var noSpace = t.replace(/\s/g, '').length;
          var words = (t.trim().match(/[^\s]+/g) || []).length;
          var lines = t ? t.split(/\n/).length : 0;
          var read = Math.max(1, Math.round(words / 180));
          out('xOut', '<div class="tl-grid">' +
            '<div><small>حروف</small><b>' + ar(chars) + '</b></div>' +
            '<div><small>بدون مسافات</small><b>' + ar(noSpace) + '</b></div>' +
            '<div><small>كلمات</small><b>' + ar(words) + '</b></div>' +
            '<div><small>سطور</small><b>' + ar(lines) + '</b></div>' +
            '<div><small>وقت القراءة</small><b>' + ar(read) + ' دقيقة</b></div></div>');
        }
        $('xIn').oninput = render; render();
      }
    },
    {
      id: 'pass', ic: '***', name: 'مولّد كلمات السر', desc: 'كلمة سر عشوائية قوية، بتتولد على جهازك بس.',
      build: function (h) {
        h.innerHTML = '<div class="tl-f"><label for="pLen">الطول: <span id="pLenV">20</span></label>' +
          '<input id="pLen" type="range" min="8" max="48" value="20" style="width:100%"></div>' +
          '<div class="tl-row"><label style="font-size:12px;color:#9AA3AD"><input type="checkbox" id="pUp" checked> حروف كبيرة</label>' +
          '<label style="font-size:12px;color:#9AA3AD"><input type="checkbox" id="pNum" checked> أرقام</label>' +
          '<label style="font-size:12px;color:#9AA3AD"><input type="checkbox" id="pSym" checked> رموز</label></div>' +
          '<div class="tl-row"><button class="tl-btn go" id="pGo">ولّد كلمة سر</button></div>' +
          '<div class="tl-out" id="pOut"></div>';
        $('pLen').oninput = function () { $('pLenV').textContent = $('pLen').value; };
        $('pGo').onclick = function () {
          var len = parseInt($('pLen').value, 10) || 20;
          var set = 'abcdefghijkmnopqrstuvwxyz';
          if ($('pUp').checked) set += 'ABCDEFGHJKLMNPQRSTUVWXYZ';
          if ($('pNum').checked) set += '23456789';
          if ($('pSym').checked) set += '!@#$%^&*-_=+?';
          var a = new Uint32Array(len);
          (window.crypto || {}).getRandomValues ? crypto.getRandomValues(a) : (function () { for (var i = 0; i < len; i++) a[i] = Math.floor(Math.random() * 4294967296); })();
          var s = '';
          for (var i = 0; i < len; i++) s += set[a[i] % set.length];
          var strength = len >= 20 && $('pSym').checked ? 'قوية جداً' : (len >= 14 ? 'قوية' : 'متوسطة');
          out('pOut', esc(s) + '\n\n<span class="tl-ok">' + strength + '</span>');
        };
        $('pGo').onclick();
      }
    },
    {
      id: 'jwt', ic: 'jwt', name: 'فك JWT', desc: 'اقرأ الـ header والـ payload من أي توكن، من غير ما تبعته لحد.',
      build: function (h) {
        h.innerHTML = '<div class="tl-f"><label for="wIn">التوكن</label>' +
          '<textarea id="wIn" class="tl-ta" spellcheck="false" placeholder="eyJhbGciOi..."></textarea></div>' +
          '<div class="tl-row"><button class="tl-btn go" id="wGo">افكك</button></div>' +
          '<div class="tl-out" id="wOut"></div>' +
          '<p class="tl-note">فك التوكن هنا مش بيثبت إنه سليم — التوقيع بيتأكد على السيرفر بس.</p>';
        function b64url(s) {
          s = s.replace(/-/g, '+').replace(/_/g, '/');
          while (s.length % 4) s += '=';
          var bin = atob(s), arr = new Uint8Array(bin.length);
          for (var i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
          return new TextDecoder().decode(arr);
        }
        $('wGo').onclick = function () {
          var parts = ($('wIn').value || '').trim().split('.');
          if (parts.length < 2) { out('wOut', '<span class="tl-err">ده مش JWT (لازم نقطتين على الأقل).</span>'); return; }
          try {
            var head = JSON.parse(b64url(parts[0])), body = JSON.parse(b64url(parts[1]));
            var extra = '';
            if (body.exp) {
              var d = new Date(body.exp * 1000);
              extra = '<div class="tl-badge">الانتهاء: <b>' + esc(d.toLocaleString('ar-EG', { timeZone: 'Africa/Cairo' })) +
                '</b> ' + (d.getTime() < Date.now() ? '<span class="tl-err">(منتهي)</span>' : '<span class="tl-ok">(شغال)</span>') + '</div>';
            }
            out('wOut', extra + '<div style="margin:8px 0 4px;color:#6D757E">header</div>' + esc(JSON.stringify(head, null, 2)) +
              '\n\n<div style="margin:8px 0 4px;color:#6D757E">payload</div>' + esc(JSON.stringify(body, null, 2)));
          } catch (e) { out('wOut', '<span class="tl-err">مش قادرين نفك التوكن ده.</span>'); }
        };
      }
    },
    {
      id: 'diff', ic: '≠', name: 'مقارنة نصين', desc: 'شوف السطور اللي اتغيرت بين نسختين.',
      build: function (h) {
        h.innerHTML = '<div class="tl-f"><label for="dA">النص الأول</label><textarea id="dA" class="tl-ta"></textarea></div>' +
          '<div class="tl-f"><label for="dB">النص التاني</label><textarea id="dB" class="tl-ta"></textarea></div>' +
          '<div class="tl-row"><button class="tl-btn go" id="dGo">قارن</button></div>' +
          '<div class="tl-out" id="dOut"></div>';
        $('dGo').onclick = function () {
          var a = $('dA').value.split(/\n/), b = $('dB').value.split(/\n/);
          var n = Math.max(a.length, b.length), rows = [], same = 0, diff = 0;
          for (var i = 0; i < n; i++) {
            var x = a[i], y = b[i];
            if (x === y) { same++; continue; }
            diff++;
            if (x !== undefined && x !== '') rows.push('<span class="tl-err">− ' + esc(x) + '</span>');
            if (y !== undefined && y !== '') rows.push('<span class="tl-ok">+ ' + esc(y) + '</span>');
          }
          out('dOut', diff ? rows.join('\n') : '<span class="tl-dim">النصين زي بعض بالحرف.</span>');
        };
      }
    },
    {
      id: 'case', ic: 'Aa', name: 'حالة الحروف', desc: 'كبير وصغير وعنوان، وشيل المكرر ورتّب السطور.',
      build: function (h) {
        h.innerHTML = '<div class="tl-f"><label for="kIn">النص</label><textarea id="kIn" class="tl-ta"></textarea></div>' +
          '<div class="tl-row">' +
          '<button class="tl-btn" data-k="upper">كبير</button>' +
          '<button class="tl-btn" data-k="lower">صغير</button>' +
          '<button class="tl-btn" data-k="title">عنوان</button>' +
          '<button class="tl-btn" data-k="sort">رتّب السطور</button>' +
          '<button class="tl-btn" data-k="uniq">شيل المكرر</button>' +
          '<button class="tl-btn" data-k="trim">شيل المسافات الزيادة</button></div>' +
          '<div class="tl-out" id="kOut"></div>';
        Array.prototype.forEach.call(h.querySelectorAll('[data-k]'), function (btn) {
          btn.onclick = function () {
            var t = $('kIn').value, k = btn.getAttribute('data-k');
            if (k === 'upper') t = t.toUpperCase();
            else if (k === 'lower') t = t.toLowerCase();
            else if (k === 'title') t = t.replace(/\S+/g, function (w) { return w.charAt(0).toUpperCase() + w.slice(1).toLowerCase(); });
            else if (k === 'sort') t = t.split(/\n/).sort().join('\n');
            else if (k === 'uniq') { var seen = {}; t = t.split(/\n/).filter(function (l) { if (seen[l]) return false; seen[l] = 1; return true; }).join('\n'); }
            else if (k === 'trim') t = t.split(/\n/).map(function (l) { return l.replace(/[ \t]+/g, ' ').trim(); }).join('\n');
            out('kOut', esc(t));
          };
        });
      }
    }
  ];

  /* ---------- الرسم ---------- */
  var cur = null;

  function listHTML(filter) {
    var f = String(filter || '').trim().toLowerCase();
    return TOOLS.filter(function (t) {
      return !f || (t.name + ' ' + t.desc + ' ' + t.id).toLowerCase().indexOf(f) > -1;
    }).map(function (t) {
      return '<button class="tl-item' + (cur === t.id ? ' on' : '') + '" type="button" data-tool="' + t.id + '">' +
        '<i>' + esc(t.ic) + '</i><span>' + esc(t.name) + '</span></button>';
    }).join('') || '<p class="tl-d" style="padding:6px 2px">مفيش أداة بالاسم ده.</p>';
  }

  function renderList() {
    var box = $('tlList');
    if (box) box.innerHTML = listHTML($('tlQ') ? $('tlQ').value : '');
  }

  function open(id) {
    var t = null;
    for (var i = 0; i < TOOLS.length; i++) if (TOOLS[i].id === id) t = TOOLS[i];
    if (!t) t = TOOLS[0];
    cur = t.id;
    var main = $('tlMain');
    if (!main) return;
    main.innerHTML = '<div class="tl-t"><h3>' + esc(t.name) + '</h3><p class="tl-d">' + esc(t.desc) + '</p></div><div id="tlBody"></div>';
    try { t.build($('tlBody')); } catch (e) {
      $('tlBody').innerHTML = '<p class="tl-err">الأداة دي حصل فيها خطأ في المتصفح ده.</p>';
    }
    renderList();
    try { history.replaceState(null, '', '#' + t.id); } catch (e) {}
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function boot() {
    if (!$('tlList')) return;
    renderList();
    var q = $('tlQ');
    if (q) q.addEventListener('input', renderList);
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('[data-tool]');
      if (b) { e.preventDefault(); open(b.getAttribute('data-tool')); return; }
      var c = e.target.closest && e.target.closest('.tl-copy');
      if (c) {
        var host = c.parentNode;
        var txt = host ? host.textContent.replace(/^نسخ/, '') : '';
        if (copyText(txt.trim())) { c.textContent = 'اتنسخ ✓'; setTimeout(function () { c.textContent = 'نسخ'; }, 1400); }
      }
    });
    open((location.hash || '').replace('#', '') || 'json');
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
