/**
 * APP-061: MENA Landing Page RTL Visual Hierarchy & Trust Badge Auditor
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-061';
  var outputsList = ["MENA Conversion Readiness Score (0 - 100)", "Critical Trust Gaps Identified", "High-Impact Fix Recommendations for Egypt/GCC Shoppers", "Downloadable Arabic CRO Best Practice Checklist"];
  var defaultValues = {"target_country":"saudi_arabia","has_local_payments":"yes","has_whatsapp_support":"yes","has_commercial_registration":"yes","cta_position_rtl":"yes"};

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
    var isAr=(lang==='ar');
    var market={saudi_arabia:{name:isAr?'السعودية':'Saudi Arabia',pay:isAr?'مدى / تابي / Apple Pay':'Mada / Tabby / Apple Pay',w:[30,30,20,20]},
      egypt:{name:isAr?'مصر':'Egypt',pay:isAr?'ميزة / فوري / الدفع عند الاستلام':'Meeza / Fawry / Cash on Delivery',w:[20,30,30,20]},
      uae:{name:isAr?'الإمارات':'UAE',pay:isAr?'تابي / تمارا / Apple Pay':'Tabby / Tamara / Apple Pay',w:[25,25,20,30]}}[inp.target_country]||{name:isAr?'السعودية':'Saudi Arabia',pay:isAr?'مدى / تابي / Apple Pay':'Mada / Tabby / Apple Pay',w:[30,30,20,20]};
    var yes=function(v){return v==='yes';};
    var cr=yes(inp.has_commercial_registration)?market.w[0]:0, pay=yes(inp.has_local_payments)?market.w[1]:0;
    var wa=yes(inp.has_whatsapp_support)?market.w[2]:0, cta=yes(inp.cta_position_rtl)?market.w[3]:0;
    var score=cr+pay+wa+cta, gaps=[];
    if(!cr)gaps.push(isAr?'التوثيق الرسمي':'official registration'); if(!pay)gaps.push(market.pay);
    if(!wa)gaps.push('WhatsApp'); if(!cta)gaps.push(isAr?'زر شراء ثابت':'sticky CTA');
    var status=score>=80?(isAr?'جاهزة للتحويل بثقة عالية':'High Trust & Conversion Ready'):(score>=50?(isAr?'ثقة متوسطة تحتاج تحسين':'Moderate Trust'):(isAr?'عوامل شك مرتفعة':'High Friction / Suspicion'));
    return {metrics:[{label:isAr?'مؤشر الثقة الإقليمي (0-100)':'MENA Trust Score',val:score+' / 100'},
      {label:isAr?'جاهزية التحويل':'Conversion Readiness',val:status},
      {label:isAr?'السوق المستهدف':'Target Market',val:market.name}],
    breakdown:[{label:(isAr?'السجل التجاري والتوثيق الرسمي':'Official Business Registration')+' ('+market.w[0]+')',val:cr+' / '+market.w[0]},
      {label:(isAr?'شارات الدفع المحلية: ':'Local Payment Badges: ')+market.pay+' ('+market.w[1]+')',val:pay+' / '+market.w[1]},
      {label:(isAr?'دعم واتساب المباشر':'Live WhatsApp Support')+' ('+market.w[2]+')',val:wa+' / '+market.w[2]},
      {label:(isAr?'زر شراء ثابت على الجوال':'Sticky Mobile CTA Bar')+' ('+market.w[3]+')',val:cta+' / '+market.w[3]}],
    alert:{type:score>=80?'success':(score>=50?'warning':'danger'),
      title:(isAr?'تقييم مصداقية صفحة الهبوط في ':'Landing Page Trust Score — ')+market.name+': '+score+'/100',
      text:gaps.length?((isAr?'أهم النواقص: ':'Top gaps to fix: ')+gaps.join(isAr?'، ':', ')+'.'):(isAr?'الصفحة تحتوي على إشارات الثقة الأساسية لهذا السوق.':'Page carries the core trust signals for this market.')}};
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مدقق الهيكلية البصرية وشارات الثقة لصفحات الهبوط الموجهة للشرق الأوسط' + ' (' + APP_ID + ') ===\n\n';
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
