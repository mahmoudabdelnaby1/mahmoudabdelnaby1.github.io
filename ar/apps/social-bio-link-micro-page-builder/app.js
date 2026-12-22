/**
 * APP-048: Social Media Bio & Link-in-Bio Micro-Page Builder
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-048';
  var outputsList = ["Live Interactive Mobile Bio Page Preview", "Single-File Standalone HTML/CSS Code Ready to Download", "Performance Audit Score (100% Core Web Vitals, 0 dependencies)", "QR Code for Bio Page"];
  var defaultValues = {"profile_name": "عطور السمو", "bio_text": "أفخر العطور الشرقية المصممة لترضي ذوقك الرفيع ✨", "links_list": "تصفح عروض العيد + https://alsomow.sa/eid-offers; واتساب + https://wa.me/966500000000", "theme_color": "emerald-green"};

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
    var brand = String(inp.profile_name || '').trim() || (lang === 'ar' ? 'اسم علامتك التجارية' : 'Your Brand');
    var bio = String(inp.bio_text || '').trim() || (lang === 'ar' ? 'نبذة تعريفية سريعة' : 'Short bio');
    var theme = inp.theme_color || 'emerald-green';
    var themes = {
      'emerald-green': { bg: '#06231a', btn: '#0b3d2c', accent: '#10b981', text: '#ffffff' },
      'royal-gold': { bg: '#1c1607', btn: '#33270d', accent: '#d4af37', text: '#ffffff' },
      'minimalist-dark': { bg: '#0b0f17', btn: '#182234', accent: '#3b82f6', text: '#ffffff' },
      'clean-white': { bg: '#ffffff', btn: '#f1f5f9', accent: '#0f766e', text: '#0f172a' }
    };
    var t = themes[theme] || themes['emerald-green'];
    var rawLinks = String(inp.links_list || '').trim();
    var parts = rawLinks ? rawLinks.split(/[\n;]+/).map(function(p) { return p.trim(); }).filter(Boolean) : [];
    var links = parts.map(function(part) {
      var urlMatch = part.match(/https?:\/\/\S+/i);
      var url = urlMatch ? urlMatch[0] : '#';
      var title = part.replace(/https?:\/\/\S+/i, '').replace(/[\s+|،,-]+$/, '').replace(/^[\s+|،,-]+/, '').trim();
      return { title: title || url, url: url };
    });
    var noLinks = !links.length;
    var buttons = links.map(function(l) { return '<a class="btn" href="' + esc(l.url) + '" target="_blank" rel="noopener">' + esc(l.title) + '</a>'; }).join('');
    var microHtml = '<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><title>' + esc(brand) + '</title>' +
      '<style>body{background:' + t.bg + ';color:' + t.text + ';font-family:sans-serif;text-align:center;padding:2rem 1rem;max-width:480px;margin:auto;}' +
      '.btn{display:block;background:' + t.btn + ';color:' + t.text + ';padding:1rem;margin:1rem 0;border-radius:10px;text-decoration:none;border:1px solid ' + t.accent + ';font-weight:bold;}' +
      '</style></head><body><h2>' + esc(brand) + '</h2><p>' + esc(bio) + '</p>' + buttons + '</body></html>';
    var sizeKb = (microHtml.length / 1024).toFixed(2);
    var isAr = (lang === 'ar');
    var themeName = { 'emerald-green': isAr ? 'أخضر زمردي' : 'Emerald Green', 'royal-gold': isAr ? 'ذهبي ملكي' : 'Royal Gold', 'minimalist-dark': isAr ? 'داكن بسيط' : 'Minimalist Dark', 'clean-white': isAr ? 'أبيض نظيف' : 'Clean White' }[theme] || theme;
    return {
      metrics: [
        { label: isAr ? 'وزن الصفحة الميكرو' : 'Micro-Page Weight', val: sizeKb + ' KB' },
        { label: isAr ? 'عدد الروابط' : 'Links Included', val: links.length + (isAr ? ' روابط' : ' links') },
        { label: isAr ? 'المظهر المختار' : 'Selected Theme', val: themeName }],
      breakdown: [
        { label: isAr ? 'كود الصفحة المصغرة الجاهز' : 'Stand-Alone HTML Code', val: microHtml },
        { label: isAr ? 'اسم الحساب والنبذة' : 'Profile & Bio', val: brand + ' — ' + bio },
        { label: isAr ? 'عنوان الرابط البارز' : 'Primary CTA Anchor', val: noLinks ? (isAr ? 'لا روابط مُدخلة' : 'No links entered') : links[0].title },
        { label: isAr ? 'الوجهة المستهدفة' : 'Target Destination URL', val: noLinks ? 'N/A' : links[0].url },
        { label: isAr ? 'كل الروابط' : 'All Links', val: noLinks ? (isAr ? 'أدخل روابطك — لم تُضف روابط افتراضية' : 'Enter your links — no default links added') : links.map(function(l) { return l.title + ' → ' + l.url; }).join(' · ') }],
      alert: { type: 'success', title: isAr ? 'صفحة روابط سريعة وخفيفة بالكامل' : 'Lightweight Link-In-Bio Generated',
        text: isAr ? 'صفحة خفيفة بدون نصوص خارجية، تفتح فوراً داخل متصفح إنستجرام وسناب شات وتيك توك.' : 'Loads instantly inside in-app webviews, maximizing tap-through rates.' }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مولد صفحة روابط البايو الثابتة والسريعة لحسابات إنستجرام وتيك توك' + ' (' + APP_ID + ') ===\n\n';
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
