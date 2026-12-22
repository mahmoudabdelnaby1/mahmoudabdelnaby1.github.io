/**
 * APP-055: Influencer Campaign Deliverables Contract Checklist for MENA
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-055';
  var outputsList = ["Customized Influencer Term Sheet Checklist (Bilingual Arabic/English)", "Mandatory Regulatory Compliance Clauses (Mawthoq license number display)", "Payment Milestone Protection Schedule (50% upfront / 50% post-delivery)", "Printable / Copyable Contract Addendum Format"];
  var defaultValues = {"jurisdiction": "ksa_gcam", "paid_ad_whitelisting_rights": "yes", "content_retention_days": 30, "competitor_exclusivity_days": 60};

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
    function num(v,d){var n=parseFloat(String(v==null?'':v).replace(/,/g,'').replace(/[^0-9.\-]/g,''));return isFinite(n)?n:d;}
    var isAr = (lang === 'ar');
    var jur = inp.jurisdiction || 'ksa_gcam';
    var whitelist = (inp.paid_ad_whitelisting_rights === 'yes');
    var retention = Math.max(0, Math.round(num(inp.content_retention_days, 30)));
    var exclusivity = Math.max(0, Math.round(num(inp.competitor_exclusivity_days, 60)));
    var jurisdictions = {
      ksa_gcam: {name:{en:'Saudi Arabia (GCAM / Mawthoq)',ar:'السعودية (موثوق)'}, clause:{en:'Creator must hold a Mawthoq license and show the license number in the ad post; VAT TRN on the invoice.', ar:'إلزام المؤثر بترخيص موثوق وإظهار رقم الترخيص في المنشور الإعلاني، مع الرقم الضريبي في الفاتورة.'}},
      uae_nmc: {name:{en:'UAE (National Media Council)',ar:'الإمارات (المجلس الوطني للإعلام)'}, clause:{en:'Creator must hold the UAE media/advertising license and mark every paid post with a clear #ad disclosure.', ar:'إلزام المؤثر برخصة الإعلان الإماراتية ووضع وسم #إعلان واضحاً في كل منشور مدفوع.'}},
      egypt_cpa: {name:{en:'Egypt (Consumer Protection)',ar:'مصر (حماية المستهلك)'}, clause:{en:'Prices, return policy and seller identity must be disclosed per Egyptian consumer protection rules, with an official invoice.', ar:'الإفصاح عن الأسعار وسياسة الاسترجاع وهوية البائع وفق قواعد حماية المستهلك المصرية مع فاتورة رسمية.'}}
    };
    var j = jurisdictions[jur] || jurisdictions.ksa_gcam;
    var clauses = [
      { label: isAr ? 'الترخيص والامتثال المحلي' : 'Local Licensing & Compliance', val: isAr ? j.clause.ar : j.clause.en },
      { label: isAr ? 'حقوق الإعلانات الممولة وبقاء المنشور' : 'Whitelisting Rights & Feed Retention', val: whitelist ? (isAr ? 'الموافقة على تزويد المتجر بكود Spark Ads / Partnership لتشغيل إعلانات، مع بقاء المنشور على الحساب ' + retention + ' يوماً على الأقل.' : 'Creator provides Spark Ads / Partnership code for paid ads; post stays on feed at least ' + retention + ' days.') : (isAr ? 'مقتصر على النشر الطبيعي دون إعلانات ممولة، مع بقاء المنشور على الحساب ' + retention + ' يوماً على الأقل.' : 'Organic post only, no paid ads; post stays on feed at least ' + retention + ' days.') },
      { label: isAr ? 'شرط عدم الترويج للمنافسين (Exclusivity)' : 'Competitor Exclusivity', val: isAr ? 'حظر الإعلان لأي علامة تجارية منافسة في نفس القطاع لمدة ' + exclusivity + ' يوماً من تاريخ النشر.' : 'No advertising for competing brands in the same category for ' + exclusivity + ' days from posting.' },
      { label: isAr ? 'معايير تسليم الإحصائيات الموثقة' : 'Verified Analytics Delivery', val: isAr ? 'إلزام المؤثر بإرسال لقطة شاشة لإحصائيات المشاهدات والتفاعل بعد 24 ساعة و7 أيام من النشر.' : 'Creator sends screenshot analytics at 24 hours and 7 days after posting.' }
    ];
    return {
      metrics: [
        { label: isAr ? 'الاختصاص القضائي' : 'Governing Jurisdiction', val: isAr ? j.name.ar : j.name.en },
        { label: isAr ? 'حق تشغيل الإعلانات الممولة' : 'Ad Whitelisting Rights', val: whitelist ? (isAr ? 'مشمول ومفعل' : 'Included') : (isAr ? 'غير مشمول' : 'Excluded') },
        { label: isAr ? 'فترة الحصرية ضد المنافسين' : 'Competitor Exclusivity Window', val: exclusivity + ' ' + (isAr ? 'يوماً' : 'days') }
      ],
      breakdown: clauses,
      alert: { type: 'success', title: isAr ? 'عقد تعاون نظامي يحمي حقوق الطرفين' : 'Legally Binding Creator Agreement',
        text: isAr ? 'تحديد الترخيص المحلي وحقوق الإعلانات الممولة وفترة بقاء المنشور (' + retention + ' يوماً) يحمي حقوقك التعاقدية دون ضمان عائد.' : 'Locking local licensing, whitelisting rights and the ' + retention + '-day feed retention protects contractual rights without guaranteeing return.' }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'قائمة فحص بنود العقود وحقوق استخدام المواد الإعلانية مع المؤثرين' + ' (' + APP_ID + ') ===\n\n';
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
