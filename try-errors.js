/* محرّك شرح الأخطاء — بيقرا كود بايثون ويشرح الغلط بالمصري.
   بيشتغل في المتصفح بس: مافيش سيرفر، مافيش تسجيل، مافيش مكتبات برّه.
   الطريقة: بنفهم الكود بنفسنا الأول (سطر سطر) عشان نعرف الغلط فين بالظبط،
   لأن محرّك بايثون اللي في المتصفح بيرجّع أغلب أخطاء الكتابة كرسالة واحدة
   مش مفهومة ("bad input"). لو الكود عدّى الفحص ووقف بعدين، بنترجم رسالة
   بايثون نفسها لشرح عربي.

   وكل غلط بيرجّع معاه كمان تصحيح جاهز: السطر مكتوب صح في fix، ولو الغلط
   محتاج أكتر من سطر بيبقى في demo. الصفحة بتعرض التصحيح وبتقدر تطبّقه
   بزرار واحد، وكمان فيه autofix بيصلّح كل اللي ينفع يتصلّح لوحده.

   كل ده شغال أوفلاين جوه المتصفح: مافيش سيرفر، مافيش مفتاح، مافيش نت.
   ولو حبينا نضيف طبقة AI بعدين، المكان الوحيد هو aiLayer تحت. */
(function (root) {
  'use strict';

  var AR = '٠١٢٣٤٥٦٧٨٩';
  function ar(n) { return String(n).replace(/[0-9]/g, function (d) { return AR[+d]; }); }

  /* ================= أدوات ================= */
  function toLines(code) { return String(code == null ? '' : code).replace(/\r\n?/g, '\n').split('\n'); }

  function indentOf(l) { var m = /^[ \t]*/.exec(l); return m ? m[0] : ''; }
  function widthOf(s) { var w = 0; for (var i = 0; i < s.length; i++) w += s.charAt(i) === '\t' ? 4 : 1; return w; }
  function isSkippable(l) { return !l.trim() || /^\s*#/.test(l); }

  var KEYWORD = /^(if|elif|else|for|while|def|class|try|except|finally|with|async\s+(?:def|for|with))\b/;
  var KW = ['if', 'elif', 'else', 'for', 'while', 'def', 'class', 'try', 'except', 'finally', 'with', 'lambda',
    'return', 'yield', 'import', 'from', 'as', 'pass', 'break', 'continue', 'global', 'nonlocal', 'del',
    'assert', 'raise', 'and', 'or', 'not', 'in', 'is', 'None', 'True', 'False', 'async', 'await', 'print'];
  var BUILTINS = ['print', 'len', 'range', 'input', 'int', 'str', 'float', 'list', 'dict', 'set', 'tuple',
    'sum', 'min', 'max', 'abs', 'round', 'sorted', 'reversed', 'enumerate', 'zip', 'type', 'bool',
    'any', 'all', 'map', 'filter', 'open', 'isinstance', 'format', 'chr', 'ord', 'divmod', 'pow',
    'hex', 'bin', 'oct', 'repr', 'hash', 'id', 'callable', 'iter', 'next', 'slice', 'object', 'super',
    'property', 'staticmethod', 'classmethod', 'frozenset', 'complex', 'bytearray', 'issubclass',
    'getattr', 'setattr', 'hasattr', 'delattr', 'vars', 'dir', 'globals', 'locals', 'eval', 'exec',
    'compile', 'memoryview', 'bytes', 'quit', 'exit'];

  var KW_SET = {}, BI_SET = {};
  (function () {
    var i;
    for (i = 0; i < KW.length; i++) KW_SET[KW[i]] = 1;
    for (i = 0; i < BUILTINS.length; i++) BI_SET[BUILTINS[i]] = 1;
  })();

  /* قناع السطر: بنشيل محتوى النصوص والتعليقات عشان مانفحصش كلام المستخدم
     كأنه كود، وبنرجّع حالة النص لو كان مفتوح لآخر السطر. */
  function mask(line, st) {
    var out = '', i = 0, n = line.length;
    while (i < n) {
      var c = line.charAt(i);
      if (st.q) {
        var trip = line.substr(i, 3);
        if (st.q.length === 3) {
          if (trip === st.q) { out += st.q; i += 3; st.q = null; continue; }
          out += c === '\t' ? '\t' : ' '; i++; continue;
        }
        if (c === '\\') { out += '  '; i += 2; continue; }
        if (c === st.q) { out += c; i++; st.q = null; continue; }
        out += c === '\t' ? '\t' : ' '; i++; continue;
      }
      if (c === '#') break;
      if (c === '"' || c === "'") {
        var t3 = line.substr(i, 3);
        if (t3 === '"""' || t3 === "'''") { out += t3; i += 3; st.q = t3; st.qcol = i - 2; continue; }
        out += c; i++; st.q = c; st.qcol = i; continue;
      }
      out += c; i++;
    }
    return out;
  }

  function findBareAssign(s) {
    for (var i = 0; i < s.length; i++) {
      if (s.charAt(i) !== '=') continue;
      var prev = s.charAt(i - 1), next = s.charAt(i + 1);
      if (next === '=') { i++; continue; }
      if (prev === '=') continue;
      if ('!<>+-*/%&|^:@'.indexOf(prev) >= 0) continue;
      return i;
    }
    return -1;
  }

  function lev(a, b) {
    a = String(a); b = String(b);
    if (a === b) return 0;
    var m = a.length, n = b.length, i, j, prev = [], cur = [];
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur[0] = i;
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      for (j = 0; j <= n; j++) prev[j] = cur[j];
    }
    return prev[n];
  }

  function closest(word, pool) {
    var best = null, bestD = 99, w = String(word || '').toLowerCase();
    if (!w || w.length < 3) return null;
    for (var i = 0; i < pool.length; i++) {
      var p = pool[i];
      if (!p || p === word) continue;
      var pl = String(p).toLowerCase();
      var d = lev(w, pl);
      var limit = w.length >= 6 ? 2 : 1;
      var anagram = d === 2 && w.length === pl.length && w.split('').sort().join('') === pl.split('').sort().join('');
      if ((d <= limit || anagram) && d < bestD) { bestD = d; best = p; }
    }
    return best;
  }

  /* ================= أدوات التصحيح ================= */
  /* بتمشي على السطر وبتغيّر بره النصوص والتعليقات بس (عشان مانلمسش كلام المستخدم) */
  function mapOutside(line, fn) {
    var out = '', q = null, i = 0, n = line.length;
    while (i < n) {
      var c = line.charAt(i);
      if (q) {
        out += c;
        if (c === '\\') { out += line.charAt(i + 1); i += 2; continue; }
        if (c === q) q = null;
        i++; continue;
      }
      if (c === '#') { out += line.slice(i); break; }
      if (c === '"' || c === "'") { q = c; out += c; i++; continue; }
      var r = fn(c, i);
      out += (r == null ? c : r);
      i++;
    }
    return out;
  }

  function asciiDigit(ch) {
    var a = '٠١٢٣٤٥٦٧٨٩', b = '۰۱۲۳۴۵۶۷۸۹';
    var i = a.indexOf(ch);
    if (i >= 0) return String(i);
    i = b.indexOf(ch);
    return i >= 0 ? String(i) : ch;
  }

  function trimRight(s) { return String(s).replace(/\s+$/, ''); }

  /* بتحسب أقرب سطر فوق منه مسافته أقل (عشان نرجّع السطر لمستواه الصح) */
  function prevLessIndent(lines, n, width) {
    for (var i = n - 2; i >= 0; i--) {
      if (isSkippable(lines[i])) continue;
      if (widthOf(indentOf(lines[i])) < width) return indentOf(lines[i]);
    }
    return '';
  }

  /* بترجّع السطر بعد ما تقفل علامة التنصيص والقوس اللي فضلوا مفتوحين */
  function closeTail(line, quote) {
    var out = trimRight(line);
    var q = null, opens = [], i;
    for (i = 0; i < out.length; i++) {
      var c = out.charAt(i);
      if (q) { if (c === '\\') { i++; continue; } if (c === q) q = null; continue; }
      if (c === '#') break;
      if (c === '"' || c === "'") { q = c; continue; }
      if (c === '(' || c === '[' || c === '{') opens.push(c);
      else if (c === ')' || c === ']' || c === '}') opens.pop();
    }
    if (quote && q === quote) out += quote;
    for (i = opens.length - 1; i >= 0; i--) {
      out += opens[i] === '(' ? ')' : (opens[i] === '[' ? ']' : '}');
    }
    return out;
  }

  /* التصحيح الميكانيكي لكل نوع غلط في الفحص اللي قبل التشغيل.
     بيرجّع {line, code, label} — السطر الصح كامل، عشان الزرار يبدّله. */
  function fixFor(it, lines) {
    var raw = lines[it.line - 1];
    if (raw == null) return null;
    var t = it.title, m, code;

    if (t === 'علامة تنصيص مفتوحة ومش مقفولة') {
      return { line: it.line, code: closeTail(raw, it.need || '"'), label: 'اقفل علامة التنصيص' };
    }
    if (t === 'علامة تنصيص غريبة') {
      code = raw.replace(/[“”„‟]/g, '"').replace(/[‘’‚‛]/g, "'");
      if (code !== raw) return { line: it.line, code: code, label: 'بدّلها بعلامة تنصيص عادية' };
    }
    if (t === 'فاصلة أو علامة عربية جوه الكود') {
      var ch = it.need || '،';
      var to = ch === '؛' ? ';' : (ch === '؟' ? '?' : ',');
      code = mapOutside(raw, function (c) { return c === ch ? to : null; });
      if (code !== raw) return { line: it.line, code: code, label: 'بدّل «' + ch + '» بـ «' + to + '»' };
    }
    if (t === 'رقم عربي جوه الكود') {
      code = mapOutside(raw, function (c) { return /[٠-٩۰-۹]/.test(c) ? asciiDigit(c) : null; });
      if (code !== raw) return { line: it.line, code: code, label: 'اكتب الأرقام بالإنجليزي' };
    }
    if (t === 'أقواس أو علامات عربية') {
      code = raw.replace(/（/g, '(').replace(/）/g, ')').replace(/［/g, '[').replace(/］/g, ']')
                .replace(/｛/g, '{').replace(/｝/g, '}').replace(/：/g, ':').replace(/＝/g, '=');
      if (code !== raw) return { line: it.line, code: code, label: 'بدّلها بعلامات إنجليزي' };
    }
    if (t === 'مسافات وتاب مختلطين') {
      code = indentOf(raw).replace(/\t/g, '    ') + raw.replace(/^[ \t]*/, '');
      if (code !== raw) return { line: it.line, code: code, label: 'خلي المسافات كلها مسافات' };
    }
    if (t === 'بايثون مافيهوش else if') {
      code = raw.replace(/^(\s*)else\s+if\b/, '$1elif');
      if (code !== raw) return { line: it.line, code: code, label: 'بدّل else if بـ elif' };
    }
    if (t === 'print محتاج أقواس') {
      code = raw.replace(/^(\s*)print\b(.*)$/, function (all, ind, rest) {
        return ind + 'print(' + trimRight(rest.replace(/^\s+/, '')) + ')';
      });
      if (code !== raw) return { line: it.line, code: code, label: 'حط اللي هيتطبع بين قوسين' };
    }
    if (t === 'ناقص نقطتين (:)') {
      code = trimRight(raw);
      if (code.indexOf('#') > 0) {
        code = trimRight(code.slice(0, code.indexOf('#'))) + ':' + code.slice(code.indexOf('#'));
      } else {
        code += ':';
      }
      return { line: it.line, code: code, label: 'حط «:» في آخر السطر' };
    }
    if (t === 'استخدمت = بدل ==') {
      var masked = mask(raw, { q: null });
      var at = findBareAssign(masked);
      if (at >= 0) {
        code = raw.slice(0, at) + '==' + raw.slice(at + 1);
        return { line: it.line, code: code, label: 'بدّل = بـ ==' };
      }
    }
    if (t === 'الدالة ناقصة أقواس') {
      code = raw.replace(/^(\s*def\s+[A-Za-z_]\w*)\s*:/, '$1():');
      if (code !== raw) return { line: it.line, code: code, label: 'زوّد الأقواس بعد اسم الدالة' };
    }
    if (t === 'مفيش مسافة جوه البلوك') {
      var base = '';
      for (var k = it.line - 2; k >= 0; k--) {
        if (isSkippable(lines[k])) continue;
        base = indentOf(lines[k]);
        break;
      }
      code = base + '    ' + raw.replace(/^[ \t]*/, '');
      return { line: it.line, code: code, label: 'زحزح السطر جوه البلوك' };
    }
    if (t === 'زيادة مسافات مش متوقعة' || t === 'المسافات مش مظبوطة') {
      var w = widthOf(indentOf(raw));
      code = prevLessIndent(lines, it.line, w) + raw.replace(/^[ \t]*/, '');
      return { line: it.line, code: code, label: 'رجّع السطر لمستواه الصح' };
    }
    if (t === 'قوس مفتوح ومش مقفول') {
      var add = it.need || '';
      if (!add) return null;
      var last = lines.length - 1;
      while (last > 0 && isSkippable(lines[last])) last--;
      /* لو السطر اللي فتح القوس خلص عند القوس نفسه، يبقى التكميل في آخر الكود */
      var endsOpen = /[([{,:+\-*/%=]$/.test(trimRight(raw));
      var target = endsOpen ? last : it.line - 1;
      return { line: target + 1, code: trimRight(lines[target]) + add, label: 'اقفل القوس الناقص' };
    }
    if (t === 'قوس مقفول مش مفتوح') {
      if (it.need == null) return null;
      code = raw.slice(0, it.need) + raw.slice(it.need + 1);
      return { line: it.line, code: code, label: 'شيل القوس الزيادة' };
    }
    if (t === 'نص طويل (""") مش مقفول') {
      return { line: it.line, code: trimRight(raw) + (it.need || '"""'), label: 'اقفل النص بثلاث علامات' };
    }
    if (t === 'علامة مقارنة مقلوبة') {
      code = raw.replace(/=>/g, '>=').replace(/=</g, '<=');
      if (code !== raw) return { line: it.line, code: code, label: 'صحّح علامة المقارنة' };
    }
    return null;
  }

  /* رقم العمود اللي فيه الغلط (عشان نقوله السطر والعمود) */
  function colFor(it, lines) {
    var raw = lines[it.line - 1];
    if (raw == null || it.col) return null;
    var t = it.title, i;
    if (t === 'علامة تنصيص غريبة') { i = raw.search(/[“”„‟‘’‚‛]/); return i < 0 ? null : [i + 1, 1]; }
    if (t === 'فاصلة أو علامة عربية جوه الكود') { i = raw.search(/[،؛؟]/); return i < 0 ? null : [i + 1, 1]; }
    if (t === 'رقم عربي جوه الكود') { i = raw.search(/[٠-٩۰-۹]/); return i < 0 ? null : [i + 1, 1]; }
    if (t === 'أقواس أو علامات عربية') { i = raw.search(/[（）［］｛｝：＝]/); return i < 0 ? null : [i + 1, 1]; }
    if (t === 'ناقص نقطتين (:)') return [trimRight(raw).length + 1, 0];
    if (t === 'استخدمت = بدل ==') {
      var at = findBareAssign(mask(raw, { q: null }));
      return at < 0 ? null : [at + 1, 1];
    }
    if (t === 'print محتاج أقواس') { i = raw.indexOf('print'); return i < 0 ? null : [i + 1, 5]; }
    if (t === 'بايثون مافيهوش else if') { i = raw.indexOf('else'); return i < 0 ? null : [i + 1, 4]; }
    if (t === 'الدالة ناقصة أقواس') { i = raw.indexOf(':'); return i < 0 ? null : [i + 1, 0]; }
    if (t === 'علامة تنصيص مفتوحة ومش مقفولة') {
      i = raw.lastIndexOf(it.need || '"');
      return i < 0 ? null : [i + 1, 1];
    }
    if (t === 'قوس مقفول مش مفتوح') { return it.need != null ? [it.need + 1, 1] : null; }
    if (t === 'قوس مفتوح ومش مقفول') {
      var msk = mask(raw, { q: null }), stk = [], c2;
      for (i = 0; i < msk.length; i++) {
        c2 = msk.charAt(i);
        if (c2 === '(' || c2 === '[' || c2 === '{') stk.push(i);
        else if (c2 === ')' || c2 === ']' || c2 === '}') stk.pop();
      }
      return stk.length ? [stk[0] + 1, 1] : null;
    }
    if (t === 'مسافات وتاب مختلطين' || t === 'مفيش مسافة جوه البلوك') return [1, 0];
    if (t === 'زيادة مسافات مش متوقعة' || t === 'المسافات مش مظبوطة') { i = raw.search(/[^ \t]/); return i < 0 ? null : [i + 1, 0]; }
    if (t === 'الاسم ده كلمة محجوزة في بايثون' || t === 'return بره دالة') { i = raw.search(/[^ \t]/); return i < 0 ? null : [i + 1, 0]; }
    if (t === 'علامة مقارنة مقلوبة') { i = raw.search(/=>|=</); return i < 0 ? null : [i + 1, 2]; }
    if (t === 'السطر مكمّل ومش مكتمل') return [trimRight(raw).length + 1, 0];
    if (t === 'نص طويل (""") مش مقفول') {
      i = raw.indexOf('"""'); if (i < 0) i = raw.indexOf("'''");
      return i < 0 ? null : [i + 1, 3];
    }
    return null;
  }

  /* «انت كتبت X بدل Y» — صياغة موحّدة لكل غلط، من فرق السطر الغلط والسطر الصح */
  var SAID = {
    'قسمة على صفر': 'انت قسمت على صفر',
    'العنصر مش موجود': 'انت طلبت عنصر برقم أكبر من اللي في الليستة',
    'المفتاح مش موجود': 'انت طلبت مفتاح مش موجود في الديكشنري',
    'نوع البيانات غلط': 'انت استخدمت نوع بيانات في مكان نوع تاني',
    'قيمة غلط': 'انت مرّرت قيمة مش مناسبة',
    'الحاجة دي مافيهاش الخاصية': 'انت استخدمت خاصية مش موجودة في النوع ده',
    'اسم مش موجود': 'انت استخدمت اسم مش موجود',
    'المكتبة مش موجودة': 'انت استوردت مكتبة مش موجودة في المتصفح',
    'دالة بتنادي نفسها بلا توقف': 'الدالة بتلف على نفسها من غير شرط توقف',
    'البلوك فاضي': 'انت فتحت بلوك ومكتبتش جواه حاجة',
    'الاسم ده كلمة محجوزة في بايثون': 'انت استخدمت كلمة من كلمات بايثون كاسم متغير',
    'return بره دالة': 'انت كتبت return بره دالة',
    'السطر مكمّل ومش مكتمل': 'انت وقفت السطر عند علامة ومكملتوش',
    'قوس مقفول مش مفتوح': 'انت قفلت قوس مش مفتوح',
    'مفيش مسافة جوه البلوك': 'انت نسيت الزحزحة جوه البلوك',
    'زيادة مسافات مش متوقعة': 'انت زودت زحزحة مش متوقعة',
    'المسافات مش مظبوطة': 'انت كتبت مسافات مش مظبوطة',
    'مسافات وتاب مختلطين': 'انت خلطت تاب ومسافات في أول السطر',
    'نص طويل (""") مش مقفول': 'انت نسيت تقفل النص الطويل'
  };

  function wordAround(s, i, j) {
    var st = i, en = j;
    while (st > 0 && /[A-Za-z0-9_]/.test(s.charAt(st - 1))) st--;
    while (en < s.length && /[A-Za-z0-9_]/.test(s.charAt(en))) en++;
    return s.slice(st, en);
  }

  function saidFor(info, lines) {
    if (info.said) return info.said;
    var raw = lines[(info.line || 1) - 1];
    if (raw == null) return '';
    if (info.fix && info.fix.code != null && info.fix.line === info.line) {
      var a = raw, b = info.fix.code, i = 0, la = a.length, lb = b.length, ja, jb;
      if (b === '# ' + a && SAID[info.title]) return SAID[info.title];
      while (i < la && i < lb && a.charAt(i) === b.charAt(i)) i++;
      ja = la - 1; jb = lb - 1;
      while (ja >= i && jb >= i && a.charAt(ja) === b.charAt(jb)) { ja--; jb--; }
      var wrote = a.slice(i, ja + 1), want = b.slice(i, jb + 1);
      var probe = (wrote + want).replace(/\s+/g, '');
      if (probe && /[A-Za-z0-9_]/.test(probe.charAt(0))) {
        var wa = wordAround(a, i, ja + 1), wb = wordAround(b, i, jb + 1);
        if (wa && wb && wa.replace(/\s/g, '') !== wb.replace(/\s/g, '')) { wrote = wa; want = wb; }
      } else if ((a.charAt(i) === '[' || a.charAt(i) === '.') && i > 0) {
        var st3 = i;
        while (st3 > 0 && /[A-Za-z0-9_]/.test(a.charAt(st3 - 1))) st3--;
        if (st3 < i) { wrote = a.slice(st3, ja + 1); want = b.slice(st3, jb + 1); }
      }
      wrote = wrote.replace(/^\s+/, '').replace(/\s+$/, '');
      want = want.replace(/^\s+/, '').replace(/\s+$/, '');
      if (!wrote && want) {
        var ch0 = want.charAt(0);
        var same = want.split('').every(function (c) { return c === ch0; });
        if (same && a.charAt(i - 1) === ch0) return 'انت كتبت «' + ch0 + '» بدل «' + (want.length > 1 ? want : ch0 + ch0) + '»';
        return want.length > 1 && same ? 'انت نسيت «' + ch0 + '» تانية (لازم «' + want + '»)' : 'انت نسيت «' + want + '»';
      }
      if (wrote && !want) return 'انت زودت «' + wrote + '»';
      if (wrote && want) return 'انت كتبت «' + wrote + '» بدل «' + want + '»';
    }
    if (info.col && info.span && raw) {
      var w = raw.slice(info.col - 1, info.col - 1 + info.span);
      if (w && SAID[info.title]) return SAID[info.title] + ' («' + w + '»)';
    }
    if (SAID[info.title]) return SAID[info.title];
    return '';
  }

  function attachFixes(issues, lines) {
    for (var i = 0; i < issues.length; i++) {
      var c = colFor(issues[i], lines);
      if (c) { issues[i].col = c[0]; issues[i].span = c[1]; }
      if (!issues[i].fix) {
        var f = fixFor(issues[i], lines);
        if (f) { issues[i].fix = f; issues[i].fixLabel = f.label; }
      }
      var s = saidFor(issues[i], lines);
      if (s) issues[i].said = s;
    }
    return issues;
  }

  /* ================= شرح غلطة الحروف ================= */
  /* مقارنة الكلمة اللي اتكتبت بالكلمة الصح وبترجّع العمليات حرف حرف */
  function diffOps(a, b) {
    var m = a.length, n = b.length, d = [], i, j;
    for (i = 0; i <= m; i++) { d[i] = []; d[i][0] = i; }
    for (j = 0; j <= n; j++) d[0][j] = j;
    for (i = 1; i <= m; i++) {
      for (j = 1; j <= n; j++) {
        d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
    }
    var ops = [];
    i = m; j = n;
    while (i > 0 || j > 0) {
      if (i > 0 && j > 0 && a.charAt(i - 1) === b.charAt(j - 1) && d[i][j] === d[i - 1][j - 1]) { i--; j--; continue; }
      if (i > 0 && j > 0 && d[i][j] === d[i - 1][j - 1] + 1) { ops.push({ op: 'sub', from: a.charAt(i - 1), to: b.charAt(j - 1) }); i--; j--; continue; }
      if (j > 0 && d[i][j] === d[i][j - 1] + 1) { ops.push({ op: 'ins', ch: b.charAt(j - 1) }); j--; continue; }
      if (i > 0 && d[i][j] === d[i - 1][j] + 1) { ops.push({ op: 'del', ch: a.charAt(i - 1) }); i--; continue; }
      break;
    }
    return ops.reverse();
  }

  /* شرح الغلطة بالمصري: «ناقص حرف n» ، «الحرفين مكان بعض» ، «حرف زيادة» */
  function editScript(a, b) {
    a = String(a || ''); b = String(b || '');
    if (!a || !b || a === b) return '';
    if (a.length === b.length) {
      var diffs = [], i;
      for (i = 0; i < a.length; i++) if (a.charAt(i) !== b.charAt(i)) diffs.push(i);
      if (diffs.length === 2 && diffs[1] === diffs[0] + 1 &&
          a.charAt(diffs[0]) === b.charAt(diffs[1]) && a.charAt(diffs[1]) === b.charAt(diffs[0])) {
        return 'الحرفين «' + a.charAt(diffs[0]) + '» و«' + a.charAt(diffs[1]) + '» مكان بعض';
      }
    }
    var ops = diffOps(a, b);
    if (!ops.length) return '';
    if (ops.length === 1) {
      var o = ops[0];
      if (o.op === 'ins') return 'ناقص حرف «' + o.ch + '»';
      if (o.op === 'del') return 'فيه حرف زيادة «' + o.ch + '»';
      if (o.op === 'sub') return 'الحرف «' + o.from + '» مكتوب مكان «' + o.to + '»';
    }
    if (ops.length === 2 && ops[0].op === 'ins' && ops[1].op === 'ins') {
      return 'ناقص حرفين «' + ops[0].ch + ops[1].ch + '»';
    }
    if (ops.length === 2 && ops[0].op === 'del' && ops[1].op === 'del') {
      return 'فيه حرفين زيادة «' + ops[0].ch + ops[1].ch + '»';
    }
    return 'الكلمة فيها ' + ar(ops.length) + ' حروف غلط';
  }

  /* الأسماء اللي الكود نفسه بيعرّفها (عشان نقول للمستخدم: أنت عرّفتها بعد كده) */
  function definedNames(lines, upto) {
    var out = {}, i, m, re = /^([A-Za-z_]\w*)\s*(?:=[^=]|[-+*\/%]?=)/, dre = /^def\s+([A-Za-z_]\w*)/,
      cre = /^class\s+([A-Za-z_]\w*)/,
      fre = /^for\s+([A-Za-z_]\w*)/, im = /^import\s+([A-Za-z_][\w.]*)/, fm = /^from\s+([A-Za-z_][\w.]*)/;
    for (i = 0; i < lines.length; i++) {
      if (upto != null && i + 1 > upto) break;
      var s = lines[i].replace(/^\s+/, '');
      var multi = /^([A-Za-z_]\w*(?:\s*,\s*[A-Za-z_]\w*)+)\s*=(?!=)/.exec(s);
      if (multi) {
        multi[1].split(',').forEach(function (t) { out[t.trim()] = i + 1; });
        continue;
      }
      if ((m = re.exec(s)) || (m = dre.exec(s)) || (m = cre.exec(s)) || (m = fre.exec(s))) out[m[1]] = i + 1;
      else if ((m = im.exec(s)) || (m = fm.exec(s))) out[m[1].split('.')[0]] = i + 1;
    }
    return out;
  }

  /* ================= فحص الكود قبل التشغيل ================= */
  function analyze(code) {
    var lines = toLines(code);
    var issues = [];
    var st = { q: null };
    var brackets = [];          // {ch, line, col}
    var depth = 0;
    var prev = null;            // آخر سطر معنوي
    var stack = [0];            // مستويات المسافات المفتوحة
    var pendingHeader = null;   // هيدر بلوك مفتوح على أكتر من سطر
    var i;
    var defsAll = definedNames(lines, null);
    var knownPool = BUILTINS.concat(KW).concat(Object.keys(defsAll));

    function push(o) {
      o.line = o.line || 1;
      issues.push(o);
    }

    for (i = 0; i < lines.length; i++) {
      var raw = lines[i], n = i + 1;
      var startDepth = depth;
      var q0 = st.q;
      var codeOnly = mask(raw, st);
      if (!q0 && st.q) st.at = n;
      var ind = indentOf(raw);
      var trimmed = codeOnly.replace(/^\s+/, '');
      var stripped = trimmed.replace(/\s+$/, '');

      /* --- نص مفتوح لآخر السطر --- */
      if (st.q && st.q.length === 1) {
        push({
          line: n, kind: 'syntax', ar: 'SyntaxError', title: 'علامة تنصيص مفتوحة ومش مقفولة',
          why: 'في السطر ' + ar(n) + ' فتحت علامة تنصيص ' + st.q + ' ومقفلتهاش، فبايثون فاكر إن كل اللي بعدها جوه النص.',
          hint: 'اقفل النص بنفس العلامة ' + st.q + ' في آخر السطر ' + ar(n) + '. لو جوه النص علامة زيها، حط قبلها \\ .',
          need: st.q
        });
        st.q = null;
      }
      if (st.q && st.q.length === 3) {
        // نص طويل (""" ) ممكن يكمل لسطر تاني — مش غلط
      }

      /* --- علامات ترقيم عربية جوه الكود --- */
      var arPunct = /[،؛؟]/.exec(trimmed);
      if (arPunct) {
        push({
          line: n, kind: 'syntax', ar: 'SyntaxError', title: 'فاصلة أو علامة عربية جوه الكود',
          why: 'في السطر ' + ar(n) + ' فيه علامة «' + arPunct[0] + '» عربية. بايثون بيفهم الفاصلة الإنجليزية , بس.',
          hint: 'بدّل «' + arPunct[0] + '» بالعلامة الإنجليزية المناسبة: الفاصلة , أو الفاصلة المنقوطة ;.',
          need: arPunct[0]
        });
      }
      var widePunct = /[（）［］｛｝：＝]/.exec(trimmed);
      if (widePunct) {
        push({
          line: n, kind: 'syntax', ar: 'SyntaxError', title: 'أقواس أو علامات عربية',
          why: 'في السطر ' + ar(n) + ' فيه علامة «' + widePunct[0] + '» من كيبورد عربي أو صيني. بايثون بيفهم الأقواس الإنجليزية ( ) و[ ] و{ } بس.',
          hint: 'بدّل «' + widePunct[0] + '» بالعلامة الإنجليزية اللي زيها، وخلي كيبوردك على الإنجليزي وإنت بتكتب كود.',
          need: widePunct[0]
        });
      }
      var arDigit = /[٠-٩۰-۹]/.exec(trimmed);
      if (arDigit) {
        push({
          line: n, kind: 'syntax', ar: 'SyntaxError', title: 'رقم عربي جوه الكود',
          why: 'في السطر ' + ar(n) + ' فيه رقم «' + arDigit[0] + '» مكتوب بالأرقام العربية. بايثون بيفهم الأرقام الإنجليزية 0-9 بس.',
          hint: 'اكتب الرقم بالإنجليزي: ' + arDigit[0].replace(/[٠-٩]/, function (d) { return String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)); }).replace(/[۰-۹]/, function (d) { return String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)); }) + '.'
        });
      }
      var smartQ = /[“”‘’]/.exec(trimmed);
      if (smartQ) {
        push({
          line: n, kind: 'syntax', ar: 'SyntaxError', title: 'علامة تنصيص غريبة',
          why: 'في السطر ' + ar(n) + ' علامة تنصيص «' + smartQ[0] + '» شكلها من وورد أو واتساب، وبايثون مش بيعرفها.',
          hint: 'بدّلها بعلامة تنصيص عادية " أو \' من الكيبورد الإنجليزي.'
        });
      }

      /* --- مسافات ومسافات بادئة --- */
      if (!isSkippable(raw) && /[ \t]/.test(ind) && / /.test(ind) && /\t/.test(ind)) {
        push({
          line: n, kind: 'indent', ar: 'IndentationError', title: 'مسافات وتاب مختلطين',
          why: 'في السطر ' + ar(n) + ' المسافة البادئة فيها مسافات وتاب مع بعض، وبايثون بيتلخبط لما يعدّهم.',
          hint: 'استخدم تاب واحد أو ٤ مسافات، ونفس الحاجة في كل الكود.'
        });
      }

      /* --- أقواس --- */
      for (var k = 0; k < codeOnly.length; k++) {
        var ch = codeOnly.charAt(k);
        if (ch === '(' || ch === '[' || ch === '{') { brackets.push({ ch: ch, line: n, col: k }); depth++; }
        else if (ch === ')' || ch === ']' || ch === '}') {
          var open = brackets.pop();
          depth = Math.max(0, depth - 1);
          var want = ch === ')' ? '(' : (ch === ']' ? '[' : '{');
          if (!open || open.ch !== want) {
            push({
              line: n, kind: 'syntax', ar: 'SyntaxError', title: 'قوس مقفول مش مفتوح',
              why: 'في السطر ' + ar(n) + ' فيه قوس مقفول ' + ch + ' من غير قوس مفتوح زييه قبله.',
              hint: 'شوف الأقواس في السطر ده: كل قوس مقفول لازم يكون قبله قوس مفتوح من نفس النوع ( ) أو [ ] أو { }.',
              need: k,
              demo: 'print("مرحبا")   # قوس مفتوح وقوس مقفول'
            });
            brackets = [];
            depth = 0;
          }
        }
      }

      /* --- كلام مش مفهوم: else if --- */
      if (/^else\s+if\b/.test(stripped)) {
        push({
          line: n, kind: 'syntax', ar: 'SyntaxError', title: 'بايثون مافيهوش else if',
          why: 'في السطر ' + ar(n) + ' كتبت else if، وبايثون عنده كلمة واحدة للاتنين: elif.',
          hint: 'استبدل «else if» بـ «elif» في نفس السطر.'
        });
      }

      /* --- print من غير أقواس --- */
      if (/^print\b/.test(stripped) && !/^print\s*\(/.test(stripped)) {
        push({
          line: n, kind: 'syntax', ar: 'SyntaxError', title: 'print محتاج أقواس',
          why: 'في السطر ' + ar(n) + ' الـ print مكتوب من غير أقواس. في بايثون 3 الـ print دالة، لازم اللي عايز تطبعه يكون بين قوسين.',
          hint: 'خليها print( ... ) وحط اللي عايز يظهر جوه الأقواس. مثال الشكل: print("أهلاً")'
        });
      }

      /* --- نقطتين بعد الهيدر + = بدل == --- */
      var kwName = /^(class|def|return|import|for|while|if|else|elif|try|except|finally|with|lambda|pass|break|continue|global|del|assert|yield|from|as|in|is|not|and|or)\s*=/.exec(stripped);
      var isHeader = KEYWORD.test(stripped) && startDepth === 0 && !kwName;
      if (isHeader && depth > 0) {
        pendingHeader = pendingHeader || { line: n, text: stripped };
      } else if (pendingHeader) {
        pendingHeader.text += ' ' + stripped;
      }

      if (isHeader) {
        var colon = -1;
        for (var c2 = 0; c2 < stripped.length; c2++) if (stripped.charAt(c2) === ':') { colon = c2; break; }
        if (depth === 0 && colon < 0) {
          var kw = (KEYWORD.exec(stripped) || [])[1] || 'الشرط';
          push({
            line: n, kind: 'syntax', ar: 'SyntaxError', title: 'ناقص نقطتين (:)',
            why: 'السطر ' + ar(n) + ' فيه «' + kw + '» ومفيش «:» في آخره. النقطتين هما اللي بيقولوا لبايثون إن اللي بعديهم جوه البلوك.',
            hint: 'حط «:» في آخر السطر ' + ar(n) + ' بالظبط، من غير أي حاجة بعدها غير تعليق.'
          });
        }
        if (/^(if|elif|while)\b/.test(stripped)) {
          var cond = colon >= 0 ? stripped.slice(0, colon) : stripped;
          var at = findBareAssign(cond);
          if (at >= 0 && !/=>|=</.test(cond)) {
            push({
              line: n, kind: 'syntax', ar: 'SyntaxError', title: 'استخدمت = بدل ==',
              why: 'في السطر ' + ar(n) + ' الشرط مكتوب بـ «=». العلامة «=» معناها «خزّن القيمة»، والعلامة «==» معناها «هل ده يساوي ده؟».',
              hint: 'بدّل «=» في الشرط بـ «==» (علامتين).'
            });
          }
        }
      }

      /* --- دالة من غير أقواس --- */
      if (/^def\s+[A-Za-z_]\w*\s*:/.test(stripped)) {
        push({
          line: n, kind: 'syntax', ar: 'SyntaxError', title: 'الدالة ناقصة أقواس',
          why: 'في السطر ' + ar(n) + ' كتبت اسم الدالة على طول قبل النقطتين. بايثون عايز الأقواس حتى لو مافيش باراميتر.',
          hint: 'خليها def الاسم(): — أقواس فاضية بعد اسم الدالة.'
        });
      }

      /* --- المسافات البادئة --- */
      if (!isSkippable(raw) && startDepth === 0) {
        var w = widthOf(ind);
        var top = stack[stack.length - 1];
        if (prev && prev.opens) {
          if (w <= prev.indent) {
            push({
              line: n, kind: 'indent', ar: 'IndentationError', title: 'مفيش مسافة جوه البلوك',
              why: 'السطر ' + ar(prev.line) + ' بيفتح بلوك (بآخره «:»)، فالسطر ' + ar(n) + ' لازم يكون مزحزح لليمين جواه. دلوقتي الاتنين على نفس المستوى.',
              hint: 'اعمل مسافة بادئة (Tab أو ٤ مسافات) في أول السطر ' + ar(n) + '، وكمان في كل سطر جوه البلوك.'
            });
          } else {
            stack.push(w);
          }
        } else if (w > top) {
          push({
            line: n, kind: 'indent', ar: 'IndentationError', title: 'زيادة مسافات مش متوقعة',
            why: 'السطر ' + ar(n) + ' مزحزح لليمين من غير سبب — اللي قبله مش فاتح بلوك.',
            hint: 'شيل المسافات الزيادة من أول السطر ' + ar(n) + '، وخليه على نفس مستوى السطور اللي حواليه.'
          });
        } else if (w < top) {
          while (stack.length > 1 && stack[stack.length - 1] > w) stack.pop();
          if (stack[stack.length - 1] !== w) {
            push({
              line: n, kind: 'indent', ar: 'IndentationError', title: 'المسافات مش مظبوطة',
              why: 'السطر ' + ar(n) + ' راجع لمسافة مش موجودة في أي بلوك قبله. بايثون بيقارن المسافات بالظبط.',
              hint: 'خلي المسافة البادئة في السطر ' + ar(n) + ' زي مسافة سطر تاني على نفس المستوى بالظبط (نفس عدد المسافات).'
            });
            stack.push(w);
          }
        }
        prev = { line: n, indent: w, opens: /:\s*$/.test(stripped) };
      } else if (!isSkippable(raw)) {
        // سطر مكمّل لبلوك على أكتر من سطر
        prev = prev || { line: n, indent: widthOf(ind), opens: false };
        prev.opens = /:\s*$/.test(stripped) || prev.opens;
      }

      /* --- اسم دالة مكتوب غلط: prit بدل print --- */
      var callRe = /([A-Za-z_]\w*)\s*\(/g, cm;
      while ((cm = callRe.exec(codeOnly))) {
        var cn = cm[1];
        if (KW_SET[cn] || BI_SET[cn] || defsAll[cn]) continue;
        if (cm.index > 0 && codeOnly.charAt(cm.index - 1) === '.') continue;
        var nearName = closest(cn, knownPool);
        if (!nearName) continue;
        var at0 = cm.index;
        var es = editScript(cn, nearName);
        push({
          line: n, kind: 'syntax', ar: 'NameError', title: 'اسم الدالة أو الأمر غلط',
          col: at0 + 1, span: cn.length,
          why: 'في السطر ' + ar(n) + ' عمود ' + ar(at0 + 1) + ' كتبت «' + cn + '»، وبايثون مافيهوش حاجة اسمها كده. ' +
            (es ? 'الغلط في الكلمة: ' + es + '، والصح «' + nearName + '».' : 'أقرب اسم صح هو «' + nearName + '».'),
          hint: 'بدّل «' + cn + '» بـ «' + nearName + '».',
          fix: {
            line: n,
            code: raw.slice(0, at0) + nearName + raw.slice(at0 + cn.length),
            label: 'بدّل «' + cn + '» بـ «' + nearName + '»'
          }
        });
      }

      /* --- كلمة في أول السطر مكتوبة غلط: whlie بدل while --- */
      var firstWord = /^([A-Za-z_]\w*)/.exec(stripped);
      if (firstWord) {
        var fw = firstWord[1];
        var isCallWord = /^[A-Za-z_]\w*\s*\(/.test(stripped);
        var hasAssign = findBareAssign(mask(raw, { q: null })) >= 0;
        if (!isCallWord && !hasAssign && !KW_SET[fw] && !BI_SET[fw] && !defsAll[fw]) {
          var fwNear = closest(fw, KW.concat(BUILTINS));
          if (fwNear) {
            var fwAt = raw.indexOf(fw);
            var fwEs = editScript(fw, fwNear);
            push({
              line: n, kind: 'syntax', ar: 'SyntaxError', title: 'الكلمة الأولى في السطر غلط',
              col: fwAt + 1, span: fw.length,
              why: 'في السطر ' + ar(n) + ' عمود ' + ar(fwAt + 1) + ' السطر بيبدأ بـ «' + fw + '»، وبايثون مش عارف الكلمة دي. ' +
                (fwEs ? 'الغلط في الكلمة: ' + fwEs + '، والصح «' + fwNear + '».' : 'أقرب كلمة صح هي «' + fwNear + '».'),
              hint: 'بدّل «' + fw + '» بـ «' + fwNear + '».',
              fix: {
                line: n,
                code: raw.slice(0, fwAt) + fwNear + raw.slice(fwAt + fw.length),
                label: 'بدّل «' + fw + '» بـ «' + fwNear + '»'
              }
            });
          }
        }
      }

      /* --- كلمة محجوزة استخدمتها كاسم --- */
      if (kwName) {
        push({
          line: n, kind: 'syntax', ar: 'SyntaxError', title: 'الاسم ده كلمة محجوزة في بايثون',
          why: 'في السطر ' + ar(n) + ' بتستخدم «' + kwName[1] + '» كاسم متغير، وهي كلمة من كلمات بايثون نفسها.',
          hint: 'غيّر الاسم لحاجة تانية زي my_' + kwName[1] + ' أو قيمة_' + kwName[1] + '.',
          demo: kwName[1] === 'class' ? 'my_class = 5   # بدل class\nprint(my_class)' : 'my_' + kwName[1] + ' = 5   # بدل ' + kwName[1]
        });
      }

      /* --- return بره دالة --- */
      if (/^return\b/.test(stripped) && startDepth === 0) {
        var inFunc = false;
        for (var f2 = n - 2; f2 >= 0; f2--) {
          if (isSkippable(lines[f2])) continue;
          if (widthOf(indentOf(lines[f2])) < widthOf(ind) && /^\s*(async\s+)?def\b/.test(lines[f2])) {
            inFunc = true;
            break;
          }
        }
        if (!inFunc) {
          push({
            line: n, kind: 'syntax', ar: 'SyntaxError', title: 'return بره دالة',
            why: 'في السطر ' + ar(n) + ' فيه return ومفيش دالة (def) حواليها. return بيرجّع قيمة من دالة بس.',
            hint: 'حط الكود جوه دالة: def الاسم(): وبعدين return، أو استخدم print لو عايز تعرض القيمة.',
            demo: 'def get_number():\n    return 5\n\nprint(get_number())'
          });
        }
      }

      /* --- السطر بيكمّل ومفيش حاجة بعده --- */
      if (!st.q && depth === 0) {
        var tail = stripped.replace(/\s+$/, '');
        if (/(\+|-|\*|\/|%|==|!=|<=|>=|,|=|\band|\bor|\bnot|\bin|\bis)$/.test(tail) && !/:$/.test(tail)) {
          push({
            line: n, kind: 'syntax', ar: 'SyntaxError', title: 'السطر مكمّل ومش مكتمل',
            why: 'السطر ' + ar(n) + ' واقف عند «' + (/([+\-*\/%==!=<>,]|\b\w+)$/.exec(tail) || [''])[0] + '» ومفيش بعده حاجة، فبايثون مش عارف يكمّل العملية.',
            hint: 'كمّل السطر: حط القيمة أو النص اللي بعد العلامة، أو شيل العلامة من آخره.',
            demo: 'total = 5 + 3   # السطر لازم يخلص بقيمة'
          });
        }
      }

      /* --- علامة مقارنة مقلوبة --- */
      if (/=>|=</.test(trimmed)) {
        push({
          line: n, kind: 'syntax', ar: 'SyntaxError', title: 'علامة مقارنة مقلوبة',
          why: 'في السطر ' + ar(n) + ' فيه «=>» أو «=<». بايثون عايز العلامتين بترتيب معين: >= أو <=.',
          hint: 'لو عايز «أكبر من أو يساوي» اكتب >= ، ولو «أصغر من أو يساوي» اكتب <=.'
        });
      }
    }

    /* --- أقواس فضلت مفتوحة لآخر الكود --- */
    if (brackets.length) {
      var first = brackets[0];
      var closers = '';
      for (var b2 = brackets.length - 1; b2 >= 0; b2--) {
        closers += brackets[b2].ch === '(' ? ')' : (brackets[b2].ch === '[' ? ']' : '}');
      }
      push({
        line: first.line, kind: 'syntax', ar: 'SyntaxError', title: 'قوس مفتوح ومش مقفول',
        why: 'في السطر ' + ar(first.line) + ' فتحت قوس ' + first.ch + ' ومقفلتهوش لآخر الكود. بايثون بيفضل يقرا لحد ما يلاقاه.',
        hint: 'اقفل القوس في نفس السطر ' + ar(first.line) + '، أو في آخر السطر اللي الكلام بيكمل فيه.',
        need: closers
      });
    }

    /* --- نص طويل (""") فضل مفتوح لآخر الكود --- */
    if (st.q && st.q.length === 3) {
      push({
        line: st.at || lines.length, kind: 'syntax', ar: 'SyntaxError', title: 'نص طويل (""") مش مقفول',
        why: 'فتحت نص بثلاث علامات تنصيص ' + st.q + ' ومقفلتهوش لآخر الكود، فبايثون فاكر إن كل اللي بعده جوه النص.',
        hint: 'اقفل النص بنفس الثلاث علامات ' + st.q + ' في آخر سطر منه.',
        need: st.q
      });
    }

    /* --- السطر اللي قبله بلوك مفتوح وآخر الكود خلص من غير جسم --- */
    var lastReal = lines.length - 1;
    while (lastReal >= 0 && isSkippable(lines[lastReal])) lastReal--;
    if (lastReal >= 0) {
      var lastMasked = mask(lines[lastReal], { q: null }).replace(/\s+$/, '');
      if (/:\s*(#.*)?$/.test(lastMasked) && !/^\)/.test(lastMasked)) {
        push({
          line: lastReal + 1, kind: 'indent', ar: 'IndentationError', title: 'البلوك فاضي',
          why: 'السطر ' + ar(lastReal + 1) + ' بيفتح بلوك (بآخره «:») ومفيش بعده أي سطر جواه.',
          hint: 'اكتب السطر اللي جوه البلوك مزحزح لليمين، ولو مش عايز تكتب حاجة دلوقتي اكتب pass.',
          demo: 'if True:\n    pass   # بلوك فاضي مؤقت'
        });
      }
    }

    issues.sort(function (a, b) { return a.line - b.line; });
    attachFixes(issues, lines);
    return issues;
  }

  /* ================= ترجمة رسالة بايثون نفسها ================= */
  function typeName(t) {
    var m = {
      SyntaxError: 'خطأ في الكتابة', IndentationError: 'خطأ في المسافات', TabError: 'خطأ في المسافات',
      NameError: 'اسم مش موجود', TypeError: 'نوع البيانات غلط', ValueError: 'قيمة غلط',
      IndexError: 'العنصر مش موجود', KeyError: 'المفتاح مش موجود', ZeroDivisionError: 'قسمة على صفر',
      AttributeError: 'الحاجة دي مافيهاش الخاصية', RecursionError: 'دالة بتنادي نفسها بلا توقف',
      ImportError: 'المكتبة مش موجودة', ModuleNotFoundError: 'المكتبة مش موجودة',
      OverflowError: 'رقم أكبر من اللازم', RuntimeError: 'الكود مش عارف يكمّل'
    };
    return m[t] || t;
  }

  function explainCore(err, code) {
    var lines = toLines(code);
    var type = err && err.name ? err.name : 'Error';
    var msg = (err && err.message) || '';
    var line = (err && err.line) || 0;
    var m;
    var base = { line: line, ar: type, title: typeName(type), why: '', hint: '' };

    /* أخطاء الكتابة: الفحص بتاعنا أدق بكتير من رسالة المحرّك */
    if (type === 'SyntaxError' || type === 'IndentationError' || type === 'TabError') {
      var issues = analyze(code);
      if (issues.length) {
        var pick = issues[0];
        for (var i = 0; i < issues.length; i++) {
          if (issues[i].line <= line) pick = issues[i];
        }
        return pick;
      }
      return {
        line: line || 1, ar: type, title: typeName(type),
        why: 'بايثون مش فاهم حاجة في السطر ' + ar(line || 1) + '، بس ماقالش إيه هي بالظبط.',
        hint: 'بصّ على السطر ' + ar(line || 1) + ': النقطتين (:) في آخر أي if أو for أو def، والأقواس المقفولة، وعلامات التنصيص، والمسافات في أول السطر.'
      };
    }

    if (type === 'NameError') {
      m = /name '([^']+)' is not defined/.exec(msg);
      var nm = m ? m[1] : '';
      var defs = definedNames(lines, line);
      var known = BUILTINS.concat(Object.keys(defs));
      var near = closest(nm, known);
      var later = defs[nm] && defs[nm] > line ? defs[nm] : 0;
      if (later) {
        base.why = 'الاسم «' + nm + '» مستخدم في السطر ' + ar(line) + ' قبل ما تعرّفه. بايثون بيقرا من فوق لتحت، فالسطر ' + ar(later) + ' لسه مجاش.';
        base.hint = 'انقل السطر ' + ar(later) + ' (اللي فيه ' + nm + ') فوق السطر ' + ar(line) + '، أو اكتب الكود اللي بيستخدمه بعد ما تعرّفه.';
        return base;
      }
      if (near) {
        base.why = 'مفيش حاجة اسمها «' + nm + '» في الكود. أقرب اسم موجود هو «' + near + '».';
        base.hint = 'غالبًا ده غلط كتابة: بدّل «' + nm + '» بـ «' + near + '».';
        return base;
      }
      if (/^(true|false|none|null)$/i.test(nm)) {
        base.why = 'في بايثون القيم دي بحرف كبير في الأول: True و False و None.';
        base.hint = 'اكتبها True أو False أو None بحرف كبير.';
        return base;
      }
      base.why = 'بايثون وصل لاسم «' + nm + '» في السطر ' + ar(line) + ' ومش لاقيه: مافيش متغير ولا دالة اتعملت بالاسم ده قبله.';
      base.hint = 'اتأكد من الاسم (حروف كبيرة/صغيرة بتفرق)، أو عرّف المتغير قبل استخدامه: ' + nm + ' = ... في سطر فوق. لو جاي من input()، خزّنه في متغير الأول.';
      return base;
    }

    if (type === 'TypeError') {
      m = /cannot concatenate '(\w+)' and '(\w+)' objects/.exec(msg) || /unsupported operand type\(s\) for [^:]+: '(\w+)' and '(\w+)'/.exec(msg);
      if (m) {
        var ta = m[1], tb = m[2];
        var isNum = function (t) { return t === 'int' || t === 'float' || t === 'long'; };
        base.why = 'في السطر ' + ar(line) + ' بتحاول تجمع حاجتين مش من نفس النوع: ' + ta + ' مع ' + tb + '. بايثون مش بيجمع نص مع رقم لوحده.';
        base.hint = isNum(ta) && !isNum(tb)
          ? 'لو عايز الرقم يبقى جزء من النص، حوّله: str(القيمة) أو اكتب النص بـ f"...".'
          : (!isNum(ta) && isNum(tb)
            ? 'لو النص فيه رقم، حوّله لرقم الأول: int(النص) أو float(النص)، وبعدين اجمع.'
            : 'اتأكد إن الاتنين من نفس النوع، أو حوّل واحد منهم بالدالة المناسبة: str() للنص و int() للرقم.');
        return base;
      }
      m = /object of type '(\w+)' has no len\(\)/.exec(msg);
      if (m) {
        base.why = 'الـ len() بتشتغل على حاجة ليها طول (نص أو ليستة أو ديكشنري)، والسطر ' + ar(line) + ' بيدّيها ' + m[1] + '.';
        base.hint = 'لو عايز عدد الأرقام استخدم len([...]) على ليستة، أو حوّل القيمة لنص بـ str() الأول.';
        return base;
      }
      m = /'(\w+)' object is not callable/.exec(msg);
      if (m) {
        base.why = 'في السطر ' + ar(line) + ' بتحط أقواس بعد حاجة مش دالة (نوعها ' + m[1] + ')، فبايثون فاكرك بتناديها.';
        base.hint = 'شيل الأقواس لو مش عايز تنادي حاجة، أو اتأكد إن الاسم ده فعلاً دالة بتعملها def.';
        return base;
      }
      m = /(\w+)\(\) missing (\d+) required argument:? ?(\w+)?/.exec(msg);
      if (m) {
        base.why = 'الدالة «' + m[1] + '» مستنية ' + ar(m[2]) + ' باراميتر' + (m[3] ? ' («' + m[3] + '»)' : '') + '، والسطر ' + ar(line) + ' بيناديها من غيرهم.';
        base.hint = 'زوّد القيمة الناقصة جوه الأقواس وقت النداء: ' + m[1] + '(' + (m[3] || '...') + '=قيمة).';
        return base;
      }
      m = /list indices must be integers or slices, not (\w+)/.exec(msg);
      if (m) {
        base.why = 'بتاخد عنصر من ليستة برقم مش رقم — كتبت ' + m[1] + '. العناصر بتتاخد برقم صحيح يبدأ من ٠.';
        base.hint = 'استخدم رقم: a[0] للعنصر الأول. لو جاي من input() حوّله: int(input()).';
        return base;
      }
      m = /takes (\d+) positional arguments? but (\d+) (?:was|were) given/.exec(msg);
      if (m) {
        base.why = 'الدالة بتاخد ' + ar(m[1]) + ' باراميتر وإنت باعت ' + ar(m[2]) + ' في السطر ' + ar(line) + '.';
        base.hint = 'عدّل عدد القيم اللي بين الأقواس وقت النداء، أو زوّد باراميتر في تعريف الدالة.';
        return base;
      }
      base.why = 'في السطر ' + ar(line) + ' فيه حاجة معمولة على نوع بيانات غلط: ' + msg + '.';
      base.hint = 'اطبع القيمة اللي في السطر ده بـ print() وشوف نوعها، أو استخدم type() عشان تعرف هي إيه. غالبًا محتاج تحويل: int() أو str().';
      return base;
    }

    if (type === 'ValueError') {
      m = /invalid literal for int\(\) with base 10: '([^']*)'/.exec(msg);
      if (m) {
        var v = m[1];
        base.why = v === ''
          ? 'في السطر ' + ar(line) + ' بتحوّل نص فاضي لرقم بـ int()، وده مش ممكن — غالبًا المستخدم كتب ولا حاجة في input().'
          : 'في السطر ' + ar(line) + ' بتحوّل «' + v + '» لرقم بـ int()، وده مش رقم.';
        base.hint = v === ''
          ? 'اتأكد إن فيه قيمة جاية من input() الأول، ولو المستخدم ممكن يكتب حاجة مش رقم، افحصها قبل التحويل.'
          : 'لو القيمة جاية من input() فهي نص: خلي التحويل int(input()) بس لازم المستخدم يكتب رقم. لو فيها كسور استخدم float().';
        return base;
      }
      m = /could not convert string to float: '([^']*)'/.exec(msg);
      if (m) {
        base.why = 'في السطر ' + ar(line) + ' بتحوّل «' + m[1] + '» لرقم عشري بـ float()، وده مش رقم.';
        base.hint = 'شيل المسافات الزيادة بـ strip()، وتأكد إن النص فيه أرقام بس (والفاصلة العشرية نقطة .).';
        return base;
      }
      m = /(too many|not enough) values to unpack/.exec(msg);
      if (m) {
        base.why = 'في السطر ' + ar(line) + ' عدد المتغيرات اللي بتفك بيها مش قد عدد العناصر.';
        base.hint = 'خلي عدد المتغيرات على شمال «=» قد عدد القيم على يمينه بالظبط.';
        return base;
      }
      base.why = 'القيمة في السطر ' + ar(line) + ' مش مقبولة: ' + msg + '.';
      base.hint = 'شوف القيمة اللي وصلت للسطر ده بـ print() قبلها، وقارنها باللي الدالة مستنياها.';
      return base;
    }

    if (type === 'IndexError') {
      base.why = 'في السطر ' + ar(line) + ' بتطلب عنصر برقم أكبر من الموجود. العناصر بتبدأ من ٠، فآخر عنصر في ليستة طولها ٣ هو رقم ٢.';
      base.hint = 'اطبع len() الأول عشان تعرف عدد العناصر، وخلي الرقم أصغر من العدد (آخر عنصر = len - 1).';
      return base;
    }

    if (type === 'KeyError') {
      m = /^'?([^']+)'?$/.exec(msg.trim());
      var key = m ? m[1] : msg.trim();
      base.why = 'الديكشنري في السطر ' + ar(line) + ' مافيهوش مفتاح اسمه «' + key + '».';
      base.hint = 'اتأكد من اسم المفتاح (حروف كبيرة وصغيرة بتفرق)، أو استخدم d.get("' + key + '") بدل d["' + key + '"] عشان يرجع None بدل ما يوقف.';
      return base;
    }

    if (type === 'ZeroDivisionError') {
      base.why = 'في السطر ' + ar(line) + ' بتقسم على صفر، والقسمة على صفر مش ممكن في الرياضة ولا في بايثون.';
      base.hint = 'اتأكد إن المقام مش صفر قبل القسمة: if المقام != 0: ... — أو بصّ على المتغير اللي بتحسبه، غالبًا لسه 0.';
      return base;
    }

    if (type === 'AttributeError') {
      m = /'(\w+)' object has no attribute '(\w+)'/.exec(msg);
      if (m) {
        var ot = m[1], at = m[2];
        var map = {
          str: {
            append: 'النص مش بيتعدّل، الـ append بتاعة الليستات. عايز تجمّع نصوص؟ استخدم + أو خليهم في ليستة.',
            push: 'النص مش بيتعدّل. عايز تجمّع نصوص؟ استخدم + أو ليستة.',
            add: 'النص مافيهوش add. استخدم + للتجميع.',
            lower: 'اتأكد إن القيمة نص فعلاً؛ لو ليستة، لفّ على العناصر واحد واحد.',
            upper: 'اتأكد إن القيمة نص فعلاً؛ لو ليستة، لفّ على العناصر واحد واحد.'
          },
          list: {
            lower: 'lower() بتاعة النصوص مش الليستات. لو عايز تصغّر كل عنصر، لفّ على الليستة وحوّل كل عنصر بـ str.',
            upper: 'upper() بتاعة النصوص مش الليستات. لفّ على الليستة وحوّل كل عنصر بـ str الأول.',
            strip: 'strip() بتاعة النصوص. الليستة مافيهاش strip.',
            split: 'split() بتاعة النصوص. لو الليستة فيها نصوص، طبّقها على العنصر مش على الليستة.',
            replace: 'replace() بتاعة النصوص مش الليستات.'
          },
          int: { append: 'الرقم مافيهوش append. الليستة هي اللي فيها append.', lower: 'الرقم مش نص. حوّله بـ str() الأول لو عايز تشتغل عليه كنص.' },
          dict: { append: 'الديكشنري بيتزوّد بمفتاح: d["مفتاح"] = قيمة، مش append.' }
        };
        var tip = map[ot] && map[ot][at];
        base.why = 'القيمة في السطر ' + ar(line) + ' نوعها ' + ot + '، والنوع ده مافيهوش حاجة اسمها ' + at + '().';
        base.hint = tip || ('اتأكد إن القيمة نوعها صح: اطبع type(القيمة). لو محتاج ' + at + '()، غالبًا القيمة المفروض تكون نص أو ليستة.');
        return base;
      }
      base.why = 'في السطر ' + ar(line) + ' بتستخدم خاصية مش موجودة: ' + msg + '.';
      base.hint = 'اطبع type() للقيمة اللي قبل النقطة، وشوف هي إيه، وبعدين استخدم الدالة المناسبة لنوعها.';
      return base;
    }

    if (type === 'RecursionError' || /Maximum call stack/i.test(msg)) {
      base.why = 'دالة بتنادي نفسها من غير شرط يوقفها، ففضلت تنادي لحد ما الذاكرة خلصت.';
      base.hint = 'حط شرط توقف جوه الدالة (if ...: return) قبل النداء التاني لنفسها.';
      return base;
    }

    if (type === 'ImportError' || type === 'ModuleNotFoundError' || /File not found/i.test(msg)) {
      m = /(?:No module named|File not found:?)\s*'?([\w.]+)'?/.exec(msg);
      base.why = 'المكتبة «' + (m ? m[1] : 'دي') + '» مش موجودة في محرّك بايثون اللي جوه المتصفح.';
      base.hint = 'المحرّك ده بيشغّل بايثون الأساسي بس (بدون مكتبات خارجية). جرّب الكود من غير المكتبة دي.';
      return base;
    }

    if (/unsafe-eval|Content Security Policy/i.test(msg)) {
      base.why = 'الجزء ده من الكود محتاج حاجة اسمها eval، وسياسة أمان الموقع مانعاها في المتصفح.';
      base.hint = 'شيل eval() أو exec() من الكود، واكتب العملية عادي: خزّن الناتج في متغير واستخدمه.';
      return base;
    }

    if (/time limit|execLimit/i.test(msg)) {
      base.why = 'الكود واخد وقت طويل من غير ما يخلص — غالبًا فيه لوب مش بيقف.';
      base.hint = 'اتأكد إن اللوب ليه نهاية: شرط الـ while بيتغير جواه، أو الـ range() بوقف.';
      return base;
    }

    base.why = 'الكود وقف على غلط في السطر ' + ar(line) + ': ' + msg + '.';
    base.hint = 'بصّ على السطر ' + ar(line) + '، واطبع القيم اللي فيه قبل ما تنفّذه عشان تعرف إيه اللي غلط.';
    return base;
  }

  /* ================= تصحيح أخطاء التشغيل ================= */
  /* الغلط اللي بيبان بعد ما الكود يشتغل (NameError و TypeError وغيره):
     بنبني التصحيح من السطر نفسه لو ينفع، ولو مش ينفع بنحط مثال صغير
     بيوضّح الصح. نفس التصحيح بيتعرض في الكارت وبيتطبّق بزرار. */
  function runtimeFix(info, err, lines) {
    var raw = lines[(info.line || 1) - 1];
    if (raw == null) return info;
    var type = info.ar || '';
    var msg = (err && err.message) || '';
    var m;

    function setFix(re, rep, label) {
      var code = raw.replace(re, rep);
      if (code !== raw) {
        info.fix = { line: info.line, code: code, label: label };
        return true;
      }
      return false;
    }
    function demo(code) { info.demo = code; }

    if (type === 'NameError') {
      m = /name '([^']+)' is not defined/.exec(msg);
      var nm = m ? m[1] : '';
      if (!nm) return info;
      var nmAt = raw.indexOf(nm);
      if (nmAt >= 0) { info.col = nmAt + 1; info.span = nm.length; }
      if (/^(true|false|none|null)$/i.test(nm)) {
        var good = /^t/i.test(nm) ? 'True' : (/^f/i.test(nm) ? 'False' : 'None');
        setFix(new RegExp('\\b' + nm + '\\b', 'g'), good, 'اكتب ' + good + ' بحرف كبير');
        return info;
      }
      var defs = definedNames(lines, info.line);
      var near = closest(nm, BUILTINS.concat(KW).concat(Object.keys(definedNames(lines, null))));
      if (near) {
        var es = editScript(nm, near);
        if (es) {
          info.why = 'في السطر ' + ar(info.line) + (nmAt >= 0 ? ' عمود ' + ar(nmAt + 1) : '') + ' الاسم «' + nm + '» مش موجود في بايثون. الغلط في الكلمة: ' + es + '، والصح «' + near + '».';
        }
        info.hint = 'بدّل «' + nm + '» بـ «' + near + '».';
        setFix(new RegExp('\\b' + nm + '\\b', 'g'), near, 'بدّل «' + nm + '» بـ «' + near + '»');
      } else if (defs[nm] && defs[nm] > info.line) {
        info.why = 'الاسم «' + nm + '» مستخدم في السطر ' + ar(info.line) + ' قبل ما تعرّفه. بايثون بيقرا من فوق لتحت، فالسطر ' + ar(defs[nm]) + ' لسه مجاش.';
        info.hint = 'انقل السطر ' + ar(defs[nm]) + ' (اللي فيه ' + nm + ') فوق السطر ' + ar(info.line) + '.';
        demo('...\n# السطر ' + ar(defs[nm]) + ' فيه «' + nm + '»، فانقله فوق السطر ' + ar(info.line) + '\n...');
      } else {
        demo(nm + ' = ...   # عرّف المتغير الأول\nprint(' + nm + ')');
      }
      return info;
    }

    if (type === 'TypeError') {
      if (/concatenate|unsupported operand type\(s\) for \+/.test(msg)) {
        var c1 = raw.replace(/(["'])\s*\+\s*([A-Za-z_]\w*)(?!\s*\()/g, function (all, q, name) {
          return q + ' + str(' + name + ')';
        });
        var c2 = c1.replace(/\b([A-Za-z_]\w*)\s*\+\s*(["'])/g, function (all, name, q) {
          return 'str(' + name + ') + ' + q;
        });
        if (c2 !== raw) {
          info.fix = { line: info.line, code: c2, label: 'حوّل الرقم لنص بـ str()' };
        } else {
          demo('age = 15\nprint("عندي " + str(age) + " سنة")\n# أو أسهل: print(f"عندي {age} سنة")');
        }
        return info;
      }
      m = /'([\w]+)' object is not callable/.exec(msg);
      if (m) {
        var mc = /^(\s*)([A-Za-z_]\w*)\(\)\s*$/.exec(raw);
        if (mc) {
          info.fix = { line: info.line, code: mc[1] + mc[2], label: 'شيل الأقواس' };
        } else {
          demo('value = 5      # ده متغير مش دالة\nprint(value)    # من غير أقواس');
        }
        return info;
      }
      if (/missing \d+ required argument|takes \d+ positional/.test(msg)) {
        demo('def greet(name):\n    return "أهلاً يا " + name\n\nprint(greet("عمر"))   # لازم تبعت القيمة اللي الدالة مستنياها');
        return info;
      }
      if (/has no len\(\)/.test(msg)) {
        demo('text = "عمر"\nprint(len(text))        # طول النص\nmarks = [80, 90]\nprint(len(marks))      # عدد العناصر');
        return info;
      }
      if (/list indices must be integers/.test(msg)) {
        demo('marks = [80, 90]\nprint(marks[0])   # العنصر الأول، رقم مش نص');
        return info;
      }
      return info;
    }

    if (type === 'ValueError') {
      if (/invalid literal for int|could not convert string to float/.test(msg)) {
        demo('value = input("اكتب رقم: ").strip()\nif value.isdigit():\n    number = int(value)\n    print(number * 2)\nelse:\n    print("ده مش رقم")');
        return info;
      }
      if (/values to unpack/.test(msg)) {
        demo('pair = (1, 2)\na, b = pair        # عدد المتغيرات = عدد القيم\nprint(a, b)');
        return info;
      }
      return info;
    }

    if (type === 'IndexError') {
      var lv = /([A-Za-z_]\w*)\s*\[/.exec(raw);
      var vn = lv ? lv[1] : 'marks';
      demo(vn + ' = [80, 90]\nprint(len(' + vn + '))    # عدد العناصر = ٢\nprint(' + vn + '[0])      # الأول\nprint(' + vn + '[-1])     # الأخير، من غير ما تخرج بره الليستة');
      return info;
    }

    if (type === 'KeyError') {
      m = /^'?([^']+)'?$/.exec(msg.trim());
      var key = m ? m[1] : '';
      var kAt = key ? raw.indexOf(key) : -1;
      if (kAt >= 0) { info.col = kAt + 1; info.span = key.length; }
      var mk = /([A-Za-z_]\w*(?:\[[^\]]*\])?)\[\s*(["'])([^"']*)\2\s*\]/.exec(raw);
      if (mk && (!key || mk[3] === key)) {
        info.fix = {
          line: info.line,
          code: raw.replace(mk[0], mk[1] + '.get(' + mk[2] + mk[3] + mk[2] + ')'),
          label: 'استخدم .get() بدل []'
        };
        return info;
      }
      demo('student = {"name": "عمر"}\nprint(student.get("age"))   # بيرجع None بدل ما يوقف');
      return info;
    }

    if (type === 'ZeroDivisionError') {
      var expr = /\/\s*([A-Za-z_]\w*|\d+)/.exec(raw);
      var div = expr ? expr[1] : '0';
      demo('total = 10\ncount = ' + div + '      # المقام\nif count != 0:\n    print(total / count)\nelse:\n    print("مينفعش أقسم على صفر")');
      return info;
    }

    if (type === 'AttributeError') {
      m = /'([\w]+)' object has no attribute '([\w]+)'/.exec(msg);
      if (m) {
        var ot = m[1], at = m[2];
        var atAt = raw.indexOf(at);
        if (atAt >= 0) { info.col = atAt + 1; info.span = at.length; }
        if (ot === 'str' && at === 'append') {
          var ma = /^(\s*)([A-Za-z_]\w*)\.append\((.*)\)\s*$/.exec(raw);
          if (ma) {
            info.fix = { line: info.line, code: ma[1] + ma[2] + ' = ' + ma[2] + ' + ' + ma[3], label: 'النص بيتجمع بـ +' };
            return info;
          }
        }
        if (ot === 'dict' && at === 'append') {
          var md = /^(\s*)([A-Za-z_]\w*)\.append\(\s*(.+?)\s*,\s*(.+?)\s*\)\s*$/.exec(raw);
          if (md) {
            info.fix = { line: info.line, code: md[1] + md[2] + '[' + md[3] + '] = ' + md[4], label: 'الديكشنري بيتزوّد بمفتاح' };
            return info;
          }
        }
        if (ot === 'int' || ot === 'float') {
          var mi = /([A-Za-z_]\w*)\.(\w+)\(/.exec(raw);
          if (mi) {
            info.fix = { line: info.line, code: raw.replace(mi[0], 'str(' + mi[1] + ').' + mi[2] + '('), label: 'حوّل الرقم لنص الأول' };
            return info;
          }
        }
      }
      return info;
    }

    if (type === 'ImportError' || type === 'ModuleNotFoundError' || /File not found/i.test(msg)) {
      if (/^\s*(import|from)\b/.test(raw)) {
        info.fix = { line: info.line, code: '# ' + raw, label: 'علّق سطر الاستيراد' };
      }
      return info;
    }

    if (type === 'RecursionError') {
      demo('def countdown(n):\n    if n <= 0:      # شرط التوقف الأول\n        return\n    print(n)\n    countdown(n - 1)');
      return info;
    }

    if (/time limit|execLimit/i.test(msg)) {
      demo('i = 0\nwhile i < 10:    # شرط بيوقف اللوب\n    print(i)\n    i = i + 1');
      return info;
    }

    return info;
  }

  /* ================= طبقة الذكاء الاصطناعي (اختيارية وفاضية) ================= */
  /* مكان واحد بس لو حبينا نضيف AI بعدين. عرّف window.BM_TRY_AI قبل تحميل الملف:
       window.BM_TRY_AI = function (ctx) {
         return { why: '...', hint: '...', fix: {line: 3, code: '...'}, demo: '...' };
       };
     ctx = { code: الكود كله, error: {name, message, line}, info: الشرح المحلي }.
     لو رجّع null أو مافيش دالة، بنكمّل بالشرح المحلي زي ما هو.
     مهم: الشرح المحلي ده شغال أوفلاين ١٠٠٪، وأي طبقة AI محتاجة نت ومفتاح،
     فسيبها فاضية لحد ما نقرر نضيفها (الصفحة والأبلكيشن شغالين من غيرها). */
  function aiLayer(info, code, err) {
    var fn = root.BM_TRY_AI;
    if (typeof fn !== 'function') return info;
    try {
      var r = fn({ code: code, error: err || null, info: info });
      if (r && typeof r === 'object') {
        if (r.why) info.why = r.why;
        if (r.hint) info.hint = r.hint;
        if (r.fix && r.fix.code) info.fix = r.fix;
        if (r.demo) info.demo = r.demo;
        info.ai = true;
      }
    } catch (e) {}
    return info;
  }

  function explainErr(err, code) {
    var lines = toLines(code);
    var info = explainCore(err, code);
    try { runtimeFix(info, err, lines); } catch (e) {}
    try { runtimeCol(info, err, lines); } catch (e) {}
    try {
      var s = saidFor(info, lines);
      if (s) info.said = s;
    } catch (e) {}
    try { return aiLayer(info, code, err); } catch (e) { return info; }
  }

  /* عمود الغلط في أخطاء التشغيل (محرّك بايثون مابيديش عمود) */
  function runtimeCol(info, err, lines) {
    if (info.col) return;
    var raw = lines[(info.line || 1) - 1];
    if (!raw) return;
    var msg = (err && err.message) || '';
    var type = info.ar || '';
    var at = -1, span = 1, mm;
    if (type === 'ZeroDivisionError') at = raw.indexOf('/');
    else if (type === 'IndexError' || /list indices/.test(msg)) at = raw.indexOf('[');
    else if (/concatenate|operand/.test(msg)) at = raw.indexOf('+');
    else if (/has no len/.test(msg)) { at = raw.indexOf('len('); span = 3; }
    else if (/invalid literal for int/.test(msg)) { at = raw.indexOf('int('); span = 3; }
    else if (/not callable/.test(msg)) at = raw.indexOf('(');
    else if (type === 'ModuleNotFoundError' || type === 'ImportError') {
      mm = /(?:No module named|File not found:?)\s*'?([\w.]+)'?/.exec(msg);
      if (mm) { at = raw.indexOf(mm[1]); span = mm[1].length; }
    }
    if (at >= 0) { info.col = at + 1; info.span = span; }
  }

  /* ================= تطبيق التصحيح ================= */
  function applyFix(code, fix) {
    var lines = toLines(code);
    if (!fix || !fix.line || fix.line < 1 || fix.line > lines.length) return code;
    lines[fix.line - 1] = fix.code;
    return lines.join('\n');
  }

  /* بيصلّح كل غلط معروف في الكود لوحده، واحد ورا التاني، لحد ما مفيش
     تصحيح ميكانيكي ناقص. بيرجّع الكود الجديد + اللي اتغيّر + اللي فاضل. */
  function autofix(code) {
    var cur = String(code == null ? '' : code);
    var changes = [], left = [], i, j;
    for (i = 0; i < 12; i++) {
      var issues = analyze(cur);
      var did = false;
      for (j = 0; j < issues.length; j++) {
        if (issues[j].fix && issues[j].fix.code != null) {
          var before = cur;
          cur = applyFix(cur, issues[j].fix);
          if (cur !== before) {
            changes.push(issues[j].fix.label || ('تصحيح السطر ' + ar(issues[j].line)));
            did = true;
            break;
          }
        }
      }
      if (!did) {
        left = issues.filter(function (x) { return !x.fix; });
        break;
      }
    }
    return { code: cur, changes: changes, left: left };
  }

  root.BM_TRY_ERRORS = {
    analyze: analyze,
    explain: explainErr,
    explainError: explainErr,
    closest: closest,
    autofix: autofix,
    applyFix: applyFix,
    arNum: ar
  };
})(window);
