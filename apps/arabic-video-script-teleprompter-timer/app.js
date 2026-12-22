/**
 * APP-046: Arabic Video Script Teleprompter & WPM Duration Calculator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-046';
  var outputsList = ["Exact Estimated Spoken Duration (Minutes : Seconds)", "Total Word and Syllable Count", "Duration Over-Budget Alert", "Interactive Browser-Based Teleprompter View with Adjustable Speed", "Script Trimming Suggestion (Cut X words to hit target seconds)"];
  var defaultValues = {"script_text": "إذا كنت تعاني من ارتفاع تكلفة إعلانات متجرك الإلكتروني فهذا الفيديو لك. المشكلة ليست في الميزانية، المشكلة في خطاف الفيديو وصفحة الهبوط. في ثلاث خطوات بسيطة: ابدأ بسؤال صادم، وضح الحل في أول عشر ثوان، وضع دعوة واضحة للشراء مع كود خصم حصري.", "pacing_style": "standard_130", "target_max_seconds": 30};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        var raw = String(el.value === null || el.value === undefined ? '' : el.value).trim().replace(/,/g, '');
        inputs[el.id] = /^-?\d+(\.\d+)?$/.test(raw) ? parseFloat(raw) : NaN;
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
    var NA = isAr ? 'غير متاح' : 'N/A';
    var script = typeof inp.script_text === 'string' ? inp.script_text : '';
    var paceMap = { energetic_150: 150, standard_130: 130, deliberate_110: 110 };
    var wpm = Object.prototype.hasOwnProperty.call(paceMap, inp.pacing_style) ? paceMap[inp.pacing_style] : NaN;
    var targetSec = inp.target_max_seconds; // NaN = empty/invalid, 0/negative = invalid target (never replaced by 30)
    var targetOk = isFinite(targetSec) && targetSec > 0;
    var words = script.trim() ? script.trim().split(/\s+/).filter(function(w){ return w.length > 0; }) : [];
    var wordCount = words.length;
    var hasScript = wordCount > 0;
    var durationSec = (hasScript && isFinite(wpm)) ? Math.round((wordCount / wpm) * 60) : NaN;
    var diff = (isFinite(durationSec) && targetOk) ? durationSec - targetSec : NaN;
    var targetWords = (targetOk && isFinite(wpm)) ? Math.floor((targetSec / 60) * wpm) : NaN;
    var mmss = isFinite(durationSec) ? Math.floor(durationSec / 60) + ':' + ('0' + (durationSec % 60)).slice(-2) : NA;
    var rec, alertType, alertTitle, alertText;
    if (!hasScript) {
      rec = isAr ? 'أدخل نص السكريبت أولاً' : 'Enter the script text first';
      alertType = 'warning'; alertTitle = isAr ? 'لا يوجد نص لحسابه' : 'No script to time';
      alertText = isAr ? 'النص الفارغ لا يُحسب كسكريبت مثالي؛ الصق النص لمعرفة مدته.' : 'An empty script is not a perfect fit; paste the text to time it.';
    } else if (!isFinite(wpm)) {
      rec = NA + (isAr ? ' — سرعة إلقاء غير صالحة' : ' — invalid pacing selection');
      alertType = 'warning'; alertTitle = isAr ? 'سرعة إلقاء غير صالحة' : 'Invalid pacing';
      alertText = isAr ? 'اختر سرعة إلقاء من القائمة لحساب المدة.' : 'Choose a pacing option to calculate duration.';
    } else if (!targetOk) {
      rec = NA + (isAr ? ' — أدخل مدة مستهدفة أكبر من صفر' : ' — enter a target above 0 seconds');
      alertType = 'warning'; alertTitle = isAr ? 'مدة مستهدفة غير صالحة' : 'Invalid target duration';
      alertText = isAr ? 'المدة المستهدفة الفارغة أو الصفرية أو السالبة لا تُستبدل بقيمة افتراضية.' : 'An empty, zero or negative target is not replaced with a default.';
    } else if (diff > 3) {
      rec = isAr ? 'احذف حوالي ' + Math.max(1, wordCount - targetWords) + ' كلمة ليناسب الـ ' + targetSec + ' ثانية' : 'Trim about ' + Math.max(1, wordCount - targetWords) + ' words to fit ' + targetSec + ' sec';
      alertType = 'warning'; alertTitle = isAr ? 'تنبيه تجاوز مدة الفيديو' : 'Over target duration';
      alertText = isAr ? 'المدة المتوقعة تتجاوز الهدف بمقدار ' + diff + ' ثانية.' : 'Projected duration exceeds the target by ' + diff + ' sec.';
    } else if (diff < -3) {
      rec = isAr ? 'أقصر من الهدف؛ يمكنك إضافة حوالي ' + Math.max(0, targetWords - wordCount) + ' كلمة' : 'Under target; you can add about ' + Math.max(0, targetWords - wordCount) + ' words';
      alertType = 'info'; alertTitle = isAr ? 'أقصر من المدة المستهدفة' : 'Under target duration';
      alertText = isAr ? 'المدة المتوقعة أقل من الهدف بمقدار ' + Math.abs(diff) + ' ثانية.' : 'Projected duration is ' + Math.abs(diff) + ' sec under the target.';
    } else {
      rec = isAr ? 'الاسكريبت جاهز ومثالي للتصوير' : 'Script fits duration (within 3 sec)';
      alertType = 'success'; alertTitle = isAr ? 'توقيت مثالي ضمن الهدف' : 'On target';
      alertText = isAr ? 'المدة المتوقعة ضمن 3 ثوانٍ من الهدف المحدد.' : 'Projected duration is within 3 seconds of your target.';
    }
    return {
      metrics: [
        { label: isAr ? 'زمن إلقاء الاسكريبت المتوقع' : 'Estimated Script Duration', val: isFinite(durationSec) ? mmss + ' (' + durationSec + ' ' + (isAr ? 'ثانية' : 'sec') + ')' : NA },
        { label: isAr ? 'مدة الفيديو المستهدفة' : 'Target Length', val: targetOk ? targetSec + ' ' + (isAr ? 'ثانية' : 'sec') : NA },
        { label: isAr ? 'إجمالي عدد كلمات الاسكريبت' : 'Total Script Words', val: wordCount + ' ' + (isAr ? 'كلمة' : 'words') }
      ],
      breakdown: [
        { label: isAr ? 'المدة التقديرية للإلقاء الطبيعي' : 'Projected Speaking Time', val: isFinite(durationSec) ? durationSec + ' ' + (isAr ? 'ثانية' : 'seconds') : NA },
        { label: isAr ? 'الفارق عن المدة المحددة' : 'Variance from Target', val: isFinite(diff) ? (diff === 0 ? (isAr ? 'مطابق تماماً' : 'Exact match') : ((diff > 0 ? '+' : '') + diff + ' ' + (isAr ? 'ثانية' : 'sec'))) : NA },
        { label: isAr ? 'سرعة الإلقاء المعتمدة' : 'Speaking Pace Applied', val: isFinite(wpm) ? wpm + ' WPM' : NA },
        { label: isAr ? 'توصية التعديل' : 'Editing Recommendation', val: rec },
        { label: isAr ? 'عدد الكلمات المناسب للهدف' : 'Word Budget for Target', val: isFinite(targetWords) ? targetWords + ' ' + (isAr ? 'كلمة' : 'words') : NA }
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

    for (var mx = (res.metrics ? res.metrics.length : 0); mx < 8; mx++) {
      var xv = document.getElementById('val-metric-' + mx), xl = document.getElementById('lbl-metric-' + mx);
      if (xv) xv.textContent = ''; if (xl) xl.textContent = '';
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

    for (var bx = (res.breakdown ? res.breakdown.length : 0); bx < 8; bx++) {
      var bl = document.getElementById('table-lbl-' + bx), bv = document.getElementById('table-val-' + bx);
      if (bl) bl.textContent = ''; if (bv) bv.textContent = '';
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'حاسبة مدة ومعدل قراءة سكريبت الفيديو الإعلاني باللغة العربية WPM' + ' (' + APP_ID + ') ===\n\n';
    text += (isAr ? '[المدخلات]:\n' : '[Inputs]:\n');
    for (var k in inputs) {
      text += '  • ' + k + ': ' + inputs[k] + '\n';
    }
    text += '\n' + (isAr ? '[النتائج الرئيسية]:\n' : '[Key Results]:\n');
    if (res.metrics) {
      for (var j = 0; j < res.metrics.length; j++) {
        text += '  • ' + res.metrics[j].label + ': ' + res.metrics[j].val + '\n';
      }
    }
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
