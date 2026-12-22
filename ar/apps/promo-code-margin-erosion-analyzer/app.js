/**
 * APP-056: Promo Code Performance & Discount Margin Erosion Analyzer
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-056';
  var outputsList = ["Total Discount Dollar/SAR Bleed Given Away", "True Incremental Sales (Excluding Organic Leakage)", "Real Campaign ROAS & Net Profit Contribution", "Effective Cost per Truly Incremental Customer", "Code Extension Verdict (Renew / Renegotiate / Terminate Code)"];
  var defaultValues = {"code_usage_count": 400, "discount_pct": 15, "total_code_gross_revenue": 60000, "influencer_fee_paid": 5000, "estimated_leakage_pct": 20};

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
    var uses = Math.max(0, inp.code_usage_count || 0);
    var disc = Math.min(90, Math.max(0, inp.discount_pct || 0)) / 100;
    var gross = Math.max(0, inp.total_code_gross_revenue || 0);
    var fee = Math.max(0, inp.influencer_fee_paid || 0);
    var leak = Math.min(100, Math.max(0, inp.estimated_leakage_pct == null ? 20 : inp.estimated_leakage_pct)) / 100;
    var discountBleed = Math.max(0, (disc < 1 ? gross / (1 - disc) : gross) - gross);
    var leakageRevenue = gross * leak;
    var incrementalRevenue = Math.max(0, gross - leakageRevenue);
    var incrementalOrders = uses * (1 - leak);
    var netContribution = incrementalRevenue - fee; // before COGS; discount already reflected in collected gross
    var roas = fee > 0 ? incrementalRevenue / fee : null;
    var costPerIncremental = incrementalOrders > 0 ? fee / incrementalOrders : null;
    var avgOrder = uses > 0 ? gross / uses : null;
    var verdict = netContribution > fee ? 'renew' : (netContribution > 0 ? 'renegotiate' : 'terminate');
    var isAr = (lang === 'ar');
    var verdictText = { renew: isAr ? 'جدّد الكود' : 'Renew Code', renegotiate: isAr ? 'أعد التفاوض' : 'Renegotiate', terminate: isAr ? 'أوقف الكود' : 'Terminate Code' }[verdict];
    return {
      metrics: [
        { label: isAr ? 'إجمالي قيمة الخصم الممنوح' : 'Total Discount Bleed Given Away', val: discountBleed.toFixed(2) },
        { label: isAr ? 'المبيعات الإضافية الحقيقية' : 'True Incremental Sales', val: incrementalRevenue.toFixed(2) },
        { label: isAr ? 'العائد على رسوم المؤثر' : 'Incremental ROAS on Influencer Fee', val: roas == null ? 'N/A' : roas.toFixed(2) + 'x' }
      ],
      breakdown: [
        { label: isAr ? 'مبيعات الكود الإجمالية' : 'Total Gross Sales from Code', val: gross.toFixed(2) + ' (' + uses.toLocaleString() + (isAr ? ' استخدام' : ' uses') + ')' },
        { label: isAr ? 'متوسط قيمة الطلب بالكود' : 'Average Code Order Value', val: avgOrder == null ? 'N/A' : avgOrder.toFixed(2) },
        { label: isAr ? 'مبيعات التسرب العضوي المستبعدة' : 'Organic Leakage Excluded', val: leakageRevenue.toFixed(2) + ' (' + (leak * 100).toFixed(0) + '%)' },
        { label: isAr ? 'صافي المساهمة بعد الرسوم (قبل تكلفة البضاعة)' : 'Net Contribution After Fee (Before COGS)', val: netContribution.toFixed(2) },
        { label: isAr ? 'تكلفة العميل الإضافي الحقيقي' : 'Cost per Truly Incremental Customer', val: costPerIncremental == null ? 'N/A' : costPerIncremental.toFixed(2) },
        { label: isAr ? 'قرار تمديد الكود' : 'Code Extension Verdict', val: verdictText }
      ],
      alert: { type: verdict === 'terminate' ? 'danger' : (verdict === 'renew' ? 'success' : 'warning'),
        title: isAr ? 'قرار الكود: ' + verdictText : 'Code Verdict: ' + verdictText,
        text: isAr ? 'الحساب يستبعد التسرب العضوي قبل مقارنة النتيجة برسوم المؤثر وقيمة الخصم.' : 'Organic leakage is excluded before comparing results against the influencer fee and discount cost.' }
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

    // Update table breakdown rows (dynamic: all engine rows, stale cleared)
    if (res.breakdown) {
      var tbody = document.querySelector ? document.querySelector('tbody') : null;
      if (tbody && document.createElement) {
        tbody.innerHTML = '';
        res.breakdown.forEach(function(row, b) {
          var tr = document.createElement('tr');
          var td1 = document.createElement('td'); td1.id = 'table-lbl-' + b; td1.style.fontWeight = '600'; td1.textContent = row.label;
          var td2 = document.createElement('td'); td2.id = 'table-val-' + b; td2.style.textAlign = 'end'; td2.style.fontWeight = '700'; td2.textContent = row.val;
          tr.appendChild(td1); tr.appendChild(td2); tbody.appendChild(tr);
        });
      }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'محلل أداء كودات الخصم ومدى تآكل هامش الربح لكل كود مؤثر للمتاجر' + ' (' + APP_ID + ') ===\n\n';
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
