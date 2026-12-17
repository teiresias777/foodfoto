/* Foodfoto Cam · MENU chapter · v1.08 · build 20261217.0247 · by Lambros Kazan
   v1.06: every tile shows a small mockup of what the restaurant receives (printed page, magazine cover,
          phone + table card, before/after, premium menus), rendered lazily with the catalogue renderer.
   A distinct gold «MENU» button in the bottom bar opens a whole chapter for the menu:
   the dishes (order ↑/↓, name/price/description ✎, category, remove), and big tiles for
   Κατάλογος PDF, Περιοδικό (catalogue straight in magazine style), QR μενού, Ενιαίο ύφος σε όλα,
   Ιστορικό and «+ Πρόσθεσε πιάτο». The old buttons in Export stay; this is the menu's home.
   Load at the end of <body>, after v2-ui.js (bottom bar), catalog.js, v2-menu.js, v2-menustore.js, v2-live.js. */
(()=>{
'use strict';
const A=window.FFApp;if(!A||window.FFMenuCh)return;
const VER='1.08',BUILD='20261217.0247';
const BASE=(()=>{try{const s=document.currentScript&&document.currentScript.src;return s?s.replace(/[^/]*(\?.*)?$/,''):''}catch(e){return ''}})();
const $=id=>document.getElementById(id);
const EN=()=>document.documentElement.lang==='en';
const T={
 'Το μενού μου':'My menu','Κλείσιμο':'Close','πιάτα':'dishes','πιάτο':'dish',
 'Κατάλογος PDF':'PDF catalogue','Πλέγμα, Κλασικό, Μωσαϊκό, Κάρτες':'Grid, Classic, Mosaic, Cards','Σχεδίαση μενού':'Design the menu','Χαρτί και κινητό · ένα στυλ, ίδια πιάτα':'Paper and phone · one style, same dishes','Ίδιο στυλ με το χαρτί':'Same style as on paper','Περιοδικό · Premium 🔒':'Magazine · Premium 🔒','Premium 🔒':'Premium 🔒','Custom σχέδιο, φωτογράφιση, premium πρότυπα':'Custom design, photo shoot, premium templates',
 'Περιοδικό':'Magazine','Εξώφυλλο, περιεχόμενα, οπισθόφυλλο':'Cover, contents, back cover',
 'QR μενού':'QR menu','Το μενού στο κινητό του πελάτη':'The menu on the customer’s phone',
 'Ενιαίο ύφος σε όλα':'One look for all','Ίδιο φως και χρώμα σε όλα τα πιάτα':'Same light and colour on every dish',
 'Ιστορικό':'History','Οι τελευταίες φωτογραφίες σου':'Your latest photos',
 '+ Πρόσθεσε πιάτο':'+ Add a dish','Πίσω στην κάμερα':'Back to the camera',
 'Τα πιάτα σου':'Your dishes','Πάτα τη φωτογραφία για όνομα, τιμή και περιγραφή.':'Tap the photo for name, price and description.',
 'Κατηγορία':'Category','π.χ. Ορεκτικά':'e.g. Starters','Χωρίς όνομα':'No name',
 'Πάνω':'Up','Κάτω':'Down','Επεξεργασία':'Edit','Αφαίρεση':'Remove','Σίγουρα;':'Sure?',
 'Αποθήκευση όλων':'Save all','Αρχείο μενού':'Menu file','Άδειασμα':'Empty the menu','Σίγουρα; Πάτα ξανά':'Sure? Tap again',
 'Το μενού σου είναι άδειο':'Your menu is empty','Δες δείγμα':'See a sample','👁 Δείγμα: Ταβέρνα Δείγμα':'👁 Sample menu','12 πιάτα, για να το δείξεις σε μαγαζί':'12 dishes, to show a restaurant',
 'Έξοδος από το δείγμα':'Exit the sample','Πίσω στο δικό σου μενού':'Back to your own menu','Το δείγμα δεν φόρτωσε. Έλεγξε τη σύνδεση.':'The sample did not load. Check the connection.',
 'Φωτογράφισε ένα πιάτο και βελτίωσέ το.':'Photograph a dish and improve it.',
 'Στην Εξαγωγή πάτα «Πρόσθεσε στο μενού».':'In Export, tap “Add to menu”.',
 'Γράψε όνομα και τιμή: βγαίνει κατάλογος, περιοδικό και QR μενού.':'Add name and price: you get a catalogue, a magazine and a QR menu.',
 'Χρειάζονται τουλάχιστον 2 πιάτα.':'At least 2 dishes are needed.','Ο κατάλογος φορτώνει, δοκίμασε ξανά σε λίγο.':'The catalogue is loading, try again in a moment.',
 'Άνοιγμα MENU':'Open MENU','πριν':'before','μετά':'after','Σκανάρετε για το μενού':'Scan for the menu'
};
const tr=s=>EN()&&T[s]?T[s]:s;
const menu=()=>Array.isArray(A.S.menu)?A.S.menu:[];
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const name=m=>{const t=m&&m.title!=null&&String(m.title).trim();if(t)return String(m.title);
  try{if(window.FFCatalog&&FFCatalog._dishName)return FFCatalog._dishName(m.name)}catch(e){}return String((m&&m.name)||'').replace(/\.[a-z0-9]+$/i,'').replace(/[_-]+/g,' ')};
const price=p=>{try{return window.FFCatalog&&FFCatalog.niceprice?FFCatalog.niceprice(p):String(p||'')}catch(e){return String(p||'')}};
function track(ev){try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:'cam-'+ev,title:ev,event:true})}catch(e){}}

const IC={
 book:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/><path d="M8 7h8M8 10.5h6"/></svg>',
 mag:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="2.5" width="16" height="19" rx="1.5"/><path d="M7 6h10M7 9h6"/><rect x="7" y="12" width="10" height="6.5" rx="1"/></svg>',
 qr:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/></svg>',
 harm:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1"/></svg>',
 hist:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3 4v4h4"/><path d="M12 7.5V12l3 2"/></svg>',
 add:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="2.5" y="6" width="19" height="14" rx="3"/><circle cx="12" cy="13" r="3.5"/><path d="M8 6l1.5-2.5h5L16 6"/></svg>',
 eye:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
 plate:'<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13" r="7.5"/><circle cx="12" cy="13" r="4"/><path d="M3 3v6M3 6h2M21 3v18"/></svg>'
};

/* ---------- styles ---------- */
const css=document.createElement('style');css.id='mnuCss';css.textContent=`
.tbar .mnu{flex:0 0 64px!important;width:64px;margin:0 0 0 4px;position:relative;align-self:center;min-height:54px!important;border-radius:16px!important;
  background:linear-gradient(180deg,#dcc088,#c9a86a)!important;color:#0f0e0d!important;font-size:11px!important;font-weight:700!important;letter-spacing:.12em;
  box-shadow:0 4px 18px rgba(201,168,106,.35),inset 0 1px 0 rgba(255,255,255,.35);padding:0!important;display:grid!important;justify-items:center;align-content:center;gap:2px!important}
.tbar .mnu svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:1.9;stroke-linecap:round;stroke-linejoin:round;margin:0}
.tbar .mnu .n{position:absolute;top:-7px;right:-5px;min-width:20px;height:20px;padding:0 5px;border-radius:10px;background:#0f0e0d;color:#d8bb80;border:1.5px solid #c9a86a;
  font-size:11px;font-weight:700;letter-spacing:0;line-height:17px;text-align:center}
.tbar .mnu .n[hidden]{display:none}
.tbar .mnu.on{outline:2px solid #f4efe6;outline-offset:2px}
#mnuCh{position:fixed;inset:0;z-index:66;background:var(--bg,#0f0e0d);color:var(--ink,#f4efe6);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;
  padding:0 max(14px,env(safe-area-inset-right)) calc(28px + env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));font-family:Commissioner,Jost,system-ui,sans-serif}
#mnuCh[hidden]{display:none}
#mnuCh .in{max-width:760px;margin:0 auto}
#mnuCh .hd{position:sticky;top:0;z-index:2;display:flex;align-items:center;gap:10px;padding:max(12px,env(safe-area-inset-top)) 0 12px;background:linear-gradient(var(--bg,#0f0e0d) 82%,rgba(15,14,13,0))}
#mnuCh .hd h2{flex:1;margin:0;font:600 13px/1.2 Commissioner,system-ui,sans-serif;letter-spacing:.2em;color:#c9a86a}
#mnuCh .hd h2 b{display:block;font:italic 500 25px/1.15 "Noto Serif Display","Playfair Display",Georgia,serif;letter-spacing:0;color:var(--ink,#f4efe6);margin-top:3px}
#mnuCh .hd .cnt{color:var(--mut,#a39a8c);font:500 14px Commissioner,system-ui,sans-serif;letter-spacing:0}
#mnuCh .x{flex:none;width:44px;height:44px;border-radius:50%;border:1px solid var(--line,#302b25);background:var(--card,#1c1a17);color:inherit;font-size:18px;cursor:pointer}
#mnuCh .tiles{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin:6px 0 18px}
@media(min-width:640px){#mnuCh .tiles{grid-template-columns:repeat(3,1fr)}}
#mnuCh .tile{display:grid;align-content:start;gap:6px;text-align:left;min-height:104px;padding:14px;border-radius:18px;border:1px solid var(--line,#302b25);
  background:var(--card,#1c1a17);color:inherit;font:inherit;cursor:pointer}
#mnuCh .tile svg{width:28px;height:28px;fill:none;stroke:#c9a86a;stroke-width:1.6;stroke-linecap:round;stroke-linejoin:round}
#mnuCh .tile b{font-size:16px;font-weight:600}#mnuCh .tile small{color:var(--mut,#a39a8c);font-size:12.5px;line-height:1.35}
#mnuCh .tile.main{border-color:#c9a86a;background:linear-gradient(160deg,rgba(201,168,106,.16),rgba(201,168,106,.04))}
#mnuCh .tile.prem{border-color:#c9a86a;background:rgba(201,168,106,.12)}\n#mnuCh .tile.sample{grid-column:1/-1;position:relative;overflow:hidden;min-height:88px;border:1.5px dashed #7fb3a6;background:repeating-linear-gradient(135deg,rgba(127,179,166,.14) 0 14px,rgba(127,179,166,.05) 14px 28px)}\n#mnuCh .tile.sample svg{stroke:#7fb3a6}#mnuCh .tile.sample b{color:#bfe3d9}\n#mnuCh .tile.sample::after{content:'ΔΕΙΓΜΑ';position:absolute;top:12px;right:-30px;transform:rotate(35deg);background:#7fb3a6;color:#0f0e0d;font:700 11px/1 Commissioner,system-ui,sans-serif;letter-spacing:.14em;padding:5px 34px}\nhtml[lang=en] #mnuCh .tile.sample::after{content:'SAMPLE'}
#mnuCh .lnk{background:none;border:0;padding:6px 0;color:#c9a86a;font:600 15px Commissioner,system-ui,sans-serif;text-decoration:underline;cursor:pointer}
#mnuCh .tile.add{border-style:dashed;border-color:#c9a86a}
#mnuCh .tile.has-tm{padding-top:0;overflow:hidden}
#mnuCh .tile[aria-disabled="true"].has-tm{opacity:.62}
#mnuCh .tm{position:relative;display:block;height:122px;margin:0 -14px 6px;border-bottom:1px solid rgba(201,168,106,.18);overflow:hidden;
  background:radial-gradient(120% 95% at 50% 0%,#40382e 0%,#26221d 55%,#191714 100%)}
#mnuCh .tm .ld{position:absolute;inset:0;background:linear-gradient(100deg,transparent 30%,rgba(255,255,255,.06) 50%,transparent 70%);background-size:200% 100%;animation:tmld 1.2s linear infinite}
@keyframes tmld{to{background-position:-200% 0}}
#mnuCh .tm img{display:block}
#mnuCh .mk-p{position:absolute;bottom:-14px;width:72px;aspect-ratio:1240/1754;border-radius:2px;box-shadow:0 10px 22px rgba(0,0,0,.6),0 0 0 .5px rgba(0,0,0,.4);background:#faf7f1}
#mnuCh .mk-p.b{left:calc(50% - 56px);transform:rotate(-8deg);filter:brightness(.82)}#mnuCh .mk-p.f{left:calc(50% - 22px);transform:rotate(3deg)}
#mnuCh .mk-p.l3{left:calc(50% - 74px);transform:rotate(-11deg);filter:brightness(.78)}#mnuCh .mk-p.r3{left:calc(50% + 4px);transform:rotate(9deg);filter:brightness(.82)}#mnuCh .mk-p.f3{left:calc(50% - 38px);width:80px;bottom:-20px;transform:rotate(-1deg);z-index:2}
#mnuCh .mk-p.c{left:calc(50% - 38px);width:78px;bottom:-24px;transform:rotate(-2deg)}
#mnuCh .mk-ph{position:absolute;left:calc(50% - 64px);bottom:-34px;width:62px;height:124px;border-radius:13px;background:#0a0a0a;padding:4px;box-shadow:0 10px 22px rgba(0,0,0,.6),inset 0 0 0 1px #3a3a3a}
#mnuCh .mk-ph img{width:100%;height:100%;object-fit:cover;object-position:top;border-radius:9px}
#mnuCh .mk-ph::before{content:'';position:absolute;top:7px;left:50%;width:18px;height:4px;margin-left:-9px;border-radius:3px;background:#0a0a0a;z-index:1}
#mnuCh .mk-cd{position:absolute;left:calc(50% + 6px);bottom:12px;width:56px;padding:6px 4px 5px;background:#faf7f1;color:#1d1a16;border-radius:3px;text-align:center;
  box-shadow:0 8px 16px rgba(0,0,0,.55);transform:rotate(4deg);font:600 6.5px/1.2 Commissioner,system-ui,sans-serif;letter-spacing:.06em}
#mnuCh .mk-cd svg{display:block;width:34px;height:34px;margin:2px auto 3px}
#mnuCh .mk-cd b{display:block;font:italic 500 8px "Noto Serif Display",Georgia,serif;letter-spacing:0;margin-bottom:1px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
#mnuCh .mk-st{position:absolute;inset:12px 12px 10px;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:1fr 1fr;gap:5px 6px}
#mnuCh .mk-st img{width:100%;height:100%;object-fit:cover;border-radius:6px;box-shadow:0 3px 8px rgba(0,0,0,.45)}
#mnuCh .mk-st .bf{filter:brightness(.72) saturate(.6) sepia(.35) hue-rotate(-12deg) contrast(.9)}#mnuCh .mk-st .bf:nth-child(2){filter:brightness(1.12) saturate(.55) hue-rotate(18deg) contrast(.85)}
#mnuCh .mk-st .bf:nth-child(3){filter:brightness(.8) saturate(1.5) sepia(.5) contrast(1.1)}
#mnuCh .mk-lb{position:absolute;left:4px;font:700 8.5px Commissioner,system-ui,sans-serif;letter-spacing:.14em;text-transform:uppercase;color:#f4efe6;background:rgba(15,14,13,.7);padding:2px 5px;border-radius:5px;z-index:1}
#mnuCh .mk-pl{position:absolute;bottom:-8px;width:58px;height:66px;padding:4px 4px 12px;background:#faf7f1;box-shadow:0 8px 18px rgba(0,0,0,.55)}
#mnuCh .mk-pl img{width:100%;height:100%;object-fit:cover}
#mnuCh .mk-pr{position:absolute;bottom:-12px;width:54px;aspect-ratio:1240/1754;border-radius:2px;box-shadow:0 8px 18px rgba(0,0,0,.6);background:#222;transform-origin:50% 120%}
#mnuCh .mk-lk{position:absolute;right:8px;top:8px;z-index:2;background:rgba(15,14,13,.78);color:#e0c58f;border:1px solid rgba(201,168,106,.6);border-radius:10px;padding:3px 7px;font:700 9.5px Commissioner,system-ui,sans-serif;letter-spacing:.08em}
#mnuCh .tile.sample.has-tm{padding:14px 172px 14px 14px;min-height:96px}
#mnuCh .tile.sample .tm{position:absolute;right:44px;top:0;bottom:0;width:150px;height:auto;margin:0;border:0;background:none}
#mnuCh .tile.sample .tm .ld{display:none}
#mnuCh .mk-dm{position:absolute;top:50%;width:58px;height:58px;margin-top:-29px;border-radius:50%;object-fit:cover;border:2px solid #7fb3a6;box-shadow:0 6px 14px rgba(0,0,0,.5)}
#mnuCh .tile.sample svg{display:none}

#mnuCh .tile[aria-disabled="true"]{opacity:.42}
#mnuCh .st{min-height:1.2em;margin:-8px 0 12px;font-size:13px;color:var(--mut,#a39a8c)}
#mnuCh h3{margin:6px 0 4px;font:600 12px Commissioner,system-ui,sans-serif;letter-spacing:.18em;text-transform:uppercase;color:#c9a86a}
#mnuCh .hint{margin:0 0 10px;font-size:13px;color:var(--mut,#a39a8c)}
#mnuCh .list{display:grid;gap:8px}
#mnuCh .dish{display:grid;grid-template-columns:64px 1fr auto;gap:10px;align-items:center;padding:8px;border-radius:14px;background:var(--card,#1c1a17);border:1px solid var(--line,#302b25)}
#mnuCh .dish .ph{width:64px;height:64px;border-radius:10px;overflow:hidden;border:0;padding:0;background:#faf7f1;cursor:pointer}
#mnuCh .dish .ph img{width:100%;height:100%;object-fit:cover;display:block}
#mnuCh .dish .tx{min-width:0;display:grid;gap:4px}
#mnuCh .dish .nm{display:flex;gap:8px;align-items:baseline;min-width:0;font-weight:600;font-size:15px}
#mnuCh .dish .nm .t{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#mnuCh .dish .nm .pr{flex:none;color:#c9a86a;font-weight:600}
#mnuCh .dish input{width:100%;min-height:34px;border-radius:9px;border:1px solid var(--line,#302b25);background:var(--bg,#0f0e0d);color:inherit;padding:0 9px;font:14px Commissioner,system-ui,sans-serif}
#mnuCh .dish .bt{display:grid;grid-template-columns:repeat(2,40px);gap:4px}
#mnuCh .dish .bt button{width:40px;height:34px;border-radius:9px;border:1px solid var(--line,#302b25);background:var(--bg,#0f0e0d);color:inherit;font-size:15px;cursor:pointer;padding:0}
#mnuCh .dish .bt button:disabled{opacity:.3}
#mnuCh .dish .bt .rm.warn{background:#7a2a1f;border-color:#b8432f;font-size:11px}
#mnuCh .sec{display:flex;flex-wrap:wrap;gap:8px;margin:14px 0 4px}
#mnuCh .sec button{flex:1 1 130px;min-height:44px;border-radius:12px;border:1px solid var(--line,#302b25);background:var(--card,#1c1a17);color:inherit;font:inherit;font-size:14px;cursor:pointer}
#mnuCh .sec .clr.warn{background:#7a2a1f;border-color:#b8432f}
#mnuCh .empty{padding:18px;border-radius:18px;border:1px dashed #c9a86a;background:rgba(201,168,106,.05);margin:4px 0 16px}
#mnuCh .empty b{display:block;font:italic 500 21px/1.2 "Noto Serif Display",Georgia,serif;margin-bottom:10px}
#mnuCh .empty ol{margin:0;padding-left:22px;display:grid;gap:8px;font-size:15px;line-height:1.45}
#mnuCh .ft{margin:22px 0 0;text-align:center;font-size:11px;color:var(--mut,#a39a8c);opacity:.8}
#menuBox .mnuOpen{margin:0 0 8px;min-height:40px;border-radius:12px;border:1px solid #c9a86a;background:transparent;color:#c9a86a;font-weight:600;letter-spacing:.08em;padding:0 14px;cursor:pointer}
`;
document.head.appendChild(css);

/* ---------- the MENU button in the bottom bar ---------- */
let btn=null;
function mountBtn(){
  const inn=document.querySelector('.tbar .in');if(!inn)return false;
  if($('mnuB'))return true;
  btn=document.createElement('button');btn.type='button';btn.id='mnuB';btn.className='mnu';btn.setAttribute('aria-haspopup','dialog');
  btn.innerHTML=IC.book+'<span>MENU</span><span class="n" hidden></span>';
  btn.addEventListener('click',e=>{e.stopPropagation();ch&&!ch.hidden?close():open()});
  inn.appendChild(btn);badge();return true}
function badge(){if(!btn)return;const n=menu().length,b=btn.querySelector('.n');b.hidden=!n;b.textContent=n>99?'99+':String(n);
  btn.setAttribute('aria-label','MENU · '+tr('Το μενού μου')+(n?' · '+n+' '+tr(n===1?'πιάτο':'πιάτα'):''))}

/* ---------- the chapter ---------- */
let ch=null,pushed=false,lastSig='',clrT=0,rmArm=-1,rmT=0,harmObs=null;
const sig=()=>menu().map(m=>(m.url||'').length+':'+(m.url||'').slice(-24)+':'+(m.title||'')+':'+(m.price||'')+':'+(m.cat||'')+':'+(m.desc||'').length).join('|');
function build(){
  ch=document.createElement('section');ch.id='mnuCh';ch.hidden=true;ch.setAttribute('role','dialog');ch.setAttribute('aria-modal','true');ch.setAttribute('aria-labelledby','mnuT');
  document.body.appendChild(ch);
  ch.addEventListener('click',onClick);
  ch.addEventListener('change',onChange);
  ch.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('input[data-cat]'))e.target.blur()})}
const TMK={cat:1,mag:1,qr:1,harm:1,hist:1,prem:1,demo:1,demox:1};
function tile(act,ic,t,s,cls,dis){const tm=TMK[act]?`<span class="tm tm-${act==='demox'?'demo':act}" data-tm="${act==='demox'?'demo':act}" aria-hidden="true"><i class="ld"></i></span>`:'';
  return `<button type="button" class="tile ${cls||''}${tm?' has-tm':''}" data-a="${act}"${dis?' aria-disabled="true"':''}>${tm}${tm?'':IC[ic]}<b>${esc(tr(t))}</b><small>${esc(tr(s))}</small></button>`}
function render(){
  if(!ch)build();
  const M=menu(),n=M.length,cats=[...new Set(M.map(m=>(m.cat||'').trim()).filter(Boolean))];
  lastSig=sig();
  let h=`<div class="in"><div class="hd"><h2 id="mnuT">MENU<b>${esc(tr('Το μενού μου'))} <span class="cnt">· ${n} ${esc(tr(n===1?'πιάτο':'πιάτα'))}</span></b></h2>
    <button type="button" class="x" data-a="close" aria-label="${esc(tr('Κλείσιμο'))}">✕</button></div>`;
  if(!n)h+=`<div class="empty"><b>${esc(tr('Το μενού σου είναι άδειο'))}</b><ol>
    <li>${esc(tr('Φωτογράφισε ένα πιάτο και βελτίωσέ το.'))}</li><li>${esc(tr('Στην Εξαγωγή πάτα «Πρόσθεσε στο μενού».'))}</li>
    <li>${esc(tr('Γράψε όνομα και τιμή: βγαίνει κατάλογος, περιοδικό και QR μενού.'))}</li></ol>${window.FFDemo?`<p style="margin:12px 0 0"><button type="button" class="lnk" data-a="demo">${esc(tr('Δες δείγμα'))} ›</button></p>`:''}</div>`;
  h+=`<div class="tiles">`+
    tile('cat','book','Σχεδίαση μενού','Χαρτί και κινητό · ένα στυλ, ίδια πιάτα','main',!n)+
    tile('mag','mag',(window.FFCatalog&&FFCatalog.isPro&&!FFCatalog.isPro())?'Περιοδικό · Premium 🔒':'Περιοδικό','Εξώφυλλο, περιεχόμενα, οπισθόφυλλο','main',!n)+
    tile('qr','qr','QR μενού','Ίδιο στυλ με το χαρτί','',!n)+
    tile('harm','harm','Ενιαίο ύφος σε όλα','Ίδιο φως και χρώμα σε όλα τα πιάτα','',n<2)+
    tile('hist','hist','Ιστορικό','Οι τελευταίες φωτογραφίες σου','')+
    (window.FFCatalog&&FFCatalog.premium?tile('prem','eye','Premium 🔒','Custom σχέδιο, φωτογράφιση, premium πρότυπα','prem'):'')+
    tile('add','add','+ Πρόσθεσε πιάτο','Πίσω στην κάμερα','add')+
    (window.FFDemo?(FFDemo.on?tile('demox','eye','Έξοδος από το δείγμα','Πίσω στο δικό σου μενού','sample'):tile('demo','eye','👁 Δείγμα: Ταβέρνα Δείγμα','12 πιάτα, για να το δείξεις σε μαγαζί','sample')):'')+`</div><p class="st" id="mnuSt" aria-live="polite"></p>`;
  if(n){
    h+=`<h3>${esc(tr('Τα πιάτα σου'))}</h3><p class="hint">${esc(tr('Πάτα τη φωτογραφία για όνομα, τιμή και περιγραφή.'))}</p><datalist id="mnuCats">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist><div class="list">`;
    M.forEach((m,i)=>{const nm=name(m)||tr('Χωρίς όνομα'),pr=m.price?price(m.price):'';
      h+=`<div class="dish" data-i="${i}"><button type="button" class="ph" data-a="edit" aria-label="${esc(tr('Επεξεργασία'))}: ${esc(nm)}"><img src="${esc(m.url)}" alt=""></button>
        <div class="tx"><div class="nm"><span class="t">${esc(nm)}</span>${pr?`<span class="pr">${esc(pr)}</span>`:''}</div>
        <input type="text" data-cat="${i}" list="mnuCats" maxlength="40" value="${esc(m.cat||'')}" placeholder="${esc(tr('Κατηγορία'))}" title="${esc(tr('Κατηγορία'))}: ${esc(tr('π.χ. Ορεκτικά'))}" aria-label="${esc(tr('Κατηγορία'))}"></div>
        <div class="bt"><button type="button" data-a="up" aria-label="${esc(tr('Πάνω'))}"${i?'':' disabled'}>↑</button><button type="button" data-a="edit" aria-label="${esc(tr('Επεξεργασία'))}">✎</button>
        <button type="button" data-a="down" aria-label="${esc(tr('Κάτω'))}"${i<n-1?'':' disabled'}>↓</button><button type="button" class="rm" data-a="rm" aria-label="${esc(tr('Αφαίρεση'))}">✕</button></div></div>`});
    h+=`</div><div class="sec"><button type="button" data-a="saveall">⬇ ${esc(tr('Αποθήκευση όλων'))}</button>`+
      (window.FFMenuStore&&FFMenuStore.openPanel?`<button type="button" data-a="file">📁 ${esc(tr('Αρχείο μενού'))}</button>`:'')+
      `<button type="button" class="clr" data-a="clear">${esc(tr('Άδειασμα'))}</button></div>`}
  h+=`<p class="ft">MENU v${VER} · build ${BUILD} · by Lambros Kazan</p></div>`;
  const y=ch.scrollTop;ch.innerHTML=h;ch.scrollTop=y;rmArm=-1;clrT=0;
  const hs=$('harmSt');if(hs&&hs.textContent)$('mnuSt').textContent=hs.textContent;
  badge();fillThumbs()}
function status(t){const s=$('mnuSt');if(s)s.textContent=t||''}
function logo(){try{return A.L&&A.L.img||null}catch(e){return null}}
function openCat(style){if(!menu().length)return;if(!window.FFCatalog){status(tr('Ο κατάλογος φορτώνει, δοκίμασε ξανά σε λίγο.'));return}
  const o={logo:logo()};if(style)o.style=style;FFCatalog.open(menu(),o);track(style==='mag'?'menu-magazine':'menu-catalog')}
function swap(i,j){const M=menu();if(j<0||j>=M.length)return;const t=M[i];M[i]=M[j];M[j]=t;try{A.renderMenu()}catch(e){}render();
  const b=ch.querySelector(`.dish[data-i="${j}"] [data-a="${j<i?'up':'down'}"]`)||ch.querySelector(`.dish[data-i="${j}"] .ph`);if(b)try{b.focus({preventScroll:true})}catch(e){}}
function onClick(e){
  const b=e.target.closest('[data-a]');if(!b||!ch.contains(b))return;
  if(b.getAttribute('aria-disabled')==='true'){if(b.dataset.a==='harm')status(tr('Χρειάζονται τουλάχιστον 2 πιάτα.'));return}
  const d=b.closest('.dish'),i=d?+d.dataset.i:-1,a=b.dataset.a;
  if(a==='close')return close();
  if(a==='demo'){if(window.FFDemo)FFDemo.enter().then(()=>render()).catch(()=>status(tr('Το δείγμα δεν φόρτωσε. Έλεγξε τη σύνδεση.')));return}
  if(a==='demox'){if(window.FFDemo){FFDemo.exit();render()}return}
  if(a==='cat')return openCat(null);
  if(a==='prem'){if(window.FFCatalog&&FFCatalog.premium)FFCatalog.premium(((JSON.parse(localStorage.getItem('ffcam_catalog')||'{}')||{}).shop)||'');return}
  if(a==='mag')return openCat('mag');
  if(a==='qr'){if(window.FFMenu&&FFMenu.openQR){FFMenu.openQR();track('menu-qr')}return}
  if(a==='hist'){if(window.FFMenu&&FFMenu.openHistory)FFMenu.openHistory();return}
  if(a==='harm'){const h=$('harmB');if(h){h.click();track('menu-harm')}return}
  if(a==='add'){close();const c=document.querySelector('.tbar button[data-i="0"]');if(c)c.click();else{const s=$('s1');if(s)s.scrollIntoView({behavior:'smooth'})}return}
  if(a==='edit'){if(window.FFMenu&&FFMenu.openEdit)FFMenu.openEdit(i);return}
  if(a==='up')return swap(i,i-1);
  if(a==='down')return swap(i,i+1);
  if(a==='rm'){if(rmArm!==i){rmArm=i;ch.querySelectorAll('.rm.warn').forEach(x=>{x.classList.remove('warn');x.textContent='✕'});b.classList.add('warn');b.textContent=tr('Σίγουρα;');
      clearTimeout(rmT);rmT=setTimeout(()=>{rmArm=-1;b.classList.remove('warn');b.textContent='✕'},3500);return}
    clearTimeout(rmT);menu().splice(i,1);try{A.renderMenu()}catch(e){}render();return}
  if(a==='saveall'){const s=$('saveAll');if(s)s.click();return}
  if(a==='file'){if(window.FFMenuStore&&FFMenuStore.openPanel)FFMenuStore.openPanel();return}
  if(a==='clear'){if(!clrT){clrT=1;b.classList.add('warn');b.textContent=tr('Σίγουρα; Πάτα ξανά');setTimeout(()=>{if(!ch||!b.isConnected)return;clrT=0;b.classList.remove('warn');b.textContent=tr('Άδειασμα')},3500);return}
    const c=$('clearMenu');if(c)c.click();render();return}
}
function onChange(e){const inp=e.target.closest('input[data-cat]');if(!inp)return;const m=menu()[+inp.dataset.cat];if(!m)return;
  m.cat=inp.value.trim();try{document.dispatchEvent(new CustomEvent('ffc-meta',{detail:{item:m}}))}catch(x){}lastSig=sig()}
let opener=null;
function open(){if(!ch)build();opener=document.activeElement;render();ch.hidden=false;ch.scrollTop=0;
  document.documentElement.style.overflow='hidden';if(btn)btn.classList.add('on');
  try{if(!(history.state&&history.state.mnu)){history.pushState({mnu:1},'');pushed=true}}catch(e){}
  const hs=$('harmSt');if(hs&&!harmObs){harmObs=new MutationObserver(()=>{if(ch&&!ch.hidden)status(hs.textContent)});harmObs.observe(hs,{childList:true,characterData:true,subtree:true})}
  setTimeout(()=>{const x=ch.querySelector('.x');if(x)try{x.focus({preventScroll:true})}catch(e){}},40);track('menu-open')}
function close(fromPop){if(!ch||ch.hidden)return;ch.hidden=true;document.documentElement.style.overflow='';if(btn)btn.classList.remove('on');
  if(pushed&&!fromPop){pushed=false;try{if(history.state&&history.state.mnu)history.back()}catch(e){}}pushed=false;
  if(opener&&opener.focus&&opener.isConnected)try{opener.focus({preventScroll:true})}catch(e){}}
addEventListener('popstate',()=>{if(ch&&!ch.hidden){pushed=false;close(true)}});
/* Escape closes the chapter only when nothing sits on top of it (window capture runs before the dialogs' own handlers) */
let escTop=false;const TOP='.ffm-ov,.ffc-ov,#ffmsPanel,.ffl-ov,.ffd';
addEventListener('keydown',e=>{if(e.key==='Escape')escTop=!!document.querySelector(TOP)},true);
document.addEventListener('keydown',e=>{if(e.key!=='Escape'||!ch||ch.hidden)return;if(escTop||document.querySelector(TOP))return;close()});
/* a photo re-edit from the live catalogue goes to the editor: the chapter steps aside */
new MutationObserver(()=>{if(ch&&!ch.hidden&&document.querySelector('.ffl-bar'))close()}).observe(document.body,{childList:true});
/* the start-screen «Το μενού μου» card opens the chapter */
document.addEventListener('click',e=>{const c=e.target.closest&&e.target.closest('#ffmsCard');if(!c)return;e.stopImmediatePropagation();e.preventDefault();open()},true);
/* a small «MENU ›» link above the old menu grid in Export */
function linkOld(){const mb=$('menuBox');if(!mb||mb.querySelector('.mnuOpen'))return;const h=mb.querySelector('h3');if(!h)return;
  const b=document.createElement('button');b.type='button';b.className='mnuOpen';b.textContent='MENU ›';b.setAttribute('aria-label',tr('Άνοιγμα MENU'));b.addEventListener('click',open);h.after(b)}

/* keep the badge and an open chapter in step with the menu (dishes are added, edited and restored elsewhere) */
function tick(){if(!btn)mountBtn();else badge();linkOld();if(ch&&!ch.hidden&&sig()!==lastSig&&!ch.contains(document.activeElement&&document.activeElement.matches('input')?document.activeElement:null))render()}
mountBtn();linkOld();setInterval(tick,800);
document.addEventListener('ffc-meta',()=>{if(ch&&!ch.hidden&&!(document.activeElement&&document.activeElement.matches&&document.activeElement.matches('#mnuCh input')))setTimeout(render,0)});

/* ---------- v1.06: thumbnails — what the restaurant actually receives ---------- */
const TMC=new Map(),TMQ=[];let tmBusy=false,demoD=null,tmKeyLast='';
try{const o=JSON.parse(sessionStorage.getItem('ffmc_tm')||'{}');Object.keys(o).forEach(k=>TMC.set(k,o[k]))}catch(e){}
function tmSave(){try{const o={},ks=[...TMC.keys()].slice(-24);ks.forEach(k=>o[k]=TMC.get(k));sessionStorage.setItem('ffmc_tm',JSON.stringify(o))}catch(e){}}
async function demoData(){if(demoD)return demoD;
  try{const j=await (await fetch(BASE+'demo/demo.json',{cache:'force-cache'})).json();
    demoD={shop:j.shop,sub:j.sub,mag:j.mag||null,items:(j.dishes||[]).map(d=>({name:d.name,price:d.price,desc:d.desc,cat:d.cat,alg:d.alg,url:BASE+'demo/'+d.file}))}}
  catch(e){demoD={shop:'',sub:'',mag:null,items:[]}}return demoD}
function own(){return menu().map(m=>({name:name(m),price:m.price,desc:m.desc,cat:m.cat||'',alg:m.alg,url:m.url}))}
async function src(){const M=own();if(M.length>=6)return  /* v1.08: thumbnails show the sample menu until the restaurant has ≥ 6 dishes of its own */ {shop:(prefs().shop||''),sub:(prefs().sub||''),mag:null,items:M,own:1};const d=await demoData();return d}
function prefs(){try{return (window.FFCatalog&&FFCatalog.prefs&&FFCatalog.prefs())||{}}catch(e){return {}}}
function theme(){try{return (window.FFCatalog&&FFCatalog.themeGet&&FFCatalog.themeGet())||{}}catch(e){return {}}}
function pro(){try{return !!(window.FFCatalog&&FFCatalog.isPro&&FFCatalog.isPro())}catch(e){return false}}
function queue(fn){return new Promise(res=>{TMQ.push(async()=>{try{res(await fn())}catch(e){res(null)}});pump()})}
async function pump(){if(tmBusy)return;tmBusy=true;while(TMQ.length){await TMQ.shift()();await new Promise(r=>setTimeout(r,0))}tmBusy=false}
function shot(c,w){const k=w/c.width,o=document.createElement('canvas');o.width=w;o.height=Math.round(c.height*k);
  const x=o.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(c,0,0,o.width,o.height);return o.toDataURL('image/jpeg',.78)}
async function page(d,pg,w){if(!window.FFCatalog||!FFCatalog._renderPages)return null;
  const cs=await FFCatalog._renderPages(d,null,{scale:.22,page:pg||0});return cs&&cs[0]?shot(cs[0],w||190):null}
function cached(k,fn){if(TMC.has(k))return Promise.resolve(TMC.get(k));return queue(async()=>{if(TMC.has(k))return TMC.get(k);const v=await fn();if(v){TMC.set(k,v);tmSave()}return v})}
const QR_SVG=(()=>{let r='';const m=[[0,0],[14,0],[0,14]];m.forEach(([x,y])=>{r+=`<rect x="${x}" y="${y}" width="7" height="7" fill="none" stroke="#1d1a16" stroke-width="1.4"/><rect x="${x+2}" y="${y+2}" width="3" height="3" fill="#1d1a16"/>`});
  const b=[[9,1],[11,3],[9,5],[10,9],[12,10],[14,9],[17,10],[19,12],[9,12],[11,14],[9,16],[12,17],[10,19],[14,15],[16,14],[18,16],[20,18],[15,18],[17,20],[19,20],[13,12],[16,17]];
  b.forEach(([x,y])=>{r+=`<rect x="${x}" y="${y}" width="1.6" height="1.6" fill="#1d1a16"/>`});return `<svg viewBox="-.5 -.5 22 22">${r}</svg>`})();
function img(u,cls,st){return u?`<img class="${cls||''}" src="${esc(u)}" alt=""${st?` style="${st}"`:''}>`:''}
async function fillThumbs(){if(!ch||ch.hidden)return;
  const slots=[...ch.querySelectorAll('.tm[data-tm]')];if(!slots.length)return;
  const S=await src(),P=prefs(),TH=theme(),n=S.items.length,its=S.items.slice(0,8);
  const base={shop:S.shop||(S.own?'':''),sub:S.sub||'',items:its,layout:P.layout,count:P.count};
  const sgn=keyOf();tmKeyLast=sgn;
  const set=(k,h)=>{const el=ch&&ch.querySelector(`.tm[data-tm="${k}"]`);if(el)el.innerHTML=h};
  for(const el of slots){const k=el.dataset.tm;
    if(k==='cat'){const L3=[['grid',6],['cards',3],['list',8]];  /* v1.07: three different layouts, the classic list (most chosen) in front */
      Promise.all(L3.map(([l,c])=>cached('cat-'+l+'|'+sgn,()=>page(Object.assign({},base,{layout:l,count:c}),0))))
      .then(([g,cd,li])=>set('cat',img(g,'mk-p l3')+img(cd,'mk-p r3')+img(li,'mk-p f3')))}
    else if(k==='mag'){const mg=Object.assign({title:S.shop||'Menu'},S.mag||{},P.mag||{});
      cached('mag|'+sgn,()=>page(Object.assign({},base,{mag:mg,items:S.items.slice(0,9)}),0)).then(a=>set('mag',img(a,'mk-p c')+(pro()?'':'<span class="mk-lk">🔒 PREMIUM</span>')))}
    else if(k==='qr'){cached('qr|'+sgn,()=>page(Object.assign({},base,{layout:'list',count:6}),0,150)).then(a=>set('qr',`<span class="mk-ph">${img(a)}</span><span class="mk-cd"><b>${esc(S.shop||'MENU')}</b>${QR_SVG}${esc(tr('Σκανάρετε για το μενού'))}</span>`))}
    else if(k==='harm'){const u=S.items.slice(0,3).map(i=>i.url);
      set('harm',`<span class="mk-st"><span class="mk-lb" style="top:13px">${esc(tr('πριν'))}</span><span class="mk-lb" style="top:calc(50% + 4px)">${esc(tr('μετά'))}</span>${u.map(x=>img(x,'bf')).join('')}${u.map(x=>img(x)).join('')}</span>`)}
    else if(k==='hist'){const u=(own().slice(-3).map(i=>i.url));const v=u.length?u:(await demoData()).items.slice(5,8).map(i=>i.url);
      set('hist',v.map((x,i)=>`<span class="mk-pl" style="left:calc(50% - ${[78,29,-20][i]}px);transform:rotate(${[-9,1,8][i]}deg)">${img(x)}</span>`).join(''))}
    else if(k==='prem'){const D=await demoData(),pb={shop:D.shop,sub:D.sub,items:D.items.slice(0,9)};
      const T=[['blanc','fine','list',8],['noir','bistro','list',9],['blanc','med','grid',6],['noir','bar','list',10]];
      Promise.all(T.map(t=>cached('prem-'+t[1]+'|'+document.documentElement.lang,()=>page(Object.assign({},pb,{theme:t[0],tpl:t[1],layout:t[2],count:t[3]}),0,130))))
        .then(a=>set('prem',a.map((x,i)=>x?`<img class="mk-pr" src="${esc(x)}" alt="" style="left:calc(50% - ${[75,43,11,-21][i]}px);transform:rotate(${[-12,-4,4,12][i]}deg);z-index:${i}">`:'').join('')+(pro()?'':'<span class="mk-lk">🔒 PREMIUM</span>')))}
    else if(k==='demo'){const D=await demoData();set('demo',D.items.slice(0,3).map((x,i)=>img(x.url,'mk-dm',`right:${i*42}px;z-index:${3-i}`)).join(''))}
  }}
function keyOf(){const P=prefs(),TH=theme();return (menu().length?sig():'demo')+'|'+document.documentElement.lang+'|'+JSON.stringify([TH.theme,TH.color,TH.tpl,P.layout,P.count,P.shop,pro()])}
function tmTick(){if(!ch||ch.hidden||!window.FFCatalog)return;if(keyOf()!==tmKeyLast)fillThumbs()}
document.addEventListener('ff-theme',()=>{if(ch&&!ch.hidden)fillThumbs()});
setInterval(tmTick,1500);
window.FFMenuCh={version:VER,build:BUILD,open,close,render,get isOpen(){return !!(ch&&!ch.hidden)}};
})();
