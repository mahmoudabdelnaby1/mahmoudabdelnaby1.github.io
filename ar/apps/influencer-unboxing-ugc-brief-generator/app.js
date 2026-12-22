/**
 * APP-059: Influencer Unboxing & UGC Brief Generator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-059';
  var outputsList = ["Structured Scene-by-Scene Filming Brief (Beat 1: Hook, Beat 2: Unboxing/Demo, Beat 3: Result & CTA)", "Lighting, Audio & Technical Requirements (Vertical 9:16, Clean Natural Lighting, Lapel Mic)", "Non-Negotiable Do's & Don'ts Checklist (e.g. No competitor packaging in frame)", "Printable / PDF-Ready Creator Agreement Page"];
  var defaultValues = {"product_name": "سيروم الهيالورونيك المرطب", "three_key_benefits": "ترطيب عميق 24 ساعة، امتصاص فوري بدون لمعان، مناسب للبشرة الحساسة في حرارة الصيف", "promo_code_and_cta": "استخدم كود GLOW20 لخصم 20% من رابط المتجر في البايو", "filming_style": "unboxing_first_impression"};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = parseFloat(el.value) || 0;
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
    function str(v,d){var s=String(v==null?'':v).trim();return s?s:d;}
    var isAr = (lang === 'ar');
    var prod = str(inp.product_name, isAr ? 'اسم المنتج' : 'the product');
    var benefitsRaw = str(inp.three_key_benefits, '');
    var promo = str(inp.promo_code_and_cta, '');
    var style = inp.filming_style || 'unboxing_first_impression';
    var benefits = benefitsRaw.split(/[،,\n;؛]+/).map(function(b){return b.trim();}).filter(function(b){return b.length>0;});
    var styles = {
      unboxing_first_impression: {en:'Unboxing & First Impression', ar:'فتح الصندوق والانطباع الأول', hookEn:'Open the parcel on camera and show your genuine first reaction to ' + prod + ' within 3 seconds.', hookAr:'افتح الطرد أمام الكاميرا وأظهر انطباعك الأول الحقيقي عن ' + prod + ' خلال 3 ثوانٍ.', flowEn:'Unbox -> first touch/texture test -> one benefit per scene -> CTA.', flowAr:'فتح الصندوق -> تجربة القوام -> فائدة واحدة في كل مشهد -> الدعوة للإجراء.'},
      problem_solution_demo: {en:'Problem-Solution Demo', ar:'عرض المشكلة والحل', hookEn:'Start with the everyday problem your audience knows, then introduce ' + prod + ' as the fix.', hookAr:'ابدأ بالمشكلة اليومية التي يعرفها جمهورك، ثم قدّم ' + prod + ' كحل لها.', flowEn:'Problem close-up -> apply ' + prod + ' live -> visible before/after -> CTA.', flowAr:'لقطة قريبة للمشكلة -> استخدام ' + prod + ' مباشرة -> قبل وبعد واضح -> الدعوة للإجراء.'},
      three_reasons_why: {en:'3 Reasons Why', ar:'3 أسباب للاختيار', hookEn:'Open with: "3 reasons I switched to ' + prod + '" and count them on your fingers.', hookAr:'ابدأ بجملة: «3 أسباب خلتني أستخدم ' + prod + '» وعدّها على أصابعك.', flowEn:'Reason 1 -> Reason 2 -> Reason 3 (one benefit each) -> CTA.', flowAr:'السبب الأول -> الثاني -> الثالث (فائدة في كل سبب) -> الدعوة للإجراء.'}
    };
    var st = styles[style] || styles.unboxing_first_impression;
    var benefitLines = benefits.length ? benefits.map(function(b,i){return '   ' + (i+1) + '. ' + b;}).join('\n') : (isAr ? '   • اذكر أهم 3 مزايا للمنتج' : '   • Mention the top 3 product benefits');
    var brief = isAr ?
      ('📋 دليل تصوير المحتوى الإعلاني المعتمد (UGC Brief)\n\n1. المنتج: ' + prod + '\n2. نمط التصوير: ' + st.ar + '\n3. الثواني الثلاث الأولى (Hook): ' + st.hookAr + '\n4. تسلسل المشاهد: ' + st.flowAr + '\n5. النقاط الإلزامية التي يجب ذكرها:\n' + benefitLines + '\n6. المحاذير: تجنب أي وعود علاجية أو مقارنات مباشرة بالمنافسين بالاسم، واذكر أن المحتوى إعلاني.\n7. الختام والدعوة للإجراء (CTA): ' + (promo || 'وجّه المتابعين لرابط المتجر في البايو') + '\n8. إرسال المسودة للمراجعة قبل النشر.') :
      ('📋 Creator UGC Brief\n\n1. Product: ' + prod + '\n2. Format: ' + st.en + '\n3. First 3 seconds (Hook): ' + st.hookEn + '\n4. Scene flow: ' + st.flowEn + '\n5. Must-mention benefits:\n' + benefitLines + '\n6. Guardrails: no medical/curative claims, no naming competitors, disclose the ad clearly.\n7. Closing CTA: ' + (promo || 'Send followers to the store link in bio') + '\n8. Send the draft for review before publishing.');
    var filled = 1 + (benefits.length >= 3 ? 1 : (benefits.length > 0 ? 0.5 : 0)) + (promo ? 1 : 0) + 1;
    var readiness = Math.round(filled / 4 * 100);
    return {
      metrics: [
        { label: isAr ? 'طول الدليل الإرشادي' : 'Brief Word Count', val: brief.split(/\s+/).length + ' words' },
        { label: isAr ? 'جاهزية البريف' : 'Brief Readiness', val: readiness + '%' },
        { label: isAr ? 'نمط التصوير' : 'Filming Format', val: isAr ? st.ar : st.en }
      ],
      breakdown: [
        { label: isAr ? 'نص الدليل الإرشادي الكامل' : 'Complete Creator Briefing Document', val: brief },
        { label: isAr ? 'المنتج ونمط التصوير' : 'Product & Format', val: prod + ' — ' + (isAr ? st.ar : st.en) },
        { label: isAr ? 'المزايا التسويقية المركزة' : 'Core Selling Angles', val: benefits.length ? benefits.join(' • ') : (isAr ? 'لم تُدخل مزايا بعد' : 'No benefits entered yet') },
        { label: isAr ? 'كود الخصم والدعوة للإجراء' : 'Promo Code & CTA', val: promo || (isAr ? 'لم يُدخل كود أو تعليمات رابط بعد' : 'No code/link instructions entered yet') }
      ],
      alert: { type: readiness >= 100 ? 'success' : 'warning', title: isAr ? 'بريف تصوير احترافي يمنع الأخطاء' : 'Comprehensive Creator Brief Ready',
        text: isAr ? 'إرسال بريف محدد وواضح يضمن التزام المؤثر بالرسالة التسويقية ويجنبك إعادة التصوير أو مخالفة اللوائح.' : 'A specific brief keeps the creator on-message and avoids reshoots and compliance issues.' }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مولد بريف وتعليمات تصوير فيديوهات تجربة المنتجات والمحتوى المنشأ UGC' + ' (' + APP_ID + ') ===\n\n';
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
