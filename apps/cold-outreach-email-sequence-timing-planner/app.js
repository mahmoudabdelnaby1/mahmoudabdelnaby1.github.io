/**
 * APP-085: Cold Outreach Email Sequence Timing & Follow-up Planner
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-085';
  var outputsList = ["5-Step Scheduled Calendar Cadence with Exact Send Dates", "Touchpoint Angle Blueprint (Touch 1: Value Hook, Touch 2: Case Study, Touch 3: Quick Question, Touch 4: Resource, Touch 5: Breakup)", "Optimal Send Time Window (e.g. 08:30 - 10:00 AM local time)", "Automatic Weekend & Friday Blackout Protection"];
  var defaultValues = {"campaign_start_date": "", "target_country_weekend": "saudi_egypt_sun_thu", "prospect_seniority": "c_suite"};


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
    var workweek = inp.target_country_weekend || 'saudi_egypt_sun_thu';
    var seniority = inp.prospect_seniority || 'c_suite';
    var rawDate = String(inp.campaign_start_date || '').trim();
    var start = null;
    var m = rawDate.match(/(\d{4})-(\d{1,2})-(\d{1,2})/);
    if (m) { var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3])); if (!isNaN(d.getTime())) start = d; }
    if (!start) {
      start = new Date(Date.UTC(2026, 0, 5));
      var digits = rawDate.replace(/\D/g, '');
      if (digits) start = new Date(start.getTime() + (parseInt(digits, 10) % 365) * 86400000);
    }
    function isWeekend(date) {
      var day = date.getUTCDay();
      return workweek === 'uae_mon_fri' ? (day === 0 || day === 6) : (day === 5 || day === 6);
    }
    function addBusinessDays(date, n) {
      var d = new Date(date.getTime());
      while (isWeekend(d)) d = new Date(d.getTime() + 86400000);
      var added = 0;
      while (added < n) { d = new Date(d.getTime() + 86400000); if (!isWeekend(d)) added++; }
      return d;
    }
    var cadence = { c_suite: [0, 4, 9, 16], director: [0, 3, 7, 14], manager: [0, 2, 5, 10] };
    var times = { c_suite: '9:30 AM', director: '10:15 AM', manager: '11:00 AM' };
    var seniorityNames = { c_suite: ['C-Suite', 'الإدارة التنفيذية'], director: ['Director', 'مدير إدارة'], manager: ['Manager', 'مدير فريق'] };
    var gaps = cadence[seniority] || cadence.c_suite;
    var purposes = [
      ['Relevant problem statement and soft value proposition', 'افتتاحية بعرض قيمة مخصص لمشكلة حقيقية'],
      ['Short case study with quantified client ROI', 'دراسة حالة قصيرة بأرقام عائد واضحة'],
      ['Specific audit takeaway or quick teardown', 'فكرة عملية مجانية قابلة للتطبيق مباشرة'],
      ['Polite breakup email closing the thread', 'رسالة إغلاق محترمة تترك الباب مفتوحاً']
    ];
    var dayNames = [['Sunday','الأحد'],['Monday','الاثنين'],['Tuesday','الثلاثاء'],['Wednesday','الأربعاء'],['Thursday','الخميس'],['Friday','الجمعة'],['Saturday','السبت']];
    function fmtDate(d) { return d.toISOString().slice(0, 10) + ' (' + dayNames[d.getUTCDay()][isAr ? 1 : 0] + ')'; }
    var dates = gaps.map(function (g) { return addBusinessDays(start, g); });
    var span = Math.round((dates[3] - dates[0]) / 86400000);
    return {
      metrics: [
        { label: isAr ? 'أول إرسال' : 'First Send', val: fmtDate(dates[0]) + ' · ' + (times[seniority] || '9:30 AM') },
        { label: isAr ? 'آخر إرسال (رسالة الإغلاق)' : 'Final Breakup Send', val: fmtDate(dates[3]) },
        { label: isAr ? 'مدة المسار وأيام العمل' : 'Sequence Span & Workweek', val: span + (isAr ? ' يوم · ' : ' days · ') + (workweek === 'uae_mon_fri' ? 'Mon-Fri (UAE)' : 'Sun-Thu (Saudi/Egypt)') }
      ],
      breakdown: dates.map(function (d, i) {
        return { label: (isAr ? 'الرسالة ' : 'Email ') + (i + 1) + ' — ' + fmtDate(d) + ' ' + (times[seniority] || '9:30 AM'), val: purposes[i][isAr ? 1 : 0] + ' · ' + (seniorityNames[seniority] ? seniorityNames[seniority][isAr ? 1 : 0] : seniority) };
      }),
      alert: {
        type: 'success',
        title: isAr ? 'جدولة متوافقة مع أسبوع العمل المختار' : 'Schedule Aligned to Selected Workweek',
        text: isAr ? 'تم تخطي عطلة نهاية الأسبوع تلقائياً، وتباعد الرسائل مضبوط حسب أقدمية المستلم.' : 'Weekends are skipped automatically and spacing is tuned to prospect seniority.'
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مخطط فترات المتابعة وحملات التواصل المباشر البارد مع مديري الشركات' + ' (' + APP_ID + ') ===\n\n';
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
