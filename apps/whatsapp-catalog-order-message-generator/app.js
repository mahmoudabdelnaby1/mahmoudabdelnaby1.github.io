/**
 * APP-034: Interactive WhatsApp Catalog Order Message Generator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-034';
  var outputsList = ["Customer-Facing Structured Order Template", "Instant Click-to-Order wa.me Link with Pre-filled Variables", "Embeddable 'Order via WhatsApp' HTML Button", "Order Confirmation Receipt Template for Merchant"];
  var defaultValues = {"merchant_phone": "966501234567", "product_name": "عطر لافندر فاخر", "price": 280, "available_variants": "50ml, 100ml / أسود, أزرق"};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        inputs[el.id] = String(el.value).trim() === '' ? NaN : parseFloat(String(el.value).replace(/[^0-9.\-]/g, ''));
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
    var phone = String(inp.merchant_phone || '').replace(/\D/g, '');
    var phoneValid = phone.length >= 8;
    var product = (inp.product_name || '').trim() || 'المنتج';
    var priceValid = !isNaN(inp.price) && inp.price >= 0;
    var price = priceValid ? inp.price : 0;
    var variants = String(inp.available_variants || '').split(/[,،\/\n]+/).map(function(s) { return s.trim(); }).filter(Boolean);
    var isAr = (lang === 'ar');
    var variantLines = variants.length ? variants.map(function(v) { return '• ' + v; }).join('\n') : (isAr ? '• الخيار الأساسي' : '• Standard option');
    var orderMsg = (isAr ? 'مرحباً، أرغب في طلب:\n' : 'Hello, I would like to order:\n') +
      '📦 ' + product + '\n' +
      (isAr ? '💰 السعر: ' : '💰 Price: ') + (priceValid ? price.toFixed(2) : (isAr ? 'يُؤكد عند الطلب' : 'to be confirmed')) + '\n' +
      (isAr ? '🎨 الخيارات المتوفرة:\n' : '🎨 Available variants:\n') + variantLines + '\n' +
      (isAr ? 'يرجى تأكيد التوفر وطريقة الدفع والتوصيل. شكراً!' : 'Please confirm availability, payment and delivery. Thank you!');
    var waLink = phoneValid ? 'https://wa.me/' + phone + '?text=' + encodeURIComponent(orderMsg) : (isAr ? 'غير صالح — أدخل رقم متجر صحيح' : 'Invalid — enter a valid merchant number');
    var buttonCode = '<a href="' + waLink + '" target="_blank" rel="noopener">' + (isAr ? 'اطلب عبر واتساب' : 'Order via WhatsApp') + '</a>';
    return {
      metrics: [
        { label: isAr ? 'طول رسالة الطلب' : 'Order Message Length', val: orderMsg.length + ' chars' },
        { label: isAr ? 'عدد الخيارات المتوفرة' : 'Available Variants Count', val: variants.length.toString() },
        { label: isAr ? 'سعر المنتج في الرسالة' : 'Product Price in Message', val: priceValid ? price.toFixed(2) : 'N/A' }
      ],
      breakdown: [
        { label: isAr ? 'نص رسالة الطلب الجاهزة' : 'Ready Order Message', val: orderMsg },
        { label: isAr ? 'رابط الطلب المباشر' : 'Click-to-Order WhatsApp Link', val: waLink },
        { label: isAr ? 'كود زر الطلب للموقع' : 'Embeddable Order Button Code', val: buttonCode },
        { label: isAr ? 'رقم واتساب المتجر' : 'Merchant WhatsApp Number', val: phone }
      ],
      alert: {
        type: phoneValid ? 'success' : 'warning',
        title: phoneValid ? (isAr ? 'رسالة طلب جاهزة برابط مباشر' : 'Order Message with Direct Link Ready') : (isAr ? 'رقم المتجر غير صالح' : 'Invalid merchant number'),
        text: isAr ? ('الرابط يفتح واتساب على رقم ' + phone + ' ورسالة طلب ' + product + ' بسعر ' + price.toFixed(2) + ' مكتوبة مسبقاً مع الخيارات المتوفرة.') : ('The link opens WhatsApp to ' + phone + ' with the order for ' + product + ' at ' + price.toFixed(2) + ' prefilled, including the available variants.')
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

    // Update table breakdown rows (dynamic: create missing rows)
    if (res.breakdown) {
      var firstLbl = document.getElementById('table-lbl-0');
      if (firstLbl && firstLbl.parentNode) {
        var tbody = (firstLbl.closest ? firstLbl.closest('tbody') : null) || (firstLbl.parentNode && firstLbl.parentNode.parentNode);
        for (var r = 0; r < res.breakdown.length; r++) {
          if (!document.getElementById('table-lbl-' + r)) {
            var tr = document.createElement('tr');
            tr.innerHTML = '<td style="font-weight:600;" id="table-lbl-' + r + '"></td><td style="text-align:end;font-weight:700;" id="table-val-' + r + '">--</td>';
            tbody.appendChild(tr);
          }
        }
        for (var r2 = res.breakdown.length; document.getElementById('table-lbl-' + r2); r2++) {
          var row = document.getElementById('table-lbl-' + r2).parentNode;
          row.style.display = 'none';
        }
        for (var r3 = 0; r3 < res.breakdown.length; r3++) {
          document.getElementById('table-lbl-' + r3).parentNode.style.display = '';
        }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مولد رسائل طلبات المنتجات الجاهزة عبر الواتساب لتجار المتاجر والمطاعم' + ' (' + APP_ID + ') ===\n\n';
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
