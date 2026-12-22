/**
 * APP-088: Real Estate Property Launch Ad Budget Sizer by Unit Inventory
 * Runtime Architecture: Zero Backend, 100% Client-Side Deterministic Logic
 */

(function () {
  'use strict';

  var APP_ID = 'APP-088';
  var outputsList = ["Gross Development Value (GDV) of Launch", "Recommended Total Marketing Launch Budget (1.8% of GDV standard)", "Required Total Qualified Lead Volume Needed", "Monthly Ad Budget & Daily Lead Targets", "Channel Budget Split (Meta 40%, Google Search 35%, Programmatic/OOH 25%)"];
  var defaultValues = {"total_inventory_units": 80, "average_unit_value": 1800000, "launch_campaign_duration_months": 6, "benchmark_leads_per_sale": 50};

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
    var units = Math.max(0, inp.total_inventory_units || 0);
    var price = Math.max(0, inp.average_unit_value || 0);
    var months = Math.max(0, inp.launch_campaign_duration_months || 0);
    var leadsPerSale = Math.max(0, inp.benchmark_leads_per_sale == null ? 0 : inp.benchmark_leads_per_sale);
    var requiredLeads = Math.round(units * leadsPerSale);
    var inventoryValue = units * price;
    var recommendedBudget = inventoryValue * 0.01;
    var monthlyBudget = months > 0 ? recommendedBudget / months : null;
    var monthlyLeads = months > 0 ? requiredLeads / months : null;
    var monthlySales = months > 0 ? units / months : null;
    var maxCpl = requiredLeads > 0 ? recommendedBudget / requiredLeads : null;
    var isAr = (lang === 'ar');
    return {
      metrics: [
        { label: isAr ? 'الميزانية الإعلانية الموصى بها للإطلاق' : 'Recommended Launch Ad Budget', val: Math.round(recommendedBudget).toLocaleString() },
        { label: isAr ? 'عدد العملاء المهتمين المطلوب (Leads)' : 'Total Leads Required', val: requiredLeads.toLocaleString() + ' leads' },
        { label: isAr ? 'الميزانية الشهرية على مدة الحملة' : 'Monthly Budget Over Campaign', val: monthlyBudget == null ? 'N/A' : Math.round(monthlyBudget).toLocaleString() + ' / ' + months + (isAr ? ' شهور' : ' months') }],
      breakdown: [
        { label: isAr ? 'إجمالي قيمة الوحدات المعروضة للبيع' : 'Gross Real Estate Inventory Value', val: inventoryValue.toLocaleString() },
        { label: isAr ? 'هدف توليد العملاء الشهري' : 'Monthly Lead Generation Target', val: monthlyLeads == null ? 'N/A' : Math.round(monthlyLeads).toLocaleString() + (isAr ? ' عميل/شهر' : ' leads/month') },
        { label: isAr ? 'معدل البيع الشهري المطلوب' : 'Required Monthly Sales Pace', val: monthlySales == null ? 'N/A' : monthlySales.toFixed(1) + (isAr ? ' وحدة/شهر' : ' units/month') },
        { label: isAr ? 'أقصى تكلفة عميل مسموحة ضمن الميزانية' : 'Maximum Affordable Cost per Lead', val: maxCpl == null ? 'N/A' : maxCpl.toFixed(2) },
        { label: isAr ? 'أساس تقدير الميزانية' : 'Budget Sizing Basis', val: isAr ? '1% من قيمة المشروع (ضمن نطاق المطورين 0.5% - 1.5%)' : '1% of inventory value (developer range 0.5% - 1.5%)' }],
      alert: { type: 'info', title: isAr ? 'خطة تسويق الإطلاق العقاري المكتملة' : 'Launch Campaign Budget Sized',
        text: isAr ? ('لتصريف ' + units + ' وحدة خلال ' + months + ' شهور بمعدل ' + leadsPerSale + ' عميل لكل عملية بيع، تحتاج ' + requiredLeads.toLocaleString() + ' عميل محتمل.') : ('To sell ' + units + ' units in ' + months + ' months at ' + leadsPerSale + ' leads per sale, generate ' + requiredLeads.toLocaleString() + ' leads.') }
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

    var text = (isAr ? '=== تقرير ' : '=== Report: ') + 'حاسبة ميزانية إطلاق المشروعات العقارية حسب عدد الوحدات وسعر المتر' + ' (' + APP_ID + ') ===\n\n';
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
