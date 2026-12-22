/**
 * APP-049: TikTok & Reels Hook Generator for Local E-Commerce & Service Niches
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-049';
  var outputsList = ["20+ Localized First-3-Second Video Hooks", "Psychological Angle Breakdown (FOMO, Mystery, Relatable Pain, Shocking Fact)", "Visual Action Cue (What the creator should do on screen while saying the hook)", "One-Click Copyable Script Card"];
  var defaultValues = {"niche": "perfumes", "dialect": "saudi_gulf", "product_name": "عطر يدوم 48 ساعة"};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = String(el.value).trim() === '' ? NaN : parseFloat(String(el.value).replace(/[^0-9.\-]/g, ''));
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
    var niches = {
      fashion_abayas: { ar: 'العبايات والأزياء', en: 'Fashion & Abayas', painAr: 'القماش يبهت أو المقاس ما يضبط بعد أول لبسة', painEn: 'fabric fading or sizing going wrong after the first wear', cueAr: 'اعرض القماش عن قرب وحرّكه أمام الكاميرا', cueEn: 'Show the fabric close-up and move it on camera' },
      perfumes: { ar: 'العطور', en: 'Perfumes', painAr: 'العطر ما يدوم وتختفي ريحته بعد نص ساعة', painEn: 'the scent disappearing after thirty minutes', cueAr: 'رش العطر على المعصم وقرّبه من الكاميرا', cueEn: 'Spray on your wrist and bring it to camera' },
      electronics: { ar: 'الإلكترونيات', en: 'Electronics', painAr: 'البطارية تخلص بسرعة والجهاز يسخن', painEn: 'the battery draining fast and the device overheating', cueAr: 'شغّل الجهاز واعرض نسبة البطارية على الشاشة', cueEn: 'Power the device on and show the battery level' },
      beauty_skincare: { ar: 'الجمال والعناية بالبشرة', en: 'Beauty & Skincare', painAr: 'البشرة تتهيج وما تشوف أي نتيجة', painEn: 'skin irritation with no visible results', cueAr: 'اعرض قوام المنتج على ظهر يدك عن قرب', cueEn: 'Show the product texture on your hand close-up' },
      food_restaurants: { ar: 'الأكل والمطاعم', en: 'Food & Restaurants', painAr: 'الأكل يوصل بارد وطعمه أقل من الصور', painEn: 'food arriving cold and tasting worse than the photos', cueAr: 'افتح العلبة أمام الكاميرا وخلي البخار يطلع', cueEn: 'Open the box on camera and let the steam rise' },
      real_estate: { ar: 'العقارات', en: 'Real Estate', painAr: 'السعر يرتفع والوحدات الجيدة تخلص بسرعة', painEn: 'prices rising while good units sell out fast', cueAr: 'امشِ داخل الوحدة واعرض الإطلالة أولاً', cueEn: 'Walk into the unit and show the view first' },
      services: { ar: 'الخدمات', en: 'Services', painAr: 'تدفع وما تعرف وش بيوصلك بالضبط', painEn: 'paying without knowing exactly what you get', cueAr: 'اعرض نتيجة حقيقية لعميل على الشاشة', cueEn: 'Show a real client result on screen' }
    };
    var dialects = {
      saudi_gulf: { ar: 'سعودي/خليجي', en: 'Saudi/Gulf', cta: 'اطلب الحين قبل ما تخلص الكمية', ctaEn: 'Order now before stock runs out (Saudi/Gulf phrasing)',
        hooksAr: [
          'وقف عندك! إذا تعاني من {pain}، جرّب {product} قبل ما تدفع في أي بديل ثاني!',
          'أكبر غلطة في عالم {niche}؟ إنك تتجاهل {product} وتتحمّل {pain}.',
          'وش السر ورا {product} اللي خلّى الناس تنسى مشكلة {pain}؟',
          'لا تشتري أي منتج من {niche} إلا بعد ما تشوف نتيجة {product} بنفسك — اطلب الحين قبل ما تخلص الكمية.'
        ],
        hooksEn: [
          'Stop scrolling! If you are tired of {pain}, try {product} before paying for any other alternative!',
          'The biggest mistake in {niche}? Ignoring {product} and putting up with {pain}.',
          'What is the secret behind {product} that made people forget {pain}?',
          'Do not buy anything in {niche} until you see {product} work for yourself — order now before stock runs out.'
        ] },
      egyptian: { ar: 'مصري', en: 'Egyptian', cta: 'اطلب دلوقتي قبل ما الكمية تخلص', ctaEn: 'Order right now before it sells out (Egyptian phrasing)',
        hooksAr: [
          'استنى بس! لو بتعاني من {pain}، جرّب {product} قبل ما تدفع في أي بديل تاني!',
          'أكبر غلطة في عالم {niche}؟ إنك تتجاهل {product} وتستحمل {pain}.',
          'إيه السر ورا {product} اللي خلّى الناس تنسى مشكلة {pain}؟',
          'متشتريش أي منتج من {niche} غير لما تشوف نتيجة {product} بنفسك — اطلب دلوقتي قبل ما الكمية تخلص.'
        ],
        hooksEn: [
          'Wait a second! If you keep dealing with {pain}, try {product} before you pay for anything else!',
          'The biggest mistake in {niche}? Skipping {product} and just living with {pain}.',
          'So what is the secret behind {product} that made everyone forget {pain}?',
          'Do not buy any {niche} product until you see {product} with your own eyes — order right now before it sells out.'
        ] },
      modern_standard: { ar: 'فصحى مبسطة', en: 'Modern Standard', cta: 'اطلب الآن قبل نفاد الكمية', ctaEn: 'Order now before quantities run out (Modern Standard phrasing)',
        hooksAr: [
          'توقف لحظة! إذا كنت تعاني من {pain}، فجرّب {product} قبل أن تدفع مقابل أي بديل آخر.',
          'ما أكبر خطأ في عالم {niche}؟ أن تتجاهل {product} وتتحمّل {pain}.',
          'ما السر وراء {product} الذي جعل الناس ينسون مشكلة {pain}؟',
          'لا تشترِ أي منتج من {niche} قبل أن ترى نتيجة {product} بنفسك — اطلب الآن قبل نفاد الكمية.'
        ],
        hooksEn: [
          'Pause for a moment. If you suffer from {pain}, try {product} before paying for any other alternative.',
          'What is the biggest mistake in {niche}? Ignoring {product} and enduring {pain}.',
          'What is the secret behind {product} that made people forget the problem of {pain}?',
          'Do not buy any {niche} product before seeing the result of {product} yourself — order now before quantities run out.'
        ] }
    };
    var n = niches[inp.niche] || niches.perfumes;
    var d = dialects[inp.dialect] || dialects.saudi_gulf;
    var isAr = (lang === 'ar');
    var product = (inp.product_name || '').trim() || (isAr ? n.ar : n.en);
    var pain = isAr ? n.painAr : n.painEn;
    var nicheName = isAr ? n.ar : n.en;
    function fill(t) { return t.split('{pain}').join(pain).split('{product}').join(product).split('{niche}').join(nicheName); }
    var hooks = (isAr ? d.hooksAr : d.hooksEn).map(fill);
    return {
      metrics: [
        { label: isAr ? 'عدد الخطافات المقترحة' : 'Generated Hooks Count', val: hooks.length + ' hooks' },
        { label: isAr ? 'المجال واللهجة' : 'Niche & Dialect', val: (isAr ? n.ar : n.en) + ' · ' + (isAr ? d.ar : d.en) },
        { label: isAr ? 'مدة الثواني الثلاث الأولى' : 'First 3-Second Retention', val: isAr ? 'خطاف ألم مباشر' : 'Direct Pain Hook' }
      ],
      breakdown: [
        { label: isAr ? 'خيارات الخطاف 1-2' : 'Hook Options 1-2', val: '1) ' + hooks[0] + '  2) ' + hooks[1] },
        { label: isAr ? 'خيارات الخطاف 3-4' : 'Hook Options 3-4', val: '3) ' + hooks[2] + '  4) ' + hooks[3] },
        { label: isAr ? 'الحركة البصرية أثناء الخطاف' : 'Visual Action Cue', val: isAr ? n.cueAr : n.cueEn },
        { label: isAr ? 'دعوة الإجراء الختامية' : 'Closing Call to Action', val: isAr ? d.cta : d.ctaEn }
      ],
      alert: {
        type: 'success',
        title: isAr ? 'خطافات مقترحة للتجربة والقياس' : 'Suggested hooks to test and measure',
        text: isAr ? ('خطافات مكتوبة بلهجة ' + d.ar + ' لمجال ' + n.ar + ' حول ' + product + '. انطق أول جملة فوراً مع الحركة البصرية المقترحة.') : ('Hooks written in ' + d.en + ' dialect for ' + n.en + ' around ' + product + '. Deliver the first line immediately with the visual cue.')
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

    // Update table breakdown rows (dynamic: create missing rows)
    if (res.breakdown) {
      var firstLbl = document.getElementById('table-lbl-0');
      if (firstLbl && firstLbl.parentNode) {
        var tbody = (firstLbl.closest ? firstLbl.closest('tbody') : null) || (firstLbl.parentNode && firstLbl.parentNode.parentNode);
        for (var r = 0; r < res.breakdown.length; r++) {
          if (!document.getElementById('table-lbl-' + r)) {
            var tr = document.createElement('tr');
            tr.innerHTML = '<td style="font-weight:600;" id="table-lbl-' + r + '"></td><td style="text-align:end;font-weight:700;" id="table-val-' + r + '">--</td>';
            tbody.appendChild(tr);
          }
        }
        for (var r2 = res.breakdown.length; document.getElementById('table-lbl-' + r2); r2++) {
          var row = document.getElementById('table-lbl-' + r2).parentNode;
          row.style.display = 'none';
        }
        for (var r3 = 0; r3 < res.breakdown.length; r3++) {
          document.getElementById('table-lbl-' + r3).parentNode.style.display = '';
        }
      }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مولد خطافات وبدايات الفيديو الإعلاني للمتاجر والخدمات المحلية في مصر والخليج' + ' (' + APP_ID + ') ===\n\n';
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
