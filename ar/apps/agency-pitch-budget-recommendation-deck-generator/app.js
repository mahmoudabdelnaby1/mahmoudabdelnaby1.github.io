/**
 * APP-097: Marketing Agency Pitch ROI & Client Budget Recommendation Deck Generator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-097';
  var outputsList = ["3-Tier Scenario Matrix (Conservative: 70% budget / Growth: 100% / Aggressive: 150%)", "Projected Impressions, Clicks, Conversions, and Revenue per Tier", "Executive Pitch Slide Summary Card (HTML/Printable)", "Client Confidence Risk-Reversal Talking Points"];
  var defaultValues = {"client_brand_name": "سعودي ستايل للملابس الفاخرة", "client_industry": "ecommerce", "target_monthly_budget": 35000, "average_order_value": 320};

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
      ['Projected Monthly Revenue / Leads', 'المبيعات أو العملاء المتوقعون شهرياً'],
      ['Planning Assumption', 'افتراض التخطيط'],
      ['Projected Orders / Pipeline Value', 'الطلبات المتوقعة أو قيمة الصفقات المحتملة']
    ];
    var b = num(inp.target_monthly_budget);
    var aov = num(inp.average_order_value);
    if (!isFinite(b) || !isFinite(aov)) {
      return naResult(lang, labels, 4,
        'Enter budget and order/deal value — an empty or invalid field is not treated as 0 or as a default.',
        'أدخل الميزانية وقيمة الطلب أو الصفقة — الحقل الفارغ أو غير الصالح لا يُعامل كصفر ولا كقيمة افتراضية.');
    }
    if (b < 0 || aov < 0) {
      return naResult(lang, labels, 4,
        'Budget and order/deal value cannot be negative.',
        'لا يمكن أن تكون الميزانية أو قيمة الطلب أو الصفقة سالبة.');
    }
    var brand = String(inp.client_brand_name || '').trim() || (isAr ? 'العميل' : 'the client');
    // All money figures are in the SAME currency the user entered the budget
    // and order/deal value in — no currency symbol is forced.
    function money(n) { return Math.round(n).toLocaleString('en-US') + (isAr ? ' وحدة عملة' : ' currency units'); }
    // Planning assumptions (stated in the output, not guarantees):
    // e-commerce: ROAS range. Lead industries: assumed cost per qualified
    // lead/appointment range + lead-to-close rate for pipeline value.
    var industries = {
      ecommerce:   { kind: 'revenue', roas: 3.6, low: 3.2, high: 4.0, en: 'E-commerce Retail', ar: 'التجارة الإلكترونية' },
      real_estate: { kind: 'leads', cplLow: 250, cplHigh: 600, closeRate: 0.02, en: 'Real Estate', ar: 'العقارات', unitEn: 'qualified leads', unitAr: 'عميل محتمل مؤهل' },
      b2b_services:{ kind: 'leads', cplLow: 150, cplHigh: 400, closeRate: 0.08, en: 'B2B Services', ar: 'خدمات الشركات', unitEn: 'qualified leads', unitAr: 'عميل محتمل مؤهل' },
      healthcare:  { kind: 'leads', cplLow: 40, cplHigh: 120, closeRate: 0.35, en: 'Healthcare / Clinics', ar: 'العيادات والرعاية الصحية', unitEn: 'booked appointments', unitAr: 'حجز موعد' }
    };
    var ind = industries[inp.client_industry] || industries.ecommerce;
    var tiers = [
      { pct: 0.70, en: 'Conservative Tier (70%)', ar: 'باقة الاختبار والتحقق (70%)' },
      { pct: 1.00, en: 'Recommended Tier (100%)', ar: 'الباقة الموصى بها للنمو (100%)' },
      { pct: 1.50, en: 'Aggressive Scale Tier (150%)', ar: 'باقة السيطرة والتوسع السريع (150%)' }
    ];
    function tierVal(budget) {
      if (ind.kind === 'revenue') {
        var revLow = budget * ind.low, revHigh = budget * ind.high;
        var orders = aov > 0
          ? Math.round(revLow / aov).toLocaleString('en-US') + '–' + Math.round(revHigh / aov).toLocaleString('en-US') + (isAr ? ' طلب' : ' orders')
          : (isAr ? 'الطلبات N/A — قيمة الطلب صفر (قسمة على صفر)' : 'orders N/A — order value is 0 (division by zero)');
        return money(budget) + (isAr ? ' ← مبيعات متوقعة ' : ' → projected revenue ') + money(revLow) + '–' + money(revHigh) + ' · ' + orders;
      }
      var leadsLow = budget / ind.cplHigh, leadsHigh = budget / ind.cplLow;
      var pipeLow = leadsLow * ind.closeRate * aov, pipeHigh = leadsHigh * ind.closeRate * aov;
      return money(budget) + ' → ' + Math.round(leadsLow).toLocaleString('en-US') + '–' + Math.round(leadsHigh).toLocaleString('en-US') + ' ' + (isAr ? ind.unitAr : ind.unitEn) +
        (isAr ? ' · قيمة صفقات محتملة ' : ' · potential pipeline value ') + money(pipeLow) + '–' + money(pipeHigh);
    }
    var metrics, assumption;
    if (ind.kind === 'revenue') {
      assumption = isAr
        ? 'افتراضات التخطيط: عائد إعلانات (ROAS) بين ' + ind.low.toFixed(1) + 'x و' + ind.high.toFixed(1) + 'x كمرجع استرشادي للتجارة الإلكترونية — ليست وعدًا بالمبيعات، وتتغير حسب المنتج والسوق وجودة صفحة الهبوط. كل المبالغ بنفس عملة الميزانية وقيمة الطلب المدخلة.'
        : 'Planning assumptions: ROAS benchmark range ' + ind.low.toFixed(1) + 'x–' + ind.high.toFixed(1) + 'x for e-commerce — a planning reference, not a revenue guarantee; actual results vary by product, market and landing page. All amounts are in the same currency as the budget and order value entered.';
      metrics = [
        { label: isAr ? 'المبيعات الشهرية المتوقعة' : 'Projected Monthly Revenue', val: money(b * ind.low) + '–' + money(b * ind.high) },
        { label: isAr ? 'افتراض عائد الإعلانات (ROAS)' : 'Assumed ROAS Range', val: ind.low.toFixed(1) + 'x–' + ind.high.toFixed(1) + 'x' },
        { label: isAr ? 'الطلبات الشهرية المتوقعة' : 'Projected Monthly Orders', val: aov > 0 ? Math.round(b * ind.low / aov).toLocaleString('en-US') + '–' + Math.round(b * ind.high / aov).toLocaleString('en-US') + (isAr ? ' طلب' : ' orders') : (isAr ? 'N/A — قيمة الطلب صفر (قسمة على صفر)' : 'N/A — order value is 0 (division by zero)') }
      ];
    } else {
      assumption = isAr
        ? 'افتراضات التخطيط: تكلفة العميل المحتمل المؤهل بين ' + money(ind.cplLow) + ' و' + money(ind.cplHigh) + '، ونسبة إغلاق افتراضية ' + Math.round(ind.closeRate * 100) + '% لحساب قيمة الصفقات المحتملة من قيمة الصفقة المدخلة — أرقام استرشادية ليست وعدًا، وتتغير حسب السوق والمنافسة. كل المبالغ بنفس عملة الميزانية المدخلة.'
        : 'Planning assumptions: cost per ' + ind.unitEn.replace(/s$/, '') + ' between ' + money(ind.cplLow) + ' and ' + money(ind.cplHigh) + ', and an assumed ' + Math.round(ind.closeRate * 100) + '% close rate applied to the entered deal value for pipeline value — planning references, not guarantees; actual costs vary by market and competition. All amounts are in the same currency as the budget entered.';
      metrics = [
        { label: isAr ? 'العملاء المحتملون المتوقعون شهريًا' : 'Projected Monthly ' + ind.unitEn, val: Math.round(b / ind.cplHigh).toLocaleString('en-US') + '–' + Math.round(b / ind.cplLow).toLocaleString('en-US') + ' ' + (isAr ? ind.unitAr : ind.unitEn) },
        { label: isAr ? 'افتراض تكلفة العميل المحتمل' : 'Assumed Cost per Lead/Appointment', val: money(ind.cplLow) + '–' + money(ind.cplHigh) },
        { label: isAr ? 'قيمة الصفقات المحتملة' : 'Potential Pipeline Value', val: money(b / ind.cplHigh * ind.closeRate * aov) + '–' + money(b / ind.cplLow * ind.closeRate * aov) }
      ];
    }
    return {
      metrics: metrics,
      breakdown: tiers.map(function (t) {
        return { label: isAr ? t.ar : t.en, val: tierVal(b * t.pct) };
      }).concat([
        { label: isAr ? 'عنوان العرض والافتراضات' : 'Pitch Headline & Assumptions', val: (isAr ? 'خطة نمو ' : 'Growth plan for ') + brand + ' — ' + (isAr ? ind.ar : ind.en) + '. ' + assumption }
      ]),
      alert: {
        type: b === 0 ? 'warning' : 'info',
        title: b === 0
          ? (isAr ? 'ميزانية صفر — كل الباقات تتوقع صفراً' : 'Zero budget — every tier projects zero')
          : (isAr ? ('هيكل ميزانية ثلاثي جاهز للعرض على ' + brand) : ('3-Tier Pitch Recommendation Ready for ' + brand)),
        text: (b === 0 ? (isAr ? 'الميزانية المدخلة صفر، فكل الباقات الثلاث تتوقع صفراً. هذا صفر حقيقي من مدخلاتك وليس قيمة افتراضية. ' : 'The entered budget is zero, so all three tiers project zero. This is a real zero from your inputs, not a default. ') : '') + assumption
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + (isAr ? 'مولد توصيات الميزانيات وتوقعات العائد لعروض وكالات التسويق' : 'Agency Pitch Budget Recommendation Deck Generator') + ' (' + APP_ID + ') ===\n\n';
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
