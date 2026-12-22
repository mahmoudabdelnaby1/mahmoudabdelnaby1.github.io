/**
 * APP-070: Sticky Footer Buy Bar & Fast-Checkout Floating Bar Configurator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-070';
  var outputsList = ["Live Interactive Mobile Frame Preview with Scroll Activation", "Single Embeddable HTML/CSS/JS Code Snippet (Under 5 KB)", "Scroll-Depth Trigger Configuration (Appears after scrolling 300px)", "Zero Dependency & 100% Core Web Vitals Compliant"];
  var defaultValues = {"product_title": "Premium Product", "product_price": "249", "cta_button_text": "أضف للسلة - شحن سريع ⚡", "accent_color": "royal-blue"};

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
    function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
    var title = String(inp.product_title || '').trim() || (lang === 'ar' ? 'منتج مميز' : 'Premium Product');
    var priceRaw = String(inp.product_price == null ? '' : inp.product_price);
    var price = parseFloat(priceRaw.replace(/,/g, '').replace(/[^0-9.]/g, ''));
    var priceValid = isFinite(price) && price > 0;
    if (!priceValid) price = 0;
    var currencyMatch = priceRaw.match(/EGP|SAR|AED|KWD|QAR|USD|\$|جنيه|ريال|درهم/i);
    var currency = currencyMatch ? currencyMatch[0].toUpperCase() : 'SAR';
    var btnText = String(inp.cta_button_text || '').trim() || (lang === 'ar' ? 'أضف للسلة' : 'Add to Cart');
    var theme = inp.accent_color || 'royal-blue';
    var colors = { 'forest-green': '#16a34a', 'royal-blue': '#3b82f6', 'jet-black': '#111827', 'orange': '#f97316' };
    var color = colors[theme] || colors['royal-blue'];
    var barHtml = '<div style="position:fixed;bottom:0;left:0;right:0;background:#182234;border-top:1px solid ' + color + ';padding:0.75rem 1rem;display:flex;align-items:center;justify-content:space-between;z-index:9999;box-shadow:0 -4px 10px rgba(0,0,0,0.4);">' +
      '<div><div style="font-size:0.85rem;color:#cbd5e1;">' + esc(title) + '</div>' +
      '<div style="font-size:1.2rem;font-weight:bold;color:#fff;">' + (priceValid ? price.toLocaleString() + ' ' + esc(currency) : '—') + '</div></div>' +
      '<button style="background:' + color + ';color:#fff;border:none;padding:0.75rem 1.5rem;border-radius:8px;font-weight:bold;font-size:0.95rem;cursor:pointer;">' + esc(btnText) + '</button></div>';
    var isAr = (lang === 'ar');
    var themeName = { 'forest-green': isAr ? 'أخضر غابات' : 'Forest Green', 'royal-blue': isAr ? 'أزرق ملكي' : 'Royal Blue', 'jet-black': isAr ? 'أسود فحمي' : 'Jet Black', 'orange': isAr ? 'برتقالي' : 'Orange' }[theme] || theme;
    return {
      metrics: [
        { label: isAr ? 'مرجع منشور (Baymard) — ليس توقعًا لمتجرك' : 'Published Benchmark (Baymard) — Not a Projection', val: isAr ? '+7% إلى +10% إتمام شراء في دراسات Baymard المنشورة (المصدر أسفل الصفحة)؛ نتيجتك الفعلية تختلف حسب متجرك' : '+7% to +10% checkout completion in published Baymard studies (source below); your actual result will vary' },
        { label: isAr ? 'لون الشريط والزر' : 'Bar & Button Theme', val: themeName + ' (' + color + ')' },
        { label: isAr ? 'حجم كود الشريط الثابت' : 'Asset Code Size', val: (barHtml.length / 1024).toFixed(2) + ' KB' }],
      breakdown: [
        { label: isAr ? 'كود الشريط السفلي الجاهز' : 'Generated Mobile Sticky Bar HTML', val: barHtml },
        { label: isAr ? 'اسم المنتج والسعر' : 'Product & Price', val: title + ' — ' + (priceValid ? price.toLocaleString() + ' ' + currency : (isAr ? 'أدخل سعراً أكبر من صفر' : 'Enter a price above zero')) },
        { label: isAr ? 'نص زر الشراء' : 'Primary Button Copy', val: btnText },
        { label: isAr ? 'مظهر اللون' : 'Color Theme', val: themeName }],
      alert: { type: 'success', title: isAr ? 'شريط شراء سفلي جاهز' : 'Sticky Buy Bar Ready',
        text: isAr ? 'يبقي اسم المنتج والسعر وزر الشراء ظاهرين دائماً تحت إبهام العميل. نسبة +7% إلى +10% مرجع منشور من Baymard وليست توقعًا محسوبًا من مدخلاتك.' : 'Keeps product, price and buy button always 1-tap accessible. The +7% to +10% figure is a published Baymard benchmark, not a projection calculated from your inputs.' }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'منشئ شريط الشراء السريع الثابت لأسفل شاشات الهواتف للمتاجر' + ' (' + APP_ID + ') ===\n\n';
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
