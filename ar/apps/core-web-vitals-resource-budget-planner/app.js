/**
 * APP-029: Core Web Vitals Budget & Resource Weight Planner
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-029';
  var outputsList = ["Total Maximum Page Weight Budget (KB)", "Allocated Budget Breakdown (Images KB, JS KB, CSS KB, Fonts KB, HTML KB)", "Estimated LCP Transfer Time and INP (N/A from these inputs)", "Actionable Optimization Checklist (WebP/AVIF, Font Subsetting, Lazy Loading)", "Headroom Before Missing Target"];
  var defaultValues = {"target_load_time_seconds": "", "network_profile": "egypt_4g", "page_type": "landing_page"};



  // Empty, true zero and invalid are three different states: empty is never
  // silently replaced by an example/default, 0 is honoured, invalid is flagged.
  function parseField(v) {
    if (v === null || v === undefined) return { state: 'empty', value: null };
    if (typeof v === 'number') return isFinite(v) ? { state: 'ok', value: v } : { state: 'invalid', value: null };
    var s = String(v).trim().replace(/,/g, '');
    if (s === '') return { state: 'empty', value: null };
    if (!/^-?\d+(?:\.\d+)?$/.test(s)) return { state: 'invalid', value: null };
    var n = parseFloat(s);
    return isFinite(n) ? { state: 'ok', value: n } : { state: 'invalid', value: null };
  }
  function fmt(n) { return Math.round(n).toLocaleString('en-US'); }
  function fmtMoney(n) { return n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }); }
  function fmtTrim(n, dp) { return String(parseFloat(n.toFixed(dp))); }

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      // Keep the raw value so empty vs 0 vs invalid stays distinguishable.
      inputs[formElements[i].id] = formElements[i].value;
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
    var NA = 'N/A';
    var networks = { egypt_4g: { kbps: 1500, rtt: 0.24, en: 'Average 4G Egypt', ar: '4G مصر المتوسطة' }, gulf_5g: { kbps: 6250, rtt: 0.08, en: 'Fast 5G Gulf', ar: '5G الخليج السريعة' } };
    var pages = {
      landing_page: { en: 'Landing Page', ar: 'صفحة هبوط', img: 450, js: 250, css: 80, fonts: 60, html: 40 },
      ecommerce_product: { en: 'E-commerce Product', ar: 'صفحة منتج متجر', img: 850, js: 450, css: 120, fonts: 80, html: 60 },
      blog: { en: 'Blog', ar: 'مدونة', img: 650, js: 200, css: 90, fonts: 70, html: 50 }
    };
    var net = networks[inp.network_profile], page = pages[inp.page_type];
    var L = {
      total: isAr ? 'إجمالي ميزانية وزن الصفحة القصوى (KB)' : 'Total Maximum Page Weight Budget (KB)',
      alloc: isAr ? 'توزيع الميزانية (صور، جافاسكريبت، CSS، خطوط، HTML بالكيلوبايت)' : 'Allocated Budget Breakdown (Images KB, JS KB, CSS KB, Fonts KB, HTML KB)',
      lcpInp: isAr ? 'تقدير LCP وINP' : 'Estimated LCP and INP Performance',
      checklist: isAr ? 'قائمة تحسين قابلة للتنفيذ (WebP/AVIF، تقليص الخطوط، التحميل الكسول)' : 'Actionable Optimization Checklist (WebP/AVIF, Font Subsetting, Lazy Loading)',
      headroom: isAr ? 'الهامش المتاح قبل تجاوز الهدف' : 'Headroom Before Missing Target'
    };
    var p = parseField(inp.target_load_time_seconds);
    var targetState = p.state === 'ok' && p.value < 0 ? 'invalid' : p.state;
    var setup = (net ? (isAr ? net.ar : net.en) : NA) + ' · ' + (page ? (isAr ? page.ar : page.en) : NA);
    if (!net || !page || targetState !== 'ok') {
      var alert = (!net || !page)
        ? { type: 'danger', title: isAr ? 'اختيار غير صالح' : 'Invalid Selection', text: isAr ? 'اختر ملف شبكة ونوع صفحة من القوائم.' : 'Choose a network profile and page type from the lists.' }
        : targetState === 'empty'
          ? { type: 'warning', title: isAr ? 'أدخل زمن التحميل المستهدف' : 'Enter the Target Load Time', text: (isAr ? 'لم يُدخل هدف بعد، فلا تُعرض ميزانية مثال. الإعداد الحالي: ' : 'No target entered yet, so no example budget is shown. Current setup: ') + setup + '.' }
          : { type: 'danger', title: isAr ? 'هدف غير صالح' : 'Invalid Target', text: (isAr ? 'يجب أن يكون الهدف رقماً غير سالب بالثواني. الإعداد الحالي: ' : 'The target must be a non-negative number of seconds. Current setup: ') + setup + '.' };
      return {
        metrics: [{ label: L.total, val: NA }, { label: L.alloc, val: NA }, { label: L.lcpInp, val: NA }],
        breakdown: [
          { label: L.total, val: NA + ' · ' + setup },
          { label: L.alloc, val: NA },
          { label: L.lcpInp, val: NA },
          { label: L.checklist, val: isAr ? 'حوّل الصور إلى WebP/AVIF مع تحميل كسول، وأجّل الجافاسكريبت وقسّمه، وقلّص الخطوط، وصغّر CSS وHTML.' : 'Convert images to WebP/AVIF with lazy loading, defer and split JavaScript, subset fonts, and minify CSS and HTML.' },
          { label: L.headroom, val: NA }
        ],
        alert: alert
      };
    }
    var target = p.value;
    var typicalKb = page.img + page.js + page.css + page.fonts + page.html;
    // kbps is kilobits/second; page weight is kilobytes (1 byte = 8 bits).
    var kbPerSec = net.kbps / 8;
    var budgetKb = Math.max(0, (target - net.rtt) * kbPerSec);
    var projected = typicalKb / kbPerSec + net.rtt;
    var pass = target > 0 && projected <= target;
    var keys = ['img', 'js', 'css', 'fonts', 'html'];
    var alloc = {}, allocSum = 0;
    keys.forEach(function (k) { alloc[k] = Math.round(budgetKb * page[k] / typicalKb); allocSum += alloc[k]; });
    alloc.img += Math.round(budgetKb) - allocSum; // rounded parts sum to the rounded total
    var allocVal = (isAr ? 'صور ' : 'Images ') + fmt(alloc.img) + ' · JS ' + fmt(alloc.js) + ' · CSS ' + fmt(alloc.css) + (isAr ? ' · خطوط ' : ' · Fonts ') + fmt(alloc.fonts) + ' · HTML ' + fmt(alloc.html) + ' KB';
    var headroom = budgetKb - typicalKb;
    var verdict = pass ? (isAr ? 'ضمن الهدف' : 'Within target') : (isAr ? 'يحتاج تحسين' : 'Needs Work');
    var lcpVal = (isAr ? 'زمن نقل تقديري لصفحة نموذجية ' : 'Estimated transfer time for a typical page ') + projected.toFixed(2) + 's / ' + fmtTrim(target, 2) + 's — ' + verdict + (isAr ? '؛ INP: غير قابل للتقدير من هذه المدخلات' : '; INP: N/A (not estimable from these inputs)');
    var checklist = pass
      ? (isAr ? 'حافظ على الوزن الحالي: صور WebP/AVIF مع تحميل كسول، وجافاسكريبت مؤجلة، وخطوط مقلّصة، وCSS وHTML مصغّرة.' : 'Hold current weight: WebP/AVIF images with lazy loading, deferred JavaScript, subset fonts, minified CSS and HTML.')
      : (isAr ? 'اخفض نحو ' + fmt(Math.max(0, -headroom)) + ' KB: حوّل الصور إلى WebP/AVIF مع تحميل كسول، وأجّل الجافاسكريبت وقسّمه، وقلّص الخطوط، وصغّر CSS وHTML.' : 'Cut about ' + fmt(Math.max(0, -headroom)) + ' KB: convert images to WebP/AVIF with lazy loading, defer and split JavaScript, subset fonts, and minify CSS and HTML.');
    var alertText = (isAr
      ? 'على شبكة ' + net.ar + ' المفترضة (' + fmt(net.kbps) + ' kbps = ' + fmtTrim(kbPerSec, 1) + ' KB/s)، ' + page.ar + ' نموذجية بوزن ' + fmt(typicalKb) + ' KB تستغرق نقلاً تقديرياً ' + projected.toFixed(2) + ' ثانية مقابل هدف ' + fmtTrim(target, 2) + ' ثانية. هذا تقدير نقل فقط، وليس قياس LCP أو INP فعلياً.'
      : 'On the assumed ' + net.en + ' profile (' + fmt(net.kbps) + ' kbps = ' + fmtTrim(kbPerSec, 1) + ' KB/s), a typical ' + page.en + ' at ' + fmt(typicalKb) + ' KB takes an estimated ' + projected.toFixed(2) + 's to transfer against a ' + fmtTrim(target, 2) + 's target. This is a transfer estimate only, not a measured LCP or INP.');
    if (target === 0) alertText += isAr ? ' هدف صفر ثانية مستحيل، لذا الميزانية صفر.' : ' A zero-second target is impossible, so the budget is zero.';
    else if (target <= net.rtt) alertText += isAr ? ' زمن الاستجابة وحده يتجاوز الهدف، لذا الميزانية صفر.' : ' Round-trip time alone exceeds the target, so the budget is zero.';
    return {
      metrics: [
        { label: L.total, val: fmt(budgetKb) + ' KB' },
        { label: L.alloc, val: allocVal },
        { label: L.lcpInp, val: lcpVal }
      ],
      breakdown: [
        { label: L.total, val: fmt(budgetKb) + ' KB · ' + fmtTrim(target, 2) + 's · ' + setup + ' (' + fmt(net.kbps) + ' kbps = ' + fmtTrim(kbPerSec, 1) + ' KB/s)' },
        { label: L.alloc, val: allocVal + (isAr ? ' (نموذجي: ' : ' (typical: ') + fmt(typicalKb) + ' KB)' },
        { label: L.lcpInp, val: lcpVal },
        { label: L.checklist, val: checklist },
        { label: L.headroom, val: (headroom >= 0 ? '+' : '-') + fmt(Math.abs(headroom)) + ' KB vs ' + fmt(typicalKb) + ' KB ' + (isAr ? 'وزن نموذجي' : 'typical weight') }
      ],
      alert: { type: pass ? 'success' : 'danger', title: pass ? (isAr ? 'الصفحة النموذجية ضمن ميزانية الأداء' : 'Typical Page Within Performance Budget') : (isAr ? 'وزن الصفحة النموذجية يتجاوز ميزانية الأداء' : 'Typical Page Weight Exceeds Performance Budget'), text: alertText }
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

    // Clear any rows/cards beyond what the engine returned (no stale values)
    for (var x = (res.metrics || []).length; x < 8; x++) {
      var xv = document.getElementById('val-metric-' + x), xl = document.getElementById('lbl-metric-' + x);
      if (xv) xv.textContent = ''; if (xl) xl.textContent = '';
    }
    for (var y = (res.breakdown || []).length; y < 8; y++) {
      var yl = document.getElementById('table-lbl-' + y), yv = document.getElementById('table-val-' + y);
      if (yl) yl.textContent = ''; if (yv) yv.textContent = '';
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
    var text = (isAr ? '=== تقرير: مخطط ميزانية سرعة الموقع وحجم الأصول لمعايير تجربة الصفحة في الشرق الأوسط' : '=== Report: Core Web Vitals Budget & Resource Weight Planner') + ' (' + APP_ID + ') ===\n\n';
    text += (isAr ? '[المدخلات]:\n' : '[Inputs]:\n');
    for (var k in inputs) text += '  • ' + k + ': ' + (inputs[k] === '' ? (isAr ? '(فارغ)' : '(empty)') : inputs[k]) + '\n';
    text += '\n' + (isAr ? '[النتائج الرئيسية]:\n' : '[Key Results]:\n');
    (res.metrics || []).forEach(function (r) { text += '  • ' + r.label + ': ' + r.val + '\n'; });
    text += '\n' + (isAr ? '[التفصيل]:\n' : '[Breakdown]:\n');
    (res.breakdown || []).forEach(function (r) { text += '  • ' + r.label + ': ' + r.val + '\n'; });
    if (res.alert) text += '\n' + (isAr ? '[التوصية]: ' : '[Recommendation]: ') + res.alert.title + ' - ' + res.alert.text + '\n';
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
        if (window.DMApp) window.DMApp.saveAppState(APP_ID, getInputs()); else if (window.localStorage) window.localStorage.setItem(APP_ID, JSON.stringify(getInputs()));
      });
    }

    var btnCopy = document.getElementById('btn-copy-summary');
    if (btnCopy) {
      btnCopy.addEventListener('click', function () {
        var report = generateReportText();
        if (window.DMApp) window.DMApp.copyToClipboard(report); else if (navigator.clipboard) navigator.clipboard.writeText(report);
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
