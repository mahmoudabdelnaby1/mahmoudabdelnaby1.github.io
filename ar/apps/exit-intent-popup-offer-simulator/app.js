/**
 * APP-069: Exit-Intent Popup Offer Simulator & Discount Impact Modeler
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-069';
  var outputsList = ["Projected Recovered Orders (at 3% baseline conversion)", "Gross Revenue Recovered from Bouncing Traffic", "Net Profit Realized After Discount Deductions", "Discount Breakeven Limit (Maximum allowable exit discount before margin loss)", "Live Interactive Arabic Exit-Popup HTML/CSS Preview Card"];
  var defaultValues = {"monthly_bouncing_visitors": 25000, "average_order_value": 280, "gross_margin_pct": 40, "exit_discount_pct": 10};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = (function(v){ var m = String(v).replace(/,/g, '').match(/-?\d+(\.\d+)?/); return String(v).trim()==='' ? '' : (m ? parseFloat(m[0]) : NaN); })(el.value);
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
    var v = Math.max(0, inp.monthly_bouncing_visitors === '' || isNaN(inp.monthly_bouncing_visitors) ? 25000 : inp.monthly_bouncing_visitors);
    var aov = Math.max(0, inp.average_order_value === '' || isNaN(inp.average_order_value) ? 280 : inp.average_order_value);
    var margin = Math.min(100, Math.max(0, inp.gross_margin_pct === '' || isNaN(inp.gross_margin_pct) ? 40 : inp.gross_margin_pct)) / 100;
    var discPct = Math.min(100, Math.max(0, inp.exit_discount_pct === '' || isNaN(inp.exit_discount_pct) ? 10 : inp.exit_discount_pct));
    var disc = discPct / 100;
    var popCvr = Math.min(0.08, 0.015 + disc * 0.18);
    var recoveredOrders = Math.round(v * popCvr);
    var netAov = aov * (1 - disc);
    var grossRecovered = recoveredOrders * netAov;
    var netProfitGain = recoveredOrders * aov * (margin - disc);
    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'المبيعات المستردة شهرياً' : 'Monthly Recovered Revenue', val: Math.round(grossRecovered).toLocaleString() + ' SAR/EGP' },
        { label: isAr ? 'الطلبات الإضافية المنقذة' : 'Saved Orders Count', val: recoveredOrders.toLocaleString() + ' orders' },
        { label: isAr ? 'صافي الربح الإضافي المحقق' : 'Net Incremental Profit', val: Math.round(netProfitGain).toLocaleString() + ' SAR/EGP' }
      ],
      breakdown: [
        { label: isAr ? 'الزوار المغادرون بدون شراء' : 'Unconverted Exit Traffic Pool', val: Math.round(v).toLocaleString() },
        { label: isAr ? 'معدل تحويل نافذة الخروج عند خصم ' + discPct + '%' : 'Exit-Intent Conversion Rate at ' + discPct + '% Off', val: (popCvr*100).toFixed(2) + '%' },
        { label: isAr ? 'قيمة الطلب بعد الخصم / الهامش' : 'Net AOV After Discount / Margin', val: netAov.toFixed(2) + ' · ' + (margin*100).toFixed(1) + '%' },
        { label: isAr ? 'قيمة المبيعات المستردة الصافية' : 'Net Recovered Revenue', val: Math.round(grossRecovered).toLocaleString() }
      ],
      alert: {
        type: netProfitGain > 0 ? 'success' : 'danger',
        title: netProfitGain > 0 ? (isAr ? 'إيرادات مستردة بدون دفع أي سنت إعلاني إضافي' : 'Zero-CAC Revenue Unlock') : (isAr ? 'الخصم يتجاوز الهامش: كل طلب إضافي يزيد الخسارة' : 'Discount exceeds margin: more orders increase the loss'),
        text: isAr ? ('عرض خصم ' + discPct + '% عند الخروج ينقذ ' + recoveredOrders.toLocaleString() + ' طلب شهرياً، وصافي ربحه بعد الهامش ' + Math.round(netProfitGain).toLocaleString() + '.') : ('A ' + discPct + '% exit offer rescues ' + recoveredOrders.toLocaleString() + ' orders monthly.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'محاكي عروض نوافذ نية الخروج وحساب صافي الربح من الخصم المعروض للمتاجر' + ' (' + APP_ID + ') ===\n\n';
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
