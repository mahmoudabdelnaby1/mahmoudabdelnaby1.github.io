/**
 * APP-074: Customer Churn Rate & Retention Cohort Analyzer
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-074';
  var outputsList = ["Monthly Churn Rate %", "Monthly Customer Retention Rate %", "Average Customer Lifespan (Months)", "Projected Annual Revenue Lost to Churn", "Profit Impact of Reducing Churn by 2% and 5%"];
  var defaultValues = {"start_customers": 1000, "new_customers_acquired": 150, "end_customers": 1085, "arpu_monthly": 45};

  function num(v, def) { return (typeof v === 'number' && isFinite(v)) ? v : def; }
  function na(isAr) { return isAr ? 'غير قابل للحساب' : 'N/A'; }
  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = (function(v){ var m = String(v).replace(/,/g, '').match(/-?\d+(\.\d+)?/); return m ? parseFloat(m[0]) : NaN; })(el.value);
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
    var start = Math.max(0, num(inp.start_customers, 1000));
    var acquired = Math.max(0, num(inp.new_customers_acquired, 0));
    var end = Math.max(0, num(inp.end_customers, 0));
    var arpu = Math.max(0, num(inp.arpu_monthly, 0));
    var churned = Math.max(0, start + acquired - end);
    var churn = start > 0 ? churned / start : NaN;
    var retention = isFinite(churn) ? 1 - churn : NaN;
    var lifespan = (isFinite(churn) && churn > 0 && churn < 1) ? 1 / churn : NaN;
    var monthlyRevenue = end * arpu;
    var annualRevenueLost = churned * arpu * 12;
    var halfLifeMonths = (isFinite(churn) && churn > 0 && churn < 1) ? Math.round(Math.log(0.5) / Math.log(1 - churn)) : NaN;
    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'معدل التسرب الشهري' : 'Monthly Churn Rate', val: isFinite(churn) ? (churn * 100).toFixed(1) + '%' : na(isAr) },
        { label: isAr ? 'معدل الاحتفاظ الشهري' : 'Monthly Retention Rate', val: isFinite(retention) ? (retention * 100).toFixed(1) + '%' : na(isAr) },
        { label: isAr ? 'متوسط عمر العميل' : 'Average Customer Lifespan', val: isFinite(lifespan) ? lifespan.toFixed(1) + ' ' + (isAr ? 'شهر' : 'months') : na(isAr) }
      ],
      breakdown: [
        { label: isAr ? 'العملاء المفقودون هذا الشهر' : 'Customers Lost This Month', val: Math.round(churned).toLocaleString() + ' / ' + Math.round(start).toLocaleString() },
        { label: isAr ? 'الإيراد الشهري من العملاء الحاليين' : 'Monthly Revenue from Active Customers', val: '$' + Math.round(monthlyRevenue).toLocaleString() + ' (' + Math.round(end).toLocaleString() + ' × $' + arpu.toLocaleString() + ')' },
        { label: isAr ? 'إيراد سنوي مهدد بسبب التسرب' : 'Annual Revenue Lost to Churn', val: '$' + Math.round(annualRevenueLost).toLocaleString() },
        { label: isAr ? 'عمر النصف للعملاء (Half-Life)' : 'Retention Half-Life', val: isFinite(halfLifeMonths) ? halfLifeMonths + ' ' + (isAr ? 'شهر' : 'months') : na(isAr) + ' · +' + Math.round(acquired).toLocaleString() + (isAr ? ' عميل جديد' : ' new') }
      ],
      alert: {
        type: !isFinite(churn) ? 'warning' : (churn <= 0.05 ? 'success' : (churn <= 0.08 ? 'warning' : 'danger')),
        title: isAr ? ('تقييم الاحتفاظ: معدل تسرب ' + (churn*100).toFixed(1) + '%') : ('Retention Verdict: ' + (churn*100).toFixed(1) + '% Churn'),
        text: isAr ? (churn > 0.07 ? 'نسبة التسرب مرتفعة وتستنزف العملاء بسرعة، مما يرفع تكلفة الاستحواذ ويحد من النمو.' : 'منحنى احتفاظ صحي يضمن قيمة تراكمية مرتفعة واستقراراً تدفقياً.') : 'Churn is derived from start + new - end customers; lowering it compounds revenue.'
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

    // hide stale extra rows
    for (var x = (res.breakdown ? res.breakdown.length : 0); x < 12; x++) {
      var xl = document.getElementById('table-lbl-' + x), xv = document.getElementById('table-val-' + x);
      if (xl) xl.textContent = ''; if (xv) xv.textContent = '';
      var row = xl && xl.parentElement; if (row && row.style) row.style.display = 'none';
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'محلل معدل تسرب العملاء والاحتفاظ بهم لمشروعات الاشتراكات والتجارة المتكررة' + ' (' + APP_ID + ') ===\n\n';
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
