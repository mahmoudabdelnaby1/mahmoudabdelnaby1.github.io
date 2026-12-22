/**
 * APP-042: Instagram & LinkedIn Carousel Slide Text Splitter & Formatter
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-042';
  var outputsList = ["Structured Carousel Slide Deck (Slide 1: Hook, Slides 2-7: Micro-Points, Slide 8: CTA)", "Visual Slide Preview Carousel with RTL Arabic Typography", "Per-Slide Word Count & Reading Time", "Copyable Slide-by-Slide Text or JSON for Canva/Figma"];
  var defaultValues = {"raw_article_text": "", "target_slide_count": 5, "max_words_per_slide": ""};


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
        inputs[el.id] = parseNum(el.value, 0);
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
    var text = String(inp.raw_article_text || '').trim();
    var usedSample = !text;
    if (!text) text = isAr ? 'التجارة الإلكترونية في الشرق الأوسط تشهد نمواً متسارعاً. اختر منتجاً يحل مشكلة حقيقية وله هامش ربح جيد. ركز على صفحات هبوط سريعة ومتجاوبة مع الهواتف. فعّل تأكيد طلبات الدفع عند الاستلام عبر واتساب لتخفيض المرتجعات. اعتمد عروض شحن مجاني مربوطة بعتبة سلة محددة لرفع متوسط قيمة الطلب. احفظ المنشور وطبقه في متجرك اليوم.' : 'E-commerce in MENA is growing fast. Pick a product that solves a real problem with a healthy margin. Build fast mobile landing pages. Confirm cash-on-delivery orders on WhatsApp to cut returns. Use free-shipping thresholds to raise average order value. Save this post and apply it in your store today.';
    var targetSlides = Math.max(2, Math.min(10, Math.round(pos(inp.target_slide_count, 5))));
    var maxWords = Math.max(5, Math.round(pos(inp.max_words_per_slide, 40)));
    var words = text.split(/\s+/).filter(function (w) { return w.length > 0; });
    var chunk = Math.max(1, Math.min(maxWords, Math.ceil(words.length / targetSlides)));
    var slides = [];
    for (var i = 0; i < words.length; i += chunk) slides.push(words.slice(i, i + chunk).join(' '));
    if (!slides.length) slides = [text];
    var avg = words.length / slides.length;
    var capacity = slides.length * maxWords;
    var utilization = capacity > 0 ? (words.length / capacity) * 100 : 0;
    var readability = avg <= maxWords * 0.6 ? (isAr ? 'ممتاز ومريح للعين' : 'Optimal') : (avg <= maxWords ? (isAr ? 'جيد' : 'Good') : (isAr ? 'مزدحم' : 'Crowded'));
    function slideLabel(idx) {
      var role = idx === 0 ? (isAr ? 'الخطاف (Hook)' : 'Hook') : (idx === slides.length - 1 ? (isAr ? 'الدعوة لاتخاذ إجراء (CTA)' : 'CTA') : (isAr ? 'قيمة ومعلومة' : 'Value Point'));
      return (isAr ? 'شريحة ' : 'Slide ') + (idx + 1) + ': ' + role + ' (' + slides[idx].split(/\s+/).length + (isAr ? ' كلمة)' : ' words)');
    }
    // Show ALL slides within the 4 breakdown rows: hook, middle slides joined
    // with numbering, CTA, and a summary row (nothing silently truncated).
    var breakdown = [{ label: slideLabel(0), val: slides[0] }];
    if (slides.length > 2) {
      var middle = [];
      for (var mi = 1; mi < slides.length - 1; mi++) middle.push('[' + slideLabel(mi) + '] ' + slides[mi]);
      breakdown.push({ label: isAr ? 'الشرائح الوسطى (' + middle.length + ')' : 'Middle Slides (' + middle.length + ')', val: middle.join('  ') });
    }
    if (slides.length > 1) breakdown.push({ label: slideLabel(slides.length - 1), val: slides[slides.length - 1] });
    breakdown.push({ label: isAr ? 'ملخص التقسيم' : 'Split Summary', val: (usedSample ? (isAr ? 'تنبيه: لم تُدخل نصًا، فتم استخدام نص تجريبي بديل. ' : 'Note: no text entered — substituted sample text was used. ') : '') + (isAr ? 'كل الشرائح معروضة أعلاه (' + slides.length + ' شريحة، بحد أقصى ' + maxWords + ' كلمة للشريحة).' : 'All ' + slides.length + ' slides are shown above (max ' + maxWords + ' words per slide).') });
    return {
      metrics: [
        { label: isAr ? 'عدد الشرائح المنشأة' : 'Total Slides Created', val: slides.length + ' slides' },
        { label: isAr ? 'متوسط الكلمات لكل شريحة' : 'Avg Words per Slide', val: Math.round(avg) + ' words · ' + readability },
        { label: isAr ? 'استغلال سعة الكلمات القصوى' : 'Word-Capacity Utilization', val: utilization.toFixed(0) + '% of ' + fmt(capacity) + ' words (' + maxWords + '/slide)' }
      ],
      breakdown: breakdown,
      alert: {
        type: 'success',
        title: isAr ? 'كاروسيل جاهز للنشر' : 'Carousel Ready to Publish',
        text: isAr ? ((usedSample ? 'نص تجريبي بديل — أدخل نصك ليحل محله. ' : '') + 'تم تقسيم ' + words.length + ' كلمة على ' + slides.length + ' شريحة بحد أقصى ' + maxWords + ' كلمة للشريحة.') : ((usedSample ? 'Sample text substituted — enter your own text to replace it. ' : '') + 'Split ' + words.length + ' words into ' + slides.length + ' slides capped at ' + maxWords + ' words each.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'أداة تقطيع النصوص الطويلة إلى شرائح كاروسيل متناسقة للينكد إن وإنستجرام' + ' (' + APP_ID + ') ===\n\n';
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
