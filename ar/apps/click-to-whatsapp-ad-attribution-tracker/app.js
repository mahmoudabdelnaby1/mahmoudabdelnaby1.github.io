/**
 * APP-038: Click-to-WhatsApp Ad Conversion Attribution Tracker
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-038';
  var outputsList = ["Cost Per Started Conversation (CPMC)", "Chat-to-Sale Closing Rate %", "True Cost Per Acquired Order (CPA/CPO)", "Real WhatsApp Campaign ROAS", "Sales Agent Performance Benchmark (Healthy >15% closing vs Low <8%)"];
  var defaultValues = {"campaign_ad_spend": "", "conversations_started": "", "closed_orders_count": "", "total_sales_revenue": ""};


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
    var spend = pos(inp.campaign_ad_spend, 5000);
    var chats = pos(inp.conversations_started, 1000);
    var orders = pos(inp.closed_orders_count, 180);
    var revenue = pos(inp.total_sales_revenue, 57600);
    var costPerChat = chats > 0 ? spend / chats : 0;
    var cac = orders > 0 ? spend / orders : 0;
    var roas = spend > 0 ? revenue / spend : 0;
    var closeRate = chats > 0 ? orders / chats * 100 : 0;
    var aov = orders > 0 ? revenue / orders : 0;
    var profit = revenue - spend;
    return {
      metrics: [
        { label: isAr ? 'تكلفة المحادثة (Cost per Chat)' : 'Cost per Started Chat', val: costPerChat.toFixed(2) },
        { label: isAr ? 'تكلفة اكتساب الطلب (CAC)' : 'Customer Acquisition Cost (CAC)', val: cac.toFixed(2) },
        { label: isAr ? 'العائد على الإنفاق (ROAS)' : 'True Campaign ROAS', val: roas.toFixed(2) + 'x' }
      ],
      breakdown: [
        { label: isAr ? 'معدل إغلاق المحادثات إلى طلبات' : 'Chat-to-Order Close Rate', val: closeRate.toFixed(1) + '% (' + fmt(orders) + ' / ' + fmt(chats) + ')' },
        { label: isAr ? 'متوسط قيمة الطلب المغلق' : 'Average Closed Order Value', val: aov.toFixed(2) },
        { label: isAr ? 'إجمالي الإنفاق مقابل الإيراد المحصل' : 'Spend vs Collected Revenue', val: fmt(spend) + ' → ' + fmt(revenue) },
        { label: isAr ? 'صافي الربح قبل تكلفة المنتج' : 'Gross Profit Before Product Cost', val: fmt(profit) }
      ],
      alert: {
        type: roas >= 3 ? 'success' : (roas >= 1.8 ? 'warning' : 'danger'),
        title: isAr ? ('عائد الحملة الحقيقي: ' + roas.toFixed(2) + 'x') : ('True Campaign ROAS: ' + roas.toFixed(2) + 'x'),
        text: isAr ? ('كل محادثة تكلف ' + costPerChat.toFixed(2) + ' وتغلق بنسبة ' + closeRate.toFixed(1) + '%، فتكلفة الطلب ' + cac.toFixed(2) + '.') : ('Each chat costs ' + costPerChat.toFixed(2) + ' and closes at ' + closeRate.toFixed(1) + '%, making CAC ' + cac.toFixed(2) + ' per order.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'حاسبة ومقيس عائد إعلانات التحويل إلى واتساب ونسبة الإغلاق الفعلي من المحادثات' + ' (' + APP_ID + ') ===\n\n';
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
