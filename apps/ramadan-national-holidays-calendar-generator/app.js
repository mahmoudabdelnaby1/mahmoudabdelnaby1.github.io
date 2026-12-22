/**
 * APP-044: Ramadan & National Holidays Campaign Content Calendar Generator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-044';
  var outputsList = ["Chronological Seasonal Campaign Timeline", "Key Shopping Windows (Pre-Ramadan, Gifting Week, White Friday, Back to School, National Days)", "Creative Asset Kick-Off Deadlines", "Downloadable iCal / ICS Calendar File or Printable PDF Matrix"];
  var defaultValues = {"target_countries": "egypt", "planning_year": "2026", "campaign_lead_time_weeks": 4};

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
    var ctry = inp.target_countries || 'egypt';
    var yr = String(inp.planning_year || '2026');
    var lead = Math.min(26, Math.max(0, inp.campaign_lead_time_weeks == null ? 4 : inp.campaign_lead_time_weeks));
    var isAr = (lang === 'ar');
    var byCountry = {
      egypt: [
        { name: isAr ? 'عيد الأم' : "Mother's Day", date: '21 ' + (isAr ? 'مارس' : 'Mar') + ' ' + yr, window: isAr ? 'هدايا الأمهات والمجوهرات والأجهزة' : 'Gifts, jewellery and appliances' },
        { name: isAr ? 'شهر رمضان وعيد الفطر' : 'Ramadan & Eid Al-Fitr', date: (isAr ? 'فبراير - مارس ' : 'Feb-Mar ') + yr, window: isAr ? 'ذروة الأغذية والياميش والملابس' : 'Food, Ramadan goods and fashion peak' },
        { name: isAr ? 'الجمعة البيضاء' : 'White Friday', date: (isAr ? 'نوفمبر ' : 'Nov ') + yr, window: isAr ? 'أقوى موسم مبيعات للمتاجر الإلكترونية' : 'Strongest e-commerce sales season' }],
      ksa: [
        { name: isAr ? 'يوم التأسيس السعودي' : 'Saudi Foundation Day', date: '22 ' + (isAr ? 'فبراير' : 'Feb') + ' ' + yr, window: isAr ? 'عروض التأسيس والتراث' : 'Foundation and heritage offers' },
        { name: isAr ? 'شهر رمضان المبارك' : 'Ramadan', date: (isAr ? 'فبراير - مارس ' : 'Feb-Mar ') + yr, window: isAr ? 'ذروة التسوق وموسم الهدايا والإفطار' : 'Shopping, gifting and Iftar peak' },
        { name: isAr ? 'عيد الفطر السعيد' : 'Eid Al-Fitr', date: (isAr ? 'مارس ' : 'Mar ') + yr, window: isAr ? 'عروض الملابس والعطور وهدايا العيد' : 'Fashion, perfume and Eid gifts' },
        { name: isAr ? 'اليوم الوطني السعودي' : 'Saudi National Day', date: '23 ' + (isAr ? 'سبتمبر' : 'Sep') + ' ' + yr, window: isAr ? 'أكبر موسم تخفيضات وطني' : 'Largest national sale season' },
        { name: isAr ? 'الجمعة البيضاء' : 'White Friday', date: (isAr ? 'نوفمبر ' : 'Nov ') + yr, window: isAr ? 'ذروة تصريف المخزون ومبيعات العام' : 'Inventory clearance and year-end sales peak' }],
      uae: [
        { name: isAr ? 'مهرجان دبي للتسوق' : 'Dubai Shopping Festival', date: (isAr ? 'يناير - فبراير ' : 'Jan-Feb ') + yr, window: isAr ? 'عروض السياحة والتسوق الكبرى' : 'Tourism and major shopping offers' },
        { name: isAr ? 'شهر رمضان وعيد الفطر' : 'Ramadan & Eid Al-Fitr', date: (isAr ? 'فبراير - مارس ' : 'Feb-Mar ') + yr, window: isAr ? 'ذروة الإنفاق والتجمعات العائلية' : 'Spending and family gathering peak' },
        { name: isAr ? 'اليوم الوطني الإماراتي' : 'UAE National Day', date: '2 ' + (isAr ? 'ديسمبر' : 'Dec') + ' ' + yr, window: isAr ? 'عروض الاتحاد وتخفيضات العطلات' : 'Union offers and holiday sales' }]
    };
    var events = ctry === 'all' ? byCountry.egypt.concat(byCountry.ksa, byCountry.uae) : (byCountry[ctry] || byCountry.egypt);
    var marketName = { egypt: isAr ? 'مصر' : 'Egypt', ksa: isAr ? 'السعودية' : 'Saudi Arabia', uae: isAr ? 'الإمارات' : 'UAE', all: isAr ? 'مصر والسعودية والإمارات' : 'Egypt, Saudi Arabia & UAE' }[ctry] || ctry;
    return {
      metrics: [
        { label: isAr ? 'عدد المواسم التسويقية الكبرى' : 'Major Seasonal Events', val: events.length + (isAr ? ' مواسم' : ' key peaks') },
        { label: isAr ? 'السوق المستهدف' : 'Target Country Market', val: marketName },
        { label: isAr ? 'سنة التخطيط' : 'Campaign Year', val: yr }],
      breakdown: events.map(function(e) { return { label: e.name + ' (' + e.date + ')', val: e.window + (isAr ? ' — ابدأ التجهيز قبلها بـ ' : ' — start production ') + lead + (isAr ? ' أسابيع' : ' weeks ahead') }; }),
      alert: { type: 'info', title: isAr ? 'خريطة المواسم التسويقية المعتمدة' : 'Seasonal Peak Campaign Plan',
        text: isAr ? ('ابدأ تجهيز الحملات والمحتوى قبل كل موسم في ' + yr + ' بـ ' + lead + ' أسابيع لتفادي تضخم أسعار المزادات.') : ('Start creative and campaign production ' + lead + ' weeks before each ' + yr + ' peak to avoid auction inflation.') }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مولد جدول محتوى المواسم والأعياد الوطنية لمصر والسعودية والإمارات' + ' (' + APP_ID + ') ===\n\n';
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
