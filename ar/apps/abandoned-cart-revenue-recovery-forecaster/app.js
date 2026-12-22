/**
 * APP-018: Abandoned Cart Revenue Recovery Forecaster
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-018';
  var outputsList = ["Total Monthly Abandoned Revenue Pool", "Projected Recovered Orders Count", "Net Recovered Gross Revenue", "Net Profit Gain After Discount Incentives", "Recommended 3-Touch Follow-up Sequence Timing"];
  var defaultValues = {"monthly_initiated_checkouts": 2500, "average_order_value": 280, "current_abandonment_pct": 72, "recovery_channel": "whatsapp", "recovery_discount_incentive_pct": 10};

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
      ['Recovered Revenue After Discount (before COGS/costs)', 'الإيراد المسترد بعد الخصم (قبل تكلفة المنتج والمصاريف)'],
      ['Recovered Orders Count', 'الطلبات المستردة من الضياع'],
      ['Total Abandoned Pool', 'حوض الإيرادات المهدرة الكلي']
    ];
    var checkouts = num(inp.monthly_initiated_checkouts);
    var aov = num(inp.average_order_value);
    var abPct = num(inp.current_abandonment_pct);
    var discPct = num(inp.recovery_discount_incentive_pct);
    if (!isFinite(checkouts) || !isFinite(aov) || !isFinite(abPct) || !isFinite(discPct)) {
      return naResult(lang, labels, 5,
        'Enter every numeric field — an empty or invalid field is not treated as 0 or as a default.',
        'أدخل كل الحقول الرقمية — الحقل الفارغ أو غير الصالح لا يُعامل كصفر ولا كقيمة افتراضية.');
    }
    if (checkouts < 0 || aov < 0 || abPct < 0 || abPct > 100 || discPct < 0 || discPct > 100) {
      return naResult(lang, labels, 5,
        'Checkouts and AOV cannot be negative; abandonment rate and discount must be between 0% and 100%.',
        'لا يمكن أن يكون عدد مرات الشراء أو متوسط قيمة الطلب سالباً؛ ونسبة الترك والخصم يجب أن تكون بين 0% و100%.');
    }
    var recRates = { 'whatsapp': 0.14, 'sms': 0.08, 'email': 0.05 };
    var ch = inp.recovery_channel;
    if (!Object.prototype.hasOwnProperty.call(recRates, ch)) {
      return naResult(lang, labels, 5, 'Select a recovery channel.', 'اختر قناة الاستعادة.');
    }
    var disc = discPct / 100;
    var abandonedCount = checkouts * (abPct / 100);
    var abandonedPool = abandonedCount * aov;
    var recoveredOrders = Math.round(abandonedCount * recRates[ch]);
    var recoveredRevenue = recoveredOrders * aov * (1 - disc);
    // Illustrative gross profit ONLY, at an assumed 40% gross margin on the
    // list AOV: gross per order = 40% of AOV minus the discount given away.
    // A discount above 40% therefore loses money on every recovered order.
    // This is before channel, shipping, payment and other costs — not net profit.
    var grossPerOrder = aov * 0.40 - aov * disc;
    var illustrativeGross = recoveredOrders * grossPerOrder;
    function fmt(n) { return (Math.round(n * 100) / 100).toLocaleString('en-US') + (isAr ? ' وحدة عملة' : ' currency units'); }
    var chName = isAr ? (ch === 'whatsapp' ? 'واتساب' : (ch === 'sms' ? 'الرسائل النصية' : 'البريد الإلكتروني'))
                      : (ch === 'whatsapp' ? 'WhatsApp' : (ch === 'sms' ? 'SMS' : 'Email'));
    var alert;
    if (recoveredOrders === 0) {
      alert = { type: 'info',
        title: isAr ? 'لا طلبات مستردة متوقعة' : 'No recovered orders projected',
        text: isAr ? 'بهذه المدخلات لا توجد طلبات مستردة متوقعة، فلا إيراد مسترد. الصفر هنا نتيجة حقيقية للمدخلات وليس قيمة افتراضية.'
                   : 'With these inputs no recovered orders are projected, so recovered revenue is zero. This zero is the real result of your inputs, not a default.' };
    } else if (grossPerOrder < 0) {
      alert = { type: 'danger',
        title: isAr ? 'الخصم يتجاوز الهامش المفترض — الاستعادة تخسر' : 'Discount exceeds the assumed margin — recovery loses money',
        text: isAr ? ('عند هامش إجمالي مفترض 40%، كل طلب مسترد يخسر ' + fmt(-grossPerOrder) + ' قبل مصاريف القناة والشحن والدفع. زيادة عدد الطلبات المستردة تزيد إجمالي الخسارة، فقلّل الخصم إلى أقل من 40% أو ارفع الهامش.')
                   : ('At the assumed 40% gross margin, each recovered order loses ' + fmt(-grossPerOrder) + ' before channel, shipping and payment costs. Recovering more orders increases the total loss — cut the discount below 40% or raise margin.') };
    } else if (grossPerOrder === 0) {
      alert = { type: 'warning',
        title: isAr ? 'تعادل إجمالي قبل المصاريف' : 'Gross break-even before costs',
        text: isAr ? 'الخصم يساوي الهامش الإجمالي المفترض 40% تماماً، فالربح الإجمالي صفر قبل مصاريف القناة والشحن والدفع — أي مصروف إضافي يعني خسارة.'
                   : 'The discount exactly equals the assumed 40% gross margin, so gross profit is zero before channel, shipping and payment costs — any further cost means a loss.' };
    } else {
      alert = { type: 'success',
        title: isAr ? 'إيراد مسترد متوقع دون إعلانات إضافية' : 'Projected recovery without extra ad spend',
        text: isAr ? ('عند معدل الاستعادة الاسترشادي لقناة ' + chName + ' (' + Math.round(recRates[ch] * 100) + '%)، يُتوقع استرداد ' + recoveredOrders.toLocaleString('en-US') + ' طلب بقيمة ' + fmt(recoveredRevenue) + ' بعد الخصم. الربح الإجمالي التوضيحي عند هامش مفترض 40% هو ' + fmt(illustrativeGross) + ' قبل مصاريف القناة والشحن والدفع — وليس صافي ربح.')
                   : ('At the ' + chName + ' benchmark recovery rate (' + Math.round(recRates[ch] * 100) + '%), ' + recoveredOrders.toLocaleString('en-US') + ' orders worth ' + fmt(recoveredRevenue) + ' after discount are projected. Illustrative gross profit at an assumed 40% margin is ' + fmt(illustrativeGross) + ' before channel, shipping and payment costs — not net profit.') };
    }
    return {
      metrics: [
        { label: labels[0][isAr ? 1 : 0], val: fmt(recoveredRevenue) },
        { label: labels[1][isAr ? 1 : 0], val: recoveredOrders.toLocaleString('en-US') + ' ' + (isAr ? 'طلب' : 'orders') },
        { label: labels[2][isAr ? 1 : 0], val: fmt(abandonedPool) }
      ],
      breakdown: [
        { label: isAr ? 'عدد السلات المتروكة شهرياً' : 'Monthly Abandoned Carts', val: abandonedCount.toLocaleString('en-US', { maximumFractionDigits: 2 }) },
        { label: isAr ? 'إجمالي المبيعات المفقودة في السلات' : 'Total Monthly Abandoned Revenue Pool', val: fmt(abandonedPool) },
        { label: isAr ? 'عدد الطلبات التي سيتم استردادها' : 'Projected Recovered Orders Count', val: recoveredOrders.toLocaleString('en-US') },
        { label: isAr ? 'الإيراد المسترد بعد الخصم (قبل التكاليف)' : 'Recovered Revenue After Discount (before costs)', val: fmt(recoveredRevenue) },
        { label: isAr ? 'الربح الإجمالي التوضيحي عند هامش مفترض 40% (قبل مصاريف القناة والشحن والدفع)' : 'Illustrative Gross Profit at Assumed 40% Margin (before channel/shipping/payment costs)', val: fmt(illustrativeGross) + ' (' + fmt(grossPerOrder) + (isAr ? ' لكل طلب' : ' per order') + ')' }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + (isAr ? 'حاسبة العائد المتوقع من استعادة السلات المتروكة عبر واتساب والبريد' : 'Abandoned Cart Revenue Recovery Forecaster') + ' (' + APP_ID + ') ===\n\n';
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
