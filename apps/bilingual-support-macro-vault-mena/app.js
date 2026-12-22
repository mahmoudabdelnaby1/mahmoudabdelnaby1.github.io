/**
 * APP-035: Bilingual WhatsApp Customer Support Quick-Reply Macro Vault
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-035';
  var outputsList = ["Tailored Quick-Reply Text Ready to Copy", "Alternative Empathetic Variations", "Recommended Follow-up Timing", "One-Click Copy to Clipboard Action"];
  var defaultValues = {"category": "shipping_delay", "dialect": "egyptian", "customer_name": ""};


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
        var raw = String(el.value === null || el.value === undefined ? '' : el.value).trim().replace(/,/g, '');
        inputs[el.id] = /^-?\d+(\.\d+)?$/.test(raw) ? parseFloat(raw) : NaN;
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
    var category = inp.category;
    var dialect = inp.dialect;
    var isAr = (lang === 'ar');
    var enteredName = String(inp.customer_name || '').trim();
    var name = enteredName || (dialect === 'english' ? 'valued customer' : 'عميلنا العزيز');
    var templates = {
      shipping_delay: {
        egyptian: 'أهلاً بحضرتك يا ' + name + '! بنعتذر جداً عن تأخير الشحنة، تواصلنا حالاً مع شركة الشحن وطلبنا تسليمها لحضرتك في أسرع وقت اليوم.',
        gulf: 'يا هلا بك يا ' + name + '! نعتذر جداً عن تأخير الشحنة، رفعنا طلب استعجال فوري لشركة الشحن وبإذن الله توصلك خلال 24 ساعة.',
        msa: 'مرحباً ' + name + '، نعتذر عن تأخير الشحنة. تواصلنا مع شركة الشحن لاستعجال التسليم، وسنوافيك بالتحديث فور وصوله.',
        english: 'Hello ' + name + ', we sincerely apologize for the shipping delay. We have expedited your parcel with the courier and will update you as soon as it is out for delivery.'
      },
      refund_request: {
        egyptian: 'أهلاً بحضرتك يا ' + name + '! تم استلام طلب استرجاع المبلغ، وهنراجع الطلب ونحوّل المبلغ لحضرتك خلال 3 إلى 5 أيام عمل.',
        gulf: 'يا هلا بك يا ' + name + '! استلمنا طلب استرجاع المبلغ، وبنراجعه ونحوّل لك المبلغ خلال 3 إلى 5 أيام عمل بإذن الله.',
        msa: 'مرحباً ' + name + '، تم استلام طلب استرداد المبلغ. سنراجع الطلب ونعيد المبلغ إلى وسيلة الدفع خلال 3 إلى 5 أيام عمل.',
        english: 'Hello ' + name + ', we have received your refund request. We will review it and return the amount to your payment method within 3 to 5 business days.'
      },
      greeting: {
        egyptian: 'أهلاً وسهلاً بحضرتك يا ' + name + '! نورتنا، إزاي نقدر نساعد حضرتك النهاردة؟',
        gulf: 'يا هلا ومسهلا بك يا ' + name + '! نورتنا، كيف نقدر نخدمك اليوم؟',
        msa: 'مرحباً بك ' + name + '، سعداء بتواصلك معنا. كيف يمكننا مساعدتك اليوم؟',
        english: 'Hello ' + name + ', welcome! How can we help you today?'
      },
      order_confirmation: {
        egyptian: 'أهلاً بحضرتك يا ' + name + '! تم تأكيد طلبك بنجاح وهنبدأ تجهيزه حالاً، وهنبعت لحضرتك رقم التتبع أول ما يتشحن.',
        gulf: 'يا هلا بك يا ' + name + '! تم تأكيد طلبك بنجاح وبنجهزه لك الآن، وبنرسل لك رقم التتبع أول ما ينشحن.',
        msa: 'مرحباً ' + name + '، تم تأكيد طلبك بنجاح وسنبدأ تجهيزه الآن، وسنرسل إليك رقم التتبع فور الشحن.',
        english: 'Hello ' + name + ', your order is confirmed and being prepared now. We will send your tracking number as soon as it ships.'
      },
      out_of_stock: {
        egyptian: 'أهلاً بحضرتك يا ' + name + '! بنعتذر جداً، المنتج خلص حالياً بسبب الضغط. نقدر نقترح بديل ممتاز بنفس المواصفات أو نرجع لحضرتك المبلغ فوراً.',
        gulf: 'يا هلا بك يا ' + name + '! نعتذر منك، القطعة نفدت بسبب الإقبال. وفرنا لك بديل مقارب بنفس الجودة، أو نرجع لك المبلغ فوراً إذا تحب.',
        msa: 'مرحباً ' + name + '، نعتذر لأن المنتج نفد حالياً. يمكننا اقتراح بديل مماثل أو إعادة المبلغ إليك فوراً.',
        english: 'Hello ' + name + ', we apologize, but this item is currently out of stock. We can offer an equivalent alternative or issue a full instant refund.'
      }
    };
    var scenarioNames = { shipping_delay: ['Shipping Delay', 'تأخير الشحن'], refund_request: ['Refund Request', 'طلب استرجاع مبلغ'], greeting: ['Greeting', 'ترحيب'], order_confirmation: ['Order Confirmation', 'تأكيد الطلب'], out_of_stock: ['Out of Stock', 'نفاد المنتج'] };
    var dialectNames = { egyptian: ['Egyptian Arabic', 'اللهجة المصرية'], gulf: ['Gulf Arabic', 'اللهجة الخليجية'], msa: ['Modern Standard Arabic', 'العربية الفصحى'], english: ['English', 'الإنجليزية'] };
    var followUp = { shipping_delay: ['Follow up within 24 hours', 'متابعة خلال 24 ساعة'], refund_request: ['Confirm again in 3 business days', 'تأكيد جديد بعد 3 أيام عمل'], greeting: ['Reply within 15 minutes', 'الرد خلال 15 دقيقة'], order_confirmation: ['Send tracking when shipped', 'إرسال التتبع عند الشحن'], out_of_stock: ['Offer alternative in same chat', 'عرض البديل في نفس المحادثة'] };
    var res = (templates[category] && templates[category][dialect]) || null;
    var NA = isAr ? 'غير متاح' : 'N/A';
    return {
      metrics: [
        { label: isAr ? 'حالة القالب' : 'Template Status', val: res ? (isAr ? 'جاهز للنسخ' : 'Ready to copy') : NA },
        { label: isAr ? 'اللهجة المعتمدة' : 'Selected Dialect', val: dialectNames[dialect] ? dialectNames[dialect][isAr ? 1 : 0] : NA },
        { label: isAr ? 'طول الرد' : 'Word Count', val: res ? res.trim().split(/\s+/).length + ' ' + (isAr ? 'كلمة' : 'words') : NA }
      ],
      breakdown: [
        { label: isAr ? 'الرد الجاهز المخصص' : 'Ready Support Macro', val: res || (NA + (isAr ? ' — اختر حالة ولهجة صالحتين' : ' — choose a valid scenario and dialect')) },
        { label: isAr ? 'حالة الموقف' : 'Customer Scenario', val: scenarioNames[category] ? scenarioNames[category][isAr ? 1 : 0] : NA },
        { label: isAr ? 'اسم العميل المدمج' : 'Merged Customer Name', val: enteredName || (name + (isAr ? ' (تحية عامة — لم يُدخل اسم)' : ' (generic greeting — no name entered)')) },
        { label: isAr ? 'توقيت المتابعة الموصى به' : 'Recommended Follow-up Timing', val: (res && followUp[category]) ? followUp[category][isAr ? 1 : 0] : NA }
      ],
      alert: res ? {
        type: 'success',
        title: isAr ? 'قالب خدمة عملاء عالي التعاطف' : 'High Empathy Customer Response',
        text: isAr ? 'استخدام اللهجة الصحيحة واسم العميل يمتص غضب العميل ويحول المشكلة لتجربة إيجابية.' : 'Using the right dialect and the customer name mitigates friction and prevents chargebacks.'
      } : {
        type: 'warning',
        title: isAr ? 'اختيار غير صالح' : 'Invalid selection',
        text: isAr ? 'اختر حالة ولهجة من القوائم؛ لا يُستبدل الاختيار غير المعروف بقالب آخر.' : 'Choose a scenario and dialect from the lists; an unknown selection is not replaced with another template.'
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

    for (var mx = (res.metrics ? res.metrics.length : 0); mx < 8; mx++) {
      var xv = document.getElementById('val-metric-' + mx), xl = document.getElementById('lbl-metric-' + mx);
      if (xv) xv.textContent = ''; if (xl) xl.textContent = '';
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

    for (var bx = (res.breakdown ? res.breakdown.length : 0); bx < 8; bx++) {
      var bl = document.getElementById('table-lbl-' + bx), bv = document.getElementById('table-val-' + bx);
      if (bl) bl.textContent = ''; if (bv) bv.textContent = '';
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مخزن قوالب الردود السريعة لخدمة العملاء بالعامية المصرية والخليجية والفصحى' + ' (' + APP_ID + ') ===\n\n';
    text += (isAr ? '[المدخلات]:\n' : '[Inputs]:\n');
    for (var k in inputs) {
      text += '  • ' + k + ': ' + inputs[k] + '\n';
    }
    text += '\n' + (isAr ? '[النتائج الرئيسية]:\n' : '[Key Results]:\n');
    if (res.metrics) {
      for (var j = 0; j < res.metrics.length; j++) {
        text += '  • ' + res.metrics[j].label + ': ' + res.metrics[j].val + '\n';
      }
    }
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
