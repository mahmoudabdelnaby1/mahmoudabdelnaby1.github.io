/**
 * APP-089: B2B Referral & Partner Commission Incentive Calculator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-089';
  var outputsList = ["Partner Payout Amount per Deal", "Company Retained First-Year Profit", "Effective Customer Acquisition Cost (CAC) via Partner vs Direct Ads", "Partner Motivation Rating (Competitive / Moderate / Unattractive)"];
  var defaultValues = {"annual_contract_value": "", "partner_tier": "silver_referral", "commission_structure": "one_time_first_year", "gross_margin_pct": 55};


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
    var deal = pos(inp.annual_contract_value, 40000);
    var tier = inp.partner_tier || 'silver_referral';
    var structure = inp.commission_structure || 'one_time_first_year';
    var margin = Math.min(95, Math.max(1, pos(inp.gross_margin_pct, 55))) / 100;
    var rates = { silver_referral: 0.10, gold_co_sell: 0.15, platinum_strategic: 0.20 };
    var tierNames = { silver_referral: ['Silver Referral', 'الإحالة الفضية'], gold_co_sell: ['Gold Co-Sell', 'البيع المشترك الذهبي'], platinum_strategic: ['Platinum Strategic', 'الشراكة الاستراتيجية البلاتينية'] };
    var rate = rates[tier] || 0.10;
    var year1Payout = deal * rate;
    var year2Payout = structure === 'trailing_2_year' ? deal * rate * 0.5 : 0;
    var totalPayout = year1Payout + year2Payout;
    var years = structure === 'trailing_2_year' ? 2 : 1;
    var grossProfit = deal * margin * years;
    var netProfit = grossProfit - totalPayout;
    var preserved = grossProfit > 0 ? (netProfit / grossProfit) * 100 : 0;
    var isAr = (lang === 'ar');
    var motivation = rate >= 0.20 ? (isAr ? 'محفزة جداً' : 'Highly Competitive') : (rate >= 0.15 ? (isAr ? 'تنافسية' : 'Competitive') : (isAr ? 'متوسطة' : 'Moderate'));
    return {
      metrics: [
        { label: isAr ? 'إجمالي عمولة الشريك' : 'Total Partner Payout', val: '$' + fmt(totalPayout) },
        { label: isAr ? 'صافي ربح الشركة بعد العمولة' : 'Company Retained Net Profit', val: '$' + fmt(netProfit) },
        { label: isAr ? 'نسبة العمولة وجاذبيتها' : 'Commission Rate & Motivation', val: (rate * 100).toFixed(0) + '% · ' + motivation }
      ],
      breakdown: [
        { label: isAr ? 'قيمة العقد السنوي وفئة الشريك' : 'Annual Contract Value & Partner Tier', val: '$' + fmt(deal) + ' · ' + (tierNames[tier] ? tierNames[tier][isAr ? 1 : 0] : tier) },
        { label: isAr ? 'عمولة السنة الأولى' : 'First-Year Commission', val: '$' + fmt(year1Payout) },
        { label: isAr ? 'عمولة السنة الثانية (Trailing)' : 'Second-Year Trailing Commission', val: '$' + fmt(year2Payout) },
        { label: isAr ? 'نسبة الربح الإجمالي المحفوظة للشركة' : 'Gross Profit Preserved by Company', val: preserved.toFixed(1) + '% of $' + fmt(grossProfit) }
      ],
      alert: {
        type: netProfit > 0 ? 'success' : 'warning',
        title: isAr ? 'برنامج شراكة إحالة رابح للطرفين' : 'Win-Win B2B Referral Structure',
        text: isAr ? ('دفع ' + (rate * 100).toFixed(0) + '% لفئة ' + tierNames[tier][1] + ' يترك للشركة $' + fmt(netProfit) + ' صافي ربح على مدى ' + years + ' سنة.') : ('Paying ' + (rate * 100).toFixed(0) + '% to a ' + tierNames[tier][0] + ' partner leaves $' + fmt(netProfit) + ' retained profit over ' + years + ' year(s), with no upfront risk.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'حاسبة حوافز وعمولات الإحالة والشراكات الإستراتيجية للأعمال B2B' + ' (' + APP_ID + ') ===\n\n';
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
