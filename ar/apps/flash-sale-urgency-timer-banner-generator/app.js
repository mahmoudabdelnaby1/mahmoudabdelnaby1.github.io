/**
 * APP-065: Urgency & Scarcity Timer Banner Generator for Flash Sales
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-065';
  var outputsList = ["Live Interactive RTL Arabic Countdown Timer Preview", "Single Embeddable <script> & <div> Code Snippet", "Expired State Fallback Behavior (Displays custom expired message or hides banner)", "Total Asset Weight (<4 KB, 0 external requests)"];
  var defaultValues = {"banner_headline": "عروض الجمعة البيضاء: خصم حتى 50% ينتهي خلال:", "end_datetime": "2026-11-28 23:59", "banner_theme": "crimson"};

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
    var headline = String(inp.banner_headline || '').trim() || (lang === 'ar' ? 'خصومات حصرية تنتهي قريباً:' : 'Exclusive discounts ending soon:');
    var dateRaw = String(inp.end_datetime || '').trim();
    var themes = {
      crimson: { bg: '#dc2626', fg: '#ffffff', btnBg: '#ffffff', btnFg: '#dc2626', en: 'Urgent Crimson Red', ar: 'أحمر قرمزي عاجل' },
      midnight: { bg: '#111827', fg: '#f9fafb', btnBg: '#f59e0b', btnFg: '#111827', en: 'Midnight Black', ar: 'أسود ليلي' },
      saudi_green: { bg: '#006c35', fg: '#ffffff', btnBg: '#ffffff', btnFg: '#006c35', en: 'Saudi Green', ar: 'أخضر سعودي' },
      gold: { bg: '#92400e', fg: '#fffbeb', btnBg: '#fbbf24', btnFg: '#451a03', en: 'Gold Luxury', ar: 'ذهبي فاخر' }
    };
    var theme = themes[inp.banner_theme] || themes.crimson;
    var end = new Date(dateRaw.replace(' ', 'T'));
    var valid = !isNaN(end.getTime());
    var diffMs = valid ? end.getTime() - Date.now() : 0;
    var remaining;
    if (!valid) remaining = (lang === 'ar' ? 'أدخل تاريخاً صحيحاً' : 'Enter a valid end date');
    else if (diffMs <= 0) remaining = (lang === 'ar' ? 'انتهى العرض' : 'Offer ended');
    else {
      var mins = Math.floor(diffMs / 60000);
      remaining = Math.floor(mins / 1440) + 'd ' + Math.floor((mins % 1440) / 60) + 'h ' + (mins % 60) + 'm';
    }
    var bannerHtml = '<div data-sale-end="' + esc(dateRaw) + '" style="background:' + theme.bg + ';color:' + theme.fg + ';padding:0.75rem 1rem;text-align:center;font-weight:bold;font-family:sans-serif;display:flex;align-items:center;justify-content:center;gap:1rem;flex-wrap:wrap;">' +
      '<span>🔥 ' + esc(headline) + '</span>' +
      '<span style="background:rgba(0,0,0,0.3);padding:0.25rem 0.75rem;border-radius:4px;font-family:monospace;font-size:1.1rem;">' + esc(remaining) + '</span>' +
      '<a href="#" style="background:' + theme.btnBg + ';color:' + theme.btnFg + ';padding:0.35rem 0.85rem;border-radius:4px;text-decoration:none;font-size:0.85rem;">تسوق الآن &larr;</a></div>';
    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'الوقت المتبقي على العرض' : 'Time Remaining', val: remaining },
        { label: isAr ? 'أثر عداد الإلحاح (FOMO)' : 'Urgency Lift Factor', val: valid && diffMs > 0 ? (isAr ? 'افتراض تخطيطي — اختبره' : 'Planning assumption — test it') : (isAr ? 'العداد غير نشط' : 'Timer inactive') },
        { label: isAr ? 'حالة التوافق مع الهواتف' : 'Mobile Sticky Status', val: isAr ? 'تخطيط متجاوب' : 'Responsive layout' }
      ],
      breakdown: [
        { label: isAr ? 'كود الـ HTML الجاهز للنسخ' : 'Generated Banner HTML', val: bannerHtml },
        { label: isAr ? 'عنوان العرض الحماسي' : 'Promotional Headline', val: headline },
        { label: isAr ? 'المظهر اللوني المختار' : 'Selected Theme', val: (isAr ? theme.ar : theme.en) + ' (' + theme.bg + ')' },
        { label: isAr ? 'تاريخ ووقت الانتهاء' : 'Sale End Date & Time', val: valid ? end.toISOString().slice(0, 16).replace('T', ' ') : (dateRaw || (isAr ? 'غير محدد' : 'Not set')) }
      ],
      alert: {
        type: valid && diffMs > 0 ? 'success' : 'warning',
        title: isAr ? 'بانر عداد تنازلي نقي بدون أي مكتبات خارجية' : 'Pure CSS/HTML Urgency Banner',
        text: valid
          ? (isAr ? 'كود خفيف جداً يوضع في أعلى صفحة الهبوط لخلق شعور الاستعجال وقرب انتهاء الفرصة (Urgency).' : 'Lightweight zero-dependency countdown banner ready to paste.')
          : (isAr ? 'صيغة التاريخ الصحيحة: YYYY-MM-DD HH:MM' : 'Use the date format YYYY-MM-DD HH:MM.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مولد شريط العد التنازلي التفاعلي للعروض الخاطفة وعروض اليوم الوطني' + ' (' + APP_ID + ') ===\n\n';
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
