/**
 * APP-036: WhatsApp Business Profile Bio & Catalog Character Formatter
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-036';
  var outputsList = ["Remaining Character Count / Overflow Alert", "Live Visual WhatsApp Profile Preview (RTL Card)", "Applied Formatting Toolbar (Bold, Italic, Strikethrough, Monospace, Bullet Lists)", "Copyable Ready-to-Paste Formatted Text"];
  var defaultValues = {"field_type": "business_description_512", "content": "متجر عبايات خليجية فاخرة — شحن سريع ودفع آمن"};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = String(el.value).trim() === '' ? NaN : parseFloat(String(el.value).replace(/[^0-9.\-]/g, ''));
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
    var fields = {
      business_description_512: { ar: 'وصف النشاط التجاري', en: 'Business Description', limit: 512 },
      status_139: { ar: 'الحالة', en: 'Status', limit: 139 },
      catalog_item_256: { ar: 'وصف منتج في الكتالوج', en: 'Catalog Item', limit: 256 }
    };
    var f = fields[inp.field_type] || fields.business_description_512;
    var raw = (inp.content || '').trim();
    var isAr = (lang === 'ar');
    var lines = raw ? raw.split(/\r?\n/).map(function(s) { return s.trim(); }).filter(Boolean) : [];
    var formatted = lines.map(function(line, idx) {
      return idx === 0 ? '*' + line.replace(/\*/g, '') + '*' : '• ' + line;
    }).join('\n');
    var isEmpty = !formatted;
    var len = formatted.length;
    var remaining = f.limit - len;
    var over = remaining < 0;
    var safe = over ? formatted.slice(0, Math.max(0, f.limit - 1)) + '…' : formatted;
    return {
      metrics: [
        { label: isAr ? ('طول النص (أقصى حد ' + f.limit + ')') : ('Text Length (Max ' + f.limit + ')'), val: len + ' / ' + f.limit },
        { label: isAr ? 'الحروف المتبقية' : 'Remaining Characters', val: remaining.toString() },
        { label: isAr ? 'حالة التوافق مع واتساب' : 'WhatsApp Field Status', val: isEmpty ? (isAr ? 'فارغ — اكتب النص أولًا' : 'Empty — write text first') : (over ? (isAr ? 'يتجاوز الحد — استخدم النسخة المختصرة' : 'Over limit — use the trimmed version') : (isAr ? 'متوافق وجاهز للصق' : 'Compliant and ready to paste')) }
      ],
      breakdown: [
        { label: isAr ? 'الحقل المختار وحده الأقصى' : 'Selected Field & Limit', val: (isAr ? f.ar : f.en) + ' · ' + f.limit },
        { label: isAr ? 'النص المنسق الجاهز للصق' : 'Formatted Text Ready to Paste', val: safe },
        { label: isAr ? 'النص قبل التنسيق' : 'Original Text', val: raw || (isAr ? 'فارغ' : 'Empty') },
        { label: isAr ? 'الحروف المتبقية المتاحة' : 'Remaining Allowed Characters', val: remaining.toString() }
      ],
      alert: {
        type: over ? 'warning' : 'success',
        title: isAr ? (over ? 'النص أطول من حد الحقل' : 'نص منسق مكتمل ضمن الحد') : (over ? 'Text Exceeds the Field Limit' : 'Formatted Text Within Limit'),
        text: isAr ? ('حقل ' + f.ar + ' يقبل حتى ' + f.limit + ' حرفاً؛ نصك المنسق ' + len + ' حرفاً' + (over ? '، فجهزنا نسخة مختصرة آمنة للصق.' : ' وجاهز للصق مباشرة في واتساب.')) : ('The ' + f.en + ' field allows up to ' + f.limit + ' characters; your formatted text is ' + len + (over ? ', so a safe trimmed version is ready.' : ' and ready to paste into WhatsApp.'))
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

    // Update table breakdown rows (dynamic: create missing rows)
    if (res.breakdown) {
      var firstLbl = document.getElementById('table-lbl-0');
      if (firstLbl && firstLbl.parentNode) {
        var tbody = (firstLbl.closest ? firstLbl.closest('tbody') : null) || (firstLbl.parentNode && firstLbl.parentNode.parentNode);
        for (var r = 0; r < res.breakdown.length; r++) {
          if (!document.getElementById('table-lbl-' + r)) {
            var tr = document.createElement('tr');
            tr.innerHTML = '<td style="font-weight:600;" id="table-lbl-' + r + '"></td><td style="text-align:end;font-weight:700;" id="table-val-' + r + '">--</td>';
            tbody.appendChild(tr);
          }
        }
        for (var r2 = res.breakdown.length; document.getElementById('table-lbl-' + r2); r2++) {
          var row = document.getElementById('table-lbl-' + r2).parentNode;
          row.style.display = 'none';
        }
        for (var r3 = 0; r3 < res.breakdown.length; r3++) {
          document.getElementById('table-lbl-' + r3).parentNode.style.display = '';
        }
      }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'أداة تنسيق نبذة الواتساب والكتالوج بأفضل طول مسموح وتنسيقات الخط' + ' (' + APP_ID + ') ===\n\n';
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
