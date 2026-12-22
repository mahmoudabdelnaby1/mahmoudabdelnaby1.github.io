/**
 * APP-013: MENA Payment Gateway Fee & Net Payout Comparator
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-013';
  var outputsList = ["Total Processing Fees per Gateway", "Net In-Bank Payout Comparison Table", "Effective Fee Percentage (e.g. 2.92% vs 3.45%)", "Top Recommended Gateway for Your Transaction Profile", "Annual Cost Savings Difference"];
  var defaultValues = {"monthly_sales_volume":150000,"average_ticket_size":350,"country":"ksa","payment_mix":"local_debit"};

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
    var num=function(v,d){var n=parseFloat(String(v==null?'':v).replace(/,/g,'').replace(/[^0-9.\-]/g,''));return isFinite(n)?n:d;}; var isAr=(lang==='ar');
    var gmv=Math.max(0,num(inp.monthly_sales_volume,150000)), ticket=Math.max(0,num(inp.average_ticket_size,350));
    var country=inp.country||'ksa', mix=inp.payment_mix||'local_debit';
    // Benchmark estimates only (not quotes) for the providers named on this page.
    // pct = % fee by card mix, fixed = per-transaction fee in local currency.
    var catalog={
      ksa:{curr:'SAR',providers:[
        {name:'Moyasar',nameAr:'ميسر (Moyasar)',local_debit:1.75,mixed:2.25,international_cards:2.75,fixed:1},
        {name:'Geidea',nameAr:'جيديا (Geidea)',local_debit:1.65,mixed:2.15,international_cards:2.65,fixed:1.5},
        {name:'HyperPay',nameAr:'هايبرباي (HyperPay)',local_debit:1.85,mixed:2.30,international_cards:2.80,fixed:0.5}]},
      egypt:{curr:'EGP',providers:[
        {name:'Paymob',nameAr:'باي موب (Paymob)',local_debit:2.25,mixed:2.50,international_cards:2.75,fixed:3},
        {name:'Fawry',nameAr:'فوري (Fawry)',local_debit:2.10,mixed:2.40,international_cards:2.70,fixed:5},
        {name:'Kashier',nameAr:'كاشير (Kashier)',local_debit:2.35,mixed:2.55,international_cards:2.80,fixed:2}]},
      uae:{curr:'AED',providers:[
        {name:'Stripe',nameAr:'سترايب (Stripe)',local_debit:2.60,mixed:2.75,international_cards:2.90,fixed:1},
        {name:'Telr',nameAr:'تيلر (Telr)',local_debit:2.40,mixed:2.65,international_cards:2.85,fixed:1.5},
        {name:'Checkout',nameAr:'تشيك آوت (Checkout)',local_debit:2.50,mixed:2.60,international_cards:2.80,fixed:0.8}]}};
    var c=catalog[country]||catalog.ksa;
    var orders=ticket>0?Math.round(gmv/ticket):0;
    var rows=c.providers.map(function(g){
      var pct=(g[mix]!=null?g[mix]:g.mixed);
      var total=gmv*pct/100+orders*g.fixed;
      return {name:isAr?g.nameAr:g.name,pct:pct,fixed:g.fixed,total:total,eff:gmv>0?total/gmv*100:null,net:gmv-total};
    }).sort(function(a,b){return a.total-b.total;});
    var best=rows[0], worst=rows[rows.length-1];
    var mixName={local_debit:isAr?'بطاقات محلية (مدى/ميزة)':'Local debit (Mada/Meeza)',mixed:isAr?'مزيج محلي + فيزا/ماستركارد':'Mixed local + Visa/Mastercard',international_cards:'Visa / Mastercard'}[mix]||mix;
    function rowVal(r,isBest){
      return (isBest?(isAr?'★ الأرخص تقديريًا — ':'★ Cheapest (estimate) — '):'')+
        (isAr?'رسوم تقديرية ':'Est. fees ')+Math.round(r.total).toLocaleString()+' '+c.curr+
        ' ('+r.pct.toFixed(2)+'% + '+r.fixed+' '+c.curr+(isAr?'/عملية':'/txn')+') · '+
        (isAr?'النسبة الفعالة ':'Effective ')+(r.eff==null?0:r.eff).toFixed(2)+'% · '+
        (isAr?'الصافي ':'Net ')+Math.round(r.net).toLocaleString()+' '+c.curr;
    }
    return {metrics:[
      {label:(isAr?'الأرخص تقديريًا: ':'Cheapest (estimate): ')+best.name,val:Math.round(best.total).toLocaleString()+' '+c.curr+(isAr?' / شهر':' / month')},
      {label:isAr?'النسبة الفعالة للأرخص':'Effective Take Rate (cheapest)',val:best.eff==null?'N/A':(best.eff==null?'N/A':best.eff.toFixed(2)+'%')},
      {label:isAr?'صافي التحصيل مع الأرخص':'Net Settled Payout (cheapest)',val:Math.round(best.net).toLocaleString()+' '+c.curr}],
    breakdown:[
      {label:isAr?'أساس المقارنة':'Comparison Basis',val:Math.round(gmv).toLocaleString()+' '+c.curr+' · '+orders.toLocaleString()+(isAr?' عملية · متوسط ':' txns · avg ')+ticket.toLocaleString()+' '+c.curr+' · '+mixName},
      {label:rows[0].name,val:rowVal(rows[0],true)},
      {label:rows[1].name,val:rowVal(rows[1],false)},
      {label:rows[2].name,val:rowVal(rows[2],false)},
      {label:isAr?'الفرق بين الأرخص والأغلى':'Cheapest vs Most Expensive',val:(isAr?'توفير تقديري ':'Est. saving ')+Math.round(worst.total-best.total).toLocaleString()+' '+c.curr+(isAr?'/شهر (':'/month (')+Math.round((worst.total-best.total)*12).toLocaleString()+' '+c.curr+(isAr?'/سنة) باختيار ':'/year) with ')+best.name+(isAr?' بدل ':' over ')+worst.name}],
    alert:{type:'info',title:isAr?'مقارنة تقديرية بين البوابات':'Per-Gateway Benchmark Comparison',
      text:isAr?'كل النسب والرسوم الثابتة أعلاه تقديرات معيارية للمقارنة فقط وليست عروض أسعار؛ تحقق من التسعير الحالي في عقد كل بوابة قبل التعاقد، فالأسعار تختلف حسب الحجم والقطاع.':'All percentages and fixed fees above are benchmark estimates for comparison only, not price quotes; verify current pricing in each gateway contract before signing, as rates vary by volume and sector.'}};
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'مقارن رسوم بوابات الدفع الإلكتروني وصافي التحصيل لمصر والخليج' + ' (' + APP_ID + ') ===\n\n';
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
