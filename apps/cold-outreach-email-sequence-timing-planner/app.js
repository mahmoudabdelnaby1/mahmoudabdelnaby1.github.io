/**
 * APP-085: Cold Outreach Email Sequence Timing & Follow-up Planner
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-085';
  var outputsList = ["5-Step Scheduled Calendar Cadence with Exact Send Dates", "Touchpoint Angle Blueprint (Touch 1: Value Hook, Touch 2: Case Study, Touch 3: Quick Question, Touch 4: Resource, Touch 5: Breakup)", "Optimal Send Time Window (e.g. 08:30 - 10:00 AM local time)", "Automatic Weekend & Friday Blackout Protection"];
  var defaultValues = {"campaign_start_date": "", "target_country_weekend": "saudi_egypt_sun_thu", "prospect_seniority": "c_suite"};



  // Empty, true zero and invalid are three different states: empty is never
  // silently replaced by an example/default, 0 is honoured, invalid is flagged.
  function parseField(v) {
    if (v === null || v === undefined) return { state: 'empty', value: null };
    if (typeof v === 'number') return isFinite(v) ? { state: 'ok', value: v } : { state: 'invalid', value: null };
    var s = String(v).trim().replace(/,/g, '');
    if (s === '') return { state: 'empty', value: null };
    if (!/^-?\d+(?:\.\d+)?$/.test(s)) return { state: 'invalid', value: null };
    var n = parseFloat(s);
    return isFinite(n) ? { state: 'ok', value: n } : { state: 'invalid', value: null };
  }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function fmtMoney(n) { return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function fmtTrim(n, dp) { return String(parseFloat(n.toFixed(dp))); }



  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      // Keep the raw value so empty vs 0 vs invalid stays distinguishable.
      inputs[formElements[i].id] = formElements[i].value;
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
    var NA = 'N/A';
    var workweek = inp.target_country_weekend, seniority = inp.prospect_seniority;
    var cadence = { c_suite: [0, 4, 9, 16, 23], director: [0, 3, 7, 14, 21], manager: [0, 2, 5, 10, 15] };
    var windows = { c_suite: ['08:30–10:00 AM', '09:15 AM'], director: ['09:30–11:00 AM', '10:15 AM'], manager: ['10:30 AM–12:00 PM', '11:00 AM'] };
    var seniorityNames = { c_suite: ['C-Suite', 'الإدارة التنفيذية'], director: ['Director', 'مدير إدارة'], manager: ['Manager', 'مدير فريق'] };
    var workweekNames = { saudi_egypt_sun_thu: ['Sun-Thu (Saudi/Egypt)', 'الأحد–الخميس (السعودية/مصر)'], uae_mon_fri: ['Mon-Fri (UAE)', 'الاثنين–الجمعة (الإمارات)'] };
    var purposes = [
      ['Value hook: relevant problem statement and soft value proposition', 'خطاف القيمة: مشكلة حقيقية وعرض قيمة مخصص'],
      ['Case study: short proof with quantified client ROI', 'دراسة حالة: دليل قصير بأرقام عائد واضحة'],
      ['Quick question: one specific question on their current process', 'سؤال سريع: سؤال واحد محدد عن طريقتهم الحالية'],
      ['Resource: useful audit takeaway or teardown they can apply', 'مورد مفيد: فكرة عملية قابلة للتطبيق مباشرة'],
      ['Breakup: polite closing email leaving the door open', 'رسالة الإغلاق: إغلاق محترم يترك الباب مفتوحاً']
    ];
    var blueprint = purposes.map(function (p) { return p[isAr ? 1 : 0].split(':')[0]; }).join(' → ');
    var badSelect = !cadence[seniority] || !workweekNames[workweek];
    var rawDate = String(inp.campaign_start_date === null || inp.campaign_start_date === undefined ? '' : inp.campaign_start_date).trim();
    var start = null, dateState = rawDate === '' ? 'empty' : 'invalid';
    var m = rawDate.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
    if (m) {
      var d = new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]));
      if (!isNaN(d.getTime()) && d.getUTCFullYear() === +m[1] && d.getUTCMonth() === +m[2] - 1 && d.getUTCDate() === +m[3]) { start = d; dateState = 'ok'; }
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
    var dayNames = [['Sunday','الأحد'],['Monday','الاثنين'],['Tuesday','الثلاثاء'],['Wednesday','الأربعاء'],['Thursday','الخميس'],['Friday','الجمعة'],['Saturday','السبت']];
    function fmtDate(d) { return d.toISOString().slice(0, 10) + ' (' + dayNames[d.getUTCDay()][isAr ? 1 : 0] + ')'; }
    var senName = seniorityNames[seniority] ? seniorityNames[seniority][isAr ? 1 : 0] : String(seniority || NA);
    var wwName = workweekNames[workweek] ? workweekNames[workweek][isAr ? 1 : 0] : String(workweek || NA);
    var protection = workweek === 'uae_mon_fri'
      ? (isAr ? 'تُتخطى عطلة السبت والأحد تلقائياً؛ الجمعة يوم عمل في الإمارات.' : 'Saturday/Sunday weekends are skipped automatically; Friday is a working day in the UAE.')
      : (isAr ? 'تُتخطى عطلة الجمعة والسبت تلقائياً وفق أسبوع الأحد–الخميس.' : 'Friday/Saturday weekends are skipped automatically on the Sun-Thu workweek.');
    var L = {
      cadence: isAr ? 'جدول الرسائل الخمس بتواريخ الإرسال الدقيقة' : '5-Step Scheduled Calendar Cadence with Exact Send Dates',
      blueprint: isAr ? 'مخطط زوايا نقاط التواصل (القيمة، دراسة الحالة، السؤال السريع، المورد، الإغلاق)' : 'Touchpoint Angle Blueprint (Touch 1: Value Hook, Touch 2: Case Study, Touch 3: Quick Question, Touch 4: Resource, Touch 5: Breakup)',
      window: isAr ? 'نافذة وقت الإرسال المثلى (بالتوقيت المحلي للمستلم)' : 'Optimal Send Time Window (recipient local time)',
      protection: isAr ? 'حماية تلقائية من الإرسال في عطلة نهاية الأسبوع' : 'Automatic Weekend Blackout Protection'
    };
    if (badSelect || dateState !== 'ok') {
      var alert = badSelect
        ? { type: 'danger', title: isAr ? 'اختيار غير صالح' : 'Invalid Selection', text: isAr ? 'اختر أسبوع عمل ومستوى وظيفياً من القوائم.' : 'Choose a workweek and seniority from the lists.' }
        : dateState === 'empty'
          ? { type: 'warning', title: isAr ? 'أدخل تاريخ أول إرسال' : 'Enter the First Send Date', text: (isAr ? 'لم يُدخل تاريخ بعد، فلا تُعرض تواريخ مثال. الإعداد الحالي: ' : 'No date entered yet, so no example dates are shown. Current setup: ') + wwName + ' · ' + senName + '.' }
          : { type: 'danger', title: isAr ? 'تاريخ غير صالح' : 'Invalid Date', text: (isAr ? 'التاريخ المدخل «' + rawDate + '» ليس تاريخاً حقيقياً بصيغة YYYY-MM-DD. الإعداد الحالي: ' : 'The entered date "' + rawDate + '" is not a real YYYY-MM-DD date. Current setup: ') + wwName + ' · ' + senName + '.' };
      return {
        metrics: [
          { label: L.cadence, val: NA },
          { label: L.blueprint, val: badSelect ? NA : blueprint + ' · ' + senName },
          { label: L.window, val: badSelect ? NA : windows[seniority][0] + (isAr ? ' بالتوقيت المحلي' : ' local') }
        ],
        breakdown: purposes.map(function (p, i) {
          return { label: (isAr ? 'الرسالة ' : 'Email ') + (i + 1) + ' — ' + NA, val: p[isAr ? 1 : 0] + ' · ' + senName };
        }).concat([{ label: L.protection, val: badSelect ? NA : protection }]),
        alert: alert
      };
    }
    var dates = cadence[seniority].map(function (g) { return addBusinessDays(start, g); });
    var span = Math.round((dates[4] - dates[0]) / 86400000);
    var shifted = dates[0].getTime() !== start.getTime();
    return {
      metrics: [
        { label: L.cadence, val: fmtDate(dates[0]) + ' → ' + fmtDate(dates[4]) + (isAr ? ' (5 رسائل، ' + span + ' يوماً)' : ' (5 sends, ' + span + ' days)') },
        { label: L.blueprint, val: blueprint + ' · ' + senName },
        { label: L.window, val: windows[seniority][0] + (isAr ? ' بالتوقيت المحلي · الإرسال ' : ' local · send ') + windows[seniority][1] }
      ],
      breakdown: dates.map(function (d, i) {
        return { label: (isAr ? 'الرسالة ' : 'Email ') + (i + 1) + ' — ' + fmtDate(d) + ' ' + windows[seniority][1], val: purposes[i][isAr ? 1 : 0] + ' · ' + senName };
      }).concat([{ label: L.protection, val: protection + ' ' + wwName + '.' }]),
      alert: {
        type: 'success',
        title: isAr ? 'جدولة متوافقة مع أسبوع العمل المختار' : 'Schedule Aligned to Selected Workweek',
        text: protection + (shifted ? (isAr ? ' وقع تاريخ البدء في عطلة نهاية الأسبوع، فانتقل أول إرسال إلى أول يوم عمل.' : ' The start date fell on a weekend, so the first send moved to the next business day.') : '') + (isAr ? ' تباعد الرسائل مضبوط حسب أقدمية المستلم (' + senName + ').' : ' Spacing is tuned to prospect seniority (' + senName + ').')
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

    // Clear any rows/cards beyond what the engine returned (no stale values)
    for (var x = (res.metrics || []).length; x < 8; x++) {
      var xv = document.getElementById('val-metric-' + x), xl = document.getElementById('lbl-metric-' + x);
      if (xv) xv.textContent = ''; if (xl) xl.textContent = '';
    }
    for (var y = (res.breakdown || []).length; y < 8; y++) {
      var yl = document.getElementById('table-lbl-' + y), yv = document.getElementById('table-val-' + y);
      if (yl) yl.textContent = ''; if (yv) yv.textContent = '';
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
    var text = (isAr ? '=== تقرير: مخطط فترات المتابعة وحملات التواصل المباشر البارد مع مديري الشركات' : '=== Report: Cold Outreach Email Sequence Timing & Follow-up Planner') + ' (' + APP_ID + ') ===\n\n';
    text += (isAr ? '[المدخلات]:\n' : '[Inputs]:\n');
    for (var k in inputs) text += '  • ' + k + ': ' + (inputs[k] === '' ? (isAr ? '(فارغ)' : '(empty)') : inputs[k]) + '\n';
    text += '\n' + (isAr ? '[النتائج الرئيسية]:\n' : '[Key Results]:\n');
    (res.metrics || []).forEach(function (r) { text += '  • ' + r.label + ': ' + r.val + '\n'; });
    text += '\n' + (isAr ? '[التفصيل]:\n' : '[Breakdown]:\n');
    (res.breakdown || []).forEach(function (r) { text += '  • ' + r.label + ': ' + r.val + '\n'; });
    if (res.alert) text += '\n' + (isAr ? '[التوصية]: ' : '[Recommendation]: ') + res.alert.title + ' - ' + res.alert.text + '\n';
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
        if (window.DMApp) window.DMApp.saveAppState(APP_ID, getInputs()); else if (window.localStorage) window.localStorage.setItem(APP_ID, JSON.stringify(getInputs())); else if (window.localStorage) window.localStorage.setItem(APP_ID, JSON.stringify(getInputs()));
      });
    }

    var btnCopy = document.getElementById('btn-copy-summary');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        var report = generateReportText();
        if (window.DMApp) window.DMApp.copyToClipboard(report); else if (navigator.clipboard) navigator.clipboard.writeText(report); else if (navigator.clipboard) navigator.clipboard.writeText(report);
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
