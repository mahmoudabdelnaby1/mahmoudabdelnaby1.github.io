/**
 * APP-009: Break-Even ROAS & Maximum Target CPA Threshold Matrix
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-009';
  var outputsList = ["Net Profit Contribution per Delivered Unit", "True Break-Even ROAS (e.g. 2.35x)", "Maximum Permissible Target CPA", "Target ROAS for 20% Net Profit Margin", "Target ROAS for 30% Net Profit Margin"];
  var defaultValues = {"retail_price": 250, "product_cogs": 80, "shipping_packaging_cost": 35, "gateway_fee_pct": 3.0, "expected_return_rate_pct": 12};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = (el.value === '' || el.value === null || el.value === undefined) ? '' : Number(el.value);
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
    function num(v) { return (v === '' || v === null || v === undefined) ? NaN : Number(v); }
    var price = num(inp.retail_price), cogs = num(inp.product_cogs), ship = num(inp.shipping_packaging_cost);
    var feePct = num(inp.gateway_fee_pct), rtoPct = num(inp.expected_return_rate_pct);
    var bad = [];
    if (!isFinite(price) || price <= 0) bad.push(isAr ? 'سعر البيع (يجب أن يكون أكبر من صفر)' : 'retail price (must be > 0)');
    if (!isFinite(cogs) || cogs < 0) bad.push(isAr ? 'تكلفة المنتج (صفر أو أكثر)' : 'COGS (0 or more)');
    if (!isFinite(ship) || ship < 0) bad.push(isAr ? 'الشحن والتغليف (صفر أو أكثر)' : 'shipping/packaging (0 or more)');
    if (!isFinite(feePct) || feePct < 0 || feePct > 100) bad.push(isAr ? 'عمولة الدفع % (0–100)' : 'gateway fee % (0-100)');
    if (!isFinite(rtoPct) || rtoPct < 0 || rtoPct > 100) bad.push(isAr ? 'نسبة الإرجاع % (0–100)' : 'return rate % (0-100)');
    var na = isAr ? 'غير متاح' : 'N/A';
    if (bad.length) {
      var labels = isAr ? ['المساهمة المتوقعة لكل طلب مسجل','نقطة التعادل ROAS','أقصى CPA لكل طلب مسجل'] : ['Expected Contribution per Recorded Order','True Break-Even ROAS','Max CPA per Recorded Order'];
      return {
        metrics: labels.map(function (l) { return { label: l, val: na }; }),
        breakdown: [{ label: isAr ? 'مدخلات غير صالحة أو ناقصة' : 'Missing / invalid inputs', val: bad.join(isAr ? '، ' : ', ') }],
        alert: { type: 'danger', title: isAr ? 'لا يمكن الحساب — راجع المدخلات' : 'Cannot calculate — check inputs',
          text: (isAr ? 'أدخل قيمًا صالحة لـ: ' : 'Enter valid values for: ') + bad.join(isAr ? '، ' : ', ') + (isAr ? '. الحقل الفارغ ليس صفرًا، والصفر الحقيقي مقبول في التكاليف والنسب.' : '. An empty field is not zero; a true 0 is accepted for costs and percentages.') }
      };
    }
    var fee = price * feePct / 100;
    var delivered = price - cogs - ship - fee;              // per delivered unit, before ads
    var keep = 1 - rtoPct / 100;
    // Per recorded order: shipping/packaging is spent on every attempt;
    // revenue, COGS and gateway fee only materialise on delivered orders.
    // (Return-shipping charges are not an input and are not included.)
    var expected = keep * (price - cogs - fee) - ship;
    var deliveredRevenue = keep * price;                    // expected delivered revenue per recorded order
    function roasFor(marginPct) {
      var room = expected - deliveredRevenue * marginPct / 100; // max ad spend per recorded order
      return room > 0 ? price / room : null;                // recorded-revenue ROAS basis
    }
    var be = roasFor(0), t20 = roasFor(20), t30 = roasFor(30);
    function roasVal(r, marginPct) {
      if (r !== null) return r.toFixed(2) + 'x';
      return na + ' — ' + (isAr ? 'مستحيل: المساهمة قبل الإعلانات لا تغطي هامش ' + marginPct + '% حتى بإنفاق إعلاني صفر' : 'impossible: pre-ad contribution does not cover a ' + marginPct + '% margin even at zero ad spend');
    }
    var impossible = (be === null);
    return {
      metrics: [
        { label: isAr ? 'المساهمة المتوقعة لكل طلب مسجل' : 'Expected Contribution per Recorded Order', val: expected.toFixed(2) },
        { label: isAr ? 'الـ ROAS لنقطة التعادل' : 'True Break-Even ROAS', val: impossible ? na : be.toFixed(2) + 'x' },
        { label: isAr ? 'أقصى CPA لكل طلب مسجل' : 'Max CPA per Recorded Order', val: impossible ? na : expected.toFixed(2) }
      ],
      breakdown: [
        { label: isAr ? 'المساهمة لكل قطعة مسلّمة (قبل الإعلانات والمرتجعات)' : 'Contribution per Delivered Unit (before ads & returns)', val: delivered.toFixed(2) },
        { label: isAr ? 'المساهمة المتوقعة لكل طلب مسجل (بعد المرتجعات)' : 'Expected Contribution per Recorded Order (after returns)', val: expected.toFixed(2) },
        { label: isAr ? 'نقطة التعادل ROAS (على إيراد الطلبات المسجلة)' : 'Break-Even ROAS (recorded-revenue basis)', val: roasVal(be, 0) },
        { label: isAr ? 'الحد الأقصى لـ CPA لكل طلب مسجل' : 'Maximum CPA per Recorded Order', val: impossible ? na + ' — ' + (isAr ? 'لا توجد CPA موجبة تحقق التعادل' : 'no positive CPA breaks even') : expected.toFixed(2) },
        { label: isAr ? 'ROAS مستهدف لهامش صافي 20% من إيراد المسلّم' : 'Target ROAS for 20% Net Margin on Delivered Revenue', val: roasVal(t20, 20) },
        { label: isAr ? 'ROAS مستهدف لهامش صافي 30% من إيراد المسلّم' : 'Target ROAS for 30% Net Margin on Delivered Revenue', val: roasVal(t30, 30) },
        { label: isAr ? 'افتراض المرتجعات' : 'Returns Assumption', val: isAr ? 'الشحن والتغليف على كل طلب مسجل؛ الإيراد وتكلفة المنتج وعمولة الدفع على المسلّم فقط. شحن الإرجاع غير مشمول لأنه ليس مدخلًا.' : 'Shipping/packaging on every recorded order; revenue, COGS and gateway fee only on delivered orders. Return shipping is not included (not an input).' }
      ],
      alert: impossible ? {
        type: 'danger',
        title: isAr ? 'لا توجد نقطة تعادل إعلانية' : 'No ad break-even exists',
        text: expected < 0
          ? (isAr ? ('تخسر ' + Math.abs(expected).toFixed(2) + ' لكل طلب مسجل قبل أي إنفاق إعلاني، لذا لا يوجد ROAS أو CPA يحقق التعادل. ارفع السعر أو خفّض التكاليف أو المرتجعات أولًا.') : ('You lose ' + Math.abs(expected).toFixed(2) + ' per recorded order before any ad spend, so no ROAS or CPA can break even. Raise price or cut costs/returns first.'))
          : (isAr ? 'المساهمة المتوقعة صفر تمامًا قبل الإعلانات، فأي إنفاق إعلاني موجب يسبب خسارة ولا توجد CPA موجبة للتعادل.' : 'Expected contribution is exactly zero before ads, so any positive ad spend loses money and no positive CPA breaks even.')
      } : {
        type: be < 2.5 ? 'success' : (be < 4.0 ? 'warning' : 'danger'),
        title: isAr ? ('نقطة التعادل: ' + be.toFixed(2) + 'x') : ('Break-Even ROAS: ' + be.toFixed(2) + 'x'),
        text: isAr ? (be > 3.5 ? 'هامش ضيق: تحتاج ROAS مرتفعًا لتفادي الخسارة؛ قلّل التكلفة أو ارفع السعر.' : 'هيكل تسعيري يسمح بالمنافسة في الإعلانات المدفوعة، ضمن افتراض المرتجعات الموضح أدناه.') : (be > 3.5 ? 'Tight margins requiring high ROAS to survive. Increase price or reduce costs.' : 'Pricing structure allows paid acquisition, under the returns assumption below.')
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

    // Clear stale rows from a previous, longer breakdown
    var rowCount = res.breakdown ? res.breakdown.length : 0;
    for (var c = rowCount; c < 8; c++) {
      var cLbl = document.getElementById('table-lbl-' + c);
      var cVal = document.getElementById('table-val-' + c);
      if (cLbl) cLbl.textContent = '';
      if (cVal) cVal.textContent = '';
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + (isAr ? 'مصفوفة نقطة التعادل للـ ROAS والحد الأقصى لتكلفة الاكتساب CPA للمتاجر' : 'Break-Even ROAS & Maximum Target CPA Matrix') + ' (' + APP_ID + ') ===\n\n';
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
        if (window.DMApp && window.DMApp.showToast) window.DMApp.showToast((window.DMApp.getLanguage && window.DMApp.getLanguage() === 'ar') ? 'تمت استعادة القيم الافتراضية' : 'Restored default values');
      });
    }

    var btnSave = document.getElementById('btn-save-state');
    if (btnSave) {
      btnSave.addEventListener('click', function () {
        if (window.DMApp && window.DMApp.saveAppState) window.DMApp.saveAppState(APP_ID, getInputs()); else { try { localStorage.setItem(APP_ID, JSON.stringify(getInputs())); } catch (e) {} }
      });
    }

    var btnCopy = document.getElementById('btn-copy-summary');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        var report = generateReportText();
        if (window.DMApp && window.DMApp.copyToClipboard) window.DMApp.copyToClipboard(report); else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(report);
      });
    }

    // Try loading saved state if available
    var saved = null;
    if (window.DMApp && window.DMApp.loadAppState) saved = window.DMApp.loadAppState(APP_ID);
    if (!saved) { try { saved = JSON.parse(localStorage.getItem(APP_ID) || 'null'); } catch (e) { saved = null; } }
    if (saved) setInputs(saved);

    // Hook language switcher
    window.onAppLanguageChange = function (newLang) {
      updateUI();
    };

    // Initial render
    updateUI();
  });

})();
