/**
 * APP-003: GCC Multi-Currency Media Budget Converter & Allocation Matrix
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-003';
  var outputsList = ["Per-Country Localized Budget Breakdown", "Platform Currency Equivalent (USD)", "Suggested Daily Ad Set Bids in Local Currency", "Summary Allocation Table with Printable Export"];
  var defaultValues = {"total_budget": 50000, "base_currency": "SAR", "allocation_weights": "KSA: 50, UAE: 30, Kuwait: 20"};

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
    var total = Math.max(0, num(inp.total_budget, 50000));
    var base = inp.base_currency || 'SAR';
    var ratesToUsd = { 'USD': 1.0, 'SAR': 3.75, 'AED': 3.6725, 'QAR': 3.64, 'KWD': 0.307, 'EGP': 49.50 };
    var budgetInUsd = total / (ratesToUsd[base] || 3.75);
    var countries = [
      { key: 'ksa', names: ['ksa', 'saudi', 'saudi arabia', 'السعودية'], cur: 'SAR', en: 'KSA', ar: 'السعودية' },
      { key: 'uae', names: ['uae', 'emirates', 'الإمارات'], cur: 'AED', en: 'UAE', ar: 'الإمارات' },
      { key: 'kuwait', names: ['kuwait', 'الكويت'], cur: 'KWD', en: 'Kuwait', ar: 'الكويت' },
      { key: 'qatar', names: ['qatar', 'قطر'], cur: 'QAR', en: 'Qatar', ar: 'قطر' },
      { key: 'egypt', names: ['egypt', 'مصر'], cur: 'EGP', en: 'Egypt', ar: 'مصر' }
    ];
    var raw = String(inp.allocation_weights || '');
    var weights = {};
    raw.split(/[,;،]/).forEach(function (part) {
      var m = part.match(/([A-Za-z\u0600-\u06FF ]+?)\s*[:=]?\s*([0-9]+(?:\.[0-9]+)?)\s*%?/);
      if (!m) return;
      var name = m[1].trim().toLowerCase();
      countries.forEach(function (c) { if (c.names.indexOf(name) !== -1) weights[c.key] = parseFloat(m[2]); });
    });
    if (!Object.keys(weights).length) {
      var nums = (raw.match(/[0-9]+(?:\.[0-9]+)?/g) || []).map(parseFloat);
      if (nums.length) ['ksa', 'uae', 'kuwait'].forEach(function (k, i) { if (nums[i] !== undefined) weights[k] = nums[i]; });
    }
    if (!Object.keys(weights).length) weights = { ksa: 50, uae: 30, kuwait: 20 };
    var weightSum = Object.keys(weights).reduce(function (s, k) { return s + weights[k]; }, 0);
    var isAr = (lang === 'ar');
    var allocations = countries.filter(function (c) { return weights[c.key] !== undefined; }).map(function (c) {
      var pct = weightSum > 0 ? (weights[c.key] / weightSum) * 100 : 0;
      var usd = budgetInUsd * pct / 100;
      return { c: c, pct: pct, local: usd * ratesToUsd[c.cur] };
    });
    function allocVal(a) { return a.local.toFixed(2) + ' ' + a.c.cur + ' (' + a.pct.toFixed(1) + '%)'; }
    var breakdown = [
      { label: isAr ? 'الميزانية بالدولار في المنصات' : 'Platform Currency Equivalent (USD)', val: '$' + budgetInUsd.toFixed(2) },
      { label: isAr ? 'التوزيع المعتمد بعد التطبيع إلى 100%' : 'Parsed Split (normalized to 100%)', val: allocations.map(function (a) { return (isAr ? a.c.ar : a.c.en) + ' ' + a.pct.toFixed(1) + '%'; }).join(' · ') }
    ];
    breakdown.push({ label: isAr ? 'الميزانيات المحلية لكل دولة' : 'Localized Budget per Country', val: allocations.map(function (a) { return (isAr ? a.c.ar : a.c.en) + ': ' + allocVal(a); }).join(' · ') });
    var largest = allocations.reduce(function (best, a) { return (!best || a.pct > best.pct) ? a : best; }, null);
    if (largest) breakdown.push({ label: isAr ? 'المزايدة اليومية المقترحة لأكبر حصة (' + largest.c.ar + ')' : 'Suggested Daily Bid (largest share: ' + largest.c.en + ')', val: (largest.local / 30).toFixed(2) + ' ' + largest.c.cur + '/day — ' + (isAr ? 'بافتراض ميزانية شهرية مقسومة على 30 يومًا' : 'assumes a monthly budget divided by 30 days') });
    return {
      metrics: [
        { label: isAr ? 'الميزانية الكلية بالدولار' : 'Total Budget (USD)', val: '$' + budgetInUsd.toFixed(2) },
        { label: allocations[0] ? ((isAr ? 'حصة ' + allocations[0].c.ar : allocations[0].c.en + ' Allocation') + ' (' + allocations[0].pct.toFixed(1) + '%)') : 'Allocation', val: allocations[0] ? allocVal(allocations[0]) : '0' },
        { label: allocations[1] ? ((isAr ? 'حصة ' + allocations[1].c.ar : allocations[1].c.en + ' Allocation') + ' (' + allocations[1].pct.toFixed(1) + '%)') : (isAr ? 'لا حصة ثانية' : 'No second share'), val: allocations[1] ? allocVal(allocations[1]) : '0' }
      ],
      breakdown: breakdown,
      alert: {
        type: 'info',
        title: isAr ? 'أسعار الصرف المستخدمة' : 'Exchange Rates Applied',
        text: isAr ? 'عملات الخليج مرتبطة بالدولار (SAR 3.75، AED 3.6725، QAR 3.64، KWD 0.307)، أما الجنيه المصري فليس مرتبطًا وسعره المستخدم هنا (49.50) تقريبي ويتغير مع السوق. تم تطبيع نسب التوزيع إلى 100%، والرقم اليومي يفترض ميزانية شهرية مقسومة على 30 يومًا.' : 'GCC currencies use fixed USD pegs (SAR 3.75, AED 3.6725, QAR 3.64, KWD 0.307). EGP is not pegged — the 49.50 rate used here is indicative and floats with the market. Split percentages are normalized to 100%; the daily figure assumes a monthly budget divided by 30 days.'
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'محول وموزع ميزانيات الحملات الإعلانية بين عملات الخليج ومصر والدولار' + ' (' + APP_ID + ') ===\n\n';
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
