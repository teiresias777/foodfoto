/* Foodfoto Cam · Pro tools: platform presets, brand kit, photo score · v1.04 · build 20261210.0300 · by Lambros Kazan
   v1.04: the brand kit also keeps the shadow (strength + light direction) and applies it after the background.
   Load at the end of <body>, after the inline app script, v2-skin.css, v2-ui.js and i18n.js:
     <link rel="stylesheet" href="v2-pro.css?v=101"><script src="v2-pro.js?v=101"></script>
   The app's state (S, RAT, LOOKS, L …) lives in a block scope and is not reachable from here, so this
   file drives the app only through its DOM controls (#ratios, #looks, #bgs, sliders, #fillB, #fLogo …)
   and the few app functions that are global (pickBg, loadTex, maskBox). Nothing in the app is replaced. */
(()=>{
'use strict';
if(window.FFPro)return;
const $=id=>document.getElementById(id);
const VER='1.04';

/* ---------- i18n: Greek source → English (added to i18n.js's dictionary at runtime) ---------- */
const T={
 'Για πλατφόρμα':'For platform',
 'Ένα πάτημα: κάδρο και μέγεθος για κάθε πλατφόρμα.':'One tap: frame and size for each platform.',
 'Προτεινόμενο':'Suggested',
 'Προτεινόμενες ρυθμίσεις, όχι επίσημες προδιαγραφές των πλατφορμών. Έλεγξε τις οδηγίες κάθε πλατφόρμας.':'Suggested settings, not official platform specs. Check each platform’s own guidelines.',
 'Κατάλογος / Μενού':'Catalogue / Menu','Banner ιστοσελίδας':'Website banner',
 'Delivery':'Delivery','Feed':'Feed','Stories / Reels':'Stories / Reels','Μενού / QR':'Menu / QR','Ιστοσελίδα':'Website',
 'Τετράγωνο, το πιάτο γεμίζει το κάδρο.':'Square, the dish fills the frame.',
 'Οριζόντιο 4:3, το πιάτο στο κέντρο.':'Landscape 4:3, dish centred.',
 'Κάθετο 4:5 στα 1080×1350, κοντινό.':'Portrait 4:5 at 1080×1350, close-up.',
 'Κάθετο 9:16 στα 1080×1920, για Stories και Reels.':'Portrait 9:16 at 1080×1920, for Stories and Reels.',
 'Τετράγωνο, ίδιο κάδρο για όλα τα πιάτα.':'Square, the same frame for every dish.',
 'Φαρδύ 16:9 στα 1920×1080, όλη η σκηνή.':'Wide 16:9 at 1920×1080, the whole scene.',
 'Κάθετο 9:16':'Portrait 9:16','Stories, Reels, TikTok':'Stories, Reels, TikTok',
 /* brand kit */
 'Το κατάστημά μου':'My shop',
 'Brand kit: αποθήκευσέ το μία φορά και μπαίνει σε κάθε νέα φωτογραφία.':'Brand kit: save it once and it goes on every new photo.',
 'Όνομα καταστήματος':'Shop name','π.χ. Ταβέρνα Ο Μάνος':'e.g. Manos Taverna',
 'Φόντο':'Background','Σκιά':'Shadow','Χωρίς σκιά':'No shadow','Στυλ':'Style','Κάδρο':'Frame','Λογότυπο':'Logo',
 'Δεν έχει οριστεί':'Not set','Οι τωρινές ρυθμίσεις':'Current settings','Χωρίς αλλαγή':'No change','Το στυλ μου':'My style','Με λογότυπο':'With logo','Χωρίς λογότυπο':'No logo',
 'Αυτόματα σε κάθε νέα φωτογραφία':'Automatically on every new photo',
 'Αποθήκευση τωρινών ρυθμίσεων':'Save current settings','Εφαρμογή τώρα':'Apply now',
 'Εξαγωγή':'Export','Εισαγωγή':'Import','Διαγραφή':'Delete',
 'Αποθηκεύτηκε. Από την επόμενη φωτογραφία μπαίνει αυτόματα.':'Saved. From the next photo it goes on automatically.',
 'Αποθηκεύτηκε και στο «Το στυλ μου».':'Also saved as “My style”.',
 'Το brand kit διαγράφηκε.':'Brand kit deleted.',
 'Το brand kit φορτώθηκε.':'Brand kit loaded.',
 'Αυτό το αρχείο δεν είναι brand kit του Foodfoto Cam.':'This file is not a Foodfoto Cam brand kit.',
 'Άνοιξε πρώτα μια φωτογραφία.':'Open a photo first.',
 'Εφαρμόστηκε το brand kit':'Brand kit applied','Αναίρεση':'Undo','Κλείσιμο':'Close',
 'Το brand kit αναιρέθηκε':'Brand kit undone',
 /* photo score */
 'Βαθμολογία φωτογραφίας':'Photo score',
 'Πάτα μια συμβουλή για να εφαρμοστεί.':'Tap a tip to apply it.',
 'Φως':'Light','Ευκρίνεια':'Sharpness','Χρώμα':'Colour','Ζωντάνια':'Vibrance',
 'Εξαιρετική':'Excellent','Καλή':'Good','Θέλει δουλειά':'Needs work',
 'Λίγο πιο φωτεινή':'A little brighter','Λίγο πιο σκοτεινή':'A little darker',
 'Μάζεψε τα καμένα λευκά':'Recover blown highlights','Άνοιξε τις σκιές':'Open up the shadows',
 'Πιο ψυχρή απόχρωση':'Cooler white balance','Πιο ζεστή απόχρωση':'Warmer white balance',
 'Διόρθωσε την απόχρωση':'Fix the colour cast',
 'Πιο ζωντανά χρώματα':'More vivid colours','Λιγότερο έντονα χρώματα':'Less intense colours',
 'Περισσότερη υφή στο φαγητό':'More food texture',
 'Θολή λήψη: ξανατράβηξε με σταθερά χέρια':'Blurry shot: retake with steady hands',
 'Λιγότερη μεγέθυνση για πιο καθαρή εικόνα':'Less zoom for a sharper image',
 'Πιο κοντά στο πιάτο':'Closer to the dish','Γέμισε το κάδρο με το πιάτο':'Fill the frame with the dish',
 'Άφησε λίγο χώρο γύρω από το πιάτο':'Leave a little space around the dish',
 'Αυτόματη διόρθωση':'Auto fix',
 'Τέλεια! Δεν χρειάζεται κάτι άλλο.':'Perfect! Nothing else needed.'
};
const I18=window.FFI18N;
if(I18&&I18.DICT)for(const k in T)if(!Object.prototype.hasOwnProperty.call(I18.DICT,k))I18.DICT[k]=T[k];
const EN=()=>document.documentElement.lang==='en';
const tr=s=>EN()&&T[s]?T[s]:s;

/* ---------- small helpers ---------- */
const fire=(el,ev)=>{if(el)el.dispatchEvent(new Event(ev,{bubbles:true}))};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function waitFor(fn,ms){const t0=Date.now();while(Date.now()-t0<ms){try{if(fn())return true}catch(e){}await sleep(80)}return false}
const sval=id=>{const r=$('r_'+id);return r?+r.value:0};
function setSlider(id,v){const r=$('r_'+id);if(!r)return;const mn=+r.min,mx=+r.max;r.value=Math.max(mn,Math.min(mx,Math.round(v)));fire(r,'input')}
const pressedKey=(box,attr)=>{const b=document.querySelector(`#${box} [aria-pressed="true"]`);return b?b.dataset[attr]:null};
const curRatio=()=>pressedKey('ratios','r')||'1:1';
const hasPhoto=()=>!!($('s2')&&!$('s2').hidden&&window.outC&&outC.width>1);
const hasLogo=()=>!!($('logoX')&&!$('logoX').hidden);
const mBox=()=>{try{return typeof maskBox==='function'?maskBox():null}catch(e){return null}};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const css=(t,a={})=>{const e=document.createElement(t);for(const k in a)k==='html'?e.innerHTML=a[k]:k==='text'?e.textContent=a[k]:e.setAttribute(k,a[k]);return e};

/* extra ratio: 9:16 (the app's #ratios click handler and exportImg work from the data-r string) */
function ensureRatio(k){const box=$('ratios');if(!box||box.querySelector(`[data-r="${k}"]`))return;
  if(k==='9:16')box.insertAdjacentHTML('beforeend','<button data-r="9:16" aria-pressed="false"><b>Κάθετο 9:16</b><small>Stories, Reels, TikTok</small></button>')}
function clickRatio(k){ensureRatio(k);const b=document.querySelector(`#ratios button[data-r="${k}"]`);if(b&&b.getAttribute('aria-pressed')!=='true')b.click()}
ensureRatio('9:16');

/* =====================================================================
   (5) PLATFORM PRESETS
   ===================================================================== */
const PRE=[
 {k:'wolt',n:'Wolt',tag:'Delivery',r:'1:1',w:1200,h:1200,fill:true,d:'Τετράγωνο, το πιάτο γεμίζει το κάδρο.'},
 {k:'efood',n:'efood',tag:'Delivery',r:'4:3',w:1600,h:1200,fill:true,d:'Οριζόντιο 4:3, το πιάτο στο κέντρο.'},
 {k:'ig',n:'Instagram',tag:'Feed',r:'4:5',w:1080,h:1350,fill:true,d:'Κάθετο 4:5 στα 1080×1350, κοντινό.'},
 {k:'story',n:'Instagram Story',tag:'Stories / Reels',r:'9:16',w:1080,h:1920,fill:true,d:'Κάθετο 9:16 στα 1080×1920, για Stories και Reels.'},
 {k:'menu',n:'Κατάλογος / Μενού',tag:'Μενού / QR',r:'1:1',w:1500,h:1500,fill:true,d:'Τετράγωνο, ίδιο κάδρο για όλα τα πιάτα.'},
 {k:'web',n:'Banner ιστοσελίδας',tag:'Ιστοσελίδα',r:'16:9',w:1920,h:1080,fill:false,d:'Φαρδύ 16:9 στα 1920×1080, όλη η σκηνή.'}
];
const preOf=k=>PRE.find(p=>p.k===k)||null;
let active=null,want=null,pSeq=0;
const glyph=r=>{const [a,b]=r.split(':').map(Number),s=26/Math.max(a,b),w=a*s,h=b*s;
  return `<svg class="ffp-gl" viewBox="0 0 30 30" aria-hidden="true"><rect x="${(15-w/2).toFixed(1)}" y="${(15-h/2).toFixed(1)}" width="${w.toFixed(1)}" height="${h.toFixed(1)}" rx="3"/><circle cx="15" cy="15" r="${(Math.min(w,h)*.28).toFixed(1)}"/></svg>`};
let preBox=null;
function mountPresets(){const rt=$('ratios');if(!rt||$('ffpPre'))return;
  preBox=css('div',{id:'ffpPre',class:'ffp-pre'});
  preBox.innerHTML=`<div class="ffp-h"><b>Για πλατφόρμα</b><span>Ένα πάτημα: κάδρο και μέγεθος για κάθε πλατφόρμα.</span></div>
   <div class="ffp-cards" role="group" aria-label="Για πλατφόρμα">${PRE.map(p=>`<button type="button" class="ffp-card" data-p="${p.k}" aria-pressed="false">${glyph(p.r)}<b>${esc(p.n)}</b><span class="ffp-tag">${esc(p.tag)}</span><small><span>${p.r}</span> · <span>${p.w}×${p.h}</span></small></button>`).join('')}</div>
   <p class="ffp-note" id="ffpNote" hidden><b>Προτεινόμενο</b> <span id="ffpNoteT"></span></p>
   <p class="ffp-fine">Προτεινόμενες ρυθμίσεις, όχι επίσημες προδιαγραφές των πλατφορμών. Έλεγξε τις οδηγίες κάθε πλατφόρμας.</p>`;
  rt.before(preBox);
  preBox.querySelector('.ffp-cards').addEventListener('click',e=>{const b=e.target.closest('.ffp-card');if(!b)return;applyPreset(preOf(b.dataset.p))})}
function presetUi(){if(!preBox)return;preBox.querySelectorAll('.ffp-card').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===active));
  const p=preOf(active),n=$('ffpNote');if(n){n.hidden=!p;if(p)$('ffpNoteT').textContent=p.d}}
async function applyPreset(p,o={}){if(!p)return;const my=++pSeq;
  active=p.k;want={r:p.r,w:p.w,h:p.h};presetUi();
  if(!hasPhoto())return;
  clickRatio(p.r);
  if(p.fill){const zn=$('zoomNote');if(zn)zn.textContent='';const fb=$('fillB');if(fb){fb.click();await waitFor(()=>{const t=zn?zn.textContent.trim():'x';return t&&!/…$/.test(t)},12000)}}
  else{const zr=$('zoomReset');if(zr)zr.click()}
  if(my!==pSeq)return;
  /* presets set frame and size only: light and colour stay as the user set them */
  try{if(typeof track==='function')track('preset-'+p.k)}catch(e){}
}
/* a hand-picked ratio ends the preset (its exact size no longer applies) */
document.addEventListener('click',e=>{if(e.isTrusted&&e.target.closest&&e.target.closest('#ratios button')){active=null;want=null;presetUi()}},true);

/* exact output size: the app sizes the export itself (only 4:5 is exact), so when a preset is on,
   the finished #fin image is resampled to the preset's pixel size. Downloads, share and the menu use #fin. */
let mine='';
function exactSize(){const fin=$('fin');if(!fin)return;const s=fin.getAttribute('src')||'';
  if(!s||s===mine||!want||curRatio()!==want.r)return;
  const im=new Image();im.onload=()=>{if((fin.getAttribute('src')||'')!==s||!want)return;
    if(im.naturalWidth===want.w&&im.naturalHeight===want.h)return;
    const c=document.createElement('canvas');c.width=want.w;c.height=want.h;const x=c.getContext('2d');x.imageSmoothingQuality='high';
    /* step down in halves for large reductions: cleaner than one big jump */
    let src=im,sw=im.naturalWidth,sh=im.naturalHeight;
    while(sw/2>want.w*1.05&&sh/2>want.h*1.05){const t=document.createElement('canvas');t.width=Math.round(sw/2);t.height=Math.round(sh/2);
      const tx=t.getContext('2d');tx.imageSmoothingQuality='high';tx.drawImage(src,0,0,t.width,t.height);src=t;sw=t.width;sh=t.height}
    x.drawImage(src,0,0,want.w,want.h);
    mine=s.startsWith('data:image/png')?c.toDataURL('image/png'):c.toDataURL('image/jpeg',.9);fin.src=mine};
  im.src=s}

/* =====================================================================
   (6) BRAND KIT «Το κατάστημά μου»
   ===================================================================== */
const KEY='ffcam_brand';
const rd=()=>{try{const k=JSON.parse(localStorage.getItem(KEY)||'null');return k&&k.ffcam==='brand'?k:null}catch(e){return null}};
const wr=k=>{try{if(k)localStorage.setItem(KEY,JSON.stringify(k));else localStorage.removeItem(KEY);return true}catch(e){return false}};
let kit=rd(),kitCard=null;const draft={use:{bg:true,style:true,preset:true,logo:true,shd:true},auto:true};
/* shadow (v1.04): strength from #r_shd, direction from the pressed #shdDir chip (fallback: the app's S.shd / S.sdir) */
const APP=()=>window.FFApp&&window.FFApp.S;
function curShd(){const r=$('r_shd');let v=r?+r.value:(APP()&&APP().shd!=null?+APP().shd:null);
  let d=pressedKey('shdDir','d')||(APP()&&APP().sdir)||null;return v==null||isNaN(v)?null:{v,d}}
const dirName=d=>{const b=d&&document.querySelector(`#shdDir [data-d="${d}"]`);return b?b.textContent.trim():''};
const shdTxt=s=>!s?null:s.v<=0?tr('Χωρίς σκιά'):s.v+(dirName(s.d)?' · '+dirName(s.d):'');
async function setShd(s){if(!s||s.v==null)return;
  if(sval('shd')!==+s.v)setSlider('shd',s.v);
  if(s.d){const c=document.querySelector(`#shdDir [data-d="${s.d}"]`);if(c&&c.getAttribute('aria-pressed')!=='true')c.click()}}
function capture(){
  const bgB=document.querySelector('#bgs button[aria-pressed="true"]');let bg=bgB?bgB.dataset.k:'none',bgName=bgB?bgB.textContent.trim():'';
  let hue=null,lit=null;
  if(!bgB&&$('r_hue')&&$('edgeRow')&&!$('edgeRow').hidden){bg='pick';hue=sval('hue');lit=sval('lit');bgName=tr('Χρώμα')}
  if(bg==='custom'){bg='none';bgName=''}
  /* reuse «Το στυλ μου»: save the current look there and keep a copy in the kit */
  let style=null;const ss=$('stySave');if(ss&&hasPhoto()){ss.click();try{style=JSON.parse(localStorage.getItem('ffcam_style')||'null')}catch(e){}}
  if(style&&style.bg==='custom')style.bg='none';
  const lkB=document.querySelector('#looks [aria-pressed="true"]');
  let logo=null;try{logo=JSON.parse(localStorage.getItem('ffcam_logo')||'null')}catch(e){}
  const old=kit||{};
  return{ffcam:'brand',v:1,app:'Foodfoto Cam',saved:new Date().toISOString(),
    name:($('ffpName')&&$('ffpName').value.trim())||old.name||'',auto:kit?old.auto!==false:draft.auto,
    use:Object.assign({bg:true,style:true,preset:true,logo:true,shd:true},kit?(old.use||{}):draft.use),shd:curShd(),
    bg,bgName,hue,lit,style,look:lkB?lkB.dataset.l:null,lookName:lkB?lkB.textContent.trim():'',preset:active||null,ratio:curRatio(),logo}}
function kitUi(){if(!kitCard)return;const k=kit;
  $('ffpName').value=k?k.name||'':$('ffpName').value;
  const pr=k&&preOf(k.preset);
  /* before the first save, show what «Αποθήκευση» would keep right now, and let the user pick */
  const bgB=document.querySelector('#bgs button[aria-pressed="true"]'),lkB=document.querySelector('#looks [aria-pressed="true"]'),apr=preOf(active);
  const now={bg:bgB?(bgB.dataset.k==='none'?tr('Χωρίς αλλαγή'):bgB.textContent.trim()):tr('Χωρίς αλλαγή'),
    style:lkB?tr('Το στυλ μου')+' · '+lkB.textContent.trim():tr('Οι τωρινές ρυθμίσεις'),
    preset:apr?tr(apr.n)+' · '+apr.w+'×'+apr.h:(curRatio()||'—'),
    logo:hasLogo()?tr('Με λογότυπο'):tr('Χωρίς λογότυπο'),shd:shdTxt(curShd())};
  const vals=!k?now:{bg:k?(k.bg==='none'?tr('Χωρίς αλλαγή'):k.bgName||k.bg):null,
    style:k?(k.style?(k.lookName?tr('Το στυλ μου')+' · '+k.lookName:tr('Το στυλ μου')):k.lookName||null):null,
    preset:k?(pr?tr(pr.n)+' · '+pr.w+'×'+pr.h:k.ratio||null):null,
    logo:k?(k.logo&&k.logo.src?tr('Με λογότυπο'):tr('Χωρίς λογότυπο')):null,shd:k?shdTxt(k.shd):null};
  kitCard.querySelectorAll('.ffp-row').forEach(r=>{const f=r.dataset.f,cb=r.querySelector('input'),v=r.querySelector('.ffp-v');
    v.textContent=vals[f]||tr('Δεν έχει οριστεί');cb.checked=k?!!(k.use&&k.use[f]!==false):draft.use[f]!==false;cb.disabled=false;r.classList.toggle('draft',!k)});
  const lg=kitCard.querySelector('.ffp-lg');if(lg){lg.innerHTML='';if(k&&k.logo&&k.logo.src){const im=new Image();im.alt='';im.src=k.logo.src;lg.appendChild(im)}}
  $('ffpAuto').checked=k?k.auto!==false:draft.auto;$('ffpAuto').disabled=false;
  ['ffpApply','ffpExp','ffpDel'].forEach(id=>$(id).disabled=!k);
  kitCard.classList.toggle('on',!!k);
  const t=kitCard.querySelector('.ffp-kname');t.textContent=k&&k.name?k.name:'';t.hidden=!(k&&k.name)}
function msg(t){const m=$('ffpMsg');if(m)m.textContent=t||''}
function mountKit(){if($('ffpKit'))return;const anchor=$('logoOpts')||$('ratios');if(!anchor)return;
  kitCard=css('div',{id:'ffpKit',class:'ffp-kit'});
  const row=(f,n)=>`<label class="ffp-row" data-f="${f}"><input type="checkbox"><span class="ffp-n">${n}</span><span class="ffp-v"></span></label>`;
  kitCard.innerHTML=`<div class="ffp-kh"><svg class="ffp-ki" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9l1.6-5h14.8L21 9"/><path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/><path d="M5 11.5V20h14v-8.5"/><path d="M10 20v-5h4v5"/></svg>
    <div><b>Το κατάστημά μου</b><span class="ffp-kname" hidden></span><small>Brand kit: αποθήκευσέ το μία φορά και μπαίνει σε κάθε νέα φωτογραφία.</small></div><span class="ffp-lg"></span></div>
   <label for="ffpName" class="ffp-lbl">Όνομα καταστήματος</label><input type="text" id="ffpName" placeholder="π.χ. Ταβέρνα Ο Μάνος" maxlength="60" autocomplete="organization">
   <div class="ffp-rows">${row('bg','Φόντο')}${row('shd','Σκιά')}${row('style','Στυλ')}${row('preset','Κάδρο')}${row('logo','Λογότυπο')}</div>
   <label class="pngopt ffp-auto"><input type="checkbox" id="ffpAuto"><span>Αυτόματα σε κάθε νέα φωτογραφία</span></label>
   <div class="row"><button type="button" class="btnR" id="ffpSave">Αποθήκευση τωρινών ρυθμίσεων</button><button type="button" id="ffpApply">Εφαρμογή τώρα</button></div>
   <div class="row ffp-io"><button type="button" class="mini" id="ffpExp">Εξαγωγή</button><label class="mini ffp-imp">Εισαγωγή<input type="file" accept="application/json,.json" id="ffpImp"></label><button type="button" class="mini" id="ffpDel">Διαγραφή</button></div>
   <p class="honest ffp-msg" id="ffpMsg" aria-live="polite"></p>`;
  anchor.after(kitCard);
  $('ffpSave').addEventListener('click',()=>{if(!hasPhoto()){msg('Άνοιξε πρώτα μια φωτογραφία.');return}kit=capture();wr(kit);kitUi();
    msg('Αποθηκεύτηκε. Από την επόμενη φωτογραφία μπαίνει αυτόματα.');try{track('brand-save')}catch(e){}});
  $('ffpApply').addEventListener('click',()=>{if(!kit)return;if(!hasPhoto()){msg('Άνοιξε πρώτα μια φωτογραφία.');return}applyKit(true)});
  $('ffpName').addEventListener('change',()=>{if(kit){kit.name=$('ffpName').value.trim();wr(kit);kitUi()}});
  $('ffpAuto').addEventListener('change',e=>{if(kit){kit.auto=e.target.checked;wr(kit)}else draft.auto=e.target.checked});
  kitCard.querySelector('.ffp-rows').addEventListener('change',e=>{const r=e.target.closest('.ffp-row');if(!r)return;if(!kit){draft.use[r.dataset.f]=e.target.checked;return}kit.use=kit.use||{};kit.use[r.dataset.f]=e.target.checked;wr(kit)});
  $('ffpDel').addEventListener('click',()=>{kit=null;wr(null);kitUi();msg('Το brand kit διαγράφηκε.')});
  $('ffpExp').addEventListener('click',()=>{if(!kit)return;const n=(kit.name||'foodfoto').trim().replace(/[^\p{L}\p{N}]+/gu,'-')||'foodfoto';
    const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify(kit,null,1)],{type:'application/json'}));a.download=n+'_brand-kit.json';
    document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),4000)});
  $('ffpImp').addEventListener('change',async e=>{const f=e.target.files[0];e.target.value='';if(!f)return;
    try{const k=JSON.parse(await f.text());if(!k||k.ffcam!=='brand')throw 0;
      if(k.logo&&!(typeof k.logo.src==='string'&&k.logo.src.startsWith('data:image/')))k.logo=null;
      kit=k;wr(kit);if(k.style)try{localStorage.setItem('ffcam_style',JSON.stringify(k.style))}catch(_){}
      kitUi();msg('Το brand kit φορτώθηκε.')}catch(err){msg('Αυτό το αρχείο δεν είναι brand kit του Foodfoto Cam.')}});
  kitUi();setInterval(()=>{if(!kit&&kitCard&&kitCard.isConnected)kitUi()},1200)}

/* apply: background → style → frame preset → logo; every step goes through the app's own controls */
async function setBg(k){
  if(!k||k==='none')return;
  if(k==='pick'&&kit.hue!=null){const h=$('r_hue'),l=$('r_lit');if(h&&l){l.value=kit.lit;fire(l,'input');h.value=kit.hue;fire(h,'input')}return}
  if(k==='custom')return;
  try{if(typeof loadTex==='function'&&!/^(white|cream|sand|grey|sage|dusty|rose|navy|charcoal|black)$/.test(k))await loadTex(k)}catch(e){return}
  if(typeof pickBg==='function')pickBg(k)}
async function setLogo(lg){if(!lg||!lg.src)return false;let added=false;
  if(!hasLogo()){try{const bl=await (await fetch(lg.src)).blob(),f=new File([bl],'logo.png',{type:bl.type||'image/png'}),dt=new DataTransfer();dt.items.add(f);
      const inp=$('fLogo');inp.files=dt.files;fire(inp,'change');added=await waitFor(hasLogo,3000)}catch(e){return false}}
  const c=document.querySelector(`#corners [data-c="${lg.pos}"]`);if(c&&c.getAttribute('aria-pressed')!=='true')c.click();
  if(lg.size&&sval('lsz')!==+lg.size)setSlider('lsz',lg.size);if(lg.op&&sval('lop')!==+lg.op)setSlider('lop',lg.op);
  return added}
let applying=false,undoState=null;
async function applyKit(manual){if(!kit||applying||!hasPhoto())return;const u=kit.use||{};applying=true;
  undoState={ratio:curRatio(),preset:active,want,logoHad:hasLogo(),shd:curShd(),adj:['exp','con','hi','sh','temp','vib','ftx','fvib'].map(k=>[k,sval(k)])};
  try{
    const st=u.style!==false?kit.style:null;
    if(u.bg!==false&&kit.bg&&kit.bg!=='none'){await setBg(kit.bg);await waitFor(mBox,8000)}
    if(u.shd!==false&&kit.shd)await setShd(kit.shd);
    if(st){if(st.view){const v=document.querySelector(`#views [data-v="${st.view}"]`);if(v&&v.getAttribute('aria-pressed')!=='true')v.click()}
      const A=st.adj||{};['exp','con','hi','sh','temp','vib','fvib','ftx'].forEach(k=>{const v=Math.round((A[k]||0)*100);if(sval(k)!==v)setSlider(k,v)});
      if(st.edge!=null&&sval('edge')!==st.edge)setSlider('edge',st.edge);
      if((A.ftx||A.fvib))await waitFor(mBox,8000)}
    else if(u.style!==false&&kit.look){const b=document.querySelector(`#looks [data-l="${kit.look}"]`);if(b)b.click()}
    const p=u.preset!==false&&preOf(kit.preset);
    if(p)await applyPreset(p,{look:!(st||kit.look)});
    else if(u.preset!==false&&kit.ratio)clickRatio(kit.ratio);
    if(u.logo!==false&&kit.logo)undoState.logoAdded=await setLogo(kit.logo);
    toast(manual);
  }finally{applying=false}}
function undoKit(){const s=undoState;if(!s)return;undoState=null;
  const rb=$('resetB');if(rb)rb.click();
  s.adj.forEach(([k,v])=>{if(sval(k)!==v)setSlider(k,v)});
  if(s.shd)setShd(s.shd);
  active=s.preset;want=s.want;presetUi();clickRatio(s.ratio);const zr=$('zoomReset');if(zr)zr.click();
  if(s.logoAdded&&!s.logoHad&&$('logoX'))$('logoX').click();
  toast(false,'Το brand kit αναιρέθηκε')}

/* toast */
let tEl=null,tT=0;
function toast(manual,text){if(!tEl){tEl=css('div',{class:'ffp-toast',role:'status'});document.body.appendChild(tEl)}
  const undo=!text&&undoState;
  tEl.innerHTML=`<span class="ffp-tic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg></span><span class="ffp-tt">${esc(text||'Εφαρμόστηκε το brand kit')}</span>${undo?'<button type="button" class="ffp-tu">Αναίρεση</button>':''}<button type="button" class="ffp-tx" aria-label="Κλείσιμο">✕</button>`;
  tEl.querySelector('.ffp-tx').onclick=()=>tEl.classList.remove('show');
  const ub=tEl.querySelector('.ffp-tu');if(ub)ub.onclick=()=>{tEl.classList.remove('show');undoKit()};
  requestAnimationFrame(()=>tEl.classList.add('show'));clearTimeout(tT);tT=setTimeout(()=>tEl&&tEl.classList.remove('show'),text?2600:7000)}

/* new photo → brand kit. load() redraws #prev, so its size attributes change on every new photo.
   «Επόμενο πιάτο» (keeps the previous style) and batch import (applies its own style) are left alone. */
let skipNext=false,batching=false,lT=0;
document.addEventListener('click',e=>{if(e.target.closest&&e.target.closest('#nextB'))skipNext=true},true);
document.addEventListener('change',e=>{if(e.target&&e.target.id==='fMulti'&&e.target.files&&e.target.files.length)batching=true},true);
function onNewPhoto(){active=null;want=null;presetUi();undoState=null;scoreSoon(400);
  if(skipNext){skipNext=false;return}if(batching||!kit||kit.auto===false)return;
  clearTimeout(lT);lT=setTimeout(()=>applyKit(false),120)}
const prevC=$('prev');if(prevC)new MutationObserver(onNewPhoto).observe(prevC,{attributes:true,attributeFilter:['width','height']});
const bst=$('batchSt');if(bst)new MutationObserver(()=>{if(batching&&!/…\s*$/.test(bst.textContent))batching=false}).observe(bst,{childList:true,characterData:true,subtree:true});

/* =====================================================================
   (7) PHOTO SCORE 0–100
   ===================================================================== */
const W8={exp:30,sharp:25,col:15,sat:10,frame:20};
const NAMES={exp:'Φως',sharp:'Ευκρίνεια',col:'Χρώμα',sat:'Ζωντάνια',frame:'Κάδρο'};
const cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v));
const sc=document.createElement('canvas'),sx=sc.getContext('2d',{willReadFrequently:true});
function measure(){
  const fin=$('fin');let src=null,w=0,h=0;
  if(fin&&fin.complete&&fin.naturalWidth){src=fin;w=fin.naturalWidth;h=fin.naturalHeight}
  else if(window.outC&&outC.width>1){src=outC;w=outC.width;h=outC.height}
  if(!src)return null;
  /* tone and colour: whole frame at ≤256 px */
  const k=Math.min(1,256/Math.max(w,h)),tw=Math.max(8,Math.round(w*k)),th=Math.max(8,Math.round(h*k));
  sc.width=tw;sc.height=th;sx.drawImage(src,0,0,tw,th);const d=sx.getImageData(0,0,tw,th).data,n=tw*th;
  /* white balance is judged on the near-neutral pixels (plate, cloth, paper): the food's own colour is not a cast */
  let r=0,g=0,b=0,Y=0,hi=0,lo=0,sat=0,nr=0,ng=0,nb=0,nn=0;
  for(let i=0;i<d.length;i+=4){const R=d[i],G=d[i+1],B=d[i+2],y=.299*R+.587*G+.114*B;r+=R;g+=G;b+=B;Y+=y;if(y>250)hi++;if(y<8)lo++;
    const mx=Math.max(R,G,B),mn=Math.min(R,G,B),st=mx?(mx-mn)/mx:0;sat+=st;
    if(st<.2&&y>60&&y<245){nr+=R;ng+=G;nb+=B;nn++}}
  r/=n;g/=n;b/=n;Y/=n*255;
  const neu=nn/n>=.03,cr=neu?nr:r,cg=neu?ng:g,cb=neu?nb:b;
  /* sharpness: variance of the Laplacian on the centre of the frame (where the dish is), ≤256 px */
  const cw=w*.6,ch=h*.6,k2=Math.min(1,256/Math.max(cw,ch)),sw=Math.max(8,Math.round(cw*k2)),shh=Math.max(8,Math.round(ch*k2));
  sc.width=sw;sc.height=shh;sx.drawImage(src,w*.2,h*.2,cw,ch,0,0,sw,shh);const q=sx.getImageData(0,0,sw,shh).data,gy=new Float32Array(sw*shh);
  for(let i=0;i<sw*shh;i++)gy[i]=.299*q[i*4]+.587*q[i*4+1]+.114*q[i*4+2];
  let s1=0,s2=0,m=0;for(let y=1;y<shh-1;y++)for(let x=1;x<sw-1;x++){const i=y*sw+x,l=4*gy[i]-gy[i-1]-gy[i+1]-gy[i-sw]-gy[i+sw];s1+=l;s2+=l*l;m++}
  const lap=m?s2/m-(s1/m)**2:0;
  return{mean:Y,hi:hi/n,lo:lo/n,neu,castF:(r-b)/(r+g+b+1),cast:(cr-cb)/(cr+cg+cb+1),tint:(cg-(cr+cb)/2)/(cr+cg+cb+1),sat:sat/n,lap,zoom:sval('zoom')/100||1}}
/* how much of the exported frame the dish fills (mask box from the app; the crop is rebuilt from ratio and zoom) */
function framing(){const bx=mBox();if(!bx||!window.outC||!outC.width)return null;const W=outC.width,H=outC.height,[a,b]=curRatio().split(':').map(Number),wa=a/b;
  let cw=W,ch=W/wa;if(ch>H){ch=H;cw=H*wa}const z=sval('zoom')/100||1;cw/=z;ch/=z;
  const bw=(bx.x1-bx.x0)*W,bh=(bx.y1-bx.y0)*H,cx=(bx.x0+bx.x1)/2*W,cy=(bx.y0+bx.y1)/2*H;
  const x0=cl(cx-cw/2,0,W-cw),y0=cl(cy-ch/2,0,H-ch);
  const ix=Math.max(0,Math.min(x0+cw,bx.x1*W)-Math.max(x0,bx.x0*W)),iy=Math.max(0,Math.min(y0+ch,bx.y1*H)-Math.max(y0,bx.y0*H));
  return{fill:ix*iy/(cw*ch),cut:1-ix*iy/Math.max(1,bw*bh),whole:bw*bh/(W*H)>.9}}
function score(){const a=measure();if(!a)return null;const f=framing(),P={};
  /* exposure */
  let e=a.mean<.38?cl(1-(.38-a.mean)/.26):a.mean>.68?cl(1-(a.mean-.68)/.24):1;e-=Math.max(0,a.hi-.015)*7+Math.max(0,a.lo-.04)*4;P.exp=cl(e);
  /* sharpness (log scale, calibrated on ≤256 px centre crops) */
  P.sharp=cl((Math.log(Math.max(1,a.lap))-Math.log(25))/(Math.log(320)-Math.log(25)));
  /* colour cast: food may be a little warm; a green tint is never good */
  /* two views: neutral pixels (when there are enough) and the whole frame with a wide, food-friendly range */
  const off=(v,lo,hi)=>v<lo?v-lo:v>hi?v-hi:0,oN=a.neu?off(a.cast,-.03,.07):0,oF=off(a.castF,-.01,.36);
  a.dir=Math.abs(oN)>=Math.abs(oF)?oN:oF;
  P.col=cl(1-Math.max(Math.abs(oN),Math.abs(oF))/.08-(a.neu?Math.max(0,Math.abs(a.tint)-.03)/.05:0));
  /* saturation / vibrance */
  P.sat=a.sat<.22?cl((a.sat-.04)/.18):a.sat>.62?cl(1-(a.sat-.62)/.25):1;
  /* framing */
  if(f&&!f.whole){P.frame=f.cut>.12?cl(1-(f.cut-.12)*3):f.fill<.42?cl(f.fill/.42):1}
  let sw=0,ss=0;for(const k in P){sw+=W8[k];ss+=W8[k]*P[k]}
  const total=Math.round(100*ss/sw),gain=k=>Math.max(1,Math.round(100*W8[k]*(1-P[k])/sw));
  /* concrete tips, each mapped to a control in the app */
  const tips=[];
  if(P.exp<.95){
    if(a.hi>.03)tips.push({t:'Μάζεψε τα καμένα λευκά',g:gain('exp'),k:'exp',do:()=>{setSlider('hi',Math.min(sval('hi'),0)-35);setSlider('exp',sval('exp')-8)}});
    else if(a.mean<.38)tips.push({t:'Λίγο πιο φωτεινή',g:gain('exp'),k:'exp',do:()=>setSlider('exp',sval('exp')+cl(Math.log2(.5/Math.max(a.mean,.05))*80,8,60))});
    else if(a.mean>.68)tips.push({t:'Λίγο πιο σκοτεινή',g:gain('exp'),k:'exp',do:()=>setSlider('exp',sval('exp')-cl(Math.log2(a.mean/.55)*80,8,50))});
    else if(a.lo>.05)tips.push({t:'Άνοιξε τις σκιές',g:gain('exp'),k:'exp',do:()=>setSlider('sh',sval('sh')+35)})}
  if(P.col<.95){
    if(a.neu&&Math.abs(a.tint)>.035&&Math.abs(a.tint)>Math.abs(a.dir)*1.5)tips.push({t:'Διόρθωσε την απόχρωση',g:gain('col'),k:'col',do:()=>$('autoB')&&$('autoB').click()});
    else if(a.dir>0)tips.push({t:'Πιο ψυχρή απόχρωση',g:gain('col'),k:'col',do:()=>setSlider('temp',sval('temp')-cl((a.dir+.03)*400,10,60))});
    else tips.push({t:'Πιο ζεστή απόχρωση',g:gain('col'),k:'col',do:()=>setSlider('temp',sval('temp')+cl((-a.dir+.03)*400,10,60))})}
  if(P.sat<.95){
    if(a.sat<.22)tips.push({t:'Πιο ζωντανά χρώματα',g:gain('sat'),k:'sat',do:()=>{setSlider('vib',sval('vib')+30);if(sval('fvib')<20)setSlider('fvib',25)}});
    else tips.push({t:'Λιγότερο έντονα χρώματα',g:gain('sat'),k:'sat',do:()=>setSlider('vib',sval('vib')-30)})}
  if(P.sharp<.9){
    if(a.zoom>1.7)tips.push({t:'Λιγότερη μεγέθυνση για πιο καθαρή εικόνα',g:gain('sharp'),k:'sharp',do:()=>setSlider('zoom',Math.max(100,a.zoom*100-50))});
    else if(P.sharp<.35)tips.push({t:'Θολή λήψη: ξανατράβηξε με σταθερά χέρια',g:gain('sharp'),k:'sharp',do:null});
    else if(sval('ftx')<55)tips.push({t:'Περισσότερη υφή στο φαγητό',g:gain('sharp'),k:'sharp',do:()=>setSlider('ftx',Math.max(sval('ftx'),0)+30)})}
  if(P.frame==null){if(!f)tips.push({t:'Γέμισε το κάδρο με το πιάτο',g:0,k:'frame',do:()=>$('fillB')&&$('fillB').click()})}
  else if(P.frame<.95){
    if(f.cut>.12)tips.push({t:'Άφησε λίγο χώρο γύρω από το πιάτο',g:gain('frame'),k:'frame',do:()=>setSlider('zoom',Math.max(100,sval('zoom')-cl(f.cut*120,15,80)))});
    else tips.push({t:'Πιο κοντά στο πιάτο',g:gain('frame'),k:'frame',do:()=>$('fillB')&&$('fillB').click()})}
  tips.sort((x,y)=>y.g-x.g);
  const lc=tips.filter(t=>t.k==='exp'||t.k==='col').length;
  if(lc>=2)tips.unshift({t:'Αυτόματη διόρθωση',g:Math.max(1,tips.filter(t=>t.k==='exp'||t.k==='col').reduce((s,t)=>s+t.g,0)),k:'auto',do:()=>$('autoB')&&$('autoB').click()});
  return{total,P,a,tips:tips.slice(0,4)}}

/* gauge badge on the preview + panel */
let gEl=null,panel=null,last=null,sT=0;
const colOf=v=>v>=75?'#3fb36f':v>=50?'#e0a030':'#e0553c';
function mountGauge(){if(!window.outC)return;const host=outC.parentElement;if(!host)return;
  if(!gEl){gEl=css('button',{type:'button',class:'ffp-g','aria-label':tr('Βαθμολογία φωτογραφίας'),hidden:''});
    gEl.innerHTML='<svg viewBox="0 0 48 48" aria-hidden="true"><circle class="tr" cx="24" cy="24" r="20"/><circle class="pg" cx="24" cy="24" r="20" pathLength="100" stroke-dasharray="0 100"/></svg><b>–</b>';
    gEl.addEventListener('click',e=>{e.stopPropagation();openPanel()});
    ['pointerdown','touchstart'].forEach(ev=>gEl.addEventListener(ev,e=>e.stopPropagation(),{passive:true}))}
  if(gEl.parentElement!==host){if(getComputedStyle(host).position==='static')host.style.position='relative';host.appendChild(gEl)}}
function showScore(r){if(!gEl)return;if(!r){gEl.hidden=true;return}gEl.hidden=false;
  const v=r.total,c=colOf(v),pg=gEl.querySelector('.pg');pg.setAttribute('stroke-dasharray',v+' 100');pg.style.stroke=c;
  const b=gEl.querySelector('b');if(b.textContent!==String(v)){b.textContent=v;gEl.classList.remove('bump');void gEl.offsetWidth;gEl.classList.add('bump')}
  gEl.style.setProperty('--sc',c);if(panel&&!panel.hidden)fillPanel()}
function runScore(){mountGauge();if(!hasPhoto()){showScore(null);return}const t0=performance.now();try{last=score()}catch(e){last=null}
  window.FFPro.lastMs=Math.round(performance.now()-t0);showScore(last)}
function scoreSoon(ms){clearTimeout(sT);sT=setTimeout(runScore,ms||350)}
function fillPanel(){if(!panel||!last)return;const r=last,c=colOf(r.total);
  const verdict=r.total>=75?'Εξαιρετική':r.total>=50?'Καλή':'Θέλει δουλειά';
  panel.querySelector('.ffp-pn').innerHTML=`<span class="ffp-big" style="color:${c}">${r.total}</span><span class="ffp-vd" style="color:${c}">${verdict}</span>`;
  panel.querySelector('.ffp-bars').innerHTML=Object.keys(W8).map(k=>{const v=r.P[k];if(v==null)return '';const p=Math.round(v*100);
    return `<div class="ffp-bar"><span>${NAMES[k]}</span><i><em style="width:${p}%;background:${colOf(p)}"></em></i><output>${p}</output></div>`}).join('');
  const tl=panel.querySelector('.ffp-tips');
  tl.innerHTML=r.tips.length?r.tips.map((t,i)=>`<button type="button" class="ffp-tip" data-i="${i}"${t.do?'':' disabled'}><span class="ffp-tt">${t.t}</span>${t.g?`<span class="ffp-gain">+${t.g}</span>`:''}${t.do?'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>':''}</button>`).join('')
    :'<p class="ffp-ok">Τέλεια! Δεν χρειάζεται κάτι άλλο.</p>'}
function openPanel(){if(!last)runScore();if(!last)return;
  if(!panel){panel=css('div',{class:'ffp-panel',role:'dialog','aria-label':tr('Βαθμολογία φωτογραφίας'),hidden:''});
    panel.innerHTML=`<div class="ffp-pc"><div class="ffp-ph"><div><b>Βαθμολογία φωτογραφίας</b><small>Πάτα μια συμβουλή για να εφαρμοστεί.</small></div><div class="ffp-pn"></div><button type="button" class="ffp-x" aria-label="Κλείσιμο">✕</button></div><div class="ffp-bars"></div><div class="ffp-tips"></div></div>`;
    document.body.appendChild(panel);
    panel.addEventListener('click',e=>{if(e.target===panel||e.target.closest('.ffp-x')){closePanel();return}
      const b=e.target.closest('.ffp-tip');if(!b||!last)return;const t=last.tips[+b.dataset.i];if(t&&t.do){b.classList.add('done');t.do();try{track('score-tip-'+t.k)}catch(_){}scoreSoon(700)}});
    document.addEventListener('keydown',e=>{if(e.key==='Escape'&&panel&&!panel.hidden)closePanel()})}
  fillPanel();panel.hidden=false;requestAnimationFrame(()=>panel.classList.add('show'))}
function closePanel(){if(!panel)return;panel.classList.remove('show');setTimeout(()=>{if(!panel.classList.contains('show'))panel.hidden=true},220)}

/* =====================================================================
   wiring
   ===================================================================== */
const finEl=$('fin');
if(finEl){new MutationObserver(exactSize).observe(finEl,{attributes:true,attributeFilter:['src']});finEl.addEventListener('load',()=>scoreSoon(350))}
mountPresets();mountKit();mountGauge();
/* keep the pieces in place if another layer moves the sections around */
setInterval(()=>{mountGauge();if(!$('ffpPre'))mountPresets();else if($('ratios')&&preBox.nextElementSibling!==$('ratios')&&preBox.parentElement!==$('ratios').parentElement)$('ratios').before(preBox);if(!$('ffpKit'))mountKit();ensureRatio('9:16');
  if(gEl&&!hasPhoto())gEl.hidden=true},1500);
if(I18&&I18.translate&&EN()){[preBox,kitCard].forEach(n=>n&&I18.translate(n))}

window.FFPro={version:VER,presets:PRE,applyPreset:k=>applyPreset(preOf(k)),applyKit:()=>applyKit(true),score:()=>{runScore();return last},
  get kit(){return kit},get active(){return active},dict:T,lastMs:0};
})();
