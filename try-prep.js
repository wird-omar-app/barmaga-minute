/* تجهيز الكود قبل التشغيل: بنحوّل الـ f-string لـ .format().
   ليه؟ محرّك بايثون اللي في المتصفح (Skulpt) بينفّذ الـ f-string بـ eval،
   وسياسة الأمان في الموقع (CSP) بتمنع eval. بدل ما نفتح eval في الصفحة
   (ده خطر على حساب المستخدم)، بنعمل التحويل بنفسنا هنا.
   لو حاجة مش واضحة تمامًا، بنسيبها زي ما هي والمحرّك بيقول إنها مش شغالة. */
(function (root) {
  'use strict';

  var PREFIX = /^([fFrRbBuU]{0,3})(['"]{1,3})/;

  function isNameChar(c) { return /[A-Za-z0-9_]/.test(c); }

  /* بنقرا نص من موضعه وبنرجّع آخره */
  function scanString(src, i, q) {
    var j = i + q.length;
    while (j < src.length) {
      if (src.charAt(j) === '\\') { j += 2; continue; }
      if (q.length === 3) {
        if (src.substr(j, 3) === q) return j + 3;
      } else if (src.charAt(j) === q) {
        return j + 1;
      }
      j++;
    }
    return -1;
  }

  /* بنقسّم جوه الـ f-string: نصوص ثابتة + تعبيرات */
  function parseBody(body) {
    var parts = [], lit = '', i = 0;
    while (i < body.length) {
      var c = body.charAt(i);
      if (c === '{') {
        if (body.charAt(i + 1) === '{') { lit += '{'; i += 2; continue; }
        var depth = 1, j = i + 1, expr = '', q = null;
        while (j < body.length) {
          var d = body.charAt(j);
          if (q) {
            expr += d;
            if (d === '\\') { expr += body.charAt(j + 1); j += 2; continue; }
            if (d === q) q = null;
            j++; continue;
          }
          if (d === '"' || d === "'") { q = d; expr += d; j++; continue; }
          if (d === '{' || d === '(' || d === '[') { depth++; expr += d; j++; continue; }
          if (d === '}' || d === ')' || d === ']') {
            depth--;
            if (depth === 0) { j++; break; }
            expr += d; j++; continue;
          }
          expr += d; j++;
        }
        if (depth !== 0) return null;
        i = j;
        /* expr ممكن يكون: القيمة  أو  القيمة!r  أو  القيمة:تنسيق */
        var conv = '', spec = '', base = '', k = 0, q2 = null, bd = 0;
        for (; k < expr.length; k++) {
          var ch = expr.charAt(k);
          if (q2) { if (ch === '\\') { k++; continue; } if (ch === q2) q2 = null; continue; }
          if (ch === '"' || ch === "'") { q2 = ch; continue; }
          if (ch === '(' || ch === '[' || ch === '{') bd++;
          else if (ch === ')' || ch === ']' || ch === '}') bd--;
          else if (bd === 0 && (ch === '!' || ch === ':')) break;
        }
        base = expr.slice(0, k);
        var tail = expr.slice(k);
        var m = /^(![rsa])?(:[\s\S]*)?$/.exec(tail);
        if (!m) return null;
        conv = m[1] || '';
        spec = m[2] || '';
        if (/[{}]/.test(spec)) return null;
        if (!base.trim()) return null;
        if (lit) { parts.push({ t: 'lit', v: lit }); lit = ''; }
        parts.push({ t: 'expr', v: base, conv: conv, spec: spec });
        continue;
      }
      if (c === '}') {
        if (body.charAt(i + 1) === '}') { lit += '}'; i += 2; continue; }
        return null;
      }
      lit += c; i++;
    }
    if (lit) parts.push({ t: 'lit', v: lit });
    return parts;
  }

  function build(parts, q) {
    var fmt = '', args = [], idx = 0, i;
    for (i = 0; i < parts.length; i++) {
      var p = parts[i];
      if (p.t === 'lit') {
        fmt += p.v.replace(/[{}]/g, function (c) { return c === '{' ? '{{' : '}}'; });
      } else {
        fmt += '{' + idx + p.conv + p.spec + '}';
        args.push(p.v.trim());
        idx++;
      }
    }
    var quote = q;
    if (fmt.indexOf(q) >= 0) {
      var other = q === '"' ? "'" : '"';
      if (fmt.indexOf(other) >= 0) return null;   // فيهم الاتنين: نسيبها زي ما هي
      quote = other;
    }
    if (q.length === 3 && fmt.indexOf(q) >= 0) return null;
    return '(' + quote + fmt + quote + '.format(' + args.join(', ') + '))';
  }

  function transform(src) {
    var out = '', i = 0, n = src.length, changed = false;
    while (i < n) {
      var c = src.charAt(i);
      if (c === '#') {
        var e = src.indexOf('\n', i);
        if (e < 0) e = n;
        out += src.slice(i, e); i = e; continue;
      }
      if (c === '"' || c === "'" || /[fFrRbBuU]/.test(c)) {
        var prev = i > 0 ? src.charAt(i - 1) : '';
        var m = PREFIX.exec(src.slice(i, i + 5));
        if (m && (c === '"' || c === "'" || !isNameChar(prev))) {
          var pre = m[1], q = m[2];
          var start = i + pre.length;
          var end = scanString(src, start, q);
          if (end > 0) {
            var body = src.slice(start + q.length, end - q.length);
            if (/[fF]/.test(pre)) {
              var parts = parseBody(body);
              if (parts && parts.length) {
                var rep = build(parts, q);
                if (rep) { out += rep; i = end; changed = true; continue; }
              }
            }
            out += src.slice(i, end); i = end; continue;
          }
        }
      }
      out += c; i++;
    }
    return { code: out, changed: changed };
  }

  root.BM_TRY_PRE = function (code) { return transform(code); };
})(typeof window !== 'undefined' ? window : globalThis);
