/**
 * APP-083: Lead Scoring Matrix & Sales Hand-Off Qualification Assessor
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-083';
  var outputsList = ["Composite Lead Score (0 - 100)", "Lead Classification (Tier 1: Sales Ready SQL / Tier 2: Marketing Nurture MQL / Tier 3: Disqualified)", "Recommended Sales Action (Immediate Phone Call within 15 mins / Automated WhatsApp / Email Nurture)", "Exportable Lead Routing Logic Rule (for CRM integration)"];
  var defaultValues = {"has_verified_budget": "adequate", "decision_maker_authority": "c_level_owner", "urgency_timeline": "immediate_30d", "need_fit": "exact_match"};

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
    var budgetScores = { 'adequate': 25, 'undetermined': 12, 'zero_budget': 0 };
    var authScores = { 'c_level_owner': 30, 'manager': 18, 'individual_contributor': 5 };
    var timeScores = { 'immediate_30d': 25, 'one_to_three_months': 15, 'exploring_6m': 5 };
    var fitScores = { 'exact_match': 20, 'moderate': 12, 'marginal': 4 };
    // Unknown/empty selection scores N/A, never a mid-range fallback. zero_budget is a true 0.
    var pick = function(map, key) { return Object.prototype.hasOwnProperty.call(map, key) ? map[key] : NaN; };
    var budgetScore = pick(budgetScores, inp.has_verified_budget);
    var authScore = pick(authScores, inp.decision_maker_authority);
    var timeScore = pick(timeScores, inp.urgency_timeline);
    var fitScore = pick(fitScores, inp.need_fit);
    var complete = [budgetScore, authScore, timeScore, fitScore].every(isFinite);
    var score = complete ? budgetScore + authScore + timeScore + fitScore : NaN;
    var tier, sla, alertType, alertText;
    if (!complete) {
      tier = NA; sla = NA; alertType = 'warning';
      alertText = isAr ? 'اختر قيمة صالحة لكل عامل؛ الاختيار الفارغ أو غير المعروف لا يُستبدل بنقاط متوسطة.' : 'Choose a valid value for every factor; an empty or unknown selection is not replaced with mid-range points.';
    } else if (score >= 80) {
      tier = isAr ? 'Tier 1: عميل ساخن مؤهل للشراء فوراً (SQL)' : 'Tier 1: Hot Lead — Sales Ready (SQL)';
      sla = isAr ? 'اتصال هاتفي خلال 15 دقيقة' : 'Phone call within 15 minutes';
      alertType = 'success';
      alertText = isAr ? 'النقاط 80 فأكثر: سلّم العميل للمبيعات فوراً واتصل خلال 15 دقيقة.' : 'Score 80+: hand off to sales now and call within 15 minutes.';
    } else if (score >= 55) {
      tier = isAr ? 'Tier 2: عميل دافئ يحتاج متابعة وتغذية (MQL)' : 'Tier 2: Warm Lead — Marketing Nurture (MQL)';
      sla = isAr ? 'واتساب/بريد تغذية خلال 24 ساعة' : 'WhatsApp/email nurture within 24 hours';
      alertType = 'warning';
      alertText = isAr ? 'النقاط 55–79: تابع عبر واتساب أو البريد خلال 24 ساعة وغذِّ العميل حتى يكتمل تأهيله.' : 'Score 55-79: follow up by WhatsApp or email within 24 hours and nurture until qualified.';
    } else {
      tier = isAr ? 'Tier 3: عميل بارد غير مؤهل حالياً' : 'Tier 3: Cold Lead — Disqualified for now';
      sla = isAr ? 'بريد تغذية آلي فقط' : 'Automated email nurture only';
      alertType = 'danger';
      alertText = isAr ? 'النقاط أقل من 55: لا تُضِع وقت المبيعات؛ بريد تغذية آلي فقط حتى تتغير العوامل.' : 'Score under 55: do not spend sales time; automated email nurture only until factors change.';
    }
    var fmtScore = function(v, max) { return isFinite(v) ? v + ' / ' + max : NA; };
    return {
      metrics: [
        { label: isAr ? 'درجة تقييم العميل BANT (0-100)' : 'BANT Lead Score', val: complete ? score + ' / 100' : NA },
        { label: isAr ? 'تصنيف أولوية المبيعات' : 'Sales Priority Tier', val: tier },
        { label: isAr ? 'سرعة المتابعة المطلوبة' : 'Recommended Sales Action', val: sla }
      ],
      breakdown: [
        { label: isAr ? 'توفر الميزانية (Budget)' : 'Verified Budget Score', val: fmtScore(budgetScore, 25) },
        { label: isAr ? 'صلاحية اتخاذ القرار (Authority)' : 'Decision Authority Score', val: fmtScore(authScore, 30) },
        { label: isAr ? 'الإطار الزمني لقرار الشراء (Timeline)' : 'Purchasing Timeline Fit', val: fmtScore(timeScore, 25) },
        { label: isAr ? 'تطابق الاحتياج الفعلي (Need Fit)' : 'Need Fit Score', val: fmtScore(fitScore, 20) }
      ],
      alert: { type: alertType, title: complete ? (isAr ? 'تصنيف العميل: ' + tier : 'Lead Verdict: ' + tier) : (isAr ? 'تقييم غير مكتمل' : 'Incomplete assessment'), text: alertText }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مصفوفة تقييم جودة العملاء المحتملين MQL to SQL لتحديد أولويات المبيعات' + ' (' + APP_ID + ') ===\n\n';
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
