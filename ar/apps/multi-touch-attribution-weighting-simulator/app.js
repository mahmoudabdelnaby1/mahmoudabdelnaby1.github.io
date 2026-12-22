/**
 * APP-072: Multi-Touch Attribution Weighting Model Simulator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-072';
  var outputsList = ["Revenue Allocated per Channel across 5 Attribution Models", "Comparative Attribution Matrix Table (First-Click vs Last-Click vs Position-Based)", "Top-of-Funnel Brand Lift Underestimation Warning", "Strategic Budget Rebalancing Recommendation"];
  var defaultValues = {"total_conversion_revenue":100000,"touchpoint_order":"TikTok -> Meta -> Google Search","time_decay_halflife_days":7};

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
    var revenue=Math.max(0,num(inp.total_conversion_revenue,100000)), half=Math.max(0,num(inp.time_decay_halflife_days,7));
    var points=String(inp.touchpoint_order||'').split(/->|→|,|>/).map(function(s){return s.trim();}).filter(Boolean);
    if(!points.length)return {metrics:[{label:isAr?'رصيد اللمسة الأولى':'First-Touch Credit',val:'N/A'},{label:isAr?'رصيد اللمسة الأخيرة':'Last-Touch Credit',val:'N/A'},{label:isAr?'إجمالي الإيرادات':'Total Revenue',val:'N/A'}],breakdown:[{label:isAr?'نقاط التماس':'Touchpoints',val:isAr?'أدخل نقاط التماس بالترتيب':'Enter touchpoints in order'},{label:isAr?'النموذج الموضعي':'Position-Based',val:'N/A'},{label:isAr?'التناقص الزمني':'Time-Decay',val:'N/A'},{label:isAr?'عمر النصف':'Half-Life',val:half+(isAr?' يوم':' days')}],alert:{type:'warning',title:isAr?'لا توجد نقاط تماس':'No touchpoints',text:isAr?'أدخل نقاط التماس أولًا؛ لن يتم استخدام مثال افتراضي.':'Enter touchpoints first; no placeholder journey is used.'}};
    var n=points.length, posW=[], decayW=[], i;
    for(i=0;i<n;i++)posW.push(n===1?1:(n===2?0.5:(i===0||i===n-1?0.4:0.2/(n-2))));
    var dSum=0; for(i=0;i<n;i++){var w=half>0?Math.pow(0.5,((n-1-i)*7)/half):(i===n-1?1:0);decayW.push(w);dSum+=w;}
    decayW=decayW.map(function(w){return w/Math.max(0.0001,dSum);});
    var money=function(w){return Math.round(revenue*w).toLocaleString();};
    var rows=points.slice(0,3).map(function(p,i){return {label:p,val:money(posW[i])+' ('+Math.round(posW[i]*100)+'%) '+(isAr?'موضعي':'position-based')+' · '+money(decayW[i])+' '+(isAr?'تناقص زمني':'time-decay')};});
    if(n>3){var rp=posW.slice(3).reduce(function(x,y){return x+y;},0),rd=decayW.slice(3).reduce(function(x,y){return x+y;},0);
      rows.push({label:points.slice(3).join(' + '),val:money(rp)+' ('+Math.round(rp*100)+'%) · '+money(rd)+' '+(isAr?'تناقص زمني':'time-decay')});}
    else rows.push({label:isAr?'عمر النصف للتناقص الزمني':'Time-Decay Half-Life',val:half+(isAr?' يوم':' days')+' · '+(isAr?'آخر لمسة':'last touch')+' '+Math.round(decayW[n-1]*100)+'%'});
    return {metrics:[{label:isAr?'رصيد اللمسة الأولى':'First-Touch Credit',val:money(posW[0])+' ('+Math.round(posW[0]*100)+'%)'},
      {label:isAr?'رصيد اللمسة الأخيرة':'Last-Touch Credit',val:money(posW[n-1])+' ('+Math.round(posW[n-1]*100)+'%)'},
      {label:isAr?'إجمالي الإيرادات الموزعة':'Total Revenue Attributed',val:Math.round(revenue).toLocaleString()+' · '+n+(isAr?' نقاط تماس':' touchpoints')}],
    breakdown:rows,
    alert:{type:'info',title:isAr?'مقارنة النموذج الموضعي والتناقص الزمني':'Position-Based vs Time-Decay',
      text:isAr?'النموذج الموضعي يكافئ أول وآخر لمسة، والتناقص الزمني يرجح اللمسات الأقرب للشراء حسب عمر النصف؛ لا تحكم على قنوات الاكتشاف باللمسة الأخيرة فقط.':'Position-based rewards first/last touch; time-decay weights touches nearer purchase by half-life. Never judge discovery channels on last touch alone.'}};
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'محاكي نماذج العزو التسويقي: أول نقرة، آخر نقرة، خطي، وتناقص زمني' + ' (' + APP_ID + ') ===\n\n';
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
