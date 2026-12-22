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
    var retail = inp.gifted_product_retail_val;   // 0 is true zero, NaN empty/invalid
    var giftCost = inp.gifted_product_cogs;      // label already includes packaging + delivery: no extra fee added
    var probPct = inp.expected_posting_probability_pct;
    var paidFee = inp.paid_sponsorship_fee;
    var retailOk = isFinite(retail) && retail >= 0;
    var costOk = isFinite(giftCost) && giftCost >= 0;
    var probOk = isFinite(probPct) && probPct >= 0 && probPct <= 100;
    var paidOk = isFinite(paidFee) && paidFee >= 0;
    var ok = retailOk && costOk && probOk && paidOk;
    var prob = probOk ? probPct / 100 : NaN;
    var barterCostPerPost = (ok && prob > 0) ? giftCost / prob : NaN; // prob 0 => impossible, never a fake cost
    var paidCostPerPost = ok ? paidFee + giftCost : NaN;
    var savingsPct = (isFinite(barterCostPerPost) && paidCostPerPost > 0) ? ((paidCostPerPost - barterCostPerPost) / paidCostPerPost) * 100 : NaN;
    var perceived = ok ? retail * prob : NaN;
    var retailMultiple = (ok && giftCost > 0) ? retail / giftCost : NaN;
    var giftsForTen = (ok && prob > 0) ? Math.ceil(10 / prob) : NaN;
    var sar = function(v) { return isFinite(v) ? v.toFixed(2) + ' SAR' : NA; };
    var reason = !retailOk ? (isAr ? 'أدخل سعر بيع صفراً أو أكثر.' : 'Enter a retail value of 0 or more.')
      : !costOk ? (isAr ? 'أدخل تكلفة حقيقية صفراً أو أكثر.' : 'Enter a true cost of 0 or more.')
      : !probOk ? (isAr ? 'أدخل احتمال نشر بين 0% و100%.' : 'Enter a posting probability between 0% and 100%.')
      : !paidOk ? (isAr ? 'أدخل أتعاباً مدفوعة صفراً أو أكثر.' : 'Enter a paid fee of 0 or more.') : '';
    var alertType, alertTitle, alertText, comparison;
    if (!ok) { alertType = 'warning'; alertTitle = isAr ? 'مدخلات غير مكتملة' : 'Incomplete inputs'; alertText = reason; comparison = NA; }
    else if (prob === 0) { alertType = 'danger'; alertTitle = isAr ? 'الإهداء لن ينتج منشورات عند احتمال 0%' : 'Barter cannot produce posts at 0% probability';
      alertText = isAr ? 'عند احتمال نشر 0% تكون تكلفة المنشور عبر الإهداء مستحيلة؛ اختر التعاقد المدفوع أو لا تتعاون.' : 'At 0% posting probability the barter cost per post is impossible; choose the paid deal or skip.';
      comparison = isAr ? 'مستحيل عبر الإهداء' : 'Impossible via barter'; }
    else if (barterCostPerPost < paidCostPerPost) { alertType = 'success'; alertTitle = isAr ? 'استراتيجية الإهداء (Barter) أرخص لكل منشور متوقع' : 'Gifting (Barter) Is Cheaper per Expected Post';
      alertText = isAr ? 'منتج قيمته ' + fmt(retail) + ' ريال يكلفك فعلياً ' + fmt(giftCost) + ' ريال، وإرساله إلى ' + giftsForTen + ' مؤثراً يستهدف 10 منشورات متوقعة.' : 'A ' + fmt(retail) + ' SAR retail product costs you ' + fmt(giftCost) + ' SAR; gifting ' + giftsForTen + ' creators targets 10 expected posts.';
      comparison = barterCostPerPost > 0 ? (paidCostPerPost / barterCostPerPost).toFixed(1) + 'x ' + (isAr ? 'أرخص عبر الإهداء' : 'cheaper via barter') : (isAr ? 'الإهداء بلا تكلفة' : 'Barter is cost-free'); }
    else if (barterCostPerPost > paidCostPerPost) { alertType = 'warning'; alertTitle = isAr ? 'التعاقد المدفوع أرخص لكل منشور' : 'Paid Deal Is Cheaper per Post';
      alertText = isAr ? 'تكلفة المنشور المتوقع عبر الإهداء أعلى من التعاقد المدفوع عند احتمال النشر هذا؛ اختر المدفوع.' : 'Expected barter cost per post exceeds the paid deal at this posting rate; choose paid.';
      comparison = paidCostPerPost > 0 ? (barterCostPerPost / paidCostPerPost).toFixed(1) + 'x ' + (isAr ? 'أغلى عبر الإهداء' : 'more expensive via barter') : (isAr ? 'المدفوع بلا تكلفة إضافية' : 'Paid deal adds no cost'); }
    else { alertType = 'info'; alertTitle = isAr ? 'تعادل التكلفتين لكل منشور' : 'Equal Cost per Post';
      alertText = isAr ? 'تكلفة الإهداء المتوقعة تساوي التعاقد المدفوع؛ قرر بناءً على ضمان النشر.' : 'Expected barter cost equals the paid deal; decide on posting certainty.';
      comparison = isAr ? 'متساويتان' : 'Equal'; }
    return {
      metrics: [
        { label: isAr ? 'تكلفة المنشور عبر الإهداء (Barter)' : 'Effective Barter Cost/Post', val: (ok && prob === 0) ? (isAr ? 'مستحيل (احتمال 0%)' : 'Impossible (0% probability)') : sar(barterCostPerPost) },
        { label: isAr ? 'تكلفة المنشور المدفوع المضمون' : 'Guaranteed Paid Deal Cost', val: sar(paidCostPerPost) },
        { label: isAr ? 'نسبة التوفير عبر استراتيجية الإهداء' : 'Savings via Gifting Strategy', val: isFinite(savingsPct) ? savingsPct.toFixed(1) + '%' : NA + (ok && paidCostPerPost === 0 ? (isAr ? ' — تكلفة المدفوع صفر' : ' — paid cost is zero') : '') }
      ],
      breakdown: [
        { label: isAr ? 'القيمة المدركة للمنتج المهدى مقابل تكلفته' : 'Gift Retail Value vs True Cost', val: ok ? fmt(retail) + (isAr ? ' ريال سعر بيع · ' : ' SAR retail · ') + (isFinite(retailMultiple) ? retailMultiple.toFixed(1) + (isAr ? 'x تكلفة ' : 'x the ') + fmt(giftCost) + (isAr ? ' ريال' : ' SAR cost') : NA + (isAr ? ' — التكلفة صفر' : ' — cost is zero')) : NA },
        { label: isAr ? 'القيمة المتوقعة لكل هدية حسب احتمال النشر' : 'Expected Perceived Value per Gift', val: ok ? perceived.toFixed(2) + (isAr ? ' ريال عند احتمال نشر ' : ' SAR at ') + probPct + (isAr ? '%' : '% posting rate') : NA },
        { label: isAr ? 'عدد الهدايا اللازمة لعشرة منشورات متوقعة' : 'Gifts Needed for 10 Expected Posts', val: isFinite(giftsForTen) ? giftsForTen + (isAr ? ' هدية · ' : ' gifts · ') + fmt(giftsForTen * giftCost) + (isAr ? ' ريال إجمالي التكلفة' : ' SAR total cost') : (ok && prob === 0 ? (isAr ? 'مستحيل عند احتمال 0%' : 'Impossible at 0% probability') : NA) },
        { label: isAr ? 'مقارنة التكلفة مع التعاقد المدفوع' : 'Cost Comparison vs Direct Paid Fee', val: comparison }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'حاسبة جدوى وعائد الإهداءات والتعاون بالتبادل Barter مقابل الدفع النقدي' + ' (' + APP_ID + ') ===\n\n';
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
