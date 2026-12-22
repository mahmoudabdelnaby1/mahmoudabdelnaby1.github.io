/**
 * APP-037: MENA SMS Opt-Out Compliance Tag & Sender ID Formatter
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-037';
  var outputsList = ["Sender ID Validity Check (Max 11 chars, no special symbols, alphanumeric rules)", "Mandatory Opt-Out Footer Code Snippet (Arabic & English)", "Regulatory Compliance Checklist", "Clean Formatted Ready-to-Send Template"];
  var defaultValues = {"jurisdiction":"saudi_cst","sender_id":"BRANDNAME","opt_out_code":"500123"};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = parseFloat(String(el.value).replace(/,/g, '').replace(/[^0-9.\-]/g, '')) || 0;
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
    var isAr=(lang==='ar'), sender=String(inp.sender_id||'').trim(), code=String(inp.opt_out_code||'').trim();
    var rules={saudi_cst:{auth:isAr?'هيئة الاتصالات السعودية CST':'Saudi CST/CITC',ar:'لإلغاء الاشتراك أرسل ق إلى ',en:'To unsubscribe send STOP to '},
      egypt_ntra:{auth:isAr?'الجهاز القومي لتنظيم الاتصالات NTRA':'Egypt NTRA',ar:'للإلغاء أرسل قف إلى ',en:'To unsubscribe send STOP to '},
      uae_tdra:{auth:isAr?'هيئة تنظيم الاتصالات TDRA':'UAE TDRA',ar:'لإلغاء الاشتراك أرسل STOP إلى ',en:'To unsubscribe send STOP to '}};
    var rule=rules[inp.jurisdiction]||rules.saudi_cst, valid=/^[A-Za-z0-9]{1,11}$/.test(sender);
    var footerAr=code?rule.ar+code:(isAr?'أدخل كود إلغاء الاشتراك':'Enter opt-out code'), footerEn=code?rule.en+code:'Enter opt-out code';
    var template=(isAr?'[نص رسالتك التسويقية]':'[Your campaign message]')+'\n'+(isAr?footerAr:footerEn);
    var segments=Math.max(1,Math.ceil(template.length/67));
    return {metrics:[{label:isAr?'صلاحية اسم المرسل':'Sender ID Validity',val:valid?(isAr?'صالح':'Valid'):(isAr?'غير صالح':'Invalid')},
      {label:isAr?'طول اسم المرسل':'Sender ID Length',val:sender.length+' / 11'},
      {label:isAr?'أجزاء قالب الرسالة':'Template Segments',val:segments+' segments'}],
    breakdown:[{label:isAr?'قالب رسالة نظامي جاهز':'Compliant Message Template',val:(sender||'BRANDNAME')+': '+template},
      {label:isAr?'صيغة إلغاء الاشتراك (عربي)':'Opt-Out Footer (Arabic)',val:footerAr},
      {label:isAr?'صيغة إلغاء الاشتراك (إنجليزي)':'Opt-Out Footer (English)',val:footerEn},
      {label:isAr?'الهيئة التنظيمية':'Telecom Authority',val:rule.auth+' — '+(valid?(isAr?'اسم المرسل مطابق: حروف وأرقام حتى 11 خانة':'Sender ID compliant: alphanumeric, max 11 chars'):(isAr?'اسم المرسل يجب أن يكون حروفًا وأرقامًا فقط حتى 11 خانة وبدون مسافات':'Sender ID must be alphanumeric only, max 11 chars, no spaces'))}],
    alert:{type:valid?'success':'warning',title:isAr?'تنسيق إلغاء اشتراك نظامي':'Compliant Opt-Out Format',
      text:isAr?'ضمّن سطر إلغاء الاشتراك في كل رسالة تسويقية وسجّل اسم المرسل لدى المشغل لتفادي إيقافه.':'Include the opt-out line in every marketing SMS and register the Sender ID with your operator to avoid suspension.'}};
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'أداة تنسيق اسم المرسل وشروط عدم الاشتراك للرسائل الترويجية حسب هيئات الاتصالات' + ' (' + APP_ID + ') ===\n\n';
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
