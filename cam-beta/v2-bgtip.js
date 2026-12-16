/* Foodfoto Cam · «Για καθαρό ξεφόντισμα» card · v1.01 · build 20261217.0150 · by Lambros Kazan
   How to shoot when the background will be removed or replaced: white paper behind AND under the dish,
   30–50 cm from the wall, soft side light, nothing touching the plate, white plate → light grey/beige paper,
   whole plate in frame with a margin, steady phone. Shown once automatically the first time a background
   is chosen (per visit, until «Μην το ξαναδείξεις»), and always reachable via the small «?» links:
   in the Φόντο panel, and on the shoot screen when a background is already chosen (next dish). */
(()=>{
'use strict';
const A=window.FFApp;if(!A||window.FFBgTip)return;
const $=id=>document.getElementById(id);
const EN=()=>document.documentElement.lang==='en';
const LS='ffcam_bgtip_off';
const get=()=>{try{return localStorage.getItem(LS)==='1'}catch(e){return false}};
const set=v=>{try{v?localStorage.setItem(LS,'1'):localStorage.removeItem(LS)}catch(e){}};
const TX={
 el:{title:'Για καθαρό ξεφόντισμα',link:'Για καθαρό ξεφόντισμα',ok:'Εντάξει',off:'Μην το ξαναδείξεις',close:'Κλείσιμο',
  sub:'Αν θα αλλάξεις φόντο, φωτογράφισε έτσι:',
  why:'Γιατί: πιο καθαρές άκρες, χωρίς χρωματική απόχρωση, σκιά που ξεχωρίζει, και το ξεφόντισμα γίνεται πιο γρήγορα και πιο σωστά.',
  pts:[['paper','<b>Λευκό χαρτόνι πίσω ΚΑΙ κάτω</b> από το πιάτο, ή ένα ανοιχτόχρωμο, μονόχρωμο τραπέζι.'],
   ['gap','<b>30–50 εκ. από τον τοίχο</b>, για να μη «κολλάει» η σκιά στο φόντο.'],
   ['sun','<b>Μαλακό φως από το πλάι</b> (παράθυρο). Όχι φλας, όχι λάμπα από πάνω.'],
   ['solo','<b>Τίποτα να μην ακουμπά το πιάτο:</b> ποτήρια, μαχαιροπίρουνα και πετσέτες μακριά.'],
   ['plate','<b>Λευκό πιάτο;</b> Βάλε ανοιχτό γκρι ή μπεζ χαρτί, για να φαίνεται η άκρη του.'],
   ['frame','<b>Όλο το πιάτο μέσα στο κάδρο</b>, με λίγο περιθώριο γύρω του.'],
   ['steady','<b>Κράτα σταθερά το κινητό</b>: αγκώνες στο τραπέζι ή στήριγμα.']]},
 en:{title:'For a clean cut-out',link:'For a clean cut-out',ok:'OK',off:'Don’t show again',close:'Close',
  sub:'If you will change the background, shoot like this:',
  why:'Why: cleaner edges, no colour cast, a shadow that separates, and a faster, more accurate cut-out.',
  pts:[['paper','<b>White paper or board behind AND under</b> the dish, or a light, plain table.'],
   ['gap','<b>30–50 cm from the wall</b>, so the shadow doesn’t stick to the background.'],
   ['sun','<b>Soft side light</b> (a window). No flash, no lamp from above.'],
   ['solo','<b>Nothing touching the plate:</b> glasses, cutlery and napkins away.'],
   ['plate','<b>White plate?</b> Use light grey or beige paper so its rim shows.'],
   ['frame','<b>The whole plate in the frame</b>, with a little margin around it.'],
   ['steady','<b>Hold the phone steady</b>: elbows on the table or a support.']]}};
const t=()=>TX[EN()?'en':'el'];
const IC={
 paper:'<path d="M5 3h14v10H5z"/><path d="M3 21l2-8h14l2 8z"/><ellipse cx="12" cy="16.5" rx="4" ry="1.4"/>',
 gap:'<path d="M3 3v18"/><path d="M7 12h10M7 12l2.5-2.5M7 12l2.5 2.5M17 12l-2.5-2.5M17 12l-2.5 2.5"/><circle cx="20" cy="12" r="1.6"/>',
 sun:'<rect x="2.5" y="4" width="6" height="12" rx="1"/><path d="M5.5 4v12M2.5 10h6"/><path d="M10 8l6 3M10 12h7M10 16l6-3"/><ellipse cx="19" cy="18" rx="3" ry="1.3"/>',
 solo:'<ellipse cx="12" cy="13" rx="7" ry="3.2"/><path d="M3 5l18 14"/>',
 plate:'<rect x="2.5" y="6" width="19" height="13" rx="1.5" fill="currentColor" fill-opacity=".18"/><ellipse cx="12" cy="12.5" rx="6.5" ry="3.2"/><ellipse cx="12" cy="12.5" rx="3.8" ry="1.8"/>',
 frame:'<path d="M3 8V3h5M16 3h5v5M21 16v5h-5M8 21H3v-5"/><ellipse cx="12" cy="12" rx="5.5" ry="3"/>',
 steady:'<rect x="8" y="2.5" width="8" height="14" rx="1.8"/><path d="M6 21h12M12 16.5V21"/>'};
const svg=k=>`<svg viewBox="0 0 24 24" aria-hidden="true">${IC[k]}</svg>`;

const css=document.createElement('style');css.id='bgtCss';css.textContent=`
.bgt-ov{position:fixed;inset:0;z-index:92;background:rgba(5,4,3,.66);display:flex;align-items:flex-end;justify-content:center;padding:max(12px,env(safe-area-inset-top)) 0 0}
@media(min-width:640px){.bgt-ov{align-items:center}}
.bgt{position:relative;width:100%;max-width:520px;max-height:100%;overflow-y:auto;background:var(--card,#1c1a17);color:var(--ink,#f4efe6);border:1px solid #c9a86a;border-radius:22px 22px 0 0;
  padding:18px 18px calc(18px + env(safe-area-inset-bottom));font-family:Commissioner,Jost,system-ui,sans-serif}
@media(min-width:640px){.bgt{border-radius:22px}}
.bgt h2{margin:0 40px 4px 0;font:italic 500 23px/1.2 "Noto Serif Display","Playfair Display",Georgia,serif}
.bgt .sub{margin:0 0 12px;color:var(--mut,#a39a8c);font-size:14px}
.bgt ul{list-style:none;margin:0;padding:0;display:grid;gap:9px}
.bgt li{display:grid;grid-template-columns:34px 1fr;gap:10px;align-items:center;font-size:14.5px;line-height:1.4}
.bgt li svg{width:30px;height:30px;fill:none;stroke:#c9a86a;stroke-width:1.5;stroke-linecap:round;stroke-linejoin:round}
.bgt .why{margin:14px 0 14px;padding:10px 12px;border-radius:12px;background:rgba(201,168,106,.09);font-size:13.5px;line-height:1.45}
.bgt .bt{display:flex;gap:8px;flex-wrap:wrap}
.bgt .bt button{flex:1 1 140px;min-height:46px;border-radius:12px;border:1px solid var(--line,#302b25);background:var(--bg,#0f0e0d);color:inherit;font:inherit;font-size:15px;cursor:pointer}
.bgt .bt .ok{background:#c9a86a;color:#0f0e0d;border:0;font-weight:600}
.bgt .x{position:absolute;top:12px;right:12px;width:40px;height:40px;border-radius:50%;border:1px solid var(--line,#302b25);background:var(--bg,#0f0e0d);color:inherit;font-size:16px;cursor:pointer}
.bgt-q{display:inline-flex;align-items:center;gap:6px;min-height:34px;margin:2px 0 8px;padding:0 12px;border-radius:17px;border:1px solid #c9a86a;background:transparent;color:#c9a86a;font:600 13px Commissioner,system-ui,sans-serif;cursor:pointer}
.bgt-q b{display:inline-grid;place-items:center;width:18px;height:18px;border-radius:50%;background:#c9a86a;color:#0f0e0d;font-size:12px}
#bgtShoot{display:flex;justify-content:center}#bgtShoot[hidden]{display:none}
`;
document.head.appendChild(css);

let ov=null,opener=null;
function show(auto){if(ov)return;const x=t();opener=document.activeElement;
  ov=document.createElement('div');ov.className='bgt-ov';ov.id='bgtOv';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','bgtT');
  ov.innerHTML=`<div class="bgt"><button type="button" class="x" aria-label="${x.close}">✕</button><h2 id="bgtT">${x.title}</h2><p class="sub">${x.sub}</p>
    <ul>${x.pts.map(p=>`<li>${svg(p[0])}<span>${p[1]}</span></li>`).join('')}</ul><p class="why">${x.why}</p>
    <div class="bt"><button type="button" class="ok">${x.ok}</button>${auto?`<button type="button" class="off">${x.off}</button>`:''}</div></div>`;
  ov.addEventListener('click',e=>{if(e.target===ov||e.target.closest('.x,.ok'))hide();else if(e.target.closest('.off')){set(true);hide()}});
  document.body.appendChild(ov);setTimeout(()=>{const o=ov&&ov.querySelector('.ok');if(o)try{o.focus({preventScroll:true})}catch(e){}},40);
  try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:'cam-bgtip'+(auto?'-auto':''),title:'bgtip',event:true})}catch(e){}}
function hide(){if(!ov)return;ov.remove();ov=null;if(opener&&opener.focus&&opener.isConnected)try{opener.focus({preventScroll:true})}catch(e){}}
addEventListener('keydown',e=>{if(e.key==='Escape'&&ov){e.stopImmediatePropagation();e.preventDefault();hide()}},true);

/* first time a background is chosen in this visit (until «Μην το ξαναδείξεις») */
let shownAuto=false;
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#bgs button[data-k]');if(!b)return;
  const k=b.dataset.k;if(!k||k==='none'||shownAuto||get())return;shownAuto=true;setTimeout(()=>show(true),350)});

/* «?» links: in the Φόντο panel, and on the shoot screen once a background is in use (next dish keeps it) */
function q(id){const b=document.createElement('button');b.type='button';b.className='bgt-q';b.id=id;b.innerHTML='<b>?</b><span></span>';b.addEventListener('click',()=>show(false));return b}
function mount(){
  const x=t();
  if(!$('bgtQ')){const tip=$('bgTip');if(tip)tip.before(q('bgtQ'))}
  if(!$('bgtShoot')){const anchor=$('tip')||$('dishes');if(anchor){const w=document.createElement('div');w.id='bgtShoot';w.hidden=true;w.appendChild(q('bgtQ2'));anchor.after(w)}}
  ['bgtQ','bgtQ2'].forEach(id=>{const b=$(id);if(b){const s=b.querySelector('span');if(s.textContent!==x.link)s.textContent=x.link}});
  const w=$('bgtShoot');if(w){const on=!!(A.S&&A.S.bg&&A.S.bg!=='none');if(w.hidden===on)w.hidden=!on}}
mount();setInterval(mount,1000);
window.FFBgTip={version:'1.01',show:()=>show(false),reset:()=>set(false)};
})();
