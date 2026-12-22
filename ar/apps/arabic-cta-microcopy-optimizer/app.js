/**
 * APP-066: Call-to-Action (CTA) Arabic Microcopy Optimizer & Assessor
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-066';
  var outputsList = ["15+ High-Converting Arabic CTA Variations (Benefit-Driven, Low-Risk, Urgent)", "Button Microcopy Subtext (Click Triggers: 'الدفع عند الاستلام متاح', 'بدون بطاقة ائتمان')", "Live Interactive Button Preview with Hover States & RTL Arabic Typography", "Copyable Button Text & Micro-Label"];
  var defaultValues = {"current_button_text": "شراء الآن", "conversion_action": "ecommerce_checkout", "buyer_hesitation": "upfront_payment"};

  function getInputs() {
    var inputs = {};
    var formElements = document.querySelectorAll('#app-form input, #app-form select, #app-form textarea');
    for (var i = 0; i < formElements.length; i++) {
      var el = formElements[i];
      if (el.type === 'number') {
        var rawNum = String(el.value).trim(); inputs[el.id] = rawNum === '' ? NaN : parseFloat(rawNum.replace(/[^0-9.\-]/g, ''));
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
    var rawCta = (inp.current_button_text || '').trim();
    var action = inp.conversion_action, hesitation = inp.buyer_hesitation;
    var isAr = (lang === 'ar');

    var byAction = {
      ecommerce_checkout: ['اطلب الحين وفالك الشحن المجاني 🚚', 'أضف للسلة وادفع عند الاستلام 🛡️', 'اشترِ الآن بخصم اليوم ✨', 'اطلب قطعتك قبل نفاد الكمية ←'],
      lead_magnet: ['حمّل الدليل المجاني الآن 📥', 'أرسل لي النسخة المجانية ✉️', 'احصل على الدليل في دقيقة ⚡', 'ابدأ القراءة مجاناً ←'],
      booking_consultation: ['احجز استشارتك المجانية 📅', 'اختر موعدك المناسب الآن 🗓️', 'تحدث مع خبير اليوم 💬', 'احجز جلستك الأولى ←'],
      whatsapp_direct: ['راسلنا واتساب الآن 💬', 'اطلب عبر واتساب في دقيقة ⚡', 'اسألنا على واتساب مباشرة 📱', 'ابدأ المحادثة الآن ←']
    };
    // Friction subtext is action-aware: cash-on-delivery only makes sense for checkout.
    var frictionFix = {
      upfront_payment: {
        ecommerce_checkout: { ar: 'الدفع عند الاستلام متاح — بدون دفع مقدم', en: 'Cash on delivery available — no upfront payment' },
        lead_magnet: { ar: 'مجاني بالكامل — بدون بطاقة ائتمان', en: 'Completely free — no credit card required' },
        booking_consultation: { ar: 'الحجز بدون دفع مقدم', en: 'Book with no upfront payment' },
        whatsapp_direct: { ar: 'اسأل أولاً — الدفع بعد تأكيد الطلب', en: 'Ask first — pay only after confirming your order' },
        lift: '+28% to +40%' },
      long_commitment: {
        ecommerce_checkout: { ar: 'إرجاع سهل — بدون التزام', en: 'Easy returns — no commitment' },
        lead_magnet: { ar: 'بدون اشتراك أو التزام — إلغاء الاشتراك في أي وقت', en: 'No subscription or commitment — unsubscribe anytime' },
        booking_consultation: { ar: 'بدون التزام طويل — إلغاء أو تأجيل في أي وقت', en: 'No long commitment — cancel or reschedule anytime' },
        whatsapp_direct: { ar: 'بدون أي التزام — اسأل وخذ وقتك', en: 'No commitment — ask and take your time' },
        lift: '+18% to +30%' },
      need_speed: {
        ecommerce_checkout: { ar: 'إتمام الطلب يستغرق أقل من دقيقة', en: 'Checkout takes less than one minute' },
        lead_magnet: { ar: 'يصلك الدليل في أقل من دقيقة', en: 'Get the guide in less than one minute' },
        booking_consultation: { ar: 'اختيار الموعد يستغرق أقل من دقيقة', en: 'Picking a time takes less than one minute' },
        whatsapp_direct: { ar: 'رد سريع — المحادثة تبدأ في دقيقة', en: 'Fast reply — chat starts within a minute' },
        lift: '+22% to +35%' }
    };
    var valid = !!byAction[action] && !!frictionFix[hesitation];
    var suggestions = valid ? byAction[action] : [];
    var fix = valid ? frictionFix[hesitation][action] : null;
    var lift = valid ? frictionFix[hesitation].lift : 'N/A';

    var score = null, verdict;
    if (!rawCta) {
      verdict = isAr ? 'لا يوجد نص زر حالي لتقييمه — أدخل نص الزر الحالي' : 'No current button text entered — nothing to assess';
    } else {
      var generic = /^(شراء الآن|اشتري الآن|اشترِ الآن|اشتر الآن|اطلب الآن|إرسال|ارسال|تسجيل|اضغط هنا|submit|buy now|order now|send|register|click here)$/i.test(rawCta);
      var hasBenefit = /(مجان|خصم|شحن|استلام|سريع|اليوم|وفّر|وفر|free|discount|fast|save)/i.test(rawCta);
      score = Math.max(5, Math.min(95, 40 + (rawCta.length >= 8 ? 15 : 0) + (hasBenefit ? 30 : 0) - (generic ? 20 : 0)));
      verdict = score >= 70 ? (isAr ? 'زر قوي مدعوم بفائدة واضحة' : 'Strong benefit-led CTA')
        : score >= 45 ? (isAr ? 'زر مقبول لكنه يحتاج فائدة أوضح' : 'Acceptable, needs a clearer benefit')
        : (isAr ? 'زر عام ضعيف يحتاج إعادة صياغة' : 'Generic and weak — rewrite recommended');
    }

    var breakdown = suggestions.map(function(sug, idx) {
      return { label: (isAr ? 'صيغة بديلة محسنة ' : 'Optimized Alternative ') + (idx + 1), val: sug };
    });
    breakdown.push({ label: isAr ? 'نص إزالة التردد أسفل الزر' : 'Friction-Removing Subtext', val: fix ? (isAr ? fix.ar : fix.en) : 'N/A' });
    breakdown.push({ label: isAr ? 'تقييم الزر الحالي' : 'Current Button Assessment', val: rawCta ? '"' + rawCta + '" — ' + score + '/100 · ' + verdict : verdict });

    var caution = isAr ? ' تنبيه: لا تستخدم وعداً لا تقدمه فعلاً (شحن مجاني، دفع عند الاستلام، خصم، استشارة مجانية) — احذفه من الصيغة إن لم يكن متاحاً.' : ' Caution: never use a promise you do not actually offer (free shipping, cash on delivery, a discount, a free consultation) — remove it from the variant if it is not available.';
    var alertText = !valid
      ? (isAr ? 'لا يمكن توليد صياغات: نوع الإجراء أو سبب التردد غير معروف. اختر قيماً من القوائم.' : 'Impossible to generate variants: unknown action type or hesitation. Pick values from the lists.')
      : (rawCta
        ? (isAr ? 'زرك الحالي "' + rawCta + '" درجته ' + score + '/100. ' : 'Your current button "' + rawCta + '" scores ' + score + '/100. ') + (isAr ? fix.ar + '.' : fix.en + '.') + caution
        : (isAr ? 'لم تُدخل نص الزر الحالي، لذا درجته غير قابلة للحساب (N/A) ولم يُستبدل بنص افتراضي. الصياغات البديلة جاهزة بالأسفل.' : 'No current button text was entered, so its score is N/A and no default text was substituted. Alternatives are ready below.') + caution);
    return {
      metrics: [
        { label: isAr ? 'نطاق تحسّن استرشادي غير موثّق — اختبره فعلياً' : 'Illustrative Lift Range (unverified — A/B test it)', val: lift },
        { label: isAr ? 'عدد الصياغات المقترحة' : 'Optimized Microcopy Variants', val: suggestions.length + (isAr ? ' صياغات' : ' variants') },
        { label: isAr ? 'درجة الزر الحالي' : 'Current CTA Score', val: score === null ? 'N/A' : score + ' / 100' }
      ],
      breakdown: breakdown,
      alert: {
        type: !valid ? 'danger' : (score !== null && score >= 70 ? 'success' : 'warning'),
        title: !valid ? (isAr ? 'اختيارات غير صالحة — لا توجد صياغات' : 'Invalid selections — no variants') : (isAr ? 'أزرار إجراء مدعومة بالقيمة والمكافأة' : 'Value-Driven CTA Copy Ready'),
        text: alertText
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

    for (var cm = (res.metrics ? res.metrics.length : 0); cm < 8; cm++) { var cv = document.getElementById('val-metric-' + cm); var cl = document.getElementById('lbl-metric-' + cm); if (cv) cv.textContent = ''; if (cl) cl.textContent = ''; }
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

    for (var cb = (res.breakdown ? res.breakdown.length : 0); cb < 12; cb++) { var bl = document.getElementById('table-lbl-' + cb); var bv = document.getElementById('table-val-' + cb); if (bl) bl.textContent = ''; if (bv) bv.textContent = ''; }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'محسن عبارات الدعوة لاتخاذ إجراء CTA الأكثر جذباً للمستهلك العربي' + ' (' + APP_ID + ') ===\n\n';
    text += (isAr ? '[المدخلات]:\n' : '[Inputs]:\n');
    for (var k in inputs) {
      text += '  • ' + k + ': ' + ((typeof inputs[k] === 'number' && !isFinite(inputs[k])) ? (isAr ? '(فارغ/غير صالح)' : '(empty/invalid)') : inputs[k]) + '\n';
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
