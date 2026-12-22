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
        inputs[el.id] = parseFloat(String(el.value).replace(/[^0-9.\-]/g, '')) || 0;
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
        el.value = values[k];
      }
    }
  }

  // Specific Application Calculation Engine

  function calculateApp(inp, lang) {
    var isAr = (lang === 'ar');
    var b = Math.max(0, isFinite(inp.target_monthly_budget) && inp.target_monthly_budget > 0 ? inp.target_monthly_budget : 20000);
    var aov = Math.max(1, isFinite(inp.average_order_value) && inp.average_order_value > 0 ? inp.average_order_value : 200);
    var brand = (inp.client_brand_name || '').trim() || (isAr ? 'العميل' : 'the client');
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
        return money(budget) + (isAr ? ' ← مبيعات متوقعة ' : ' → projected revenue ') + money(revLow) + '–' + money(revHigh) +
          ' · ' + Math.round(revLow / aov).toLocaleString('en-US') + '–' + Math.round(revHigh / aov).toLocaleString('en-US') + (isAr ? ' طلب' : ' orders');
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
        { label: isAr ? 'الطلبات الشهرية المتوقعة' : 'Projected Monthly Orders', val: Math.round(b * ind.low / aov).toLocaleString('en-US') + '–' + Math.round(b * ind.high / aov).toLocaleString('en-US') + (isAr ? ' طلب' : ' orders') }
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
        type: 'info',
        title: isAr ? ('هيكل ميزانية ثلاثي جاهز للعرض على ' + brand) : ('3-Tier Pitch Recommendation Ready for ' + brand),
        text: assumption
      }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مولد توصيات الميزانيات وتوقعات العائد لعروض وكالات التسويق' + ' (' + APP_ID + ') ===\n\n';
    text += (isAr ? '[المدخلات]:\n' : '[Inputs]:\n');
    for (var k in inputs) {
      text += '  • ' + k + ': ' + inputs[k] + '\n';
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
