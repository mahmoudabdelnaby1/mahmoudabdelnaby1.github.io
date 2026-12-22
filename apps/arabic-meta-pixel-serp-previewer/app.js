/**
 * APP-023: Arabic Meta Title & Description Pixel-Width SERP Checker
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-023';
  var outputsList = ["Exact Title Pixel Width (out of 600px desktop / 650px mobile limit)", "Exact Snippet Pixel Width (out of 960px limit)", "Visual Google SERP RTL Preview Simulation", "Truncation Alert & Truncation Point Indicator", "Copyable <title> and <meta name='description'> HTML Tags"];
  var defaultValues = {"meta_title": "أفضل متجر لبيع القهوة المختصة في الرياض | شحن مجاني سريع", "meta_description": "تسوق أجود محاصيل البن والقهوة المختصة وأدوات الإسبريسو والتقطير مع توصيل فوري في الرياض وجميع مدن السعودية. ادفع بالتقسيط مع تابي وتمارا.", "target_url": "https://coffee-store.com/specialty", "view_mode": "desktop"};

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
    var title = inp.meta_title || '';
    var desc = inp.meta_description || '';
    var url = (inp.target_url || '').trim();
    var urlClean = url.replace(/^https?:\/\//i, '').replace(/\/$/, '');
    var urlParts = urlClean.split('/');
    var breadcrumb = urlParts[0] + (urlParts.length > 1 ? ' › ' + urlParts.slice(1).join(' › ') : '');
    var urlPx = Math.round(urlClean.length * 7.5);
    var isMobile = (inp.view_mode === 'mobile');
    var missingTitle = !title.trim(), missingDesc = !desc.trim(), missingUrl = !url;
    var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };

    // Approximate Google pixel width metrics for Arabic typography (Arial 20px / 14px)
    var titlePx = 0;
    for (var i = 0; i < title.length; i++) {
      var code = title.charCodeAt(i);
      titlePx += (code >= 0x0600 && code <= 0x06FF) ? 10.8 : (code === 32 ? 4.5 : 8.5);
    }
    titlePx = Math.round(titlePx);

    var descPx = 0;
    for (var j = 0; j < desc.length; j++) {
      var dCode = desc.charCodeAt(j);
      descPx += (dCode >= 0x0600 && dCode <= 0x06FF) ? 7.6 : (dCode === 32 ? 3.5 : 6.2);
    }
    descPx = Math.round(descPx);

    var maxTitle = isMobile ? 650 : 600;
    var maxDesc = 960;
    var titleTruncated = titlePx > maxTitle;
    var descTruncated = descPx > maxDesc;

    var isAr = (lang === 'ar');
    var urlValid = /^https?:\/\/[^\s\/?#:]+(?::\d+)?(?:[\/?#][^\s]*)?$/i.test(url) && url.replace(/^https?:\/\//i,'').split(/[\/?#:]/)[0].indexOf('.') !== -1;
    var missing = missingTitle || missingDesc || missingUrl || !urlValid;
    var advice;
    if (missing) advice = (!missingTitle && !missingDesc && !missingUrl && !urlValid) ? (isAr ? 'الرابط المستهدف ليس رابطًا صحيحًا — أدخله بصيغة https:// ونطاق' : 'Target URL is not a valid URL — enter it with https:// and a domain') : (isAr ? 'أكمل الحقول الفارغة أولًا: العنوان والوصف والرابط كلها مطلوبة للمعاينة' : 'Fill the empty field(s) first: title, description and URL are all required for a preview');
    else if (titleTruncated && descTruncated) advice = isAr ? 'احذف نحو ' + Math.ceil((titlePx - maxTitle) / 11) + ' حرفًا من العنوان و' + Math.ceil((descPx - maxDesc) / 7.6) + ' حرفًا من الوصف لتفادي القص (...)' : 'Trim about ' + Math.ceil((titlePx - maxTitle) / 11) + ' chars from the title and ' + Math.ceil((descPx - maxDesc) / 7.6) + ' chars from the description to avoid truncation (...)';
    else if (titleTruncated) advice = isAr ? 'احذف نحو ' + Math.ceil((titlePx - maxTitle) / 11) + ' حرفًا من العنوان لتفادي ظهور علامة (...)' : 'Trim about ' + Math.ceil((titlePx - maxTitle) / 11) + ' chars from the title to avoid truncation (...)';
    else if (descTruncated) advice = isAr ? 'احذف نحو ' + Math.ceil((descPx - maxDesc) / 7.6) + ' حرفًا من الوصف لتفادي قصه (...)' : 'Trim about ' + Math.ceil((descPx - maxDesc) / 7.6) + ' chars from the description to avoid truncation (...)';
    else advice = isAr ? 'الطول ضمن الحدود التقديرية ويُتوقع ظهوره كاملًا في نتائج البحث' : 'Within the estimated limits; expected to display in full';
    return {
      metrics: [
        { label: isAr ? 'عرض العنوان التقديري بالبكسل' : 'Estimated Title Pixel Width', val: '~' + titlePx + 'px / ' + maxTitle + 'px' },
        { label: isAr ? 'عرض الوصف التقديري بالبكسل' : 'Estimated Description Pixel Width', val: '~' + descPx + 'px / ' + maxDesc + 'px' },
        { label: isAr ? 'حالة القص في جوجل' : 'SERP Truncation Status', val: missing ? ((!missingTitle && !missingDesc && !missingUrl && !urlValid) ? (isAr ? 'رابط غير صحيح' : 'Invalid URL') : (isAr ? 'حقول ناقصة' : 'Missing fields')) : (titleTruncated || descTruncated) ? (isAr ? 'يتم قصه (...)' : 'Truncated (...)') : (isAr ? 'ضمن الحد' : 'Within Limit') }
      ],
      breakdown: [
        { label: isAr ? 'طول العنوان التقديري بالبكسل' : 'Estimated Title Pixel Width', val: '~' + titlePx + 'px (' + (missingTitle ? (isAr?'فارغ':'Empty') : titleTruncated ? (isAr?'يتجاوز الحد':'Over limit') : (isAr?'ضمن الحد':'Within limit')) + ')' },
        { label: isAr ? 'طول الوصف التقديري بالبكسل' : 'Estimated Snippet Pixel Width', val: '~' + descPx + 'px (' + (missingDesc ? (isAr?'فارغ':'Empty') : descTruncated ? (isAr?'يتجاوز الحد':'Over limit') : (isAr?'ضمن الحد':'Within limit')) + ')' },
        { label: isAr ? 'وسما Title وDescription' : 'Title & Description HTML Tags', val: '<title>' + esc(title) + '</title> <meta name="description" content="' + esc(desc) + '">' },
        { label: isAr ? 'معاينة رابط النتيجة في جوجل' : 'SERP URL Breadcrumb Preview', val: missingUrl ? (isAr ? '(لا يوجد رابط — أدخل الرابط المستهدف)' : '(no URL — enter the target URL)') : !urlValid ? (isAr ? '(رابط غير صحيح — يحتاج https:// ونطاقًا)' : '(invalid URL — needs https:// and a domain)') : breadcrumb + ' (' + urlClean.length + ' chars · ~' + urlPx + 'px' + (urlPx > 400 ? (isAr ? ' — طويل، اختصره' : ' — long, shorten it') : (isAr ? ' — طول مناسب' : ' — good length')) + ')' },
        { label: isAr ? 'نصيحة التحسين الفورية' : 'Optimization Advice', val: advice }
      ],
      alert: {
        type: (missing || titleTruncated || descTruncated) ? 'warning' : 'success',
        title: missing ? (isAr ? 'حقول ناقصة — لا توجد معاينة كاملة بعد' : 'Missing Fields — No Complete Preview Yet') : (titleTruncated || descTruncated) ? (isAr ? 'تنبيه: سيتم قص النص في نتائج جوجل!' : 'SERP Snippet Truncation Alert') : (isAr ? 'الطول ضمن حدود العرض التقديرية' : 'Within Estimated Display Limits'),
        text: isAr ? 'العرض تقديري بمتوسطات عرض الحروف العربية، وجوجل يقيس بالبكسل لا بعدد الحروف. حافظ على العنوان دون ' + maxTitle + ' بكسل والوصف دون ' + maxDesc + ' بكسل.' : 'Widths are estimates from average Arabic glyph widths; Google measures pixels, not characters. Keep the title under ' + maxTitle + 'px and the description under ' + maxDesc + 'px.'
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'أداة فحص طول عناوين ووصف محركات البحث بالبكسل للنصوص العربية' + ' (' + APP_ID + ') ===\n\n';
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
