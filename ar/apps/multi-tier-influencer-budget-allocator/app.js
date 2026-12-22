/**
 * APP-058: Multi-Tier Influencer Budget Allocator (Nano, Micro, Macro)
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-058';
  var outputsList = ["Recommended Budget Split by Tier (Macro %, Micro %, Nano %)", "Target Number of Creators to Contract in Each Tier", "Projected Total Reach and Impression Count", "Projected Total Engagement Actions (Likes, Shares, Comments)", "Campaign Execution Timeline by Tier"];
  var defaultValues = {"total_budget":50000,"primary_objective":"conversions","target_country":"saudi_arabia"};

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
    var budget=Math.max(100,num(inp.total_budget,50000)), obj=inp.primary_objective||'conversions', country=inp.target_country||'saudi_arabia';
    var splits={awareness:[10,25,30,35],conversions:[25,50,20,5],ugc:[45,40,15,0]}, split=splits[obj]||splits.conversions;
    var markets={saudi_arabia:{curr:'SAR',fee:[800,3500,12000,40000],reach:1},uae:{curr:'AED',fee:[700,3000,10000,35000],reach:0.85},egypt:{curr:'EGP',fee:[2500,10000,35000,120000],reach:1.6}};
    var m=markets[country]||markets.saudi_arabia;
    var amounts=split.map(function(p){return budget*p/100;});
    var creators=amounts.map(function(v,i){return Math.floor(v/m.fee[i]);});
    var totalCreators=creators.reduce(function(x,y){return x+y;},0);
    var reach=Math.round((creators[0]*6000+creators[1]*35000+creators[2]*150000+creators[3]*600000)*m.reach);
    var objName={awareness:isAr?'الوعي والوصول':'Awareness & Reach',conversions:isAr?'تحويلات مباشرة':'Direct Conversions',ugc:isAr?'إثبات اجتماعي وUGC':'Social Proof & UGC'}[obj]||obj;
    var tier=function(i,en,ar){return {label:(isAr?ar:en)+' ('+split[i]+'%)',val:Math.round(amounts[i]).toLocaleString()+' '+m.curr+' · ~'+creators[i]+(isAr?' صانع محتوى':' creators')};};
    return {metrics:[{label:isAr?'حصة الميكرو (Micro)':'Micro-Creators Allocation',val:Math.round(amounts[1]).toLocaleString()+' '+m.curr},
      {label:isAr?'إجمالي صناع المحتوى':'Total Creators to Contract',val:String(totalCreators)},
      {label:isAr?'الوصول المتوقع':'Projected Reach',val:reach.toLocaleString()}],
    breakdown:[tier(0,'Nano Influencers (1k-10k)','النانو (1k-10k)'),tier(1,'Micro Influencers (10k-50k)','الميكرو (10k-50k)'),
      tier(2,'Mid-Tier Influencers (50k-250k)','الفئة المتوسطة (50k-250k)'),tier(3,'Macro Influencers (250k+)','الكبار Macro (250k+)'),
      {label:isAr?'الهدف والسوق':'Objective & Market',val:objName+' · '+country.replace(/_/g,' ').toUpperCase()+' ('+m.curr+')'}],
    alert:{type:'success',title:isAr?'توزيع ميزانية المؤثرين حسب الهدف':'Creator Budget Split by Objective',
      text:isAr?'عدّل التوزيع حسب الهدف: التحويلات تعتمد على النانو والميكرو، والوصول يحتاج وزنًا أكبر للفئات الأعلى. أعداد الصناع تقديرية حسب متوسطات السوق.':'Shift weight by goal: conversions favour nano/micro trust, reach needs heavier upper tiers. Creator counts use market-average fees.'}};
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'موزع ميزانية الحملات على المشاهير حسب فئات المتابعين لتحقيق أعلى وصول' + ' (' + APP_ID + ') ===\n\n';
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
