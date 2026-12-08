/* Exercise checkers. Pure JS: (source, output, vars) -> {ok, msg} */
(function (root) {
  function normDigits(s) {
    return String(s).replace(/[\u0660-\u0669]/g, function (d) {
      return String('\u0660\u0661\u0662\u0663\u0664\u0665\u0666\u0667\u0668\u0669'.indexOf(d));
    });
  }
  function lines(out) {
    return normDigits(out || '').split('\n').map(function (s) { return s.trim(); }).filter(Boolean);
  }
  function strip(s) { return String(s).replace(/^[\s"']+|[\s"']+$/g, ''); }

  var CHECKS = {
    1: {
      check: function (src, out) {
        if (!/print\s*\(/.test(src)) return { ok: false, msg: 'لسه مفيش print في الكود. print هو الأمر اللي بيطبع على الشاشة، ومن غيره مش هيطلع أي ناتج.' };
        var L = lines(out);
        if (!L.length) return { ok: false, msg: 'الكود شغال بس مفيش حاجة اتطبعت. شوف اللي بين القوسين جوّه print.' };
        var t = strip(L[0]);
        if (/[A-Za-z\u0600-\u06FF]/.test(t)) return { ok: true, msg: 'تمام! طبعت «' + t + '» على الشاشة.' };
        return { ok: false, msg: 'اللي طبعته مش نص واضح. حط اسمك بين علامتين تنصيص جوّه print عشان بايثون يعرف إنه كلام.' };
      }
    },
    2: {
      check: function (src, out, vars) {
        var num = null, name = null, strnum = null;
        Object.keys(vars || {}).forEach(function (k) {
          var v = vars[k];
          if (typeof v === 'number' && v > 0 && v < 120) { num = v; name = k; }
          else if (typeof v === 'string' && /^\d+$/.test(v) && +v > 0 && +v < 120) { strnum = v; name = k; }
        });
        if (num === null && strnum === null) {
          return { ok: false, msg: 'مش لاقي متغير فيه عمرك. اكتب سطر زي age = 15 الأول، وبعده اطبعه.' };
        }
        if (num === null) {
          return { ok: false, msg: 'خزّنت العمر كنص (بين تنصيص)، فبقى من نوع str مش رقم. شيل التنصيص عشان يبقى int، وبعدين اطبعه.' };
        }
        var re = new RegExp('(^|\\D)' + num + '(\\D|$)');
        if (!re.test(normDigits(out))) {
          return { ok: false, msg: 'المتغير ' + name + ' فيه ' + num + '، بس مش طبعته. ضيف سطر print(' + name + ') بعده.' };
        }
        return { ok: true, msg: 'تمام! خزّنت ' + num + ' في متغير اسمه ' + name + ' وطبعته.' };
      }
    },
    3: {
      check: function (src, out, vars) {
        if (!/\d/.test(src)) return { ok: false, msg: 'مفيش أرقام في الكود. حدد السعر 25 والعدد 3 الأول.' };
        var nums = (normDigits(out).match(/\d+(\.\d+)?/g) || []).map(Number);
        if (nums.indexOf(75) !== -1) return { ok: true, msg: 'تمام! الإجمالي 75 ظهر في الناتج.' };
        var computed = null;
        Object.keys(vars || {}).forEach(function (k) {
          var v = vars[k];
          if (typeof v === 'number' && v > 25 && v < 300) computed = v;
        });
        if (computed !== null) return { ok: false, msg: 'حسبت ' + computed + ' بس مش طبعته. حط الناتج جوّه print.' };
        if (!nums.length) return { ok: false, msg: 'الكود مش طبع أي رقم. اطبع الإجمالي بـ print.' };
        return { ok: false, msg: 'الناتج فيه ' + nums.join(' و ') + ' مش 75. الإجمالي = السعر × العدد، جرّب تعمل الضرب في متغير أو جوّه print.' };
      }
    },
    4: {
      check: function (src, out) {
        if (!/(^|[^\w])if([^\w]|$)/.test(src)) return { ok: false, msg: 'مفيش if في الكود. القرار محتاج if و else.' };
        if (!/else/.test(src)) return { ok: false, msg: 'فيه if بس مفيش else. الحالة التانية (الدرجة أقل من 50) محتاجة else.' };
        if (!/(>=|>|<=|<|==)/.test(src)) return { ok: false, msg: 'الشرط جوه if مفيهوش مقارنة. استخدم >= أو > عشان تقارن الدرجة بـ 50.' };
        if (/ناجح/.test(out)) return { ok: false, msg: 'الدرجة 40، فالمفروض يطلع «راسب» مش «ناجح». راجع الشرط: 40 أكبر من أو تساوي 50؟ لأ.' };
        if (/راسب/.test(out)) return { ok: true, msg: 'تمام! الشرط اشتغل، والدرجة 40 طلعت «راسب».' };
        return { ok: false, msg: 'مفيش «راسب» في الناتج. اللي جوّه if و else هو اللي المفروض يطبع النتيجة.' };
      }
    },
    5: {
      check: function (src, out) {
        if (!/for\s+\w+\s+in/.test(src)) return { ok: false, msg: 'مفيش for في الكود. الحلقة هي اللي بتكرر الطباعة بدل ما تكتبها خمس مرات.' };
        var L = lines(out), want = ['1', '2', '3', '4', '5'];
        if (L.length === 5 && L.every(function (v, i) { return v === want[i]; })) return { ok: true, msg: 'تمام! طبعت 1 لـ 5، كل رقم في سطر.' };
        if (L.join('') === '12345') return { ok: false, msg: 'الأرقام طلعت ورا بعض في سطر واحد. حط print جوّه الحلقة عشان كل رقم ينزل سطر لوحده.' };
        if (L.length && L[0] === '0') return { ok: false, msg: 'بدأت من 0. range(1, 6) بتبدأ من 1 وتقف عند 5، لأن الرقم الأخير مش داخل العد.' };
        return { ok: false, msg: 'الناتج طلع: ' + (L.join(' | ') || 'فاضي') + '. المطلوب 1 لـ 5 كل رقم في سطر لوحده.' };
      }
    },
    6: {
      check: function (src, out, vars) {
        var arr = null, name = null;
        Object.keys(vars || {}).forEach(function (k) {
          if (Array.isArray(vars[k]) && vars[k].length === 3) { arr = vars[k]; name = k; }
        });
        if (!arr) {
          var anyArr = null;
          Object.keys(vars || {}).forEach(function (k) { if (Array.isArray(vars[k])) anyArr = k; });
          if (anyArr) return { ok: false, msg: 'القائمة ' + anyArr + ' فيها ' + vars[anyArr].length + ' عناصر، والمطلوب 3 فواكه بالظبط.' };
          return { ok: false, msg: 'مش لاقي قائمة في الكود. اعملها بين قوسين مربعين [ ] وجوّاها 3 أسماء بين تنصيص.' };
        }
        var first = strip(arr[0]);
        var hasFirst = normDigits(out).indexOf(first) !== -1;
        var hasLen = /(^|\D)3(\D|$)/.test(normDigits(out));
        if (hasFirst && hasLen) return { ok: true, msg: 'تمام! طبعت أول عنصر وعدد العناصر 3.' };
        if (!hasFirst && !hasLen) return { ok: false, msg: 'القائمة تمام، بس مفيش طباعة لأول عنصر ولا للعدد. استخدم print(' + name + '[0]) و print(len(' + name + ')).' };
        if (!hasFirst) return { ok: false, msg: 'عدد العناصر ظهر صح، بس أول عنصر مش في الناتج. أول عنصر رقمه 0 مش 1.' };
        return { ok: false, msg: 'أول عنصر ظهر، بس عدد العناصر مش في الناتج. len(' + name + ') بيرجع العدد.' };
      }
    },
    101: {
      check: function (src, out) {
        var o = normDigits(out);
        if (!o.trim()) return { ok: false, msg: 'الكود شغال بس مفيش ناتج. اطبع التلات أرقام بـ print.' };
        var miss = ['2000', '10000', '-8000'].filter(function (n) { return o.indexOf(n) === -1; });
        if (!miss.length) return { ok: true, msg: 'تمام! النزول ٢٠٠٠، والجزء الجاي من العدد ١٠٠٠٠، والجزء الجاي من القيمة -٨٠٠٠.' };
        return { ok: false, msg: 'الناتج ناقص: ' + miss.join('، ') + ' مش ظاهر. الجزء من العدد = فرق العدد × متوسط مارس، والجزء من القيمة = عدد أبريل × (متوسط مارس - متوسط أبريل).' };
      }
    },
    102: {
      check: function (src, out) {
        var o = normDigits(out);
        if (!o.trim()) return { ok: false, msg: 'مفيش ناتج. اطبع المتوسط والوسيط بـ print.' };
        var hasMean = o.indexOf('4657') !== -1;
        var hasMed = o.indexOf('2500') !== -1;
        if (hasMean && hasMed) return { ok: true, msg: 'تمام! المتوسط ٤٦٥٧ والوسيط ٢٥٠٠ — والفرق الكبير ده أثر الشقة اللي بـ٢٠٠٠٠.' };
        if (!hasMed) return { ok: false, msg: 'الوسيط مش ظاهر أو غلط. الوسيط = القيمة الرابعة بعد ترتيب الأسعار، يعني ٢٥٠٠.' };
        return { ok: false, msg: 'الوسيط صح، والمتوسط مش ظاهر أو غلط. المتوسط = مجموع الأسعار ÷ ٧ = ٣٢٦٠٠ ÷ ٧ ≈ ٤٦٥٧.' };
      }
    },
    103: {
      check: function (src, out) {
        var o = normDigits(out);
        if (!o.trim()) return { ok: false, msg: 'مفيش ناتج. اطبع متوسط وانحراف كل مجموعة.' };
        var sd1 = /1\.6/.test(o);
        var sd2 = /48\.9|49(\.0)?(\D|$)/.test(o);
        if (sd1 && sd2) return { ok: true, msg: 'تمام! المجموعتين متوسطهم ١٠٠، وانحرافهم ١.٦٣ و ٤٨.٩٩ — يعني التانية أعلى مخاطرة بكتير.' };
        return { ok: false, msg: 'الانحرافين مش ظاهرين صح. المجموعة الأولى: مربعات الفروق ٤+٠+٤، فالتشتت صغير (≈١.٦٣). التانية: ٣٦٠٠+٠+٣٦٠٠، فالتشتت كبير (≈٤٨.٩٩).' };
      }
    },
    104: {
      check: function (src, out) {
        var o = normDigits(out);
        if (!o.trim()) return { ok: false, msg: 'مفيش ناتج. اطبع IQR والحد الأعلى والقيمة الشاذة.' };
        var hasIqr = /(^|\D)2(\D|$)/.test(o);
        var hasHigh = /(^|\D)7(\D|$)/.test(o);
        var hasOut = o.indexOf('30') !== -1;
        if (hasIqr && hasHigh && hasOut) return { ok: true, msg: 'تمام! IQR = ٢، والحد الأعلى ٧، فـ٣٠ شاذة. وأول حاجة تعملها: تشوف الطلب ده قبل ما تشيله.' };
        if (!hasOut) return { ok: false, msg: 'القيمة الشاذة مش ظاهرة في الناتج. الحد الأعلى = Q3 + ١.٥×IQR، وقارن بيه كل قيمة.' };
        return { ok: false, msg: 'راجع الحساب: Q1 = ٢ و Q3 = ٤، فـIQR = ٢ والحد الأعلى = ٤ + ٣ = ٧.' };
      }
    },
    105: {
      check: function (src, out) {
        var o = normDigits(out);
        if (!o.trim()) return { ok: false, msg: 'مفيش ناتج. اطبع معامل الارتباط.' };
        if (/0\.9|1\.0|1(\.0)?(\D|$)/.test(o)) return { ok: true, msg: 'تمام، الارتباط عالي. وافتكر: ده مش دليل سببية — محتاج ترتيب زمني أو تجربة.' };
        return { ok: false, msg: 'الارتباط مش ظاهر أو غلط. استخدم فروق كل قيمة عن متوسطها: (x-mx)*(y-my)، مش x*y.' };
      }
    },
    106: {
      check: function (src, out) {
        var o = normDigits(out);
        if (!o.trim()) return { ok: false, msg: 'مفيش ناتج. اطبع عدد الأسماء المختلفة، وبعده الأسماء بعد التنظيف.' };
        var hasCount = /(^|\D)3(\D|$)/.test(o);
        var hasName = o.indexOf('مسطرة') !== -1;
        if (hasCount && hasName) return { ok: true, msg: 'تمام! ٣ أسماء بعد strip وإزالة التكرار، والفاضي اتخطى.' };
        if (!hasName) return { ok: false, msg: 'الأسماء النضيفة مش ظاهرة. اعمل strip لكل اسم، وشيل الفاضي والمكرر، وبعدين اطبع القايمة.' };
        return { ok: false, msg: 'العدد مش صح. بعد التنظيف المفروض يبقوا ٣: قلم، كراسة، مسطرة.' };
      }
    },
    107: {
      check: function (src, out) {
        var o = normDigits(out);
        if (!o.trim()) return { ok: false, msg: 'مفيش ناتج. اطبع كل شهر وعدده.' };
        var hasJan = o.indexOf('2026-01') !== -1;
        var hasFeb = o.indexOf('2026-02') !== -1;
        if (hasJan && hasFeb) return { ok: true, msg: 'تمام! يناير ٣ وفبراير ١ بعد توحيد الصيغة. من غير التوحيد كان 10/01/2026 هيتحسب لوحده.' };
        return { ok: false, msg: 'الشهور مش ظاهرة صح. وحّد الصيغة الأول: لو فيه / افصل يوم/شهر/سنة واعكس، وبعدها خد سنة-شهر.' };
      }
    },
    108: {
      check: function (src, out) {
        var o = normDigits(out);
        if (!o.trim()) return { ok: false, msg: 'مفيش ناتج. اطبع إجمالي المعادي.' };
        if (/(^|\D)30(\D|$)/.test(o)) return { ok: true, msg: 'تمام! ٥×٣ + ١٥×١ = ٣٠، وصف مدينة نصر مستبعد بالشرط — نفس SUMIFS.' };
        return { ok: false, msg: 'الإجمالي مش ٣٠. اجمع price*qty للصفوف اللي فرعها المعادي بس.' };
      }
    },
    109: {
      check: function (src, out) {
        var o = normDigits(out);
        if (!o.trim()) return { ok: false, msg: 'مفيش ناتج. اطبع القايمة بعد التجميع والترتيب.' };
        var ok55 = /(^|\D)55(\D|$)/.test(o);
        var ok10 = /(^|\D)10(\D|$)/.test(o);
        if (ok55 && ok10) return { ok: true, msg: 'تمام! المعادي ٥٥ ومدينة نصر ١٠، والترتيب تنازلي — نفس GROUP BY مع ORDER BY DESC.' };
        return { ok: false, msg: 'الأرقام مش صح. اجمع كل فرع بـ get(b, 0) + total، وبعدها sorted بالقيمة بالسالب.' };
      }
    },
    110: {
      check: function (src, out) {
        var o = normDigits(out);
        if (!o.trim()) return { ok: false, msg: 'مفيش ناتج. اطبع الاسم والإجمالي والنسبة.' };
        if (o.indexOf('80') !== -1 && o.indexOf('20') !== -1 && o.indexOf('سارة') !== -1) return { ok: true, msg: 'تمام! سارة ٨٠٪ وأحمد ٢٠٪ — المؤشر بقى جملة مفهومة.' };
        return { ok: false, msg: 'النتيجة مش صح. الإجمالي ٢٥٠، سارة ٢٠٠ (٨٠٪)، أحمد ٥٠ (٢٠٪).' };
      }
    },
    111: {
      check: function (src, out) {
        var o = normDigits(out);
        if (!o.trim()) return { ok: false, msg: 'مفيش ناتج. اطبع النسبة لكل فرع.' };
        if (o.indexOf('83.3') !== -1 && o.indexOf('16.7') !== -1) return { ok: true, msg: 'تمام! المعادي ٨٣.٣٪ ومدينة نصر ١٦.٧٪ — نفس نتيجة groupby مع النسبة.' };
        return { ok: false, msg: 'النسب مش صح. المعادي ٥٠ من ٦٠، ومدينة نصر ١٠ من ٦٠.' };
      }
    },
    112: {
      check: function (src, out) {
        var o = normDigits(out);
        if (!o.trim()) return { ok: false, msg: 'مفيش ناتج. اطبع الفرق بين كل شهر واللي قبله.' };
        if (o.indexOf('30') !== -1 && o.indexOf('-60') !== -1 && o.indexOf('80') !== -1) return { ok: true, msg: 'تمام! ٣٠ ثم -٦٠ ثم ٨٠ — ودي الفروق اللي هتبان في رسم الخط.' };
        return { ok: false, msg: 'الفروق مش صح. ابدأ من العنصر التاني: range(1, len(sales)).' };
      }
    },
    113: {
      check: function (src, out) {
        var o = normDigits(out);
        if (!o.trim()) return { ok: false, msg: 'مفيش ناتج. اطبع رقم أضعف شهر وقيمته ونسبته.' };
        if (o.indexOf('80') !== -1 && o.indexOf('26.7') !== -1) return { ok: true, msg: 'تمام! أضعف شهر هو التاني، قيمته ٨٠، ونسبته ٢٦.٧٪ — جملة التوصية جاهزة.' };
        return { ok: false, msg: 'الأرقام مش صح. أضعف شهر هو التاني (٨٠)، والإجمالي ٣٠٠، فالنسبة ٢٦.٧٪.' };
      }
    },
    114: {
      check: function (src, out) {
        var o = normDigits(out);
        if (!o.trim()) return { ok: false, msg: 'مفيش ناتج. اطبع عدد الصفوف النضيفة والمتخطية، وبعدهم إجمالي كل فرع.' };
        if (o.indexOf('المعادي') !== -1 && o.indexOf('50') !== -1) return { ok: true, msg: 'تمام! صفين نضيفين وواحد اتخطى، والمعادي ١٠٠ ومدينة نصر ٥٠ — المشروع كامل.' };
        return { ok: false, msg: 'الناتج ناقص. لازم try/except على التحويل، وعدّ المتخطى، وتجميع كل فرع.' };
      }
    }
  };
  root.BM_CHECKS = CHECKS;
  if (typeof module !== 'undefined' && module.exports) module.exports = CHECKS;
})(typeof window !== 'undefined' ? window : globalThis);
