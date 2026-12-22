/**
 * APP-080: Return on Marketing Investment (ROMI) & Net Profit Modeler
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-080';
  var outputsList = ["Gross Profit Generated from Marketing", "Total Fully-Loaded Marketing Expenses", "Net Profit Added to Business Bottom-Line", "True ROMI Percentage % (e.g. +145% Return)", "Comparison: Platform Reported ROAS vs True Enterprise ROMI"];
  var defaultValues = {"marketing_attributed_revenue": 140000, "gross_profit_margin_pct": 47, "direct_ad_spend": 20000, "agency_retainers": 7000, "software_and_tools_cost": 3000};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = parseFloat(String(el.value).replace(/,/g, '').replace(/[^0-9.\-]/g, '')) || 0;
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
    var rev = Math.max(0, inp.marketing_attributed_revenue || 0);
    var margin = Math.min(100, Math.max(0, inp.gross_profit_margin_pct || 0)) / 100;
    var adSpend = Math.max(0, inp.direct_ad_spend || 0);
    var retainers = Math.max(0, inp.agency_retainers || 0);
    var tools = Math.max(0, inp.software_and_tools_cost || 0);
    var grossProfit = rev * margin;
    var totalMarketing = adSpend + retainers + tools;
    var netProfit = grossProfit - totalMarketing;
    var romi = totalMarketing > 0 ? (netProfit / totalMarketing) * 100 : null;
    var breakEvenRevenue = margin > 0 ? totalMarketing / margin : null;
    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'العائد الحقيقي على الاستثمار التسويقي (ROMI)' : 'True ROMI %', val: romi == null ? 'N/A' : (romi >= 0 ? '+' : '') + romi.toFixed(1) + '%' },
        { label: isAr ? 'صافي الربح بعد كل تكاليف التسويق' : 'Final True Net Profit', val: Math.round(netProfit).toLocaleString() },
        { label: isAr ? 'الربح الصافي لكل وحدة إنفاق تسويقي' : 'Net Cash per Unit of Marketing Spend', val: totalMarketing > 0 ? (netProfit / totalMarketing).toFixed(2) : 'N/A' }],
      breakdown: [
        { label: isAr ? 'الإيرادات المنسوبة للتسويق' : 'Marketing Attributed Revenue', val: rev.toLocaleString() },
        { label: isAr ? 'إجمالي الربح قبل التسويق' : 'Gross Profit Before Marketing', val: Math.round(grossProfit).toLocaleString() + ' (' + (margin * 100).toFixed(0) + '%)' },
        { label: isAr ? 'الإنفاق الإعلاني المباشر' : 'Direct Media Ad Spend', val: adSpend.toLocaleString() },
        { label: isAr ? 'رسوم الوكالة والمستقلين' : 'Agency / Freelancer Retainers', val: retainers.toLocaleString() },
        { label: isAr ? 'تكلفة الأدوات والبرامج' : 'Marketing Tools & Software Cost', val: tools.toLocaleString() },
        { label: isAr ? 'إجمالي تكلفة التسويق' : 'Total Marketing Cost', val: totalMarketing.toLocaleString() },
        { label: isAr ? 'إيرادات نقطة التعادل' : 'Break-Even Revenue Needed', val: breakEvenRevenue == null ? (isAr ? 'غير ممكن — هامش الربح صفر' : 'Impossible — zero gross margin') : Math.round(breakEvenRevenue).toLocaleString() }],
      alert: { type: romi == null ? 'warning' : (romi > 0 ? 'success' : 'danger'), title: romi == null ? (isAr ? 'ROMI غير قابل للحساب — لا توجد تكلفة تسويق' : 'ROMI N/A — No Marketing Cost') : (isAr ? ('مؤشر ROMI: ' + romi.toFixed(1) + '%') : ('True ROMI: ' + romi.toFixed(1) + '%')),
        text: romi == null ? (isAr ? 'أدخل تكلفة تسويق أكبر من صفر لحساب ROMI.' : 'Enter marketing cost above zero to calculate ROMI.') : (isAr ? (romi > 0 ? 'التسويق يولد ربحاً صافياً بعد هامش الربح وكل تكاليف التسويق.' : 'خسارة: بعد هامش الربح وكل تكاليف التسويق لا يتبقى ربح صافي.') : (romi > 0 ? 'Marketing returns true net profit after gross margin and all marketing costs.' : 'Loss: after gross margin and all marketing costs, no net profit remains.')) }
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

    // Update table breakdown rows (dynamic: all engine rows, stale cleared)
    if (res.breakdown) {
      var tbody = document.querySelector ? document.querySelector('tbody') : null;
      if (tbody && document.createElement) {
        tbody.innerHTML = '';
        res.breakdown.forEach(function(row, b) {
          var tr = document.createElement('tr');
          var td1 = document.createElement('td'); td1.id = 'table-lbl-' + b; td1.style.fontWeight = '600'; td1.textContent = row.label;
          var td2 = document.createElement('td'); td2.id = 'table-val-' + b; td2.style.textAlign = 'end'; td2.style.fontWeight = '700'; td2.textContent = row.val;
          tr.appendChild(td1); tr.appendChild(td2); tbody.appendChild(tr);
        });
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'حاسبة العائد الحقيقي على الاستثمار التسويقي ROMI بعد خصم نفقات الفريق والأدوات' + ' (' + APP_ID + ') ===\n\n';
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
