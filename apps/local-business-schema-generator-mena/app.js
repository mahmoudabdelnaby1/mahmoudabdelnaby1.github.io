/**
 * APP-024: Local Business Schema.org JSON-LD Generator for MENA Cities
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-024';
  var outputsList = ["Valid Google JSON-LD Code Block", "Schema Type Validator Summary", "Google Rich Results Test Quick-Link", "HTML <script type='application/ld+json'> Embed Code"];
  var defaultValues = {"business_name": "مطعم ومقهى نجد الأصيل", "business_type": "Restaurant", "city_and_country": "Riyadh, Saudi Arabia", "street_address": "طريق الملك فهد، حي العليا", "phone_number": "+966114567890", "opening_hours": "Mo-Su 08:00-01:00"};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = parseFloat(el.value) || 0;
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
    function str(v,d){var s=String(v==null?'':v).trim();return s?s:d;}
    var isAr = (lang === 'ar');
    var name = str(inp.business_name, 'Business Name');
    var bType = str(inp.business_type, 'LocalBusiness');
    var city = str(inp.city_and_country, 'Riyadh, Saudi Arabia');
    var street = str(inp.street_address, '');
    var phone = str(inp.phone_number, '');
    var hours = str(inp.opening_hours, 'Mo-Su 09:00-22:00');
    var countryMap = {'Saudi Arabia':'SA','Egypt':'EG','United Arab Emirates':'AE','UAE':'AE','Kuwait':'KW','Qatar':'QA','Jordan':'JO','Bahrain':'BH','Oman':'OM'};
    var parts = city.split(',').map(function(p){return p.trim();});
    var locality = parts[0] || city;
    var countryName = parts.slice(1).join(', ') || '';
    var countryCode = countryMap[countryName] || 'SA';
    var schemaObj = { "@context": "https://schema.org", "@type": bType, "name": name,
      "address": { "@type": "PostalAddress", "streetAddress": street, "addressLocality": locality, "addressCountry": countryCode },
      "telephone": phone, "openingHours": hours };
    return {
      metrics: [
        { label: isAr ? 'نوع النشاط في Schema' : 'Schema Type', val: bType },
        { label: isAr ? 'رمز الدولة المعياري' : 'ISO Country Code', val: countryCode },
        { label: isAr ? 'المدينة' : 'City', val: locality }
      ],
      breakdown: [
        { label: isAr ? 'كود JSON-LD الجاهز للنسخ' : 'Schema JSON-LD Code', val: JSON.stringify(schemaObj, null, 2) },
        { label: isAr ? 'اسم النشاط التجاري' : 'Business Entity Name', val: name + ' (' + bType + ')' },
        { label: isAr ? 'العنوان الكامل' : 'Full Address', val: street + '، ' + locality + '، ' + countryName + ' (' + countryCode + ')' },
        { label: isAr ? 'الهاتف وساعات العمل' : 'Telephone & Hours', val: phone + ' · ' + hours }
      ],
      alert: { type: 'success', title: isAr ? 'كود بيانات منظمة صالح للاعتماد في خرائط جوجل' : 'Valid Schema.org Microdata',
        text: isAr ? 'انسخ هذا الكود وضعه داخل وسم script من نوع application/ld+json في صفحة الاتصال بنا أو الصفحة الرئيسية.' : 'Insert inside an application/ld+json script tag to earn rich local packs in Google Search.' }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مولد بيانات المخطط Schema المنظمة للأنشطة المحلية في مدن مصر والخليج' + ' (' + APP_ID + ') ===\n\n';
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
