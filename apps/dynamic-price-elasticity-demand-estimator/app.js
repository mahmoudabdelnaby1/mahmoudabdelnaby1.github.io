/**
 * APP-095: Dynamic Price Elasticity of Demand Estimator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-095';
  var outputsList = ["Price Elasticity of Demand Coefficient (PED)", "Demand Classification (Inelastic |PED| < 1, Unit Elastic = 1, Elastic |PED| > 1)", "Total Revenue Impact (Initial Total Revenue vs New Total Revenue)", "Optimal Pricing Action Recommendation"];
  var defaultValues = {"initial_price": 200, "new_price": 240, "initial_sales_volume": 800, "new_sales_volume": 608};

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
    var p0 = Math.max(0, num(inp.initial_price, 200));
    var p1 = Math.max(0, num(inp.new_price, 240));
    var q0 = Math.max(0, num(inp.initial_sales_volume, 800));
    var q1 = Math.max(0, num(inp.new_sales_volume, 0));
    var priceChangePct = p0 > 0 ? (p1 - p0) / p0 : NaN;
    var quantityChangePct = q0 > 0 ? (q1 - q0) / q0 : NaN;
    var ped = (isFinite(priceChangePct) && priceChangePct !== 0 && isFinite(quantityChangePct)) ? quantityChangePct / priceChangePct : NaN;
    var rev0 = p0 * q0;
    var rev1 = p1 * q1;
    var revDiff = rev1 - rev0;
    var isAr = (lang === 'ar');
    var classification = !isFinite(ped) ? na(isAr) : (Math.abs(ped) > 1 ? (isAr ? 'طلب مرن (Elastic)' : 'Elastic Demand') : (Math.abs(ped) === 1 ? (isAr ? 'مرونة وحدوية' : 'Unit Elastic') : (isAr ? 'طلب غير مرن (Inelastic)' : 'Inelastic Demand')));
    return {
      metrics: [
        { label: isAr ? 'معامل مرونة الطلب السعرية (PED)' : 'Price Elasticity of Demand (PED)', val: isFinite(ped) ? ped.toFixed(2) : na(isAr) },
        { label: isAr ? 'تصنيف الطلب' : 'Demand Classification', val: classification },
        { label: isAr ? 'فارق الإيرادات الشهرية' : 'Monthly Revenue Variance', val: (revDiff >= 0 ? '+' : '') + '$' + Math.round(revDiff).toLocaleString() }
      ],
      breakdown: [
        { label: isAr ? 'نسبة التغير في السعر' : 'Price Change %', val: (priceChangePct*100).toFixed(1) + '% ($' + p0.toLocaleString() + ' → $' + p1.toLocaleString() + ')' },
        { label: isAr ? 'نسبة التغير في حجم الطلب' : 'Demand Quantity Change %', val: (quantityChangePct*100).toFixed(1) + '% (' + q0.toLocaleString() + ' → ' + q1.toLocaleString() + ' units)' },
        { label: isAr ? 'الإيراد قبل / بعد تعديل السعر' : 'Revenue Before / After', val: '$' + Math.round(rev0).toLocaleString() + ' → $' + Math.round(rev1).toLocaleString() },
        { label: isAr ? 'توصية التسعير' : 'Pricing Recommendation', val: revDiff > 0 ? (isAr ? 'السعر الجديد يرفع إجمالي الإيرادات' : 'New price is accretive to revenue') : (isAr ? 'السعر الجديد يقلل إجمالي الإيرادات' : 'New price reduces gross revenue') }
      ],
      alert: {
        type: revDiff > 0 ? 'success' : 'warning',
        title: isAr ? (revDiff > 0 ? 'قرار تسعير صائب يرفع إجمالي الدخل' : 'تحذير: السعر الجديد يقلل الإيرادات') : 'Price Elasticity Verdict',
        text: isAr ? 'مرونة الطلب محسوبة من تغير السعر وحجم المبيعات الفعليين اللذين أدخلتهما.' : 'PED is computed from your actual before/after price and sales volume.'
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مقدر مرونة الطلب السعرية وتأثير تعديل الأسعار على إجمالي الإيرادات' + ' (' + APP_ID + ') ===\n\n';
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
