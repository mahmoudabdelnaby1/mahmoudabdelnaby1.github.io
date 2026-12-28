/* Mahmoud's floating AI assistant widget.
   Self-contained: injects CSS + DOM. No dependencies.
   Set WORKER_URL to the Cloudflare Worker endpoint to enable AI answers;
   empty = local semantic-ish fallback over /assets/assistant-index.json. */
(function () {
  'use strict';
  var WORKER_URL = 'https://mahmoud-assistant.mahmoudabdelnabyrizk.workers.dev/chat';
  var INDEX_URL = '/assets/assistant-index.json';
  var WHATSAPP = 'https://wa.me/201205904700';

  if(!document.querySelector('link[rel~="icon"]')){var fl=document.createElement('link');fl.rel='icon';fl.type='image/x-icon';fl.href='/favicon.ico?v=20261222';document.head.appendChild(fl);}var pageLang = (document.documentElement.lang || 'en').toLowerCase().indexOf('ar') === 0 ? 'ar' : 'en';
  var isRTL = document.documentElement.dir === 'rtl' || pageLang === 'ar';

  var T = {
    ar: {
      fab: 'اسأل المساعد', name: 'مساعد محمود', online: 'متصل الآن',
      welcome: 'أهلًا بيك 👋 أنا مساعد محمود. قولي هدفك بكلامك العادي وأرشح لك الأنسب.',
      placeholder: 'اكتب سؤالك هنا…', send: 'إرسال', close: 'إغلاق', open: 'فتح مساعد محمود',
      chips: ['أزود مبيعات متجري', 'حجوزات عيادة أكتر', 'أقوى أدوات إعلانات؟', 'أكلم محمود مباشرة'],
      found: 'تمام، فهمت عليك. دي أقرب حاجات عند محمود للي بتدور عليه، بص عليها:',
      foundOne: 'أقرب حاجة لطلبك عند محمود هي دي:',
      none: 'بصراحة الحاجة دي بالظبط مش موجودة عند محمود، بس دي أقرب بدائل ممكن تنفعك. ولو عايز حل متفصل عليك، كلمه واتساب وهو هيظبطك.',
      nonePlain: 'الحاجة دي مش موجودة في مكتبة محمود. جرّب توصف هدفك التسويقي بكلمات تانية، أو كلم محمود مباشرة على واتساب وهيساعدك.',
      whatsapp: 'كلّم محمود على واتساب', openItem: 'افتح', typing: 'بيفكر…',
      types: { assistant: 'مساعد ذكاء اصطناعي', app: 'أداة', playbook: 'دليل عملي', framework: 'إطار عمل', skill: 'مهارة', blog: 'مقال', page: 'صفحة', service: 'خدمة' }
    },
    en: {
      fab: 'Ask the assistant', name: "Mahmoud's Assistant", online: 'Online now',
      welcome: "Hi 👋 I'm Mahmoud's assistant. Tell me your goal and I'll find your best fit.",
      placeholder: 'Type your question…', send: 'Send', close: 'Close', open: "Open Mahmoud's assistant",
      chips: ['More sales for my store', 'More clinic bookings', 'Strongest ad tools?', 'Talk to Mahmoud'],
      found: 'I found things very close to what you asked about — here are the closest:',
      foundOne: 'The closest match to your request is this:',
      none: "I couldn't find an exact match in Mahmoud's library, but these are the closest things that may help. For a tailored solution, message Mahmoud directly on WhatsApp.",
      nonePlain: "That isn't in Mahmoud's library. Try describing your marketing goal in other words, or message Mahmoud directly on WhatsApp.",
      whatsapp: 'Message Mahmoud on WhatsApp', openItem: 'Open', typing: 'Thinking…',
      types: { assistant: 'AI Assistant', app: 'Tool', playbook: 'Playbook', framework: 'Framework', skill: 'Skill', blog: 'Article', page: 'Page', service: 'Service' }
    }
  };
  var t = T[pageLang];

  var CSS = [
    '#ma-fab{position:fixed;bottom:84px;' + (isRTL ? 'left:22px;' : 'right:22px;') + 'z-index:99990;display:flex;align-items:center;gap:10px;padding:10px 18px 10px 12px;border:1px solid rgba(125,240,197,.35);border-radius:999px;background:linear-gradient(135deg,#0f1c2c,#07111b);color:#eef5fb;font:600 15px/1 "Cairo","DM Sans",system-ui,sans-serif;cursor:pointer;box-shadow:0 14px 40px rgba(0,0,0,.45),0 0 0 1px rgba(31,208,255,.12) inset;transition:transform .35s cubic-bezier(.22,1,.36,1),box-shadow .35s}',
    '#ma-fab:hover{transform:translateY(-3px);box-shadow:0 20px 48px rgba(0,0,0,.5),0 0 24px rgba(84,224,206,.25)}',
    '#ma-fab .ma-m{position:relative;width:42px;height:42px;border-radius:50%;overflow:visible;flex:none;}',
    '#ma-fab .ma-m img,.ma-avatar img{width:100%;height:100%;border-radius:50%;object-fit:cover;display:block;background:radial-gradient(circle at 50% 35%,#1d3a52,#0a1826);border:2px solid rgba(125,240,197,.65)}',
    '@keyframes ma-pulse{0%{transform:scale(.92);opacity:.9}70%{transform:scale(1.18);opacity:0}100%{opacity:0}}',
    '#ma-panel{position:fixed;bottom:72px;' + (isRTL ? 'left:22px;' : 'right:22px;') + 'z-index:99991;width:min(432px,calc(100vw - 32px));height:min(720px,calc(100dvh - 64px));max-height:calc(100dvh - 64px);display:flex;flex-direction:column;border-radius:26px;overflow:hidden;background:linear-gradient(180deg,rgba(13,25,40,.995),rgba(6,14,24,.995));border:1px solid rgba(125,240,197,.28);box-shadow:0 34px 90px rgba(0,0,0,.6),0 0 40px rgba(31,208,255,.10);color:#eef5fb;font-family:"Cairo","DM Sans",system-ui,sans-serif;opacity:0;transform:translateY(24px) scale(.97);pointer-events:none;transition:opacity .4s cubic-bezier(.22,1,.36,1),transform .4s cubic-bezier(.22,1,.36,1)}',
    '#ma-panel.ma-open{opacity:1;transform:none;pointer-events:auto}',
    '#ma-panel::before{content:"";height:3px;background:linear-gradient(90deg,#1fd0ff,#7df0c5,#ffcf66);flex:none}',
    '.ma-head{display:flex;align-items:center;gap:14px;padding:13px 16px;border-bottom:1px solid rgba(125,240,197,.18);background:radial-gradient(120% 160% at 85% 0%,rgba(31,208,255,.16),transparent 55%),radial-gradient(100% 140% at 10% 0%,rgba(125,240,197,.12),transparent 50%),rgba(255,255,255,.03)}',
    '.ma-avatar{position:relative;width:48px;height:48px;border-radius:50%;flex:none}',
    '#ma-fab .ma-m::before,.ma-avatar::before{content:"";position:absolute;inset:-6px;border-radius:50%;background:conic-gradient(from 210deg,transparent 0deg,transparent 215deg,#1fd0ff 275deg,#4fe3d0 320deg,#7df0c5 360deg);-webkit-mask:radial-gradient(farthest-side,transparent calc(100% - 4px),#000 calc(100% - 3px));mask:radial-gradient(farthest-side,transparent calc(100% - 4px),#000 calc(100% - 3px));filter:drop-shadow(0 0 6px rgba(84,224,206,.85));animation:ma-spin 120s linear infinite !important;z-index:2}',
    '#ma-fab .ma-m::after,.ma-avatar::after{content:"";position:absolute;inset:-6px;border-radius:50%;border:1px solid rgba(125,240,197,.28);z-index:1}',
    '@keyframes ma-spin{to{transform:rotate(360deg)}}',
    '#ma-fab .ma-m img,.ma-avatar img{position:relative;z-index:1;border:1.5px solid rgba(255,207,102,.55)}',
    '.ma-head h3{margin:0;font-size:17px;font-weight:800}',
    '.ma-status{display:flex;align-items:center;gap:6px;font-size:12.5px;color:#8ca8b5;margin-top:2px}',
    '.ma-dot{width:8px;height:8px;border-radius:50%;background:#7df0c5;box-shadow:0 0 8px #7df0c5}',
    '.ma-close{margin-inline-start:auto;width:36px;height:36px;border-radius:12px;border:1px solid rgba(220,236,247,.16);background:rgba(255,255,255,.05);color:#eef5fb;font-size:17px;cursor:pointer;transition:background .25s}',
    '.ma-close:hover{background:rgba(255,255,255,.13)}',
    '#ma-msgs>*{flex:none}',
    '#ma-msgs{flex:1;min-height:0;overflow-y:auto;padding:14px 16px;display:flex;flex-direction:column;gap:10px;background:radial-gradient(90% 55% at 100% 0%,rgba(31,208,255,.07),transparent 60%),radial-gradient(80% 50% at 0% 100%,rgba(125,240,197,.06),transparent 55%);scrollbar-width:thin;scrollbar-color:rgba(125,240,197,.4) transparent}',
    '.ma-wabtn{display:flex;align-items:center;justify-content:center;gap:9px;margin-top:12px;padding:12px 18px;border-radius:999px;background:linear-gradient(135deg,#25d366,#128c7e);color:#fff!important;font-weight:700;font-size:14.5px;text-decoration:none!important;box-shadow:0 8px 24px rgba(37,211,102,.35);transition:transform .2s}.ma-wabtn:hover{transform:translateY(-1px)}.ma-msg{max-width:86%;padding:12px 15px;border-radius:18px;font-size:14.5px;line-height:1.75;white-space:pre-wrap;word-break:break-word;animation:ma-in .35s cubic-bezier(.22,1,.36,1)}',
    '@keyframes ma-in{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}',
    '.ma-msg.ma-bot{align-self:flex-start;background:linear-gradient(160deg,rgba(255,255,255,.09),rgba(255,255,255,.04));border:1px solid rgba(220,236,247,.16);border-inline-start:3px solid rgba(84,224,206,.75);border-end-start-radius:6px;box-shadow:0 10px 26px rgba(0,0,0,.28)}',
    '.ma-msg.ma-user{align-self:flex-end;background:linear-gradient(135deg,#1fd0ff,#2fd8b8);color:#04222b;font-weight:700;border-end-end-radius:6px;box-shadow:0 10px 26px rgba(31,208,255,.22)}',
    '.ma-selbtn{position:fixed;z-index:2147483001;display:none;align-items:center;gap:9px;border:1px solid rgba(125,240,197,.55);background:radial-gradient(90px 40px at 15% 0%,rgba(49,208,255,.35),transparent 65%),linear-gradient(135deg,rgba(10,34,51,.96),rgba(9,44,40,.96));color:#f2fff9;border-radius:999px;padding:7px 15px 7px 8px;font:800 12.5px/1 inherit;letter-spacing:.01em;cursor:pointer;box-shadow:0 18px 42px rgba(0,0,0,.55),0 0 0 1px rgba(125,240,197,.14),0 0 22px rgba(49,208,255,.22),inset 0 1px 0 rgba(255,255,255,.22);backdrop-filter:blur(14px);animation:maSelIn .28s cubic-bezier(.2,.9,.25,1.2)}','.ma-selbtn img{width:26px;height:26px;border-radius:50%;object-fit:cover;border:1.5px solid #d9b45b;box-shadow:0 0 0 2px rgba(125,240,197,.35)}','@keyframes maSelIn{from{opacity:0;transform:translateY(6px) scale(.94)}to{opacity:1;transform:none}}','.ma-actions{display:grid;grid-template-columns:1fr 1fr;gap:8px;align-self:stretch}','.ma-action{position:relative;overflow:hidden;text-align:start;border:1px solid rgba(125,240,197,.26);border-radius:16px;padding:12px 14px;background:radial-gradient(110px 55px at 0% 0%,rgba(49,208,255,.18),transparent 60%),linear-gradient(155deg,rgba(255,255,255,.07),rgba(255,255,255,.02));color:#f2fff9;font:700 13px/1.45 inherit;cursor:pointer;box-shadow:inset 0 1px 0 rgba(255,255,255,.12),0 12px 26px rgba(0,0,0,.34);transition:transform .25s,border-color .25s}','.ma-action:hover{transform:translateY(-2px);border-color:rgba(125,240,197,.7)}','.ma-action small{display:block;margin-top:3px;font:500 11.5px/1.45 inherit;color:#a9d8c8}','.ma-sitenav{position:fixed;top:14px;inset-inline-end:16px;z-index:2147482998;font-family:inherit}','#ma-sitenav{position:fixed;top:78px;inset-inline-end:16px;z-index:2147482998}','#ma-sitenav>button{width:44px;height:44px;border-radius:50%;border:1px solid rgba(125,240,197,.5);background:linear-gradient(135deg,rgba(10,34,51,.94),rgba(9,44,40,.94));color:#eafff6;font-size:19px;cursor:pointer;box-shadow:0 16px 38px rgba(0,0,0,.5),0 0 20px rgba(49,208,255,.18);backdrop-filter:blur(14px)}','#ma-sitenav>div{display:none;position:absolute;top:52px;inset-inline-end:0;min-width:210px;padding:10px;border-radius:20px;border:1px solid rgba(125,240,197,.3);background:linear-gradient(160deg,rgba(10,30,46,.97),rgba(8,38,36,.97));box-shadow:0 26px 60px rgba(0,0,0,.6);backdrop-filter:blur(16px)}','#ma-sitenav.ma-open-nav>div{display:block;animation:maSelIn .25s ease}','#ma-sitenav a{display:block;padding:10px 14px;border-radius:12px;color:#eafff6;text-decoration:none;font:700 14px/1.3 inherit}','#ma-sitenav a:hover{background:rgba(125,240,197,.14);color:#7df0c5}','.ma-unified-nav{display:flex;flex-wrap:wrap;gap:8px 22px;align-items:center;justify-content:flex-end}','.ma-unified-nav>a:not(.ma-pill),.ma-lib>button{color:#e8f2f8!important;background:none!important;border:0!important;cursor:pointer;text-decoration:none!important;font-family:inherit!important;font-size:inherit!important;font-weight:inherit!important;padding:6px 2px!important;box-shadow:none!important}','.ma-unified-nav .ma-pill{display:inline-flex!important;align-items:center!important;gap:7px;border:1px solid rgba(255,255,255,.3)!important;border-radius:999px!important;padding:11px 22px!important;color:#fff!important;background:rgba(255,255,255,.04)!important;text-decoration:none!important;font-family:inherit!important;font-weight:700!important;cursor:pointer;height:42px!important;min-height:42px!important;max-height:42px!important;box-sizing:border-box!important;box-shadow:none!important}','.ma-pill:hover{border-color:#7df0c5;color:#7df0c5}','.ma-wa{border-color:rgba(49,208,255,.65)}','.ma-lib{position:relative}','.ma-lib-menu{display:none;position:absolute;top:calc(100% + 10px);inset-inline-end:0;min-width:220px;padding:8px;border-radius:20px;border:1px solid rgba(125,240,197,.3);background:linear-gradient(160deg,rgba(10,30,46,.98),rgba(8,38,36,.98));box-shadow:0 26px 60px rgba(0,0,0,.6);z-index:50}','.ma-lib-open .ma-lib-menu{display:block;animation:maSelIn .22s ease}','.ma-lib-menu a{display:block;padding:9px 14px;border-radius:11px;color:#eafff6!important;text-decoration:none!important;font-family:inherit!important;font-weight:700!important;transition:background .2s,color .2s}','.ma-lib-menu a::before,.ma-lib-menu a::after{content:none!important;display:none!important}.ma-lib-menu a:hover{background-image:none!important;background:linear-gradient(90deg,rgba(49,208,255,.16),rgba(125,240,197,.18));color:#7df0c5!important;box-shadow:none!important;border:0!important;border-bottom:0!important;outline:none!important;text-decoration:none!important}','.ma-unified-nav a:hover{color:#7df0c5;opacity:1}','@media(max-width:640px){header.ma-has-unified>*:not(.ma-unified-nav){display:none!important}header.ma-has-unified{padding:10px 14px!important}.ma-lib>button{white-space:nowrap!important;height:34px!important}.ma-lib-menu.ma-lib-open-menu{display:block!important}.ma-unified-nav{gap:6px!important;justify-content:space-between!important;box-sizing:border-box!important}.ma-unified-nav>a:not(.ma-pill):nth-child(-n+2){display:none!important}.ma-unified-nav .ma-pill{height:34px!important;min-height:34px!important;max-height:34px!important;padding:0 13px!important;font-size:12.5px!important;line-height:34px!important}.ma-unified-nav>a:not(.ma-pill),.ma-lib>button{font-size:12.5px!important;padding:4px 2px!important}.ma-topbar{padding:10px 14px!important;gap:8px 12px!important}.ma-brand{display:none!important}.ma-lib-menu{position:fixed!important;top:64px!important;left:12px!important;right:12px!important;min-width:0!important;width:auto!important}.ma-lib-menu a{font-size:15px!important;padding:12px 14px!important}.ma-unified-nav{flex-wrap:nowrap!important;width:100%!important;justify-content:stretch!important;gap:8px!important}.ma-unified-nav>a:not(.ma-pill){display:none!important}.ma-unified-nav>.ma-lib{flex:0 0 calc((100% - 16px)/3)!important;width:calc((100% - 16px)/3)!important;min-width:0!important}.ma-unified-nav>.ma-lib>button{width:100%!important;height:34px!important;border:1px solid rgba(255,255,255,.3)!important;border-radius:999px!important;background:rgba(255,255,255,.04)!important;color:#fff!important;font-weight:700!important;text-align:center!important}.ma-unified-nav>.ma-pill{flex:0 0 calc((100% - 16px)/3)!important;width:calc((100% - 16px)/3)!important;min-width:0!important;justify-content:center!important;padding:0 6px!important;text-align:center!important}}','footer.footer{display:none!important}html,body{overflow-anchor:none!important}.ma-footer{margin-top:64px;padding-bottom:96px;border-top:1px solid rgba(125,240,197,.18);background:linear-gradient(180deg,rgba(10,30,46,.55),rgba(6,18,28,.92));color:#d7e9e2;font-family:inherit;padding:44px 5vw 96px}.ma-footer-in{max-width:1180px;margin:0 auto}.ma-footer-grid{display:grid;grid-template-columns:1.6fr .8fr .8fr;gap:48px;text-align:start}.ma-footer h5{margin:0 0 12px;font:800 13px/1.4 inherit;letter-spacing:.08em;text-transform:uppercase;color:#7df0c5}.ma-footer .ma-fname{font:800 20px/1.3 inherit;color:#fff;margin:0 0 6px}.ma-footer .ma-frole{margin:0 0 14px;font:500 13.5px/1.6 inherit;color:#a9d8c8}.ma-footer .ma-fproof{margin:0;font:700 12.5px/1.7 inherit;color:#c7e8dc}.ma-footer a{display:block;text-align:start;padding:5px 0;color:#d7e9e2;text-decoration:none;font:600 13.5px/1.5 inherit}.ma-footer a:hover{color:#7df0c5}.ma-footer .ma-fwa{display:inline-flex;align-items:center;gap:8px;margin-top:6px;padding:11px 20px;border-radius:999px;background:linear-gradient(135deg,#25d366,#128c7e);color:#fff!important;font:800 13.5px/1 inherit}.ma-footer-bot{display:flex;flex-wrap:wrap;gap:10px;justify-content:center;gap:24px;align-items:center;margin-top:34px;padding-top:18px;border-top:1px solid rgba(255,255,255,.08);font:500 12.5px/1.5 inherit;color:#8fb8aa}.ma-footer-bot a{display:inline;padding:0;color:#8fb8aa}.ma-topbtn{cursor:pointer;background:rgba(255,255,255,.05);border:1px solid rgba(125,240,197,.35);color:#eafff6;border-radius:999px;padding:8px 16px;font:700 12.5px/1 inherit}@media(max-width:720px){.ma-footer-grid{grid-template-columns:1fr;gap:24px}.ma-footer{padding:36px 20px 22px}}','.ma-topbar{display:flex;flex-wrap:wrap;gap:10px 22px;align-items:center;justify-content:space-between;padding:16px 5vw;border-bottom:1px solid rgba(125,240,197,.18)}','.ma-brand{color:#fff;text-decoration:none;font:800 14px/1.3 inherit;letter-spacing:.04em}','.ma-pageintro{position:relative;overflow:hidden;border:1px solid rgba(125,240,197,.30);border-radius:20px;padding:16px 18px;background:radial-gradient(180px 90px at 0% 0%,rgba(49,208,255,.22),transparent 60%),radial-gradient(180px 90px at 100% 100%,rgba(125,240,197,.18),transparent 60%),linear-gradient(155deg,rgba(255,255,255,.07),rgba(255,255,255,.02));box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 16px 36px rgba(0,0,0,.36)}','.ma-pageintro .ma-pi-label{display:inline-flex;align-items:center;gap:7px;font:700 10.5px/1 inherit;letter-spacing:.14em;text-transform:uppercase;color:#7df0c5;margin-bottom:9px}','.ma-pageintro .ma-pi-label::before{content:"";width:7px;height:7px;border-radius:50%;background:linear-gradient(135deg,#31d0ff,#7df0c5);box-shadow:0 0 10px rgba(125,240,197,.95)}','.ma-pageintro h4{margin:0 0 7px;font:800 16.5px/1.35 inherit;background:linear-gradient(90deg,#fff,#b9ffe6);-webkit-background-clip:text;background-clip:text;color:transparent}','.ma-pageintro p{margin:0;font:500 13px/1.65 inherit;color:#c7e8dc}',
    '.ma-chip{position:relative;border:1px solid rgba(125,240,197,.22);background:radial-gradient(120px 60px at 0% 0%,rgba(49,208,255,.20),transparent 60%),radial-gradient(120px 60px at 100% 100%,rgba(125,240,197,.16),transparent 60%),linear-gradient(155deg,rgba(255,255,255,.08),rgba(255,255,255,.02));box-shadow:inset 0 1px 0 rgba(255,255,255,.14),0 14px 30px rgba(0,0,0,.38);color:#f2fff9;border-radius:18px;padding:14px 14px 14px 38px;text-align:start;font:700 13px/1.4 inherit;cursor:pointer;transition:transform .25s,border-color .25s,box-shadow .25s;overflow:hidden;min-height:54px;display:flex;align-items:center}.ma-chip::before{content:"";position:absolute;inset-inline-start:13px;top:50%;width:16px;height:16px;border-radius:50%;transform:translateY(-50%);background:radial-gradient(circle at 35% 35%,#d9fff1,#31d0ff 55%,#0b3b4d);box-shadow:0 0 0 4px rgba(125,240,197,.14),0 0 16px rgba(49,208,255,.75)}.ma-chip::after{content:"";position:absolute;inset:0;background:linear-gradient(115deg,transparent 30%,rgba(255,255,255,.16) 50%,transparent 70%);transform:translateX(-130%);transition:transform .65s}[dir=rtl] .ma-chip{padding:14px 38px 14px 14px}',
    '.ma-chip:hover{border-color:rgba(125,240,197,.75);transform:translateY(-2px);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 16px 32px rgba(0,0,0,.4),0 0 0 1px rgba(125,240,197,.15),0 8px 28px rgba(49,208,255,.18)}.ma-chip:hover::after{transform:translateX(120%)}.ma-chip:active{transform:translateY(0) scale(.985)}',
    '.ma-cards{display:flex;flex-direction:column;gap:8px;align-self:stretch}',
    '.ma-card{animation:ma-in .45s cubic-bezier(.22,1,.36,1) both}',
    '.ma-card:nth-child(2){animation-delay:.08s}.ma-card:nth-child(3){animation-delay:.16s}.ma-card:nth-child(4){animation-delay:.24s}',
    '.ma-card{display:block;text-decoration:none;color:inherit;position:relative;overflow:hidden;background:linear-gradient(160deg,rgba(31,208,255,.10),rgba(255,255,255,.04) 45%,rgba(125,240,197,.07));border:1px solid rgba(125,240,197,.28);border-radius:16px;padding:11px 14px;box-shadow:0 14px 34px rgba(0,0,0,.32);transition:all .3s cubic-bezier(.22,1,.36,1)}',
    '.ma-card::before{content:"";position:absolute;inset-inline-start:0;top:0;bottom:0;width:4px;background:linear-gradient(180deg,#1fd0ff,#7df0c5)}',
    '.ma-card:hover{border-color:rgba(125,240,197,.7);transform:translateY(-3px);box-shadow:0 18px 40px rgba(0,0,0,.42),0 0 24px rgba(84,224,206,.18)}',
    '.ma-badge{display:inline-block;font-size:10px;font-weight:800;letter-spacing:.05em;color:#07111b;background:linear-gradient(90deg,#1fd0ff,#7df0c5);border-radius:999px;padding:2px 9px;margin-bottom:6px}',
    '.ma-card h4{margin:0;font-size:14.5px;font-weight:800;line-height:1.4}',
    '.ma-card .ma-sub{display:block;font-size:12px;font-weight:600;color:#8ca8b5;margin-top:2px}',
    '.ma-card p{margin:5px 0 0;font-size:12.5px;line-height:1.55;color:#c9d8e7;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}',
    '.ma-card .ma-open{display:inline-block;margin-top:7px;font-size:12.5px;font-weight:800;color:#7df0c5}',
    '.ma-typing{display:flex;gap:5px;align-items:center;padding:14px 16px}',
    '.ma-typing span{width:7px;height:7px;border-radius:50%;background:#54e0ce;animation:ma-blink 1.2s infinite}',
    '.ma-typing span:nth-child(2){animation-delay:.18s}.ma-typing span:nth-child(3){animation-delay:.36s}',
    '@keyframes ma-blink{0%,80%,100%{opacity:.25;transform:translateY(0)}40%{opacity:1;transform:translateY(-3px)}}',
    '.ma-foot{flex:none;padding:10px 12px 12px;border-top:1px solid rgba(220,236,247,.12);background:rgba(255,255,255,.03)}',
    '.ma-inputrow{display:flex;gap:9px;align-items:flex-end}',
    '#ma-input{flex:1;resize:none;max-height:110px;border:1px solid rgba(220,236,247,.2);background:rgba(255,255,255,.06);color:#eef5fb;border-radius:16px;padding:12px 14px;font:500 14.5px/1.5 inherit;outline:none;transition:border-color .25s}',
    '#ma-input:focus{border-color:rgba(125,240,197,.65)}',
    '#ma-input::placeholder{color:#8ca8b5;letter-spacing:0}',
    '#ma-panel,#ma-panel *,#ma-input,#ma-input::placeholder{letter-spacing:0 !important}',
    '#ma-send{flex:none;width:46px;height:46px;border:none;border-radius:16px;background:linear-gradient(135deg,#1fd0ff,#7df0c5);color:#07111b;font-size:19px;cursor:pointer;transition:transform .25s,opacity .25s}',
    '#ma-send:hover{transform:translateY(-2px)}#ma-send:disabled{opacity:.45;cursor:default;transform:none}',
    '.ma-wa{display:flex;align-items:center;justify-content:center;gap:8px;margin-top:11px;padding:11px;border-radius:14px;background:rgba(37,211,102,.13);border:1px solid rgba(37,211,102,.45);color:#8ff0b3;text-decoration:none;font-weight:800;font-size:14px;transition:background .25s}',
    '.ma-wa:hover{background:rgba(37,211,102,.22)}',
    '@media(max-width:1024px){#ma-panel{width:min(420px,calc(100vw - 32px));height:min(640px,calc(100dvh - 124px))}}',
    '@media(max-width:640px){#ma-panel{left:0;right:0;bottom:0;width:100%;max-width:none;height:min(88dvh,720px);max-height:88dvh;border-radius:24px 24px 0 0}' +
      '#ma-fab{bottom:80px;' + (isRTL ? 'left:16px;' : 'right:16px;') + '}' +
      '.ma-chips{grid-template-columns:1fr 1fr}.ma-head{padding:14px 16px}#ma-msgs{padding:14px}}',
    '@media(prefers-reduced-motion:reduce){#ma-fab .ma-m::after{animation:none}.ma-msg,.ma-cards{animation:none}}',
    '#ma-teaser{position:fixed;bottom:152px;' + (isRTL ? 'left:22px;' : 'right:22px;') + 'z-index:99989;max-width:250px;padding:12px 15px;border-radius:18px;border-end-start-radius:6px;background:linear-gradient(180deg,#12283e,#0a1826);color:#eef5fb;border:1px solid rgba(125,240,197,.4);box-shadow:0 18px 44px rgba(0,0,0,.5);font:600 13.5px/1.65 "Cairo","DM Sans",system-ui,sans-serif;cursor:pointer;opacity:0;transform:translateY(12px) scale(.96);pointer-events:none;transition:all .5s cubic-bezier(.22,1,.36,1)}',
    '#ma-teaser.ma-show{opacity:1;transform:none;pointer-events:auto}',
    '@media(max-width:640px){#ma-teaser{bottom:144px;' + (isRTL ? 'left:16px;' : 'right:16px;') + '}}'
  ].join('\n');

  var style = document.createElement('style');
  style.textContent = CSS;
  document.head.appendChild(style);

  var root = document.createElement('div');
  root.innerHTML =
    '<button id="ma-fab" aria-label="' + t.open + '" aria-haspopup="dialog">' +
      '<span class="ma-m" aria-hidden="true"><img src="/assets/assistant-avatar.png?v=20261222" alt="" loading="lazy"></span><span>' + t.fab + '</span></button>' +
    '<section id="ma-panel" role="dialog" aria-modal="false" aria-label="' + t.name + '" dir="' + (isRTL ? 'rtl' : 'ltr') + '">' +
      '<header class="ma-head"><div class="ma-avatar" aria-hidden="true"><img src="/assets/assistant-avatar.png?v=20261222" alt="" loading="lazy"></div>' +
      '<div><h3>' + t.name + '</h3><div class="ma-status"><span class="ma-dot"></span>' + t.online + '</div></div>' +
      '<button class="ma-close" aria-label="' + t.close + '">✕</button></header>' +
      '<div id="ma-msgs" aria-live="polite"></div>' +
      '<footer class="ma-foot"><div class="ma-inputrow">' +
      '<textarea id="ma-input" rows="1" placeholder="' + t.placeholder + '" aria-label="' + t.placeholder + '"></textarea>' +
      '<button id="ma-send" aria-label="' + t.send + '">' + (isRTL ? '◀' : '▶') + '</button></div>' +
      '<a class="ma-wa" href="' + WHATSAPP + '" target="_blank" rel="noopener">💬 ' + t.whatsapp + '</a></footer>' +
    '</section>';
  document.body.appendChild(root);

  var fab = root.querySelector('#ma-fab');
  var panel = root.querySelector('#ma-panel');
  var msgs = root.querySelector('#ma-msgs');
  var input = root.querySelector('#ma-input');
  var sendBtn = root.querySelector('#ma-send');
  var history = [];
  var indexCache = null;
  var busy = false;

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function scrollDown() { msgs.scrollTop = msgs.scrollHeight; }
  function save() {
    try {
      sessionStorage.setItem('ma-state', JSON.stringify({
        open: panel.classList.contains('ma-open'),
        html: msgs.innerHTML, history: history.slice(-20), lang: pageLang, path: location.pathname
      }));
    } catch (e) { /* private mode */ }
  }
  function addMsg(text, who) {
    var d = document.createElement('div');
    d.className = 'ma-msg ' + (who === 'user' ? 'ma-user' : 'ma-bot');
    if (who !== 'user' && /wa\.me|واتساب|WhatsApp/i.test(text)) {
      var clean = text.replace(/https?:\/\/wa\.me\/\S+/g, '').trim();
      d.textContent = clean;
      var wa = document.createElement('a');
      wa.className = 'ma-wabtn'; wa.href = WHATSAPP; wa.target = '_blank'; wa.rel = 'noopener';
      wa.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2Zm5.2 14.2c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.4-.7-2.9-1.2-4.7-4.1-4.9-4.3-.1-.2-1.1-1.5-1.1-2.9s.7-2 1-2.3c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.9 2.1c.1.2.1.4 0 .6l-.4.6-.4.5c-.1.1-.3.3-.1.6.2.3.8 1.4 1.8 2.2 1.2 1.1 2.3 1.5 2.6 1.6.3.1.5.1.7-.1l1-1.2c.2-.3.4-.2.7-.1l2.1 1c.3.2.5.3.6.4 0 .1 0 .7-.2 1.2Z"/></svg><span>' + (pageLang === 'ar' ? 'كلّم محمود على واتساب' : 'Chat with Mahmoud on WhatsApp') + '</span>';
      d.appendChild(wa);
    } else d.textContent = text;
    msgs.appendChild(d); scrollDown(); save();
    return d;
  }
  function addCards(cards, lang) {
    if (!cards || !cards.length) return;
    var wrap = document.createElement('div');
    wrap.className = 'ma-cards';
    cards.forEach(function (c) {
      var title = lang === 'ar' ? (c.title_ar || c.title_en) : (c.title_en || c.title_ar);
      var sub = lang === 'ar' ? c.title_en : c.title_ar;
      var desc = (lang === 'ar' ? (c.desc_ar || c.desc_en) : (c.desc_en || c.desc_ar) || '').replace(/https?:\/\/wa\.me\/\S+/g,'').trim();
      var url = lang === 'ar' ? (c.url_ar || c.url_en) : (c.url_en || c.url_ar);
      var badge = T[lang].types[c.type] || c.type || '';
      var a = document.createElement('a');
      a.className = 'ma-card'; a.href = url || '#';
      a.innerHTML = (badge ? '<span class="ma-badge">' + esc(badge) + '</span>' : '') +
        '<h4>' + esc(title) + (sub && sub !== title ? '<span class="ma-sub" dir="' + (lang === 'ar' ? 'ltr' : 'rtl') + '">' + esc(sub) + '</span>' : '') + '</h4>' +
        (desc ? '<p>' + esc(desc) + '</p>' : '') +
        '<span class="ma-open">' + T[lang].openItem + ' ' + (lang === 'ar' ? '←' : '→') + '</span>';
      wrap.appendChild(a);
    });
    msgs.appendChild(wrap); var prev=wrap.previousElementSibling; function toAnswer(){ if(prev){msgs.scrollTop=Math.max(0,prev.offsetTop-msgs.offsetTop-14);} } toAnswer(); requestAnimationFrame(toAnswer); setTimeout(toAnswer,380); save();
  }
  function showTyping() {
    var d = document.createElement('div');
    d.className = 'ma-msg ma-bot ma-typing';
    d.setAttribute('aria-label', t.typing);
    d.innerHTML = '<span></span><span></span><span></span>';
    msgs.appendChild(d); scrollDown();
    return d;
  }
  function detectLang(text) {
    if (/[\u0600-\u06FF]/.test(text)) return 'ar';
    if (/[A-Za-z]{2,}/.test(text)) return 'en';
    return pageLang;
  }

  /* ---------- local fallback search ---------- */
  function normalize(s) {
    return String(s || '').toLowerCase()
      .replace(/[\u064B-\u065F\u0670]/g, '')        // diacritics
      .replace(/[إأآ]/g, 'ا').replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي').replace(/ؤ/g, 'و').replace(/ئ/g, 'ي')
      .replace(/[^a-z0-9\u0600-\u06FF\s]/g, ' ');
  }
  var STOP = {};
  ('في من الي على عن ان ما لا هو هي انا عايز عاوز اريد ابغى عندي لدي هل كيف ايه ايش ما the a an i want need to for of and or my me is are do you have').split(' ')
    .forEach(function (w) { STOP[normalize(w)] = 1; });
  function tokens(s) {
    return normalize(s).split(/\s+/).filter(function (w) { return w.length > 1 && !STOP[w]; });
  }
  function loadIndex() {
    if (indexCache) return Promise.resolve(indexCache);
    return fetch(INDEX_URL).then(function (r) { return r.json(); }).then(function (data) {
      var items = Array.isArray(data) ? data : (data.items || data.results || []);
      indexCache = items.map(function (it) {
        return {
          title_en: it.title_en || it.name_en || it.name || it.title || '',
          title_ar: it.title_ar || it.name_ar || '',
          desc_en: it.desc_en || it.description_en || it.desc || it.description || it.intro || '',
          desc_ar: it.desc_ar || it.description_ar || '',
          url_en: it.url_en || it.url || '', url_ar: it.url_ar || '',
          type: it.type || it.category || 'page', category: it.category || '',
          _title: tokens((it.title_en || it.name || '') + ' ' + (it.title_ar || it.name_ar || '')),
          _body: tokens((it.desc_en || it.description || '') + ' ' + (it.desc_ar || '') + ' ' + (it.keywords || '') + ' ' + (it.category || ''))
        };
      });
      return indexCache;
    });
  }
  var SYN = { clinic:'عيادات مرضي healthcare dental medical', clinics:'عيادات مرضي healthcare', booking:'حجوزات حجز appointments', bookings:'حجوزات حجز appointments', store:'متجر ecommerce shop', sales:'مبيعات revenue', cart:'سلات متروكه abandoned', ads:'اعلانات advertising campaigns', عياده:'clinic healthcare مرضي', عيادات:'clinic healthcare مرضي', حجوزات:'booking appointments حجز', متجر:'store ecommerce', مبيعات:'sales revenue', سلات:'cart abandoned متروكه', اعلانات:'ads advertising', هوك:'hook hooks خطافات', هووك:'hook hooks خطافات', هوكس:'hook hooks خطافات', خطافات:'hook hooks' };
  function localSearch(query) {
    return loadIndex().then(function (items) {
      var q = tokens(query);
      q.slice().forEach(function(w){ if (SYN[w]) q = q.concat(tokens(SYN[w])); });
      var scored = items.map(function (it) {
        var score = 0;
        q.forEach(function (w) {
          if (it._title.indexOf(w) !== -1) score += 5;
          else if (it._title.some(function (x) { return x.indexOf(w) === 0 || w.indexOf(x) === 0; })) score += 2.5;
          if (it._body.indexOf(w) !== -1) score += 1;
        });
        return { it: it, score: score };
      }).filter(function (x) { return x.score > 0; })
        .sort(function (a, b) { return b.score - a.score; });
      return scored;
    });
  }

  function answerLocal(text, lang) {
    var deictic = /(الصفحة دي|الصفحه دي|دي|ده|هذا|هذه|this page|this one|explain this|اشرح|يعني ايه|يعني إيه)/i.test(text);
    return loadIndex().then(function(items){
      var here = items.filter(function(it){ return it.url_en === location.pathname || it.url_ar === location.pathname; })[0];
      if (deictic && here) {
        var title = lang==='ar' ? (here.title_ar||here.title_en) : (here.title_en||here.title_ar);
        var desc = lang==='ar' ? (here.desc_ar||here.desc_en) : (here.desc_en||here.desc_ar);
        addMsg((lang==='ar' ? 'دي صفحة «' : 'This is the “') + title + (lang==='ar' ? '». ' : '” page. ') + desc, 'bot');
        var rel = items.filter(function(it){ return it !== here && (it.type === here.type); }).slice(0,3);
        if (rel.length) addCards(rel, lang);
        return;
      }
      return localSearch(text).then(function (scored) {
      var L = T[lang];
      if (scored.length && scored[0].score >= 6) {
        addMsg(scored.length === 1 ? L.foundOne : L.found, 'bot');
        addCards(scored.slice(0, 4).map(function (x) { return x.it; }), lang);
      } else if (scored.length && scored[0].score >= 3) {
        addMsg(L.none, 'bot');
        addCards(scored.slice(0, 3).map(function (x) { return x.it; }), lang);
      } else {
        addMsg(L.nonePlain || L.none, 'bot');
      }
      });
    }).catch(function () { addMsg(T[lang].none, 'bot'); });
  }

  function send(text) {
    text = (text || '').trim();
    if (!text || busy) return;
    busy = true; sendBtn.disabled = true;
    var lang = detectLang(text);
    addMsg(text, 'user');
    history.push({ role: 'user', content: text });
    if (/((اكلم|أكلم|كلّم|كلم|احكي|أحكي|اتواصل|أتواصل|تواصل|اوصل|أوصل|اشتغل|أشتغل|اتعاون|أتعاون|احجز|أحجز)\s+(مع\s+|ل)?(محمود|معاه|معه)|اكلمه|أكلمه|رقم\s+(محمود|الواتساب|واتساب)|واتساب\s+محمود|محمود\s+(على\s+)?واتساب|(contact|talk to|hire|work with|book|reach|message)\s+mahmoud|mahmoud'?s\s+(whatsapp|number|phone)|whatsapp\s+number)/i.test(text)) {
      addMsg(lang==='ar' ? 'تمام، محمود بيرد بنفسه على واتساب. اضغط الزر اللي تحت وهتفتح المحادثة على طول.' : 'Mahmoud replies personally on WhatsApp. Tap the button below to start the chat.', 'bot');
      busy=false; sendBtn.disabled=false; save(); return;
    }
    var typing = showTyping();
    function done() { typing.remove(); busy = false; sendBtn.disabled = false; save(); }
    if (WORKER_URL) {
      fetch(WORKER_URL, { signal: AbortSignal.timeout ? AbortSignal.timeout(20000) : undefined,
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text, lang: lang, history: history.slice(-10), page: { url: location.pathname, title: document.title, h1: (document.querySelector('h1')||{}).textContent || '', excerpt: (document.querySelector('main')||document.body).innerText.replace(/\s+/g,' ').slice(0,1800) } })
      }).then(function (r) {
        if (!r.ok) throw new Error('worker ' + r.status);
        return r.json();
      }).then(function (data) {
        done();
        if (data.answer) { addMsg(data.answer, 'bot'); history.push({ role: 'assistant', content: data.answer }); }
        /* no cards after replies: they distract from the answer */
      }).catch(function () {
        done();
        answerLocal(text, lang);
      });
    } else {
      setTimeout(function () { done(); answerLocal(text, lang); }, 450);
    }
  }

  /* ---------- open / close / restore ---------- */
  function setOpen(open) {
    panel.classList.toggle('ma-open', open);
    if (open) document.querySelectorAll('.ma-selbtn').forEach(function(b){ b.style.display='none'; });
    fab.style.display = open ? 'none' : 'flex';
    if (open) setTimeout(function () { if(!history.length) msgs.scrollTop=0; input.focus(); }, 80);
    save();
  }
  function addActions() {
    if (msgs.querySelector('.ma-actions')) return;
    var acts = pageLang === 'ar' ? [
      ['دي بتعمل إيه؟', 'اشرحها لي ببساطة', 'اشرح لي الصفحة دي بتعمل إيه ببساطة'],
      ['أستخدمها إزاي؟', 'خطوات عملية', 'أستخدم الصفحة دي إزاي خطوة بخطوة؟'],
      ['مثال عملي', 'شوفها على أرض الواقع', 'اديني مثال عملي على استخدام الصفحة دي'],
      ['كل اللي متعلق بيها', 'أقرب حاجات لموضوعها', 'إيه كل اللي متعلق بموضوع الصفحة دي عند محمود؟']
    ] : [
      ['What does this do?', 'Explain it simply', 'Explain what this page does, simply'],
      ['How do I use it?', 'Practical steps', 'How do I use this page step by step?'],
      ['Real example', 'See it in action', 'Give me a real example of using this page'],
      ['Everything related', 'Closest to its topic', 'What is everything related to this page topic?']
    ];
    var wrap = document.createElement('div');
    wrap.className = 'ma-actions';
    acts.forEach(function (a) {
      var b = document.createElement('button');
      b.type = 'button'; b.className = 'ma-action';
      b.innerHTML = esc(a[0]) + '<small>' + esc(a[1]) + '</small>';
      b.addEventListener('click', function () { send(a[2]); });
      wrap.appendChild(b);
    });
    msgs.appendChild(wrap);
  }
  var pageCardsShown = false;
  function showPageCards() {
    if (pageCardsShown || history.length) return;
    pageCardsShown = true;
    fetch(WORKER_URL.replace(/\/chat$/, '/related') + '?url=' + encodeURIComponent(location.pathname) + '&lang=' + pageLang)
      .then(function (r) { return r.json(); })
      .then(function (data) {
        if (data && data.cards && data.cards.length) {
          var cur = data.current || {};
          var intro = document.createElement('div');
          intro.className = 'ma-pageintro';
          intro.innerHTML = '<span class="ma-pi-label">' + (pageLang === 'ar' ? 'إنت واقف على' : 'You are viewing') + '</span>' +
            '<h4>' + esc(pageLang === 'ar' ? (cur.titleAr || cur.title) : cur.title) + '</h4>' +
            '<p>' + (pageLang === 'ar' ? 'دي أقرب حاجات لموضوعها بالظبط. اسألني عنها، أو قولي هدفك وأرشح لك الأنسب.' : 'Here are the closest matches to its exact topic. Ask me about it, or tell me your goal and I will point you to the best fit.') + '</p>';
          msgs.appendChild(intro);
          addActions();
          addCards(data.cards, pageLang);
          setTimeout(function () { msgs.scrollTop = 0; }, 750);
          return true;
        }
        return false;
      })
      .then(function (done) { if (!done) localPageCards(); })
      .catch(function () { localPageCards(); });
  }
  function localPageCards() {
    loadIndex().then(function (items) {
      var cur = null;
      items.forEach(function (it) { if (it.url_en === location.pathname || it.url_ar === location.pathname) cur = it; });
      if (!cur) {
        var seg = location.pathname.replace(/^\/ar\//,'/').split('/').filter(Boolean)[0] || '';
        var typeMap = {playbooks:'playbook',skills:'skill',apps:'app',frameworks:'framework',blog:'blog',assistants:'assistant','marketing-systems':'marketing-system',repositories:'repository',resources:'resource'};
        var type = typeMap[seg];
        var pool = items.filter(function(it){ return it.type === type; }).slice(0,4);
        if (!pool.length) pool = items.slice(0,4);
        var names = {playbooks:['Playbooks','الأدلة العملية'],skills:['Skills','المهارات'],apps:['Marketing tools','الأدوات التسويقية'],frameworks:['Frameworks','الأطر'],blog:['Blog','المدونة'],assistants:['Assistants','المساعدون'],'marketing-systems':['Marketing systems','الأنظمة التسويقية'],repositories:['Repositories','المستودعات'],resources:['Resources','الموارد']};
        var nm = names[seg] || ['Portfolio','الرئيسية'];
        var intro3 = document.createElement('div');
        intro3.className = 'ma-pageintro';
        intro3.innerHTML = '<span class="ma-pi-label">' + (pageLang==='ar'?'إنت واقف على':'You are viewing') + '</span><h4>' + esc(pageLang==='ar'?nm[1]:nm[0]) + '</h4><p>' + (pageLang==='ar'?'دي أقرب حاجات لموضوعها بالظبط. اسألني عنها، أو قولي هدفك وأرشح لك الأنسب.':'Here are the closest matches to its exact topic. Ask me about it, or tell me your goal and I will point you to the best fit.') + '</p>';
        msgs.appendChild(intro3);
        addActions();
        addCards(pool, pageLang);
        setTimeout(function(){ msgs.scrollTop = 0; }, 750);
        return;
      }
      var curToks = {}; (cur._title || []).forEach(function (w) { curToks[w] = 1; });
      var related = items.filter(function (it) { return it !== cur && it.type === cur.type; })
        .map(function (it) { var sc = (it.category === cur.category ? 2 : 0); (it._title || []).forEach(function (w) { if (curToks[w]) sc += 3; }); (it._body || []).forEach(function (w) { if (curToks[w]) sc += 1; }); return { it: it, sc: sc }; })
        .sort(function (a, b) { return b.sc - a.sc; }).slice(0, 3).map(function (x) { return x.it; });
      var intro2 = document.createElement('div');
      intro2.className = 'ma-pageintro';
      intro2.innerHTML = '<span class="ma-pi-label">' + (pageLang === 'ar' ? 'إنت واقف على' : 'You are viewing') + '</span>' +
        '<h4>' + esc(pageLang === 'ar' ? (cur.title_ar || cur.title_en) : cur.title_en) + '</h4>' +
        '<p>' + (pageLang === 'ar' ? 'دي أقرب حاجات لموضوعها بالظبط. اسألني عنها، أو قولي هدفك وأرشح لك الأنسب.' : 'Here are the closest matches to its exact topic. Ask me about it, or tell me your goal and I will point you to the best fit.') + '</p>';
      msgs.appendChild(intro2);
      addActions();
      addCards([cur].concat(related), pageLang);
      setTimeout(function () { msgs.scrollTop = 0; }, 750);
    }).catch(function () {});
  }
  fab.addEventListener('click', function () { teaser.classList.remove('ma-show'); setOpen(true); showPageCards(); });
  root.querySelector('.ma-close').addEventListener('click', function () { setOpen(false); fab.focus(); });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && panel.classList.contains('ma-open')) { setOpen(false); fab.focus(); }
  });
  sendBtn.addEventListener('click', function () { send(input.value); input.value = ''; input.style.height = 'auto'; });
  input.addEventListener('keydown', function (e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault(); send(input.value); input.value = ''; input.style.height = 'auto';
    }
  });
  input.addEventListener('input', function () {
    input.style.height = 'auto';
    input.style.height = Math.min(input.scrollHeight, 110) + 'px';
  });

  var teaser = document.createElement('div');
  teaser.id = 'ma-teaser';
  teaser.textContent = pageLang === 'ar' ? 'أهلًا 👋 أنا مساعد محمود. قولي هدفك وأرشح لك أنسب حاجة من شغله.' : "Hi 👋 I'm Mahmoud's assistant. Tell me your goal and I'll point you to the best fit.";
  root.appendChild(teaser);
  teaser.addEventListener('click', function () { teaser.classList.remove('ma-show'); setOpen(true); showPageCards(); });
  try {
    if (!sessionStorage.getItem('ma-teased')) {
      setTimeout(function () {
        if (!panel.classList.contains('ma-open')) { teaser.classList.add('ma-show'); sessionStorage.setItem('ma-teased','1'); setTimeout(function(){ teaser.classList.remove('ma-show'); }, 9000); }
      }, 5000);
    }
  } catch (e) {}
  var restored = false;
  try {
    var saved = JSON.parse(sessionStorage.getItem('ma-state') || 'null');
    if (saved && saved.html && saved.lang === pageLang && saved.path === location.pathname && saved.html.indexOf("ma-chip") === -1) {
      msgs.innerHTML = saved.html;
      history = saved.history || [];
      restored = true;
      if (saved.open) setOpen(true);
    }
  } catch (e) { /* ignore */ }

  if (!restored) {
    addMsg(t.welcome, 'bot');
    save();
  }
  /* ask about selected text */
  var selBtn = document.createElement('button');
  selBtn.className = 'ma-selbtn'; selBtn.type = 'button';
  selBtn.innerHTML = '<img src="/assets/assistant-avatar-sm.jpg" alt="">' + (pageLang === 'ar' ? 'اسأل مساعد محمود عن دي' : "Ask Mahmoud's assistant");
  document.body.appendChild(selBtn);
  var selText = '';
  function hideSel() { selBtn.style.display = 'none'; }
  function onSelect() {
    var sel = window.getSelection();
    var txt = sel ? String(sel.toString()).trim() : '';
    if (!txt || txt.length < 3 || panel.contains(sel.anchorNode) || panel.classList.contains('ma-open')) { hideSel(); return; }
    selText = txt.slice(0, 600);
    try {
      var r = sel.getRangeAt(0).getBoundingClientRect();
      selBtn.style.display = 'inline-flex';
      selBtn.style.left = Math.max(8, Math.min(innerWidth - 210, r.left + r.width / 2 - 90)) + 'px';
      selBtn.style.top = Math.max(8, r.top - 46) + 'px';
    } catch (e) { hideSel(); }
  }
  document.addEventListener('selectionchange', function () { setTimeout(onSelect, 60); });
  document.addEventListener('mouseup', function () { setTimeout(onSelect, 60); });
  document.addEventListener('touchend', function () { setTimeout(onSelect, 120); });
  selBtn.addEventListener('mousedown', function (e) { e.preventDefault(); });
  selBtn.addEventListener('click', function () {
    hideSel(); setOpen(true);
    var q = pageLang === 'ar'
      ? 'اشرح لي الجزء ده من الصفحة ببساطة: «' + selText + '»'
      : 'Explain this part of the page simply: "' + selText + '"';
    send(q);
  });
  document.addEventListener('scroll', function () { var sel = window.getSelection(); if (!sel || !String(sel.toString()).trim()) hideSel(); }, true);

  /* unified menu matching original header style */
  if (!/^\/(ar\/)?$/.test(location.pathname) && !document.querySelector('.top-nav')) {
    var ar = pageLang === 'ar';
    var lib = ar ? [
      ['المهارات','/ar/skills/'],['المساعدون','/ar/assistants/library/'],['الأدوات','/ar/apps/'],
      ['الأطر','/ar/frameworks/'],['الأدلة','/ar/playbooks/'],['المدونة','/ar/blog/']
    ] : [
      ['Skills','/skills/'],['Assistants','/assistants/library/'],['Tools','/apps/'],
      ['Frameworks','/frameworks/'],['Playbooks','/playbooks/'],['Blog','/blog/']
    ];
    var menuHtml =
      '<a href="' + (ar?'/ar/#selected-work':'/#selected-work') + '">' + (ar?'الخبرة':'Experience') + '</a>' +
      '<a href="' + (ar?'/ar/#expertise':'/#expertise') + '">' + (ar?'التخصصات':'Specializations') + '</a>' +
      '<a href="' + (ar?'/ar/marketing-growth-work/':'/marketing-growth-work/') + '">' + (ar?'أعمال التسويق والنمو':'Marketing & Growth Work') + '</a>' +
      '<span class="ma-lib"><button type="button">' + (ar?'المكتبات':'Libraries') + ' ▾</button><span class="ma-lib-menu">' +
      lib.map(function(i){ return '<a href="'+i[1]+'">'+i[0]+'</a>'; }).join('') + '</span></span>' +
      '' +
      '<a class="ma-pill" href="' + (ar?'/':'/ar/') + '">' + (ar?'English':'عربي') + '</a>' +
      '<a class="ma-pill ma-wa" href="https://wa.me/201205904700" target="_blank" rel="noopener">' + (ar ? 'واتساب' : 'WhatsApp') + '</a>';
    var headerNav = document.querySelector('header .nav, header nav, .topbar .nav, .framework-topbar nav, .framework-topbar .nav');
    var host;
    if (headerNav) { host = headerNav; }
    else {
      var bar = document.createElement('header');
      bar.className = 'ma-topbar';
      bar.innerHTML = '<a class="ma-brand" href="' + (ar?'/ar/':'/') + '">' + (ar?'محمود عبدالنبي':'MAHMOUD ABDELNABY') + '</a><nav></nav>';
      document.body.insertBefore(bar, document.body.firstChild);
      host = bar.querySelector('nav');
    }
    host.innerHTML = menuHtml;
    host.querySelectorAll('.ma-pill').forEach(function(el){
      var mh=window.innerWidth<=640?'34px':'42px'; el.style.setProperty('height',mh,'important');
      el.style.setProperty('min-height',mh,'important');
      el.style.setProperty('padding',window.innerWidth<=640?'0 10px':'0 22px','important');
      el.style.setProperty('font-size',window.innerWidth<=640?'12.5px':'14.5px','important');
      el.style.setProperty('line-height',mh,'important');
      el.style.setProperty('display','inline-flex','important');
      el.style.setProperty('align-items','center','important');
      el.style.setProperty('margin','0','important');
      el.style.setProperty('vertical-align','middle','important');
      el.style.setProperty('transform','none','important');
      el.style.setProperty('position','static','important');
      el.style.setProperty('top','auto','important');
    });
    host.classList.add('ma-unified-nav');
    var hostHeader = host.closest ? host.closest('header') : null;
    if (hostHeader) hostHeader.classList.add('ma-has-unified');
    host.querySelectorAll('.ma-lib-menu a').forEach(function(el){
      el.style.setProperty('padding','9px 14px','important');
      el.style.setProperty('margin','0','important');
      el.style.setProperty('line-height','1.3','important');
      el.style.setProperty('height','auto','important');
      el.style.setProperty('display','block','important');
      el.style.setProperty('box-shadow','none','important');
    });
    var libBtn = host.querySelector('.ma-lib > button');
    libBtn.addEventListener('click', function(e){ e.stopPropagation();
      var menu = host.querySelector('.ma-lib-menu') || document.querySelector('.ma-lib-menu');
      if (window.innerWidth <= 640 && menu && menu.parentElement !== document.body) document.body.appendChild(menu);
      if (menu && window.innerWidth <= 640) { menu.classList.toggle('ma-lib-open-menu'); }
      else { host.querySelector('.ma-lib').classList.toggle('ma-lib-open'); }
    });
    document.addEventListener('click', function(){ var l=host.querySelector('.ma-lib'); if(l) l.classList.remove('ma-lib-open');
      var m=document.querySelector('.ma-lib-menu.ma-lib-open-menu'); if(m) m.classList.remove('ma-lib-open-menu'); });
    var maSearch=host.querySelector('.ma-search'); if(maSearch) maSearch.addEventListener('click', function(){ setOpen(true); setTimeout(function(){ input.focus(); }, 80); });
  }

  /* chips restored from sessionStorage lose handlers: rebind by text */
  msgs.querySelectorAll('.ma-chip').forEach(function (b) {
    if (!b.onclick) b.addEventListener('click', function () {
      var wrap = b.parentElement; if (wrap) wrap.remove();
      send(b.textContent);
    });
  });

  /* ---------- professional footer ---------- */
  (function addFooter(){
    if (document.querySelector('.ma-footer')) return;
    var ar = pageLang === 'ar';
    var f = document.createElement('footer'); f.className = 'ma-footer';
    var lib = ar ? [['المهارات','/ar/skills/'],['المساعدون','/ar/assistants/library/'],['الأدوات','/ar/apps/'],['الأطر','/ar/frameworks/'],['الأدلة','/ar/playbooks/'],['المدونة','/ar/blog/']]
                 : [['Skills','/skills/'],['Assistants','/assistants/library/'],['Tools','/apps/'],['Frameworks','/frameworks/'],['Playbooks','/playbooks/'],['Blog','/blog/']];
    f.innerHTML = '<div class="ma-footer-in"><div class="ma-footer-grid">' +
      '<div><p class="ma-fname">' + (ar?'محمود عبدالنبي':'Mahmoud Abdelnaby') + '</p>' +
      '<p class="ma-frole">' + (ar?'مدير التسويق التقني — إعلانات مدفوعة، أنظمة نمو، قياس وتقنيات تسويق.':'Technical Marketing Manager — Paid Media, Growth Systems, Measurement & Marketing Technology.') + '</p>' +
      '<p class="ma-fproof">' + (ar?'خبرة أكثر من 7 سنوات · إنفاق إعلاني يتجاوز مليون دولار · أكثر من 100 علامة تجارية':'7+ years experience · $1M+ ad spend managed · 100+ brands') +  '</p><p class="ma-frole">' + (ar?'تصفح المكتبات أو اسأل المساعد، وهيدلك على الأنسب لهدفك.':'Browse the libraries or ask the assistant for the best fit.') + '</p></div>' +
      '<div><h5>' + (ar?'المكتبات':'Libraries') + '</h5>' + '<div style="display:grid;grid-template-columns:1fr 1fr;gap:0 18px">'+lib.map(function(l){return '<a href="'+l[1]+'">'+l[0]+'</a>'}).join('')+'</div>' + '</div>' +
      '<div><h5>' + (ar?'تواصل':'Contact') + '</h5>' +
      '<a href="https://www.linkedin.com/in/mahmoudabdelnaby4" target="_blank" rel="noopener">LinkedIn</a>' +
      '<a href="https://github.com/mahmoudabdelnaby1" target="_blank" rel="noopener">GitHub</a>' +
      '<a href="' + WHATSAPP + '" target="_blank" rel="noopener">WhatsApp</a></div>' +
      '</div><div class="ma-footer-bot"><span>© 2026 ' + (ar?'محمود عبدالنبي':'Mahmoud Abdelnaby') + '</span>' +
      '<button class="ma-topbtn" type="button">' + (ar?'ارجع لفوق ↑':'Back to top ↑') + '</button></div></div>';
    document.body.appendChild(f);
    f.querySelector('.ma-topbtn').addEventListener('click', function(){ window.scrollTo({top:0,behavior:'smooth'}); });
  })();
})();
