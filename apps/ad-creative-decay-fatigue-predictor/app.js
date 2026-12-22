/**
 * APP-007: Ad Fatigue & Creative Decay Velocity Predictor
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-007';
  var outputsList = ["Creative Decay Index (0 - 100)", "Fatigue Stage (Fresh / Maturing / Saturated / Burned Out)", "Estimated Days Until CPA Exceeds Break-Even", "Prescribed Action (Refresh Hook / Swap Angles / Broaden Audience)"];
  var defaultValues = {"current_frequency": 3.2, "initial_ctr": 2.4, "current_ctr": 1.1, "daily_reach": 45000, "total_audience_size": 350000};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        var raw = String(el.value).trim();
        inputs[el.id] = raw === '' ? NaN : parseFloat(raw.replace(/,/g, ''));
      } else {
        inputs[el.id] = el.value;
      }
    }
    return inputs;
  }

  function setInputs(values) {
    for (var k in values) {
      var el = document.getElementById(k);
      if (el) {
        el.value = (values[k] === null || values[k] === undefined) ? '' : values[k];
      }
    }
  }

  // Specific Application Calculation Engine


  function num(v) { return (typeof v === 'number' && isFinite(v)) ? v : NaN; }
  // Empty/invalid/negative/out-of-range input is never silently replaced by a
  // default or a clamped value: every output becomes N/A with the reason.
  function naResult(lang, metricLabels, rowCount, reasonEn, reasonAr) {
    var isAr = (lang === 'ar');
    var reason = isAr ? reasonAr : reasonEn;
    var breakdown = [];
    for (var i = 0; i < rowCount; i++) {
      breakdown.push({ label: isAr ? 'التفاصيل' : 'Breakdown', val: 'N/A — ' + reason });
    }
    return {
      metrics: metricLabels.map(function (l) { return { label: isAr ? l[1] : l[0], val: 'N/A' }; }),
      breakdown: breakdown,
      alert: { type: 'warning', title: isAr ? 'مدخلات ناقصة أو غير صالحة' : 'Missing or invalid input', text: reason }
    };
  }

  function calculateApp(inp, lang) {
    var isAr = (lang === 'ar');
    var labels = [
      ['Creative Decay Index (0-100)', 'مؤشر إجهاد الإعلان (0-100)'],
      ['Fatigue Stage', 'مرحلة الإعلان'],
      ['Heuristic Days to Severe Fatigue', 'أيام تقديرية حتى الإجهاد الشديد (قاعدة استرشادية)']
    ];
    var freq = num(inp.current_frequency);
    var initCtr = num(inp.initial_ctr);
    var currCtr = num(inp.current_ctr);
    var reach = num(inp.daily_reach);
    var audSize = num(inp.total_audience_size);
    if (!isFinite(freq) || !isFinite(initCtr) || !isFinite(currCtr) || !isFinite(reach) || !isFinite(audSize)) {
      return naResult(lang, labels, 4,
        'Enter every numeric field — an empty or invalid field is not treated as 0 or as a default.',
        'أدخل كل الحقول الرقمية — الحقل الفارغ أو غير الصالح لا يُعامل كصفر ولا كقيمة افتراضية.');
    }
    if (freq < 0 || reach < 0 || audSize < 0 || initCtr < 0 || initCtr > 100 || currCtr < 0 || currCtr > 100) {
      return naResult(lang, labels, 4,
        'Frequency, reach and audience cannot be negative; CTR values must be between 0% and 100%.',
        'لا يمكن أن يكون التكرار أو الوصول أو حجم الجمهور سالباً؛ وقيم CTR يجب أن تكون بين 0% و100%.');
    }
    if (initCtr === 0) {
      return naResult(lang, labels, 4,
        'Initial CTR is 0%, so the CTR decline percentage is undefined (division by zero). Enter the launch CTR to diagnose decay.',
        'CTR عند الإطلاق يساوي 0%، فنسبة انخفاض CTR غير معرّفة (قسمة على صفر). أدخل CTR عند الإطلاق لتشخيص التراجع.');
    }
    if (audSize === 0) {
      return naResult(lang, labels, 4,
        'Total audience size is 0, so audience penetration is undefined (division by zero).',
        'حجم الجمهور الكلي يساوي صفراً، فنسبة اختراق الجمهور غير معرّفة (قسمة على صفر).');
    }
    if (reach > audSize) {
      return naResult(lang, labels, 4,
        'Daily unique reach cannot exceed the total audience size — check both figures.',
        'الوصول اليومي الفريد لا يمكن أن يتجاوز حجم الجمهور الكلي — راجع الرقمين.');
    }
    // A current CTR of 0% is a real, worst-case reading (100% decline), and a
    // frequency of 0 means no impressions yet — neither is replaced.
    var ctrDropPct = ((initCtr - currCtr) / initCtr) * 100;
    var penetration = Math.min(1, (reach * freq) / audSize);
    var decayIndex = Math.min(100, Math.max(0, Math.round((ctrDropPct * 0.5) + (freq * 12) + (penetration * 20))));
    var stage = decayIndex > 75 ? (isAr ? 'محترق بالكامل (Burned Out)' : 'Burned Out') : (decayIndex > 50 ? (isAr ? 'تشبع متقدم (Saturated)' : 'Saturated') : (decayIndex > 25 ? (isAr ? 'في طور النضج (Maturing)' : 'Maturing') : (isAr ? 'طازج وفعال (Fresh)' : 'Fresh')));
    var alertType = decayIndex > 75 ? 'danger' : (decayIndex > 50 ? 'warning' : 'success');
    // Heuristic only: no CPA or break-even input exists in this tool, so this
    // is days to severe fatigue by the decay index, not a CPA break-even date.
    var daysLeft = decayIndex > 75 ? 0 : Math.max(1, Math.round((100 - decayIndex) / 6));
    var ctrChange = ctrDropPct >= 0
      ? (isAr ? 'انخفاض CTR بنسبة ' : 'CTR decline ') + ctrDropPct.toFixed(1) + '%'
      : (isAr ? 'تحسّن CTR بنسبة ' : 'CTR improvement ') + Math.abs(ctrDropPct).toFixed(1) + '%';
    return {
      metrics: [
        { label: labels[0][isAr ? 1 : 0], val: decayIndex + '/100' },
        { label: labels[1][isAr ? 1 : 0], val: stage },
        { label: labels[2][isAr ? 1 : 0], val: daysLeft + ' ' + (isAr ? 'أيام' : 'days') }
      ],
      breakdown: [
        { label: isAr ? 'مؤشر الإجهاد المركب وتغيّر CTR' : 'Creative Decay Index (0 - 100) & CTR Change', val: decayIndex + '/100 · ' + ctrChange },
        { label: isAr ? 'مرحلة إجهاد التصميم' : 'Fatigue Stage', val: stage },
        { label: isAr ? 'أيام تقديرية حتى الإجهاد الشديد (قاعدة استرشادية، ليست تاريخ كسر تعادل CPA)' : 'Heuristic Days to Severe Fatigue (rule of thumb, not a CPA break-even date)', val: daysLeft.toString() },
        { label: isAr ? 'الإجراء العلاجي المقترح' : 'Prescribed Action', val: (decayIndex > 75 ? (isAr ? 'استبدال التصميم بالكامل وتوسيع الجمهور' : 'Replace the creative entirely and broaden the audience') : (decayIndex > 50 ? (isAr ? 'استبدال الخطاف البصري (Hook) واختبار زوايا تسويقية جديدة' : 'Refresh opening hook and introduce new angles') : (isAr ? 'الاستمرار في التوسع الطبيعي' : 'Continue normal scaling'))) }
      ],
      alert: {
        type: alertType,
        title: isAr ? ('حالة التصميم: ' + stage) : ('Creative Status: ' + stage),
        text: isAr ? (decayIndex > 75 ? 'التصميم محترق بالكامل: استبدله بالكامل ووسّع الجمهور بدلاً من زيادة الميزانية عليه.' : (decayIndex > 50 ? 'الإعلان يقترب من ذروة الإجهاد. الجمهور شاهد التصميم أكثر من اللازم، بادر بتغيير الفيديو فوراً.' : 'الإعلان يحقق أداءً جيداً دون مؤشرات تراجع خطيرة.'))
                   : (decayIndex > 75 ? 'This creative is burned out: replace it entirely and broaden the audience instead of putting more budget behind it.' : (decayIndex > 50 ? 'Ad creative has reached saturation. Hook refresh required immediately.' : 'Creative performance remains within healthy benchmarks.'))
      }
    };
  }


  function updateUI() {
    var inputs = getInputs();
    var lang = (window.DMApp && window.DMApp.getLanguage) ? window.DMApp.getLanguage() : (document.documentElement.lang || 'en');
    var res = calculateApp(inputs, lang);

    // Update metric cards
    if (res.metrics) {
      for (var m = 0; m < res.metrics.length; m++) {
        var valEl = document.getElementById('val-metric-' + m);
        var lblEl = document.getElementById('lbl-metric-' + m);
        if (valEl && res.metrics[m]) {
          valEl.textContent = res.metrics[m].val;
          if (lblEl && res.metrics[m].label) {
            lblEl.textContent = res.metrics[m].label;
          }
        }
      }
    }

    // Update table breakdown rows
    if (res.breakdown) {
      for (var b = 0; b < res.breakdown.length; b++) {
        var tLbl = document.getElementById('table-lbl-' + b);
        var tVal = document.getElementById('table-val-' + b);
        if (tLbl && res.breakdown[b]) {
          tLbl.textContent = res.breakdown[b].label;
        }
        if (tVal && res.breakdown[b]) {
          tVal.textContent = res.breakdown[b].val;
        }
      }
    }

    // Clear any stale rows beyond what the engine returned
    for (var cm = (res.metrics ? res.metrics.length : 0); cm < 3; cm++) {
      var cVal = document.getElementById('val-metric-' + cm);
      var cLbl = document.getElementById('lbl-metric-' + cm);
      if (cVal) cVal.textContent = '';
      if (cLbl) cLbl.textContent = '';
    }
    for (var cb = (res.breakdown ? res.breakdown.length : 0); cb < 8; cb++) {
      var ctLbl = document.getElementById('table-lbl-' + cb);
      var ctVal = document.getElementById('table-val-' + cb);
      if (ctLbl) ctLbl.textContent = '';
      if (ctVal) ctVal.textContent = '';
    }

    // Update alert recommendation banner
    var alertBox = document.getElementById('alert-banner');
    var alertTitle = document.getElementById('alert-banner-title');
    var alertText = document.getElementById('alert-banner-text');
    if (alertBox && res.alert) {
      alertBox.className = 'alert-banner ' + (res.alert.type || 'info');
      if (alertTitle) alertTitle.textContent = res.alert.title || '';
      if (alertText) alertText.textContent = res.alert.text || '';
    }
  }

  // Bilingual report generator
  function generateReportText() {
    var inputs = getInputs();
    var lang = (window.DMApp && window.DMApp.getLanguage) ? window.DMApp.getLanguage() : (document.documentElement.lang || 'en');
    var res = calculateApp(inputs, lang);
    var isAr = (lang === 'ar');

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + (isAr ? 'مؤشر إجهاد الإعلانات وسرعة تراجع أداء التصاميم والفيديوهات الإعلانية' : 'Ad Fatigue & Creative Decay Velocity Predictor') + ' (' + APP_ID + ') ===\n\n';
    text += (isAr ? '[المدخلات]:\n' : '[Inputs]:\n');
    for (var k in inputs) {
      var iv = inputs[k];
      text += '  • ' + k + ': ' + ((typeof iv === 'number' && !isFinite(iv)) ? (isAr ? '(فارغ/غير صالح)' : '(empty/invalid)') : iv) + '\n';
    }
    text += '\n' + (isAr ? '[النتائج الرئيسية]:\n' : '[Key Results]:\n');
    if (res.breakdown) {
      for (var i = 0; i < res.breakdown.length; i++) {
        text += '  • ' + res.breakdown[i].label + ': ' + res.breakdown[i].val + '\n';
      }
    }
    if (res.alert) {
      text += '\n' + (isAr ? '[التوصية]: ' : '[Recommendation]: ') + res.alert.title + ' - ' + res.alert.text + '\n';
    }
    text += '\n' + (isAr ? 'تم الإنشاء عبر منظومة أدوات التسويق الرقمي الثابتة v2.0' : 'Generated by DM Static App Suite v2.0 (Zero Backend, Private)');
    return text;
  }

  document.addEventListener('DOMContentLoaded', function () {
    // Attach real-time input change listeners
    var form = document.getElementById('app-form');
    if (form) {
      form.addEventListener('input', updateUI);
      form.addEventListener('change', updateUI);
    }

    var btnCalc = document.getElementById('btn-calculate');
    if (btnCalc) btnCalc.addEventListener('click', updateUI);

    var btnReset = document.getElementById('btn-reset');
    if (btnReset) {
      btnReset.addEventListener('click', function () {
        setInputs(defaultValues);
        updateUI();
        if (window.DMApp) window.DMApp.showToast(window.DMApp.getLanguage() === 'ar' ? 'تمت استعادة القيم الافتراضية' : 'Restored default values');
      });
    }

    var btnSave = document.getElementById('btn-save-state');
    if (btnSave) {
      btnSave.addEventListener('click', function () {
        if (window.DMApp) window.DMApp.saveAppState(APP_ID, getInputs());
      });
    }

    var btnCopy = document.getElementById('btn-copy-summary');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        var report = generateReportText();
        if (window.DMApp) window.DMApp.copyToClipboard(report);
      });
    }

    // Try loading saved state if available
    if (window.DMApp) {
      var saved = window.DMApp.loadAppState(APP_ID);
      if (saved) setInputs(saved);
    }

    // Hook language switcher
    window.onAppLanguageChange = function (newLang) {
      updateUI();
    };

    // Initial render
    updateUI();
  });

})();
