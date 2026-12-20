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
  if (h === 1) return "ساعة";
  if (h === 2) return "ساعتين";
  if (h === Math.floor(h) && h >= 3 && h <= 10) return h + " ساعات";
  return round1(h) + " ساعة";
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
function fillFromCurriculum(force) {
  var list = curriculum[myClass];
  if (!list) return;
  for (var i = 0; i < grades.length; i++) {
    var name = String(grades[i].name || "").trim();
    if (!list[name]) continue;
    var box = document.getElementById("l" + i);
    if (!box) continue;
    if (!force && box.value.trim() !== "") continue;
    box.value = list[name].join("\n");
    grades[i].lessons = box.value;
  }
}

function showForm(msg) {
  var h = "";
  if (msg) h = h + '<div class="err">' + msg + '</div>';
  h = h + '<form class="card" id="f1">';
  h = h + '<h2>١) بياناتك</h2>';
  h = h + '<div class="two">';
  h = h + '<div><label>اسمك (لو تحب)</label><input id="student" value="' + studentName + '"></div>';
  h = h + '<div><label>الصف</label><select id="myclass">';
  for (var i = 0; i < classes.length; i++) {
    h = h + '<option';
    if (classes[i] === myClass) h = h + ' selected';
    h = h + '>' + classes[i] + '</option>';
  }
  h = h + '</select></div></div>';

  h = h + '<h2 style="margin-top:18px">٢) وقتك الفاضي في الأسبوع</h2>';
  h = h + '<p class="note">اكتب في كل يوم إنت فاضي من إمتى لإمتى. اليوم اللي مش فاضي فيه سيبه فاضي.</p>';
  for (var d = 0; d < 7; d++) {
    h = h + '<div class="day-row">';
    h = h + '<span class="day-name">' + days[d] + '</span>';
    h = h + '<div class="tf"><span class="lbl">من</span><input type="time" id="from' + d + '" value="' + free[d].from + '"></div>';
    h = h + '<div class="tf"><span class="lbl">إلى</span><input type="time" id="to' + d + '" value="' + free[d].to + '"></div>';
    h = h + '</div>';
  }
  h = h + '<p class="note" id="hours-note"></p>';

  h = h + '<h2 style="margin-top:18px">٣) درجاتك ودروسك</h2>';
  h = h + '<p class="note">لو مش بتدرس مادة سيب سطرها فاضي. والدروس اكتبها سطر لكل درس.</p>';

  for (var j = 0; j < grades.length; j++) {
    h = h + '<div class="sub-card">';
    h = h + '<input id="n' + j + '" value="' + grades[j].name + '" placeholder="اسم المادة">';
    h = h + '<div class="three">';
    h = h + '<div><label>درجتك</label><input id="m' + j + '" inputmode="decimal" value="' + grades[j].mark + '"></div>';
    h = h + '<div><label>النهاية</label><input id="x' + j + '" inputmode="decimal" value="' + grades[j].max + '"></div>';
    h = h + '<div><label>الحصص</label><input id="p' + j + '" inputmode="decimal" value="' + grades[j].per + '"></div>';
    h = h + '</div>';
    var hasCur = curriculum[myClass] && curriculum[myClass][String(grades[j].name || "").trim()];
    h = h + '<label style="margin-top:8px">دروسك في المادة دي (سطر لكل درس)</label>';
    if (!curriculum[myClass]) {
      h = h + '<p class="note">منهج الصف ده هيضاف بعدين. اكتب دروسك إنت.</p>';
    }
    h = h + '<textarea id="l' + j + '" rows="3" placeholder="مثال: المعادلة الخطية">' + grades[j].lessons + '</textarea>';
    h = h + '<button type="button" class="mini" onclick="fillOne(' + j + ')">املأ من المنهج</button>';
    h = h + '</div>';
  }

  h = h + '<div class="actions"><button class="btn" type="submit">اعمل الجدول</button>';
  h = h + '<span class="note">الحساب على جهازك بس.</span></div>';
  h = h + '</form>';

  document.getElementById("app").innerHTML = h;
  document.getElementById("f1").onsubmit = function (e) {
    e.preventDefault();
    saveForm();
    go();
  };
  document.getElementById("myclass").onchange = function () {
    saveForm();
    fillFromCurriculum(false);
  };
  for (d = 0; d < 7; d++) {
    document.getElementById("from" + d).oninput = saveForm;
    document.getElementById("to" + d).oninput = saveForm;
  }
  saveForm();
  fillFromCurriculum(false);
}

function fillOne(i) {
  var list = curriculum[myClass];
  if (!list) return;
  var name = String(grades[i].name || "").trim();
  if (!list[name]) return;
  var box = document.getElementById("l" + i);
  box.value = list[name].join("\n");
  grades[i].lessons = box.value;
}

function saveForm() {
  var i;
  if (document.getElementById("student")) studentName = document.getElementById("student").value;
  if (document.getElementById("myclass")) myClass = document.getElementById("myclass").value;
  for (i = 0; i < 7; i++) {
    if (document.getElementById("from" + i)) free[i].from = document.getElementById("from" + i).value;
    if (document.getElementById("to" + i)) free[i].to = document.getElementById("to" + i).value;
  }
  for (i = 0; i < grades.length; i++) {
    if (!document.getElementById("n" + i)) continue;
    grades[i].name = document.getElementById("n" + i).value;
    grades[i].mark = document.getElementById("m" + i).value;
    grades[i].max = document.getElementById("x" + i).value;
    grades[i].per = document.getElementById("p" + i).value;
    grades[i].lessons = document.getElementById("l" + i).value;
  }
  var note = document.getElementById("hours-note");
  if (note) {
    var hh = freeHours();
    if (hh > 0) note.textContent = "مجموع الوقت المتاح: " + round1(hh) + " ساعة في الأسبوع.";
    else note.textContent = "لسه مفيش وقت متاح. اكتب الأوقات فوق.";
  }
}

// بيتأكد من الأرقام ويرجع المواد أو رسالة خطأ
function checkForm() {
  var i;
  var anyDay = false;
  for (i = 0; i < 7; i++) {
    var a = toMin(free[i].from);
    var b = toMin(free[i].to);
    if (free[i].from === "" && free[i].to === "") continue;
    if (a < 0 || b < 0) return "وقت يوم " + days[i] + " ناقص.";
    if (b <= a) return "وقت يوم " + days[i] + " لازم تكون النهاية بعد البداية.";
    anyDay = true;
  }
  if (!anyDay) return "اكتب وقت فاضي في يوم واحد على الأقل.";

  var list = [];
  for (i = 0; i < grades.length; i++) {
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

function go() {
  var list = checkForm();
  if (typeof list === "string") {
    showForm(list);
    window.scrollTo(0, 0);
    return;
  }
  plans = [calc(list, "focus"), calc(list, "normal"), calc(list, "short")];
  showPlans();
  window.scrollTo(0, 0);
}

function showPlans() {
  var h = '<div class="card"><h2>ثلاثة جداول</h2><p>كل جدول بيوزع وقتك بطريقة مختلفة. اختار اللي يناسبك.</p>';
  h = h + '<p class="note">مجموع وقتك المتاح: ' + hoursText(freeHours()) + ' في الأسبوع.</p></div>';

  for (var i = 0; i < plans.length; i++) {
    var p = plans[i];
    h = h + '<div class="card"><h2>' + (i + 1) + ') ' + p.title + '</h2>';
    h = h + '<p class="note">' + p.note + '</p>';
    h = h + '<p>المذاكرة: <strong>' + hoursText(p.total / 60) + '</strong> في الأسبوع، وكل جلسة <strong>' + p.len + '</strong> دقيقة.</p>';
    h = h + '<div class="scroll"><table><tr><th>المادة</th><th class="num">الوقت</th><th class="num">جلسات</th></tr>';
    for (var j = 0; j < p.rows.length; j++) {
      h = h + '<tr><td>' + p.rows[j].name + '</td><td class="num">' + p.rows[j].min +
              '</td><td class="num">' + p.rows[j].count + '</td></tr>';
    }
    h = h + '</table></div>';
    h = h + '<div class="actions"><button class="btn" onclick="pick(' + i + ')">اختار الجدول ده</button></div></div>';
  }

  h = h + '<div class="actions"><button class="btn ghost" onclick="showForm()">تعديل الأرقام</button></div>';
  document.getElementById("app").innerHTML = h;
}

function pick(i) {
  chosen = i;
  showConfirm();
  window.scrollTo(0, 0);
}

function showConfirm() {
  var p = plans[chosen];
  var h = '<div class="card"><h2>متأكد من الجدول ده؟</h2>';
  h = h + '<p>اخترت: <strong>' + p.title + '</strong></p>';
  h = h + '<p class="note">' + p.note + '</p>';
  h = h + '<p>هتذاكر ' + hoursText(p.total / 60) + ' في الأسبوع، وكل جلسة ' + p.len + ' دقيقة.</p>';
  h = h + '<div class="actions"><button class="btn" onclick="okPlan()">أيوه، اعتمد</button>';
  h = h + '<button class="btn ghost" onclick="showPlans()">رجوع</button></div></div>';
  document.getElementById("app").innerHTML = h;
}

function okPlan() {
  showSchedule();
  window.scrollTo(0, 0);
}

// نص العد التنازلي لأقرب جلسة
function countdownText(nx, p) {
  if (!nx) return "مفيش جلسة جاية.";
  var now = new Date();
  var name = p.rows[nx.index].name;
  var diff = Math.round((nx.when.getTime() - now.getTime()) / 60000);
  if (diff <= 0) return "وقت مذاكرة " + name + " دلوقتي";

  var today = now.toDateString();
  var tomorrow = new Date(now.getTime() + 86400000).toDateString();
  var whenDay = nx.when.toDateString();

  if (whenDay !== today) {
    if (whenDay === tomorrow) return "بكرة الساعة " + timeText(nx.min) + " — " + name;
    return days[nx.day] + " الساعة " + timeText(nx.min) + " — " + name;
  }

  var hh = Math.floor(diff / 60);
  var mm = diff % 60;
  if (hh > 0 && mm > 0) return "باقي " + hh + " ساعة و" + mm + " دقيقة على مذاكرة " + name;
  if (hh > 0) return "باقي " + hh + " ساعة على مذاكرة " + name;
  return "باقي " + mm + " دقيقة على مذاكرة " + name;
}

function showSchedule() {
  var p = plans[chosen];
  var h = "";
  var nx = nextSession(p);

  h = h + '<div class="next-box"><div id="cd">' + countdownText(nx, p) + '</div>';
  if (nx) {
    h = h + '<p class="note">' + days[nx.day] + ' ' + timeText(nx.min) + ' · ' + p.rows[nx.index].name +
            (nx.lesson ? ' · ' + nx.lesson : '') + '</p>';
    if (nx.when.getTime() - new Date().getTime() <= 0) {
      h = h + '<div class="actions"><button class="btn" onclick="showStudy(' + nx.index + ',' + nx.no + ')">ابدأ</button></div>';
    }
  }
  h = h + '<div class="actions"><button class="mini" onclick="askNotify()">فعّل التنبيهات</button></div></div>';

  var weak = p.rows[0];
  for (var i = 0; i < p.rows.length; i++) {
    if (p.rows[i].prio > weak.prio) weak = p.rows[i];
  }

  h = h + '<div class="card"><h2>الملخص</h2>';
  h = h + '<p><strong>' + p.title + '</strong></p>';
  h = h + '<p>أضعف مادة: ' + weak.name + ' (' + round1(weak.pct) + '%) · ' + hoursText(weak.min / 60) + ' في الأسبوع.</p>';
  h = h + '<p>إجمالي المذاكرة: ' + hoursText(p.total / 60) + ' في الأسبوع، بجلسة ' + p.len + ' دقيقة.</p>';
  h = h + '</div>';

  h = h + '<div class="card"><h2>الأسبوع</h2><div class="days">';
  for (var d = 0; d < 7; d++) {
    h = h + '<div class="day"><h3>' + days[d] + '</h3>';
    var dayList = [];
    for (i = 0; i < p.sessions.length; i++) {
      if (p.sessions[i].day === d) dayList.push(p.sessions[i]);
    }
    if (dayList.length === 0) {
      h = h + '<p class="note">مفيش مذاكرة في اليوم ده</p>';
    } else {
      h = h + '<ul>';
      for (i = 0; i < dayList.length; i++) {
        var s = dayList[i];
        h = h + '<li><span class="t">' + timeText(s.min) + '</span> ' + p.rows[s.index].name;
        if (s.lesson) h = h + ' · ' + s.lesson;
        h = h + ' <button class="mini" onclick="showStudy(' + s.index + ',' + s.no + ')">ابدأ</button></li>';
      }
      h = h + '</ul>';
    }
    if (p.mins[d] > 0) {
      h = h + '<p class="mins">إجمالي اليوم: ' + hoursText(p.mins[d] / 60) + '</p>';
    }
    h = h + '</div>';
  }
  h = h + '</div></div>';

  h = h + '<div class="card"><h2>المواد</h2><div class="scroll"><table>';
  h = h + '<tr><th>المادة</th><th class="num">درجتك</th><th class="num">النسبة</th><th class="num">الوقت</th></tr>';
  var order = [];
  for (i = 0; i < p.rows.length; i++) order.push(i);
  order.sort(function (a, b) { return p.rows[b].prio - p.rows[a].prio; });
  for (i = 0; i < order.length; i++) {
    var r = p.rows[order[i]];
    h = h + '<tr><td>' + r.name + '</td><td class="num">' + r.mark + ' من ' + r.max +
            '</td><td class="num">' + round1(r.pct) + '%</td><td class="num">' + r.min + ' دقيقة</td></tr>';
  }
  h = h + '</table></div></div>';

  h = h + '<div class="card">' + explainText() + '</div>';
  h = h + '<div class="actions"><button class="btn ghost" onclick="showPlans()">الجداول الأخرى</button>';
  h = h + '<button class="btn ghost" onclick="showForm()">تعديل الأرقام</button>';
  h = h + '<button class="btn" onclick="window.print()">طباعة</button></div>';

  document.getElementById("app").innerHTML = h;
}

function explainText() {
  return '<details><summary>إزاي البرنامج حسب؟</summary>' +
    '<p>نسبة المادة = (درجتك ÷ النهاية) × 100، والفجوة = 100 − النسبة، ' +
    'والوزن = حصص المادة ÷ مجموع الحصص، والأولوية = الفجوة × الوزن.</p>' +
    '<p>البرنامج بيعمل جلسات في كل وقت إنت فاضي فيه، وبعدين بيوزع الجلسات على المواد ' +
    'بنسبة الأولوية. وكل مادة بتاخد جلسة على الأقل.</p>' +
    '<p>ودروسك بتتوزع على جلسات المادة بالترتيب اللي كتبتها بيه.</p>' +
    '<p>ملحوظة: البرنامج مش بيستخدم ذكاء اصطناعي متدرب. دي معادلات واضحة.</p></details>';
}

// أقرب جلسة من دلوقتي
function nextSession(p) {
  if (!p || p.sessions.length === 0) return null;
  var now = new Date();
  var today = now.getDay();
  var best = null;
  for (var add = 0; add < 8; add++) {
    var d = new Date(now.getTime() + add * 86400000);
    for (var i = 0; i < p.sessions.length; i++) {
      var s = p.sessions[i];
      var jsDay = (today + add) % 7;
      if (s.day !== jsDay) continue;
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

function showStudy(index, no) {
  var p = plans[chosen];
  var r = p.rows[index];
  var lesson = "";
  var when = "";
  for (var i = 0; i < p.sessions.length; i++) {
    var s = p.sessions[i];
    if (s.index === index && s.no === no) {
      lesson = s.lesson || "";
      when = days[s.day] + " " + timeText(s.min);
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
  h = h + '<p class="big">' + r.name + '</p>';
  if (lesson) h = h + '<p><strong>' + lesson + '</strong></p>';
  h = h + '<p class="note">' + when + ' · الجلسة ' + no + ' من ' + r.count + ' · ' + p.len + ' دقيقة</p>';
  h = h + '<p class="timer" id="tmr">' + p.len + ':00</p>';
  h = h + '<p class="note" id="st">اضغط «ابدأ» عشان العداد يشتغل.</p>';
  h = h + '<div class="actions"><button class="btn" id="go1" onclick="startTimer()">ابدأ</button>';
  h = h + '<button class="btn ghost" id="early" style="display:none" onclick="endEarly()">خلصت بدري</button>';
  h = h + '<button class="btn ghost" id="back" style="display:none" onclick="showSchedule()">رجوع للجدول</button>';
  if (no < r.count) {
    h = h + '<button class="btn" id="next" style="display:none" onclick="showStudy(' + index + ',' + (no + 1) + ')">الجلسة اللي بعدها</button>';
  }
  h = h + '</div>';
  h = h + '<p class="note">ملحوظة: البرنامج مش بيقفل شاشة الموبايل ولا بيمنع فتح تطبيقات تانية. ' +
          'هو بيفتح شاشة كاملة، وبيحاول يخلي الشاشة منورة، وبيبعت تنبيه في ميعاد الجلسة لو البرنامج مفتوح.</p>';
  h = h + '</div>';
  h = h + '<div class="warnbox" id="warn">الجلسة لسه ما خلصتش. ' +
          '<button class="btn" onclick="backTo()">رجوع</button></div>';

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
    if (left > 0) st.textContent = "خلصت الجلسة. فاضلك " + left + " جلسة في " + p.rows[studyIndex].name + ".";
    else st.textContent = "خلصت الجلسة. دي كانت آخر جلسة في " + p.rows[studyIndex].name + ".";
  }
  if (document.getElementById("go1")) document.getElementById("go1").style.display = "none";
  if (document.getElementById("early")) document.getElementById("early").style.display = "none";
  if (document.getElementById("back")) document.getElementById("back").style.display = "inline-block";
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

showForm();
