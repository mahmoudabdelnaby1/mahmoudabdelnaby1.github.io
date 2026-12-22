/**
 * APP-029: Core Web Vitals Budget & Resource Weight Planner
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-029';
  var outputsList = ["Total Maximum Page Weight Budget (KB)", "Allocated Budget Breakdown (Images KB, JS KB, CSS KB, Fonts KB, HTML KB)", "Estimated LCP and INP Performance Score", "Actionable Optimization Checklist (WebP/AVIF, Font Subsetting, Lazy Loading)"];
  var defaultValues = {"target_load_time_seconds": "", "network_profile": "egypt_4g", "page_type": "landing_page"};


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
    var isAr = (lang === 'ar');
    var targetLcp = Math.max(0.5, pos(inp.target_load_time_seconds, 2.5));
    var network = inp.network_profile || 'egypt_4g';
    var pageType = inp.page_type || 'landing_page';
    var networks = { egypt_4g: { kbps: 1500, rtt: 0.24, en: 'Average 4G Egypt', ar: '4G مصر المتوسطة' }, gulf_5g: { kbps: 6250, rtt: 0.08, en: 'Fast 5G Gulf', ar: '5G الخليج السريعة' } };
    var pages = {
      landing_page: { en: 'Landing Page', ar: 'صفحة هبوط', img: 450, js: 250, css: 80, fonts: 60 },
      ecommerce_product: { en: 'E-commerce Product', ar: 'صفحة منتج متجر', img: 850, js: 450, css: 120, fonts: 80 },
      blog: { en: 'Blog', ar: 'مدونة', img: 650, js: 200, css: 90, fonts: 70 }
    };
    var net = networks[network] || networks.egypt_4g;
    var page = pages[pageType] || pages.landing_page;
    var typicalKb = page.img + page.js + page.css + page.fonts;
    // Network speed is in kilobits/second; page weight is in kilobytes.
    // 1 byte = 8 bits, so effective throughput in KB/s is kbps / 8.
    var kbPerSec = net.kbps / 8;
    var budgetKb = Math.max(0, (targetLcp - net.rtt) * kbPerSec);
    var projected = typicalKb / kbPerSec + net.rtt;
    var pass = projected <= targetLcp;
    var imgBudget = budgetKb * (page.img / typicalKb);
    var jsBudget = budgetKb * (page.js / typicalKb);
    var headroom = budgetKb - typicalKb;
    return {
      metrics: [
        { label: isAr ? 'زمن التحميل المتوقع لصفحة نموذجية' : 'Projected Load Time (Typical Page)', val: projected.toFixed(2) + 's' },
        { label: isAr ? 'ميزانية الموارد القصوى للهدف' : 'Max Resource Budget for Target', val: fmt(budgetKb) + ' KB' },
        { label: isAr ? 'حالة اجتياز مؤشر LCP' : 'Core Web Vitals Verdict', val: pass ? (isAr ? 'ناجح' : 'Good') : (isAr ? 'يحتاج تحسين' : 'Needs Work') }
      ],
      breakdown: [
        { label: isAr ? 'الهدف والشبكة ونوع الصفحة' : 'Target, Network & Page Type', val: targetLcp.toFixed(1) + 's · ' + (isAr ? net.ar : net.en) + ' (' + fmt(net.kbps) + ' kbps = ' + fmt(kbPerSec) + ' KB/s) · ' + (isAr ? page.ar : page.en) },
        { label: isAr ? 'ميزانية الصور الموصى بها' : 'Recommended Image Budget', val: fmt(imgBudget) + ' KB (typical ' + fmt(page.img) + ' KB)' },
        { label: isAr ? 'ميزانية الجافاسكريبت الموصى بها' : 'Recommended JavaScript Budget', val: fmt(jsBudget) + ' KB (typical ' + fmt(page.js) + ' KB)' },
        { label: isAr ? 'الهامش المتاح قبل تجاوز الهدف' : 'Headroom Before Missing Target', val: (headroom >= 0 ? '+' : '') + fmt(headroom) + ' KB vs ' + fmt(typicalKb) + ' KB typical weight' }
      ],
      alert: {
        type: pass ? 'success' : 'danger',
        title: isAr ? (pass ? 'الصفحة ضمن ميزانية الأداء' : 'وزن الصفحة يتجاوز ميزانية الأداء') : (pass ? 'Within Performance Budget' : 'Performance Budget Exceeded'),
        text: isAr ? ('على شبكة ' + net.ar + ' (' + fmt(net.kbps) + ' kbps = ' + fmt(kbPerSec) + ' KB/s)، صفحة ' + page.ar + ' نموذجية بوزن ' + fmt(typicalKb) + ' KB تحمل في ' + projected.toFixed(2) + ' ثانية مقابل هدف ' + targetLcp.toFixed(1) + ' ثانية.') : ('On ' + net.en + ' (' + fmt(net.kbps) + ' kbps = ' + fmt(kbPerSec) + ' KB/s), a typical ' + page.en + ' at ' + fmt(typicalKb) + ' KB loads in ' + projected.toFixed(2) + 's against a ' + targetLcp.toFixed(1) + 's target.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مخطط ميزانية سرعة الموقع وحجم الأصول لمعايير تجربة الصفحة في الشرق الأوسط' + ' (' + APP_ID + ') ===\n\n';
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
