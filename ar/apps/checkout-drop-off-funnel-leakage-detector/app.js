/**
 * APP-062: E-Commerce Checkout Drop-off Funnel Leakage Detector
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-062';
  var outputsList = ["Funnel Step-by-Step Conversion & Drop-off Rates", "Biggest Funnel Leakage Bottleneck Identified", "Monthly Revenue Lost at the Biggest Bottleneck", "Projected Revenue Uplift from a 15% Leakage Repair", "Targeted Fixes for the Identified Problem Step"];
  var defaultValues = {"visitors_to_cart": "", "initiated_checkout": "", "reached_payment_step": "", "completed_orders": "", "average_order_value": ""};


  function parseNum(v, def) {
    if (typeof v === 'number' && isFinite(v)) return v;
    var m = String(v === null || v === undefined ? '' : v).replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
    var n = m ? parseFloat(m[0]) : NaN;
    return isFinite(n) ? n : def;
  }
  function pos(v, def) { var n = parseNum(v, 0); return n > 0 ? n : def; }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = parseNum(el.value, 0);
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
    var steps = [
      { n: pos(inp.visitors_to_cart, 10000), en: 'Visitors to Cart', ar: 'الزوار إلى السلة' },
      { n: pos(inp.initiated_checkout, 1200), en: 'Initiated Checkout', ar: 'بدء إتمام الطلب' },
      { n: pos(inp.reached_payment_step, 750), en: 'Reached Payment', ar: 'الوصول للدفع' },
      { n: pos(inp.completed_orders, 260), en: 'Completed Orders', ar: 'الطلبات المكتملة' }
    ];
    var aov = pos(inp.average_order_value, 320);
    var drops = [];
    for (var i = 1; i < steps.length; i++) {
      var prev = steps[i - 1].n, cur = steps[i].n;
      drops.push({ from: steps[i - 1], to: steps[i], lost: Math.max(0, prev - cur), dropPct: prev > 0 ? Math.max(0, (prev - cur) / prev * 100) : 0, convPct: prev > 0 ? cur / prev * 100 : 0 });
    }
    var worst = drops.slice().sort(function (a, b) { return b.dropPct - a.dropPct; })[0];
    var overallCvr = steps[0].n > 0 ? steps[3].n / steps[0].n * 100 : 0;
    var downstreamRate = worst.from.n > 0 ? steps[3].n / worst.from.n : 0;
    var recoverableOrders = worst.lost * downstreamRate * 0.25;
    var recoverableRevenue = recoverableOrders * aov;
    var currentRevenue = steps[3].n * aov;
    var breakdown = drops.map(function (d) {
      return { label: (isAr ? 'من ' + d.from.ar + ' إلى ' + d.to.ar : d.from.en + ' → ' + d.to.en), val: d.convPct.toFixed(1) + '% ' + (isAr ? 'تحويل' : 'conversion') + ' · ' + d.dropPct.toFixed(1) + '% ' + (isAr ? 'تسرب' : 'drop-off') + ' (' + fmt(d.lost) + (isAr ? ' مفقود)' : ' lost)') };
    });
    breakdown.push({ label: isAr ? 'الإيراد الحالي من الطلبات المكتملة' : 'Current Completed-Order Revenue', val: fmt(currentRevenue) + ' (' + fmt(steps[3].n) + ' orders × ' + fmt(aov) + ' AOV)' });
    return {
      metrics: [
        { label: isAr ? 'معدل التحويل الكلي' : 'Overall Conversion Rate', val: overallCvr.toFixed(2) + '%' },
        { label: isAr ? 'أكبر نقطة تسرب' : 'Primary Funnel Bottleneck', val: (isAr ? worst.from.ar + ' → ' + worst.to.ar : worst.from.en + ' → ' + worst.to.en) + ' (' + worst.dropPct.toFixed(1) + '%)' },
        { label: isAr ? 'إيراد قابل للاسترداد بإصلاح ربع التسرب' : 'Revenue Recoverable by Fixing 25% of Worst Leak', val: fmt(recoverableRevenue) }
      ],
      breakdown: breakdown,
      alert: {
        type: 'warning',
        title: isAr ? 'أكبر نقطة هدر محددة بالأرقام' : 'Bottleneck Pinpointed',
        text: isAr ? ('خسارة ' + fmt(worst.lost) + ' عميل عند هذه الخطوة؛ استرداد ربعهم فقط يضيف نحو ' + fmt(recoverableOrders) + ' طلب بقيمة ' + fmt(recoverableRevenue) + '.') : ('Losing ' + fmt(worst.lost) + ' shoppers at this step; recovering just a quarter adds about ' + fmt(recoverableOrders) + ' orders worth ' + fmt(recoverableRevenue) + '.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'كاشف تسرب الزوار في خطوات الدفع وتحديد المرحلة الأكثر إهداراً للمبيعات' + ' (' + APP_ID + ') ===\n\n';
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
