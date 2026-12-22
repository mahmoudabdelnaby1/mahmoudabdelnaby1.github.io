/**
 * APP-030: Arabic URL Encoding/Decoding & Query Parameter Sanitizer
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-030';
  var outputsList = ["Sanitized Clean URL", "Decoded Readable Arabic URL", "Extracted Query Parameters Table", "URL Component Inspector (Protocol, Host, Path, Hash)"];
  var defaultValues = {"raw_url": "https://store.sa/%D8%B9%D8%B7%D9%88%D8%B1-%D8%B1%D8%AC%D8%A7%D9%84%D9%8A%D8%A9?utm_source=snap&ref=%D8%B9%D8%B1%D8%B6", "strip_tracking_params": "yes", "target_action": "decode"};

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
    var raw = (inp.raw_url || '').trim();
    var strip = (inp.strip_tracking_params !== 'no');
    var action = inp.target_action || 'decode';
    var isAr = (lang === 'ar');

    var removed = [];
    var keptParams = [];
    var cleaned = raw;
    var qIndex = cleaned.indexOf('?');
    if (qIndex !== -1) {
      var basePart = cleaned.substring(0, qIndex);
      var query = cleaned.substring(qIndex + 1);
      var hash = '';
      var hIndex = query.indexOf('#');
      if (hIndex !== -1) { hash = query.substring(hIndex); query = query.substring(0, hIndex); }
      query.split('&').filter(function(p) { return p.length > 0; }).forEach(function(pair) {
        var key = pair.split('=')[0].toLowerCase();
        try { key = decodeURIComponent(key); } catch (e) {}
        var isTracking = key.indexOf('utm_') === 0 || ['fbclid','gclid','dclid','msclkid','ttclid','ref','mc_cid','mc_eid'].indexOf(key) !== -1;
        if (strip && isTracking) { removed.push(key); } else { keptParams.push(pair); }
      });
      cleaned = basePart + (keptParams.length ? '?' + keptParams.join('&') : '') + hash;
    }

    if (action === 'decode' || action === 'beautify') {
      try { cleaned = decodeURIComponent(cleaned); } catch (e) {}
    }
    if (action === 'beautify') {
      // Actually normalize the slug: lowercase, hyphens, strip diacritics and unsafe chars.
      var slugify = function(seg) {
        var t = seg;
        try { t = t.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); } catch (e) {}
        t = t.replace(/[\u064b-\u065f\u0670\u0640]/g, ''); // Arabic tashkeel + tatweel
        t = t.toLowerCase()
          .replace(/[\s_]+/g, '-')
          .replace(/[^\p{L}\p{N}\-.~]+/gu, '-')
          .replace(/-+/g, '-')
          .replace(/^-+|-+$/g, '');
        return t;
      };
      var m = cleaned.match(/^(https?:\/\/)([^\/?#]+)([^?#]*)(\?[^#]*)?(#.*)?$/i);
      if (m) {
        var path = (m[3] || '').split('/').map(function(seg) { return seg ? slugify(seg) : seg; }).join('/');
        cleaned = m[1].toLowerCase() + m[2].toLowerCase() + path.replace(/\/+$/, '') + (m[4] || '') + (m[5] || '');
      } else {
        cleaned = slugify(cleaned);
      }
    }
    if (action === 'encode') {
      try { cleaned = encodeURI(decodeURIComponent(cleaned)); } catch (e) { try { cleaned = encodeURI(cleaned); } catch (e2) {} }
    }

    var hostMatch = cleaned.match(/^https?:\/\/(?:[^\s\/?#@]+@)?([^\s\/?#:]+)(?::\d+)?(?:[\/?#][^\s]*)?$/i);
    var isValidUrl = !!hostMatch && (hostMatch[1].indexOf('.') !== -1 || hostMatch[1].toLowerCase() === 'localhost');
    var malformedEncoding = /%(?![0-9A-Fa-f]{2})/.test(cleaned);
    var actionLabel = action === 'encode' ? (isAr ? 'مشفر وآمن للمشاركة' : 'Encoded, share-safe')
      : action === 'beautify' ? (isAr ? 'مجمّل: أحرف صغيرة وشرطات وبدون رموز غير آمنة' : 'Beautified: lowercase, hyphenated, unsafe chars stripped')
      : (isAr ? 'مفكوك التشفير ومقروء' : 'Decoded & readable');
    var verdict, alertTitle, alertText, alertType;
    if (!raw) {
      verdict = isAr ? 'لا يوجد رابط بعد — أدخل رابطًا أولًا' : 'No URL yet — enter a URL first';
      alertType = 'warning';
      alertTitle = isAr ? 'أدخل رابطًا للبدء' : 'Enter a URL to Start';
      alertText = isAr ? 'الحقل فارغ، فلا يوجد ما يمكن تنظيفه أو مشاركته بعد.' : 'The field is empty, so there is nothing to clean or share yet.';
    } else if (malformedEncoding) {
      verdict = isAr ? 'غير صالح للمشاركة — ترميز % ناقص أو تالف في الرابط' : 'Not shareable — malformed % encoding in the URL';
      alertType = 'warning';
      alertTitle = isAr ? 'ترميز تالف في الرابط' : 'Malformed Encoding in URL';
      alertText = isAr ? 'يوجد رمز % غير متبوع برقمين سداسيين صحيحين، فالرابط قد ينكسر عند فتحه. صحّح الجزء التالف أو اختر إجراء التشفير لإصلاحه.' : 'A % is not followed by two valid hex digits, so the link may break when opened. Fix the damaged part or choose the Encode action to repair it.';
    } else if (!isValidUrl) {
      verdict = isAr ? 'غير صالح للمشاركة — ليس رابطًا صحيحًا (يحتاج https:// ونطاقًا)' : 'Not shareable — not a valid URL (needs https:// and a domain)';
      alertType = 'warning';
      alertTitle = isAr ? 'هذا ليس رابطًا صحيحًا' : 'This Is Not a Valid URL';
      alertText = isAr ? 'تحقق أن الإدخال يبدأ بـ https:// ويحتوي على نطاق مثل store.sa قبل المشاركة.' : 'Check the input starts with https:// and contains a domain such as store.sa before sharing.';
    } else if (action === 'encode') {
      verdict = isAr ? 'صالح وآمن للمشاركة (مشفر)' : 'Valid and share-safe (encoded)';
      alertType = 'success';
      alertTitle = isAr ? 'رابط صالح ومشفر للمشاركة' : 'Valid URL, Encoded for Sharing';
      alertText = isAr ? 'الصيغة المشفرة آمنة للنسخ في الإعلانات والرسائل دون أن تنكسر الأحرف العربية.' : 'The encoded form is safe to paste into ads and messages without Arabic characters breaking.';
    } else {
      verdict = isAr ? 'رابط صالح ومقروء — بعض المنصات قد تعيد تشفير العربية عند النشر' : 'Valid, readable URL — some platforms may re-encode Arabic when posting';
      alertType = 'success';
      alertTitle = isAr ? 'رابط صالح ومقروء' : 'Valid, Readable URL';
      alertText = isAr ? 'الرابط مقروء للبشر؛ عند النشر في بعض المنصات قد يتحول تلقائيًا للصيغة المشفرة، وهذا طبيعي ولا يكسر الرابط.' : 'Readable for humans; some platforms automatically convert it to the encoded form when posting, which is normal and does not break the link.';
    }

    return {
      metrics: [
        { label: isAr ? 'الرابط النظيف المقروء' : 'Sanitized Readable URL', val: cleaned ? cleaned.substring(0, 35) + (cleaned.length > 35 ? '...' : '') : (isAr ? '— فارغ —' : '— empty —') },
        { label: isAr ? 'حجم الرابط بعد التنظيف' : 'Character Count', val: cleaned.length + ' chars' },
        { label: isAr ? 'بارامترات التتبع المحذوفة' : 'Tracking Params Removed', val: removed.length + (removed.length ? ' (' + removed.join(', ') + ')' : '') }
      ],
      breakdown: [
        { label: isAr ? 'الرابط المعالج النهائي' : 'Clean Sanitized URL', val: cleaned || (isAr ? '(فارغ)' : '(empty)') },
        { label: isAr ? 'الرابط الأصلي المشفر' : 'Original Raw Encoded URL', val: raw || (isAr ? '(فارغ)' : '(empty)') },
        { label: isAr ? 'الإجراء المنفذ' : 'Action Applied', val: actionLabel + ' · ' + (strip ? (isAr ? 'حذف التتبع: نعم' : 'strip tracking: yes') : (isAr ? 'حذف التتبع: لا' : 'strip tracking: no')) + ' · ' + keptParams.length + (isAr ? ' بارامتر متبقي' : ' params kept') },
        { label: isAr ? 'حالة التوافق مع المشاركة الاجتماعية' : 'Shareability Verdict', val: verdict }
      ],
      alert: { type: alertType, title: alertTitle, text: alertText }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'أداة فك وتشفير الروابط العربية وتنظيف بارامترات التتبع والإعلانات' + ' (' + APP_ID + ') ===\n\n';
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
