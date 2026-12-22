/**
 * APP-093: GCC Market Entry Expansion Ad Budget Sizer
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-093';
  var outputsList = ["Projected Gulf Market CPA ($ and Local Currency)", "Market Cost Multiplier (e.g. KSA is ~3.8x Egypt ad cost)", "Required 90-Day Media Budget Runway", "Minimum Viable Testing Budget (to exit ad set learning phases)", "Localized Trust & Compliance Requirements Checklist"];
  var defaultValues = {"current_home_market": "egypt", "target_expansion_market": "ksa", "home_cpa_usd": 10, "monthly_sales_target_units": 500};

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


  function num(v, def) {
    if (v === null || v === undefined || v === '') return def;
    var n = parseFloat(String(v).replace(/[^0-9.\-]/g, ''));
    return isNaN(n) ? def : n;
  }
  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function calculateApp(inp, lang) {
    var orders = Math.max(0, num(inp.monthly_sales_target_units, 500));
    var homeCpa = Math.max(0, num(inp.home_cpa_usd, 10));
    var homeIndex = { egypt: 1.0, jordan: 1.6, regional: 2.2 };
    var targetIndex = { ksa: 3.8, uae: 4.2, kuwait: 3.4, qatar: 3.6 };
    var homeNames = { egypt: { en: 'Egypt', ar: 'مصر' }, jordan: { en: 'Jordan', ar: 'الأردن' }, regional: { en: 'Regional', ar: 'إقليمي' } };
    var targetNames = { ksa: { en: 'Saudi Arabia', ar: 'السعودية' }, uae: { en: 'UAE', ar: 'الإمارات' }, kuwait: { en: 'Kuwait', ar: 'الكويت' }, qatar: { en: 'Qatar', ar: 'قطر' } };
    var home = homeIndex[inp.current_home_market] ? inp.current_home_market : 'egypt';
    var target = targetIndex[inp.target_expansion_market] ? inp.target_expansion_market : 'ksa';
    var multiplier = targetIndex[target] / homeIndex[home];
    var projectedCac = homeCpa * multiplier;
    var mediaSpend = orders * projectedCac;
    var testingBuffer = mediaSpend * 0.25;
    var ninetyDay = (mediaSpend + testingBuffer) * 3;
    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'تكلفة الاكتساب المتوقعة في السوق الجديد' : 'Projected CPA in New Market', val: '$' + projectedCac.toFixed(2) },
        { label: isAr ? 'ميزانية الإعلانات الشهرية المستهدفة' : 'Target Monthly Media Spend', val: '$' + Math.round(mediaSpend).toLocaleString() },
        { label: isAr ? 'ميزانية تشغيل 90 يوماً مع هامش الاختبار' : '90-Day Budget incl. Testing Buffer', val: '$' + Math.round(ninetyDay).toLocaleString() }
      ],
      breakdown: [
        { label: isAr ? 'معامل تكلفة السوق المستهدف مقارنة بسوقك' : 'Market Cost Multiplier vs Home Market', val: multiplier.toFixed(2) + '×' },
        { label: isAr ? 'السوق الحالي إلى السوق المستهدف' : 'Home Market → Target Market', val: (isAr ? homeNames[home].ar : homeNames[home].en) + ' → ' + (isAr ? targetNames[target].ar : targetNames[target].en) },
        { label: isAr ? 'عدد الطلبات المستهدفة في السوق الجديد' : 'Target Monthly Order Volume', val: Math.round(orders).toLocaleString() },
        { label: isAr ? 'هامش اختبار الخوارزميات المبدئي (25%)' : 'Testing Learning Buffer (25% / month)', val: '$' + Math.round(testingBuffer).toLocaleString() },
        { label: isAr ? 'صافي الإنفاق الإعلاني المباشر شهرياً' : 'Direct Monthly Media Spend', val: '$' + Math.round(mediaSpend).toLocaleString() }
      ],
      alert: {
        type: 'info',
        title: isAr ? 'ميزانية معتمدة لدخول السوق الخليجي' : 'GCC Expansion Budget Ready',
        text: isAr ? 'معاملات تكلفة الأسواق وهامش الاختبار 25% افتراضات تخطيطية، ليست قياسات مؤكدة لكل سوق.' : 'Market cost indices and the 25% testing buffer are planning assumptions, not measured market guarantees.'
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

    // stale rows: hide table rows beyond current breakdown
    for (var r = (res.breakdown ? res.breakdown.length : 0); r < 12; r++) {
      var rl = document.getElementById('table-lbl-' + r);
      if (rl && rl.parentNode) rl.parentNode.style.display = 'none';
      else if (!rl) break;
    }
    if (res.breakdown) for (var r2 = 0; r2 < res.breakdown.length; r2++) {
      var rl2 = document.getElementById('table-lbl-' + r2);
      if (rl2 && rl2.parentNode) rl2.parentNode.style.display = '';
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'حاسبة تقدير ميزانية التوسع ودخول أسواق خليجية جديدة KSA, UAE, Kuwait' + ' (' + APP_ID + ') ===\n\n';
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
