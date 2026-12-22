/**
 * APP-073: Marketing Channel Budget Reallocation & Marginal ROI Planner
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-073';
  var outputsList = ["Recommended Budget Allocation per Channel (model estimate)", "Projected Revenue vs Same-Budget Status Quo", "Marginal ROAS & Saturation Warning per Channel"];
  var defaultValues = {"channel_a_spend_and_roas": "", "channel_b_spend_and_roas": "", "channel_c_spend_and_roas": "", "total_new_budget": ""};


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
        inputs[el.id] = (el.value === '' || el.value === null || el.value === undefined) ? '' : Number(el.value);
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
    var na = isAr ? 'غير متاح' : 'N/A';
    function parseChannel(raw, defName, required) {
      var s = String(raw === null || raw === undefined ? '' : raw).trim();
      if (!s) return required ? { error: defName } : null; // blank optional channel = excluded
      var name = defName, rest = s, colon = s.indexOf(':');
      if (colon > 0 && colon < 40) { name = s.slice(0, colon).trim() || defName; rest = s.slice(colon + 1); }
      var toks = rest.replace(/,/g, '').match(/-?\d+(?:\.\d+)?\s*[km]?/gi) || [];
      if (colon < 0) {
        var lead = rest.slice(0, rest.search(/-?\d/)).replace(/[$:,\-–—]+$/g, '').trim();
        if (/[A-Za-z\u0600-\u06FF]/.test(lead)) name = lead;
      }
      if (toks.length !== 2) return { error: name + (isAr ? ' (أدخل رقمين فقط: الإنفاق، ROAS — مثال Meta: 10000, 3.8)' : ' (enter exactly two numbers: spend, ROAS — e.g. Meta: 10000, 3.8)') };
      function val(tok) {
        var t = tok.trim(), mult = /k$/i.test(t) ? 1000 : (/m$/i.test(t) ? 1000000 : 1);
        return parseFloat(t) * mult;
      }
      var spend = val(toks[0]), roas = val(toks[1]);
      if (!isFinite(spend) || spend < 0 || !isFinite(roas) || roas < 0)
        return { error: name + (isAr ? ' (الإنفاق وROAS يجب أن يكونا صفرًا أو أكثر؛ السالب غير صالح)' : ' (spend and ROAS must be 0 or more; negatives are invalid)') };
      return { name: name, spend: spend, roas: roas };
    }
    var parsed = [
      parseChannel(inp.channel_a_spend_and_roas, isAr ? 'القناة الأولى' : 'Channel 1', true),
      parseChannel(inp.channel_b_spend_and_roas, isAr ? 'القناة الثانية' : 'Channel 2', true),
      parseChannel(inp.channel_c_spend_and_roas, isAr ? 'القناة الثالثة' : 'Channel 3', false)
    ];
    var bad = parsed.filter(function (c) { return c && c.error; }).map(function (c) { return c.error; });
    var budgetRaw = inp.total_new_budget;
    var totalBudget = (budgetRaw === '' || budgetRaw === null || budgetRaw === undefined) ? NaN : Number(budgetRaw);
    if (!isFinite(totalBudget) || totalBudget < 0) bad.push(isAr ? 'إجمالي الميزانية الجديدة (صفر أو أكثر؛ الفارغ لا يعني الميزانية الحالية)' : 'total new budget (0 or more; blank does not mean current spend)');
    if (bad.length) {
      return {
        metrics: [
          { label: isAr ? 'الإيراد المتوقع بالميزانية الجديدة' : 'Projected Revenue on New Budget', val: na },
          { label: isAr ? 'العائد المخلوط المتوقع' : 'Projected Blended ROAS', val: na },
          { label: isAr ? 'الميزانية الموزعة / غير الموزعة' : 'Budget Allocated / Unallocated', val: na }
        ],
        breakdown: [{ label: isAr ? 'مدخلات ناقصة أو غير صالحة' : 'Missing / invalid inputs', val: bad.join(isAr ? '؛ ' : '; ') }],
        alert: { type: 'danger', title: isAr ? 'لا يمكن الحساب — أدخل بيانات القنوات' : 'Cannot calculate — enter channel data',
          text: (isAr ? 'ناقص أو غير صالح: ' : 'Missing/invalid: ') + bad.join(isAr ? '؛ ' : '; ') + (isAr ? '. لا تُخترع قنوات أو أرقام افتراضية؛ القناة الثالثة اختيارية وتركها فارغة يستبعدها.' : '. No channels or figures are invented; channel 3 is optional and blank excludes it.') }
      };
    }
    var channels = parsed.filter(Boolean);
    var currentSpend = channels.reduce(function (a, c) { return a + c.spend; }, 0);
    var currentRevenue = channels.reduce(function (a, c) { return a + c.spend * c.roas; }, 0);
    // Disclosed model: revenue_i(x) = ROAS_i * spend_i * sqrt(x / spend_i)
    // (diminishing returns; exact at current spend). Maximising it under a
    // fixed budget gives allocation weights ROAS_i^2 * spend_i and equal
    // marginal ROAS across funded channels. Revenue only — no costs, so
    // this is not profit/ROI.
    function revenueAt(c, x) { return (c.spend > 0 && x > 0) ? c.roas * c.spend * Math.sqrt(x / c.spend) : 0; }
    var weights = channels.map(function (c) { return c.roas * c.roas * c.spend; });
    var weightSum = weights.reduce(function (a, w) { return a + w; }, 0);
    var projectedRevenue = 0, allocated = 0;
    var breakdown = channels.map(function (c, i) {
      var alloc = weightSum > 0 ? totalBudget * weights[i] / weightSum : 0;
      allocated += alloc;
      var revenue = revenueAt(c, alloc); projectedRevenue += revenue;
      var marginal = alloc > 0 ? 0.5 * revenue / alloc : null;
      var note = '';
      if (c.spend === 0) note = isAr ? ' · إنفاق حالي صفر: لا أساس لتقدير العائد الحدي، خُصص له صفر واختبره بميزانية منفصلة' : ' · zero current spend: no basis to estimate marginal return, allocated 0 — test it with a separate budget';
      else if (c.roas === 0) note = isAr ? ' · ROAS صفر: خُصص له صفر' : ' · zero ROAS: allocated 0';
      else if (alloc > c.spend * 1.5) note = isAr ? ' · تحذير تشبع: توسع كبير فوق الإنفاق الحالي، طبّقه تدريجيًا وتحقق' : ' · saturation warning: large scale-up over current spend — phase it in and verify';
      else if (alloc < c.spend * 0.5 && c.spend > 0) note = isAr ? ' · خفض كبير عن الإنفاق الحالي، طبّقه تدريجيًا' : ' · large cut from current spend — phase it in';
      return { label: c.name + (isAr ? ' — التخصيص الموصى به' : ' — Recommended Allocation'),
        val: fmt(alloc) + ' (' + (totalBudget > 0 ? (alloc / totalBudget * 100).toFixed(1) : '0.0') + '%) · ' +
          (isAr ? 'من إنفاق حالي ' : 'from current ') + fmt(c.spend) + ' @ ' + c.roas.toFixed(2) + 'x ROAS → ' + fmt(revenue) +
          (isAr ? ' إيراد متوقع' : ' projected revenue') +
          (marginal === null ? '' : (isAr ? ' · ROAS حدي ' : ' · marginal ROAS ') + marginal.toFixed(2) + 'x') + note };
    });
    var unallocated = totalBudget - allocated;
    var statusQuo = null; // same new budget, current proportions, same model
    if (currentSpend > 0) statusQuo = channels.reduce(function (a, c) { return a + revenueAt(c, totalBudget * c.spend / currentSpend); }, 0);
    function signed(n) { return (n >= 0 ? '+' : '-') + fmt(Math.abs(n)); }
    breakdown.push({ label: isAr ? 'الحالي مقابل نفس الميزانية دون إعادة توزيع مقابل المتوقع' : 'Current vs Same-Budget Status Quo vs Reallocated',
      val: fmt(currentRevenue) + ' → ' + (statusQuo === null ? na : fmt(statusQuo)) + ' → ' + fmt(projectedRevenue) +
        (statusQuo === null ? '' : ' (' + signed(projectedRevenue - statusQuo) + (isAr ? ' مقابل عدم إعادة التوزيع بنفس الميزانية)' : ' vs not reallocating the same budget)')) });
    breakdown.push({ label: isAr ? 'نموذج التقدير وحدوده' : 'Model & Limits',
      val: (isAr ? 'إيراد فقط، ليس ربحًا (لا توجد تكاليف مدخلة). يفترض تناقص العائد بجذر تربيعي: إيراد القناة = ROAS × الإنفاق الحالي × √(التخصيص/الإنفاق الحالي)، وهو تقدير سيناريو لا نتيجة مضمونة. غير الموزع: ' : 'Revenue only, not profit (no costs entered). Assumes square-root diminishing returns: channel revenue = ROAS x current spend x sqrt(allocation/current spend) — a scenario estimate, not a guarantee. Unallocated: ') + fmt(unallocated) });
    var blended = totalBudget > 0 ? projectedRevenue / totalBudget : null;
    var currentBlended = currentSpend > 0 ? currentRevenue / currentSpend : null;
    var noBasis = weightSum <= 0;
    return {
      metrics: [
        { label: isAr ? 'الإيراد المتوقع بالميزانية الجديدة' : 'Projected Revenue on New Budget', val: fmt(projectedRevenue) },
        { label: isAr ? 'العائد المخلوط المتوقع' : 'Projected Blended ROAS', val: blended === null ? na + (isAr ? ' (ميزانية صفر)' : ' (zero budget)') : blended.toFixed(2) + 'x' },
        { label: isAr ? 'الميزانية الموزعة / غير الموزعة' : 'Budget Allocated / Unallocated', val: fmt(allocated) + ' / ' + fmt(unallocated) }
      ],
      breakdown: breakdown,
      alert: noBasis ? {
        type: 'danger',
        title: isAr ? 'لا توجد قناة بأساس مثبت للتوزيع' : 'No channel with a proven basis to allocate to',
        text: isAr ? 'كل القنوات المدخلة بإنفاق حالي صفر أو ROAS صفر، لذا لم يُوزع شيء. أدخل إنفاقًا وعائدًا فعليين، أو اختبر قناة جديدة بميزانية اختبار منفصلة.' : 'Every entered channel has zero current spend or zero ROAS, so nothing was allocated. Enter actual spend/ROAS, or test a new channel with a separate test budget.'
      } : {
        type: (totalBudget === 0 || (currentBlended !== null && blended !== null && blended < currentBlended)) ? 'warning' : 'success',
        title: isAr ? 'توزيع نموذجي يوازن العائد الحدي' : 'Model Allocation Balancing Marginal ROAS',
        text: (isAr ? 'العائد المخلوط الحالي ' : 'Current blended ROAS ') + (currentBlended === null ? na : currentBlended.toFixed(2) + 'x') +
          (isAr ? ' والمتوقع ' : '; projected ') + (blended === null ? na : blended.toFixed(2) + 'x') +
          (statusQuo === null ? '' : (isAr ? '، أي ' + signed(projectedRevenue - statusQuo) + ' إيراد مقابل توزيع نفس الميزانية بالنسب الحالية' : ', i.e. ' + signed(projectedRevenue - statusQuo) + ' revenue vs spreading the same budget in current proportions')) +
          (isAr ? '. إيراد متوقع فقط، ليس ربحًا.' : '. Projected revenue only, not profit.')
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

    // Clear stale rows from a previous, longer breakdown
    var rowCount = res.breakdown ? res.breakdown.length : 0;
    for (var c = rowCount; c < 8; c++) {
      var cLbl = document.getElementById('table-lbl-' + c);
      var cVal = document.getElementById('table-val-' + c);
      if (cLbl) cLbl.textContent = '';
      if (cVal) cVal.textContent = '';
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + (isAr ? 'مخطط إعادة توزيع الميزانيات بين القنوات التسويقية بناءً على العائد الحدي' : 'Marketing Channel Budget Reallocation & Marginal ROI Planner') + ' (' + APP_ID + ') ===\n\n';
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
        if (window.DMApp && window.DMApp.showToast) window.DMApp.showToast((window.DMApp.getLanguage && window.DMApp.getLanguage() === 'ar') ? 'تمت استعادة القيم الافتراضية' : 'Restored default values');
      });
    }

    var btnSave = document.getElementById('btn-save-state');
    if (btnSave) {
      btnSave.addEventListener('click', function () {
        if (window.DMApp && window.DMApp.saveAppState) window.DMApp.saveAppState(APP_ID, getInputs()); else { try { localStorage.setItem(APP_ID, JSON.stringify(getInputs())); } catch (e) {} }
      });
    }

    var btnCopy = document.getElementById('btn-copy-summary');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        var report = generateReportText();
        if (window.DMApp && window.DMApp.copyToClipboard) window.DMApp.copyToClipboard(report); else if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(report);
      });
    }

    // Try loading saved state if available
    var saved = null;
    if (window.DMApp && window.DMApp.loadAppState) saved = window.DMApp.loadAppState(APP_ID);
    if (!saved) { try { saved = JSON.parse(localStorage.getItem(APP_ID) || 'null'); } catch (e) { saved = null; } }
    if (saved) setInputs(saved);

    // Hook language switcher
    window.onAppLanguageChange = function (newLang) {
      updateUI();
    };

    // Initial render
    updateUI();
  });

})();
