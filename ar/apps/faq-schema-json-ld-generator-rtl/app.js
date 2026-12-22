/**
 * APP-028: FAQ Schema.org JSON-LD Generator with Arabic RTL Preview
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-028';
  var outputsList = ["Formatted JSON-LD Code Block", "Interactive RTL FAQ Accordion HTML Preview", "HTML Accordion Embed Code for Website", "Google Rich Test Quick Validator Link"];
  var defaultValues = {"faq_items": "Q: هل الشحن مجاني لجميع مناطق المملكة؟\nA: نعم، الشحن مجاني للطلبات التي تتجاوز 250 ريال سعودي.\n\nQ: ما هي طرق الدفع المتاحة؟\nA: نقبل الدفع عبر مدى، فيزا، ماستركارد، أبل باي، والتقسيط عبر تابي وتمارا."};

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


  function num(v, def) {
    if (v === null || v === undefined || v === '') return def;
    var n = parseFloat(String(v).replace(/[^0-9.\-]/g, ''));
    return isNaN(n) ? def : n;
  }
  function esc(s) {
    return String(s === null || s === undefined ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  function calculateApp(inp, lang) {
    var raw = String(inp.faq_items || '').trim();
    var mainEntity = [];
    function push(q, a) {
      q = String(q || '').trim(); a = String(a || '').trim();
      if (q && a) mainEntity.push({ "@type": "Question", "name": q, "acceptedAnswer": { "@type": "Answer", "text": a } });
    }
    if (/(^|\n)\s*Q\s*:/i.test(raw)) {
      raw.split(/\r?\n\s*\r?\n/).forEach(function (blk) {
        var q = '', a = '';
        blk.split(/\r?\n/).forEach(function (l) {
          if (/^\s*Q\s*:/i.test(l)) q = l.replace(/^\s*Q\s*:/i, '').trim();
          else if (/^\s*A\s*:/i.test(l)) a = l.replace(/^\s*A\s*:/i, '').trim();
          else if (a) a += ' ' + l.trim();
          else if (q) q += ' ' + l.trim();
        });
        push(q, a);
      });
    } else if (raw) {
      var lines = raw.split(/\r?\n/).map(function (l) { return l.trim(); }).filter(Boolean);
      if (lines.length >= 2 && raw.indexOf('?') === -1 && raw.indexOf('؟') === -1) {
        for (var i = 0; i + 1 < lines.length; i += 2) push(lines[i], lines[i + 1]);
      } else {
        raw.split(/(?<=[?؟])\s+/).forEach(function (chunk) {
          var m = chunk.match(/^([\s\S]*?[?؟])\s*([\s\S]*)$/);
          if (m) push(m[1], m[2] || (lang === 'ar' ? 'أضف الإجابة هنا.' : 'Add the answer here.'));
          else if (chunk.trim()) push(chunk.trim(), lang === 'ar' ? 'أضف الإجابة هنا.' : 'Add the answer here.');
        });
      }
    }
    var jsonLd = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", "mainEntity": mainEntity }, null, 2);
    var isAr = (lang === 'ar');
    var hasPairs = mainEntity.length > 0;
    return {
      metrics: [
        { label: isAr ? 'عدد الأسئلة المستخرجة' : 'Parsed Questions Count', val: mainEntity.length + ' FAQs' },
        { label: isAr ? 'حالة التوافق مع Google FAQ' : 'Schema Type', val: 'FAQPage JSON-LD' },
        { label: isAr ? 'صلاحية الترميز' : 'Markup Validity', val: hasPairs ? (isAr ? 'ترميز FAQPage صالح — العرض المنسق في نتائج Google بقرار Google وحده' : 'Valid FAQPage markup — rich-result display is at Google\'s discretion') : (isAr ? 'لا توجد أزواج صالحة بعد' : 'No valid pairs yet') }
      ],
      breakdown: [
        { label: isAr ? 'كود Schema JSON-LD الجاهز' : 'Generated JSON-LD Code', val: jsonLd },
        { label: isAr ? 'عدد الأسئلة والأجوبة المعتمدة' : 'Valid Question-Answer Pairs', val: mainEntity.length.toString() },
        { label: isAr ? 'أول سؤال مستخرج' : 'Sample Extracted Question', val: (mainEntity[0] ? mainEntity[0].name : (isAr ? 'لا يوجد بعد' : 'None yet')) },
        { label: isAr ? 'ملحوظة العرض المنسق' : 'Rich-Result Note', val: isAr ? 'الترميز الصالح لا يضمن الظهور المنسق؛ Google يقرر العرض حسب الصفحة والسياسات الحالية.' : 'Valid markup does not guarantee a rich result; Google decides display based on the page and current policies.' }
      ],
      alert: {
        type: hasPairs ? 'success' : 'warning',
        title: isAr ? 'مخطط الأسئلة الشائعة جاهز' : 'FAQ Schema Ready',
        text: hasPairs
          ? (isAr ? 'الكود ترميز FAQPage صالح. ظهور الأسئلة بشكل منسق في نتائج Google ليس مضمونًا ويخضع لتقدير Google وسياساته.' : 'This is valid FAQPage markup. Whether Google shows it as a rich result is at Google\'s discretion and subject to its policies — it is not guaranteed.')
          : (isAr ? 'اكتب كل سؤال بصيغة Q: وكل إجابة بصيغة A: وبين كل زوج سطر فارغ.' : 'Write each pair as Q: question / A: answer, separated by a blank line.')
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

    // stale rows: hide table rows beyond current breakdown
    for (var r = (res.breakdown ? res.breakdown.length : 0); r < 12; r++) {
      var rl = document.getElementById('table-lbl-' + r);
      if (rl && rl.parentNode) rl.parentNode.style.display = 'none';
      else if (!rl) break;
    }
    if (res.breakdown) for (var r2 = 0; r2 < res.breakdown.length; r2++) {
      var rl2 = document.getElementById('table-lbl-' + r2);
      if (rl2 && rl2.parentNode) rl2.parentNode.style.display = '';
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مولد كود الأسئلة الشائعة FAQ Schema المنظم مع معاينة اتجاه اليمين' + ' (' + APP_ID + ') ===\n\n';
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
