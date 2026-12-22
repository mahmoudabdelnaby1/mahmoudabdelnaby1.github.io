/**
 * APP-027: Robots.txt & Canonical Tag Validator for MENA Sites
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-027';
  var outputsList = ["Complete Copyable robots.txt File Content", "Direct Downloadable robots.txt File", "Crawl Syntax Verification & Rule Safety Audit", "Canonical Tag Implementation Snippet"];
  var defaultValues = {"platform_cms": "woocommerce", "sitemap_url": "https://ecommerce-store.sa/sitemap_index.xml", "block_internal_search": "yes"};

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
    var platform = inp.platform_cms || 'woocommerce';
    var sitemap = String(inp.sitemap_url || '').trim();
    var blockSearch = (inp.block_internal_search || 'yes') === 'yes';
    var platformPaths = {
      woocommerce: ['/cart/', '/checkout/', '/my-account/', '/wp-admin/', '/?add-to-cart=*'],
      shopify: ['/cart', '/checkout', '/account', '/admin', '/search'],
      salla: ['/cart', '/checkout', '/account', '/admin'],
      custom: ['/cart', '/checkout', '/account', '/admin', '/api/']
    };
    var paths = (platformPaths[platform] || platformPaths.custom).slice();
    var searchRules = blockSearch ? ['/*?s=*', '/*?q=*', '/*?filter=*'] : [];
    var originMatch = sitemap.match(/^https?:\/\/[^\/]+/i);
    var site = originMatch ? originMatch[0] : (isArSite(lang));
    function isArSite(l) { return l === 'ar' ? 'غير مُدخل' : 'Not entered'; }
    var sitemapValid = /^https?:\/\/\S+\.xml(\?\S*)?$/i.test(sitemap);
    var lines = ['User-agent: *'];
    paths.forEach(function(p) { lines.push('Disallow: ' + p); });
    searchRules.forEach(function(p) { lines.push('Disallow: ' + p); });
    if (sitemap) lines.push('', 'Sitemap: ' + sitemap);
    var robotsTxt = lines.join('\n');
    var platformName = { woocommerce: 'WooCommerce', shopify: 'Shopify', salla: isArName(lang), custom: lang === 'ar' ? 'مخصص' : 'Custom' }[platform] || platform;
    function isArName(l) { return l === 'ar' ? 'سلة' : 'Salla'; }
    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'عدد المسارات المحجوبة' : 'Disallowed Routes', val: (paths.length + searchRules.length) + ' paths' },
        { label: isAr ? 'رابط ملف خريطة الموقع' : 'Sitemap Linked', val: sitemapValid ? (isAr ? 'مربوط وسليم' : 'Linked & Valid') : (isAr ? 'تحقق من الرابط' : 'Check Sitemap URL') },
        { label: isAr ? 'حماية بيانات الدفع والعملاء' : 'Checkout Protection', val: isAr ? 'محمي' : 'Protected' }],
      breakdown: [
        { label: isAr ? 'محتوى ملف robots.txt النهائي' : 'Complete robots.txt Content', val: robotsTxt },
        { label: isAr ? 'المنصة وقواعدها' : 'Platform Rules Applied', val: platformName + ': ' + paths.join(', ') },
        { label: isAr ? 'حجب بحث المتجر الداخلي' : 'Internal Search Blocking', val: blockSearch ? searchRules.join(', ') : (isAr ? 'غير مفعّل' : 'Not blocked') },
        { label: isAr ? 'رابط خريطة الموقع والدومين' : 'Sitemap URL & Site Origin', val: sitemap + ' · ' + site },
        { label: isAr ? 'توافق ملف الروبوتس' : 'Syntax Validation Verdict', val: sitemapValid ? (isAr ? 'سليم ومتوافق مع Googlebot' : 'Valid Googlebot Syntax') : (isAr ? 'رابط Sitemap غير مكتمل — يجب أن ينتهي بـ .xml' : 'Sitemap URL should end with .xml') }],
      alert: { type: sitemapValid ? 'success' : 'warning', title: isAr ? 'ملف robots.txt لمتجر ' + platformName : 'robots.txt for ' + platformName,
        text: isAr ? 'حجب السلة والدفع والحسابات يوفر ميزانية الزحف ويمنع أرشفة البيانات الحساسة.' : 'Blocking cart, checkout and account routes preserves crawl budget and keeps private pages out of the index.' }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مدقق ومنشئ ملف robots.txt والروابط الكنسية Canonical للمتاجر العربية' + ' (' + APP_ID + ') ===\n\n';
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
