// برنامج الدراسة الذكي - كل الحساب والشاشات هنا

var days = ["السبت", "الأحد", "الاثنين", "الثلاثاء", "الأربعاء", "الخميس", "الجمعة"];
var classes = ["الصف الأول الإعدادي", "الصف الثاني الإعدادي", "الصف الثالث الإعدادي",
               "الصف الأول الثانوي", "الصف الثاني الثانوي", "الصف الثالث الثانوي"];
var subjects = ["رياضيات", "علوم", "لغة عربية", "لغة إنجليزية", "لغة ثانية", "دراسات اجتماعية", "", ""];

// دروس المنهج (نفس اللي في curriculum.json)
var curriculum = {
 "الصف الأول الثانوي": {
  "رياضيات": [
   "الأعداد الحقيقية",
   "المعادلات والمتباينات",
   "الدوال",
   "حساب المثلثات",
   "الهندسة التحليلية",
   "الإحصاء"
  ],
  "علوم": [
   "التركيب الذري",
   "الجدول الدوري",
   "الروابط الكيميائية",
   "الحركة والقوى",
   "الطاقة",
   "الخلية والانقسام"
  ],
  "لغة عربية": [
   "المبتدأ والخبر",
   "كان وأخواتها",
   "إن وأخواتها",
   "التشبيه",
   "الاستعارة",
   "الكناية",
   "قراءة ونصوص"
  ],
  "لغة إنجليزية": [
   "الأزمنة",
   "المبني للمجهول",
   "الكلام المنقول",
   "الشرط",
   "المفردات",
   "القراءة والكتابة"
  ],
  "لغة ثانية": [
   "التحيات والتعريف بالنفس",
   "الأدوات والجمع",
   "فعل être",
   "فعل avoir",
   "الأرقام والأيام",
   "الحياة اليومية"
  ],
  "دراسات اجتماعية": [
   "جغرافيا مصر",
   "الموارد والاقتصاد",
   "تاريخ مصر القديم",
   "الحضارة الإسلامية",
   "الدستور والمواطنة"
  ]
 }
};

var grades = [];
var free = [];
var plans = [];
var chosen = 0;
var studentName = "";
var myClass = classes[3];
var studyTimer = null;
var studyLeft = 0;
var studyOn = false;
var studyIndex = 0;
var studyNo = 1;
var lock = null;
var fired = "";

var i;
for (i = 0; i < subjects.length; i++) {
  grades.push({ name: subjects[i], mark: "", max: "", per: "", lessons: "" });
}
for (i = 0; i < 7; i++) {
  free.push({ from: "", to: "" });
}

// بتحول "7:30" لدقايق من أول اليوم
function toMin(t) {
  if (!t) return -1;
  var p = String(t).split(":");
  if (p.length < 2) return -1;
  var h = Number(p[0]);
  var m = Number(p[1]);
  if (isNaN(h) || isNaN(m)) return -1;
  return h * 60 + m;
}

// بتحول الدقايق لوقت زي 7:00م
function timeText(min) {
  var h = Math.floor(min / 60);
  var m = min % 60;
  var half = h < 12 ? "ص" : "م";
  var x = h % 12;
  if (x === 0) x = 12;
  return x + ":" + (m < 10 ? "0" : "") + m + half;
}

// بتحول النص لرقم، وبترجع null لو مش رقم
function readNum(t) {
  t = String(t || "").trim();
  if (t === "") return null;
  t = t.replace(/[٠-٩]/g, function (c) { return "٠١٢٣٤٥٦٧٨٩".indexOf(c); });
  t = t.replace(/[۰-۹]/g, function (c) { return "۰۱۲۳۴۵۶۷۸۹".indexOf(c); });
  t = t.replace("٫", ".").replace(",", ".");
  if (isNaN(Number(t))) return null;
  return Number(t);
}

// بيكتب الساعات بالشكل الصح: ساعة / ساعتين / 3 ساعات
function hoursText(h) {
  return minsText(Math.round(h * 60));
}

// بيكتب عدد الجلسات بالشكل الصح
function sessText(n) {
  if (n === 1) return "جلسة واحدة";
  if (n === 2) return "جلستين";
  if (n >= 3 && n <= 10) return n + " جلسات";
  return n + " جلسة";
}

// بيكتب المدة بالدقايق أو الساعات
function minsText(m) {
  if (m < 60) return m + " دقيقة";
  var hh = Math.floor(m / 60);
  var mm = m % 60;
  var base;
  if (hh === 1) base = "ساعة";
  else if (hh === 2) base = "ساعتين";
  else if (hh <= 10) base = hh + " ساعات";
  else base = hh + " ساعة";
  if (mm === 0) return base;
  if (mm === 30) return base + " ونص";
  return base + " و" + mm + " دقيقة";
}

function round1(n) {
  return Math.round(n * 10) / 10;
}

// بيوزع الجلسات على المواد. كل مادة تاخد جلسة، والباقي بنسبة الأولوية
function dist(prio, units) {
  var out = [];
  var i;
  for (i = 0; i < prio.length; i++) out.push(0);
  if (prio.length === 0 || units <= 0) return out;

  if (units < prio.length) {
    var order = [];
    for (i = 0; i < prio.length; i++) order.push(i);
    order.sort(function (a, b) { return prio[b] - prio[a]; });
    for (i = 0; i < units; i++) out[order[i]] = 1;
    return out;
  }

  for (i = 0; i < prio.length; i++) out[i] = 1;
  var rest = units - prio.length;
  var sum = 0;
  for (i = 0; i < prio.length; i++) sum = sum + prio[i];

  var share = [];
  for (i = 0; i < prio.length; i++) {
    if (sum <= 0) share.push(rest / prio.length);
    else share.push(rest * prio[i] / sum);
  }

  var got = 0;
  for (i = 0; i < prio.length; i++) {
    out[i] = out[i] + Math.floor(share[i]);
    got = got + Math.floor(share[i]);
  }

  var left = rest - got;
  var idx = [];
  for (i = 0; i < prio.length; i++) idx.push(i);
  idx.sort(function (a, b) { return (share[b] - Math.floor(share[b])) - (share[a] - Math.floor(share[a])); });
  for (i = 0; i < left; i++) out[idx[i]] = out[idx[i]] + 1;

  return out;
}

// بيعمل كل المواعيد الفاضية في الأسبوع
function buildSlots(len) {
  var out = [];
  for (var d = 0; d < 7; d++) {
    var a = toMin(free[d].from);
    var b = toMin(free[d].to);
    if (a < 0 || b < 0 || b - a < len) continue;
    for (var t = a; t + len <= b; t = t + len) {
      out.push({ day: d, min: t, used: false });
    }
  }
  return out;
}

// بيحسب مجموع الوقت المتاح في الأسبوع بالساعات
function freeHours() {
  var sum = 0;
  for (var d = 0; d < 7; d++) {
    var a = toMin(free[d].from);
    var b = toMin(free[d].to);
    if (a >= 0 && b > a) sum = sum + (b - a);
  }
  return sum / 60;
}

// بيعمل جدول واحد
function calc(list, kind) {
  var i, d;
  var per = 0;
  for (i = 0; i < list.length; i++) per = per + list[i].per;

  var len = 30;
  var power = 1;
  var title = "توزيع متوازن";
  var note = "الوقت بيتوزع بنسبة الأولوية.";

  if (kind === "focus") {
    power = 1.8;
    title = "تركيز على الأضعف";
    note = "أكبر وقت للمواد اللي فيها أكبر فجوة.";
  }
  if (kind === "short") {
    power = 0.6;
    len = 20;
    title = "جلسات أقصر متفرقة";
    note = "جلسات 20 دقيقة، وكل مادة بتتكرر على أيام أكتر.";
  }

  var slots = buildSlots(len);
  var units = slots.length;

  var rows = [];
  var prio = [];

  for (i = 0; i < list.length; i++) {
    var pct = list[i].mark / list[i].max * 100;
    var gap = 100 - pct;
    var w = per > 0 ? list[i].per / per : 0;
    var p = gap * w;
    prio.push(p);
    rows.push({ name: list[i].name, mark: list[i].mark, max: list[i].max,
                pct: pct, gap: gap, prio: p, min: 0, count: 0 });
  }

  var weights = [];
  for (i = 0; i < prio.length; i++) weights.push(Math.pow(prio[i], power));

  var got = dist(weights, units);

  // ترتيب المواد من الأضعف للأقوى
  var order = [];
  for (i = 0; i < rows.length; i++) order.push(i);
  order.sort(function (a, b) { return weights[b] - weights[a]; });

  // عدد الجلسات في كل يوم
  var perDay = [];
  for (d = 0; d < 7; d++) perDay.push(0);
  var sessions = [];

  for (i = 0; i < order.length; i++) {
    var s = order[i];
    rows[s].count = got[s];
    for (var k = 0; k < got[s]; k++) {
      var pick = -1;
      // نختار اليوم اللي فيه أقل جلسات وفيه ميعاد فاضي
      for (d = 0; d < 7; d++) {
        var hasFree = false;
        for (var z = 0; z < slots.length; z++) {
          if (slots[z].day === d && !slots[z].used) hasFree = true;
        }
        if (!hasFree) continue;
        if (pick === -1 || perDay[d] < perDay[pick]) pick = d;
      }
      if (pick === -1) break;

      // ناخد أول ميعاد فاضي في اليوم ده
      for (z = 0; z < slots.length; z++) {
        if (slots[z].day === pick && !slots[z].used) {
          slots[z].used = true;
          perDay[pick] = perDay[pick] + 1;
          sessions.push({ day: pick, min: slots[z].min, index: s, no: rows[s].count - got[s] + k + 1 });
          break;
        }
      }
    }
  }

  sessions.sort(function (a, b) { return a.day - b.day || a.min - b.min; });

  var mins = [];
  for (d = 0; d < 7; d++) mins.push(perDay[d] * len);

  var total = 0;
  for (i = 0; i < rows.length; i++) {
    rows[i].min = rows[i].count * len;
    total = total + rows[i].min;
  }

  var sum = 0;
  for (i = 0; i < prio.length; i++) sum = sum + prio[i];
  for (i = 0; i < rows.length; i++) {
    rows[i].share = sum > 0 ? prio[i] / sum * 100 : 100 / rows.length;
  }

  var plan = { kind: kind, title: title, note: note, len: len, rows: rows,
               sessions: sessions, mins: mins, total: total };
  addLessons(plan, list);
  return plan;
}

// بيوزع دروس كل مادة على جلساتها بالترتيب
function addLessons(plan, list) {
  var i, j;
  var byName = {};
  for (i = 0; i < list.length; i++) {
    var lines = String(list[i].lessons || "").split("\n");
    var clean = [];
    for (j = 0; j < lines.length; j++) {
      if (lines[j].trim() !== "") clean.push(lines[j].trim());
    }
    byName[list[i].name] = clean;
  }

  for (i = 0; i < plan.rows.length; i++) {
    var name = plan.rows[i].name;
    var lessons = byName[name] || [];
    var mine = [];
    for (j = 0; j < plan.sessions.length; j++) {
      if (plan.sessions[j].index === i) mine.push(plan.sessions[j]);
    }
    for (j = 0; j < mine.length; j++) mine[j].lesson = "";
    if (lessons.length === 0 || mine.length === 0) continue;

    var chunk = Math.ceil(lessons.length / mine.length);
    for (j = 0; j < mine.length; j++) {
      var part = lessons.slice(j * chunk, (j + 1) * chunk);
      mine[j].lesson = part.join(" + ");
    }
  }
}

// بيملا الدروس من منهج الصف المختار

// شريط الخطوات
function stepBar(n) {
  var h = '<div class="steps">';
  for (var i = 1; i <= 3; i++) {
    h += '<i class="' + (i <= n ? "on" : "") + '"></i>';
  }
  h += '</div><div class="step-label">خطوة ' + n + ' من 3</div>';
  return h;
}

function bottomBar(html) {
  return '<div class="bottom"><div class="inner">' + html + '</div></div>';
}

// بيعد سطور الدروس
function countLines(text) {
  var lines = String(text || "").split("\n");
  var n = 0;
  for (var i = 0; i < lines.length; i++) {
    if (lines[i].trim() !== "") n++;
  }
  if (n === 0) return "فاضية";
  return String(n);
}

// خطوة ١: الاسم والصف
function showStep1(msg) {
  var h = stepBar(1);
  if (msg) h = h + '<div class="err">' + msg + '</div>';
  h = h + '<div class="card"><h2>إنت مين؟</h2>';
  h = h + '<div class="field"><label>اسمك (لو تحب)</label><input id="student" value="' + studentName + '"></div>';
  h = h + '<div class="field"><label>الصف</label><select id="myclass">';
  for (var i = 0; i < classes.length; i++) {
    h = h + '<option';
    if (classes[i] === myClass) h = h + ' selected';
    h = h + '>' + classes[i] + '</option>';
  }
  h = h + '</select></div></div>';
  h = h + bottomBar('<button class="btn" onclick="next1()">التالي</button>');
  document.getElementById("app").innerHTML = h;
}

function next1() {
  studentName = document.getElementById("student").value;
  myClass = document.getElementById("myclass").value;
  fillFromCurriculum(true);
  showStep2();
  window.scrollTo(0, 0);
}

// خطوة ٢: أيام الأسبوع
function dayCard(d) {
  var on = free[d].from !== "" && free[d].to !== "";
  var h = '<div class="daycard' + (on ? " on" : "") + '">';
  h = h + '<button class="dayhead" onclick="toggleDay(' + d + ')">';
  h = h + '<span class="dname">' + days[d] + '</span>';

  var state = "مش فاضي";
  if (on) {
    var mins = toMin(free[d].to) - toMin(free[d].from);
    state = mins > 0 ? minsText(mins) : "راجع الوقت";
  }
  h = h + '<span class="dstate">' + state + '</span>';
  h = h + '<span class="dot"></span></button>';

  if (on) {
    h = h + '<div class="daybody">';
    h = h + '<div class="chips">';
    var presets = [["4م - 7م", "16:00", "19:00"], ["5م - 8م", "17:00", "20:00"],
                   ["6م - 9م", "18:00", "21:00"], ["10ص - 1م", "10:00", "13:00"]];
    for (var i = 0; i < presets.length; i++) {
      var cls = (free[d].from === presets[i][1] && free[d].to === presets[i][2]) ? "chip on" : "chip";
      h = h + '<button class="' + cls + '" onclick="setRange(' + d + ',\'' + presets[i][1] + '\',\'' + presets[i][2] + '\')">' + presets[i][0] + '</button>';
    }
    h = h + '</div>';
    h = h + '<div class="times">';
    h = h + '<div><span>من</span><input type="time" value="' + free[d].from + '" onchange="setTime(' + d + ',\'from\',this.value)"></div>';
    h = h + '<div><span>إلى</span><input type="time" value="' + free[d].to + '" onchange="setTime(' + d + ',\'to\',this.value)"></div>';
    h = h + '</div>';
    if (mins > 0) {
      h = h + '<p class="note" style="margin:10px 0 0">من ' + timeText(toMin(free[d].from)) +
              ' لحد ' + timeText(toMin(free[d].to)) + ' · ' + minsText(mins) + '</p>';
    }
    h = h + '</div>';
  }
  h = h + '</div>';
  return h;
}

function showStep2() {
  var h = stepBar(2);
  h = h + '<div class="card"><h2>وقتك الفاضي</h2>';
  h = h + '<p class="note">دوس على اليوم اللي إنت فاضي فيه، واختار الوقت. اليوم اللي مش فاضي فيه سيبه مقفول.</p></div>';
  for (var d = 0; d < 7; d++) {
    h = h + dayCard(d);
  }
  h = h + bottomBar('<button class="btn ghost" onclick="showStep1()">رجوع</button>' +
                    '<button class="btn" onclick="next2()">التالي</button>');
  document.getElementById("app").innerHTML = h;
}

function toggleDay(d) {
  if (free[d].from !== "" && free[d].to !== "") {
    free[d].from = "";
    free[d].to = "";
  } else {
    free[d].from = "16:00";
    free[d].to = "19:00";
  }
  showStep2();
}

function setRange(d, from, to) {
  free[d].from = from;
  free[d].to = to;
  showStep2();
}

function setTime(d, which, value) {
  free[d][which] = value;
  showStep2();
}

function next2() {
  var total = 0;
  for (var d = 0; d < 7; d++) {
    var a = toMin(free[d].from);
    var b = toMin(free[d].to);
    if (free[d].from === "" && free[d].to === "") continue;
    if (a < 0 || b < 0) {
      showStep2();
      alert("وقت يوم " + days[d] + " ناقص.");
      return;
    }
    if (b <= a) {
      showStep2();
      alert("وقت يوم " + days[d] + " لازم تكون النهاية بعد البداية.");
      return;
    }
    total = total + (b - a);
  }
  if (total === 0) {
    showStep2();
    alert("اختار وقت فاضي في يوم واحد على الأقل.");
    return;
  }
  showStep3();
  window.scrollTo(0, 0);
}

// خطوة ٣: الدرجات والدروس
function showStep3(msg) {
  var h = stepBar(3);
  if (msg) h = h + '<div class="err">' + msg + '</div>';
  h = h + '<div class="card"><h2>درجاتك ودروسك</h2>';
  h = h + '<p class="note">اكتب درجتك والنهاية العظمى، وعدد حصص المادة في الأسبوع. ' +
          'لو مش بتدرس مادة سيب سطرها فاضي.</p></div>';

  for (var i = 0; i < grades.length; i++) {
    var name = String(grades[i].name || "").trim();
    var hasBook = curriculum[myClass] && curriculum[myClass][name];
    h = h + '<div class="subcard">';
    h = h + '<input id="n' + i + '" value="' + grades[i].name + '" placeholder="اسم المادة" aria-label="اسم المادة">';
    h = h + '<div class="three">';
    h = h + '<div><span>درجتك</span><input id="m' + i + '" inputmode="decimal" value="' + grades[i].mark + '"></div>';
    h = h + '<div><span>النهاية</span><input id="x' + i + '" inputmode="decimal" value="' + grades[i].max + '"></div>';
    h = h + '<div><span>الحصص</span><input id="p' + i + '" inputmode="decimal" value="' + grades[i].per + '"></div>';
    h = h + '</div>';
    h = h + '<details class="les"><summary>الدروس <span class="cnt">' +
            countLines(grades[i].lessons) + '</span></summary>';
    h = h + '<textarea id="l' + i + '" rows="4" placeholder="سطر لكل درس">' + grades[i].lessons + '</textarea>';
    if (!curriculum[myClass]) {
      h = h + '<p class="note">منهج الصف ده هيضاف بعدين. اكتب دروسك إنت.</p>';
    } else if (hasBook) {
      h = h + '<button type="button" class="mini" onclick="fillOne(' + i + ')">املأ من المنهج</button>';
    }
    h = h + '</details></div>';
  }

  h = h + bottomBar('<button class="btn ghost" onclick="showStep2()">رجوع</button>' +
                    '<button class="btn" onclick="finish()">اعمل الجدول</button>');
  document.getElementById("app").innerHTML = h;
}
// بيملا الدروس من منهج الصف المختار
function fillFromCurriculum(force) {
  var book = curriculum[myClass];
  if (!book) return;
  for (var i = 0; i < grades.length; i++) {
    var name = String(grades[i].name || "").trim();
    if (!book[name]) continue;
    if (!force && String(grades[i].lessons || "").trim() !== "") continue;
    grades[i].lessons = book[name].join("\n");
  }
}

function fillOne(i) {
  var book = curriculum[myClass];
  if (!book) return;
  var name = String(grades[i].name || "").trim();
  if (!book[name]) return;
  var box = document.getElementById("l" + i);
  box.value = book[name].join("\n");
  grades[i].lessons = box.value;
}

function saveForm() {
  for (var i = 0; i < grades.length; i++) {
    if (!document.getElementById("n" + i)) continue;
    grades[i].name = document.getElementById("n" + i).value;
    grades[i].mark = document.getElementById("m" + i).value;
    grades[i].max = document.getElementById("x" + i).value;
    grades[i].per = document.getElementById("p" + i).value;
    grades[i].lessons = document.getElementById("l" + i).value;
  }
}

// بيتأكد من الأرقام. بيرجع المواد أو رسالة خطأ
function checkForm() {
  var list = [];
  for (var i = 0; i < grades.length; i++) {
    var g = grades[i];
    var name = String(g.name || "").trim();
    var m = String(g.mark || "").trim();
    var x = String(g.max || "").trim();
    var p = String(g.per || "").trim();

    if (name === "" && m === "" && x === "" && p === "") continue;
    if (name === "") return "في سطر من غير اسم مادة.";
    if (m === "" || x === "" || p === "") return "في خانة فاضية في " + name + ".";

    var mm = readNum(m), xx = readNum(x), pp = readNum(p);
    if (mm === null || xx === null || pp === null) return "في حروف مكان أرقام في " + name + ".";
    if (xx <= 0) return "النهاية العظمى في " + name + " لازم تكون أكبر من صفر.";
    if (mm > xx) return "درجة " + name + " أكبر من النهاية العظمى.";
    if (mm < 0 || pp < 0) return "الأرقام في " + name + " مش ممكن تكون بالسالب.";

    list.push({ name: name, mark: mm, max: xx, per: pp, lessons: g.lessons });
  }
  if (list.length === 0) return "اكتب مادة واحدة على الأقل.";
  return list;
}

function finish() {
  saveForm();
  var list = checkForm();
  if (typeof list === "string") {
    showStep3(list);
    window.scrollTo(0, 0);
    return;
  }
  plans = [calc(list, "focus"), calc(list, "normal"), calc(list, "short")];
  showPlans();
  window.scrollTo(0, 0);
}

// شاشة الجداول التلاتة
function showPlans() {
  var i, j;
  var h = stepBar(3);
  h = h + '<div class="card"><h2>اختار جدولك</h2>';
  h = h + '<p class="note">مجموع وقتك المتاح: ' + hoursText(freeHours()) + ' في الأسبوع. ' +
          'التلات جداول بيستخدموا نفس الوقت، والفرق في توزيع الوقت على المواد.</p></div>';

  for (i = 0; i < plans.length; i++) {
    var p = plans[i];
    h = h + '<div class="card plan' + (i === chosen ? " on" : "") + '" onclick="pick(' + i + ')">';
    h = h + '<div class="planhead"><h2>' + p.title + '</h2><span class="pick"></span></div>';
    h = h + '<p class="note">' + p.note + '</p>';
    h = h + '<div class="summary">';
    h = h + '<div><b>' + hoursText(p.total / 60) + '</b>في الأسبوع</div>';
    h = h + '<div><b>' + sessText(p.sessions.length) + '</b>عدد الجلسات</div>';
    h = h + '<div><b>' + p.len + ' دقيقة</b>طول الجلسة</div>';
    h = h + '</div>';
    h = h + '<div class="split">';
    for (j = 0; j < p.rows.length; j++) {
      h = h + '<div><b>' + p.rows[j].name + '</b><span>' + sessText(p.rows[j].count) + '</span></div>';
    }
    h = h + '</div></div>';
  }

  h = h + bottomBar('<button class="btn ghost" onclick="showStep3()">رجوع</button>' +
                    '<button class="btn" onclick="pickNext()">التالي</button>');
  document.getElementById("app").innerHTML = h;
}

function pick(i) {
  var y = window.scrollY;
  chosen = i;
  showPlans();
  window.scrollTo(0, y);
}

function pickNext() {
  showConfirm();
  window.scrollTo(0, 0);
}

function showConfirm() {
  var p = plans[chosen];
  var h = stepBar(3);
  h = h + '<div class="card"><h2>متأكد من الجدول ده؟</h2>';
  h = h + '<p><b>' + p.title + '</b></p>';
  h = h + '<p class="note">' + p.note + '</p>';
  h = h + '<div class="summary">';
  h = h + '<div><b>' + hoursText(p.total / 60) + '</b>في الأسبوع</div>';
  h = h + '<div><b>' + sessText(p.sessions.length) + '</b>عدد الجلسات</div>';
  h = h + '<div><b>' + p.len + ' دقيقة</b>طول الجلسة</div>';
  h = h + '</div>';
  h = h + '<div class="split">';
  for (var i = 0; i < p.rows.length; i++) {
    h = h + '<div><b>' + p.rows[i].name + '</b><span>' + sessText(p.rows[i].count) + '</span></div>';
  }
  h = h + '</div></div>';
  h = h + bottomBar('<button class="btn ghost" onclick="showPlans()">رجوع</button>' +
                    '<button class="btn" onclick="okPlan()">أيوه، اعتمد</button>');
  document.getElementById("app").innerHTML = h;
}

function okPlan() {
  showSchedule();
  window.scrollTo(0, 0);
}

// نص العد التنازلي
function countdownText(nx, p) {
  if (!nx) return "مفيش جلسة جاية.";
  var now = new Date();
  var name = p.rows[nx.index].name;
  var diff = Math.round((nx.when.getTime() - now.getTime()) / 60000);
  if (diff <= 0) return "وقت مذاكرة " + name + " دلوقتي";

  var today = now.toDateString();
  var tomorrow = new Date(now.getTime() + 86400000).toDateString();
  var day = nx.when.toDateString();

  if (day !== today) {
    if (day === tomorrow) return "بكرة الساعة " + timeText(nx.min);
    return days[nx.day] + " الساعة " + timeText(nx.min);
  }

  var hh = Math.floor(diff / 60);
  var mm = diff % 60;
  if (hh > 0 && mm > 0) return "باقي " + hh + " ساعة و" + mm + " دقيقة";
  if (hh > 0) return "باقي " + hh + " ساعة";
  return "باقي " + mm + " دقيقة";
}

// أقرب جلسة
function nextSession(p) {
  if (!p || p.sessions.length === 0) return null;
  var now = new Date();
  var today = (now.getDay() + 1) % 7;
  for (var add = 0; add < 8; add++) {
    var d = new Date(now.getTime() + add * 86400000);
    var best = null;
    for (var i = 0; i < p.sessions.length; i++) {
      var s = p.sessions[i];
      if (s.day !== (today + add) % 7) continue;
      var when = new Date(d.getFullYear(), d.getMonth(), d.getDate(),
                          Math.floor(s.min / 60), s.min % 60, 0);
      if (when.getTime() <= now.getTime()) continue;
      if (best === null || when.getTime() < best.when.getTime()) {
        best = { when: when, day: s.day, min: s.min, index: s.index, no: s.no, lesson: s.lesson };
      }
    }
    if (best !== null) return best;
  }
  return null;
}

function explainText() {
  return '<details><summary>إزاي البرنامج حسب؟</summary>' +
    '<p>نسبة المادة = (درجتك ÷ النهاية) × 100، والفجوة = 100 − النسبة، ' +
    'والوزن = حصص المادة ÷ مجموع الحصص، والأولوية = الفجوة × الوزن.</p>' +
    '<p>البرنامج بيعمل جلسات في كل وقت إنت فاضي فيه، وبيوزعها على المواد بنسبة الأولوية، ' +
    'وكل مادة بتاخد جلسة على الأقل.</p>' +
    '<p>ودروسك بتتوزع على جلسات المادة بالترتيب اللي كتبتها بيه.</p>' +
    '<p>ملحوظة: البرنامج مش بيستخدم ذكاء اصطناعي متدرب. دي معادلات واضحة.</p></details>';
}

// شاشة الجدول
function showSchedule() {
  var p = plans[chosen];
  var nx = nextSession(p);
  var d, i;

  var h = '<div class="nextbox"><div class="big2" id="cd">' + countdownText(nx, p) + '</div>';
  if (nx) {
    h = h + '<p class="line note">' + p.rows[nx.index].name + ' · ' + minsText(p.len) +
            (nx.lesson ? ' · ' + nx.lesson : '') + '</p>';
  }
  h = h + '</div>';

  var weak = p.rows[0];
  for (i = 0; i < p.rows.length; i++) {
    if (p.rows[i].prio > weak.prio) weak = p.rows[i];
  }

  h = h + '<div class="card"><div class="summary">';
  h = h + '<div><b>' + weak.name + '</b>أضعف مادة (' + round1(weak.pct) + '%)</div>';
  h = h + '<div><b>' + hoursText(p.total / 60) + '</b>مذاكرة في الأسبوع</div>';
  h = h + '<div><b>' + sessText(p.sessions.length) + '</b>عدد الجلسات</div>';
  h = h + '</div></div>';

  h = h + '<div class="card"><h2>نقاط الضعف</h2>';
  var sorted = [];
  for (i = 0; i < p.rows.length; i++) sorted.push(p.rows[i]);
  sorted.sort(function (a, b) { return b.prio - a.prio; });
  for (i = 0; i < sorted.length; i++) {
    h = h + '<div class="bar"><span class="bn">' + sorted[i].name + '</span>' +
            '<span class="bt"><i style="width:' + Math.round(sorted[i].pct) + '%"></i></span>' +
            '<b>' + round1(sorted[i].pct) + '%</b></div>';
  }
  h = h + '<p class="note" style="margin:10px 0 0">النسبة دي هي درجتك من النهاية. ' +
          'البرنامج بيدي وقت أكتر للمادة اللي نسبتها أقل.</p></div>';

  h = h + '<div class="card"><h2>الجدول</h2><table><tbody>';
  for (d = 0; d < 7; d++) {
    var list = [];
    for (i = 0; i < p.sessions.length; i++) {
      if (p.sessions[i].day === d) list.push(p.sessions[i]);
    }
    h = h + '<tr class="dayrow"><td colspan="3">' + days[d] +
            '<small>' + (list.length ? hoursText(p.mins[d] / 60) : "مفيش مذاكرة") + '</small></td></tr>';
    for (i = 0; i < list.length; i++) {
      var s = list[i];
      h = h + '<tr>';
      h = h + '<td class="when">' + timeText(s.min) + '<br><small class="note">' + p.len + ' دقيقة</small></td>';
      h = h + '<td class="lesson"><span class="sname">' + p.rows[s.index].name + '</span>';
      if (s.lesson) h = h + '<span class="lname">' + s.lesson + '</span>';
      h = h + '</td>';
      h = h + '<td class="act"><button class="mini" onclick="showStudy(' + s.index + ',' + s.no + ')">ابدأ</button></td>';
      h = h + '</tr>';
    }
  }
  h = h + '</tbody></table></div>';

  h = h + '<div class="card">' + explainText() + '</div>';

  var startBtn = "";
  if (nx) {
    startBtn = '<button class="btn" onclick="showStudy(' + nx.index + ',' + nx.no + ')">ابدأ أقرب جلسة</button>';
  } else {
    startBtn = '<button class="btn" onclick="showPlans()">الجداول الأخرى</button>';
  }
  h = h + bottomBar('<button class="btn ghost" onclick="window.print()">طباعة</button>' + startBtn);
  document.getElementById("app").innerHTML = h;
}

// وضع المذاكرة
function showStudy(index, no) {
  var p = plans[chosen];
  var r = p.rows[index];
  var lesson = "";
  var when = "";
  for (var i = 0; i < p.sessions.length; i++) {
    if (p.sessions[i].index === index && p.sessions[i].no === no) {
      lesson = p.sessions[i].lesson || "";
      when = days[p.sessions[i].day] + " " + timeText(p.sessions[i].min);
    }
  }
  studyIndex = index;
  studyNo = no;
  studyLeft = p.len * 60;
  studyOn = false;
  if (studyTimer) {
    clearInterval(studyTimer);
    studyTimer = null;
  }

  var h = '<div class="card"><h2>وضع المذاكرة</h2>';
  h = h + '<p style="font-family:\'Noto Kufi Arabic\',sans-serif;font-size:26px;margin:0 0 6px">' + r.name + '</p>';
  if (lesson) h = h + '<p><b>' + lesson + '</b></p>';
  h = h + '<p class="note">' + when + ' · الجلسة ' + no + ' من ' + r.count + ' · ' + p.len + ' دقيقة</p>';
  h = h + '<p class="timer" id="tmr">' + p.len + ':00</p>';
  h = h + '<p class="note" id="st">اضغط «ابدأ» عشان العداد يشتغل.</p>';
  h = h + '<p class="note">ملحوظة: البرنامج مش بيقفل شاشة الموبايل ولا بيمنع فتح تطبيقات تانية. ' +
          'هو بيفتح شاشة كاملة، وبيحاول يخلي الشاشة منورة، وبيبعت تنبيه في ميعاد الجلسة لو البرنامج مفتوح.</p>';
  h = h + '</div>';
  h = h + '<div class="warnbox" id="warn">الجلسة لسه ما خلصتش. ' +
          '<button class="btn" onclick="backTo()">رجوع</button></div>';

  var bar = '<button class="btn ghost" onclick="showSchedule()">رجوع</button>';
  bar = bar + '<button class="btn" id="go1" onclick="startTimer()">ابدأ</button>';
  bar = bar + '<button class="btn" id="early" style="display:none" onclick="endEarly()">خلصت بدري</button>';
  if (no < r.count) {
    bar = bar + '<button class="btn" id="next" style="display:none" onclick="showStudy(' + index + ',' + (no + 1) + ')">الجلسة التالية</button>';
  }
  h = h + bottomBar(bar);

  document.getElementById("app").innerHTML = h;
}

function startTimer() {
  if (studyOn) return;
  studyOn = true;
  document.getElementById("go1").style.display = "none";
  document.getElementById("early").style.display = "inline-block";
  document.getElementById("st").textContent = "الجلسة شغالة. ركز في مادتك.";

  if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(function () {});
  }
  wakeOn();
  window.onbeforeunload = function () { return "الجلسة لسه ما خلصتش."; };

  studyTimer = setInterval(function () {
    studyLeft = studyLeft - 1;
    var m = Math.floor(studyLeft / 60);
    var s = studyLeft % 60;
    var t = document.getElementById("tmr");
    if (t) t.textContent = m + ":" + (s < 10 ? "0" : "") + s;
    if (studyLeft <= 0) stopSession();
  }, 1000);
}

function stopSession() {
  var p = plans[chosen];
  studyOn = false;
  if (studyTimer) {
    clearInterval(studyTimer);
    studyTimer = null;
  }
  window.onbeforeunload = null;
  wakeOff();

  var left = p.rows[studyIndex].count - studyNo;
  var t = document.getElementById("tmr");
  if (t) t.textContent = "خلصت";
  var st = document.getElementById("st");
  if (st) {
    if (left > 0) st.textContent = "خلصت الجلسة. فاضلك " + sessText(left) + " في " + p.rows[studyIndex].name + ".";
    else st.textContent = "خلصت الجلسة. دي كانت آخر جلسة في " + p.rows[studyIndex].name + ".";
  }
  if (document.getElementById("go1")) document.getElementById("go1").style.display = "none";
  if (document.getElementById("early")) document.getElementById("early").style.display = "none";
  if (document.getElementById("next") && left > 0) document.getElementById("next").style.display = "inline-block";
  if (document.getElementById("warn")) document.getElementById("warn").style.display = "none";
  if (document.fullscreenElement) document.exitFullscreen();
}

function endEarly() {
  if (!studyOn) return;
  if (confirm("متأكد؟ الوقت اللي فاضل هيضيع.")) stopSession();
}

function backTo() {
  document.getElementById("warn").style.display = "none";
  if (document.documentElement.requestFullscreen) {
    document.documentElement.requestFullscreen().catch(function () {});
  }
  wakeOn();
}

document.addEventListener("fullscreenchange", function () {
  if (studyOn && !document.fullscreenElement && document.getElementById("warn")) {
    document.getElementById("warn").style.display = "block";
  }
});

function wakeOn() {
  try {
    if ("wakeLock" in navigator) {
      navigator.wakeLock.request("screen").then(function (l) { lock = l; }).catch(function () {});
    }
  } catch (e) {}
}

function wakeOff() {
  try { if (lock) { lock.release(); lock = null; } } catch (e) {}
}

function beep() {
  try {
    var c = new (window.AudioContext || window.webkitAudioContext)();
    var o = c.createOscillator();
    var g = c.createGain();
    o.connect(g);
    g.connect(c.destination);
    o.frequency.value = 660;
    g.gain.value = 0.08;
    o.start();
    setTimeout(function () { o.stop(); c.close(); }, 400);
  } catch (e) {}
}

function askNotify() {
  if (!("Notification" in window)) {
    alert("المتصفح ده مش بيدعم التنبيهات.");
    return;
  }
  Notification.requestPermission();
}

// كل شوية بنبص لو ميعاد جلسة جانا
setInterval(function () {
  if (plans.length === 0) return;
  var p = plans[chosen];
  var nx = nextSession(p);
  if (!nx) return;
  var now = new Date();
  var gap = nx.when.getTime() - now.getTime();
  var key = nx.when.getTime() + "-" + nx.index;

  var box = document.getElementById("cd");
  if (box) box.textContent = countdownText(nx, p);

  if (gap <= 0 && gap > -60000 && fired !== key) {
    fired = key;
    beep();
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("وقت المذاكرة", { body: p.rows[nx.index].name + (nx.lesson ? " · " + nx.lesson : "") });
    }
    showStudy(nx.index, nx.no);
  }
}, 20000);

showStep1();
