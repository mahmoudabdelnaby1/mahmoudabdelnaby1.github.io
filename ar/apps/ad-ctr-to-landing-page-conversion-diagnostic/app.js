/**
 * APP-076: Ad Click-Through Rate (CTR) to Landing Page Conversion Diagnostic
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-076';
  var outputsList = ["Funnel Health Quadrant (Unicorn / Bait & Switch / Boring Ad / Broken Funnel)", "Diagnosis of Primary Leak (Ad Fatigue vs Headline Disconnect vs Technical Bug)", "Expected Industry Benchmark Comparison for MENA", "Actionable Step-by-Step Prescription to Fix the Gap"];
  var defaultValues = {"ad_ctr_pct": 3.4, "landing_page_cvr_pct": 1.1, "bounce_rate_pct": 70};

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
      ['Funnel Health Diagnosis', 'التشخيص الاستراتيجي للحملة'],
      ['Ad CTR %', 'معدل النقر على الإعلان (CTR)'],
      ['Landing Page CVR %', 'معدل تحويل الصفحة (CVR)']
    ];
    var ctr = num(inp.ad_ctr_pct);
    var cvr = num(inp.landing_page_cvr_pct);
    var bounce = num(inp.bounce_rate_pct); // optional field: NaN = not entered
    if (!isFinite(ctr) || !isFinite(cvr)) {
      return naResult(lang, labels, 4,
        'Enter CTR and CVR — an empty or invalid field is not treated as 0 or as a default.',
        'أدخل CTR وCVR — الحقل الفارغ أو غير الصالح لا يُعامل كصفر ولا كقيمة افتراضية.');
    }
    if (ctr < 0 || ctr > 100 || cvr < 0 || cvr > 100 || (isFinite(bounce) && (bounce < 0 || bounce > 100))) {
      return naResult(lang, labels, 4,
        'CTR, CVR and bounce rate must each be between 0% and 100%.',
        'يجب أن تكون قيم CTR وCVR ونسبة الارتداد بين 0% و100% لكل منها.');
    }
    var diagnosis = '', verdict = '', alertType = 'info';
    if (isFinite(bounce) && bounce >= 85 && cvr < 1.5) {
      verdict = isAr ? 'ارتداد قاتل' : 'Fatal Bounce';
      diagnosis = isAr ? 'ارتداد قاتل: أغلب الزوار يغادرون فوراً قبل رؤية العرض — راجع سرعة الصفحة وتطابق العنوان مع الإعلان' : 'Fatal bounce: most visitors leave before seeing the offer — check page speed and ad-to-headline match';
      alertType = 'danger';
    } else if (ctr >= 2.5 && cvr < 1.5) {
      verdict = isAr ? 'انفصال في الرسالة' : 'Message Mismatch';
      diagnosis = isAr ? 'انفصال في الرسالة: الإعلان جذاب جداً لكن صفحة الهبوط تفشل في الإقناع (Message Mismatch)' : 'Message Mismatch: Great ad hook, weak landing page conversion';
      alertType = 'danger';
    } else if (ctr < 1.2 && cvr >= 2.5) {
      verdict = isAr ? 'عرض فائز وإعلان ضعيف' : 'Great Offer / Weak Ad';
      diagnosis = isAr ? 'عرض فائز لكن الإعلان ضعيف: العرض مقنع جداً ولكن إعلانك لا يجذب نقرات كافية' : 'Great Offer / Weak Ad Creative';
      alertType = 'warning';
    } else if (ctr >= 2.0 && cvr >= 2.0) {
      verdict = isAr ? 'قمع متوازن ورابح' : 'Harmonious Funnel';
      diagnosis = isAr ? 'حملة متوازنة ورابحة: توافق تام بين جاذبية الإعلان وقوة صفحة الهبوط' : 'Harmonious High-Performing Funnel';
      alertType = 'success';
    } else if (ctr < 1.2 && cvr < 1.5) {
      verdict = isAr ? 'قمع مكسور' : 'Broken Funnel';
      diagnosis = isAr ? 'قمع مكسور: الإعلان لا يجذب نقرات والصفحة لا تحوّل — أعد بناء العرض والتصميم معاً' : 'Broken funnel: the ad earns few clicks and the page converts poorly — rebuild offer and creative together';
      alertType = 'danger';
    } else {
      verdict = isAr ? 'ضعف عام' : 'General Weakness';
      diagnosis = isAr ? 'ضعف عام: الحملة بحاجة لإعادة صياغة العرض وتجديد التصاميم' : 'Needs Fundamental Offer & Creative Revision';
      alertType = 'warning';
    }
    // Engaged-visitor CVR. A true 0% bounce is honoured; 100% bounce leaves
    // no engaged visitors (division by zero -> N/A), and a CVR above the
    // engaged share is impossible, not capped at 100%.
    var bounceVal;
    if (!isFinite(bounce)) {
      bounceVal = isAr ? 'N/A — لم تُدخل نسبة الارتداد (الفارغ ليس 0%)' : 'N/A — bounce rate not entered (empty is not 0%)';
    } else if (bounce === 100) {
      bounceVal = isAr ? 'ارتداد 100% · متفاعلون 0% · تحويل المتفاعلين N/A — لا زوار متفاعلين (قسمة على صفر)'
                       : '100% bounce · 0% engaged · engaged CVR N/A — no engaged visitors (division by zero)';
      if (cvr > 0) bounceVal += isAr ? '؛ وCVR أكبر من صفر يتعارض مع ارتداد 100% — راجع المدخلات' : '; a CVR above 0% also contradicts 100% bounce — check inputs';
    } else {
      var engagedPct = 100 - bounce;
      if (cvr > engagedPct) {
        if (alertType === 'success') alertType = 'warning';
        diagnosis += isAr ? ' — لكن المدخلات متعارضة: CVR يتجاوز نسبة الزوار المتفاعلين، راجع الأرقام قبل الاعتماد على التشخيص.' : ' — but the inputs are inconsistent: CVR exceeds the engaged-visitor share, so check the figures before relying on this diagnosis.';
        bounceVal = (isAr ? 'ارتداد ' : '') + bounce.toFixed(0) + (isAr ? '% · متفاعلون ' : '% bounce · ') + engagedPct.toFixed(0) + (isAr ? '% · تحويل المتفاعلين مستحيل — CVR يتجاوز نسبة المتفاعلين، راجع المدخلات' : '% engaged · engaged CVR Impossible — CVR exceeds the engaged share, check inputs');
      } else {
        var engagedCvr = cvr / (engagedPct / 100);
        bounceVal = (isAr ? 'ارتداد ' : '') + bounce.toFixed(0) + (isAr ? '% · متفاعلون ' : '% bounce · ') + engagedPct.toFixed(0) + (isAr ? '% · تحويل المتفاعلين ' : '% engaged · ') + engagedCvr.toFixed(2) + (isAr ? '%' : '% engaged CVR');
      }
    }
    return {
      metrics: [
        { label: labels[0][isAr ? 1 : 0], val: verdict },
        { label: labels[1][isAr ? 1 : 0], val: ctr.toFixed(2) + '%' },
        { label: labels[2][isAr ? 1 : 0], val: cvr.toFixed(2) + '%' }
      ],
      breakdown: [
        { label: isAr ? 'التقرير التشخيصي المفصل' : 'Diagnostic Breakdown', val: diagnosis },
        { label: isAr ? 'مقارنة نسبة النقر بعتبة الأداة (1.8%)' : 'Ad Hook vs Tool Threshold (1.8%)', val: ctr >= 1.8 ? (isAr ? 'أعلى من العتبة (ممتاز)' : 'Above Threshold') : (isAr ? 'أقل من العتبة' : 'Below Threshold') },
        { label: isAr ? 'مقارنة تحويل الصفحة بعتبة الأداة (2.2%)' : 'Landing Page vs Tool Threshold (2.2%)', val: cvr >= 2.2 ? (isAr ? 'تحويل صحي' : 'Healthy CVR') : (isAr ? 'تسرب زوار مرتفع' : 'High Visitor Leakage') },
        { label: isAr ? 'معدل الارتداد وتحويل الزوار المتفاعلين' : 'Bounce Rate & Engaged-Visitor CVR', val: bounceVal }
      ],
      alert: {
        type: alertType,
        title: isAr ? 'تشخيص التوافق بين الإعلان والصفحة' : 'Funnel Alignment Verdict',
        text: diagnosis
      }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + (isAr ? 'أداة تشخيص التوافق بين نقرات الإعلان ومعدل تحويل صفحة الهبوط Message Match' : 'Ad CTR to Landing Page Conversion Diagnostic') + ' (' + APP_ID + ') ===\n\n';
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
