/* محرّرات «جرّب بنفسك» — كل لغة وطريقة تشغيلها.
   بايثون بيتشغّل في try.js (محرّك Skulpt) وده اللي بيفهم الأخطاء بالمصري.
   هنا باقي اللغات:
   - JavaScript: بينفّذ فعلاً جوه iframe معزول (sandbox) وبياخد console.log.
   - HTML و CSS: معاينة حقيقية جوه iframe (الصفحة بتترسم فعلاً).
   - JSON: فحص حقيقي بالمحلّل بتاع المتصفح + تنسيق + مكان الغلط.
   - Java: كتابة ومراجعة بس — مفيش تنفيذ في المتصفح، وبنقول ده صراحة.
   كله محلي: مافيش أي طلب شبكة. */
(function (root) {
  'use strict';

  var LANGS = [
    {
      id: 'python', name: 'بايثون', sub: 'Python', icon: 'py', badge: 'ينفّذ فعلاً',
      note: 'تنفيذ حقيقي + شرح الأخطاء بالمصري واقتراح الكود الصح',
      sample: 'name = "عمر"\nprint(f"أهلاً يا {name}")\n\nfor i in range(1, 4):\n    print("رقم", i)\n'
    },
    {
      id: 'js', name: 'جافاسكريبت', sub: 'JavaScript', icon: 'js', badge: 'ينفّذ فعلاً',
      note: 'تنفيذ حقيقي في المتصفح + ناتج console.log',
      sample: 'const name = "عمر";\nconsole.log("أهلاً يا " + name);\n\nfor (let i = 1; i <= 3; i++) {\n  console.log("رقم " + i);\n}\n'
    },
    {
      id: 'html', name: 'HTML', sub: 'صفحات', icon: '< >', badge: 'معاينة حقيقية',
      note: 'الصفحة بتترسم فعلاً جوه المحرّر',
      sample: '<h1>أهلاً يا عمر</h1>\n<p>دي صفحة HTML حقيقية.</p>\n<ul>\n  <li>عنصر أول</li>\n  <li>عنصر تاني</li>\n</ul>\n'
    },
    {
      id: 'css', name: 'CSS', sub: 'تنسيق', icon: '#', badge: 'معاينة حقيقية',
      note: 'التنسيق بيتطبق على صفحة جاهزة قدامك',
      sample: 'h1 {\n  color: #BE5527;\n  font-size: 42px;\n  text-align: center;\n}\n\np {\n  color: #3B2C1F;\n  line-height: 2;\n}\n'
    },
    {
      id: 'sql', name: 'SQL', sub: 'قواعد بيانات', icon: 'db', badge: 'ينفّذ فعلاً',
      note: 'SQLite حقيقي جوه المتصفح: نفس أساسيات SELECT وJOIN والجداول',
      sample: 'CREATE TABLE students (\n  id INTEGER PRIMARY KEY,\n  name TEXT,\n  city TEXT,\n  grade REAL\n);\n\nINSERT INTO students (name, city, grade) VALUES\n  (\'عمر\', \'القاهرة\', 88.5),\n  (\'سارة\', \'الجيزة\', 92),\n  (\'خالد\', \'القاهرة\', 75);\n\nSELECT name, grade\nFROM students\nWHERE grade > 80\nORDER BY grade DESC;\n'
    },
    {
      id: 'json', name: 'JSON', sub: 'بيانات', icon: '{ }', badge: 'فحص حقيقي',
      note: 'بيتحقق من صحة الـJSON ويشكلّهولك، ولو فيه غلط يقولك السطر',
      sample: '{\n  "name": "عمر",\n  "age": 15,\n  "courses": ["بايثون", "HTML"]\n}\n'
    },
    {
      id: 'java', name: 'جافا', sub: 'Java', icon: 'J', badge: 'كتابة ومراجعة بس',
      note: 'جافا مابتنفّذش جوه المتصفح — تكتب وتنسّق الكود هنا، وتشغّله على جهازك',
      sample: 'public class Main {\n    public static void main(String[] args) {\n        System.out.println("أهلاً يا عمر");\n    }\n}\n'
    }
  ];

  var CSS_SAMPLE = '<!doctype html><html lang="ar" dir="rtl"><meta charset="utf-8">' +
    '<body style="font-family:system-ui,sans-serif;padding:24px;background:#FFFBF1;margin:0">' +
    '<h1>عنوان الصفحة</h1><p>ده نص تجريبي عشان تشوف التنسيق بيتطبق إزاي.</p>' +
    '<button style="padding:10px 18px;font:inherit">زرار</button></body></html>';

  function byId(id) {
    for (var i = 0; i < LANGS.length; i++) if (LANGS[i].id === id) return LANGS[i];
    return LANGS[0];
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---------- JavaScript ---------- */
  function runJS(code, cb) {
    var frame = document.createElement('iframe');
    frame.setAttribute('sandbox', 'allow-scripts');
    frame.style.cssText = 'position:absolute;width:0;height:0;border:0;left:-9999px';
    var token = 't' + Math.random().toString(36).slice(2) + Date.now().toString(36);
    var lines = [], done = false, timer;

    function finish(res) {
      if (done) return;
      done = true;
      clearTimeout(timer);
      window.removeEventListener('message', onMsg);
      if (frame.parentNode) frame.parentNode.removeChild(frame);
      cb(res);
    }
    function onMsg(e) {
      var d = e.data;
      if (!d || d.token !== token) return;
      if (d.type === 'log') { lines.push(String(d.text)); return; }
      if (d.type === 'error') {
        finish({ ok: false, out: lines.join('\n'), err: d.text, line: d.line || 0, stack: d.stack || '' });
        return;
      }
      if (d.type === 'done') finish({ ok: true, out: lines.join('\n') });
    }
    window.addEventListener('message', onMsg);
    timer = setTimeout(function () {
      finish({ ok: false, out: lines.join('\n'), err: 'الكود واخد وقت طويل — غالبًا فيه لوب مش بيقف.', line: 0, timeout: true });
    }, 5000);

    var safe = JSON.stringify(String(code)).replace(/</g, '\\u003c');
    var doc = '<!doctype html><meta charset="utf-8"><scr' + 'ipt>' +
      'var T=' + JSON.stringify(token) + ', CODE=' + safe + ';' +
      'function P(m){try{parent.postMessage(m,"*")}catch(e){}}' +
      'function S(a){try{return typeof a==="object"&&a!==null?JSON.stringify(a):String(a)}catch(e){return String(a)}}' +
      'console.log=function(){P({token:T,type:"log",text:Array.prototype.map.call(arguments,S).join(" ")})};' +
      'console.info=console.warn=console.error=console.log;' +
      'function L(e){var s=(e&&e.stack)?String(e.stack):"";var r=/<anonymous>:(\\d+):(\\d+)/.exec(s);return r?Math.max(1,parseInt(r[1],10)-2):0}' +
      'window.onerror=function(m,s,l){P({token:T,type:"error",text:m,line:l||0});return true};' +
      'try{(new Function(CODE))()}catch(e){P({token:T,type:"error",text:(e&&e.name?e.name+": "+e.message:String(e)),line:L(e),stack:String(e&&e.stack||"")})}' +
      'P({token:T,type:"done"});' +
      '</scr' + 'ipt>';
    frame.srcdoc = doc;
    document.body.appendChild(frame);
  }

  /* ---------- HTML / CSS: معاينة ---------- */
  function previewDoc(lang, code) {
    if (lang === 'css') {
      return CSS_SAMPLE.replace('</body>', '<style>' + String(code).replace(/<\/style/gi, '<\\/style') + '</style></body>');
    }
    return String(code);
  }

  /* ---------- JSON ---------- */
  function runJSON(code) {
    var txt = String(code);
    try {
      var v = JSON.parse(txt);
      return { ok: true, out: JSON.stringify(v, null, 2) };
    } catch (e) {
      var msg = String(e && e.message || e);
      var pos = /position (\d+)/.exec(msg);
      var line = 0, col = 0;
      if (pos) {
        var idx = parseInt(pos[1], 10);
        var before = txt.slice(0, idx);
        line = before.split('\n').length;
        col = idx - before.lastIndexOf('\n');
      }
      var ar = msg
        .replace(/Unexpected token (.+?) in JSON at position \d+.*/, 'فيه علامة مش متوقعة: $1')
        .replace(/Unexpected end of JSON input/, 'الـJSON مكمّلش — ناقص قوس أو قيمة في الآخر')
        .replace(/Expected ',' or '}' after property value/, 'ناقص فاصلة أو قوس قافل بعد القيمة')
        .replace(/Expected property name or '}'/, 'ناقص اسم خاصية أو قوس قافل')
        .replace(/Expected double-quoted property name/, 'أسماء الخصائص لازم تكون بين علامتي تنصيص مزدوجة')
        .replace(/Bad control character/, 'فيه حرف مش مسموح جوه النص')
        .replace(/\s*in JSON at position \d+.*$/, '')
        .replace(/\s*\(line \d+ column \d+\)$/, '')
        .trim();
      return {
        ok: false,
        err: ar,
        raw: msg,
        line: line, col: col,
        hint: 'الـJSON بيقبل علامات تنصيص مزدوجة " بس، ومفيش فاصلة بعد آخر عنصر، وكل قوس لازم يتقفل.'
      };
    }
  }

  /* ---------- SQL: محرّك SQLite حقيقي (sql.js / asm.js) ---------- */
  var sqlP = null, sqlDb = null;

  function loadSql() {
    if (sqlP) return sqlP;
    sqlP = new Promise(function (res, rej) {
      var s = document.createElement('script');
      s.src = 'assets/sql/sql-asm.js';
      s.async = true;
      s.onload = function () {
        try {
          if (!window.initSqlJs) { rej(new Error('init')); return; }
          window.initSqlJs({}).then(res, rej);
        } catch (e) { rej(e); }
      };
      s.onerror = function () { rej(new Error('load')); };
      document.head.appendChild(s);
    });
    sqlP.catch(function () { sqlP = null; });
    return sqlP;
  }

  function resetSqlDb() {
    if (sqlDb) { try { sqlDb.close(); } catch (e) {} sqlDb = null; }
  }

  function lev(a, b) {
    a = String(a).toLowerCase(); b = String(b).toLowerCase();
    var m = a.length, n = b.length, i, j, prev = [], cur = [];
    if (!m) return n;
    if (!n) return m;
    for (j = 0; j <= n; j++) prev[j] = j;
    for (i = 1; i <= m; i++) {
      cur = [i];
      for (j = 1; j <= n; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a.charAt(i - 1) === b.charAt(j - 1) ? 0 : 1));
      }
      prev = cur;
    }
    return prev[n];
  }

  function closest(word, list) {
    var best = null, bestD = 99, w = String(word || '');
    for (var i = 0; i < list.length; i++) {
      var d = lev(w, list[i]);
      if (d < bestD) { bestD = d; best = list[i]; }
    }
    return (best && bestD <= Math.max(2, Math.floor(w.length / 3))) ? best : null;
  }

  var SQL_WORDS = ['SELECT', 'FROM', 'WHERE', 'GROUP BY', 'ORDER BY', 'HAVING', 'LIMIT', 'OFFSET',
    'INSERT INTO', 'VALUES', 'UPDATE', 'SET', 'DELETE', 'CREATE TABLE', 'DROP TABLE', 'JOIN', 'ON',
    'AND', 'OR', 'NOT', 'NULL', 'AS', 'DISTINCT', 'COUNT', 'SUM', 'AVG', 'MIN', 'MAX'];

  function sqlTables(db) {
    try {
      var r = db.exec("SELECT name FROM sqlite_master WHERE type='table' AND name NOT LIKE 'sqlite_%' ORDER BY name");
      return (r && r.length) ? r[0].values.map(function (v) { return String(v[0]); }) : [];
    } catch (e) { return []; }
  }

  function sqlCols(db, t) {
    try {
      var r = db.exec('PRAGMA table_info(' + JSON.stringify(String(t)) + ')');
      return (r && r.length) ? r[0].values.map(function (v) { return String(v[1]); }) : [];
    } catch (e) { return []; }
  }

  function sqlLine(code, tok) {
    if (!tok) return 0;
    var lines = String(code).split('\n');
    var re = new RegExp('(^|[^A-Za-z0-9_])' + String(tok).replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '([^A-Za-z0-9_]|$)', 'i');
    for (var i = 0; i < lines.length; i++) if (re.test(lines[i])) return i + 1;
    return 0;
  }

  function sqlError(msg, db, code) {
    var m = String(msg || '');
    var info = { line: 0, col: 0, title: 'الاستعلام فيه غلط', ar: m, why: '', hint: '' };
    var t, c, w;

    if ((t = /no such table:\s*(\S+)/i.exec(m))) {
      var tb = t[1], list = sqlTables(db), near = closest(tb, list);
      info.line = sqlLine(code, tb);
      info.title = 'الجدول ده مش موجود';
      info.why = 'الاستعلام بيشاور على جدول اسمه «' + tb + '» ومفيش جدول بالاسم ده في قاعدة البيانات.';
      info.hint = near ? 'انت كتبت «' + tb + '» — تقصد «' + near + '»؟'
        : (list.length ? 'الجداول الموجودة: ' + list.join('، ') + '. ولو لسه ماعملتهوش، ابدأ بـ CREATE TABLE.'
          : 'لسه مفيش أي جدول. ابدأ بـ CREATE TABLE اسم_الجدول (الأعمدة...).');
      return info;
    }

    if ((c = /no such column:\s*(\S+)/i.exec(m))) {
      var col = c[1].split('.').pop(), colList = [];
      var tm = /\b(?:from|join|into|update)\s+([A-Za-z_][A-Za-z0-9_]*)/gi, mm;
      while ((mm = tm.exec(String(code)))) {
        colList = colList.concat(sqlCols(db, mm[1]));
      }
      var seen = {}, uniq = [];
      colList.forEach(function (x) { if (!seen[x]) { seen[x] = 1; uniq.push(x); } });
      var nearC = closest(col, uniq);
      info.line = sqlLine(code, col);
      info.title = 'العمود ده مش موجود';
      info.why = 'بتستخدم عمود «' + col + '» مش موجود في الجدول.';
      info.hint = nearC ? 'انت كتبت «' + col + '» — تقصد «' + nearC + '»؟'
        : (uniq.length ? 'الأعمدة الموجودة: ' + uniq.join('، ') + '.' : 'اتأكد من اسم العمود في CREATE TABLE.');
      return info;
    }

    if ((w = /near\s+"([^"]*)":\s*syntax error/i.exec(m))) {
      var tok = w[1], kw = closest(tok, SQL_WORDS);
      info.line = sqlLine(code, tok);
      info.title = 'فيه غلط في الصياغة قريب من «' + tok + '»';
      if (kw && kw.toLowerCase() !== tok.toLowerCase()) {
        info.why = 'الكلمة «' + tok + '» مش أمر SQL معروف — غالبًا تقصد «' + kw + '».';
        info.hint = 'اكتبها «' + kw + '» وشوف الاستعلام.';
      } else if (/^\d+$/.test(tok)) {
        info.why = 'رقم في مكان مش المفروض يكون فيه.';
        info.hint = 'اتأكد إن الأعمدة مفصولة بفاصلة، وإن كل نص بين علامتي تنصيص.';
      } else {
        info.why = 'الجزء اللي قبل «' + tok + '» ناقص حاجة: فاصلة، أو كلمة زي FROM أو VALUES، أو قوس قافل.';
        info.hint = 'راجع ترتيب الاستعلام: SELECT الأعمدة FROM الجدول WHERE الشرط ORDER BY العمود.';
      }
      return info;
    }

    if (/incomplete input/i.test(m)) {
      info.title = 'الاستعلام ناقص';
      info.why = 'الكلام خلص قبل ما الاستعلام يكتمل — غالبًا ناقص قوس قافل، أو علامة تنصيص مقفولة، أو شرط في الآخر.';
      info.hint = 'عدّ الأقواس ( و )، واتأكد إن كل نص بين علامتي تنصيص، وإن السطر الأخير مكمّل.';
      return info;
    }

    if ((w = /unrecognized token:\s*"([^"]*)"/i.exec(m))) {
      info.title = 'فيه علامة مش مفهومة';
      info.why = 'المحرّك مش فاهم «' + w[1] + '» — غالبًا علامة تنصيص مفتوحة ومتقفلتش، أو رمز غريب.';
      info.hint = "النصوص في SQL بين علامتي تنصيص فردية 'زي كده'، والأرقام من غير علامات.";
      return info;
    }

    if ((t = /UNIQUE constraint failed:\s*(\S+)/i.exec(m))) {
      info.title = 'القيمة دي موجودة قبل كده';
      info.why = 'العمود «' + t[1].split('.').pop() + '» فريد، ومفيش مسموح بتكرار نفس القيمة فيه.';
      info.hint = 'استخدم قيمة مختلفة، أو خلي العمود PRIMARY KEY AUTOINCREMENT عشان يولّد الأرقام لوحده.';
      return info;
    }

    if ((t = /NOT NULL constraint failed:\s*(\S+)/i.exec(m))) {
      info.title = 'عمود مايقبلش يكون فاضي';
      info.why = 'العمود «' + t[1].split('.').pop() + '» NOT NULL، ولازم تديله قيمة في كل صف.';
      info.hint = 'زوّد العمود ده في INSERT INTO مع قيمة، أو شيله من قايمة الأعمدة وشوف الخطأ اللي بعده.';
      return info;
    }

    if ((t = /no such function:\s*(\S+)/i.test(m))) {
      info.title = 'الدالة دي مش موجودة';
      info.why = 'المحرّك (SQLite) ماعندهوش الدالة دي.';
      info.hint = 'المتاح هنا: COUNT، SUM، AVG، MIN، MAX، ROUND، UPPER، LOWER، LENGTH، SUBSTR.';
      return info;
    }

    if (/already exists/i.test(m)) {
      info.title = 'الجدول موجود بالفعل';
      info.why = 'فيه جدول بالاسم ده جوه قاعدة البيانات.';
      info.hint = 'استخدم اسم تاني، أو امسح البيانات وابدأ من الأول بالزرار اللي تحت.';
      return info;
    }

    if ((t = /table\s+(\S+)\s+has\s+(\d+)\s+columns\s+but\s+(\d+)\s+values/i.exec(m))) {
      info.title = 'عدد القيم مش قد عدد الأعمدة';
      info.why = 'الجدول فيه ' + t[2] + ' أعمدة وانت باعت ' + t[3] + ' قيم.';
      info.hint = 'يا إما اكتب أسماء الأعمدة بعد اسم الجدول، يا إما ابعت قيمة لكل عمود.';
      return info;
    }

    info.why = 'المحرّك رفض الاستعلام.';
    info.hint = 'بص على السطر اللي فوقه، غالبًا الغلط بيبدأ من هناك.';
    return info;
  }

  function runSQL(code, cb) {
    loadSql().then(function (SQL) {
      if (!sqlDb) sqlDb = new SQL.Database();
      var sets;
      try {
        sets = sqlDb.exec(code);
      } catch (e) {
        cb({ ok: false, sql: true, err: String((e && e.message) || e), info: sqlError((e && e.message) || e, sqlDb, code) });
        return;
      }
      cb({ ok: true, sql: true, sets: sets });
    }).catch(function () {
      cb({ ok: false, sql: true, loadFail: true, err: 'مش قادرين نحمّل محرّك SQL.' });
    });
  }

  root.BM_TRY_LANGS = {
    list: LANGS,
    byId: byId,
    esc: esc,
    isRunnable: function (id) { return id !== 'java'; },
    sqlReady: function () { return !!sqlP; },
    resetDb: resetSqlDb,
    run: function (id, code, cb) {
      if (id === 'js') return runJS(code, cb);
      if (id === 'sql') return runSQL(code, cb);
      if (id === 'json') return cb(runJSON(code));
      return cb({ ok: true, preview: true, doc: previewDoc(id, code) });
    }
  };
})(window);
