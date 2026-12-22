/**
 * APP-012: GCC Free Shipping Threshold & Margin Preserver
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-012';
  var outputsList = ["Recommended Free Shipping Threshold (SAR/AED/EGP)", "Required Basket Size Uplift (+% to reach threshold)", "Net Profit per Order at the Threshold", "Threshold Comparison Matrix (Conservative / Balanced / Aggressive)"];
  var defaultValues = {"current_aov": 180, "gross_margin_pct": 45, "shipping_subsidy_cost": 25, "desired_target_margin_pct": 20};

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
    var aov = Math.max(0, num(inp.current_aov, 180));
    var margin = Math.min(100, Math.max(0, num(inp.gross_margin_pct, 45)));
    var shipCost = Math.max(0, num(inp.shipping_subsidy_cost, 25));
    var target = Math.min(95, Math.max(0, num(inp.desired_target_margin_pct, 20)));
    var spread = margin - target;
    var feasible = spread > 0;
    var minBasket = feasible ? Math.ceil(shipCost / (spread / 100)) : 0;
    var optimalThreshold = Math.round(Math.max(aov * 1.30, minBasket));
    var netContribution = optimalThreshold * (margin / 100) - shipCost;
    var netMarginAfter = optimalThreshold > 0 ? (netContribution / optimalThreshold) * 100 : 0;
    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'الحد الأدنى لحماية الربح' : 'Min Basket to Preserve Target Margin', val: feasible ? minBasket.toLocaleString() + ' SAR/AED' : (isAr ? 'غير قابل للتحقيق' : 'Not achievable') },
        { label: isAr ? 'العتبة المثلى الموصى بها' : 'Optimal Recommended Threshold', val: feasible ? optimalThreshold.toLocaleString() + ' SAR/AED' : (isAr ? 'غير قابل للتحقيق' : 'Not achievable') },
        { label: isAr ? 'المساهمة الربحية عند العتبة الموصى بها' : 'Net Contribution at Recommended Threshold', val: netContribution.toFixed(2) + ' SAR/AED' }
      ],
      breakdown: [
        { label: isAr ? 'متوسط السلة الحالي' : 'Current Average Order Value (AOV)', val: aov.toFixed(2) },
        { label: isAr ? 'تكلفة الشحن التي يتحملها المتجر' : 'Merchant Absorbed Shipping Cost', val: shipCost.toFixed(2) },
        { label: isAr ? 'هامش الربح الصافي المستهدف' : 'Target Net Margin to Preserve', val: target.toFixed(1) + '%' },
        { label: isAr ? 'هامش الربح بعد امتصاص تكلفة الشحن' : 'Net Margin After Absorbing Shipping', val: feasible && optimalThreshold > 0 ? netMarginAfter.toFixed(1) + '%' : 'N/A' }
      ],
      alert: {
        type: feasible ? 'success' : 'danger',
        title: isAr ? (feasible ? 'عتبة شحن ممتازة ومحمية' : 'الهامش المستهدف أعلى من الهامش الإجمالي') : (feasible ? 'Safe Margin Preserving Threshold' : 'Target Margin Above Gross Margin'),
        text: feasible
          ? (isAr ? 'العتبة الموصى بها تحفز العملاء على إضافة منتجات وتغطي تكلفة التوصيل مع الحفاظ على الهامش المستهدف.' : 'Recommended threshold lifts basket size, covers shipping, and preserves your target net margin.')
          : (isAr ? 'لا يمكن الحفاظ على هامش صافٍ يساوي أو يتجاوز الهامش الإجمالي بعد دفع الشحن — اخفض الهامش المستهدف أو ارفع هامش المنتج.' : 'A net margin at or above gross margin cannot survive absorbed shipping — lower the target or raise product margin.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'حاسبة الحد الأدنى للشحن المجاني لحماية هوامش أرباح المتاجر الخليجية' + ' (' + APP_ID + ') ===\n\n';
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
