/**
 * APP-054: Affiliate Marketing Commission Tier & Payout Simulator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-054';
  var outputsList = ["Affiliate Payout Amount per Sale", "Customer Discount Amount per Sale", "Net Merchant Profit Retained per Affiliate Order", "Combined Margin Erosion % (Discount + Commission)", "Tiered Scale Model (Tier 1: 1-50 sales, Tier 2: 51-200 sales, Tier 3: 200+ sales)"];
  var defaultValues = {"average_order_value": 280, "gross_margin_pct": 48, "customer_discount_code_pct": 10, "affiliate_commission_pct": 12};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        var raw = String(el.value).trim();
        inputs[el.id] = raw === '' ? NaN : parseFloat(raw.replace(/,/g, ''));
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
        el.value = (values[k] === null || values[k] === undefined) ? '' : values[k];
      }
    }
  }

  // Specific Application Calculation Engine


  function num(v) { return (typeof v === 'number' && isFinite(v)) ? v : NaN; }
  // Empty/invalid/negative/out-of-range input is never silently replaced by a
  // default or a clamped value: every output becomes N/A with the reason.
  function naResult(lang, metricLabels, rowCount, reasonEn, reasonAr) {
    var isAr = (lang === 'ar');
    var reason = isAr ? reasonAr : reasonEn;
    var breakdown = [];
    for (var i = 0; i < rowCount; i++) {
      breakdown.push({ label: isAr ? 'التفاصيل' : 'Breakdown', val: 'N/A — ' + reason });
    }
    return {
      metrics: metricLabels.map(function (l) { return { label: isAr ? l[1] : l[0], val: 'N/A' }; }),
      breakdown: breakdown,
      alert: { type: 'warning', title: isAr ? 'مدخلات ناقصة أو غير صالحة' : 'Missing or invalid input', text: reason }
    };
  }

  function calculateApp(inp, lang) {
    var isAr = (lang === 'ar');
    var labels = [
      ['Retained Gross Profit per Sale (before other costs)', 'الربح الإجمالي المتبقي لكل عملية بيع (قبل المصاريف الأخرى)'],
      ['Affiliate Commission Payout', 'عمولة المسوق بالعمولة'],
      ['Retained Margin % of List AOV', 'الهامش المتبقي من قيمة الطلب قبل الخصم']
    ];
    var aov = num(inp.average_order_value);
    var marginPct = num(inp.gross_margin_pct);
    var discPct = num(inp.customer_discount_code_pct);
    var commPct = num(inp.affiliate_commission_pct);
    if (!isFinite(aov) || !isFinite(marginPct) || !isFinite(discPct) || !isFinite(commPct)) {
      return naResult(lang, labels, 5,
        'Enter every numeric field — an empty or invalid field is not treated as 0 or as a default.',
        'أدخل كل الحقول الرقمية — الحقل الفارغ أو غير الصالح لا يُعامل كصفر ولا كقيمة افتراضية.');
    }
    if (aov < 0 || marginPct > 100 || discPct < 0 || discPct > 100 || commPct < 0) {
      return naResult(lang, labels, 5,
        'AOV, discount and commission cannot be negative; gross margin and discount cannot exceed 100%. A negative gross margin is allowed and means selling below cost.',
        'لا يمكن أن تكون قيمة الطلب أو الخصم أو العمولة سالبة؛ والهامش الإجمالي والخصم لا يتجاوزان 100%. الهامش الإجمالي السالب مسموح ويعني البيع بأقل من التكلفة.');
    }
    var margin = marginPct / 100, disc = discPct / 100, comm = commPct / 100;
    // Gross margin is on the list AOV; commission is on the discounted price
    // actually billed. Retained = gross profit - discount - commission,
    // before shipping, payment and other operating costs (not net profit).
    var grossProfit = aov * margin;
    var customerDiscountVal = aov * disc;
    var netBilledToCustomer = aov - customerDiscountVal;
    var affiliatePayout = netBilledToCustomer * comm;
    var netRetainedProfit = grossProfit - customerDiscountVal - affiliatePayout;
    var retainedMarginPct = aov > 0 ? (netRetainedProfit / aov) * 100 : null;
    var erosionPct = aov > 0 ? ((customerDiscountVal + affiliatePayout) / aov) * 100 : null;
    function fmt(n) { return n.toFixed(2); }
    var scaleVal = (erosionPct === null
        ? (isAr ? 'N/A — قيمة الطلب صفر' : 'N/A — AOV is 0')
        : erosionPct.toFixed(1) + (isAr ? '% من قيمة الطلب قبل الخصم' : '% of list AOV'))
      + (isAr ? ' · بنفس نسبة العمولة: 50 عملية بيع = عمولات ' : ' · at the same commission rate: 50 sales = ')
      + fmt(affiliatePayout * 50)
      + (isAr ? ' وربح متبقٍ ' : ' payout, ')
      + fmt(netRetainedProfit * 50)
      + (isAr ? '؛ 200 عملية = عمولات ' : ' retained; 200 sales = ')
      + fmt(affiliatePayout * 200)
      + (isAr ? ' وربح متبقٍ ' : ' payout, ')
      + fmt(netRetainedProfit * 200)
      + (isAr ? ' (قبل المصاريف الأخرى)' : ' retained (before other costs)');
    var alert;
    if (aov === 0) {
      alert = { type: 'info',
        title: isAr ? 'قيمة الطلب صفر — لا مبيعات' : 'AOV is zero — no sale value',
        text: isAr ? 'كل المبالغ صفر لأن قيمة الطلب صفر، والهامش المتبقي كنسبة غير متاح (قسمة على صفر). أدخل قيمة طلب حقيقية لتقييم هيكل العمولة.'
                   : 'All amounts are zero because AOV is zero, and retained margin % is N/A (division by zero). Enter a real order value to judge the commission structure.' };
    } else if (netRetainedProfit < 0) {
      alert = { type: 'danger',
        title: isAr ? 'تحذير: هيكل العمولة يسبب خسارة في كل طلب!' : 'Warning: this commission structure loses money on every order!',
        text: isAr ? ('مجموع خصم العميل وعمولة المسوق يتجاوز هامش ربحك، فتخسر ' + fmt(-netRetainedProfit) + ' في كل طلب أفلييت قبل المصاريف الأخرى. زيادة حجم المبيعات تزيد إجمالي الخسارة — قلّل العمولة أو الخصم فوراً.')
                   : ('Customer discount plus affiliate commission exceeds your gross margin, so you lose ' + fmt(-netRetainedProfit) + ' on every affiliate order before other costs. More sales volume increases the total loss — cut the commission or the discount now.') };
    } else if (netRetainedProfit === 0) {
      alert = { type: 'warning',
        title: isAr ? 'تعادل قبل المصاريف الأخرى' : 'Break-even before other costs',
        text: isAr ? 'الربح المتبقي صفر قبل الشحن ورسوم الدفع والمصاريف الأخرى — أي مصروف إضافي يجعل كل طلب أفلييت خاسراً، وزيادة الحجم تزيد الخسارة.'
                   : 'Retained profit is zero before shipping, payment fees and other costs — any further cost makes every affiliate order a loss, and more volume increases that loss.' };
    } else if (retainedMarginPct !== null && retainedMarginPct < 20) {
      alert = { type: 'warning',
        title: isAr ? 'هيكل رابح لكن بهامش رفيع' : 'Profitable but thin margin',
        text: isAr ? ('يتبقى ' + fmt(netRetainedProfit) + ' لكل طلب (' + retainedMarginPct.toFixed(1) + '% من قيمة الطلب) قبل الشحن ورسوم الدفع والمصاريف الأخرى — تأكد أن هذه المصاريف لا تلتهم الهامش.')
                   : ('You retain ' + fmt(netRetainedProfit) + ' per order (' + retainedMarginPct.toFixed(1) + '% of list AOV) before shipping, payment fees and other costs — check those costs do not eat the margin.') };
    } else {
      alert = { type: 'success',
        title: isAr ? 'هيكل عمولة رابح ومحفز' : 'Profitable, motivating commission structure',
        text: isAr ? 'برنامج العمولة متوازن ويضمن ربحية جيدة للمتجر ومكافأة عادلة للمسوق، قبل الشحن ورسوم الدفع والمصاريف الأخرى.'
                   : 'The structure preserves a healthy merchant margin and a fair affiliate reward, before shipping, payment fees and other costs.' };
    }
    return {
      metrics: [
        { label: labels[0][isAr ? 1 : 0], val: fmt(netRetainedProfit) },
        { label: labels[1][isAr ? 1 : 0], val: fmt(affiliatePayout) },
        { label: labels[2][isAr ? 1 : 0], val: retainedMarginPct === null ? (isAr ? 'N/A — قيمة الطلب صفر (قسمة على صفر)' : 'N/A — AOV is 0 (division by zero)') : retainedMarginPct.toFixed(1) + '%' }
      ],
      breakdown: [
        { label: isAr ? 'إجمالي الربح قبل الخصومات (هامش على قيمة الطلب قبل الخصم)' : 'Gross Profit per Order (margin on list AOV)', val: fmt(grossProfit) },
        { label: isAr ? 'قيمة الخصم الممنوح للمشتري' : 'Customer Discount Amount', val: fmt(customerDiscountVal) },
        { label: isAr ? 'قيمة عمولة المسوق المسددة (على السعر بعد الخصم)' : 'Affiliate Payout Amount (on discounted price)', val: fmt(affiliatePayout) },
        { label: isAr ? 'الربح الإجمالي المتبقي قبل المصاريف الأخرى' : 'Retained Gross Profit (before other costs)', val: fmt(netRetainedProfit) },
        { label: isAr ? 'تآكل الهامش المشترك (خصم + عمولة) وأثر الحجم' : 'Combined Margin Erosion (Discount + Commission) & Volume Effect', val: scaleVal }
      ],
      alert: alert
    };
  }


  function updateUI() {
    var inputs = getInputs();
    var lang = (window.DMApp && window.DMApp.getLanguage) ? window.DMApp.getLanguage() : (document.documentElement.lang || 'en');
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

    // Clear any stale rows beyond what the engine returned
    for (var cm = (res.metrics ? res.metrics.length : 0); cm < 3; cm++) {
      var cVal = document.getElementById('val-metric-' + cm);
      var cLbl = document.getElementById('lbl-metric-' + cm);
      if (cVal) cVal.textContent = '';
      if (cLbl) cLbl.textContent = '';
    }
    for (var cb = (res.breakdown ? res.breakdown.length : 0); cb < 8; cb++) {
      var ctLbl = document.getElementById('table-lbl-' + cb);
      var ctVal = document.getElementById('table-val-' + cb);
      if (ctLbl) ctLbl.textContent = '';
      if (ctVal) ctVal.textContent = '';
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
    var lang = (window.DMApp && window.DMApp.getLanguage) ? window.DMApp.getLanguage() : (document.documentElement.lang || 'en');
    var res = calculateApp(inputs, lang);
    var isAr = (lang === 'ar');

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + (isAr ? 'محاكي شرائح العمولات ونسب الأرباح لبرامج التسويق بالعمولة المحلية' : 'Affiliate Commission Tier & Payout Simulator') + ' (' + APP_ID + ') ===\n\n';
    text += (isAr ? '[المدخلات]:\n' : '[Inputs]:\n');
    for (var k in inputs) {
      var iv = inputs[k];
      text += '  • ' + k + ': ' + ((typeof iv === 'number' && !isFinite(iv)) ? (isAr ? '(فارغ/غير صالح)' : '(empty/invalid)') : iv) + '\n';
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
