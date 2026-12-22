/**
 * APP-033: WhatsApp Broadcast List Segmenter & Anti-Ban Timing Planner
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-033';
  var outputsList = ["Recommended Safe Batch Size (e.g. 25 messages per batch)", "Recommended Randomized Delay (e.g. 15-45 seconds between sends)", "Total Safe Sending Duration (Hours/Days)", "Anti-Ban Warm-up Schedule & Checklist"];
  var defaultValues = {"total_contacts": 12000, "relationship_type": "existing_customers", "phone_type": "aged_account"};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = String(el.value).trim() === '' ? NaN : parseFloat(String(el.value).replace(/[^0-9.\-]/g, ''));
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
    var rels = {
      existing_customers: { ar: 'عملاء حاليون', en: 'Existing Customers', factor: 1, batch: 50, delay: '5-15' },
      warm_leads: { ar: 'عملاء محتملون مهتمون', en: 'Warm Leads', factor: 0.6, batch: 25, delay: '15-45' },
      cold_opt_in: { ar: 'جمهور بارد بموافقة', en: 'Cold Opt-in', factor: 0.3, batch: 10, delay: '45-90' }
    };
    var ages = {
      new_account: { ar: 'حساب جديد (أقل من 30 يوم)', en: 'New Account (<30 days)', cap: 250 },
      aged_account: { ar: 'حساب قديم ومستقر', en: 'Aged Account', cap: 1000 }
    };
    var rel = rels[inp.relationship_type] || rels.existing_customers;
    var age = ages[inp.phone_type] || ages.aged_account;
    var isAr0 = (lang === 'ar');
    if (!(inp.total_contacts > 0)) {
      var na = isAr0 ? 'غير قابل للحساب — أدخل عدد جهات اتصال أكبر من صفر' : 'N/A — enter contacts above zero';
      return { metrics:[{label:isAr0?'الأيام المطلوبة':'Safe Duration',val:na},{label:isAr0?'الحد اليومي':'Daily Cap',val:na},{label:isAr0?'الفاصل':'Delay',val:na}],
        breakdown:[{label:isAr0?'الحالة':'Status',val:na}], alert:{type:'warning',title:isAr0?'مدخلات غير صالحة':'Invalid inputs',text:na} };
    }
    var audience = Math.round(inp.total_contacts);
    var limit = Math.max(10, Math.round(age.cap * rel.factor));
    var daysNeeded = Math.ceil(audience / limit);
    var messagesPerHour = Math.max(1, Math.round(limit / 10));
    var batchesPerDay = Math.ceil(limit / rel.batch);
    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'الأيام المطلوبة للإرسال الآمن' : 'Safe Campaign Duration', val: daysNeeded + ' ' + (isAr ? 'أيام' : 'days') },
        { label: isAr ? 'الحد اليومي الآمن للحساب' : 'Daily Safety Cap', val: limit.toLocaleString() + ' ' + (isAr ? 'عميل/يوم' : 'users/day') },
        { label: isAr ? 'الفاصل الزمني بين الرسائل' : 'Recommended Throttle Delay', val: rel.delay + ' ' + (isAr ? 'ثوانٍ' : 'sec') }
      ],
      breakdown: [
        { label: isAr ? 'إجمالي حجم قائمة العملاء المستهدفة' : 'Total Broadcast Audience', val: audience.toLocaleString() },
        { label: isAr ? 'طبيعة العلاقة بالجمهور' : 'Contact Relationship', val: isAr ? rel.ar : rel.en },
        { label: isAr ? 'عمر الحساب والحد الأساسي' : 'Account Age & Base Cap', val: (isAr ? age.ar : age.en) + ' (' + age.cap.toLocaleString() + '/day)' },
        { label: isAr ? 'حجم الدفعة الآمن وعدد الدفعات اليومية' : 'Safe Batch Size & Batches per Day', val: rel.batch + ' × ' + batchesPerDay },
        { label: isAr ? 'عدد الرسائل الآمن في الساعة' : 'Hourly Dispatch Velocity', val: messagesPerHour.toLocaleString() + ' msg/hr' },
        { label: isAr ? 'المدة الإجمالية للانتهاء بدون حظر' : 'Full Broadcast Pacing Plan', val: daysNeeded + ' ' + (isAr ? 'أيام على دفعات' : 'days in phased batches') }
      ],
      alert: {
        type: daysNeeded > 1 ? 'warning' : 'success',
        title: isAr ? 'خطة جدولة (افتراضات تخطيطية، ليست ضمانًا ضد الحظر)' : 'Throttling Plan (planning assumptions, not a ban guarantee)',
        text: isAr ? ('لجمهور ' + rel.ar + ' على ' + age.ar + '، الحد الآمن ' + limit.toLocaleString() + ' رسالة يومياً بدفعات من ' + rel.batch + ' وفاصل ' + rel.delay + ' ثانية، فينتهي الإرسال خلال ' + daysNeeded + ' أيام.') : ('For ' + rel.en + ' on an ' + age.en + ', the safe cap is ' + limit.toLocaleString() + '/day in batches of ' + rel.batch + ' with ' + rel.delay + 's delays, finishing in ' + daysNeeded + ' days.')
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

    // Update table breakdown rows (dynamic: create missing rows)
    if (res.breakdown) {
      var firstLbl = document.getElementById('table-lbl-0');
      if (firstLbl && firstLbl.parentNode) {
        var tbody = (firstLbl.closest ? firstLbl.closest('tbody') : null) || (firstLbl.parentNode && firstLbl.parentNode.parentNode);
        for (var r = 0; r < res.breakdown.length; r++) {
          if (!document.getElementById('table-lbl-' + r)) {
            var tr = document.createElement('tr');
            tr.innerHTML = '<td style="font-weight:600;" id="table-lbl-' + r + '"></td><td style="text-align:end;font-weight:700;" id="table-val-' + r + '">--</td>';
            tbody.appendChild(tr);
          }
        }
        for (var r2 = res.breakdown.length; document.getElementById('table-lbl-' + r2); r2++) {
          var row = document.getElementById('table-lbl-' + r2).parentNode;
          row.style.display = 'none';
        }
        for (var r3 = 0; r3 < res.breakdown.length; r3++) {
          document.getElementById('table-lbl-' + r3).parentNode.style.display = '';
        }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مخطط ومقسم قوائم رسائل الواتساب مع فترات التباعد الآمنة لمنع حظر الرقم' + ' (' + APP_ID + ') ===\n\n';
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
