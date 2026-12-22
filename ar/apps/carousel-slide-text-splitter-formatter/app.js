/**
 * APP-042: Instagram & LinkedIn Carousel Slide Text Splitter & Formatter
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-042';
  var outputsList = ["Balanced Carousel Slides (Hook, Value Points, CTA)", "Per-Slide Word Counts", "Split Summary with Reading-Time Estimate"];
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
        inputs[el.id] = (el.value === '' || el.value === null || el.value === undefined) ? '' : Number(el.value);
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
    var na = isAr ? 'غير متاح' : 'N/A';
    function optInt(v, def) { // empty -> labelled default; explicit value must be a valid integer
      if (v === '' || v === null || v === undefined) return { value: def, usedDefault: true };
      var n = Number(v);
      return { value: n, usedDefault: false, valid: isFinite(n) && Math.floor(n) === n };
    }
    var t = optInt(inp.target_slide_count, 5), mw = optInt(inp.max_words_per_slide, 40);
    var bad = [];
    if (!t.usedDefault && (!t.valid || t.value < 2 || t.value > 10)) bad.push(isAr ? 'عدد الشرائح المستهدف (عدد صحيح 2–10، أو اتركه فارغًا للافتراضي 5)' : 'target slide count (integer 2-10, or blank for default 5)');
    if (!mw.usedDefault && (!mw.valid || mw.value < 1)) bad.push(isAr ? 'أقصى كلمات للشريحة (عدد صحيح 1 أو أكثر، أو اتركه فارغًا للافتراضي 40)' : 'max words per slide (integer >= 1, or blank for default 40)');
    if (bad.length) {
      return {
        metrics: [
          { label: isAr ? 'عدد الشرائح المنشأة' : 'Total Slides Created', val: na },
          { label: isAr ? 'متوسط الكلمات لكل شريحة' : 'Avg Words per Slide', val: na },
          { label: isAr ? 'استغلال سعة الكلمات القصوى' : 'Word-Capacity Utilization', val: na }
        ],
        breakdown: [{ label: isAr ? 'مدخلات غير صالحة' : 'Invalid inputs', val: bad.join(isAr ? '، ' : '; ') }],
        alert: { type: 'danger', title: isAr ? 'لا يمكن التقسيم — راجع المدخلات' : 'Cannot split — check inputs',
          text: (isAr ? 'قيم غير صالحة: ' : 'Invalid: ') + bad.join(isAr ? '، ' : '; ') + (isAr ? '. الصفر أو السالب ليس قيمة افتراضية.' : '. Zero/negative is not treated as the default.') }
      };
    }
    var targetSlides = t.value, maxWords = mw.value;
    var defaultsNote = (t.usedDefault || mw.usedDefault)
      ? (isAr ? 'استُخدمت القيم الافتراضية المعلنة للحقول الفارغة (' + targetSlides + ' شرائح، ' + maxWords + ' كلمة كحد أقصى). ' : 'Labelled defaults used for blank fields (' + targetSlides + ' slides, max ' + maxWords + ' words). ') : '';
    var text = String(inp.raw_article_text || '').trim();
    var usedSample = !text;
    if (!text) text = isAr ? 'التجارة الإلكترونية في الشرق الأوسط تشهد نمواً متسارعاً. اختر منتجاً يحل مشكلة حقيقية وله هامش ربح جيد. ركز على صفحات هبوط سريعة ومتجاوبة مع الهواتف. فعّل تأكيد طلبات الدفع عند الاستلام عبر واتساب لتخفيض المرتجعات. اعتمد عروض شحن مجاني مربوطة بعتبة سلة محددة لرفع متوسط قيمة الطلب. احفظ المنشور وطبقه في متجرك اليوم.' : 'E-commerce in MENA is growing fast. Pick a product that solves a real problem with a healthy margin. Build fast mobile landing pages. Confirm cash-on-delivery orders on WhatsApp to cut returns. Use free-shipping thresholds to raise average order value. Save this post and apply it in your store today.';
    var words = text.split(/\s+/).filter(function (w) { return w.length > 0; });
    // Exactly the target count unless the per-slide cap forces more slides
    // or there are fewer words than slides; sizes differ by at most one word.
    var slideCount = Math.max(Math.ceil(words.length / maxWords), Math.min(targetSlides, words.length));
    var baseSize = Math.floor(words.length / slideCount), extra = words.length % slideCount;
    var slides = [], idx = 0;
    for (var i = 0; i < slideCount; i++) {
      var size = baseSize + (i < extra ? 1 : 0);
      slides.push(words.slice(idx, idx + size).join(' ')); idx += size;
    }
    var avg = words.length / slides.length;
    var capacity = slides.length * maxWords;
    var utilization = capacity > 0 ? (words.length / capacity) * 100 : 0;
    var readability = avg <= maxWords * 0.6 ? (isAr ? 'ممتاز ومريح للعين' : 'Optimal') : (isAr ? 'ضمن الحد الأقصى' : 'Within cap');
    var readSec = Math.max(1, Math.round(words.length / 200 * 60));
    function slideLabel(n) {
      var role = slides.length === 1 ? (isAr ? 'شريحة وحيدة — لا خطاف ولا دعوة منفصلة' : 'Single slide — no separate Hook/CTA')
        : n === 0 ? (isAr ? 'الخطاف (Hook)' : 'Hook')
        : n === slides.length - 1 ? (isAr ? 'الدعوة لاتخاذ إجراء (CTA)' : 'CTA')
        : (isAr ? 'قيمة ومعلومة' : 'Value Point');
      return (isAr ? 'شريحة ' : 'Slide ') + (n + 1) + ': ' + role + ' (' + slides[n].split(/\s+/).length + (isAr ? ' كلمة)' : ' words)');
    }
    var breakdown = [{ label: slideLabel(0), val: slides[0] }];
    if (slides.length > 2) {
      var middle = [];
      for (var mi = 1; mi < slides.length - 1; mi++) middle.push('[' + slideLabel(mi) + '] ' + slides[mi]);
      breakdown.push({ label: isAr ? 'الشرائح الوسطى (' + middle.length + ')' : 'Middle Slides (' + middle.length + ')', val: middle.join('  ') });
    }
    if (slides.length > 1) breakdown.push({ label: slideLabel(slides.length - 1), val: slides[slides.length - 1] });
    var warn = '';
    if (slides.length > targetSlides) warn = isAr ? 'تجاوز العدد المستهدف (' + targetSlides + ') لأن حد ' + maxWords + ' كلمة للشريحة يفرض شرائح أكثر؛ اختصر النص أو ارفع الحد. ' : 'Exceeds the target (' + targetSlides + ') because the ' + maxWords + '-word cap forces more slides; shorten the text or raise the cap. ';
    else if (slides.length < targetSlides) warn = isAr ? 'شرائح أقل من المستهدف (' + targetSlides + ') لأن النص فيه ' + words.length + ' كلمة فقط. ' : 'Fewer slides than the target (' + targetSlides + ') because the text has only ' + words.length + ' words. ';
    if (slides.length < 3) warn += isAr ? 'النص قصير جدًا لبنية خطاف/قيمة/دعوة كاملة. ' : 'Too short for a full Hook/Value/CTA structure. ';
    breakdown.push({ label: isAr ? 'ملخص التقسيم' : 'Split Summary', val: defaultsNote + (usedSample ? (isAr ? 'تنبيه: لم تُدخل نصًا، فهذا نص تجريبي بديل وليس محتواك. ' : 'Note: no text entered — this is substituted sample text, not your content. ') : '') + warn + (isAr ? 'كل الشرائح معروضة أعلاه (' + slides.length + ' شريحة، بحد أقصى ' + maxWords + ' كلمة للشريحة، زمن قراءة تقديري ' + readSec + ' ثانية بمعدل 200 كلمة/دقيقة).' : 'All ' + slides.length + ' slides are shown above (max ' + maxWords + ' words per slide, ~' + readSec + 's reading time at 200 wpm).') });
    var problem = usedSample || !!warn;
    return {
      metrics: [
        { label: isAr ? 'عدد الشرائح المنشأة' : 'Total Slides Created', val: slides.length + (isAr ? ' شريحة' : ' slides') },
        { label: isAr ? 'متوسط الكلمات لكل شريحة' : 'Avg Words per Slide', val: avg.toFixed(1) + (isAr ? ' كلمة · ' : ' words · ') + readability },
        { label: isAr ? 'استغلال سعة الكلمات القصوى' : 'Word-Capacity Utilization', val: utilization.toFixed(0) + '% ' + (isAr ? 'من ' : 'of ') + fmt(capacity) + (isAr ? ' كلمة (' : ' words (') + maxWords + (isAr ? '/شريحة)' : '/slide)') }
      ],
      breakdown: breakdown,
      alert: {
        type: problem ? 'warning' : 'success',
        title: usedSample ? (isAr ? 'معاينة بنص تجريبي — أدخل نصك' : 'Sample-text preview — enter your text') : (warn ? (isAr ? 'تم التقسيم مع ملاحظة' : 'Split with a caveat') : (isAr ? 'كاروسيل جاهز للمراجعة' : 'Carousel Ready to Review')),
        text: defaultsNote + (usedSample ? (isAr ? 'نص تجريبي بديل، ليس جاهزًا للنشر كمحتواك. ' : 'Substituted sample text — not ready to publish as your content. ') : '') + warn + (isAr ? ('تم تقسيم ' + words.length + ' كلمة على ' + slides.length + ' شريحة بحد أقصى ' + maxWords + ' كلمة للشريحة.') : ('Split ' + words.length + ' words into ' + slides.length + ' slides capped at ' + maxWords + ' words each.'))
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

    // Clear stale rows from a previous, longer breakdown
    var rowCount = res.breakdown ? res.breakdown.length : 0;
    for (var c = rowCount; c < 8; c++) {
      var cLbl = document.getElementById('table-lbl-' + c);
      var cVal = document.getElementById('table-val-' + c);
      if (cLbl) cLbl.textContent = '';
      if (cVal) cVal.textContent = '';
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + (isAr ? 'أداة تقطيع النصوص الطويلة إلى شرائح كاروسيل متناسقة للينكد إن وإنستجرام' : 'Carousel Slide Text Splitter & Formatter') + ' (' + APP_ID + ') ===\n\n';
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
        if (window.DMApp && window.DMApp.showToast) window.DMApp.showToast((window.DMApp.getLanguage && window.DMApp.getLanguage() === 'ar') ? 'تمت استعادة القيم الافتراضية' : 'Restored default values');
      });
    }

    var btnSave = document.getElementById('btn-save-state');
    if (btnSave) {
      btnSave.addEventListener('click', function () {
        if (window.DMApp && window.DMApp.saveAppState) window.DMApp.saveAppState(APP_ID, getInputs()); else { try { localStorage.setItem(APP_ID, JSON.stringify(getInputs())); } catch (e) {} }
      });
    }

    var btnCopy = document.getElementById('btn-copy-summary');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        var report = generateReportText();
        if (window.DMApp && window.DMApp.copyToClipboard) window.DMApp.copyToClipboard(report); else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(report);
      });
    }

    // Try loading saved state if available
    var saved = null;
    if (window.DMApp && window.DMApp.loadAppState) saved = window.DMApp.loadAppState(APP_ID);
    if (!saved) { try { saved = JSON.parse(localStorage.getItem(APP_ID) || 'null'); } catch (e) { saved = null; } }
    if (saved) setInputs(saved);

    // Hook language switcher
    window.onAppLanguageChange = function (newLang) {
      updateUI();
    };

    // Initial render
    updateUI();
  });

})();
