/**
 * APP-091: White Friday / Black November Mega-Sale Discount & Stock Forecaster
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-091';
  var outputsList = ["Sale Selling Price per Unit", "Net Profit Margin per Unit Sold During Sale", "Total Projected Net Profit from Campaign", "Maximum Permissible Ad Spend (CPA) per Sale to Break Even", "Volume Multiplier Needed to Match Regular Month Gross Profit"];
  var defaultValues = {"standard_retail_price": 380, "product_cogs": 120, "planned_discount_pct": 35, "inventory_units_to_clear": 1200, "blended_shipping_cost": 35};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = (el.value === '' || el.value === null || el.value === undefined) ? NaN : parseFloat(String(el.value).replace(/,/g, ''));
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
    var IMP = isAr ? 'غير ممكن' : 'Impossible';
    var price = inp.standard_retail_price;
    var cogs = inp.product_cogs;
    var discPct = inp.planned_discount_pct;
    var units = inp.inventory_units_to_clear;
    var ship = inp.blended_shipping_cost;
    var vals = [price, cogs, discPct, units, ship];
    var invalid = vals.some(function (v) { return typeof v !== 'number' || isNaN(v) || !isFinite(v) || v < 0; }) || discPct > 100;
    var labels = {
      sale: isAr ? 'سعر البيع بعد الخصم' : 'Promotional Sale Price',
      unit: isAr ? 'ربح/خسارة القطعة قبل الإعلانات' : 'Unit Profit/Loss Before Ads',
      total: isAr ? 'إجمالي الربح/الخسارة قبل الإعلانات' : 'Total Profit/Loss Before Ads',
      cpa: isAr ? 'الحد الأقصى لـ CPA لنقطة التعادل' : 'Max Break-Even CPA',
      mult: isAr ? 'مضاعف المبيعات المطلوب لتعويض الخصم' : 'Required Volume Multiplier'
    };
    if (invalid) {
      return {
        metrics: [
          { label: labels.sale, val: NA },
          { label: labels.total, val: NA },
          { label: labels.cpa, val: NA }
        ],
        breakdown: [labels.sale, labels.unit, labels.total, labels.cpa, labels.mult].map(function (l) { return { label: l, val: NA }; }),
        alert: { type: 'warning',
          title: isAr ? 'أدخل قيمًا صحيحة' : 'Enter Valid Values',
          text: isAr ? 'كل الخانات لازم تتملى بأرقام صفر أو أكثر، ونسبة الخصم بين 0 و100%. الخانة الفاضية مش صفر.' : 'Fill every field with a number of zero or more, with discount between 0 and 100%. An empty field is not zero.' }
      };
    }
    var disc = discPct / 100;
    var salePrice = price * (1 - disc);
    var profitPerUnit = salePrice - cogs - ship;
    var totalProfit = profitPerUnit * units;
    var regularProfit = price - cogs - ship;
    var marginPct = salePrice > 0 ? (profitPerUnit / salePrice) * 100 : null;
    var cpaVal = profitPerUnit > 0 ? profitPerUnit.toFixed(2)
      : (profitPerUnit === 0 ? (isAr ? '0.00 (لا يوجد CPA موجب)' : '0.00 (no positive CPA)')
      : IMP + (isAr ? ' — لا يوجد CPA إعلاني موجب يحقق التعادل' : ' — no positive ad CPA can break even'));
    var multVal = (profitPerUnit > 0 && regularProfit > 0)
      ? (regularProfit / profitPerUnit).toFixed(2) + 'x'
      : IMP + (isAr ? ' — زيادة حجم المبيعات لا تعوّض الخسارة' : ' — more volume cannot offset the loss');
    var totalRounded = Math.round(totalProfit) === 0 ? 0 : Math.round(totalProfit);
    var unitVal = profitPerUnit.toFixed(2) + (marginPct === null ? ' (' + NA + ')' : ' (' + marginPct.toFixed(1) + '%)');
    var alert;
    if (profitPerUnit < 0) {
      alert = { type: 'danger',
        title: isAr ? 'تحذير: العرض يبيع بخسارة!' : 'Warning: This Offer Sells at a Loss!',
        text: isAr
          ? ('سعر البيع بعد الخصم ' + salePrice.toFixed(2) + ' أقل من التكلفة والشحن، فالخسارة ' + Math.abs(profitPerUnit).toFixed(2) + ' للقطعة وإجمالي ' + Math.abs(totalRounded).toLocaleString() + ' قبل الإعلانات. زيادة حجم المبيعات هتزود الخسارة مش تعوضها، ومفيش CPA إعلاني موجب يحقق التعادل. خفض نسبة الخصم فوراً.')
          : ('Sale price ' + salePrice.toFixed(2) + ' is below product + shipping cost: a loss of ' + Math.abs(profitPerUnit).toFixed(2) + ' per unit, ' + Math.abs(totalRounded).toLocaleString() + ' total before ads. Selling more units increases the loss, it does not offset it, and no positive ad CPA can break even. Reduce the discount.') };
    } else if (profitPerUnit === 0) {
      alert = { type: 'warning',
        title: isAr ? 'تعادل بالظبط قبل الإعلانات' : 'Exactly Break-Even Before Ads',
        text: isAr ? 'سعر البيع بعد الخصم يساوي التكلفة والشحن، فلا يوجد أي هامش للإعلانات: أي CPA موجب يعني خسارة.' : 'Sale price exactly equals product + shipping cost, leaving no room for ads: any positive CPA means a loss.' };
    } else {
      alert = { type: 'success',
        title: isAr ? 'العرض رابح قبل الإعلانات' : 'Profitable Before Ads',
        text: isAr
          ? ('ربح القطعة ' + profitPerUnit.toFixed(2) + ' وإجمالي ' + totalRounded.toLocaleString() + ' قبل الإعلانات مع بيع ' + units.toLocaleString() + ' قطعة. الحد الأقصى لـ CPA للتعادل ' + profitPerUnit.toFixed(2) + '.')
          : ('Unit profit ' + profitPerUnit.toFixed(2) + ', total ' + totalRounded.toLocaleString() + ' before ads on ' + units.toLocaleString() + ' units. Max break-even CPA is ' + profitPerUnit.toFixed(2) + '.') };
    }
    return {
      metrics: [
        { label: labels.sale, val: salePrice.toFixed(2) },
        { label: labels.total, val: totalRounded.toLocaleString() },
        { label: labels.cpa, val: cpaVal }
      ],
      breakdown: [
        { label: labels.sale, val: salePrice.toFixed(2) },
        { label: labels.unit, val: unitVal },
        { label: labels.total, val: totalRounded.toLocaleString() },
        { label: labels.cpa, val: cpaVal },
        { label: labels.mult, val: multVal }
      ],
      alert: alert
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مخطط خصومات وعروض الجمعة البيضاء ونوفمبر للتوازن بين الربح وحجم المبيعات' + ' (' + APP_ID + ') ===\n\n';
    text += (isAr ? '[المدخلات]:\n' : '[Inputs]:\n');
    for (var k in inputs) {
      text += '  • ' + k + ': ' + (typeof inputs[k] === 'number' && isNaN(inputs[k]) ? (isAr ? 'فارغ' : 'empty') : inputs[k]) + '\n';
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
