/**
 * APP-087: Agency Client Retainer Profitability & Capacity Utilization Meter
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-087';
  var outputsList = ["Effective Hourly Realized Rate ($/hour)", "Client Gross Margin %", "Account Profitability Status (Highly Profitable / Healthy / Dangerously Subsidized / In Loss)", "Action Plan (Renegotiate Scope / Raise Retainer by $X / Terminate Contract)"];
  var defaultValues = {"monthly_retainer_fee": 12000, "actual_team_hours_spent": 80, "blended_hourly_cost": 65};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        var rawNum = String(el.value).trim(); inputs[el.id] = rawNum === '' ? NaN : parseFloat(rawNum.replace(/[^0-9.\-]/g, ''));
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
    var fee = inp.monthly_retainer_fee, hours = inp.actual_team_hours_spent, costRate = inp.blended_hourly_cost;
    function money(n) { return (n < 0 ? '-$' : '$') + Math.abs(Math.round(n * 100) / 100).toLocaleString(); }
    var bad = [];
    [['monthly_retainer_fee', fee], ['actual_team_hours_spent', hours], ['blended_hourly_cost', costRate]].forEach(function (pair) {
      if (!isFinite(pair[1])) bad.push(pair[0] + (isAr ? ' (فارغ/غير صالح)' : ' (empty/invalid)'));
      else if (pair[1] < 0) bad.push(pair[0] + (isAr ? ' (سالب)' : ' (negative)'));
    });
    if (bad.length) {
      var reason = isAr ? 'لا يمكن الحساب: صحّح ' + bad.join('، ') + '. الصفر الحقيقي مقبول، لكن الفراغ أو القيمة السالبة ليست صفراً.' : 'Impossible to calculate: fix ' + bad.join(', ') + '. A true 0 is accepted, but empty/invalid or negative is not 0.';
      return {
        metrics: [
          { label: isAr ? 'الربح الإجمالي بعد تكلفة الفريق' : 'Gross Profit After Team Cost', val: 'N/A' },
          { label: isAr ? 'هامش الربح الإجمالي' : 'Gross Margin %', val: 'N/A' },
          { label: isAr ? 'عائد الساعة المحقق فعلياً' : 'Realized Hourly Rate', val: 'N/A' }
        ],
        breakdown: [
          { label: isAr ? 'قيمة الاشتراك الشهري للعميل' : 'Billed Monthly Retainer', val: 'N/A' },
          { label: isAr ? 'تكلفة ساعات عمل الفريق الداخلية' : 'Internal Team Delivery Cost', val: 'N/A' },
          { label: isAr ? 'الربح الإجمالي بعد تكلفة الفريق (قبل المصاريف العامة)' : 'Gross Profit After Team Cost (before overhead)', val: 'N/A' },
          { label: isAr ? 'خطة العمل' : 'Action Plan', val: reason }
        ],
        alert: { type: 'danger', title: isAr ? 'مدخلات غير صالحة — لا توجد نتيجة' : 'Invalid inputs — no result', text: reason }
      };
    }
    var internalCost = hours * costRate;
    var grossProfit = fee - internalCost; // before overhead/tools/tax: gross, not net
    var marginPct = fee > 0 ? (grossProfit / fee) * 100 : null;
    var realized = hours > 0 ? fee / hours : null;
    var feeFor40 = internalCost / 0.6; // fee at which gross margin = 40%
    var raiseBy = Math.max(0, feeFor40 - fee);
    var status, alertType, alertText;
    if (grossProfit < 0) {
      status = isAr ? 'في خسارة' : 'In Loss'; alertType = 'danger';
      alertText = isAr
        ? 'العقد يخسر ' + money(-grossProfit) + ' شهرياً قبل المصاريف العامة. كل ساعة إضافية بنفس التكلفة تزيد الخسارة بمقدار ' + money(costRate) + ' — زيادة حجم العمل بهذا السعر تزيد الخسارة ولا تعالجها. ارفع الاشتراك بمقدار ' + money(raiseBy) + ' على الأقل للوصول إلى هامش إجمالي 40%، أو قلّص النطاق/أنهِ العقد.'
        : 'This retainer loses ' + money(-grossProfit) + '/month before overhead. Every extra hour at this cost rate adds ' + money(costRate) + ' to the loss — more volume at this price increases the loss, it does not fix it. Raise the retainer by at least ' + money(raiseBy) + ' to reach a 40% gross margin, cut scope, or terminate.';
    } else if (grossProfit === 0) {
      status = isAr ? 'نقطة تعادل (قبل المصاريف العامة)' : 'Break-even (before overhead)'; alertType = 'warning';
      alertText = isAr ? 'الاشتراك يغطي تكلفة الفريق فقط ولا يترك شيئاً للمصاريف العامة أو الربح. ارفعه بمقدار ' + money(raiseBy) + ' للوصول إلى هامش إجمالي 40%.'
        : 'The retainer covers team cost only, leaving nothing for overhead or profit. Raise it by ' + money(raiseBy) + ' to reach a 40% gross margin.';
    } else if (marginPct !== null && marginPct >= 40) {
      status = isAr ? 'صحي ومربح إجمالياً' : 'Healthy Gross Margin'; alertType = 'success';
      alertText = isAr ? 'الهامش الإجمالي بعد تكلفة الفريق عند 40% أو أكثر. هذا قبل المصاريف العامة والأدوات والضرائب، فليس صافي ربح نهائياً.'
        : 'Gross margin after team cost is at or above 40%. This is before overhead, tools and tax, so it is not final net profit.';
    } else {
      status = isAr ? 'هامش منخفض ومعرض للخسارة' : 'Margin Squeeze'; alertType = 'warning';
      alertText = isAr ? 'الهامش الإجمالي دون 40% قبل المصاريف العامة. ارفع الاشتراك بمقدار ' + money(raiseBy) + ' أو قلّص الساعات للوصول إلى 40%.'
        : 'Gross margin is under 40% before overhead. Raise the retainer by ' + money(raiseBy) + ' or cut hours to reach 40%.';
    }
    if (fee === 0 && grossProfit >= 0) alertText += isAr ? ' الاشتراك صفر، لذا هامش الربح غير قابل للحساب (قسمة على صفر).' : ' The retainer is 0, so margin % is N/A (division by zero).';
    if (hours === 0) alertText += isAr ? ' الساعات صفر، لذا عائد الساعة غير قابل للحساب (قسمة على صفر) وتكلفة الفريق صفر.' : ' Hours are 0, so realized hourly rate is N/A (division by zero) and team cost is $0.';
    if (costRate === 0 && hours > 0) alertText += isAr ? ' تكلفة الساعة صفر كما أُدخلت، لذا لا تُخصم أي تكلفة فريق.' : ' Hourly cost is 0 as entered, so no team cost is deducted.';
    return {
      metrics: [
        { label: isAr ? 'الربح الإجمالي بعد تكلفة الفريق' : 'Gross Profit After Team Cost', val: money(grossProfit) },
        { label: isAr ? 'هامش الربح الإجمالي' : 'Gross Margin %', val: marginPct === null ? 'N/A' : marginPct.toFixed(1) + '%' },
        { label: isAr ? 'عائد الساعة المحقق فعلياً' : 'Realized Hourly Rate', val: realized === null ? 'N/A' : money(realized) + '/hr' }
      ],
      breakdown: [
        { label: isAr ? 'قيمة الاشتراك الشهري للعميل' : 'Billed Monthly Retainer', val: money(fee) },
        { label: isAr ? 'تكلفة ساعات عمل الفريق الداخلية (' + hours + ' ساعة × ' + money(costRate) + ')' : 'Internal Team Delivery Cost (' + hours + ' hrs × ' + money(costRate) + ')', val: money(internalCost) },
        { label: isAr ? 'الربح الإجمالي بعد تكلفة الفريق (قبل المصاريف العامة)' : 'Gross Profit After Team Cost (before overhead)', val: money(grossProfit) + (marginPct === null ? ' · N/A%' : ' · ' + marginPct.toFixed(1) + '%') },
        { label: isAr ? 'الحالة وخطة العمل' : 'Status & Action Plan', val: status + (raiseBy > 0 ? (isAr ? ' — ارفع الاشتراك بمقدار ' + money(raiseBy) + ' لهامش 40%' : ' — raise retainer by ' + money(raiseBy) + ' for 40% margin') : (isAr ? ' — لا حاجة لرفع السعر لهامش 40%' : ' — no raise needed for 40% margin')) }
      ],
      alert: { type: alertType, title: (isAr ? 'هامش العقد الإجمالي: ' : 'Retainer Gross Margin: ') + (marginPct === null ? 'N/A' : marginPct.toFixed(1) + '%') + ' · ' + status, text: alertText }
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

    for (var cm = (res.metrics ? res.metrics.length : 0); cm < 8; cm++) { var cv = document.getElementById('val-metric-' + cm); var cl = document.getElementById('lbl-metric-' + cm); if (cv) cv.textContent = ''; if (cl) cl.textContent = ''; }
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

    for (var cb = (res.breakdown ? res.breakdown.length : 0); cb < 12; cb++) { var bl = document.getElementById('table-lbl-' + cb); var bv = document.getElementById('table-val-' + cb); if (bl) bl.textContent = ''; if (bv) bv.textContent = ''; }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مقياس ربحية عقود عملاء وكالات التسويق ونسبة استغلال ساعات الفريق' + ' (' + APP_ID + ') ===\n\n';
    text += (isAr ? '[المدخلات]:\n' : '[Inputs]:\n');
    for (var k in inputs) {
      text += '  • ' + k + ': ' + ((typeof inputs[k] === 'number' && !isFinite(inputs[k])) ? (isAr ? '(فارغ/غير صالح)' : '(empty/invalid)') : inputs[k]) + '\n';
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
