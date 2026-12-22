/**
 * APP-040: WhatsApp Customer Satisfaction (CSAT) Survey Link Builder
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-040';
  var outputsList = ["Ready-to-Paste WhatsApp Message Template with Clickable Rating Links", "5 Distinct Pre-Encoded Rating URLs (⭐ to ⭐⭐⭐⭐⭐)", "Interactive HTML Email/SMS Rating Widget Code", "Survey Response Analysis Framework"];
  var defaultValues = {"support_phone_number": "966501234567", "brand_name": "متجر النخبة", "survey_type": "stars_1_5"};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = parseFloat(String(el.value).replace(/[^0-9.\-]/g, '')) || 0;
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
    var scales = {
      stars_1_5: { ar: 'نجوم من 1 إلى 5', en: '1-5 Stars', rate: '~35%', linesAr: ['⭐ 5 - تجربة ممتازة وسريعة', '⭐ 4 - جيدة جداً', '⭐ 3 - مقبولة', '⭐ 2 - تحتاج تحسين', '⭐ 1 - واجهت مشكلة'], linesEn: ['⭐ 5 - Excellent and fast', '⭐ 4 - Very good', '⭐ 3 - Acceptable', '⭐ 2 - Needs improvement', '⭐ 1 - I had a problem'] },
      nps_0_10: { ar: 'مؤشر التوصية NPS من 0 إلى 10', en: 'NPS 0-10', rate: '~28%', linesAr: ['من 9 إلى 10 - سأوصي بكم بقوة', 'من 7 إلى 8 - راضٍ بشكل عام', 'من 0 إلى 6 - غير راضٍ'], linesEn: ['9-10 - I would strongly recommend you', '7-8 - Generally satisfied', '0-6 - Not satisfied'] },
      thumbs_up_down: { ar: 'إعجاب أو عدم إعجاب', en: 'Thumbs Up / Down', rate: '~45%', linesAr: ['👍 تجربة رائعة', '👎 تحتاج تحسين'], linesEn: ['👍 Great experience', '👎 Needs improvement'] }
    };
    var scale = scales[inp.survey_type] || scales.stars_1_5;
    var phone = String(inp.support_phone_number || '').replace(/\D/g, '') || '966501234567';
    var brand = (inp.brand_name || '').trim() || 'متجرنا';
    var isAr = (lang === 'ar');
    var lines = isAr ? scale.linesAr : scale.linesEn;
    var msg = (isAr ? ('شكراً لتعاملك مع ' + brand + ' 🌸\nنسعد بتقييم تجربتك معنا:\n\n') : ('Thank you for shopping with ' + brand + ' 🌸\nWe would love your rating:\n\n')) +
      lines.join('\n') +
      (isAr ? '\n\nيرجى الرد بتقييمك وملاحظاتك. رأيك يهمنا جداً!' : '\n\nPlease reply with your rating and notes. Your opinion matters!');
    var surveyUrl = 'https://wa.me/' + phone + '?text=' + encodeURIComponent(msg);
    return {
      metrics: [
        { label: isAr ? 'رابط الاستبيان المولد' : 'Survey Direct Link', val: surveyUrl.substring(0, 42) + '...' },
        { label: isAr ? 'العلامة ومقياس التقييم' : 'Brand & Rating Scale', val: brand + ' · ' + (isAr ? scale.ar : scale.en) },
        { label: isAr ? 'معدل الاستجابة المتوقع' : 'Expected Response Rate', val: scale.rate + ' (via WhatsApp)' }
      ],
      breakdown: [
        { label: isAr ? 'رابط استبيان الرضا المباشر' : 'Full WhatsApp CSAT URL', val: surveyUrl },
        { label: isAr ? 'نص رسالة الاستبيان التلقائية' : 'Prefilled Rating Message', val: msg },
        { label: isAr ? 'مقياس التقييم المعتمد' : 'Rating Metric Scale', val: isAr ? scale.ar : scale.en },
        { label: isAr ? 'رقم واتساب خدمة العملاء' : 'Support WhatsApp Number', val: phone }
      ],
      alert: {
        type: 'success',
        title: isAr ? 'استبيان رضا بنقرة واحدة عبر واتساب' : '1-Click WhatsApp CSAT Ready',
        text: isAr ? ('الرابط يرسل استبيان ' + brand + ' بمقياس ' + scale.ar + ' إلى رقم ' + phone + '، بمعدل استجابة متوقع ' + scale.rate + '.') : ('The link sends the ' + brand + ' survey on the ' + scale.en + ' scale to ' + phone + ', with an expected response rate of ' + scale.rate + '.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'منشئ روابط استبيان رضا العملاء عبر الواتساب بروابط تقييم بنقرة واحدة' + ' (' + APP_ID + ') ===\n\n';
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
