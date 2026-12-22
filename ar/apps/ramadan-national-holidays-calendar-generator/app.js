/**
 * APP-044: Ramadan & National Holidays Campaign Content Calendar Generator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-044';
  var outputsList = ["Chronological Seasonal Campaign Timeline", "Key Shopping Windows (Pre-Ramadan, Gifting Week, White Friday, Back to School, National Days)", "Creative Asset Kick-Off Deadlines", "Downloadable iCal / ICS Calendar File or Printable PDF Matrix"];
  var defaultValues = {"target_countries": "egypt", "planning_year": "2026", "campaign_lead_time_weeks": 4};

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
    var ctry = inp.target_countries || 'egypt';
    var yr = parseInt(inp.planning_year, 10) || 2026;
    var lead = Math.min(26, Math.max(0, inp.campaign_lead_time_weeks == null ? 4 : inp.campaign_lead_time_weeks));
    var isAr = (lang === 'ar');
    // Approximate Ramadan/Eid start (moon-sighting dependent, marked estimated)
    var ramadanStart = { 2025: [3, 1], 2026: [2, 18], 2027: [2, 8], 2028: [1, 28] }[yr] || [2, 18];
    var eidFitr = { 2025: [3, 30], 2026: [3, 20], 2027: [3, 10], 2028: [2, 26] }[yr] || [3, 20];
    function ev(marketEn, marketAr, nameEn, nameAr, month, day, winEn, winAr, estimated) {
      return { market: isAr ? marketAr : marketEn, name: isAr ? nameAr : nameEn,
        date: new Date(yr, month - 1, day), window: isAr ? winAr : winEn, estimated: !!estimated };
    }
    var all = [
      ev('UAE','الإمارات','Dubai Shopping Festival','مهرجان دبي للتسوق',1,5,'Tourism and major shopping offers','عروض السياحة والتسوق الكبرى',true),
      ev('Egypt','مصر','Ramadan','شهر رمضان',ramadanStart[0],ramadanStart[1],'Food, Ramadan goods and fashion peak','ذروة الأغذية والياميش والملابس',true),
      ev('Saudi Arabia','السعودية','Ramadan','شهر رمضان المبارك',ramadanStart[0],ramadanStart[1],'Shopping, gifting and Iftar peak','ذروة التسوق وموسم الهدايا والإفطار',true),
      ev('UAE','الإمارات','Ramadan','شهر رمضان',ramadanStart[0],ramadanStart[1],'Spending and family gathering peak','ذروة الإنفاق والتجمعات العائلية',true),
      ev('Saudi Arabia','السعودية','Saudi Foundation Day','يوم التأسيس السعودي',2,22,'Foundation and heritage offers','عروض التأسيس والتراث'),
      ev('Egypt','مصر','Eid Al-Fitr','عيد الفطر',eidFitr[0],eidFitr[1],'Eid fashion and gifts','ملابس وهدايا العيد',true),
      ev('Saudi Arabia','السعودية','Eid Al-Fitr','عيد الفطر السعيد',eidFitr[0],eidFitr[1],'Fashion, perfume and Eid gifts','عروض الملابس والعطور وهدايا العيد',true),
      ev('UAE','الإمارات','Eid Al-Fitr','عيد الفطر',eidFitr[0],eidFitr[1],'Eid gifts and family offers','هدايا وعروض العيد العائلية',true),
      ev('Egypt','مصر',"Mother's Day",'عيد الأم',3,21,'Gifts, jewellery and appliances','هدايا الأمهات والمجوهرات والأجهزة'),
      ev('Saudi Arabia','السعودية','Saudi National Day','اليوم الوطني السعودي',9,23,'Largest national sale season','أكبر موسم تخفيضات وطني'),
      ev('Egypt','مصر','White Friday','الجمعة البيضاء',11,27,'Strongest e-commerce sales season','أقوى موسم مبيعات للمتاجر الإلكترونية',true),
      ev('Saudi Arabia','السعودية','White Friday','الجمعة البيضاء',11,27,'Inventory clearance and year-end sales peak','ذروة تصريف المخزون ومبيعات العام',true),
      ev('UAE','الإمارات','UAE National Day','اليوم الوطني الإماراتي',12,2,'Union offers and holiday sales','عروض الاتحاد وتخفيضات العطلات')
    ];
    var marketFilter = { egypt: 'Egypt', ksa: 'Saudi Arabia', uae: 'UAE' }[ctry];
    var events = all.filter(function(e) {
      if (ctry === 'all') return true;
      return e.market === (isAr ? { Egypt: 'مصر', 'Saudi Arabia': 'السعودية', UAE: 'الإمارات' }[marketFilter] : marketFilter);
    }).sort(function(a, b) { return a.date - b.date; });
    var marketName = { egypt: isAr ? 'مصر' : 'Egypt', ksa: isAr ? 'السعودية' : 'Saudi Arabia', uae: isAr ? 'الإمارات' : 'UAE', all: isAr ? 'مصر والسعودية والإمارات' : 'Egypt, Saudi Arabia & UAE' }[ctry] || ctry;
    function fmt(d) { return d.toISOString().slice(0, 10); }
    var breakdown = events.map(function(e) {
      var prep = new Date(e.date.getTime() - lead * 7 * 86400000);
      return { label: e.name + ' — ' + e.market + ' (' + fmt(e.date) + (e.estimated ? (isAr ? '، تقديري' : ', estimated') : '') + ')',
        val: e.window + (isAr ? ' — ابدأ التجهيز: ' : ' — prep starts: ') + fmt(prep) + ' (' + lead + (isAr ? ' أسابيع قبلها)' : ' weeks ahead)') };
    });
    // ICS payload for export (stored for copy/download handler)
    var ics = ['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Mahmoud Abdelnaby//Seasonal Calendar//EN'];
    events.forEach(function(e, i) {
      var prep = new Date(e.date.getTime() - lead * 7 * 86400000);
      ics.push('BEGIN:VEVENT','UID:event-' + i + '-' + yr + '@mahmoudabdelnaby','DTSTART;VALUE=DATE:' + fmt(e.date).replace(/-/g,''),
        'SUMMARY:' + e.name + ' (' + e.market + ')' + (e.estimated ? ' [estimated]' : ''),
        'DESCRIPTION:' + e.window + ' | Prep starts ' + fmt(prep),'END:VEVENT');
    });
    ics.push('END:VCALENDAR');
    window.__maCalendarICS = ics.join('\r\n');
    return {
      metrics: [
        { label: isAr ? 'عدد المواسم التسويقية الكبرى' : 'Major Seasonal Events', val: events.length + (isAr ? ' مواسم' : ' key peaks') },
        { label: isAr ? 'السوق المستهدف' : 'Target Country Market', val: marketName },
        { label: isAr ? 'سنة التخطيط' : 'Campaign Year', val: String(yr) }],
      breakdown: breakdown,
      alert: { type: 'info', title: isAr ? 'خريطة المواسم التسويقية' : 'Seasonal Peak Campaign Plan',
        text: isAr ? ('المناسبات مرتبة بالتاريخ مع سوق كل مناسبة وتاريخ بدء التجهيز قبلها بـ ' + lead + ' أسابيع. تواريخ رمضان والعيد والجمعة البيضاء تقديرية (رؤية الهلال/إعلان المتاجر). زر النسخ ينزّل ملف ICS أيضاً.') : ('Events sorted by date with each event market and prep-start date ' + lead + ' weeks ahead. Ramadan/Eid/White Friday dates are estimated (moon sighting / retailer announcements). Copy button also downloads an ICS file.') }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مولد جدول محتوى المواسم والأعياد الوطنية لمصر والسعودية والإمارات' + ' (' + APP_ID + ') ===\n\n';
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
        if (window.__maCalendarICS && document.createElement) {
          var blob = new Blob([window.__maCalendarICS], { type: 'text/calendar' });
          var a = document.createElement('a');
          a.href = URL.createObjectURL(blob); a.download = 'seasonal-calendar.ics';
          document.body.appendChild(a); a.click(); a.remove();
        }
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
