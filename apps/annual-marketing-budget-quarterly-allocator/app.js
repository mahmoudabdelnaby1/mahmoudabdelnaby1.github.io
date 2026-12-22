/**
 * APP-098: Annual Digital Marketing Budget Allocation by Quarter & Season
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-098';
  var outputsList = ["Quarterly Budget Breakdown (Q1 %, Q2 %, Q3 %, Q4 %)", "Month-by-Month Recommended Allocation Schedule", "Seasonal Peak Surges (Ramadan Surge, Summer Slump Adjustment, White November Surge)", "Interactive Quarterly Rebalancing Chart"];
  var defaultValues = {"total_annual_budget": 180000, "business_vertical": "ecommerce_mena"};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        var rawNum = String(el.value).trim(); inputs[el.id] = rawNum === '' ? NaN : parseFloat(rawNum.replace(/[^0-9.\-]/g, ''));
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
    var total = inp.total_annual_budget, vert = inp.business_vertical;
    var weights = { ecommerce_mena: [0.15, 0.35, 0.15, 0.35], b2b_saas: [0.30, 0.25, 0.15, 0.30] };
    if (!isFinite(total) || total < 0 || !weights[vert]) {
      var reason = !weights[vert]
        ? (isAr ? 'لا يمكن الحساب: قطاع غير معروف "' + vert + '". اختر قطاعاً من القائمة.' : 'Impossible to calculate: unknown vertical "' + vert + '". Pick a vertical from the list.')
        : (isAr ? 'لا يمكن الحساب: الميزانية السنوية فارغة/غير صالحة أو سالبة. الصفر الحقيقي مقبول ويعطي توزيعاً صفرياً.' : 'Impossible to calculate: annual budget is empty/invalid or negative. A true 0 is accepted and allocates $0.');
      return {
        metrics: [
          { label: isAr ? 'ميزانية الربع الثاني' : 'Q2 Budget', val: 'N/A' },
          { label: isAr ? 'ميزانية الربع الرابع' : 'Q4 Budget', val: 'N/A' },
          { label: isAr ? 'ميزانية الربعين الأول والثالث' : 'Q1 + Q3 Budget', val: 'N/A' }
        ],
        breakdown: [0,1,2,3].map(function (i) { return { label: (isAr ? 'الربع ' : 'Q') + (i + 1) + (isAr ? ' — التوزيع' : ' Allocation'), val: 'N/A' }; }),
        alert: { type: 'danger', title: isAr ? 'مدخلات غير صالحة — لا توجد نتيجة' : 'Invalid inputs — no result', text: reason }
      };
    }
    var w = weights[vert];
    // Largest-remainder rounding so the four quarters sum exactly to the rounded total.
    var roundedTotal = Math.round(total);
    var exact = w.map(function (x) { return total * x; });
    var q = exact.map(function (x) { return Math.floor(x); });
    var remainder = roundedTotal - q.reduce(function (a, b) { return a + b; }, 0);
    var order = exact.map(function (x, i) { return { i: i, frac: x - Math.floor(x) }; }).sort(function (a, b) { return b.frac - a.frac; });
    for (var r = 0; r < remainder; r++) q[order[r % 4].i]++;
    var pct = w.map(function (x) { return Math.round(x * 100) + '%'; });
    var season = vert === 'ecommerce_mena'
      ? (isAr ? ['إعادة التهيئة والتأسيس', 'ذروة رمضان وموسم الأعياد', 'عطلات الصيف والترويج الخفيف', 'الجمعة البيضاء ونهاية العام'] : ['Reset & foundation', 'Ramadan & Eid peak', 'Summer lull', 'White Friday & year-end peak'])
      : (isAr ? ['ميزانيات الشركات بداية العام', 'استمرارية خط المبيعات', 'تباطؤ الصيف', 'ميزانيات الشركات نهاية العام'] : ['Corporate budget season', 'Pipeline continuation', 'Summer slowdown', 'Year-end corporate budgets']);
    var alertText, alertTitle;
    if (total === 0) {
      alertTitle = isAr ? 'ميزانية صفر — لا شيء لتوزيعه' : 'Zero budget — nothing to allocate';
      alertText = isAr ? 'الميزانية السنوية صفر كما أُدخلت، لذا كل ربع صفر. أدخل ميزانية أكبر من صفر للحصول على توزيع.' : 'Annual budget is 0 as entered, so every quarter is $0. Enter a budget above 0 for an allocation.';
    } else if (vert === 'ecommerce_mena') {
      alertTitle = isAr ? 'توزيع مالي يواكب السلوك الشرائي الإقليمي' : 'MENA Seasonal Distribution';
      alertText = isAr ? 'تركيز 70% من الميزانية السنوية في الربعين الثاني والرابع (35% + 35%) يعظم المبيعات تزامناً مع أضخم مواسم التسوق في الخليج ومصر.' : 'Allocates 70% of total spend (35% + 35%) into the two dominant regional buying windows, Q2 and Q4.';
    } else {
      alertTitle = isAr ? 'توزيع B2B على ميزانيات الشركات' : 'B2B Corporate Budget Distribution';
      alertText = isAr ? 'تركيز 60% من الميزانية في الربعين الأول والرابع (30% + 30%) مواكبة لدورات ميزانيات الشركات، مع 25% للربع الثاني و15% لتباطؤ الصيف في الربع الثالث.' : 'Allocates 60% to Q1 + Q4 (30% + 30%) for corporate budget cycles, with 25% in Q2 and 15% for the Q3 summer slowdown.';
    }
    return {
      metrics: [
        { label: (isAr ? 'ميزانية الربع الثاني (' : 'Q2 Budget (') + pct[1] + ' — ' + season[1] + ')', val: '$' + q[1].toLocaleString() },
        { label: (isAr ? 'ميزانية الربع الرابع (' : 'Q4 Budget (') + pct[3] + ' — ' + season[3] + ')', val: '$' + q[3].toLocaleString() },
        { label: isAr ? 'ميزانية الربعين الأول والثالث (' + pct[0] + ' + ' + pct[2] + ')' : 'Q1 + Q3 Budget (' + pct[0] + ' + ' + pct[2] + ')', val: '$' + (q[0] + q[2]).toLocaleString() }
      ],
      breakdown: q.map(function (amount, i) {
        return { label: (isAr ? 'الربع ' + (i + 1) + ' (Q' + (i + 1) + ' — ' + pct[i] + '): ' : 'Q' + (i + 1) + ' Allocation (' + pct[i] + '): ') + season[i], val: '$' + amount.toLocaleString() };
      }),
      alert: { type: total === 0 ? 'warning' : 'info', title: alertTitle, text: alertText }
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

    for (var cm = (res.metrics ? res.metrics.length : 0); cm < 8; cm++) { var cv = document.getElementById('val-metric-' + cm); var cl = document.getElementById('lbl-metric-' + cm); if (cv) cv.textContent = ''; if (cl) cl.textContent = ''; }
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

    for (var cb = (res.breakdown ? res.breakdown.length : 0); cb < 12; cb++) { var bl = document.getElementById('table-lbl-' + cb); var bv = document.getElementById('table-val-' + cb); if (bl) bl.textContent = ''; if (bv) bv.textContent = ''; }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مخطط توزيع الميزانية التسويقية السنوية حسب المواسم وأرباع السنة' + ' (' + APP_ID + ') ===\n\n';
    text += (isAr ? '[المدخلات]:\n' : '[Inputs]:\n');
    for (var k in inputs) {
      text += '  • ' + k + ': ' + ((typeof inputs[k] === 'number' && !isFinite(inputs[k])) ? (isAr ? '(فارغ/غير صالح)' : '(empty/invalid)') : inputs[k]) + '\n';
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
