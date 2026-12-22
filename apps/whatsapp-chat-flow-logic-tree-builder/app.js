/**
 * APP-039: WhatsApp Automated Chat Flow Logic Tree Visualizer
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-039';
  var outputsList = ["Interactive Visual Flowchart Diagram (RTL Arabic Support)", "Step-by-Step Simulated Chat Playthrough", "Dead-End & Infinite Loop Audit Alert", "Exportable Decision Tree Logic (JSON/Markdown)"];
  var defaultValues = {"flow_scenario": "ecommerce_order_status", "num_branches": 3};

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
    // Each branch: [menu option, follow-up message / next flow step]
    var scenarios = {
      ecommerce_order_status: { ar: 'تتبع حالة طلب متجر إلكتروني', en: 'E-Commerce Order Status', triggerAr: 'طلبي', triggerEn: 'my order',
        branchesEn: [
          ['Track my shipment', 'Ask for the order number, then reply with carrier, current status and expected delivery date; offer a live tracking link.'],
          ['Change delivery address', 'Ask for the new address and confirm it back; if the order already shipped, explain it can no longer be changed and offer carrier pickup instead.'],
          ['Cancel or return order', 'Ask for the order number and reason, check the return window, then send the return label / refund timeline or explain why it is not eligible.'],
          ['Talk to support', 'Hand off to a human agent, share expected wait time and a ticket number so the customer does not repeat details.'],
          ['Reorder', 'Show the last order items and total, ask to confirm, then send a payment link to complete the repeat order.'],
          ['Payment failed / pay now', 'Send a fresh secure payment link for the pending order and offer cash on delivery if available in their city.'],
          ['Invoice or receipt', 'Ask for the order number, then send the invoice PDF and confirm the billing name and tax number on it.'],
          ['Choose a delivery time slot', 'Offer the available delivery windows for their city, let them pick one, and confirm the booked slot.'],
          ['Exchange size or colour', 'Ask which item and the wanted size/colour, check stock, then book the exchange pickup and replacement shipment.'],
          ['Offers and discount codes', 'Send current valid offers with expiry dates and minimum-order terms, and how to apply the code at checkout.']],
        branchesAr: [
          ['تتبع الشحنة', 'اطلب رقم الطلب، ثم رد بشركة الشحن والحالة الحالية وتاريخ التوصيل المتوقع مع رابط تتبع مباشر.'],
          ['تعديل عنوان التوصيل', 'اطلب العنوان الجديد وأكّده على العميل؛ لو الطلب اتشحن بالفعل وضّح أن التعديل لم يعد ممكنًا واعرض الاستلام من شركة الشحن.'],
          ['إلغاء أو استرجاع الطلب', 'اطلب رقم الطلب وسبب الاسترجاع، تحقق من مدة الاسترجاع، ثم أرسل بوليصة الاسترجاع ومدة رد المبلغ أو سبب عدم الأهلية.'],
          ['التحدث مع خدمة العملاء', 'حوّل المحادثة لموظف بشري مع وقت الانتظار المتوقع ورقم تذكرة حتى لا يكرر العميل تفاصيله.'],
          ['إعادة الطلب', 'اعرض منتجات آخر طلب وإجماليه، اطلب التأكيد، ثم أرسل رابط دفع لإتمام الطلب المكرر.'],
          ['فشل الدفع / ادفع الآن', 'أرسل رابط دفع آمن جديد للطلب المعلق، واعرض الدفع عند الاستلام إن كان متاحًا في مدينته.'],
          ['الفاتورة أو الإيصال', 'اطلب رقم الطلب، ثم أرسل الفاتورة PDF وأكّد الاسم والرقم الضريبي المكتوبين عليها.'],
          ['اختيار موعد التوصيل', 'اعرض نوافذ التوصيل المتاحة في مدينته، دعه يختار واحدة، وأكّد الموعد المحجوز.'],
          ['استبدال المقاس أو اللون', 'اسأل عن المنتج والمقاس أو اللون المطلوب، تحقق من المخزون، ثم احجز استلام الاستبدال وشحن البديل.'],
          ['العروض وأكواد الخصم', 'أرسل العروض السارية حاليًا مع تاريخ الانتهاء والحد الأدنى للطلب وطريقة تطبيق الكود عند الدفع.']] },
      lead_qualification: { ar: 'تأهيل العملاء المحتملين', en: 'Lead Qualification', triggerAr: 'مهتم', triggerEn: 'interested',
        branchesEn: [
          ['See pricing', 'Ask about company size / expected volume first, then send the matching price tier and what is included and excluded.'],
          ['Book an intro call', 'Offer three concrete time slots, let them pick, then confirm with a calendar invite and what to prepare.'],
          ['Request a quote', 'Collect scope, quantity and deadline in three short questions, then confirm when the written quote will arrive.'],
          ['Talk to sales', 'Ask one qualifying question (main goal), then hand off to sales with the answer attached and expected response time.'],
          ['Get the brochure', 'Send the brochure PDF, then ask which section matters most so follow-up is relevant, not generic.'],
          ['Case studies and results', 'Ask their industry, then send the closest matching case study with baseline, actions and measured result.'],
          ['What exactly is included?', 'List deliverables, exclusions and what the client must supply, so expectations are clear before any call.'],
          ['Timeline and start date', 'Ask their target launch date, then reply with the realistic start window and what could delay it.'],
          ['Payment plans', 'Explain deposit, milestones and accepted payment methods, and ask which structure fits their budget cycle.'],
          ['Not now — remind me later', 'Ask when to follow up (next month / next quarter), confirm the reminder date, and stop marketing messages until then.']],
        branchesAr: [
          ['معرفة الأسعار', 'اسأل أولًا عن حجم الشركة أو الحجم المتوقع، ثم أرسل شريحة السعر المناسبة وما يشمله السعر وما لا يشمله.'],
          ['حجز مكالمة تعريفية', 'اعرض ثلاثة مواعيد محددة، دعه يختار، ثم أكّد بدعوة تقويم وما يجب تحضيره قبل المكالمة.'],
          ['طلب عرض سعر', 'اجمع النطاق والكمية والموعد النهائي في ثلاثة أسئلة قصيرة، ثم أكّد متى سيصل عرض السعر المكتوب.'],
          ['التحدث مع المبيعات', 'اسأل سؤال تأهيل واحد (الهدف الرئيسي)، ثم حوّل للمبيعات مع إرفاق الإجابة ووقت الرد المتوقع.'],
          ['استلام ملف تعريفي', 'أرسل الملف التعريفي PDF، ثم اسأل أي قسم يهمه أكثر حتى تكون المتابعة ذات صلة لا عامة.'],
          ['دراسات حالة ونتائج', 'اسأل عن مجاله، ثم أرسل أقرب دراسة حالة مطابقة مع نقطة البداية والإجراءات والنتيجة المقاسة.'],
          ['ما الذي يشمله العمل بالضبط؟', 'اعرض المخرجات والاستثناءات وما يجب أن يوفره العميل، حتى تتضح التوقعات قبل أي مكالمة.'],
          ['الجدول الزمني وتاريخ البدء', 'اسأل عن تاريخ الإطلاق المستهدف، ثم رد بنافذة البدء الواقعية وما قد يؤخرها.'],
          ['خطط الدفع', 'اشرح الدفعة المقدمة ومراحل الدفع وطرق الدفع المقبولة، واسأل أي هيكل يناسب دورة ميزانيته.'],
          ['ليس الآن — ذكّرني لاحقًا', 'اسأل متى يتابع (الشهر القادم / الربع القادم)، أكّد تاريخ التذكير، وأوقف رسائل التسويق حتى ذلك الوقت.']] },
      appointment_booking: { ar: 'حجز المواعيد', en: 'Appointment Booking', triggerAr: 'حجز', triggerEn: 'booking',
        branchesEn: [
          ['Book a new appointment', 'Ask for the service, then offer the next available days/times, confirm the chosen slot and send a booking reference.'],
          ['Confirm my appointment', 'Ask for the booking reference or phone number, then reply with date, time, branch and practitioner.'],
          ['Reschedule', 'Show the current booking, offer alternative slots, move it and confirm the new time; state any reschedule cutoff.'],
          ['Cancel appointment', 'Confirm which booking to cancel, state the cancellation policy/deadline, then confirm cancellation in writing.'],
          ['Address and working hours', 'Send the branch address with a maps link, opening hours and the nearest landmark / parking note.'],
          ['Services and prices', 'List the main services with starting prices and session duration, and ask which one they want to book.'],
          ['How to prepare for my visit', 'Send preparation instructions specific to the booked service (documents, fasting, arrival time).'],
          ['Parking and arrival', 'Explain parking options, entrance location and how early to arrive for check-in.'],
          ['Reminder preferences', 'Let them choose reminder timing (day before / same morning) and confirm the choice.'],
          ['Talk to reception', 'Hand off to reception with the booking details attached and state when they will reply.']],
        branchesAr: [
          ['حجز موعد جديد', 'اسأل عن الخدمة، ثم اعرض أقرب الأيام والمواعيد المتاحة، أكّد الموعد المختار وأرسل رقم الحجز.'],
          ['تأكيد موعدي', 'اطلب رقم الحجز أو رقم الجوال، ثم رد بالتاريخ والوقت والفرع والمختص.'],
          ['إعادة جدولة الموعد', 'اعرض الحجز الحالي ومواعيد بديلة، انقل الحجز وأكّد الوقت الجديد مع ذكر آخر موعد مسموح للتأجيل.'],
          ['إلغاء الموعد', 'أكّد أي حجز سيُلغى وسياسة الإلغاء وآخر موعد له، ثم أكّد الإلغاء كتابة.'],
          ['معرفة العنوان وساعات العمل', 'أرسل عنوان الفرع مع رابط خرائط وساعات العمل وأقرب علامة مميزة أو ملحوظة المواقف.'],
          ['الخدمات والأسعار', 'اعرض الخدمات الرئيسية بأسعار تبدأ من ومدة الجلسة، واسأل أي خدمة يريد حجزها.'],
          ['كيف أستعد لزيارتي؟', 'أرسل تعليمات التحضير الخاصة بالخدمة المحجوزة (المستندات، الصيام، وقت الحضور).'],
          ['المواقف والوصول', 'اشرح خيارات المواقف ومكان المدخل وكم يجب الحضور مبكرًا لإنهاء التسجيل.'],
          ['تفضيلات التذكير', 'دعه يختار توقيت التذكير (قبلها بيوم / صباح نفس اليوم) وأكّد الاختيار.'],
          ['التحدث مع الاستقبال', 'حوّل للاستقبال مع إرفاق تفاصيل الحجز وذكر متى سيتم الرد.']] }
    };
    var s = scenarios[inp.flow_scenario] || scenarios.ecommerce_order_status;
    var isAr = (lang === 'ar');
    var requested = (inp.num_branches >= 1) ? Math.round(inp.num_branches) : 0;
    var used = Math.min(requested, 10);
    var pool = isAr ? s.branchesAr : s.branchesEn;
    var branches = pool.slice(0, used);
    var format = used <= 3 ? (isAr ? 'أزرار تفاعلية (حتى 3)' : 'Interactive buttons (up to 3)') : (isAr ? 'قائمة اختيار (أكثر من 3 خيارات)' : 'List picker (more than 3 options)');
    var trigger = isAr ? s.triggerAr : s.triggerEn;
    var greeting = (isAr ? 'أهلاً بك! 👋\nاختر الخدمة المطلوبة:\n\n' : 'Welcome! 👋\nChoose what you need:\n\n') +
      branches.map(function(b, idx) { return (idx + 1) + '. ' + b[0]; }).join('\n') +
      (isAr ? '\n\nأو اكتب «مساعدة» في أي وقت.' : '\n\nOr type "help" at any time.');
    var tree = branches.map(function(b, idx) {
      return (idx + 1) + '. ' + b[0] + '\n   → ' + b[1];
    }).join('\n');
    return {
      metrics: [
        { label: isAr ? 'عدد خيارات القائمة' : 'Menu Options Count', val: used + ' options' },
        { label: isAr ? 'كلمة التفعيل' : 'Trigger Keyword', val: trigger },
        { label: isAr ? 'صيغة العرض في واتساب' : 'WhatsApp Display Format', val: format }
      ],
      breakdown: [
        { label: isAr ? 'قالب المسار المختار' : 'Selected Flow Template', val: isAr ? s.ar : s.en },
        { label: isAr ? 'رسالة القائمة التفاعلية الأولى' : 'Welcome Menu Dispatch Message', val: greeting },
        { label: isAr ? 'شجرة المسارات: كل خيار وخطوته التالية' : 'Logic Tree: Each Option and Its Next Step', val: tree },
        { label: isAr ? 'عدد مسارات التوجيه وصيغتها' : 'Routing Branches & Format', val: used + ' · ' + format + ' · ' + (isAr ? 'كلمة البدء: ' : 'Trigger: ') + trigger + (requested > used ? (isAr ? ' (طلبت ' + requested + ' — الحد العملي للقائمة 10)' : ' (you asked for ' + requested + ' — practical list limit is 10)') : '') }
      ],
      alert: {
        type: 'success',
        title: isAr ? 'شجرة رد آلي جاهزة' : 'Chatbot Decision Flow Ready',
        text: isAr ? ('مسار ' + s.ar + ' يبدأ بكلمة «' + trigger + '» ويعرض ' + used + ' خيارات بصيغة ' + format + '، ولكل خيار خطوة تالية محددة في الشجرة أعلاه.') : ('The ' + s.en + ' flow starts with "' + trigger + '" and shows ' + used + ' options as ' + format + ', each with a defined next step in the tree above.')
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مخطط شجري تفاعلي لمنطق مسارات ردود الشات بوت والواتساب التفاعلية' + ' (' + APP_ID + ') ===\n\n';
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
