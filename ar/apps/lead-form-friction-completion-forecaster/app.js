/**
 * APP-064: Lead Gen Form Field Friction & Completion Rate Forecaster
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-064';
  var outputsList = ["Projected Conversion Rate Change (e.g. 3.2% -> 5.8%)", "Projected Additional Leads Generated per Month", "Effective Reduction in Cost Per Lead (CPL Savings)", "Field Necessity Matrix (Essential vs Candidates for Post-Submission Follow-Up)"];
  var defaultValues = {"monthly_page_visitors": 10000, "current_field_count": 6, "proposed_field_count": 3, "target_cost_per_lead": 50};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = parseFloat(el.value) || 0;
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
    function num(v,d){var n=parseFloat(String(v==null?'':v).replace(/,/g,'').replace(/[^0-9.\-]/g,''));return isFinite(n)?n:d;}
    var isAr = (lang === 'ar');
    var visitors = Math.max(0, num(inp.monthly_page_visitors, 0));
    var currentFields = Math.max(0, Math.round(num(inp.current_field_count, 6)));
    var proposedFields = Math.max(0, Math.round(num(inp.proposed_field_count, 3)));
    var targetCpl = Math.max(0, num(inp.target_cost_per_lead, 0));
    function completionRate(fields) {
      var rate = 16.0 - Math.max(0, fields - 3) * 1.5 - (fields >= 5 ? 2.5 : 0);
      return Math.max(1.5, Math.min(40, rate * (1 - 0.85 * 0.15)));
    }
    var currentRate = completionRate(currentFields);
    var proposedRate = completionRate(proposedFields);
    var currentLeads = visitors * currentRate / 100;
    var proposedLeads = visitors * proposedRate / 100;
    var extraLeads = proposedLeads - currentLeads;
    var uplift = currentRate > 0 ? ((proposedRate - currentRate) / currentRate * 100) : 0;
    function fmt(n){ return Math.round(n).toLocaleString('en-US'); }
    return {
      metrics: [
        { label: isAr ? 'معدل الإكمال بعد التبسيط' : 'Projected Completion Rate (Proposed)', val: proposedRate.toFixed(1) + '%' },
        { label: isAr ? 'عملاء محتملون إضافيون شهرياً' : 'Extra Leads per Month', val: (extraLeads >= 0 ? '+' : '') + fmt(extraLeads) },
        { label: isAr ? 'قيمة العملاء الإضافيين بسعر الهدف' : 'Value of Extra Leads at Target CPL', val: fmt(extraLeads * targetCpl) }
      ],
      breakdown: [
        { label: isAr ? 'النموذج الحالي' : 'Current Form', val: currentFields + ' fields → ' + currentRate.toFixed(2) + '% → ' + fmt(currentLeads) + ' leads/month' },
        { label: isAr ? 'النموذج المقترح' : 'Proposed Form', val: proposedFields + ' fields → ' + proposedRate.toFixed(2) + '% → ' + fmt(proposedLeads) + ' leads/month' },
        { label: isAr ? 'نسبة التحسن المتوقعة' : 'Expected Uplift', val: (uplift >= 0 ? '+' : '') + uplift.toFixed(1) + '% from ' + fmt(visitors) + ' monthly visitors' },
        { label: isAr ? 'ميزانية العملاء عند تكلفة الهدف' : 'Lead Budget at Target CPL', val: fmt(proposedLeads * targetCpl) + ' (' + fmt(proposedLeads) + ' leads × ' + targetCpl + ')' }
      ],
      alert: { type: proposedFields < currentFields ? 'success' : 'warning',
        title: isAr ? (proposedFields < currentFields ? 'تبسيط النموذج يرفع عدد العملاء دون زيادة الزيارات' : 'النموذج المقترح ليس أبسط من الحالي') : (proposedFields < currentFields ? 'Simplifying the form lifts lead volume at the same traffic' : 'Proposed form is not simpler than the current one'),
        text: isAr ? 'أغلب زوار المنطقة على الموبايل؛ كل حقل إضافي يرفع فرص الخروج دون إرسال. انقل الحقول الثانوية لخطوة تأهيل لاحقة.' : 'Most MENA traffic is mobile; every extra field raises abandonment. Move secondary questions to a post-submit qualification step.' }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مقدر تأثير عدد حقول استمارة التسجيل على نسبة ملء البيانات' + ' (' + APP_ID + ') ===\n\n';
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
