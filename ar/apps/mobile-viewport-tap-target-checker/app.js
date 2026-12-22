/**
 * APP-068: Mobile-First Responsive Layout Viewport & Tap Target Checker
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-068';
  var outputsList = ["Google Mobile-Friendly Touch Target Pass/Fail Status", "Thumb Zone Ergonomics Rating (Easy Reach / Stretch / Hard to Reach)", "Accidental Mis-Click Risk Probability Score", "Optimal CSS Snippet for Mobile Sticky Buy Bar"];
  var defaultValues = {"button_height_px":48,"button_width_type":"full_width","spacing_between_links_px":12,"thumb_zone_position":"sticky_bottom"};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = parseFloat(String(el.value).replace(/,/g, '').replace(/[^0-9.\-]/g, '')) || 0;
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
    var num=function(v,d){var n=parseFloat(String(v==null?'':v).replace(/,/g,'').replace(/[^0-9.\-]/g,''));return isFinite(n)?n:d;}; var isAr=(lang==='ar');
    var h=Math.max(1,num(inp.button_height_px,48)), s=Math.max(0,num(inp.spacing_between_links_px,12));
    var width=inp.button_width_type||'full_width', pos=inp.thumb_zone_position||'sticky_bottom';
    var hScore=h>=48?40:(h>=44?32:(h>=36?20:8)), sScore=s>=12?25:(s>=8?20:(s>=4?10:0));
    var wScore=width==='full_width'?20:(width==='auto'?14:8), pScore=pos==='sticky_bottom'?15:(pos==='middle'?9:4);
    var score=hScore+sScore+wScore+pScore;
    var widthName={full_width:isAr?'عرض كامل 100%':'Full width 100%',auto:isAr?'عرض تلقائي':'Auto width',fixed_px:isAr?'عرض ثابت':'Fixed pixels'}[width]||width;
    var posName={sticky_bottom:isAr?'شريط ثابت أسفل الشاشة':'Sticky bottom bar',middle:isAr?'منتصف الصفحة':'Middle of page',top_header:isAr?'أعلى الصفحة':'Top header'}[pos]||pos;
    return {metrics:[{label:isAr?'مطابقة مساحة النقر (WCAG)':'Tap Target Compliance',val:h>=48?(isAr?'مطابق (>= 48px)':'Pass (>= 48px)'):(isAr?'صغير جداً (< 48px)':'Fail (< 48px)')},
      {label:isAr?'سهولة وصول الإبهام':'Thumb-Zone Reach',val:pos==='sticky_bottom'?(isAr?'سهل جداً':'Easy reach'):(pos==='middle'?(isAr?'متوسط':'Stretch'):(isAr?'صعب':'Hard to reach'))},
      {label:isAr?'تقييم تجربة الجوال':'Mobile Ergonomics Score',val:score+' / 100'}],
    breakdown:[{label:isAr?'ارتفاع الزر':'Button Height',val:h+'px ('+hScore+'/40 · '+(isAr?'المعيار 48px':'standard 48px')+')'},
      {label:isAr?'عرض الزر':'Button Width',val:widthName+' ('+wScore+'/20)'},
      {label:isAr?'المسافة بين العناصر القابلة للنقر':'Spacing Between Clickable Items',val:s+'px ('+sScore+'/25 · '+(isAr?'المعيار >= 8px':'standard >= 8px')+')'},
      {label:isAr?'موضع الزر على الشاشة':'Screen Placement',val:posName+' ('+pScore+'/15)'}],
    alert:{type:score>=85?'success':'warning',title:isAr?'حكم قابلية النقر على الجوال':'Mobile Tap-Target Verdict',
      text:score>=85?(isAr?'الزر مريح للإبهام ومطابق لمعايير مساحة النقر والتباعد.':'Button is thumb-friendly and meets tap-target size and spacing standards.'):(isAr?'ارفع الارتفاع إلى 48px على الأقل، وزد التباعد إلى 8px فأكثر، وضع الزر أسفل الشاشة بعرض كامل.':'Raise height to at least 48px, spacing to 8px+, and place a full-width button at the bottom.')}};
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مدقق استجابة مقاسات الأزرار وسهولة النقر بالإبهام على الهواتف المحمولة' + ' (' + APP_ID + ') ===\n\n';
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
