/**
 * APP-006: TikTok & Snapchat Minimum Viable Budget (MVB) Calculator for GCC
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-006';
  var outputsList = ["Minimum Weekly Viable Budget (50 conversions)", "Required Daily Ad Group Budget", "Recommended Budget Buffer (20% for auction volatility)", "Learning Phase Exit Feasibility Verdict"];
  var defaultValues = {"platform": "tiktok", "target_cpa": 25, "conversion_type": "purchase", "learning_window_days": 7};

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
    var platforms = {
      tiktok: { ar: 'تيك توك', en: 'TikTok Ads', buffer: 20 },
      snapchat: { ar: 'سناب شات', en: 'Snapchat Ads', buffer: 25 }
    };
    var events = {
      purchase: { ar: 'شراء', en: 'Purchase', target: 50 },
      lead: { ar: 'نموذج بيانات', en: 'Lead Form', target: 40 },
      add_to_cart: { ar: 'إضافة للسلة', en: 'Add to Cart', target: 75 }
    };
    var p = platforms[inp.platform] || platforms.tiktok;
    var ev = events[inp.conversion_type] || events.purchase;
    var isAr0 = (lang === 'ar');
    if (!(inp.target_cpa > 0) || !(inp.learning_window_days >= 1)) {
      var na = isAr0 ? 'غير قابل للحساب — أدخل CPA وأيامًا صالحة أكبر من صفر' : 'N/A — enter a valid CPA and days above zero';
      return { metrics:[{label:isAr0?'الميزانية الأسبوعية':'Min Weekly Budget',val:na},{label:isAr0?'الميزانية اليومية':'Daily Budget',val:na},{label:isAr0?'مع الهامش':'Buffered Daily',val:na}],
        breakdown:[{label:isAr0?'الحالة':'Status',val:na}], alert:{type:'warning',title:isAr0?'مدخلات غير صالحة':'Invalid inputs',text:na} };
    }
    var cpa = inp.target_cpa;
    var days = Math.round(inp.learning_window_days);
    var weeklyBudget = ev.target * cpa;
    var dailyBudget = weeklyBudget / days;
    var bufferedDaily = dailyBudget * (1 + p.buffer / 100);
    var feasible = days <= 7;
    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'الميزانية الأسبوعية الإلزامية' : 'Min Weekly Viable Budget', val: '$' + weeklyBudget.toFixed(2) },
        { label: isAr ? 'الميزانية اليومية الموصى بها' : 'Required Daily Budget', val: '$' + dailyBudget.toFixed(2) + '/d' },
        { label: isAr ? 'الميزانية اليومية مع الهامش' : 'Buffered Daily (' + p.buffer + '%)', val: '$' + bufferedDaily.toFixed(2) + '/d' }
      ],
      breakdown: [
        { label: isAr ? 'المنصة وحدث التحويل' : 'Platform & Conversion Event', val: (isAr ? p.ar : p.en) + ' · ' + (isAr ? ev.ar : ev.en) },
        { label: isAr ? 'هدف أحداث التعلم خلال النافذة' : 'Learning Event Target', val: ev.target + (isAr ? ' حدث خلال ' : ' events in ') + days + (isAr ? ' أيام' : ' days') },
        { label: isAr ? 'الحد الأدنى الأسبوعي' : 'Minimum Weekly Viable Budget', val: '$' + weeklyBudget.toFixed(2) },
        { label: isAr ? 'الميزانية اليومية للمجموعة' : 'Required Daily Ad Group Budget', val: '$' + dailyBudget.toFixed(2) },
        { label: isAr ? 'الميزانية مع هامش تقلبات المزاد (' + p.buffer + '%)' : 'Recommended Budget Buffer (' + p.buffer + '%)', val: '$' + bufferedDaily.toFixed(2) },
        { label: isAr ? 'فرصة اجتياز مرحلة التعلم' : 'Learning Phase Exit Verdict', val: feasible ? (isAr ? 'ضمن النافذة المفترضة (افتراض تخطيطي)' : 'Within assumed window (planning assumption)') : (isAr ? 'معرضة للتعثر — النافذة أطول من 7 أيام' : 'Risk of Learning Stagnation — window over 7 days') }
      ],
      alert: {
        type: feasible ? 'info' : 'warning',
        title: isAr ? ('قاعدة أحداث التعلم على ' + p.ar) : ('Learning Events Rule on ' + p.en),
        text: isAr ? ('لتحقيق ' + ev.target + ' حدث ' + ev.ar + ' خلال ' + days + ' أيام بتكلفة مستهدفة ' + cpa.toFixed(2) + '، خصص ' + dailyBudget.toFixed(2) + ' يومياً على الأقل، ويفضل ' + bufferedDaily.toFixed(2) + ' مع هامش ' + p.buffer + '%.') : ('To reach ' + ev.target + ' ' + ev.en + ' events in ' + days + ' days at a ' + cpa.toFixed(2) + ' target CPA, budget at least ' + dailyBudget.toFixed(2) + '/day, ideally ' + bufferedDaily.toFixed(2) + ' with the ' + p.buffer + '% buffer.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'حاسبة الميزانية الصغرى لخوارزميات تيك توك وسناب شات في الخليج' + ' (' + APP_ID + ') ===\n\n';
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
