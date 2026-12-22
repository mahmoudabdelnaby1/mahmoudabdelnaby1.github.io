/**
 * APP-045: Social Media Hashtag Counter & Category Tiering Sorter
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-045';
  var outputsList = ["Total Hashtags Count vs Platform Safe Limit", "Deduplicated Clean Hashtag String Ready to Copy", "Hashtag Tiering Distribution (Broad vs Niche)", "Arabic vs English Language Ratio"];
  var defaultValues = {"raw_hashtags": "#الرياض #تسوق_اونلاين #عطور_فاخرة #عروض_اليوم #السعودية #متجر_الكتروني #riyadh #perfume #sale #ksa", "platform": "instagram", "deduplicate": "yes"};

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
    var raw = String(inp.raw_hashtags || '');
    var plat = inp.platform || 'instagram';
    var dedupe = (inp.deduplicate || 'yes') === 'yes';
    var tokens = raw.split(/[\s,،;]+/).map(function(x) { return x.trim(); }).filter(Boolean);
    var tags = tokens.map(function(x) { return x.charAt(0) === '#' ? x : '#' + x; });
    var seen = {}, uniqueTags = [], duplicates = 0;
    tags.forEach(function(tag) {
      var norm = tag.toLowerCase();
      if (seen[norm]) { duplicates++; if (!dedupe) uniqueTags.push(tag); }
      else { seen[norm] = true; uniqueTags.push(tag); }
    });
    var count = uniqueTags.length;
    var limits = { instagram: 5, tiktok: 6, linkedin: 5, x: 3 };
    var maxRecommended = limits[plat] || 5;
    var broad = uniqueTags.filter(function(t) { return t.length <= 7; });
    var niche = uniqueTags.filter(function(t) { return t.length > 7 && t.length <= 14; });
    var longTail = uniqueTags.filter(function(t) { return t.length > 14; });
    var isAr = (lang === 'ar');
    var platName = { instagram: 'Instagram', tiktok: 'TikTok', linkedin: 'LinkedIn', x: 'X' }[plat] || plat;
    return {
      metrics: [
        { label: isAr ? 'عدد الهاشتاجات' : 'Hashtags Count', val: count.toString() },
        { label: isAr ? 'العدد الموصى به للمنصة' : 'Recommended Limit', val: maxRecommended + ' tags' },
        { label: isAr ? 'حالة التوافق مع الخوارزمية' : 'Algorithm Health', val: count === 0 ? (isAr ? 'لا وسوم مُدخلة' : 'No tags entered') : (count <= maxRecommended ? (isAr ? 'مثالي ومركز' : 'Optimal') : (isAr ? 'كثير ومشتت' : 'Diluted')) }],
      breakdown: [
        { label: isAr ? 'قائمة الهاشتاجات المنظفة' : 'Cleaned Hashtags', val: uniqueTags.join(' ') || '—' },
        { label: isAr ? 'الهاشتاجات المكررة' : 'Duplicate Hashtags', val: dedupe ? duplicates + (isAr ? ' محذوفة' : ' removed') : duplicates + (isAr ? ' مكررة ومبقاة' : ' duplicates kept') },
        { label: isAr ? 'تصنيف المستويات' : 'Tier Sorting', val: (isAr ? 'واسعة: ' : 'Broad: ') + broad.length + ' · ' + (isAr ? 'متخصصة: ' : 'Niche: ') + niche.length + ' · ' + (isAr ? 'طويلة: ' : 'Long-tail: ') + longTail.length },
        { label: isAr ? 'المنصة المستهدفة' : 'Target Platform Rules', val: platName + ' (max ' + maxRecommended + ')' }],
      alert: { type: count === 0 ? 'warning' : (count <= maxRecommended ? 'success' : 'warning'),
        title: isAr ? (count <= maxRecommended ? 'عدد وسوم مثالي يعزز وصول المنشور' : 'تنبيه: كثرة الهاشتاجات تشتت تصنيف الخوارزمية') : 'Hashtag Optimization Verdict',
        text: isAr ? ('على ' + platName + ' استخدم حتى ' + maxRecommended + ' وسوم شديدة الدقة بدلاً من حشو الوسوم.') : ('On ' + platName + ', use up to ' + maxRecommended + ' hyper-relevant tags instead of stuffing.') }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'أداة تصنيف الهاشتاجات حسب الحجم وتوزيع النسب لمنع الحظر الخفي' + ' (' + APP_ID + ') ===\n\n';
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
