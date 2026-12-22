/**
 * APP-026: OpenGraph & Twitter Card Previewer for Arabic Social Feeds
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-026';
  var outputsList = ["Live Interactive WhatsApp Chat Link Preview Card", "Live Interactive X (Twitter) Summary Card Preview", "Live Interactive LinkedIn / Facebook Feed Post Preview", "Ready-to-Paste HTML <meta> Tags Header Block"];
  var defaultValues = {"page_title": "دليل التسويق الرقمي والتجارة الإلكترونية في الخليج 2026", "page_description": "اكتشف أفضل الممارسات وحاسبات الميزانيات المخصصة للأسواق السعودية والإماراتية والمصرية لزيادة المبيعات والعائد.", "canonical_url": "https://marketinghub.com/mena-ecommerce-guide", "image_url": "https://example.com/images/mena-ecommerce-cover.jpg"};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = parseFloat(String(el.value).replace(/[^0-9.\-]/g, '')) || 0;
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
    var title = (inp.page_title || '').trim();
    var desc = (inp.page_description || '').trim();
    var img = (inp.image_url || '').trim();
    var canonical = (inp.canonical_url || '').trim();
    var domain = canonical.replace(/^https?:\/\//i, '').split(/[\/?#]/)[0].replace(/:\d+$/, '');
    var esc = function (t) { return String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    var validUrl = function (u) { var m = u.match(/^https?:\/\/([^\s\/?#:]+)(:\d+)?([\/?#][^\s]*)?$/i); return !!m && (m[1].indexOf('.') !== -1 || m[1].toLowerCase() === 'localhost'); };
    if (!validUrl(canonical)) domain = '';
    title = esc(title); desc = esc(desc); img = esc(img); canonical = esc(canonical); domain = esc(domain);

    var isAr = (lang === 'ar');
    var issues = [];
    if (!title) issues.push(isAr ? 'العنوان فارغ' : 'title is empty');
    if (!desc) issues.push(isAr ? 'الوصف فارغ' : 'description is empty');
    if (!canonical) issues.push(isAr ? 'الرابط الأساسي فارغ' : 'canonical URL is empty');
    else if (!validUrl(inp.canonical_url.trim())) issues.push(isAr ? 'الرابط الأساسي ليس رابطًا صحيحًا (يحتاج https:// ونطاقًا)' : 'canonical URL is not a valid URL (needs https:// and a domain)');
    if (!img) issues.push(isAr ? 'رابط الصورة فارغ' : 'image URL is empty');
    else if (!validUrl(inp.image_url.trim())) issues.push(isAr ? 'رابط الصورة ليس رابطًا صحيحًا (يحتاج https:// ونطاقًا)' : 'image URL is not a valid URL (needs https:// and a domain)');
    if ((inp.page_title || '').trim().length > 60) issues.push(isAr ? 'العنوان أطول من 60 حرفًا وقد يُقص في بعض المنصات' : 'title exceeds 60 chars and may be truncated on some platforms');
    if ((inp.page_description || '').trim().length > 200) issues.push(isAr ? 'الوصف أطول من 200 حرف وقد يُقص في بعض المنصات' : 'description exceeds 200 chars and may be truncated on some platforms');
    var tags = [
      '<meta property="og:type" content="article" />',
      '<meta property="og:title" content="' + title + '" />',
      '<meta property="og:description" content="' + desc + '" />',
      '<meta property="og:url" content="' + canonical + '" />',
      '<meta property="og:image" content="' + img + '" />',
      '<meta property="og:site_name" content="' + domain + '" />',
      '<meta name="twitter:card" content="summary_large_image" />',
      '<meta name="twitter:title" content="' + title + '" />',
      '<meta name="twitter:description" content="' + desc + '" />',
      '<meta name="twitter:image" content="' + img + '" />'
    ];

    return {
      metrics: [
        { label: isAr ? 'طول عنوان المشاركة' : 'OG Title Length', val: (inp.page_title || '').trim().length + ' chars' },
        { label: isAr ? 'طول الوصف الاجتماعي' : 'OG Description Length', val: (inp.page_description || '').trim().length + ' chars' },
        { label: isAr ? 'الأبعاد المثالية للصورة' : 'Ideal Image Ratio', val: '1200 x 630 px (1.91:1)' }
      ],
      breakdown: [
        { label: isAr ? 'وسوم Open Graph الكاملة' : 'Full Open Graph HTML Tags', val: tags.join('\n') },
        { label: isAr ? 'نوع بطاقة تويتر' : 'Twitter Card Format', val: 'summary_large_image' + (issues.length ? (isAr ? ' — توجد ملاحظات بالأسفل' : ' — see issues below') : (isAr ? ' — جاهزة' : ' — ready')) },
        { label: isAr ? 'رابط الصورة البصرية' : 'Social Share Image Asset', val: img || (isAr ? '(فارغ)' : '(empty)') },
        { label: isAr ? 'النطاق المعروض للمستخدم' : 'Destination Domain Snippet', val: domain || (isAr ? '(لا يوجد رابط أساسي)' : '(no canonical URL)') }
      ],
      alert: {
        type: issues.length ? 'warning' : 'success',
        title: issues.length ? (isAr ? 'البطاقة غير جاهزة بعد' : 'Social Card Not Ready Yet') : (isAr ? 'معاينة المشاركة في واتساب وتويتر ولينكد إن' : 'Social Card Ready'),
        text: issues.length ? (isAr ? 'صحّح ما يلي قبل النشر: ' : 'Fix before publishing: ') + issues.join(isAr ? '؛ ' : '; ') + '.' : (isAr ? 'هذه الوسوم تعرض عنوانًا وصورة ووصفًا باللغة العربية عند مشاركة رابط الموقع على شبكات التواصل، بشرط أن تكون الصورة فعليًا بمقاس 1200×630.' : 'These tags render an Arabic title, image and description when the link is shared, provided the image really is 1200x630.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'معاين بطاقات السوشيال ميديا ووسوم OG للنصوص والصور العربية' + ' (' + APP_ID + ') ===\n\n';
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
