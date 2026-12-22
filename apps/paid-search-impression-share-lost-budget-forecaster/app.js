/**
 * APP-078: Paid Search Impression Share & Lost Budget Due to Rank Forecaster
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-078';
  var outputsList = ["Total Potential Search Market Demand (Total Available Impressions)", "Uncaptured Impressions Due to Budget Limits", "Uncaptured Impressions Due to Poor Ad Rank/Bids", "Required Budget Increase to Capture 80% Impression Share", "Primary Action Priority (Add Budget vs Fix Landing Page & Quality Score)"];
  var defaultValues = {"current_impressions":42000,"impression_share_pct":42,"lost_is_budget_pct":38,"lost_is_rank_pct":20,"average_cpc":4};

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
    var impressions=Math.max(0,num(inp.current_impressions,42000));
    var share=Math.min(100,Math.max(0,num(inp.impression_share_pct,42)));
    var lostB=Math.min(95,Math.max(0,num(inp.lost_is_budget_pct,38))), lostR=Math.min(95,Math.max(0,num(inp.lost_is_rank_pct,20)));
    var cpc=Math.max(0,num(inp.average_cpc,4)), totalMarket=share>0?impressions/(share/100):null;
    var lostBImpr=totalMarket==null?null:totalMarket*lostB/100, lostRImpr=totalMarket==null?null:totalMarket*lostR/100, ctr=0.05;
    var extraClicks=lostBImpr==null?null:lostBImpr*ctr, extraBudget=extraClicks==null?null:extraClicks*cpc;
    var to80=totalMarket==null?null:Math.max(0,totalMarket*0.8-impressions)*ctr*cpc;
    var priority=lostB>=lostR?(isAr?'زيادة الميزانية أولاً':'Add budget first'):(isAr?'تحسين الترتيب والجودة أولاً':'Fix rank / Quality Score first');
    return {metrics:[{label:isAr?'مرات ظهور ضائعة بسبب الميزانية':'Impressions Lost to Budget',val:lostBImpr==null?'N/A':(lostBImpr==null?'N/A':Math.round(lostBImpr).toLocaleString())},
      {label:isAr?'إجمالي طلب السوق المتاح':'Total Available Market Impressions',val:totalMarket==null?'N/A':(totalMarket==null?'N/A':Math.round(totalMarket).toLocaleString())},
      {label:isAr?'ميزانية إضافية لالتقاط الضائع بالميزانية':'Extra Budget to Capture Budget-Lost Demand',val:extraBudget==null?'N/A':Math.round(extraBudget).toLocaleString()}],
    breakdown:[{label:isAr?'حصة الظهور الحالية':'Current Impression Share',val:share.toFixed(1)+'% · '+Math.round(impressions).toLocaleString()+' / '+(totalMarket==null?'N/A':Math.round(totalMarket).toLocaleString())},
      {label:isAr?'ضائع بسبب الميزانية':'Lost IS (Budget)',val:lostB.toFixed(1)+'% · '+(lostBImpr==null?'N/A':Math.round(lostBImpr).toLocaleString())+(isAr?' ظهور':' impressions')},
      {label:isAr?'ضائع بسبب الترتيب':'Lost IS (Rank)',val:lostR.toFixed(1)+'% · '+(lostRImpr==null?'N/A':Math.round(lostRImpr).toLocaleString())+(isAr?' ظهور':' impressions')},
      {label:isAr?'نقرات إضافية متوقعة (افتراض CTR 5%)':'Extra Clicks at Assumed 5% CTR',val:extraClicks==null?'N/A':Math.round(extraClicks).toLocaleString()+' × CPC '+cpc+' = '+Math.round(extraBudget).toLocaleString()},
      {label:isAr?'ميزانية الوصول إلى 80% حصة ظهور':'Budget to Reach 80% Impression Share',val:(to80==null?'N/A':Math.round(to80).toLocaleString())+' · '+priority}],
    alert:{type:lostB>25?'warning':'success',title:priority,
      text:share===0?(isAr?'حصة ظهور صفر تعني أن إجمالي السوق غير قابل للحساب من مرات الظهور الحالية.':'Zero impression share means total market cannot be derived from current impressions.'):(isAr?'إذا كان الضائع بالميزانية أكبر، فالحملة مقيدة بالإنفاق وزيادة الحد اليومي تلتقط طلبًا موجودًا؛ وإذا كان الضائع بالترتيب أكبر، حسّن الجودة والعروض أولاً. تقدير النقرات يفترض CTR قدره 5%.':'If budget-lost share dominates, the campaign is spend-capped and raising caps captures existing demand; if rank-lost dominates, fix quality and bids first. Click estimates assume 5% CTR.')}};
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'محلل حصة ظهور الإعلانات المفقودة بسبب الميزانية أو رتبة الإعلان' + ' (' + APP_ID + ') ===\n\n';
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
