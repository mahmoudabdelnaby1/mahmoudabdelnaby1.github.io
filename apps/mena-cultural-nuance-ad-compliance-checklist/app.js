/**
 * APP-047: Egyptian & Gulf Cultural Nuance & Taboo Content Checklist
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-047';
  var outputsList = ["Regulatory Risk Score (Low / Moderate / High Risk)", "Jurisdiction-Specific Mandatory Disclosures (e.g. Ministry of Commerce permit for raffles)", "Flagged Potential Cultural / Religious Sensitivities", "Actionable Pre-Launch Compliance Checklist"];
  var defaultValues = {"target_market": "saudi_arabia", "campaign_type": "health_beauty", "creative_elements": "إعلان ترويجي لمنتجات تجميل وعناية بالبشرة يبرز نتائج سريعة خلال 3 أيام مع خصم خاص"};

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
    var market = inp.target_market || 'saudi_arabia';
    var type = inp.campaign_type || 'general_retail';
    var creative = str(inp.creative_elements, '');
    var marketChecks = {
      saudi_arabia: {name:{en:'Saudi Arabia',ar:'السعودية'}, items:[
        {en:'Mawthoq license for creators advertising in KSA', ar:'ترخيص موثوق للمؤثرين المعلنين داخل المملكة'},
        {en:'SFDA rules: no unproven medical or curative claims', ar:'ضوابط هيئة الغذاء والدواء: ممنوع الادعاءات الطبية غير المثبتة'},
        {en:'Prices shown VAT-inclusive (15%) with no misleading totals', ar:'ذكر الأسعار شاملة ضريبة القيمة المضافة 15% دون تضليل'}]},
      uae: {name:{en:'UAE',ar:'الإمارات'}, items:[
        {en:'National Media Council advertiser license for paid ads', ar:'رخصة الإعلان من المجلس الوطني للإعلام للإعلانات المدفوعة'},
        {en:'Clear #ad disclosure on every paid placement', ar:'وضع وسم #إعلان بشكل واضح في كل محتوى مدفوع'},
        {en:'Full price transparency including shipping and extra fees', ar:'توضيح السعر الكامل شاملاً الشحن والرسوم الإضافية'}]},
      egypt: {name:{en:'Egypt',ar:'مصر'}, items:[
        {en:'Consumer Protection Agency: clear return policy (14-30 days)', ar:'جهاز حماية المستهلك: إيضاح سياسة الاسترجاع 14-30 يوماً'},
        {en:'Final price in EGP including tax, with official invoice', ar:'السعر النهائي بالجنيه شامل الضريبة مع فاتورة رسمية'},
        {en:'No misleading discount or fake scarcity claims', ar:'حظر الخصومات الوهمية وادعاءات الندرة المضللة'}]},
      pan_arab: {name:{en:'Pan-Arab',ar:'عموم الدول العربية'}, items:[
        {en:'Apply the strictest market rule across all targeted countries', ar:'تطبيق القاعدة الأشد بين كل الدول المستهدفة'},
        {en:'Arabic copy reviewed per dialect; avoid locally offensive terms', ar:'مراجعة النص العربي حسب اللهجة وتجنب الألفاظ المسيئة محلياً'},
        {en:'Currency, tax and shipping terms stated per destination country', ar:'ذكر العملة والضريبة والشحن حسب دولة الوصول'}]}
    };
    var typeChecks = {
      discounts_competitions: {name:{en:'Discounts / Competitions',ar:'خصومات ومسابقات'}, item:{en:'Competition/discount terms, dates and winner selection published clearly', ar:'نشر شروط المسابقة أو الخصم والتواريخ وآلية اختيار الفائزين بوضوح'}},
      health_beauty: {name:{en:'Health / Beauty',ar:'صحة وتجميل'}, item:{en:'No before/after or guaranteed-result claims without approved evidence', ar:'ممنوع وعود النتائج المضمونة أو صور قبل وبعد دون دليل معتمد'}},
      finance: {name:{en:'Finance',ar:'تمويل وخدمات مالية'}, item:{en:'Licensed-entity disclosure and full cost/APR transparency required', ar:'الإفصاح عن الجهة المرخصة والتكلفة الكاملة ونسبة الفائدة بوضوح'}},
      general_retail: {name:{en:'General Retail',ar:'تجزئة عامة'}, item:{en:'Product specs, stock status and delivery time stated accurately', ar:'ذكر مواصفات المنتج وحالة المخزون ومدة التوصيل بدقة'}}
    };
    var mk = marketChecks[market] || marketChecks.saudi_arabia;
    var tp = typeChecks[type] || typeChecks.general_retail;
    var risky = ['guaranteed','cure','علاج نهائي','نتائج مضمونة','مضمون 100','free money','ربح مضمون','قبل وبعد','before and after'];
    var lower = creative.toLowerCase();
    var flags = risky.filter(function(w){ return lower.indexOf(w.toLowerCase()) >= 0; });
    var words = creative ? creative.split(/\s+/).filter(function(w){return w.length>0;}).length : 0;
    var checksText = mk.items.concat([tp.item]).map(function(c,i){ return (i+1) + '. ' + (isAr ? c.ar : c.en); }).join('\n');
    return {
      metrics: [
        { label: isAr ? 'عدد الاشتراطات التنظيمية' : 'Mandatory Regulations', val: (mk.items.length + 1) + ' checks' },
        { label: isAr ? 'السوق الرقابي' : 'Governing Jurisdiction', val: isAr ? mk.name.ar : mk.name.en },
        { label: isAr ? 'مخاطر نص الإعلان' : 'Creative Copy Risk', val: flags.length ? (isAr ? 'مرتفعة: عبارات تحتاج مراجعة' : 'High: phrases need review') : (isAr ? 'منخفضة' : 'Low') }
      ],
      breakdown: [
        { label: isAr ? 'قائمة الفحص للسوق ونوع الحملة' : 'Checklist for Market & Campaign Type', val: checksText },
        { label: isAr ? 'السوق ونوع الحملة' : 'Market & Campaign Type', val: (isAr ? mk.name.ar : mk.name.en) + ' — ' + (isAr ? tp.name.ar : tp.name.en) },
        { label: isAr ? 'فحص نص الإعلان' : 'Creative Copy Scan', val: words + (isAr ? ' كلمة تم فحصها' : ' words scanned') + (flags.length ? ((isAr ? ' · عبارات خطرة: ' : ' · flagged: ') + flags.join(', ')) : (isAr ? ' · لا عبارات خطرة مكتشفة' : ' · no risky phrases detected')) },
        { label: isAr ? 'نص الإعلان المدخل' : 'Entered Ad Copy', val: creative || (isAr ? 'لم يُدخل نص بعد' : 'No copy entered yet') }
      ],
      alert: { type: flags.length ? 'warning' : 'info', title: isAr ? 'قائمة الفحص النظامي قبل إطلاق الحملة' : 'Ad Regulatory Compliance Matrix',
        text: isAr ? 'مخالفة ضوابط الإعلانات في السعودية والإمارات تعرض الحساب الإعلاني للإيقاف الفوري وغرامات نظامية.' : 'Non-compliant ad copy risks immediate Meta/TikTok account suspension.' }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'قائمة فحص الملاءمة الثقافية والتوافق مع الضوابط الإعلانية في مصر والخليج' + ' (' + APP_ID + ') ===\n\n';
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
