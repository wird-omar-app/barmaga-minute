/* محرّك شرح الأخطاء — بيقرا كود بايثون ويشرح الغلط بالمصري.
   بيشتغل في المتصفح بس: مافيش سيرفر، مافيش تسجيل، مافيش مكتبات برّه.
   الطريقة: بنفهم الكود بنفسنا الأول (سطر سطر) عشان نعرف الغلط فين بالظبط،
   لأن محرّك بايثون اللي في المتصفح بيرجّع أغلب أخطاء الكتابة كرسالة واحدة
   مش مفهومة ("bad input"). لو الكود عدّى الفحص ووقف بعدين، بنترجم رسالة
   بايثون نفسها لشرح عربي. */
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
  var BUILTINS = ['print', 'len', 'range', 'input', 'int', 'str', 'float', 'list', 'dict', 'set', 'tuple',
    'sum', 'min', 'max', 'abs', 'round', 'sorted', 'reversed', 'enumerate', 'zip', 'type', 'bool',
    'any', 'all', 'map', 'filter', 'open', 'isinstance', 'format', 'chr', 'ord', 'divmod', 'pow'];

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
        if (t3 === '"""' || t3 === "'''") { out += t3; i += 3; st.q = t3; continue; }
        out += c; i++; st.q = c; continue;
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
    if (!w) return null;
    for (var i = 0; i < pool.length; i++) {
      var p = pool[i];
      if (!p || p === word) continue;
      var d = lev(w, String(p).toLowerCase());
      var limit = w.length >= 6 ? 2 : 1;
      if (d <= limit && d < bestD) { bestD = d; best = p; }
    }
    return best;
  }

  /* الأسماء اللي الكود نفسه بيعرّفها (عشان نقول للمستخدم: أنت عرّفتها بعد كده) */
  function definedNames(lines, upto) {
    var out = {}, i, m, re = /^([A-Za-z_]\w*)\s*(?:=[^=]|[-+*\/%]?=)/, dre = /^def\s+([A-Za-z_]\w*)/,
      fre = /^for\s+([A-Za-z_]\w*)/, im = /^import\s+([A-Za-z_][\w.]*)/, fm = /^from\s+([A-Za-z_][\w.]*)/;
    for (i = 0; i < lines.length; i++) {
      if (upto != null && i + 1 > upto) break;
      var s = lines[i].replace(/^\s+/, '');
      if ((m = re.exec(s)) || (m = dre.exec(s)) || (m = fre.exec(s))) out[m[1]] = i + 1;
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

    function push(o) {
      o.line = o.line || 1;
      issues.push(o);
    }

    for (i = 0; i < lines.length; i++) {
      var raw = lines[i], n = i + 1;
      var startDepth = depth;
      var codeOnly = mask(raw, st);
      var ind = indentOf(raw);
      var trimmed = codeOnly.replace(/^\s+/, '');
      var stripped = trimmed.replace(/\s+$/, '');

      /* --- نص مفتوح لآخر السطر --- */
      if (st.q && st.q.length === 1) {
        push({
          line: n, kind: 'syntax', ar: 'SyntaxError', title: 'علامة تنصيص مفتوحة ومش مقفولة',
          why: 'في السطر ' + ar(n) + ' فتحت علامة تنصيص ' + st.q + ' ومقفلتهاش، فبايثون فاكر إن كل اللي بعدها جوه النص.',
          hint: 'اقفل النص بنفس العلامة ' + st.q + ' في آخر السطر ' + ar(n) + '. لو جوه النص علامة زيها، حط قبلها \\ .'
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
          hint: 'بدّل «' + arPunct[0] + '» بالعلامة الإنجليزية المناسبة: الفاصلة , أو الفاصلة المنقوطة ;.'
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
              hint: 'شوف الأقواس في السطر ده: كل قوس مقفول لازم يكون قبله قوس مفتوح من نفس النوع ( ) أو [ ] أو { }.'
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
      var isHeader = KEYWORD.test(stripped) && startDepth === 0;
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
          if (at >= 0) {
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
    }

    /* --- أقواس فضلت مفتوحة لآخر الكود --- */
    if (brackets.length) {
      var first = brackets[0];
      var close = first.ch === '(' ? ')' : (first.ch === '[' ? ']' : '}');
      push({
        line: first.line, kind: 'syntax', ar: 'SyntaxError', title: 'قوس مفتوح ومش مقفول',
        why: 'في السطر ' + ar(first.line) + ' فتحت قوس ' + first.ch + ' ومقفلتهوش لآخر الكود. بايثون بيفضل يقرا لحد ما يلاقيه.',
        hint: 'اقفل القوس ' + close + ' في نفس السطر ' + ar(first.line) + '، أو في آخر السطر اللي الكلام بيكمل فيه.'
      });
    }

    issues.sort(function (a, b) { return a.line - b.line; });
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

  function explainErr(err, code) {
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

  root.BM_TRY_ERRORS = {
    analyze: analyze,
    explain: explainErr,
    explainError: explainErr,
    closest: closest,
    arNum: ar
  };
})(window);
