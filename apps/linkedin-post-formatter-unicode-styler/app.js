/**
 * APP-050: LinkedIn Post Formatter with Unicode Bold/Italic & Bullet Styler
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-050';
  var outputsList = ["Formatted Unicode Post Ready to Paste", "Live Interactive LinkedIn Mobile Feed Preview", "Screen-Reader Accessibility Warning & Safety Check", "Character & Hashtag Counter"];
  var defaultValues = {"post_text": "التسويق الرقمي ليس مجرد إعلانات ممولة. التسويق هو فهم عميق لسلوك العميل وتقديم قيمة حقيقية. إليك 3 نصائح لبناء علامة تجارية قوية في 2026: 1. ركز على بناء الثقة وليس البيع اللحظي فقط. 2. اهتم بتجربة العميل بعد الشراء. 3. اجعل رسالتك واضحة وخالية من التعقيد. ما رأيك في هذه المعادلة؟", "styling_style": "bold_headers"};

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
    var raw = str(inp.post_text, '');
    var style = inp.styling_style || 'bold_headers';
    function mapUnicode(text, upper, lower, digit) {
      return text.split('').map(function(ch) {
        var c = ch.charCodeAt(0);
        if (c >= 65 && c <= 90) return String.fromCodePoint(upper + c - 65);
        if (c >= 97 && c <= 122) return String.fromCodePoint(lower + c - 97);
        if (c >= 48 && c <= 57) return String.fromCodePoint(digit + c - 48);
        return ch;
      }).join('');
    }
    var lines = raw.split(/[\r\n]+/).map(function(l){return l.trim();}).filter(function(l){return l.length>0;});
    if (lines.length <= 1 && raw) lines = raw.replace(/([.!؟?])\s+/g, '$1\n').split('\n').map(function(l){return l.trim();}).filter(function(l){return l.length>0;});
    var styleNames = {bold_headers:{en:'Bold Headers',ar:'عناوين عريضة'},sans_serif_bold:{en:'Sans-Serif Bold',ar:'عريض بدون زوائد'},monospace:{en:'Monospace',ar:'أحادي المسافة'},bullet_list_clean:{en:'Bullet List Clean',ar:'قائمة نقطية نظيفة'}};
    // Unicode mathematical alphabets exist for Latin letters/digits only;
    // Arabic script has no such variants, so Arabic lines get a distinct
    // decorative framing per style instead of being left unchanged.
    var hasArabic = /[\u0600-\u06FF]/.test(raw);
    var formatted;
    if (style === 'sans_serif_bold') formatted = lines.map(function(l){return '✦ ' + mapUnicode(l, 0x1D5D4, 0x1D5EE, 0x1D7EC) + ' ✦';}).join('\n\n');
    else if (style === 'monospace') formatted = lines.map(function(l){return '「 ' + mapUnicode(l, 0x1D670, 0x1D68A, 0x1D7F6) + ' 」';}).join('\n- - - - -\n');
    else if (style === 'bullet_list_clean') formatted = lines.map(function(l,i){ var clean = l.replace(/^(\d+)[.)]\s*/, '').replace(/^[-•🔹]\s*/, ''); return i === 0 ? '📌 ' + clean : '• ' + clean; }).join('\n\n');
    else formatted = lines.map(function(l,i){ var isHeader = i === 0 || /[:：]$/.test(l) || l.length <= 45; return isHeader ? '【 ' + mapUnicode(l, 0x1D400, 0x1D41A, 0x1D7CE) + ' 】' : l.replace(/^(\d+)[.)]\s*/, '🔹 '); }).join('\n\n');
    var styleNote = hasArabic
      ? (isAr ? 'ملحوظة: حروف Unicode العريضة متاحة للحروف اللاتينية والأرقام فقط، لذا تُنسَّق الأسطر العربية بإطارات وفواصل زخرفية تختلف حسب الأسلوب.' : 'Note: Unicode bold alphabets cover Latin letters/digits only, so Arabic lines are styled with decorative framing/dividers that differ per style.')
      : (isAr ? 'تم تحويل الحروف اللاتينية والأرقام إلى أشكال Unicode حسب الأسلوب.' : 'Latin letters/digits were converted to Unicode variants for this style.');
    var words = raw ? raw.split(/\s+/).filter(function(w){return w.length>0;}).length : 0;
    var st = styleNames[style] || styleNames.bold_headers;
    return {
      metrics: [
        { label: isAr ? 'عدد الأسطر والفقرات' : 'Paragraph Count', val: lines.length + ' blocks' },
        { label: isAr ? 'عدد الكلمات' : 'Word Count', val: words + ' words' },
        { label: isAr ? 'نمط التنسيق' : 'Formatting Style', val: isAr ? st.ar : st.en }
      ],
      breakdown: [
        { label: isAr ? 'المنشور المنسق النهائي للينكد إن' : 'Formatted LinkedIn Post Output', val: formatted || (isAr ? 'اكتب نص المنشور أولاً' : 'Enter your post text first') },
        { label: isAr ? 'الأسلوب المتبع' : 'Formatting Style Applied', val: (isAr ? st.ar : st.en) + ' — ' + lines.length + ' blocks, ' + words + ' words. ' + styleNote },
        { label: isAr ? 'سهولة التصفح على الموبايل' : 'Mobile Skimmability', val: lines.length >= 3 ? (isAr ? 'ممتاز: فقرات قصيرة منفصلة' : 'High: short separated blocks') : (isAr ? 'متوسطة: قسّم النص لفقرات أقصر' : 'Medium: split into shorter blocks') },
        { label: isAr ? 'طول المنشور النهائي' : 'Final Post Length', val: formatted.length + ' characters' }
      ],
      alert: { type: raw ? 'success' : 'warning', title: isAr ? 'منشور لينكد إن جاهز للنشر المباشر' : 'LinkedIn Post Formatted',
        text: isAr ? 'تنسيق الفقرات القصيرة والفواصل المريحة يرفع نسبة إكمال القراءة والتفاعل على لينكد إن.' : 'Short spaced paragraphs improve mobile feed readability and comments.' }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'منسق منشورات لينكد إن العربية بالأشكال والرموز التعبيرية والتعداد النقطي' + ' (' + APP_ID + ') ===\n\n';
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
