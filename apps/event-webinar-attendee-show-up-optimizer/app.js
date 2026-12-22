/**
 * APP-086: Event & Webinar Attendee Drop-off & Show-Up Rate Optimizer
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-086';
  var outputsList = ["Projected Live Attendee Headcount", "Projected Live Show-Up Rate % (e.g. 46.5%)", "Incremental Attendees Gained by Multi-Channel Reminders", "Optimal Multi-Touch Reminder Timing (24h before, 2h before, 10m before live)"];
  var defaultValues = {"total_registered_leads": 600, "event_type": "free_public_webinar", "reminder_channels": "email_whatsapp"};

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
    var reg = Math.max(0, inp.total_registered_leads === '' || isNaN(inp.total_registered_leads) ? 600 : inp.total_registered_leads);
    var eventRates = { free_public_webinar: 0.24, paid_virtual_workshop: 0.55, in_person_conference: 0.70 };
    var reminderLift = { email_only: 0, email_whatsapp: 0.18, email_whatsapp_sms: 0.24 };
    var eventType = inp.event_type || 'free_public_webinar';
    var reminders = inp.reminder_channels || 'email_whatsapp';
    var baseRate = eventRates[eventType] !== undefined ? eventRates[eventType] : 0.24;
    var lift = reminderLift[reminders] !== undefined ? reminderLift[reminders] : 0;
    var showUpRate = Math.min(0.92, baseRate + lift);
    var attendees = Math.round(reg * showUpRate);
    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'نسبة الحضور المباشر المتوقعة' : 'Predicted Show-Up Rate', val: (showUpRate * 100).toFixed(1) + '%' },
        { label: isAr ? 'عدد الحاضرين الفعلي المتوقع' : 'Live Attendees Count', val: attendees.toLocaleString() + ' attendees' },
        { label: isAr ? 'أثر قنوات التذكير' : 'Reminder Channel Lift', val: '+' + Math.round(lift * 100) + '% ' + (isAr ? 'نقطة حضور' : 'show-up points') }
      ],
      breakdown: [
        { label: isAr ? 'إجمالي المسجلين' : 'Total Registered Attendees', val: Math.round(reg).toLocaleString() },
        { label: isAr ? 'نوع الفعالية / النسبة الأساسية' : 'Event Type / Base Rate', val: eventType + ' · ' + Math.round(baseRate * 100) + '%' },
        { label: isAr ? 'قنوات التذكير / الرفع' : 'Reminder Stack / Lift', val: reminders + ' · +' + Math.round(lift * 100) + '%' },
        { label: isAr ? 'العدد المتوقع في الجلسة' : 'Live Audience in Session', val: attendees.toLocaleString() + ' / ' + Math.round(reg).toLocaleString() }
      ],
      alert: {
        type: lift > 0 ? 'success' : 'warning',
        title: isAr ? (lift > 0 ? 'معدل حضور أقوى بفضل التذكيرات' : 'تحذير: الإيميل وحده يفقدك أغلب المسجلين!') : (lift > 0 ? 'Stronger Show-Up With Reminders' : 'Email-Only Loses Most Registrants'),
        text: isAr ? 'النسب ورفع التذكيرات افتراضات تخطيطية، ليست قياسات مؤكدة؛ قارنها بحضور فعالياتك السابقة.' : 'Base rates and reminder lift are planning assumptions, not measured guarantees; calibrate against your past events.'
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'حاسبة ومحسن نسب حضور الفعاليات والندوات عبر الإنترنت في المنطقة' + ' (' + APP_ID + ') ===\n\n';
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
