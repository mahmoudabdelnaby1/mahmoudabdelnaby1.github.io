/**
 * APP-099: Competitive Ad Spend Share of Voice (SOV) & Market Share Predictor
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-099';
  var outputsList = ["Calculated Share of Voice % (SOV)", "Excess Share of Voice (ESOV = SOV - SOM, pp)", "Projected Annual Market Share Growth (+/- pp)", "Growth Strategy Classification (Aggressive Share Gainer / Equilibrium / Market Share Loser)", "Recommended Budget Adjustment to Gain +1 pp Market Share"];
  var defaultValues = {"brand_ad_spend": 40000, "total_category_ad_spend": 250000, "current_market_share_pct": 12};


  // Empty, true zero and invalid are three different states: empty is never
  // silently replaced by an example/default, 0 is honoured, invalid is flagged.
  function parseField(v) {
    if (v === null || v === undefined) return { state: 'empty', value: null };
    if (typeof v === 'number') return isFinite(v) ? { state: 'ok', value: v } : { state: 'invalid', value: null };
    var s = String(v).trim().replace(/,/g, '');
    if (s === '') return { state: 'empty', value: null };
    if (!/^-?\d+(?:\.\d+)?$/.test(s)) return { state: 'invalid', value: null };
    var n = parseFloat(s);
    return isFinite(n) ? { state: 'ok', value: n } : { state: 'invalid', value: null };
  }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function fmtMoney(n) { return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function fmtTrim(n, dp) { return String(parseFloat(n.toFixed(dp))); }

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      // Keep the raw value so empty vs 0 vs invalid stays distinguishable.
      inputs[formElements[i].id] = formElements[i].value;
    }
    return inputs;
  }

  function setInputs(values) {
    for (var k in values) {
      var el = document.getElementById(k);
      if (el) {
        el.value = values[k];
      }
    }
  }


  // Specific Application Calculation Engine
  function calculateApp(inp, lang) {
    var isAr = (lang === 'ar');
    var NA = 'N/A';
    var fields = [
      { id: 'brand_ad_spend', en: 'brand ad spend', ar: 'إنفاق علامتك الإعلاني' },
      { id: 'total_category_ad_spend', en: 'total category ad spend', ar: 'إجمالي إنفاق القطاع' },
      { id: 'current_market_share_pct', en: 'current market share %', ar: 'حصتك السوقية الحالية %' }
    ];
    var v = {}, missing = [], invalid = [];
    fields.forEach(function (f) {
      var p = parseField(inp[f.id]);
      if (p.state === 'empty') { missing.push(isAr ? f.ar : f.en); v[f.id] = null; }
      else if (p.state === 'invalid' || p.value < 0) { invalid.push(isAr ? f.ar : f.en); v[f.id] = null; }
      else v[f.id] = p.value;
    });
    var brand = v.brand_ad_spend, cat = v.total_category_ad_spend, ms = v.current_market_share_pct;
    if (ms !== null && ms > 100) invalid.push(isAr ? 'الحصة السوقية لا تتجاوز 100%' : 'market share cannot exceed 100%');
    var inconsistent = (brand !== null && cat !== null && brand > cat);
    var L = {
      sov: isAr ? 'حصة الظهور الإعلاني المحسوبة % (SOV)' : 'Calculated Share of Voice % (SOV)',
      esov: isAr ? 'فائض حصة الظهور % (ESOV = SOV - SOM)' : 'Excess Share of Voice % (ESOV = SOV - SOM)',
      growth: isAr ? 'نمو الحصة السوقية السنوي المتوقع (+/- نقطة مئوية)' : 'Projected Annual Market Share Growth (+/- pp)',
      classification: isAr ? 'تصنيف استراتيجية النمو (مقتنص حصة / توازن / خاسر حصة)' : 'Growth Strategy Classification (Aggressive Share Gainer / Equilibrium / Market Share Loser)',
      budget: isAr ? 'تعديل الميزانية الموصى به لكسب +1 نقطة مئوية من الحصة السوقية' : 'Recommended Budget Adjustment to Gain +1 pp Market Share'
    };
    function naResult(alert) {
      return {
        metrics: [{ label: L.sov, val: NA }, { label: L.esov, val: NA }, { label: L.growth, val: NA }],
        breakdown: [L.sov, L.esov, L.growth, L.classification, L.budget].map(function (label) { return { label: label, val: NA }; }),
        alert: alert
      };
    }
    if (invalid.length) return naResult({ type: 'danger', title: isAr ? 'مدخلات غير صالحة' : 'Invalid Inputs',
      text: (isAr ? 'راجع: ' : 'Check: ') + invalid.join(isAr ? '، ' : ', ') + (isAr ? '. يجب أن تكون القيم غير سالبة.' : '. Values must be non-negative.') });
    if (inconsistent) return naResult({ type: 'danger', title: isAr ? 'أرقام غير متسقة' : 'Inconsistent Numbers',
      text: isAr ? 'إنفاق علامتك أكبر من إجمالي إنفاق القطاع الذي يشمله، لذا تتجاوز حصة الظهور 100%. راجع الرقمين؛ لم يُعدَّل أي منهما تلقائياً.' : 'Brand spend exceeds total category spend, which includes it, so SOV would exceed 100%. Check both figures; neither was adjusted automatically.' });
    if (missing.length) return naResult({ type: 'warning', title: isAr ? 'أدخل جميع القيم' : 'Enter All Values',
      text: (isAr ? 'ما زال ينقص: ' : 'Still missing: ') + missing.join(isAr ? '، ' : ', ') + (isAr ? '. الحقول الفارغة لا تُعامل كصفر ولا تُستبدل بقيم مثال.' : '. Empty fields are not treated as zero and are not replaced with example values.') });
    if (cat === 0) return naResult({ type: 'danger', title: isAr ? 'إجمالي إنفاق القطاع صفر' : 'Category Spend Is Zero',
      text: isAr ? 'لا يمكن قسمة إنفاق علامتك على إجمالي قطاع صفر لحساب حصة الظهور.' : 'Brand spend cannot be divided by a zero category total to calculate share of voice.' });
    var sov = brand / cat * 100;
    var esov = sov - ms;
    // Conservative end of the cited range: 10 points of eSOV ≈ 0.5pp annual share growth.
    var growth = esov * 0.05;
    var classification = esov > 1 ? (isAr ? 'مقتنص حصة بقوة' : 'Aggressive Share Gainer')
      : esov < -1 ? (isAr ? 'خاسر حصة سوقية' : 'Market Share Loser')
      : (isAr ? 'توازن' : 'Equilibrium');
    var targetSov = ms + 20; // eSOV of 20 points at 0.05pp per point ≈ +1pp in a year
    var budgetVal;
    if (esov >= 20) budgetVal = isAr ? '+$0 إضافي — على مسار +1 نقطة مئوية سنوياً بالفعل' : '+$0 additional — already on pace for +1 pp per year';
    else if (targetSov >= 100) budgetVal = NA + (isAr ? ' — يلزم تجاوز 100% من حصة الظهور' : ' — would require over 100% share of voice');
    else {
      var competitors = cat - brand;
      var requiredBrand = targetSov / (100 - targetSov) * competitors;
      var additional = Math.max(0, requiredBrand - brand);
      budgetVal = '+$' + fmt(additional) + (isAr ? ' إضافي (إلى $' + fmt(requiredBrand) + ' إنفاق علامة، بافتراض ثبات إنفاق المنافسين)' : ' additional (to $' + fmt(requiredBrand) + ' brand spend, competitors unchanged)');
    }
    var signed = function (n, dp) { return (n >= 0 ? '+' : '') + n.toFixed(dp); };
    var alert = esov > 1
      ? { type: 'success', title: isAr ? 'فائض ظهور إيجابي يدعم اقتناص الحصة' : 'Positive Excess Voice Supports Share Gains',
          text: isAr ? 'فائض حصة الظهور ' + signed(esov, 1) + ' نقطة، ما يشير إلى نمو متوقع ' + signed(growth, 2) + ' نقطة مئوية سنوياً بافتراض 0.5 نقطة لكل 10 نقاط فائض.' : 'Excess share of voice is ' + signed(esov, 1) + ' points, indicating projected growth of ' + signed(growth, 2) + ' pp per year at 0.5pp per 10 eSOV points.' }
      : esov < -1
        ? { type: 'danger', title: isAr ? 'فائض ظهور سلبي يهدد حصتك السوقية' : 'Negative Excess Voice Threatens Market Share',
            text: isAr ? 'فائض حصة الظهور ' + signed(esov, 1) + ' نقطة، ما يشير إلى تراجع متوقع ' + signed(growth, 2) + ' نقطة مئوية سنوياً لصالح المنافسين الأكثر إنفاقاً نسبياً.' : 'Excess share of voice is ' + signed(esov, 1) + ' points, indicating projected decline of ' + signed(growth, 2) + ' pp per year as competitors outspend you relative to share.' }
        : { type: 'warning', title: isAr ? 'توازن تقريبي في حصة الظهور' : 'Roughly Balanced Share of Voice',
            text: isAr ? 'فائض حصة الظهور ' + signed(esov, 1) + ' نقطة قريب من الصفر، فالحصة السوقية شبه ثابتة (' + signed(growth, 2) + ' نقطة مئوية سنوياً).' : 'Excess share of voice of ' + signed(esov, 1) + ' points is near zero, so market share is roughly flat (' + signed(growth, 2) + ' pp per year).' };
    return {
      metrics: [
        { label: L.sov, val: sov.toFixed(1) + '%' },
        { label: L.esov, val: signed(esov, 1) + ' pp' },
        { label: L.growth, val: signed(growth, 2) + ' pp' }
      ],
      breakdown: [
        { label: L.sov, val: sov.toFixed(1) + '% ($' + fmt(brand) + ' / $' + fmt(cat) + ')' },
        { label: L.esov, val: signed(esov, 1) + ' pp (' + sov.toFixed(1) + '% - ' + fmtTrim(ms, 2) + '%)' },
        { label: L.growth, val: signed(growth, 2) + (isAr ? ' نقطة مئوية سنوياً' : ' pp per year') },
        { label: L.classification, val: classification },
        { label: L.budget, val: budgetVal }
      ],
      alert: alert
    };
  }


  function updateUI() {
    var inputs = getInputs();
    var lang = (window.DMApp && window.DMApp.getLanguage) ? window.DMApp.getLanguage() : 'ar';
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

    // Clear any rows/cards beyond what the engine returned (no stale values)
    for (var x = (res.metrics || []).length; x < 8; x++) {
      var xv = document.getElementById('val-metric-' + x), xl = document.getElementById('lbl-metric-' + x);
      if (xv) xv.textContent = ''; if (xl) xl.textContent = '';
    }
    for (var y = (res.breakdown || []).length; y < 8; y++) {
      var yl = document.getElementById('table-lbl-' + y), yv = document.getElementById('table-val-' + y);
      if (yl) yl.textContent = ''; if (yv) yv.textContent = '';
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
    var lang = (window.DMApp && window.DMApp.getLanguage) ? window.DMApp.getLanguage() : 'ar';
    var res = calculateApp(inputs, lang);
    var isAr = (lang === 'ar');
    var text = (isAr ? '=== تقرير: حاسبة حصة الصوت الإعلاني SOV ومقارنتها بالحصة السوقية للمنافسين' : '=== Report: Competitive Ad Spend Share of Voice (SOV) & Market Share Predictor') + ' (' + APP_ID + ') ===\n\n';
    text += (isAr ? '[المدخلات]:\n' : '[Inputs]:\n');
    for (var k in inputs) text += '  • ' + k + ': ' + (inputs[k] === '' ? (isAr ? '(فارغ)' : '(empty)') : inputs[k]) + '\n';
    text += '\n' + (isAr ? '[النتائج الرئيسية]:\n' : '[Key Results]:\n');
    (res.metrics || []).forEach(function (r) { text += '  • ' + r.label + ': ' + r.val + '\n'; });
    text += '\n' + (isAr ? '[التفصيل]:\n' : '[Breakdown]:\n');
    (res.breakdown || []).forEach(function (r) { text += '  • ' + r.label + ': ' + r.val + '\n'; });
    if (res.alert) text += '\n' + (isAr ? '[التوصية]: ' : '[Recommendation]: ') + res.alert.title + ' - ' + res.alert.text + '\n';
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
        if (window.DMApp) window.DMApp.saveAppState(APP_ID, getInputs()); else if (window.localStorage) window.localStorage.setItem(APP_ID, JSON.stringify(getInputs()));
      });
    }

    var btnCopy = document.getElementById('btn-copy-summary');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        var report = generateReportText();
        if (window.DMApp) window.DMApp.copyToClipboard(report); else if (navigator.clipboard) navigator.clipboard.writeText(report);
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
