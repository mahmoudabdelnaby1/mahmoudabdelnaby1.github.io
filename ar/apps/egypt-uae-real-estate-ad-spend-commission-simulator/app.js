/**
 * APP-082: Egypt & UAE Real Estate Broker Ad Spend to Commission Ratio Simulator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-082';
  var outputsList = ["Gross Commission Earned per Closed Deal", "Total Ad Cost Invested to Close 1 Unit", "Net Broker Profit per Sale After Ad Spend", "Real Estate Advertising ROAS (Commission / Ad Spend)", "Maximum Permissible Cost Per Lead (CPL) to Maintain 70% Margin"];
  var defaultValues = {"market": "egypt_offplan", "average_unit_price": 1500000, "broker_commission_pct": 2.0, "monthly_lead_ad_spend": 25000, "leads_to_close_one_unit": 60};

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
    var profiles = {
      egypt_offplan: { cpl: 1200, currency: 'EGP', cycle: 4, labelEn: 'Egypt Off-Plan', labelAr: 'مصر — تحت الإنشاء' },
      dubai_secondary_offplan: { cpl: 450, currency: 'AED', cycle: 2, labelEn: 'Dubai Secondary & Off-Plan', labelAr: 'دبي — ثانوي وتحت الإنشاء' },
      riyadh: { cpl: 350, currency: 'SAR', cycle: 3, labelEn: 'Riyadh', labelAr: 'الرياض' }
    };
    var profile = profiles[inp.market] || profiles.egypt_offplan;
    var price = Math.max(0, inp.average_unit_price === '' || inp.average_unit_price === undefined || isNaN(inp.average_unit_price) ? 1500000 : inp.average_unit_price);
    var commPct = Math.min(100, Math.max(0, inp.broker_commission_pct === '' || isNaN(inp.broker_commission_pct) ? 2.0 : inp.broker_commission_pct)) / 100;
    var ads = Math.max(0, inp.monthly_lead_ad_spend === '' || isNaN(inp.monthly_lead_ad_spend) ? 25000 : inp.monthly_lead_ad_spend);
    var leadsPerDeal = Math.max(0, inp.leads_to_close_one_unit === '' || isNaN(inp.leads_to_close_one_unit) ? 60 : inp.leads_to_close_one_unit);
    var leadsGenerated = ads / profile.cpl;
    var expectedDeals = leadsPerDeal > 0 ? leadsGenerated / leadsPerDeal : 0;
    var commissionPerSale = price * commPct;
    var grossCommissionEarned = expectedDeals * commissionPerSale;
    var netBrokerProfit = grossCommissionEarned - ads;
    var roi = ads > 0 ? (netBrokerProfit / ads) * 100 : null;
    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'صافي أرباح الوساطة العقارية' : 'Net Broker Ad Profit', val: Math.round(netBrokerProfit).toLocaleString() + ' ' + profile.currency },
        { label: isAr ? 'عمولة الصفقة الواحدة' : 'Commission per Closed Unit', val: Math.round(commissionPerSale).toLocaleString() + ' ' + profile.currency },
        { label: isAr ? 'العائد على الإنفاق الإعلاني (ROI)' : 'Broker Ad Spend ROI', val: roi === null ? 'N/A' : (roi >= 0 ? '+' : '') + Math.round(roi) + '%' }
      ],
      breakdown: [
        { label: isAr ? 'السوق / تكلفة الليد التخطيطية' : 'Market / Planning Cost per Lead', val: (isAr ? profile.labelAr : profile.labelEn) + ' · ' + profile.cpl.toLocaleString() + ' ' + profile.currency + ' / lead' },
        { label: isAr ? 'ليدز متوقعة / صفقات متوقعة' : 'Expected Leads / Closed Deals', val: Math.round(leadsGenerated).toLocaleString() + ' leads → ' + expectedDeals.toFixed(2) + ' ' + (isAr ? 'صفقة' : 'deals') + ' (' + leadsPerDeal + ' leads/deal)' },
        { label: isAr ? 'إجمالي العمولات المتوقعة' : 'Gross Brokerage Commissions', val: Math.round(grossCommissionEarned).toLocaleString() + ' ' + profile.currency },
        { label: isAr ? 'دورة الإغلاق النموذجية' : 'Typical Closing Cycle', val: profile.cycle + ' ' + (isAr ? 'أشهر' : 'months') + ' · ' + (isAr ? 'ميزانية شهرية' : 'monthly spend') + ' ' + Math.round(ads).toLocaleString() + ' ' + profile.currency }
      ],
      alert: {
        type: netBrokerProfit > 0 ? 'success' : 'danger',
        title: isAr ? 'جدوى الحملة العقارية' : 'Real Estate Campaign Economics',
        text: isAr ? 'تكلفة الليد افتراض تخطيطي للسوق المختار. الصافي بعد الإعلان فقط، قبل الرواتب وباقي تكاليف التشغيل.' : 'Cost per lead is a planning assumption. Net is after ad spend only, before salaries and other operating costs.'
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'محاكي نسبة الإنفاق الإعلاني إلى عمولة الوسطاء العقاريين في مصر ودبي' + ' (' + APP_ID + ') ===\n\n';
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
