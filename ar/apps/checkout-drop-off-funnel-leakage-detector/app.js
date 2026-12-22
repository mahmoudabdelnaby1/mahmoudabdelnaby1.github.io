/**
 * APP-062: E-Commerce Checkout Drop-off Funnel Leakage Detector
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-062';
  var outputsList = ["Funnel Step-by-Step Conversion & Drop-off Rates", "Biggest Recoverable-Revenue Bottleneck", "Scenario Revenue from Recovering 25% of That Leak", "Targeted Fix for the Bottleneck Step"];
  var defaultValues = {"visitors_to_cart": "", "initiated_checkout": "", "reached_payment_step": "", "completed_orders": "", "average_order_value": ""};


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
    var na = isAr ? 'غير متاح' : 'N/A';
    var defs = [
      { id: 'visitors_to_cart', en: 'Visitors to Cart', ar: 'الزوار إلى السلة', count: true },
      { id: 'initiated_checkout', en: 'Initiated Checkout', ar: 'بدء إتمام الطلب', count: true },
      { id: 'reached_payment_step', en: 'Reached Payment', ar: 'الوصول للدفع', count: true },
      { id: 'completed_orders', en: 'Completed Orders', ar: 'الطلبات المكتملة', count: true },
      { id: 'average_order_value', en: 'Average Order Value (AOV)', ar: 'متوسط قيمة الطلب', count: false }
    ];
    var bad = [], vals = {};
    defs.forEach(function (d) {
      var raw = inp[d.id];
      var n = (raw === '' || raw === null || raw === undefined) ? NaN : Number(raw);
      vals[d.id] = n;
      if (!isFinite(n) || n < 0 || (d.count && Math.floor(n) !== n))
        bad.push((isAr ? d.ar : d.en) + (d.count ? (isAr ? ' (عدد صحيح صفر أو أكثر)' : ' (whole number, 0 or more)') : (isAr ? ' (صفر أو أكثر)' : ' (0 or more)')));
    });
    if (bad.length) {
      return {
        metrics: [
          { label: isAr ? 'معدل التحويل الكلي' : 'Overall Conversion Rate', val: na },
          { label: isAr ? 'أكبر نقطة تسرب قابلة للاسترداد' : 'Biggest Recoverable Bottleneck', val: na },
          { label: isAr ? 'إيراد سيناريو استرداد 25% من التسرب' : 'Scenario Revenue: Recover 25% of Leak', val: na }
        ],
        breakdown: [{ label: isAr ? 'مدخلات ناقصة أو غير صالحة' : 'Missing / invalid inputs', val: bad.join(isAr ? '؛ ' : '; ') }],
        alert: { type: 'danger', title: isAr ? 'لا يمكن الحساب — أدخل بيانات القمع' : 'Cannot calculate — enter funnel data',
          text: (isAr ? 'ناقص أو غير صالح: ' : 'Missing/invalid: ') + bad.join(isAr ? '؛ ' : '; ') + (isAr ? '. لا تُخترع أرقام افتراضية، والفارغ ليس صفرًا؛ الصفر الحقيقي مقبول.' : '. No figures are invented and blank is not zero; a true 0 is accepted.') }
      };
    }
    var steps = defs.slice(0, 4).map(function (d) { return { n: vals[d.id], en: d.en, ar: d.ar }; });
    var aov = vals.average_order_value;
    var completed = steps[3].n;
    var drops = [], inconsistent = [];
    for (var i = 1; i < steps.length; i++) {
      var prev = steps[i - 1].n, cur = steps[i].n;
      var inc = cur > prev;
      if (inc) inconsistent.push((isAr ? steps[i - 1].ar + ' ← ' + steps[i].ar : steps[i - 1].en + ' → ' + steps[i].en) + ' (' + fmt(prev) + ' → ' + fmt(cur) + ')');
      drops.push({ from: steps[i - 1], to: steps[i], idx: i - 1, inconsistent: inc,
        lost: inc ? null : prev - cur,
        convPct: prev > 0 ? cur / prev * 100 : null,
        dropPct: prev > 0 && !inc ? (prev - cur) / prev * 100 : null,
        // Recovered shoppers move to the NEXT step, then convert at that
        // step's observed onward rate (completed / next-step count).
        potentialOrders: (!inc && cur > 0) ? (prev - cur) * 0.25 * (completed / cur) : null });
    }
    var overallCvr = steps[0].n > 0 ? completed / steps[0].n * 100 : null;
    var currentRevenue = completed * aov;
    var breakdown = drops.map(function (d) {
      var label = isAr ? 'من ' + d.from.ar + ' إلى ' + d.to.ar : d.from.en + ' → ' + d.to.en;
      if (d.inconsistent) return { label: label, val: (isAr ? 'بيانات غير متسقة: الخطوة التالية أكبر من السابقة (' : 'Inconsistent data: next step exceeds previous (') + fmt(d.from.n) + ' → ' + fmt(d.to.n) + ')' };
      if (d.convPct === null) return { label: label, val: na + (isAr ? ' — لا حركة في الخطوة السابقة (قسمة على صفر)' : ' — no traffic in previous step (division by zero)') };
      return { label: label, val: d.convPct.toFixed(1) + '% ' + (isAr ? 'تحويل' : 'conversion') + ' · ' + d.dropPct.toFixed(1) + '% ' + (isAr ? 'تسرب' : 'drop-off') + ' (' + fmt(d.lost) + (isAr ? ' مفقود)' : ' lost)') +
        (d.potentialOrders === null ? (d.lost > 0 ? (isAr ? ' · إمكانية الاسترداد غير متاحة: لا أحد وصل للخطوة التالية لتقدير التحويل اللاحق' : ' · recoverable potential N/A: nobody reached the next step to estimate onward conversion') : '')
          : (isAr ? ' · استرداد 25% ≈ ' : ' · recovering 25% ≈ ') + d.potentialOrders.toFixed(1) + (isAr ? ' طلب' : ' orders')) };
    });
    breakdown.push({ label: isAr ? 'إيراد الطلبات المكتملة الحالي' : 'Current Completed-Order Revenue',
      val: fmt(currentRevenue) + ' (' + fmt(completed) + (isAr ? ' طلب × ' : ' orders × ') + fmt(aov) + ' AOV)' + (isAr ? ' — إيراد لا ربح' : ' — revenue, not profit') });
    var fixes = [
      { en: 'Fix product-page/cart friction: clear price & delivery cost early, guest checkout, one-tap cart-to-checkout, trust signals.', ar: 'عالج احتكاك صفحة المنتج/السلة: سعر وتكلفة توصيل واضحان مبكرًا، شراء دون حساب، انتقال بضغطة واحدة، وعناصر ثقة.' },
      { en: 'Fix address/checkout-form friction: fewer fields, autofill, inline validation, show total incl. shipping before payment.', ar: 'عالج احتكاك نموذج العنوان: حقول أقل، تعبئة تلقائية، تحقق فوري، وإظهار الإجمالي شاملًا الشحن قبل الدفع.' },
      { en: 'Fix payment friction: local payment methods/COD clarity, retry failed payments, explain fees, reassure on security.', ar: 'عالج احتكاك الدفع: وسائل دفع محلية ووضوح الدفع عند الاستلام، إعادة محاولة المدفوعات الفاشلة، شرح الرسوم، وطمأنة أمنية.' }
    ];
    if (inconsistent.length) {
      breakdown.push({ label: isAr ? 'إصلاح مستهدف' : 'Targeted Fix', val: na + (isAr ? ' — صحّح البيانات أولًا' : ' — fix the data first') });
      return {
        metrics: [
          { label: isAr ? 'معدل التحويل الكلي' : 'Overall Conversion Rate', val: overallCvr === null ? na : overallCvr.toFixed(2) + '%' },
          { label: isAr ? 'أكبر نقطة تسرب قابلة للاسترداد' : 'Biggest Recoverable Bottleneck', val: na },
          { label: isAr ? 'إيراد سيناريو استرداد 25% من التسرب' : 'Scenario Revenue: Recover 25% of Leak', val: na }
        ],
        breakdown: breakdown,
        alert: { type: 'danger', title: isAr ? 'بيانات قمع غير متسقة' : 'Inconsistent funnel data',
          text: (isAr ? 'خطوة لاحقة أكبر من سابقتها: ' : 'A later step exceeds the previous one: ') + inconsistent.join(isAr ? '؛ ' : '; ') + (isAr ? '. تحقق أن كل الأعداد لنفس الفترة ونفس مجموعة الزوار؛ لا يمكن تحديد عنق زجاجة أو إيراد قابل للاسترداد من هذه البيانات.' : '. Check all counts cover the same period and cohort; no bottleneck or recoverable revenue can be derived from this data.') }
      };
    }
    var ranked = drops.filter(function (d) { return d.potentialOrders !== null; })
      .sort(function (a, b) { return b.potentialOrders - a.potentialOrders; });
    var worst = ranked[0] || null;
    var unknown = drops.filter(function (d) { return d.potentialOrders === null && d.lost > 0; });
    if (!worst || worst.lost === 0) {
      breakdown.push({ label: isAr ? 'إصلاح مستهدف' : 'Targeted Fix', val: isAr ? 'لا تسرب قابل للقياس في البيانات المدخلة.' : 'No measurable leak in the entered data.' });
      return {
        metrics: [
          { label: isAr ? 'معدل التحويل الكلي' : 'Overall Conversion Rate', val: overallCvr === null ? na + (isAr ? ' (لا زوار)' : ' (no visitors)') : overallCvr.toFixed(2) + '%' },
          { label: isAr ? 'أكبر نقطة تسرب قابلة للاسترداد' : 'Biggest Recoverable Bottleneck', val: isAr ? 'لا يوجد' : 'None' },
          { label: isAr ? 'إيراد سيناريو استرداد 25% من التسرب' : 'Scenario Revenue: Recover 25% of Leak', val: unknown.length ? na : '0' }
        ],
        breakdown: breakdown,
        alert: { type: unknown.length ? 'warning' : 'success',
          title: unknown.length ? (isAr ? 'تسرب لا يمكن تقدير استرداده' : 'Leak with unestimable recovery') : (isAr ? 'لا تسرب في هذه البيانات' : 'No leak in this data'),
          text: unknown.length
            ? (isAr ? 'يوجد مفقودون لكن لا أحد وصل للخطوة التالية أو أكمل طلبًا، فلا يمكن تقدير إيراد الاسترداد. راجع الخطوات أعلاه.' : 'Shoppers were lost but nobody reached the next step/completed, so recoverable revenue cannot be estimated. See steps above.')
            : (steps[0].n === 0 ? (isAr ? 'لا زوار في البيانات المدخلة، فلا معدلات أو تسرب يمكن حسابه.' : 'No visitors in the entered data, so no rates or leak can be calculated.') : (isAr ? 'كل من دخل خطوة أكملها في البيانات المدخلة؛ لا إيراد استرداد يُدّعى.' : 'Everyone entering each step completed it in the entered data; no recoverable revenue is claimed.')) }
      };
    }
    var unknownBigger = unknown.filter(function (d) { return d.lost * 0.25 > worst.potentialOrders; })[0];
    if (unknownBigger) {
      breakdown.push({ label: isAr ? 'إصلاح مستهدف' : 'Targeted Fix', val: na + (isAr ? ' — حدّد أولًا لماذا لا أحد يصل إلى: ' : ' — first find why nobody reaches: ') + (isAr ? unknownBigger.to.ar : unknownBigger.to.en) });
      return {
        metrics: [
          { label: isAr ? 'معدل التحويل الكلي' : 'Overall Conversion Rate', val: overallCvr === null ? na : overallCvr.toFixed(2) + '%' },
          { label: isAr ? 'أكبر نقطة تسرب قابلة للاسترداد' : 'Biggest Recoverable Bottleneck', val: na },
          { label: isAr ? 'إيراد سيناريو استرداد 25% من التسرب' : 'Scenario Revenue: Recover 25% of Leak', val: na }
        ],
        breakdown: breakdown,
        alert: { type: 'warning', title: isAr ? 'لا يمكن ترتيب أكبر تسرب بثقة' : 'Biggest leak cannot be ranked reliably',
          text: isAr ? 'خطوة فقدت زوارًا ولم يصل أحد لخطوتها التالية، فإمكانية استردادها غير قابلة للتقدير وقد تتجاوز الخطوات القابلة للقياس. لا يُدّعى عنق زجاجة أو إيراد استرداد.' : 'A step lost shoppers and nobody reached its next step, so its recoverable potential is unestimable and may exceed the measurable steps. No bottleneck or recoverable revenue is claimed.' }
      };
    }
    var recoverableRevenue = worst.potentialOrders * aov;
    breakdown.push({ label: (isAr ? 'إصلاح مستهدف: ' : 'Targeted Fix: ') + (isAr ? worst.from.ar + ' ← ' + worst.to.ar : worst.from.en + ' → ' + worst.to.en),
      val: isAr ? fixes[worst.idx].ar : fixes[worst.idx].en });
    return {
      metrics: [
        { label: isAr ? 'معدل التحويل الكلي' : 'Overall Conversion Rate', val: overallCvr === null ? na : overallCvr.toFixed(2) + '%' },
        { label: isAr ? 'أكبر نقطة تسرب قابلة للاسترداد' : 'Biggest Recoverable Bottleneck', val: (isAr ? worst.from.ar + ' ← ' + worst.to.ar : worst.from.en + ' → ' + worst.to.en) + ' (' + worst.dropPct.toFixed(1) + '% ' + (isAr ? 'تسرب)' : 'drop-off)') },
        { label: isAr ? 'إيراد سيناريو استرداد 25% من التسرب' : 'Scenario Revenue: Recover 25% of Leak', val: fmt(recoverableRevenue) }
      ],
      breakdown: breakdown,
      alert: { type: 'warning', title: isAr ? 'أكبر إمكانية استرداد محددة' : 'Biggest Recoverable Leak Pinpointed',
        text: isAr
          ? ('خسارة ' + fmt(worst.lost) + ' عند هذه الخطوة. سيناريو متفائل: استرداد ربعهم وانتقالهم للخطوة التالية ثم تحويلهم بمعدلها الحالي يضيف نحو ' + worst.potentialOrders.toFixed(1) + ' طلب بقيمة ' + fmt(recoverableRevenue) + ' إيرادًا (لا ربحًا). المستردون قد يحوّلون بمعدل أقل.')
          : ('Losing ' + fmt(worst.lost) + ' shoppers at this step. Optimistic scenario: recovering a quarter, moving them to the next step and converting at its current onward rate adds about ' + worst.potentialOrders.toFixed(1) + ' orders worth ' + fmt(recoverableRevenue) + ' revenue (not profit). Recovered shoppers may convert at a lower rate.') }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + (isAr ? 'كاشف تسرب الزوار في خطوات الدفع وتحديد المرحلة الأكثر إهداراً للمبيعات' : 'E-Commerce Checkout Drop-off Funnel Leakage Detector') + ' (' + APP_ID + ') ===\n\n';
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
