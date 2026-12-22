/**
 * APP-052: Barter vs Paid Influencer Collaboration ROI Calculator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-052';
  var outputsList = ["Effective True Cost per Guaranteed Published Post (Barter vs Paid)", "Financial Risk Assessment (Unpublished Gift Loss)", "Optimal Recommendation (Go Barter / Go Contracted Paid / Skip)", "Required Product Sales to Break Even on Each Method"];
  var defaultValues = {"gifted_product_retail_val": 450, "gifted_product_cogs": 130, "expected_posting_probability_pct": 45, "paid_sponsorship_fee": 3500};


  function parseNum(v, def) {
    if (typeof v === 'number' && isFinite(v)) return v;
    var m = String(v === null || v === undefined ? '' : v).replace(/,/g, '').match(/-?\d+(?:\.\d+)?/);
    var n = m ? parseFloat(m[0]) : NaN;
    return isFinite(n) ? n : def;
  }
  function pos(v, def) { var n = parseNum(v, 0); return n > 0 ? n : def; }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = parseNum(el.value, 0);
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
    var retail = pos(inp.gifted_product_retail_val, 450);
    var cogs = pos(inp.gifted_product_cogs, 130);
    var prob = Math.min(100, Math.max(1, pos(inp.expected_posting_probability_pct, 45))) / 100;
    var paidFee = pos(inp.paid_sponsorship_fee, 3500);
    var giftCost = cogs + 30;
    var barterCostPerPost = giftCost / prob;
    var paidCostPerPost = paidFee + giftCost;
    var savingsPct = paidCostPerPost > 0 ? ((paidCostPerPost - barterCostPerPost) / paidCostPerPost) * 100 : 0;
    var perceivedValuePerGift = retail * prob;
    var retailMultiple = giftCost > 0 ? retail / giftCost : 0;
    var giftsForTenPosts = Math.ceil(10 / prob);
    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'تكلفة المنشور عبر الإهداء (Barter)' : 'Effective Barter Cost/Post', val: barterCostPerPost.toFixed(2) + ' SAR' },
        { label: isAr ? 'تكلفة المنشور المدفوع المضمون' : 'Guaranteed Paid Deal Cost', val: paidCostPerPost.toFixed(2) + ' SAR' },
        { label: isAr ? 'نسبة التوفير عبر استراتيجية الإهداء' : 'Savings via Gifting Strategy', val: savingsPct.toFixed(1) + '%' }
      ],
      breakdown: [
        { label: isAr ? 'القيمة المدركة للمنتج المهدى مقابل تكلفته' : 'Gift Retail Value vs True Cost', val: fmt(retail) + ' SAR retail · ' + retailMultiple.toFixed(1) + 'x the ' + fmt(giftCost) + ' SAR cost' },
        { label: isAr ? 'القيمة المتوقعة لكل هدية حسب احتمال النشر' : 'Expected Perceived Value per Gift', val: perceivedValuePerGift.toFixed(2) + ' SAR at ' + (prob * 100).toFixed(0) + '% posting rate' },
        { label: isAr ? 'عدد الهدايا اللازمة لعشرة منشورات متوقعة' : 'Gifts Needed for 10 Expected Posts', val: giftsForTenPosts + ' gifts · ' + fmt(giftsForTenPosts * giftCost) + ' SAR total cost' },
        { label: isAr ? 'مقارنة التكلفة مع التعاقد المدفوع' : 'Cost Comparison vs Direct Paid Fee', val: (barterCostPerPost > 0 ? (paidCostPerPost / barterCostPerPost).toFixed(1) : '0') + 'x cheaper via barter' }
      ],
      alert: {
        type: savingsPct > 50 ? 'success' : 'info',
        title: isAr ? 'استراتيجية الإهداء (Barter) توفر ميزانية ضخمة' : 'Gifting GTM Highly Recommended',
        text: isAr ? ('منتج قيمته ' + fmt(retail) + ' ريال يكلفك فعلياً ' + fmt(giftCost) + ' ريال، وإرساله إلى ' + giftsForTenPosts + ' مؤثراً يستهدف 10 منشورات متوقعة.') : ('A ' + fmt(retail) + ' SAR retail product costs you ' + fmt(giftCost) + ' SAR out of pocket; gifting ' + giftsForTenPosts + ' creators targets 10 expected posts.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'حاسبة جدوى وعائد الإهداءات والتعاون بالتبادل Barter مقابل الدفع النقدي' + ' (' + APP_ID + ') ===\n\n';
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
