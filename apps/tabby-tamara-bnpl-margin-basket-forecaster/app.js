/**
 * APP-014: Tabby & Tamara BNPL Net Margin & Basket Size Forecaster
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-014';
  var outputsList = ["Net Profit per Order (Standard vs BNPL)", "Incremental Profit Dollar/SAR Gain per BNPL Order", "Minimum AOV Increase Required to Justify BNPL Fees", "BNPL Viability Verdict (Recommended / Marginal / Profit Drain)"];
  var defaultValues = {"standard_aov": 320, "expected_bnpl_aov": 416, "gross_margin_pct": 48, "bnpl_fee_pct": 5.9, "bnpl_fixed_fee": 1.5, "standard_gateway_pct": 2.2};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = String(el.value).trim() === '' ? NaN : parseFloat(String(el.value).replace(/[^0-9.\-]/g, ''));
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
    var isAr0 = (lang === 'ar');
    if (!(inp.standard_aov > 0) || !(inp.expected_bnpl_aov > 0) || isNaN(inp.gross_margin_pct) || isNaN(inp.bnpl_fee_pct) || isNaN(inp.bnpl_fixed_fee) || isNaN(inp.standard_gateway_pct)) {
      var na = isAr0 ? 'غير قابل للحساب — أدخل قيمًا صالحة أكبر من صفر للسلال' : 'N/A — enter valid basket values above zero';
      return { metrics:[{label:isAr0?'سلة التقسيط المتوقعة':'Projected BNPL Basket AOV',val:na},{label:isAr0?'الربح الإضافي لكل طلب':'Incremental Profit per Order',val:na},{label:isAr0?'عمولة التقسيط':'BNPL Fee',val:na}],
        breakdown:[{label:isAr0?'الحالة':'Status',val:na}],
        alert:{type:'warning',title:isAr0?'مدخلات غير صالحة':'Invalid inputs',text:na} };
    }
    var stdAov = inp.standard_aov;
    var bnplAov = inp.expected_bnpl_aov;
    var margin = Math.min(100, Math.max(0, inp.gross_margin_pct || 0));
    var feePct = Math.min(100, Math.max(0, inp.bnpl_fee_pct || 0));
    var fixedFee = Math.max(0, inp.bnpl_fixed_fee || 0);
    var gatewayPct = Math.min(100, Math.max(0, inp.standard_gateway_pct || 0));
    var gatewayCost = stdAov * (gatewayPct / 100);
    var stdProfit = (stdAov * (margin / 100)) - gatewayCost;
    var bnplFee = (bnplAov * (feePct / 100)) + fixedFee;
    var bnplProfit = (bnplAov * (margin / 100)) - bnplFee;
    var incrementalProfit = bnplProfit - stdProfit;
    var aovLift = ((bnplAov - stdAov) / stdAov) * 100;
    var denom = (margin - feePct) / 100;
    var requiredAov = denom > 0 ? (stdProfit + fixedFee) / denom : 0;
    var verdict = (bnplProfit < 0) ? 'dilutive' : (incrementalProfit > 0 ? 'accretive' : (incrementalProfit >= -(stdAov * 0.02) ? 'marginal' : 'dilutive'));
    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'سلة التقسيط المتوقعة' : 'Projected BNPL Basket AOV', val: bnplAov.toFixed(2) + ' SAR (' + (aovLift >= 0 ? '+' : '') + aovLift.toFixed(1) + '%)' },
        { label: isAr ? 'الربح الصافي الإضافي لكل طلب' : 'Incremental Profit per Order', val: (incrementalProfit >= 0 ? '+' : '') + incrementalProfit.toFixed(2) + ' SAR' },
        { label: isAr ? 'عمولة التقسيط المخصومة' : 'Total BNPL Fee per Order', val: bnplFee.toFixed(2) + ' SAR' }
      ],
      breakdown: [
        { label: isAr ? 'صافي ربح الطلب العادي بعد عمولة البطاقة' : 'Standard Order Profit After Card Fee', val: stdProfit.toFixed(2) + ' SAR (card fee ' + gatewayCost.toFixed(2) + ')' },
        { label: isAr ? 'متوسط السلة مع تابي/تمارا' : 'Lifted BNPL Basket Size', val: bnplAov.toFixed(2) + ' SAR' },
        { label: isAr ? 'عمولة تابي/تمارا (' + feePct + '% + ' + fixedFee + ')' : 'Total BNPL Merchant Deduction (' + feePct + '% + ' + fixedFee + ')', val: bnplFee.toFixed(2) + ' SAR' },
        { label: isAr ? 'مساهمة الطلب مع التقسيط (قبل باقي التكاليف)' : 'Contribution per BNPL Order (before other costs)', val: bnplProfit.toFixed(2) + ' SAR' },
        { label: isAr ? 'أقل سلة تقسيط تبرر العمولة' : 'Minimum BNPL AOV to Justify Fees', val: requiredAov > 0 ? requiredAov.toFixed(2) + ' SAR' : (isAr ? 'غير ممكنة بهذا الهامش والعمولة' : 'Not achievable at this margin and fee') },
        { label: isAr ? 'الجدوى الاقتصادية لاعتماد التقسيط' : 'Economic Feasibility Verdict', val: verdict === 'accretive' ? (isAr ? 'مربحة وترفع الأرباح' : 'Highly Accretive to Profit') : (verdict === 'marginal' ? (isAr ? 'حدّية — راقب حجم السلة الفعلي' : 'Marginal — watch actual basket size') : (isAr ? 'غير مربحة وتستنزف الهامش' : 'Margin Dilutive')) }
      ],
      alert: {
        type: verdict === 'accretive' ? 'success' : (verdict === 'marginal' ? 'warning' : 'danger'),
        title: isAr ? (verdict === 'accretive' ? 'قرار معتمد: تابي/تمارا تزيد الأرباح' : 'تحذير: عمولة التقسيط تضغط على هامش الربح') : (verdict === 'accretive' ? 'BNPL Accretive Verdict' : 'Margin Erosion Warning'),
        text: isAr ? ('سلة التقسيط ' + bnplAov.toFixed(2) + ' ريال مقابل ' + stdAov.toFixed(2) + ' بدون تقسيط، وبعد عمولة ' + bnplFee.toFixed(2) + ' ريال يصبح الفرق في الربح لكل طلب ' + incrementalProfit.toFixed(2) + ' ريال.') : ('BNPL basket of ' + bnplAov.toFixed(2) + ' vs standard ' + stdAov.toFixed(2) + '; after ' + bnplFee.toFixed(2) + ' in BNPL fees the per-order profit difference is ' + incrementalProfit.toFixed(2) + '.')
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

    // Update table breakdown rows (dynamic: create missing rows)
    if (res.breakdown) {
      var firstLbl = document.getElementById('table-lbl-0');
      if (firstLbl && firstLbl.parentNode) {
        var tbody = (firstLbl.closest ? firstLbl.closest('tbody') : null) || (firstLbl.parentNode && firstLbl.parentNode.parentNode);
        for (var r = 0; r < res.breakdown.length; r++) {
          if (!document.getElementById('table-lbl-' + r)) {
            var tr = document.createElement('tr');
            tr.innerHTML = '<td style="font-weight:600;" id="table-lbl-' + r + '"></td><td style="text-align:end;font-weight:700;" id="table-val-' + r + '">--</td>';
            tbody.appendChild(tr);
          }
        }
        for (var r2 = res.breakdown.length; document.getElementById('table-lbl-' + r2); r2++) {
          var row = document.getElementById('table-lbl-' + r2).parentNode;
          row.style.display = 'none';
        }
        for (var r3 = 0; r3 < res.breakdown.length; r3++) {
          document.getElementById('table-lbl-' + r3).parentNode.style.display = '';
        }
      }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'حاسبة صافي هامش الربح بعد خصم رسوم تابي وتمارا مقابل زيادة سلة الشراء' + ' (' + APP_ID + ') ===\n\n';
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
