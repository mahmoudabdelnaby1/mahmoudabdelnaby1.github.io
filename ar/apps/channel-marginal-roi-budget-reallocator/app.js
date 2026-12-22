/**
 * APP-073: Marketing Channel Budget Reallocation & Marginal ROI Planner
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-073';
  var outputsList = ["Optimal Recommended Budget Allocation per Channel", "Projected Total Blended Revenue Increase", "Marginal Saturation Warning per Channel", "Interactive Budget Shift Sensitivity Slider"];
  var defaultValues = {"channel_a_spend_and_roas": "", "channel_b_spend_and_roas": "", "channel_c_spend_and_roas": "", "total_new_budget": ""};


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
    function parseChannel(raw, defName, defSpend, defRoas) {
      var s = String(raw || '').trim();
      var name = defName;
      var rest = s;
      var colon = s.indexOf(':');
      if (colon > 0 && colon < 30) { name = s.slice(0, colon).trim() || defName; rest = s.slice(colon + 1); }
      var nums = rest.replace(/,/g, '').match(/\d+(?:\.\d+)?\s*[km]?/gi) || [];
      function val(tok, def) {
        if (!tok) return def;
        var mult = /k$/i.test(tok.trim()) ? 1000 : (/m$/i.test(tok.trim()) ? 1000000 : 1);
        var n = parseFloat(tok) * mult;
        return isFinite(n) && n > 0 ? n : def;
      }
      return { name: name, spend: val(nums[0], defSpend), roas: val(nums[1], defRoas) };
    }
    var channels = [
      parseChannel(inp.channel_a_spend_and_roas, 'Meta', 10000, 3.8),
      parseChannel(inp.channel_b_spend_and_roas, 'Google', 5000, 4.5),
      parseChannel(inp.channel_c_spend_and_roas, 'TikTok', 5000, 2.9)
    ];
    var currentSpend = channels.reduce(function (a, c) { return a + c.spend; }, 0);
    var currentRevenue = channels.reduce(function (a, c) { return a + c.spend * c.roas; }, 0);
    var totalBudget = pos(inp.total_new_budget, currentSpend);
    var weights = channels.map(function (c) { return c.roas * c.roas; });
    var weightSum = weights.reduce(function (a, w) { return a + w; }, 0) || 1;
    var projectedRevenue = 0;
    var breakdown = channels.map(function (c, i) {
      var alloc = totalBudget * weights[i] / weightSum;
      var saturation = c.spend > 0 ? Math.sqrt(Math.max(0.2, Math.min(1.5, alloc / c.spend))) : 1;
      var marginalRoas = c.roas * (alloc > c.spend ? 1 / saturation : 1);
      var revenue = alloc * marginalRoas;
      projectedRevenue += revenue;
      return { label: c.name + (isAr ? ' — التخصيص الموصى به' : ' — Recommended Allocation'), val: '$' + fmt(alloc) + ' (' + (totalBudget > 0 ? (alloc / totalBudget * 100).toFixed(1) : '0') + '%) · ' + (isAr ? 'من إنفاق حالي ' : 'from current $') + fmt(c.spend) + ' at ' + c.roas.toFixed(1) + 'x ROAS → $' + fmt(revenue) + (isAr ? ' إيراد متوقع' : ' projected revenue') };
    });
    var blended = totalBudget > 0 ? projectedRevenue / totalBudget : 0;
    var currentBlended = currentSpend > 0 ? currentRevenue / currentSpend : 0;
    breakdown.push({ label: isAr ? 'الإيراد الحالي مقابل المتوقع' : 'Current vs Projected Revenue', val: '$' + fmt(currentRevenue) + ' → $' + fmt(projectedRevenue) + ' (' + (projectedRevenue >= currentRevenue ? '+' : '') + '$' + fmt(projectedRevenue - currentRevenue) + ')' });
    return {
      metrics: [
        { label: isAr ? 'الإيراد المتوقع بالميزانية الجديدة' : 'Projected Revenue on New Budget', val: '$' + fmt(projectedRevenue) },
        { label: isAr ? 'العائد المخلوط المتوقع' : 'Projected Blended ROAS', val: blended.toFixed(2) + 'x' },
        { label: isAr ? 'إجمالي الميزانية الموزعة' : 'Total Budget Allocated', val: '$' + fmt(totalBudget) }
      ],
      breakdown: breakdown,
      alert: {
        type: blended >= currentBlended ? 'success' : 'info',
        title: isAr ? 'توزيع يميل للقنوات الأعلى عائداً' : 'Allocation Weighted to Marginal ROAS',
        text: isAr ? ('العائد المخلوط الحالي ' + currentBlended.toFixed(2) + 'x والمتوقع بعد إعادة التوزيع ' + blended.toFixed(2) + 'x مع خصم تشبع القنوات عند التوسع.') : ('Current blended ROAS is ' + currentBlended.toFixed(2) + 'x; reallocating toward higher-ROAS channels projects ' + blended.toFixed(2) + 'x after a saturation discount.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مخطط إعادة توزيع الميزانيات بين القنوات التسويقية بناءً على العائد الحدي' + ' (' + APP_ID + ') ===\n\n';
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
