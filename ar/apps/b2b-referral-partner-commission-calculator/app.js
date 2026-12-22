/**
 * APP-089: B2B Referral & Partner Commission Incentive Calculator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-089';
  var outputsList = ["Partner Payout Amount per Deal", "Company Retained First-Year Profit", "Effective Customer Acquisition Cost (CAC) via Partner vs Direct Ads", "Partner Motivation Rating (Competitive / Moderate / Unattractive)"];
  var defaultValues = {"annual_contract_value": "", "partner_tier": "silver_referral", "commission_structure": "one_time_first_year", "gross_margin_pct": 55};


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
        var raw = String(el.value === null || el.value === undefined ? '' : el.value).trim().replace(/,/g, '');
        inputs[el.id] = /^-?\d+(\.\d+)?$/.test(raw) ? parseFloat(raw) : NaN;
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
    var NA = isAr ? 'غير متاح' : 'N/A';
    var deal = inp.annual_contract_value;       // NaN empty/invalid, 0 is a true zero deal
    var marginPct = inp.gross_margin_pct;       // NaN empty/invalid, 0 is a true 0% margin
    var tier = inp.partner_tier;
    var structure = inp.commission_structure;
    var rates = { silver_referral: 0.10, gold_co_sell: 0.15, platinum_strategic: 0.20 };
    var tierNames = { silver_referral: ['Silver Referral', 'الإحالة الفضية'], gold_co_sell: ['Gold Co-Sell', 'البيع المشترك الذهبي'], platinum_strategic: ['Platinum Strategic', 'الشراكة الاستراتيجية البلاتينية'] };
    var rate = Object.prototype.hasOwnProperty.call(rates, tier) ? rates[tier] : NaN;
    var structureOk = structure === 'one_time_first_year' || structure === 'trailing_2_year';
    var dealOk = isFinite(deal) && deal >= 0;
    var marginOk = isFinite(marginPct) && marginPct <= 100; // negative margin allowed: it is a real loss
    var ok = dealOk && marginOk && isFinite(rate) && structureOk;
    var years = structure === 'trailing_2_year' ? 2 : 1;
    var year1Payout = ok ? deal * rate : NaN;
    var year2Payout = ok ? (structure === 'trailing_2_year' ? deal * rate * 0.5 : 0) : NaN;
    var totalPayout = ok ? year1Payout + year2Payout : NaN;
    var grossProfit = ok ? deal * (marginPct / 100) * years : NaN; // assumes renewal at same ACV/margin in year 2
    var retained = ok ? grossProfit - totalPayout : NaN; // retained GROSS profit after commission, not net profit
    var preserved = (ok && grossProfit > 0) ? (retained / grossProfit) * 100 : NaN;
    var money = function(v) { return isFinite(v) ? (v < 0 ? '-$' + fmt(-v) : '$' + fmt(v)) : NA; };
    var motivation = !isFinite(rate) ? NA : (rate >= 0.20 ? (isAr ? 'محفزة جداً' : 'Highly Competitive') : (rate >= 0.15 ? (isAr ? 'تنافسية' : 'Competitive') : (isAr ? 'متوسطة' : 'Moderate')));
    var reason = !dealOk ? (isAr ? 'أدخل قيمة عقد سنوي صفراً أو أكثر؛ الفارغ لا يُستبدل بقيمة افتراضية.' : 'Enter an annual contract value of 0 or more; empty is not replaced with a default.')
      : !marginOk ? (isAr ? 'أدخل هامش ربح إجمالي حتى 100%؛ الفارغ أو الأعلى من 100% غير صالح.' : 'Enter a gross margin up to 100%; empty or over 100% is invalid.')
      : !isFinite(rate) ? (isAr ? 'اختر فئة شريك صالحة.' : 'Choose a valid partner tier.')
      : !structureOk ? (isAr ? 'اختر هيكل عمولة صالحاً.' : 'Choose a valid commission structure.') : '';
    var alertType, alertTitle, alertText;
    if (!ok) { alertType = 'warning'; alertTitle = isAr ? 'مدخلات غير مكتملة' : 'Incomplete inputs'; alertText = reason; }
    else if (retained < 0) { alertType = 'danger'; alertTitle = isAr ? 'خسارة: العمولة تتجاوز الربح الإجمالي' : 'Loss: commission exceeds gross profit';
      alertText = isAr ? 'دفع ' + (rate * 100).toFixed(0) + '% يترك خسارة قدرها ' + money(retained) + ' من الربح الإجمالي على مدى ' + years + ' سنة، قبل أي تكاليف أخرى.' : 'Paying ' + (rate * 100).toFixed(0) + '% leaves a ' + money(retained) + ' loss against gross profit over ' + years + ' year(s), before any other costs.'; }
    else if (retained === 0) { alertType = 'warning'; alertTitle = isAr ? 'تعادل: لا ربح إجمالي متبقٍ' : 'Break-even: no gross profit retained';
      alertText = (grossProfit === 0 && totalPayout === 0) ? (isAr ? 'لا توجد قيمة عقد ولا ربح إجمالي ولا عمولة في هذه الحالة.' : 'There is no contract value, gross profit or commission in this case.') : (isAr ? 'العمولة تلتهم كل الربح الإجمالي؛ أي تكلفة أخرى تعني خسارة.' : 'Commission consumes all gross profit; any other cost means a loss.'); }
    else { alertType = 'success'; alertTitle = isAr ? 'برنامج شراكة إحالة رابح للطرفين' : 'Win-Win B2B Referral Structure';
      alertText = isAr ? 'دفع ' + (rate * 100).toFixed(0) + '% لفئة ' + tierNames[tier][1] + ' يترك للشركة ' + money(retained) + ' ربحاً إجمالياً بعد العمولة على مدى ' + years + ' سنة (قبل التكاليف الأخرى' + (years === 2 ? '، بافتراض تجديد بنفس القيمة' : '') + ').' : 'Paying ' + (rate * 100).toFixed(0) + '% to a ' + tierNames[tier][0] + ' partner leaves ' + money(retained) + ' retained gross profit after commission over ' + years + ' year(s), before other costs' + (years === 2 ? ', assuming renewal at the same ACV' : '') + '.'; }
    return {
      metrics: [
        { label: isAr ? 'إجمالي عمولة الشريك' : 'Total Partner Payout', val: money(totalPayout) },
        { label: isAr ? 'الربح الإجمالي المتبقي بعد العمولة' : 'Retained Gross Profit after Commission', val: money(retained) },
        { label: isAr ? 'نسبة العمولة وجاذبيتها' : 'Commission Rate & Motivation', val: isFinite(rate) ? (rate * 100).toFixed(0) + '% · ' + motivation : NA }
      ],
      breakdown: [
        { label: isAr ? 'قيمة العقد السنوي وفئة الشريك' : 'Annual Contract Value & Partner Tier', val: (dealOk ? money(deal) : NA) + ' · ' + (tierNames[tier] ? tierNames[tier][isAr ? 1 : 0] : NA) + ' · ' + (isAr ? 'الهامش ' : 'margin ') + (isFinite(marginPct) ? marginPct + '%' : NA) },
        { label: isAr ? 'عمولة السنة الأولى' : 'First-Year Commission', val: money(year1Payout) },
        { label: isAr ? 'عمولة السنة الثانية (Trailing)' : 'Second-Year Trailing Commission', val: structureOk ? money(year2Payout) + (structure === 'trailing_2_year' ? (isAr ? ' (هيكل ممتد لعامين)' : ' (2-year trailing)') : (isAr ? ' (سنة أولى فقط)' : ' (first year only)')) : NA },
        { label: isAr ? 'نسبة الربح الإجمالي المحفوظة للشركة' : 'Gross Profit Preserved by Company', val: isFinite(preserved) ? preserved.toFixed(1) + (isAr ? '% من ' : '% of ') + money(grossProfit) : NA + (ok ? (isAr ? ' — الربح الإجمالي صفر أو سالب' : ' — gross profit is zero or negative') : '') }
      ],
      alert: { type: alertType, title: alertTitle, text: alertText }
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

    for (var mx = (res.metrics ? res.metrics.length : 0); mx < 8; mx++) {
      var xv = document.getElementById('val-metric-' + mx), xl = document.getElementById('lbl-metric-' + mx);
      if (xv) xv.textContent = ''; if (xl) xl.textContent = '';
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

    for (var bx = (res.breakdown ? res.breakdown.length : 0); bx < 8; bx++) {
      var bl = document.getElementById('table-lbl-' + bx), bv = document.getElementById('table-val-' + bx);
      if (bl) bl.textContent = ''; if (bv) bv.textContent = '';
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'حاسبة حوافز وعمولات الإحالة والشراكات الإستراتيجية للأعمال B2B' + ' (' + APP_ID + ') ===\n\n';
    text += (isAr ? '[المدخلات]:\n' : '[Inputs]:\n');
    for (var k in inputs) {
      text += '  • ' + k + ': ' + inputs[k] + '\n';
    }
    text += '\n' + (isAr ? '[النتائج الرئيسية]:\n' : '[Key Results]:\n');
    if (res.metrics) {
      for (var j = 0; j < res.metrics.length; j++) {
        text += '  • ' + res.metrics[j].label + ': ' + res.metrics[j].val + '\n';
      }
    }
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
