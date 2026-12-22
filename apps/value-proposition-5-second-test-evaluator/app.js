/**
 * APP-067: Value Proposition Clarity & 5-Second Test Evaluator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-067';
  var outputsList = ["5-Second Clarity Score (0 - 100)", "Three Golden Questions Audit (1. What is this? 2. What's in it for me? 3. What do I do next?)", "Jargon & Vagueness Detector (Flags empty corporate buzzwords)", "Rewritten High-Clarity Headline Alternatives"];
  var defaultValues = {"headline_text": "عطور فاخرة تمنحك حضوراً لا يُنسى بثبات يدوم 48 ساعة وبضمان استرجاع ذهبي", "subheadline_text": "نوصلك لأفخم النوتات الشرقية والفرنسية في الرياض والخليج مع خيارات التقسيط بدون فوائد.", "product_type": "physical_goods"};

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
    var cats = {
      physical_goods: { ar: 'منتجات ملموسة', en: 'Physical Goods', signals: ['شحن', 'توصيل', 'ضمان', 'استرجاع', 'سعر', 'خصم', 'shipping', 'delivery', 'warranty', 'returns'], adviceAr: 'أبرز الشحن والضمان وسياسة الاسترجاع في أول شاشة', adviceEn: 'Surface shipping, warranty and returns above the fold' },
      b2b_software: { ar: 'برمجيات أعمال B2B', en: 'B2B Software', signals: ['فريق', 'تقارير', 'أتمتة', 'تجربة', 'اشتراك', 'لوحة', 'team', 'reports', 'automation', 'trial', 'dashboard'], adviceAr: 'اذكر النتيجة لفريق العمل واعرض تجربة مجانية واضحة', adviceEn: 'Name the team outcome and offer a clear free trial' },
      local_service: { ar: 'خدمة محلية', en: 'Local Service', signals: ['حجز', 'موعد', 'زيارة', 'الرياض', 'جدة', 'دبي', 'القاهرة', 'booking', 'appointment', 'visit'], adviceAr: 'اذكر المدينة وطريقة الحجز وموعد التوفر الأقرب', adviceEn: 'Name the city, booking method and earliest availability' },
      info_course: { ar: 'دورة معرفية', en: 'Info Course', signals: ['تعلم', 'دورة', 'شهادة', 'دروس', 'تدريب', 'مهارة', 'learn', 'course', 'certificate', 'lessons'], adviceAr: 'اذكر المهارة المكتسبة وعدد الدروس والشهادة', adviceEn: 'Name the skill gained, lesson count and certificate' }
    };
    var cat = cats[inp.product_type] || cats.physical_goods;
    var h = inp.headline_text || '';
    var sub = inp.subheadline_text || '';
    var combined = (h + ' ' + sub).toLowerCase();
    var words = (h + ' ' + sub).trim() ? (h + ' ' + sub).trim().split(/\s+/).length : 0;
    var hasSpecificNumber = /\d+/.test(h);
    var hasGuarantee = /ضمان|استرجاع|مجاني|فوري|guarantee|free|refund/.test(combined);
    var matched = cat.signals.filter(function(s) { return combined.indexOf(s.toLowerCase()) !== -1; });
    var score = (h.trim() || sub.trim()) ? 45 : 0;
    if (words >= 10 && words <= 35) score += 15; else if (words > 0 && words < 10) score += 5;
    if (hasSpecificNumber) score += 15;
    if (hasGuarantee) score += 10;
    score += Math.min(15, matched.length * 5);
    score = Math.max(0, Math.min(100, score));
    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'مؤشر الوضوح السريع (0-100)' : '5-Second Clarity Score', val: score + ' / 100' },
        { label: isAr ? 'سرعة استيعاب العميل' : 'Comprehension Speed', val: score >= 80 ? '< 4 seconds' : (score >= 60 ? '4-5 seconds' : '> 5 seconds') },
        { label: isAr ? 'ملاءمة الرسالة لنوع المنتج' : 'Category Message Fit', val: (isAr ? cat.ar : cat.en) + ' · ' + matched.length + (isAr ? ' إشارة مطابقة' : ' matching signals') }
      ],
      breakdown: [
        { label: isAr ? 'العنوان الرئيسي المقيم' : 'Analyzed Value Proposition Headline', val: h },
        { label: isAr ? 'العنوان الفرعي المكمل' : 'Supporting Subheadline', val: sub },
        { label: isAr ? 'إشارات نوع المنتج الموجودة' : 'Category Signals Found', val: matched.length ? matched.join('، ') : (isAr ? 'لا توجد إشارة مطابقة لنوع المنتج' : 'No category signal found') },
        { label: isAr ? 'وجود أرقام وأدلة ملموسة' : 'Specific Evidence Embedded', val: hasSpecificNumber ? (isAr ? 'نعم (يحتوي على أرقام محددة)' : 'Yes') : (isAr ? 'لا' : 'No') },
        { label: isAr ? 'عناصر الضمان وتخفيف المخاطر' : 'Risk Reversal Guarantee', val: hasGuarantee ? (isAr ? 'متوفر بوضوح' : 'Active') : (isAr ? 'مفقود' : 'Missing') },
        { label: isAr ? 'أهم تحسين مقترح' : 'Top Improvement', val: isAr ? cat.adviceAr : cat.adviceEn }
      ],
      alert: {
        type: score >= 80 ? 'success' : 'warning',
        title: isAr ? ('تقييم القيمة المقترحة: ' + score + '/100') : ('Clarity Score: ' + score + '/100'),
        text: isAr ? ('لمنتج من نوع ' + cat.ar + ': ' + cat.adviceAr + '. وجدنا ' + matched.length + ' إشارة مطابقة في النص الحالي.') : ('For ' + cat.en + ': ' + cat.adviceEn + '. We found ' + matched.length + ' matching signals in the current copy.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'أداة تقييم وضوح الرسالة التسويقية لصفحة الهبوط في اختبار الـ 5 ثواني الأولى' + ' (' + APP_ID + ') ===\n\n';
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
