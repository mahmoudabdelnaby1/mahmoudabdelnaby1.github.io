/**
 * APP-038: Click-to-WhatsApp Ad Conversion Attribution Tracker
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-038';
  var outputsList = ["Cost Per Started Conversation (CPMC)", "Chat-to-Sale Closing Rate %", "True Cost Per Acquired Order (CPA/CPO)", "Real WhatsApp Campaign ROAS", "Sales Agent Performance Benchmark (Healthy >15% closing vs Low <8%)", "Average Closed Order Value (AOV)", "Revenue Minus Ad Spend (before product & other costs — not net profit)"];
  var defaultValues = {"campaign_ad_spend": "", "conversations_started": "", "closed_orders_count": "", "total_sales_revenue": ""};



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
    var fields = [
      { id: 'campaign_ad_spend', en: 'campaign spend', ar: 'الإنفاق الإعلاني', count: false },
      { id: 'conversations_started', en: 'chats started', ar: 'عدد المحادثات', count: true },
      { id: 'closed_orders_count', en: 'closed orders', ar: 'عدد الطلبات المغلقة', count: true },
      { id: 'total_sales_revenue', en: 'collected revenue', ar: 'الإيرادات المحصلة', count: false }
    ];
    var v = {}, missing = [], invalid = [];
    fields.forEach(function (f) {
      var p = parseField(inp[f.id]);
      if (p.state === 'empty') { missing.push(isAr ? f.ar : f.en); v[f.id] = null; }
      else if (p.state === 'invalid' || p.value < 0 || (f.count && Math.floor(p.value) !== p.value)) { invalid.push(isAr ? f.ar : f.en); v[f.id] = null; }
      else v[f.id] = p.value;
    });
    var spend = v.campaign_ad_spend, chats = v.conversations_started,
        orders = v.closed_orders_count, revenue = v.total_sales_revenue;
    var inconsistent = (chats !== null && orders !== null && orders > chats);
    var revenueWithoutOrders = (orders === 0 && revenue !== null && revenue > 0);
    var costPerChat = (spend !== null && chats) ? spend / chats : null;
    var closeRate = (chats && orders !== null && !inconsistent) ? orders / chats * 100 : null;
    var cpo = (spend !== null && orders) ? spend / orders : null;
    var roas = (spend && revenue !== null) ? revenue / spend : null;
    var aov = (revenue !== null && orders) ? revenue / orders : null;
    var contribution = (revenue !== null && spend !== null) ? revenue - spend : null;
    var benchmark = closeRate === null ? NA
      : closeRate > 15 ? (isAr ? 'صحي (أعلى من 15%)' : 'Healthy (above 15%)')
      : closeRate >= 8 ? (isAr ? 'متوسط (8%–15%)' : 'Moderate (8%–15%)')
      : (isAr ? 'منخفض (أقل من 8%)' : 'Low (below 8%)');
    var L = {
      cpmc: isAr ? 'تكلفة المحادثة الواحدة (CPMC)' : 'Cost Per Started Conversation (CPMC)',
      close: isAr ? 'معدل إغلاق المحادثات إلى مبيعات %' : 'Chat-to-Sale Closing Rate %',
      cpo: isAr ? 'التكلفة الفعلية للطلب المكتسب (CPA/CPO)' : 'True Cost Per Acquired Order (CPA/CPO)',
      roas: isAr ? 'العائد الفعلي على إنفاق واتساب (ROAS)' : 'Real WhatsApp Campaign ROAS',
      bench: isAr ? 'معيار أداء مسؤولي المبيعات (صحي >15% إغلاق مقابل منخفض <8%)' : 'Sales Agent Performance Benchmark (Healthy >15% closing vs Low <8%)',
      aov: isAr ? 'متوسط قيمة الطلب المغلق (AOV)' : 'Average Closed Order Value (AOV)',
      contrib: isAr ? 'الإيرادات ناقص الإنفاق الإعلاني (قبل تكلفة المنتج والتكاليف الأخرى — ليس صافي ربح)' : 'Revenue Minus Ad Spend (before product & other costs — not net profit)'
    };
    var closeVal = closeRate === null ? NA : fmtTrim(closeRate, 2) + '%';
    var alert;
    if (invalid.length) {
      alert = { type: 'danger', title: isAr ? 'مدخلات غير صالحة' : 'Invalid Inputs',
        text: (isAr ? 'راجع القيم التالية (يجب أن تكون أرقاماً غير سالبة، والمحادثات والطلبات أعداداً صحيحة): ' : 'Check these values (non-negative numbers; chats and orders must be whole counts): ') + invalid.join(isAr ? '، ' : ', ') + '.' };
    } else if (inconsistent) {
      alert = { type: 'danger', title: isAr ? 'أرقام غير متسقة' : 'Inconsistent Numbers',
        text: isAr ? 'الطلبات المغلقة أكبر من المحادثات التي بدأت، لذا لا يمكن أن يتجاوز معدل الإغلاق 100%. راجع العددين.' : 'Closed orders exceed chats started, so the close rate cannot exceed 100%. Check both counts.' };
    } else if (missing.length) {
      alert = { type: 'warning', title: isAr ? 'أدخل جميع القيم' : 'Enter All Values',
        text: (isAr ? 'ما زال ينقص: ' : 'Still missing: ') + missing.join(isAr ? '، ' : ', ') + (isAr ? '. الحقول الفارغة لا تُعامل كصفر ولا تُستبدل بقيم مثال.' : '. Empty fields are not treated as zero and are not replaced with example values.') };
    } else if (orders === 0) {
      alert = { type: 'danger', title: isAr ? 'لم تُغلق أي طلبات' : 'No Orders Closed',
        text: (isAr ? 'بدأت ' + fmt(chats) + ' محادثة بتكلفة ' + (costPerChat === null ? NA : fmtMoney(costPerChat)) + ' للمحادثة ولم تُغلق أي طلبات، فمعدل الإغلاق 0% والعائد ' + (roas === null ? NA : fmtTrim(roas, 3) + 'x') + ' وتكلفة الطلب غير قابلة للحساب.' : fmt(chats) + ' chats started at ' + (costPerChat === null ? NA : fmtMoney(costPerChat)) + ' per chat and none closed: close rate 0%, ROAS ' + (roas === null ? NA : fmtTrim(roas, 3) + 'x') + ', and cost per order is not calculable.') + (revenueWithoutOrders ? (isAr ? ' كما أن الإيرادات أكبر من صفر رغم عدم وجود طلبات — راجع الإسناد.' : ' Revenue is also above zero despite zero orders — check attribution.') : '') };
    } else if (roas !== null && roas < 1) {
      alert = { type: 'danger', title: isAr ? 'الإيرادات أقل من الإنفاق الإعلاني' : 'Revenue Below Ad Spend',
        text: isAr ? 'العائد ' + fmtTrim(roas, 3) + 'x ومعدل الإغلاق ' + closeVal + ' وتكلفة الطلب ' + fmtMoney(cpo) + '، قبل خصم تكلفة المنتج والتكاليف الأخرى.' : 'ROAS is ' + fmtTrim(roas, 3) + 'x with an ' + closeVal + ' close rate and ' + fmtMoney(cpo) + ' cost per order, before product and other costs.' };
    } else if (roas !== null && roas < 3) {
      alert = { type: 'warning', title: isAr ? 'عائد فوق الإنفاق الإعلاني فقط' : 'Above Ad Spend Only',
        text: isAr ? 'العائد ' + fmtTrim(roas, 3) + 'x ومعدل الإغلاق ' + closeVal + '؛ تكلفة المنتج والتكاليف الأخرى غير مخصومة، فهذا ليس صافي ربح.' : 'ROAS is ' + fmtTrim(roas, 3) + 'x with an ' + closeVal + ' close rate; product and other costs are not deducted, so this is not net profit.' };
    } else if (roas !== null) {
      alert = { type: 'success', title: isAr ? 'عائد قوي على الإنفاق الإعلاني' : 'Strong Return on Ad Spend',
        text: isAr ? 'العائد ' + fmtTrim(roas, 3) + 'x ومعدل الإغلاق ' + closeVal + ' وتكلفة الطلب ' + fmtMoney(cpo) + '، قبل تكلفة المنتج والتكاليف الأخرى.' : 'ROAS is ' + fmtTrim(roas, 3) + 'x with an ' + closeVal + ' close rate and ' + fmtMoney(cpo) + ' cost per order, before product and other costs.' };
    } else {
      alert = { type: 'warning', title: isAr ? 'العائد غير قابل للحساب' : 'ROAS Not Calculable',
        text: isAr ? 'الإنفاق الإعلاني صفر، لذا لا يمكن قسمة الإيرادات عليه لحساب العائد.' : 'Ad spend is zero, so revenue cannot be divided by it to calculate ROAS.' };
    }
    return {
      metrics: [
        { label: L.cpmc, val: costPerChat === null ? NA : fmtMoney(costPerChat) },
        { label: L.close, val: closeVal },
        { label: L.cpo, val: cpo === null ? NA : fmtMoney(cpo) }
      ],
      breakdown: [
        { label: L.cpmc, val: costPerChat === null ? NA : fmtMoney(costPerChat) },
        { label: L.close, val: closeRate === null ? NA : closeVal + ' (' + fmt(orders) + ' / ' + fmt(chats) + ')' },
        { label: L.cpo, val: cpo === null ? NA : fmtMoney(cpo) },
        { label: L.roas, val: roas === null ? NA : fmtTrim(roas, 3) + 'x' },
        { label: L.bench, val: benchmark },
        { label: L.aov, val: aov === null ? NA : fmtMoney(aov) },
        { label: L.contrib, val: contribution === null ? NA : (contribution < 0 ? '-' : '') + fmtMoney(Math.abs(contribution)) }
      ],
      alert: alert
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
    var text = (isAr ? '=== تقرير: حاسبة ومقيس عائد إعلانات التحويل إلى واتساب ونسبة الإغلاق الفعلي من المحادثات' : '=== Report: Click-to-WhatsApp Ad Conversion Attribution Tracker') + ' (' + APP_ID + ') ===\n\n';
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
