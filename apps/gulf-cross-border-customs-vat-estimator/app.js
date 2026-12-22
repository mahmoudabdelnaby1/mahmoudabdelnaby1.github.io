/**
 * APP-017: Gulf Cross-Border E-Commerce Customs & Tariffs Estimator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-017';
  var outputsList = ["Duty-Free Exemption (De Minimis) Status", "Customs Duty Payable", "Import VAT Amount Payable", "Estimated Courier Clearance Administration Fee", "Total Landed Cost per Package"];
  var defaultValues = {"destination_country": "ksa", "goods_cif_value": 450, "product_category": "apparel", "customs_duty_rate_pct": 5.0};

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
    var cif = Math.max(0, num(inp.goods_cif_value, 450));
    var dutyRate = Math.max(0, num(inp.customs_duty_rate_pct, 5)) / 100;
    var dest = inp.destination_country || 'ksa';
    var vatRates = { ksa: 0.15, uae: 0.05, kuwait: 0.0, qatar: 0.05 };
    var deMinimisMap = { ksa: 266, uae: 80, kuwait: 100, qatar: 275 };
    var vatRate = vatRates[dest] !== undefined ? vatRates[dest] : 0;
    var deMinimis = deMinimisMap[dest] !== undefined ? deMinimisMap[dest] : 100;
    var categoryFee = { apparel: 25, perfumes: 40, electronics: 35, general: 25 };
    var categoryNames = {
      apparel: { en: 'Apparel', ar: 'ملابس' }, perfumes: { en: 'Perfumes', ar: 'عطور' },
      electronics: { en: 'Electronics', ar: 'إلكترونيات' }, general: { en: 'General', ar: 'عام' }
    };
    var cat = categoryFee[inp.product_category] !== undefined ? inp.product_category : 'general';
    var isExempt = cif <= deMinimis;
    var duty = isExempt ? 0 : cif * dutyRate;
    var vat = (cif + duty) * vatRate;
    var clearance = isExempt ? 0 : categoryFee[cat];
    var totalLanded = cif + duty + vat + clearance;
    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'إجمالي التكلفة الواصلة (Landed Cost)' : 'Total Landed Cost', val: '$' + totalLanded.toFixed(2) },
        { label: isAr ? 'ضريبة القيمة المضافة المستحقة' : 'Import VAT Payable', val: '$' + vat.toFixed(2) },
        { label: isAr ? 'الرسوم الجمركية المفروضة' : 'Customs Duty Payable', val: '$' + duty.toFixed(2) }
      ],
      breakdown: [
        { label: isAr ? 'قيمة الشحنة CIF (بضاعة + تأمين + شحن)' : 'Base Goods CIF Value', val: '$' + cif.toFixed(2) },
        { label: isAr ? 'نوع المنتج' : 'Product Category', val: isAr ? categoryNames[cat].ar : categoryNames[cat].en },
        { label: isAr ? 'حالة الإعفاء الجمركي (De Minimis)' : 'Duty-Free Exemption Status', val: isExempt ? (isAr ? 'معفي من الرسوم الجمركية (أقل من الحد)' : 'Exempt (Below Threshold)') : (isAr ? 'خاضع للجمارك والرسوم' : 'Taxable / Subject to Duty') },
        { label: isAr ? 'الرسوم الجمركية (' + (dutyRate * 100).toFixed(1) + '%)' : 'Customs Duty Payable', val: '$' + duty.toFixed(2) },
        { label: isAr ? 'ضريبة القيمة المضافة عند المنفذ' : 'Import VAT Amount', val: '$' + vat.toFixed(2) },
        { label: isAr ? 'رسوم التخليص والمناولة حسب نوع المنتج' : 'Courier Clearance & Category Handling Fee', val: '$' + clearance.toFixed(2) }
      ],
      alert: {
        type: isExempt ? 'success' : 'warning',
        title: isAr ? (isExempt ? 'شحنة معفاة من الجمارك' : 'تنبيه رسوم جمركية ومصاريف تخليص') : (isExempt ? 'Duty-Free Exemption Active' : 'Customs & Handling Fees Apply'),
        text: isAr ? 'حدود الإعفاء ورسوم التخليص افتراضات تخطيطية وقد تختلف حسب الدولة والناقل والفئة؛ تحقق قبل الشحن. ضريبة القيمة المضافة قد تستحق حتى تحت حد الإعفاء الجمركي.' : 'De-minimis thresholds and clearance fees are planning assumptions that vary by country, courier and category; verify before shipping. VAT may still apply below the duty threshold.'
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مقدر الرسوم الجمركية وضريبة القيمة المضافة للشحن بين دول الخليج' + ' (' + APP_ID + ') ===\n\n';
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
