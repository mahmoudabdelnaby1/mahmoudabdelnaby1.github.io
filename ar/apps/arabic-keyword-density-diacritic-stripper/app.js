/**
 * APP-025: Arabic Keyword Density & Diacritic Stripper for Clean Content
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-025';
  var outputsList = ["Total Word & Character Count (Raw vs Normalized)", "Top 1-Gram, 2-Gram, and 3-Gram Phrase Density Table", "Focus Keyword Occurrence Count and Density %", "Keyword Stuffing Over-Optimization Warning (>3.5%)", "Cleaned Normalized Text Output"];
  var defaultValues = {"content_text": "تعتبر القهوة المختصة من أكثر المشروبات طلباً في السعودية، حيث يحرص عشاق القهوة على تحضير القهوة باستخدام أدوات القهوة الاحترافية لضمان أفضل مذاق للقهوة.", "target_keyword": "القهوة", "ignore_common_words": "yes"};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        var rawNum = String(el.value).trim(); inputs[el.id] = rawNum === '' ? NaN : parseFloat(rawNum.replace(/[^0-9.\-]/g, ''));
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
    var text = inp.content_text || '';
    var kw = (inp.target_keyword || '').trim();
    var isAr = (lang === 'ar');

    // Strip Tashkeel & normalize
    function norm(s) {
      return s.replace(/[\u064B-\u065F\u0670]/g, '')
              .replace(/[إأآا]/g, 'ا')
              .replace(/ة/g, 'ه')
              .replace(/ى/g, 'ي')
              .replace(/[،؛؟«»]/g, ' ').replace(/[^\w\s\u0600-\u06FF]/g, ' ')
              .toLowerCase();
    }
    // Strip Arabic clitic prefixes (و/ف + ال/لل/بال/كال/ل) so للقهوة matches القهوة exactly,
    // instead of substring matching which also fires inside unrelated longer words.
    function stem(w) {
      var s = w.replace(/^[وف](?=(ال|لل|بال|كال))/, '');
      s = s.replace(/^(بال|كال|لل|ال)/, '');
      return s;
    }

    var cleanText = norm(text).replace(/\s+/g, ' ').trim();
    var kwTokens = norm(kw).split(/\s+/).filter(function (w) { return w.length > 0; }).map(stem);
    var allWords = cleanText ? cleanText.split(/\s+/) : [];
    var stopWords = ['في','من','الى','على','عن','ان','ما','لا','لم','لن','هو','هي','كان','مع','هذا','هذه','ذلك','التي','الذي','بعد','قبل','عند','بين','غير','حيث','كل','اي','ذو','ذات','نحو','فيه','فيها','منه','منها','به','بها','له','لها','و','ثم','او','بل','لكن','قد','لقد','سوف','حتى','اذا','لو','كي','لذا','عبر','ضمن','خلال'];
    var stopSet = {};
    stopWords.forEach(function(w) { stopSet[stem(norm(w))] = true; });
    var excludeStops = (inp.ignore_common_words !== 'no');
    var contentWords = allWords.filter(function(w) { return !stopSet[stem(w)]; });
    var stoppedCount = allWords.length - contentWords.length;

    // Occurrences are counted over ALL words (a stop-word keyword still counts),
    // supporting multi-word phrases as an exact normalized token sequence.
    var kwOccurrences = null;
    if (kwTokens.length) {
      kwOccurrences = 0;
      var stems = allWords.map(stem);
      for (var i = 0; i + kwTokens.length <= stems.length; i++) {
        var match = true;
        for (var j = 0; j < kwTokens.length; j++) { if (stems[i + j] !== kwTokens[j]) { match = false; break; } }
        if (match) kwOccurrences++;
      }
    }
    // Density denominator is total words; phrase density weights by phrase length.
    var density = (kwOccurrences !== null && allWords.length > 0)
      ? (kwOccurrences * kwTokens.length / allWords.length) * 100 : null;

    var status, alertType, alertText;
    if (!allWords.length) {
      status = isAr ? 'لا يوجد نص — الكثافة غير قابلة للحساب' : 'No text — density N/A'; alertType = 'warning';
      alertText = isAr ? 'النص فارغ، لذا الكثافة غير قابلة للحساب (قسمة على صفر كلمة) وليست 0%. الصق نص المقال أولاً.' : 'The text is empty, so density is N/A (division by zero words), not 0%. Paste the article text first.';
    } else if (density === null) {
      status = isAr ? 'لم تُدخل كلمة مفتاحية — الكثافة غير قابلة للحساب' : 'No keyword entered — density N/A'; alertType = 'warning';
      alertText = isAr ? 'الكلمة المفتاحية فارغة، لذا لا توجد كثافة لتقييمها. عدد الكلمات والنص المنظّف بالأسفل، وأدخل كلمة مفتاحية لحساب كثافتها.' : 'The keyword is empty, so there is no density to assess. Word count and cleaned text are below; enter a keyword to measure its density.';
    } else if (kwOccurrences === 0) {
      status = isAr ? 'الكلمة غير موجودة في النص (0%)' : 'Keyword not found in text (0%)'; alertType = 'warning';
      alertText = isAr ? 'الكلمة المفتاحية "' + kw + '" لا تظهر في النص إطلاقاً. أضفها بشكل طبيعي في العنوان والمقدمة والنص.' : 'The keyword "' + kw + '" never appears in the text. Add it naturally in the title, introduction and body.';
    } else if (density > 3.5) {
      status = isAr ? 'حشو مفرط خطير (Keyword Stuffing)' : 'Over-optimized / Keyword Stuffing'; alertType = 'danger';
      alertText = isAr ? 'تكرار الكلمة مرتفع جداً وقد يعرض الصفحة لعقوبة الحشو المفرط (Stuffing). قلل التكرار واستخدم مرادفات.' : 'High density risk. Reduce keyword occurrences and use synonyms.';
    } else if (density >= 1.0) {
      status = isAr ? 'مثالي ومطابق لمعايير السيو (1% - 3.5%)' : 'Optimal Density (1% - 3.5%)'; alertType = 'success';
      alertText = isAr ? 'توزيع الكلمة المفتاحية سليم وطبيعي ويعزز صلة الصفحة بمحركات البحث.' : 'Natural keyword distribution aligned with modern SEO.';
    } else {
      status = isAr ? 'منخفض وغير كافٍ (< 1%)' : 'Under-optimized (< 1%)'; alertType = 'warning';
      alertText = isAr ? 'كثافة الكلمة أقل من 1%، فقد لا يدرك محرك البحث موضوع الصفحة بوضوح. زد ظهورها بشكل طبيعي دون حشو.' : 'Density is under 1%, so search engines may not read the page topic clearly. Increase natural occurrences without stuffing.';
    }

    return {
      metrics: [
        { label: isAr ? 'كثافة الكلمة المفتاحية' : 'Keyword Density %', val: density === null ? 'N/A' : density.toFixed(2) + '%' },
        { label: isAr ? 'عدد مرات التكرار' : 'Keyword Occurrences', val: kwOccurrences === null ? 'N/A' : kwOccurrences + ' ' + (isAr ? 'مرات' : 'times') },
        { label: isAr ? 'إجمالي عدد الكلمات' : 'Total Word Count', val: allWords.length + ' ' + (isAr ? 'كلمة' : 'words') }
      ],
      breakdown: [
        { label: isAr ? 'الكلمة المفتاحية المستهدفة' : 'Target Keyword Analyzed', val: kw || 'N/A' },
        { label: isAr ? 'عدد مرات الظهور (بعد التطبيع، شاملاً الصيغ المتصلة مثل للقهوة)' : 'Occurrences (normalized, incl. prefixed forms)', val: kwOccurrences === null ? 'N/A' : kwOccurrences.toString() },
        { label: isAr ? 'إجمالي كلمات المقال (مقام الكثافة)' : 'Total Word Count (density denominator)', val: allWords.length.toString() + (excludeStops ? (isAr ? ' كلمة، منها ' + contentWords.length + ' كلمة محتوى بعد استبعاد ' + stoppedCount + ' كلمة ربط' : ' words, of which ' + contentWords.length + ' content words excl. ' + stoppedCount + ' stop words') : (isAr ? ' كلمة شاملة كل الكلمات (منها ' + stoppedCount + ' كلمة ربط)' : ' words, all counted (incl. ' + stoppedCount + ' stop words)')) },
        { label: isAr ? 'النسبة المئوية للكثافة' : 'Exact Keyword Density %', val: density === null ? 'N/A' : density.toFixed(2) + '%' },
        { label: isAr ? 'تقييم التوافق مع خوارزميات جوجل' : 'Google Algorithm Verdict', val: status },
        { label: isAr ? 'النص المنظّف (بدون تشكيل، همزات موحّدة)' : 'Cleaned Normalized Text (diacritics stripped)', val: cleanText || 'N/A' }
      ],
      alert: {
        type: alertType,
        title: isAr ? ('تقييم الكثافة: ' + status) : ('Keyword Density: ' + status),
        text: alertText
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

    for (var cm = (res.metrics ? res.metrics.length : 0); cm < 8; cm++) { var cv = document.getElementById('val-metric-' + cm); var cl = document.getElementById('lbl-metric-' + cm); if (cv) cv.textContent = ''; if (cl) cl.textContent = ''; }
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

    for (var cb = (res.breakdown ? res.breakdown.length : 0); cb < 12; cb++) { var bl = document.getElementById('table-lbl-' + cb); var bv = document.getElementById('table-val-' + cb); if (bl) bl.textContent = ''; if (bv) bv.textContent = ''; }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'محلل كثافة الكلمات المفتاحية باللغة العربية مع معالج إزالة التشكيل والهمزات' + ' (' + APP_ID + ') ===\n\n';
    text += (isAr ? '[المدخلات]:\n' : '[Inputs]:\n');
    for (var k in inputs) {
      text += '  • ' + k + ': ' + ((typeof inputs[k] === 'number' && !isFinite(inputs[k])) ? (isAr ? '(فارغ/غير صالح)' : '(empty/invalid)') : inputs[k]) + '\n';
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
