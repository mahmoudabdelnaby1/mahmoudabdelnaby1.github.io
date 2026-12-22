/**
 * APP-021: Arabic SEO Slug & Clean Permalinks Converter
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-021';
  var outputsList = ["Clean Normalized SEO Slug", "Full Canonical URL Preview", "Percent-Encoded Length Comparison", "Character & Byte Count Verification"];
  var defaultValues = {"arabic_title": "أفضل 10 استراتيجيات لزيادة مبيعات المتاجر الإلكترونية في السعودية 2026", "mode": "arabic", "remove_arabic_stop_words": "yes"};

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
    var rawTitle = inp.arabic_title || '';
    var mode = inp.mode || 'arabic';
    var rmStop = (inp.remove_arabic_stop_words === 'yes');

    // 1. Strip Tashkeel
    var clean = rawTitle.replace(/[\u064B-\u065F\u0670\u0640]/g, '');
    clean = clean.replace(/[٠-٩]/g, function (d) { return String(d.charCodeAt(0) - 0x0660); })
                 .replace(/[۰-۹]/g, function (d) { return String(d.charCodeAt(0) - 0x06F0); });
    // Normalize Alef, Yaa, Taa Marbuta
    clean = clean.replace(/[إأآا]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي');
    // Remove non-alphanumeric except spaces
    clean = clean.replace(/_/g, ' ').replace(/[^\w\s\u0600-\u06FF-]/g, ' ');

    var words = clean.trim().split(/\s+/).filter(function (w) { return w.length > 0; });
    var stopWords = ['في', 'من', 'الي', 'علي', 'عن', 'مع', 'هذا', 'هذه', 'ان', 'او', 'ثم', 'حتي', 'كل', 'ذلك', 'كان'];

    if (rmStop) {
      words = words.filter(function(w) { return stopWords.indexOf(w) === -1 && w.length > 0; });
    }

    var slug = '';
    if (mode === 'arabic') {
      slug = words.join('-').toLowerCase();
    } else {
      // Basic transliteration
      var map = { 'ا':'a', 'ب':'b', 'ت':'t', 'ث':'th', 'ج':'j', 'ح':'h', 'خ':'kh', 'د':'d', 'ذ':'th', 'ر':'r', 'ز':'z', 'س':'s', 'ش':'sh', 'ص':'s', 'ض':'d', 'ط':'t', 'ظ':'z', 'ع':'3', 'غ':'gh', 'ف':'f', 'ق':'q', 'ك':'k', 'ل':'l', 'م':'m', 'ن':'n', 'ه':'h', 'و':'w', 'ي':'y', 'ؤ':'w', 'ئ':'y', 'ء':'', 'ة':'h' };
      slug = words.map(function(w) {
        return w.split('').map(function(ch) { return map[ch] || ch; }).join('');
      }).join('-').toLowerCase();
    }
    slug = slug.replace(/--+/g, '-').replace(/^-|-$/g, '');

    var encoded = slug ? encodeURIComponent(slug) : '';
    var utf8Bytes = 0;
    for (var bi = 0; bi < slug.length; bi++) { var bc = slug.charCodeAt(bi); utf8Bytes += bc < 0x80 ? 1 : bc < 0x800 ? 2 : (bc >= 0xD800 && bc <= 0xDBFF) ? 4 : 3; if (bc >= 0xD800 && bc <= 0xDBFF) bi++; }
    var isAr = (lang === 'ar');
    var emptySlug = !slug;

    return {
      metrics: [
        { label: isAr ? 'الرابط الدائم المولد (Slug)' : 'Generated Clean Slug', val: slug || (isAr ? '(فارغ)' : '(empty)') },
        { label: isAr ? 'طول الرابط (حرف)' : 'Character Length', val: slug.length + ' chars' },
        { label: isAr ? 'حجم الرابط بترميز UTF-8' : 'UTF-8 Byte Size', val: utf8Bytes + ' bytes' }
      ],
      breakdown: [
        { label: isAr ? 'السلاج النظيف المعياري' : 'Clean Normalized SEO Slug', val: slug || (isAr ? '(فارغ — أدخل عنوانًا)' : '(empty — enter a title)') },
        { label: isAr ? 'معاينة الرابط الكامل' : 'Full Canonical URL Preview', val: emptySlug ? (isAr ? '(لا يوجد رابط بعد)' : '(no URL yet)') : 'https://example.com/blog/' + slug },
        { label: isAr ? 'المقارنة مع الرابط المشفر' : 'Percent-Encoded Length', val: emptySlug ? (isAr ? '(فارغ)' : '(empty)') : encoded.substring(0, 45) + (encoded.length > 45 ? '...' : '') + ' (' + encoded.length + ' chars · ' + utf8Bytes + ' UTF-8 bytes)' },
        { label: isAr ? 'عدد الكلمات الفعالة بعد الفلترة' : 'Filtered Keyword Count', val: words.length + ' ' + (isAr?'كلمات':'words') }
      ],
      alert: {
        type: (!emptySlug && slug.length <= 65) ? 'success' : 'warning',
        title: emptySlug ? (isAr ? 'لا يوجد سلاج بعد' : 'No Slug Yet') : slug.length <= 65 ? (isAr ? 'رابط مقروء ضمن الطول المفضل' : 'Readable Slug Within Preferred Length') : (isAr ? 'الرابط طويل نسبيًا' : 'Slug Is Rather Long'),
        text: emptySlug ? (isAr ? 'العنوان فارغ أو كله كلمات محذوفة/رموز، فلا يوجد ما يمكن تحويله إلى رابط.' : 'The title is empty or only stop words/symbols, so there is nothing to convert into a slug.') : slug.length <= 65 ? (mode === 'arabic' ? (isAr ? 'رابط عربي مقروء للمستخدم؛ عند النسخ قد تحوّله بعض المتصفحات والمنصات إلى الصيغة المشفرة (%D9) تلقائيًا، وهذا طبيعي.' : 'Readable Arabic slug; some browsers/platforms convert it to the percent-encoded (%D9) form when copied, which is normal.') : (isAr ? 'رابط بحروف إنجليزية مفصول بشرطات، آمن للنسخ كما هو.' : 'Latin-letter hyphenated slug, safe to copy as-is.')) : (isAr ? 'الرابط طويل نسبياً (أكثر من 65 حرفاً). يُفضل تقصيره لتركيز الكلمات المفتاحية.' : 'The slug is rather long (over 65 chars). Shorten it to focus the keywords.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'محول الروابط الدائمة للغة العربية ومولد سلاج SEO بدون رموز مشفرة' + ' (' + APP_ID + ') ===\n\n';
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
