/**
 * APP-060: Creator CPM/CPE vs Direct Paid Ads Cost Arbitrage Calculator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-060';
  var outputsList = ["Influencer Effective CPM vs Paid Ad Auction CPM", "Influencer Effective CPC vs Paid Ad Auction CPC", "Impressions Gained or Lost Compared to Direct Ad Spend", "Arbitrage Efficiency Verdict (Influencer Arbitrage Win / Paid Ads Cheaper)", "Hybrid Recommendation (e.g. Sponsor for Content Asset, Scale via Ads)"];
  var defaultValues = {"influencer_cost": "", "influencer_expected_views": "", "influencer_expected_clicks": "", "benchmark_paid_cpm": ""};


  function parseNum(v, def) {
    if (typeof v === 'number' && isFinite(v)) return v;
    var m = String(v === null || v === undefined ? '' : v).replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
    var n = m ? parseFloat(m[0]) : NaN;
    return isFinite(n) ? n : def;
  }
  function pos(v, def) { var n = (typeof v==='number'&&isFinite(v)) ? v : def; return n >= 0 ? n : def; }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }

  function num(v, def) { return (typeof v === 'number' && isFinite(v)) ? v : def; }
  function na(isAr) { return isAr ? 'غير قابل للحساب' : 'N/A'; }
  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = parseNum(el.value, NaN);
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
    var fee = pos(inp.influencer_cost, 4500);
    var views = Math.max(0, pos(inp.influencer_expected_views, 65000));
    var clicks = Math.max(0, pos(inp.influencer_expected_clicks, 2600));
    var paidCpm = pos(inp.benchmark_paid_cpm, 95);
    var creatorCpm = views > 0 ? fee / views * 1000 : NaN;
    var creatorCpc = clicks > 0 ? fee / clicks : NaN;
    var ctr = views > 0 ? clicks / views * 100 : NaN;
    var paidEquivalent = views / 1000 * paidCpm;
    var savings = paidEquivalent - fee;
    var trust = ctr >= 5 ? 1.6 : (ctr >= 3 ? 1.4 : (ctr >= 1.5 ? 1.2 : 1.05));
    var adjustedCpm = creatorCpm / trust;
    return {
      metrics: [
        { label: isAr ? 'الـ CPM الفعلي للمؤثر' : 'Effective Creator CPM', val: isFinite(creatorCpm) ? creatorCpm.toFixed(2) + ' SAR' : na(isAr) },
        { label: isAr ? 'تكلفة النقرة عبر المؤثر' : 'Creator Cost per Click', val: isFinite(creatorCpc) ? creatorCpc.toFixed(2) + ' SAR' : na(isAr) },
        { label: isAr ? 'فارق وفر التحكيم المالي' : 'Net Arbitrage Savings', val: (savings >= 0 ? '+' : '') + fmt(savings) + ' SAR' }
      ],
      breakdown: [
        { label: isAr ? 'معدل النقر المتوقع من المشاهدات' : 'Expected Click-Through Rate', val: (isFinite(ctr) ? ctr.toFixed(2) + '%' : na(isAr)) + ' (' + fmt(clicks) + ' clicks / ' + fmt(views) + ' views)' },
        { label: isAr ? 'تكلفة شراء نفس الظهور بالإعلانات' : 'Paid Ad Equivalent Cost', val: fmt(paidEquivalent) + ' SAR at ' + paidCpm.toFixed(2) + ' SAR CPM' },
        { label: isAr ? 'أجر المؤثر مقابل تكلفة الإعلانات' : 'Creator Fee vs Paid Equivalent', val: fmt(fee) + ' SAR vs ' + fmt(paidEquivalent) + ' SAR' },
        { label: isAr ? 'الـ CPM المعدل بمعامل الثقة العضوية' : 'Trust-Adjusted Creator CPM', val: (isFinite(adjustedCpm) ? adjustedCpm.toFixed(2) : na(isAr)) + ' SAR (' + trust.toFixed(2) + 'x trust from CTR)' }
      ],
      alert: {
        type: savings >= 0 ? 'success' : 'warning',
        title: isAr ? (savings >= 0 ? 'فرصة تحكيم مالي ممتازة' : 'إعلانات المزاد أرخص من المؤثر') : (savings >= 0 ? 'Arbitrage Winner' : 'Paid Ads Are Cheaper'),
        text: isAr ? ('المؤثر يوفر الظهور بـ ' + (isFinite(creatorCpm)?creatorCpm.toFixed(2):na(true)) + ' ريال لكل ألف مقابل ' + paidCpm.toFixed(2) + ' في المزاد، مع ' + fmt(clicks) + ' نقرة متوقعة.') : ('The creator delivers reach at ' + (isFinite(creatorCpm)?creatorCpm.toFixed(2):'N/A') + ' SAR CPM versus ' + paidCpm.toFixed(2) + ' SAR in the auction, with ' + fmt(clicks) + ' expected clicks.')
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

    // hide stale extra rows
    for (var x = (res.breakdown ? res.breakdown.length : 0); x < 12; x++) {
      var xl = document.getElementById('table-lbl-' + x), xv = document.getElementById('table-val-' + x);
      if (xl) xl.textContent = ''; if (xv) xv.textContent = '';
      var row = xl && xl.parentElement; if (row && row.style) row.style.display = 'none';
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مقارن تكلفة الوصول والتفاعل بين إعلانات المنصات المباشرة ورعاية المؤثرين' + ' (' + APP_ID + ') ===\n\n';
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
