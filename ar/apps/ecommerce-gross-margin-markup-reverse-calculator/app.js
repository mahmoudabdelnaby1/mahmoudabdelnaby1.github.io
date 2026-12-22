/**
 * APP-020: E-Commerce Gross Margin & Mark-Up Reverse Calculator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-020';
  var outputsList = ["Required Retail Price (Excluding VAT)", "Final Consumer Display Price (Including VAT)", "Equivalent Mark-Up Percentage %", "Gross Profit Cash Amount per Unit Sold", "Quick Sensitivity Matrix (30%, 40%, 50%, 60% Margin Targets)"];
  var defaultValues = {"product_landed_cost": 85, "target_gross_margin_pct": 45, "vat_rate_pct": 15};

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
    var cost = Math.max(0, num(inp.product_landed_cost, 50));
    var marginPctIn = num(inp.target_gross_margin_pct, 40);
    var margin = marginPctIn / 100;
    var marginOk = marginPctIn >= 0 && marginPctIn < 100;
    var vatRate = Math.max(0, num(inp.vat_rate_pct, 0)) / 100;

    var retailExVat = marginOk ? cost / (1 - margin) : NaN;
    var vatAmount = isFinite(retailExVat) ? retailExVat * vatRate : NaN;
    var finalPrice = isFinite(retailExVat) ? retailExVat + vatAmount : NaN;
    var markupPct = (isFinite(retailExVat) && cost > 0) ? ((retailExVat - cost) / cost) * 100 : NaN;
    var profitCash = isFinite(retailExVat) ? retailExVat - cost : NaN;

    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'سعر البيع النهائي للجمهور (شامل الضريبة)' : 'Final Consumer Display Price (Inc VAT)', val: isFinite(finalPrice) ? finalPrice.toFixed(2) : na(isAr) },
        { label: isAr ? 'سعر البيع قبل الضريبة' : 'Required Retail Price (Ex VAT)', val: isFinite(retailExVat) ? retailExVat.toFixed(2) : na(isAr) },
        { label: isAr ? 'نسبة الزيادة على التكلفة (Markup %)' : 'Equivalent Mark-Up %', val: isFinite(markupPct) ? markupPct.toFixed(1) + '%' : na(isAr) }
      ],
      breakdown: [
        { label: isAr ? 'تكلفة المنتج الواصل للمستودع (Landed Cost)' : 'Landed Unit Cost', val: cost.toFixed(2) },
        { label: isAr ? 'سعر البيع المطلوب (بدون ضريبة)' : 'Required Retail Price (Excluding VAT)', val: isFinite(retailExVat) ? retailExVat.toFixed(2) : na(isAr) },
        { label: isAr ? 'قيمة ضريبة القيمة المضافة المقررة' : 'VAT Obligation Amount', val: isFinite(vatAmount) ? vatAmount.toFixed(2) : na(isAr) },
        { label: isAr ? 'سعر العرض على المتجر للعميل' : 'Final Consumer Display Price', val: isFinite(finalPrice) ? finalPrice.toFixed(2) : na(isAr) },
        { label: isAr ? 'هامش الربح النقدي لكل قطعة مباعة' : 'Gross Profit Cash Amount per Unit', val: isFinite(profitCash) ? profitCash.toFixed(2) : na(isAr) }
      ],
      alert: {
        type: marginOk ? 'info' : 'danger',
        title: isAr ? 'الفرق الحسابي بين Margin و Markup' : 'Margin vs Markup Clarification',
        text: isAr ? ('لتحقيق هامش ربح ' + (margin*100).toFixed(0) + '% من سعر البيع، يجب إضافة زيادة (Markup) بنسبة ' + (isFinite(markupPct)?markupPct.toFixed(1):'—') + '% فوق سعر التكلفة.') : ('To achieve ' + (margin*100).toFixed(0) + '% gross margin, you must apply a ' + (isFinite(markupPct)?markupPct.toFixed(1):'N/A') + '% markup.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'حاسبة عكسية لهامش الربح الإجمالي ونسبة الإضافة التسعيرية للمنتجات' + ' (' + APP_ID + ') ===\n\n';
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
