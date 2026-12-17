/* Foodfoto Cam · menu tools: dish details, QR menu, history, before/after video, watermark · v1.09 · build 20261217.0330 · by Lambros Kazan
   v1.04: QR menu shows a live preview of the page the customer will see (redrawn ~400 ms after a change); photo compression cached.
   Load at the end of <body>, after the inline app script, i18n.js, catalog.js and v2-pro.js:
     <link rel="stylesheet" href="v2-menu.css?v=101"><script src="v2-menu.js?v=101"></script>
   (qr.js, next to this file, is loaded on demand the first time a QR code is made.)

   (7)  Dish details: every dish in «Το μενού μου» gets a name, a price (€) and a short description
        (✎ on the photo). They live on the S.menu items themselves {name, url, title, price, desc}, so the
        PDF catalogue (catalog.js ≥ 1.02) and the QR menu use them. The app keeps the menu in memory only,
        so the details are also kept in localStorage 'ffcam_menu_meta', keyed by a hash of the photo:
        the same photo added again gets its details back.
   (8)  «QR μενού»: one self-contained HTML menu page (photos inside as compressed JPEG) to download / share
        and host anywhere, plus a QR code (PNG) and an A6 table card (PDF) for the address where it is hosted.
   (9)  «Ιστορικό»: the last 20 exported photos (Save / Share / Add to menu) in IndexedDB 'ffcam' → 'history'.
   (10) «Βίντεο Πριν/Μετά (Reels)»: 5-second 1080×1920 before→after wipe, MediaRecorder (MP4 where the
        browser can, otherwise WebM).
   (11) Watermark «Made with Foodfoto Cam» on exported photos for a future free tier, via FFApp.exportPost.
        OFF by default: FF_TIER is 'pro' unless set before this file, or by localStorage 'ffcam_tier'
        ('free' | 'pro'; test hook, e.g. FFMenu.setTier('free')). To switch the free tier on for everyone,
        change the 'pro' in the next line to 'free'. */
window.FF_TIER = window.FF_TIER || 'pro';
(()=>{
'use strict';
if(window.FFMenu)return;
try{const t=localStorage.getItem('ffcam_tier');if(t==='free'||t==='pro')window.FF_TIER=t}catch(e){}
const VER='1.09',BUILD='20261217.0330';
const $=id=>document.getElementById(id);
const APP=()=>window.FFApp||null;
const ST=()=>(APP()&&APP().S)||null;
const BASE=(()=>{try{const s=document.currentScript&&document.currentScript.src;return s?s.replace(/[^/]*(\?.*)?$/,''):''}catch(e){return ''}})();

/* ---------- i18n: Greek source → English (added to i18n.js's dictionary at runtime, never overwriting) ---------- */
const T={
 /* dish details */
 'Στοιχεία πιάτου':'Dish details','Όνομα πιάτου':'Dish name','Τιμή (€)':'Price (€)','π.χ. 9,50':'e.g. 9.50',
 'Σύντομη περιγραφή':'Short description','π.χ. Με φρέσκια ντομάτα και βασιλικό':'e.g. With fresh tomato and basil',
 'Προηγούμενο πιάτο':'Previous dish','Επόμενο πιάτο':'Next dish','Τέλος':'Done','Κλείσιμο':'Close',
 'Στοιχεία':'Details','+ τιμή':'+ price','Πιάτο {a} από {b}':'Dish {a} of {b}',
 'Τα στοιχεία μπαίνουν στον κατάλογο PDF και στο QR μενού.':'The details go into the PDF catalogue and the QR menu.',
 /* QR menu */
 'QR μενού':'QR menu','Προεπισκόπηση: έτσι θα το δει ο πελάτης στο κινητό':'Preview: this is what the customer sees on the phone','Ετοιμάζω την προεπισκόπηση…':'Preparing the preview…',
 'Μια σελίδα μενού για κινητά, με τις φωτογραφίες, τις τιμές και τις περιγραφές σου, και ένα QR για τα τραπέζια.':'A mobile menu page with your photos, prices and descriptions, and a QR code for the tables.',
 'Όνομα καταστήματος':'Shop name','Δεύτερη γραμμή':'Second line','Διεύθυνση · τηλέφωνο (προαιρετικό)':'Address · phone (optional)',
 '1. Η σελίδα του μενού':'1. The menu page','2. Το QR για τα τραπέζια':'2. The QR code for the tables',
 'Επεξεργασία πιάτων':'Edit dishes','Λήψη σελίδας (HTML)':'Download page (HTML)','Κοινοποίηση':'Share','Προεπισκόπηση':'Preview',
 'Σημαντικό: το QR δουλεύει μόνο αφού ανεβάσεις αυτό το αρχείο κάπου στο ίντερνετ, π.χ. στην ιστοσελίδα σου. Το Foodfoto Cam δεν το ανεβάζει για σένα.':'Important: the QR code only works after you upload this file somewhere on the internet, e.g. to your website. Foodfoto Cam does not upload it for you.',
 'Η διεύθυνση όπου θα ανεβάσεις τη σελίδα':'The address where you will upload the page',
 'Λήψη QR (PNG)':'Download QR (PNG)','Φτιάξε το μενού σου':'Build your menu','τίτλοι, περιγραφές, τιμές, κατηγορίες':'titles, descriptions, prices, categories',
 'Διάλεξε πρότυπο':'Pick a template','5 στυλ, ακριβώς από κάτω':'5 styles, right below','Βάλε το QR στα τραπέζια':'Put the QR on the tables','ο πελάτης βλέπει το μενού στο κινητό':'guests see the menu on their phone',
 'Διόρθωσε όποτε θέλεις':'Edit any time','τιμές, φωτογραφίες, πιάτα, στυλ · το QR μένει ίδιο':'prices, photos, dishes, style · the QR stays the same','Πρότυπο':'Template','Λευκό':'White','Μαύρο':'Black','Σκοτεινό':'Dark','Κρεμ':'Cream','Στυλ χρωμάτων':'Colour style','Ίδιο στυλ με τον κατάλογο PDF: όποια αλλαγή κάνεις εδώ ή εκεί ισχύει και στα δύο.':'Same style as the PDF catalogue: a change here or there applies to both.','Ταβέρνα':'Taverna','Μοντέρνο':'Modern',
 'Χρώμα μαγαζιού':'Shop colour','Διάλεξε προσεκτικά το όνομα: από αυτό βγαίνει η διεύθυνση της σελίδας σου, που είναι μέσα στο QR. Τα πιάτα και οι τιμές αλλάζουν όποτε θέλεις, η διεύθυνση όμως μένει η ίδια για πάντα.':'Choose the name carefully: your page address comes from it, and that address is inside the QR. Dishes and prices can change any time, but the address stays the same forever.','Δες όλα τα πρότυπα ↗':'See all templates ↗','Καρτελάκι τραπεζιού A6 (PDF)':'A6 table card (PDF)',
 'Γράψε μια διεύθυνση σαν https://www.to-magazi-sou.gr/menu.html':'Enter an address like https://www.your-shop.com/menu.html',
 'Σκάναρε το QR με το κινητό σου για να ελέγξεις ότι ανοίγει τη σελίδα, πριν το τυπώσεις.':'Scan the QR code with your phone to check that it opens the page before you print it.',
 'Ετοιμάζω τη σελίδα…':'Preparing the page…','Έτοιμη η σελίδα: {f} · {s}':'Page ready: {f} · {s}',
 'Πρόσθεσε πρώτα πιάτα στο «Το μενού μου».':'First add dishes to “My menu”.',
 'Σκάναρε για το μενού':'Scan for the menu','Το μενού μας':'Our menu','Σκάναρε με την κάμερα του κινητού':'Scan with your phone camera',
 'Φτιάχνω το PDF…':'Making the PDF…','Αποθηκεύτηκε ως «{f}».':'Saved as “{f}”.',
 'Δεν φόρτωσε το εργαλείο PDF. Έλεγξε τη σύνδεση στο ίντερνετ και δοκίμασε ξανά.':'The PDF tool did not load. Check your internet connection and try again.',
 'Δεν φόρτωσε η γεννήτρια QR. Δοκίμασε ξανά.':'The QR generator did not load. Try again.',
 'Η κοινοποίηση δεν υποστηρίζεται εδώ. Χρησιμοποίησε τη λήψη.':'Sharing is not supported here. Use the download.',
 'Μενού':'Menu',
 /* history */
 'Ιστορικό':'History',
 'Οι τελευταίες 20 φωτογραφίες που αποθήκευσες, κοινοποίησες ή πρόσθεσες στο μενού. Μένουν μόνο σε αυτή τη συσκευή.':'The last 20 photos you saved, shared or added to the menu. They stay on this device only.',
 'Δεν υπάρχει ακόμη τίποτα. Κάθε φωτογραφία που αποθηκεύεις μπαίνει εδώ.':'Nothing here yet. Every photo you save appears here.',
 'Λήψη':'Download','Πρόσθεσε στο μενού':'Add to menu','Διαγραφή':'Delete','Διαγραφή όλων':'Delete all','Πίσω':'Back',
 'Προστέθηκε στο μενού.':'Added to the menu.','Διαγράφηκε.':'Deleted.',
 'Το ιστορικό δεν είναι διαθέσιμο σε αυτό το πρόγραμμα περιήγησης (π.χ. ιδιωτική περιήγηση).':'History is not available in this browser (e.g. private browsing).',
 'Ο χώρος της συσκευής γέμισε: σβήστηκαν οι παλαιότερες φωτογραφίες του ιστορικού.':'The device storage is full: the oldest history photos were removed.',
 'Σίγουρα; Θα σβηστούν όλες οι φωτογραφίες του ιστορικού.':'Are you sure? All history photos will be deleted.',
 'Αποθήκευση':'Save',
 /* video */
 'Βίντεο Πριν/Μετά (Reels)':'Before/After video (Reels)',
 'Βίντεο 5 δευτερολέπτων 1080×1920 για Reels, Stories και TikTok.':'5-second 1080×1920 video for Reels, Stories and TikTok.',
 'Εγγραφή βίντεο… {p}%':'Recording video… {p}%','Έτοιμο: {f} · {s}':'Ready: {f} · {s}',
 'Άνοιξε πρώτα μια φωτογραφία.':'Open a photo first.',
 'Αυτό το πρόγραμμα περιήγησης δεν μπορεί να φτιάξει βίντεο. Δοκίμασε Safari (iPhone) ή Chrome.':'This browser cannot make videos. Try Safari (iPhone) or Chrome.',
 'Η εγγραφή απέτυχε. Δοκίμασε ξανά.':'Recording failed. Try again.',
 'Το αρχείο είναι WebM. Αν το Instagram δεν το δέχεται, φτιάξε το βίντεο από iPhone ή μετάτρεψέ το σε MP4.':'The file is WebM. If Instagram does not accept it, make it on an iPhone or convert it to MP4.',
 'Κράτα την εφαρμογή ανοιχτή μέχρι να τελειώσει.':'Keep the app open until it finishes.',
 'Ξανά':'Again','Πριν':'Before','Μετά':'After'
};
const I18=window.FFI18N;
if(I18&&I18.DICT)for(const k in T)if(!Object.prototype.hasOwnProperty.call(I18.DICT,k))I18.DICT[k]=T[k];
const EN=()=>document.documentElement.lang==='en';
const tr=(s,o)=>{let r=EN()&&T[s]?T[s]:s;if(o)r=r.replace(/\{(\w+)\}/g,(_,k)=>o[k]);return r};

/* ---------- helpers ---------- */
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function el(tag,a,kids){const e=document.createElement(tag);if(a)for(const k in a){const v=a[k];if(v==null||v===false)continue;
  if(k==='text')e.textContent=v;else if(k==='html')e.innerHTML=v;else if(k==='cls')e.className=v;else if(k.startsWith('on'))e.addEventListener(k.slice(2),v);else e.setAttribute(k,v===true?'':v)}
  (kids||[]).forEach(c=>{if(c!=null)e.appendChild(typeof c==='string'?document.createTextNode(c):c)});return e}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const loadImg=src=>new Promise(res=>{if(!src){res(null);return}const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});
const fmtSize=b=>{const m=b/1048576;return m>=1?(m.toFixed(1)+' MB').replace('.',EN()?'.':','):Math.max(1,Math.round(b/1024))+' KB'};
const slug=s=>String(s||'').trim().replace(/[^\p{L}\p{N}]+/gu,'-').replace(/^-+|-+$/g,'');
/* file names for pages that get uploaded: Greek → Latin, lower case, no spaces (e.g. «Ταβέρνα Ο Μάνος» → taverna-o-manos) */
const GL={α:'a',β:'v',γ:'g',δ:'d',ε:'e',ζ:'z',η:'i',θ:'th',ι:'i',κ:'k',λ:'l',μ:'m',ν:'n',ξ:'x',ο:'o',π:'p',ρ:'r',σ:'s',ς:'s',τ:'t',υ:'y',φ:'f',χ:'ch',ψ:'ps',ω:'o'};
const fslug=s=>String(s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[α-ω]/g,c=>GL[c]||c)
  .replace(/[^a-z0-9]+/g,'-').replace(/^-+|-+$/g,'').slice(0,40);
const lsGet=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}};
const lsSet=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
const brandKit=()=>{const k=lsGet('ffcam_brand',null);return k&&k.ffcam==='brand'?k:null};
function track(ev){try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:'cam-'+ev,title:ev,event:true})}catch(e){}}
function dishName(file){if(window.FFCatalog&&FFCatalog._dishName)return FFCatalog._dishName(file);
  const n=String(file||'').replace(/_\d+x\d+\.(jpe?g|png|webp)$/i,'').replace(/\.(jpe?g|png|webp)$/i,'').replace(/[-_]+/g,' ').replace(/\s+/g,' ').trim();
  return /^(piato|πιάτο)$/i.test(n)?'':n}
const titleOf=m=>m&&m.title!=null&&String(m.title).trim()?String(m.title).trim():dishName(m&&m.name);
/* price: "9.5", "9,50€", "€ 9.50" → 9,50 € (Greek) / €9.50 (English); anything else is shown as typed */
function price(p){p=String(p==null?'':p).trim();if(!p)return '';const q=p.replace(/€|eur(o|os)?\b/gi,'').replace(/\s+/g,'');
  if(!/^\d+([.,]\d{1,2})?$/.test(q))return p;const a=q.split(/[.,]/),dec=a[1]?(a[1].length===1?a[1]+'0':a[1]):'';
  return EN()?'€'+a[0]+(dec?'.'+dec:''):a[0]+(dec?','+dec:'')+' €'}
function download(href,name){const a=el('a',{href,download:name});a.style.display='none';document.body.appendChild(a);a.click();a.remove()}
function dlBlob(blob,name){const u=URL.createObjectURL(blob);download(u,name);setTimeout(()=>URL.revokeObjectURL(u),30000)}
async function shareFile(blob,name,title){try{const f=new File([blob],name,{type:blob.type});
  if(navigator.canShare&&navigator.share&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:title||name});return true}}catch(e){if(e&&e.name==='AbortError')return true}
  return false}
const canShareType=type=>{try{return !!(navigator.canShare&&navigator.share&&navigator.canShare({files:[new File([new Blob(['x'],{type})],'x',{type})]}))}catch(e){return false}};
function toBlob(c,type,q){return new Promise(r=>{if(c.toBlob)c.toBlob(b=>r(b),type,q);else fetch(c.toDataURL(type,q)).then(x=>x.blob()).then(r)})}
const blobToDataURL=b=>new Promise((ok,no)=>{const r=new FileReader();r.onload=()=>ok(r.result);r.onerror=()=>no(r.error);r.readAsDataURL(b)});
function hashStr(s){let h=2166136261>>>0;const n=s.length,step=Math.max(1,Math.floor(n/6000));
  for(let i=0;i<n;i+=step){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}
  for(let i=Math.max(0,n-64);i<n;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)>>>0}
  return (h>>>0).toString(36)+n.toString(36)}
function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.async=true;s.onload=ok;s.onerror=()=>{s.remove();no(new Error('load '+src))};document.head.appendChild(s)})}
async function fontsReady(){try{await Promise.all(['500 40px Commissioner','600 40px Commissioner','italic 500 60px "Noto Serif Display"'].map(f=>document.fonts.load(f)))}catch(e){}}
const F_UI='Commissioner, system-ui, -apple-system, sans-serif',F_SER='"Noto Serif Display", Georgia, serif';

/* ---------- modal shell (shared) ---------- */
let modal=null;
function openModal(title,cls){closeModal();const opener=document.activeElement;
  const body=el('div',{cls:'ffm-body'});
  const x=el('button',{type:'button',cls:'ffm-x','aria-label':tr('Κλείσιμο'),text:'✕'});
  const pan=el('div',{cls:'ffm-pan '+(cls||''),role:'dialog','aria-modal':'true','aria-labelledby':'ffmT'},[
    el('div',{cls:'ffm-hd'},[el('h2',{id:'ffmT',text:title}),x]),body,el('small',{cls:'ffm-by',text:'v'+VER+' · by Lambros Kazan'})]);
  const ov=el('div',{cls:'ffm-ov'},[pan]);
  const m={ov,pan,body,opener,cleanup:[]};
  ov.addEventListener('click',e=>{if(e.target===ov)closeModal()});
  x.addEventListener('click',closeModal);
  m.onKey=e=>{if(e.key==='Escape'&&!m.busy){e.preventDefault();closeModal();return}
    if(e.key==='Tab'){const f=[...pan.querySelectorAll('button,input,textarea,a[href],video')].filter(n=>!n.disabled&&n.offsetParent!==null);if(!f.length)return;
      const a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}};
  document.addEventListener('keydown',m.onKey,true);
  document.documentElement.classList.add('ffm-lock');
  document.body.appendChild(ov);requestAnimationFrame(()=>ov.classList.add('show'));
  modal=m;setTimeout(()=>{if(modal===m)x.focus({preventScroll:true})},30);return m}
function closeModal(){if(!modal)return;const m=modal;if(m.busy)return;modal=null;
  m.cleanup.forEach(f=>{try{f()}catch(e){}});document.removeEventListener('keydown',m.onKey,true);m.ov.remove();
  document.documentElement.classList.remove('ffm-lock');
  if(m.opener&&m.opener.focus&&document.contains(m.opener))try{m.opener.focus({preventScroll:true})}catch(e){}}
const status=(n,t,bad)=>{if(!n)return;n.textContent=t||'';n.classList.toggle('ffm-bad',!!bad)};

/* =====================================================================
   (7) DISH DETAILS: name, price, description on the S.menu items
   ===================================================================== */
const MKEY='ffcam_menu_meta';
let META=lsGet(MKEY,{});if(!META||typeof META!=='object')META={};
function ensureMeta(m){if(!m||!m.url)return m;
  if(!m._k){try{Object.defineProperty(m,'_k',{value:hashStr(m.url),writable:true,enumerable:false})}catch(e){m._k=hashStr(m.url)}
    const r=META[m._k];if(r){if(m.title==null&&r.t)m.title=r.t;if(m.price==null&&r.p)m.price=r.p;if(m.desc==null&&r.d)m.desc=r.d;if(m.cat==null&&r.c)m.cat=r.c;if(m.alg==null&&Array.isArray(r.a))m.alg=r.a.slice()}}
  return m}
let mT=0;
function putMeta(m){ensureMeta(m);if(!m||!m._k)return;
  const al=Array.isArray(m.alg)?m.alg.slice():[];
  if(!(m.title||m.price||m.desc||m.cat||al.length)){delete META[m._k]}else META[m._k]={t:m.title||'',p:m.price||'',d:m.desc||'',c:m.cat||'',a:al,ts:Date.now()};
  clearTimeout(mT);mT=setTimeout(()=>{const ks=Object.keys(META);if(ks.length>300)ks.sort((a,b)=>META[a].ts-META[b].ts).slice(0,ks.length-300).forEach(k=>delete META[k]);lsSet(MKEY,META)},150)}
const menu=()=>{const s=ST();return s&&Array.isArray(s.menu)?s.menu:[]};

/* decorate the app's menu grid after every renderMenu() (it rebuilds #mgrid's figures) */
function decorate(){const g=$('mgrid');if(!g)return;const items=menu();
  [...g.children].forEach((f,i)=>{if(f.tagName!=='FIGURE')return;const m=ensureMeta(items[i]);if(!m)return;
    const cap=f.querySelector('figcaption');if(cap){const t=titleOf(m)||m.name;if(cap.textContent!==t)cap.textContent=t}
    if(!f.querySelector('.ffm-ed')){f.classList.add('ffm-fig');
      f.insertBefore(el('button',{type:'button',cls:'ffm-ed','data-ffm':String(i),'aria-label':tr('Στοιχεία πιάτου')+' · '+(i+1),
        html:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/></svg>'}),f.firstChild);
      f.appendChild(el('div',{cls:'ffm-meta','data-ffm':String(i)}))}
    const md=f.querySelector('.ffm-meta'),p=price(m.price);
    md.textContent=p||tr('+ τιμή');md.classList.toggle('empty',!p);md.title=m.desc||''})}
function watchGrid(){const g=$('mgrid');if(!g||g._ffm)return;g._ffm=true;
  new MutationObserver(()=>decorate()).observe(g,{childList:true});
  /* capture phase: the app's own #mgrid click handler treats any button as «remove», so ours never reach it */
  g.addEventListener('click',e=>{const t=e.target.closest('.ffm-ed,.ffm-meta,img');if(!t||!g.contains(t))return;
    const f=t.closest('figure'),i=[...g.children].indexOf(f);if(i<0)return;e.stopPropagation();e.preventDefault();openEdit(i)},true);
  decorate()}
document.addEventListener('ffc-meta',e=>{const m=e.detail&&e.detail.item;if(m){putMeta(m);decorate()}});

function openEdit(i){const items=menu();if(!items.length)return;i=Math.max(0,Math.min(items.length-1,i|0));
  const m=openModal(tr('Στοιχεία πιάτου'),'ffm-edit');
  const img=el('img',{alt:''}),cnt=el('p',{cls:'ffm-cnt'});
  const nm=el('input',{type:'text',id:'ffmName',maxlength:'80',placeholder:tr('Όνομα πιάτου'),autocomplete:'off'});
  const pr=el('input',{type:'text',id:'ffmPrice',maxlength:'20',placeholder:tr('π.χ. 9,50'),inputmode:'decimal',autocomplete:'off'});
  const ds=el('textarea',{id:'ffmDesc',maxlength:'140',rows:'2',placeholder:tr('π.χ. Με φρέσκια ντομάτα και βασιλικό')});
  const prev=el('button',{type:'button',cls:'ffm-nav','aria-label':tr('Προηγούμενο πιάτο'),text:'‹'}),next=el('button',{type:'button',cls:'ffm-nav','aria-label':tr('Επόμενο πιάτο'),text:'›'});
  const done=el('button',{type:'button',cls:'btnR',text:tr('Τέλος')});
  const ach=window.FFCatalog&&FFCatalog.algChips?FFCatalog.algChips([],a=>upd('alg',a)):null;  /* v1.07: EU allergens */
  m.body.append(
    el('div',{cls:'ffm-ehd'},[prev,el('div',{cls:'ffm-eimg'},[img]),next]),cnt,
    el('label',{cls:'ffm-f',for:'ffmName'},[el('span',{text:tr('Όνομα πιάτου')}),nm]),
    el('label',{cls:'ffm-f',for:'ffmPrice'},[el('span',{text:tr('Τιμή (€)')}),pr]),
    el('label',{cls:'ffm-f',for:'ffmDesc'},[el('span',{text:tr('Σύντομη περιγραφή')}),ds]),
    ach?ach.box:null,
    el('p',{cls:'ffm-note',text:tr('Τα στοιχεία μπαίνουν στον κατάλογο PDF και στο QR μενού.')}),
    el('div',{cls:'ffm-row'},[done]));
  let cur=i;
  function show(k){const it=menu();if(!it.length){closeModal();return}cur=Math.max(0,Math.min(it.length-1,k));const d=ensureMeta(it[cur]);
    img.src=d.url;nm.value=titleOf(d);pr.value=d.price||'';ds.value=d.desc||'';if(ach)ach.set(d.alg);
    cnt.textContent=tr('Πιάτο {a} από {b}',{a:cur+1,b:it.length});prev.disabled=cur===0;next.disabled=cur===it.length-1}
  const upd=(k,v)=>{const d=menu()[cur];if(!d)return;d[k]=v;putMeta(d);decorate()};
  nm.addEventListener('input',()=>upd('title',nm.value));pr.addEventListener('input',()=>upd('price',pr.value));ds.addEventListener('input',()=>upd('desc',ds.value));
  pr.addEventListener('blur',()=>{const p=pr.value.trim().replace(/€|\s+/g,'');if(/^\d+([.,]\d{1,2})?$/.test(p)){const a=p.split(/[.,]/);pr.value=a[0]+(a[1]?(EN()?'.':',')+(a[1].length===1?a[1]+'0':a[1]):'');upd('price',pr.value)}});
  prev.addEventListener('click',()=>show(cur-1));next.addEventListener('click',()=>show(cur+1));done.addEventListener('click',closeModal);
  m.body.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'){e.preventDefault();if(cur<menu().length-1)show(cur+1),nm.focus();else closeModal()}});
  show(cur);setTimeout(()=>{try{nm.focus({preventScroll:true})}catch(e){}},60)}

/* =====================================================================
   (8) QR MENU: self-contained HTML page + QR (PNG) + A6 table card (PDF)
   ===================================================================== */
const QKEY='ffcam_qr';
function logoSrc(){const A=APP();const L=A&&A.L;if(L&&L.img&&L.img.src)return L.img.src;const k=brandKit();return k&&k.logo&&k.logo.src?k.logo.src:null}
const CMP=new Map(); /* v1.04: url|max|q|bg → compressed result, so live previews do not re-encode every photo */
async function compress(url,max,q,bg){const ck=(url||'').length+':'+hashStr(url||'')+'|'+max+'|'+q+'|'+bg;if(CMP.has(ck))return CMP.get(ck);
  const r=await compress0(url,max,q,bg);if(r){CMP.set(ck,r);if(CMP.size>120)CMP.delete(CMP.keys().next().value)}return r}
async function compress0(url,max,q,bg){const im=await loadImg(url);if(!im)return null;const s=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),
  c=mk(Math.max(1,Math.round(im.naturalWidth*s)),Math.max(1,Math.round(im.naturalHeight*s))),x=c.getContext('2d');
  if(bg){x.fillStyle=bg;x.fillRect(0,0,c.width,c.height)}x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);
  return {src:bg?c.toDataURL('image/jpeg',q):c.toDataURL('image/png'),w:c.width,h:c.height}}
/* menu themes (same names as the hosted viewer at foodfoto.gr/m/) */
const THEMES=[['ivory','Κρεμ'],['blanc','Λευκό'],['noir','Σκοτεινό'],['taverna','Ταβέρνα'],['cafe','Café'],['modern','Μοντέρνο']];   /* v1.08: same list as the PDF catalogue (one shared style) */
function themeCss(th,col){col=/^#[0-9a-f]{6}$/i.test(col||'')?col:'#1f6f5c';
  const T={ivory:{bg:'#fbf9f4',card:'#ffffff',ink:'#1b1916',mut:'#6e665b',acc:'#a8915f',h:'500 clamp(26px,7vw,38px)/1.15 Georgia,serif',body:'',art:'border:1px solid #e4dccd;box-shadow:none'},
   noir:{bg:'#0b0a09',card:'#1a1714',ink:'#f5efe4',mut:'#b3a998',acc:'#c9a86a',h:'italic 500 clamp(30px,8vw,44px)/1.15 Georgia,"Times New Roman",serif',body:'background-image:radial-gradient(120% 50% at 50% -10%,#221d17 0,#0b0a09 60%);background-attachment:fixed',art:'background:linear-gradient(180deg,#1d1a16,#141210);border:1px solid #2a2622;box-shadow:0 18px 40px -24px #000'},
   blanc:{bg:'#ffffff',card:'#ffffff',ink:'#1b1b1b',mut:'#7a7a7a',acc:'#1b1b1b',h:'400 clamp(26px,7vw,38px)/1.15 Didot,"Bodoni 72",Georgia,serif;letter-spacing:.06em;text-transform:uppercase',body:'',art:'border:0;box-shadow:none;text-align:center',extra:'.row{flex-direction:column;align-items:center;gap:4px}h2{flex:none;font:500 19px Georgia,serif}.pr{color:#777;font-weight:400}'},
   taverna:{bg:'#f5ecd9',card:'#fbf6ea',ink:'#3b2a1e',mut:'#7a5a43',acc:'#b5523b',h:'700 clamp(28px,7vw,40px)/1.15 Georgia,"Times New Roman",serif;color:#b5523b',body:'',art:'border:1px solid #e2cfb2;box-shadow:0 10px 24px -18px rgba(80,50,20,.5)',extra:'h2{font-family:Georgia,serif}.rule{background:#b5523b;height:3px;width:120px}'},
   cafe:{bg:'#f3efe9',card:'#ffffff',ink:'#2c2620',mut:'#6b5d50',acc:'#a0643a',h:'600 clamp(28px,7vw,40px)/1.1 "Avenir Next",Avenir,-apple-system,sans-serif;letter-spacing:-.02em',body:'',art:'border:0;box-shadow:0 8px 22px -14px rgba(60,40,20,.45)',extra:'main{grid-template-columns:1fr 1fr;gap:12px}@media(min-width:700px){main{grid-template-columns:repeat(3,1fr)}}h2{font-size:15px}.pr{font-size:15px}.row{flex-direction:column;align-items:flex-start;gap:2px}.tx p{font-size:13px}'},
   modern:{bg:'#ffffff',card:'#f5f5f5',ink:'#1a1a1a',mut:'#666',acc:col,h:'800 clamp(30px,8vw,42px)/1.05 -apple-system,"Helvetica Neue",sans-serif;letter-spacing:-.03em',body:'',art:'border:0;box-shadow:none',extra:`header{background:${col};color:#fff;text-align:left;border-radius:0 0 28px 28px;margin-bottom:12px}header img{margin:0 0 14px}.sub{color:rgba(255,255,255,.8)}.rule{display:none}`}}[th]||null;
  return T}
/* v1.09: premium templates for the phone view (Fine dining, Bistro Paris, Μεσόγειος, Νύχτα / Bar) — the same designs as the PDF pages */
const TPLQR={
 fine:{bg:'#fbf8f0',card:'#fbf8f0',ink:'#1c1a17',mut:'#7a7062',acc:'#a8915f',h:'',body:'',art:'',css:`body{background:#fbf8f0!important;color:#1c1a17;border:1px solid #a8915f;outline:1px solid #a8915f;outline-offset:-10px;min-height:100vh}
main{max-width:560px!important;grid-template-columns:1fr!important;gap:6px!important}h1{letter-spacing:.32em!important;font-weight:400!important}.rule{color:#a8915f}
article{background:transparent!important;border:0!important;text-align:center;padding:10px 0 16px;border-bottom:1px solid #e3dac8!important}
article img{width:92px;height:92px;border-radius:50%;object-fit:cover;margin:8px auto 4px;border:1px solid #e3dac8}
.row{flex-direction:column;align-items:center;gap:2px}h2{font-size:17px!important;letter-spacing:.16em;text-transform:uppercase;flex:none!important}.pr{color:#7a6338!important;font-size:16px!important}.tx p{color:#7a7062}`},
 bistro:{bg:'#22292b',card:'#22292b',ink:'#f3efe4',mut:'#c9c3b2',acc:'#f0d27a',h:'',body:'',art:'',css:`body{background:#22292b radial-gradient(120% 60% at 50% 20%,#2c3537,#1b2123)!important;color:#f3efe4;border:12px solid #6a4629;min-height:100vh}
h1{font-style:italic!important;letter-spacing:.02em!important;text-transform:none!important;text-shadow:0 0 6px rgba(255,255,255,.25)}.sub{color:#f0d27a!important}.rule{color:#f0d27a;opacity:.8}
main{grid-template-columns:1fr!important;max-width:640px!important;gap:4px!important}article{background:transparent!important;border:0!important;border-bottom:1px dashed rgba(243,239,228,.25)!important;display:flex;gap:14px;align-items:center;padding:10px 0}
article img{width:84px;height:84px;object-fit:cover;border:5px solid #f3efe4;transform:rotate(-2deg);flex:none}.tx{padding:0!important;flex:1}
h2{font-style:italic!important}.pr{color:#f0d27a!important}.tx p{color:#c9c3b2!important}`},
 med:{bg:'#fbfbf8',card:'#ffffff',ink:'#16324f',mut:'#5f7186',acc:'#1f5f9e',h:'',body:'',art:'',css:`body{background:#fbfbf8!important;color:#16324f}
h1{color:#1f5f9e!important}.rule{width:200px!important;height:40px!important;background:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 40'%3E%3Cg fill='%231f5f9e' stroke='%231f5f9e' stroke-width='2' stroke-linecap='round'%3E%3Cpath fill='none' d='M88 22 Q60 6 18 18M112 22 Q140 6 182 18'/%3E%3Cellipse cx='40' cy='12' rx='9' ry='3.5' transform='rotate(-25 40 12)'/%3E%3Cellipse cx='58' cy='22' rx='9' ry='3.5' transform='rotate(30 58 22)'/%3E%3Cellipse cx='72' cy='10' rx='9' ry='3.5' transform='rotate(-20 72 10)'/%3E%3Cellipse cx='160' cy='12' rx='9' ry='3.5' transform='rotate(25 160 12)'/%3E%3Cellipse cx='142' cy='22' rx='9' ry='3.5' transform='rotate(-30 142 22)'/%3E%3Cellipse cx='128' cy='10' rx='9' ry='3.5' transform='rotate(20 128 10)'/%3E%3Cellipse cx='66' cy='28' rx='4' ry='5.5'/%3E%3Cellipse cx='134' cy='28' rx='4' ry='5.5'/%3E%3Ccircle cx='100' cy='22' r='4'/%3E%3C/g%3E%3C/svg%3E") center/contain no-repeat!important;opacity:1!important}.rule:after{display:none}
article{background:#fff!important;border:0!important;text-align:center;padding:14px 14px 4px}article img{width:72%;margin:0 auto;border-radius:999px 999px 0 0;border:3px solid #1f5f9e;aspect-ratio:4/5;object-fit:cover}
.row{flex-direction:column;align-items:center;gap:2px}h2{color:#1f5f9e!important;flex:none!important}.pr{color:#1f5f9e!important}
footer{background:linear-gradient(180deg,transparent,rgba(31,95,158,.08))}`},
 bar:{bg:'#0b0b0d',card:'#0b0b0d',ink:'#ece6da',mut:'#a59d8e',acc:'#e8c36a',h:'',body:'',art:'',css:`body{background:#0b0b0d radial-gradient(90% 40% at 50% -10%,rgba(232,195,106,.18),transparent)!important;color:#ece6da}
h1{font:600 clamp(22px,6vw,32px)/1.3 -apple-system,"Helvetica Neue",sans-serif!important;letter-spacing:.36em!important;color:#e8c36a;text-shadow:0 0 18px rgba(232,195,106,.7)}.sub{text-transform:uppercase;letter-spacing:.2em;font:500 12px -apple-system,sans-serif!important;color:#a59d8e}
.rule{color:#e8c36a;box-shadow:0 0 12px #e8c36a}main{gap:2px 26px!important}@media(min-width:0){main{grid-template-columns:1fr 1fr!important}}
article{background:transparent!important;border:0!important;border-bottom:1px solid rgba(232,195,106,.3)!important;padding:10px 0}article img{width:56px;height:56px;border-radius:50%;object-fit:cover;border:1px solid #e8c36a;box-shadow:0 0 10px rgba(232,195,106,.5);margin:0 0 6px}
.tx{padding:0!important}.row{flex-direction:column;align-items:flex-start;gap:2px}h2{font:600 13px -apple-system,sans-serif!important;letter-spacing:.16em;text-transform:uppercase;color:#e8c36a;text-shadow:0 0 8px rgba(232,195,106,.55)}
.pr{font:600 14px -apple-system,sans-serif!important;color:#ece6da!important}.tx p{font-size:12.5px!important;color:#a59d8e}`}};
/* o: {shop, sub, items:[{title|name, price, desc, url}], logo (data URL), theme, color, tpl } → HTML string */
async function buildMenuHtml(o,onStep){
  const en=EN(),lang=en?'en':'el',shop=(o.shop||'').trim(),sub=(o.sub||'').trim(),items=(o.items||[]).filter(m=>m&&m.url);
  const tpl=o.tpl!==undefined?o.tpl:(window.FFCatalog&&FFCatalog.themeGet?FFCatalog.themeGet().tpl:null);   /* v1.09: premium template, same as the PDF */
  const TH=TPLQR[tpl]||themeCss(o.theme||'noir',o.color)||themeCss('noir');
  const out=[];for(let i=0;i<items.length;i++){if(onStep)onStep(i,items.length);
    const im=await compress(items[i].url,960,.72,TH.card);if(im)out.push({im,t:titleOf(items[i]),p:price(items[i].price),d:(items[i].desc||'').trim(),a:(window.FFCatalog?FFCatalog.algList(items[i].alg):[])});await sleep(0)}
  let logo=null;if(o.logo){const l=await compress(o.logo,360,.9,null);if(l)logo=l}
  const title=(shop?shop+' · ':'')+tr('Μενού');
  let css=`*{box-sizing:border-box}html{-webkit-text-size-adjust:100%}body{margin:0;background:#0b0a09;color:#f5efe4;font:16px/1.5 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif;
background-image:radial-gradient(120% 50% at 50% -10%,#221d17 0,#0b0a09 60%);background-attachment:fixed;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)}
header{text-align:center;padding:36px 20px 18px}header img{display:block;margin:0 auto 14px;max-width:150px;max-height:86px;object-fit:contain}
h1{margin:0;font:italic 500 clamp(30px,8vw,44px)/1.15 Georgia,"Times New Roman",serif;letter-spacing:.01em}
.sub{margin:8px 0 0;color:#a59b8c;font-size:14px}.rule{width:72px;height:2px;margin:18px auto 0;background:linear-gradient(90deg,transparent,#c9a86a,transparent)}
main{max-width:980px;margin:0 auto;padding:8px 16px 24px;display:grid;gap:18px}@media(min-width:700px){main{grid-template-columns:1fr 1fr}}
article{background:linear-gradient(180deg,#1d1a16,#141210);border:1px solid #2a2622;border-radius:20px;overflow:hidden;box-shadow:0 18px 40px -24px #000}
article img{display:block;width:100%;height:auto;background:#1a1714}.tx{padding:14px 16px 16px}
.row{display:flex;align-items:baseline;gap:12px}h2{margin:0;flex:1;font-size:19px;font-weight:600;line-height:1.3}
.pr{flex:none;color:#c9a86a;font-weight:600;font-size:18px;font-variant-numeric:tabular-nums;white-space:nowrap}
.tx p{margin:6px 0 0;color:#b3a998;font-size:15px}
footer{text-align:center;padding:10px 20px 34px;color:#7d7466;font-size:12px;letter-spacing:.04em}footer a{color:#c9a86a;text-decoration:none}`;
  /* v1.06: formal for every theme — serif capitals title, ornament rule, names and prices in one upright serif, italic descriptions, quiet frames */
  const FORMAL=`h1{font:500 clamp(24px,6.6vw,36px)/1.25 "Noto Serif Display",Georgia,"Times New Roman",serif!important;letter-spacing:.12em!important;text-transform:none!important}
.sub{font:italic 400 16px/1.4 "Noto Serif Display",Georgia,serif!important;letter-spacing:.01em}
.rule{width:150px!important;height:1px!important;background:currentColor!important;opacity:.45;position:relative;margin:20px auto 4px!important;display:block!important}
.rule:after{content:"";position:absolute;left:50%;top:50%;width:7px;height:7px;background:inherit;transform:translate(-50%,-50%) rotate(45deg);opacity:1}
h2{font:500 19px/1.3 "Noto Serif Display",Georgia,serif!important;letter-spacing:.01em}
.pr{font:500 18px "Noto Serif Display",Georgia,serif!important;color:inherit!important;font-variant-numeric:lining-nums tabular-nums}
.tx p{font:italic 400 15px/1.5 "Noto Serif Display",Georgia,serif!important}
article{border-radius:3px!important;box-shadow:none!important}header{border-radius:0!important}
footer{font-family:"Noto Serif Display",Georgia,serif;letter-spacing:.06em}
.al{font:500 11px/1 -apple-system,"Segoe UI",sans-serif;vertical-align:super;opacity:.75;margin-left:4px;white-space:nowrap}.al abbr{text-decoration:none;border-bottom:1px dotted currentColor;cursor:help}
.leg{max-width:980px;margin:6px auto 0;padding:14px 20px;font-size:14px;opacity:.85}.leg h3{margin:0 0 6px;font:500 13px "Noto Serif Display",Georgia,serif;letter-spacing:.14em;text-transform:uppercase}
.leg ol{margin:0;padding-left:22px;columns:2;column-gap:24px}.leg li{margin:0 0 2px}.leg p{margin:8px 0 0;font-style:italic}`;
  if(TH.acc!=='#c9a86a'||TH.bg!=='#0b0a09'){css+=`body{background:${TH.bg};color:${TH.ink};${TH.body?TH.body+';':'background-image:none'}}h1{font:${TH.h}}.sub,.tx p{color:${TH.mut}}.pr,footer a{color:${TH.acc}}.rule{background:${TH.acc}}article{background:${TH.card};${TH.art}}article img{background:${TH.card}}footer{color:${TH.mut}}`+(TH.extra||'')}
  css+=FORMAL;if(TPLQR[tpl])css+=TPLQR[tpl].css;
  const AL=window.FFCatalog?FFCatalog.ALG[en?'en':'el']:null,algUsed=[...new Set(out.flatMap(d=>d.a))].sort((a,b)=>a-b);
  const sup=a=>a.length&&AL?` <span class="al">${a.map(n=>`<abbr title="${esc(AL[n-1])}">${n}</abbr>`).join('·')}</span>`:'';
  const art=out.map(d=>`<article><img src="${d.im.src}" width="${d.im.w}" height="${d.im.h}" alt="${esc(d.t)}" loading="lazy"><div class="tx"><div class="row"><h2>${esc(d.t)}${sup(d.a)}</h2>${d.p?`<span class="pr">${esc(d.p)}</span>`:''}</div>${d.d?`<p>${esc(d.d)}</p>`:''}</div></article>`).join('\n');
  return `<!DOCTYPE html>
<html lang="${lang}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cut">
<title>${esc(title)}</title><meta name="theme-color" content="${o.theme==='modern'?TH.acc:TH.bg}"><meta name="generator" content="Foodfoto Cam v${VER} (build ${BUILD}) · foodfoto.gr">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Noto+Serif+Display:ital,wght@0,400;0,500;1,400&display=swap" rel="stylesheet">
<style>${css}</style></head><body>
<header>${logo?`<img src="${logo.src}" alt="${esc(shop||'Logo')}">`:''}<h1>${esc(String(shop||tr('Μενού')).toLocaleUpperCase('el').normalize('NFD').replace(/[\u0301\u0308]/g,'').normalize('NFC'))}</h1>${sub?`<p class="sub">${esc(sub)}</p>`:''}<div class="rule"></div></header>
<main>
${art}
</main>
${algUsed.length&&AL?`<section class="leg"><h3>${en?'Allergens':'Αλλεργιογόνα'}</h3><ol>${algUsed.map(n=>`<li value="${n}">${esc(AL[n-1])}</li>`).join('')}</ol><p>${esc(FFCatalog.ALG_NOTE[en?'en':'el'])}</p></section>`:''}
${TPLQR[tpl]?'':'<footer>Made with <a href="https://www.foodfoto.gr/?from=qrmenu">Foodfoto Cam · foodfoto.gr</a></footer>'}
</body></html>`}

/* QR */
let qrP=null;
function loadQR(){if(window.qrcode)return Promise.resolve(window.qrcode);if(qrP)return qrP;
  qrP=loadScript(BASE+'qr.js?v=101').then(()=>{if(!window.qrcode)throw new Error('qrcode missing');return window.qrcode}).catch(e=>{qrP=null;throw e});return qrP}
async function makeQR(text){const Q=await loadQR();if(Q.stringToBytesFuncs&&Q.stringToBytesFuncs['UTF-8'])Q.stringToBytes=Q.stringToBytesFuncs['UTF-8'];
  const q=Q(0,'M');q.addData(text,'Byte');q.make();return q}
/* draws the QR with its 4-module quiet zone into the square (X,Y,size); returns the module size */
function drawQR(x,q,X,Y,size,dark,light){const n=q.getModuleCount(),tot=n+8,s=Math.floor(size/tot),o=Math.floor((size-s*tot)/2);
  x.fillStyle=light||'#fff';x.fillRect(X,Y,size,size);x.fillStyle=dark||'#000';
  for(let r=0;r<n;r++)for(let c=0;c<n;c++)if(q.isDark(r,c))x.fillRect(X+o+(c+4)*s,Y+o+(r+4)*s,s,s);return s}
function fitText(x,t,font,size,maxW,min){let s=size;do{x.font=font.replace('{s}',s)}while(x.measureText(t).width>maxW&&(s-=2)>=min);
  if(x.measureText(t).width>maxW){while(t.length>1&&x.measureText(t+'…').width>maxW)t=t.slice(0,-1);t+='…'}return t}
function shortUrl(u){return u.replace(/^https?:\/\//,'').replace(/\/$/,'')}
async function qrPng(q,url,shop){await fontsReady();const W=1200,H=1520,c=mk(W,H),x=c.getContext('2d');
  x.fillStyle='#ffffff';x.fillRect(0,0,W,H);drawQR(x,q,100,80,1000,'#000','#fff');
  x.textAlign='center';x.fillStyle='#14110d';
  if(shop){const t=fitText(x,shop,'italic 500 {s}px '+F_SER,64,W-160,36);x.fillText(t,W/2,1180)}
  x.fillStyle='#c9a86a';x.fillRect(W/2-70,shop?1214:1150,140,4);
  x.fillStyle='#14110d';x.font='600 40px '+F_UI;x.fillText(tr('Σκάναρε για το μενού'),W/2,shop?1290:1240);
  x.fillStyle='#655d52';const u=fitText(x,shortUrl(url),'400 {s}px '+F_UI,28,W-160,18);x.fillText(u,W/2,shop?1350:1300);
  x.font='400 22px '+F_UI;x.fillText('foodfoto.gr',W/2,H-50);return c}
/* A6 portrait card at 300 dpi (1240×1748), for a table stand */
async function qrCard(q,url,shop,sub,logo){await fontsReady();const W=1240,H=1748,c=mk(W,H),x=c.getContext('2d');
  x.fillStyle='#faf7f1';x.fillRect(0,0,W,H);
  x.strokeStyle='#c9a86a';x.lineWidth=4;x.strokeRect(46,46,W-92,H-92);x.lineWidth=1.5;x.strokeRect(62,62,W-124,H-124);
  let y=150;const im=logo?await loadImg(logo):null;
  if(im&&im.naturalWidth){const s=Math.min(320/im.naturalWidth,150/im.naturalHeight),w=im.naturalWidth*s,h=im.naturalHeight*s;x.drawImage(im,(W-w)/2,y-30,w,h);y+=h+40}
  x.textAlign='center';x.fillStyle='#1d1a16';
  if(shop){const t=fitText(x,shop,'italic 500 {s}px '+F_SER,92,W-220,44);x.fillText(t,W/2,y+60);y+=96}
  if(sub){x.fillStyle='#655d52';const t=fitText(x,sub,'400 {s}px '+F_UI,34,W-220,20);x.fillText(t,W/2,y+40);y+=60}
  x.fillStyle='#c9a86a';x.fillRect(W/2-90,y+20,180,4);y+=70;
  x.fillStyle='#1d1a16';x.font='600 54px '+F_UI;x.fillText(tr('Το μενού μας'),W/2,y+40);y+=70;
  x.fillStyle='#655d52';x.font='400 34px '+F_UI;x.fillText(tr('Σκάναρε με την κάμερα του κινητού'),W/2,y+30);y+=70;
  const qs=Math.min(W-360,H-y-230),qx=(W-qs)/2;x.fillStyle='#fff';x.fillRect(qx-16,y-16,qs+32,qs+32);drawQR(x,q,qx,y,qs,'#000','#fff');y+=qs+70;
  x.fillStyle='#655d52';const u=fitText(x,shortUrl(url),'400 {s}px '+F_UI,30,W-240,18);x.fillText(u,W/2,y);
  x.font='400 24px '+F_UI;x.fillStyle='#9a8f80';x.fillText('foodfoto.gr',W/2,H-96);return c}
function normUrl(v){v=String(v||'').trim();if(!v)return '';if(!/^[a-z][a-z0-9+.-]*:\/\//i.test(v))v='https://'+v;
  try{const u=new URL(v);if(!/^https?:$/.test(u.protocol)||!/\.[a-z]{2,}$/i.test(u.hostname))return '';return u.href}catch(e){return ''}}

function openQR(){const items=menu().map(ensureMeta);
  const m=openModal(tr('QR μενού'),'ffm-qr'),pref=lsGet(QKEY,{})||{},bk=brandKit(),cat=lsGet('ffcam_catalog',{})||{};
  const shop=el('input',{type:'text',id:'ffmShop',maxlength:'60',autocomplete:'organization',placeholder:tr('Όνομα καταστήματος')});
  const sub=el('input',{type:'text',id:'ffmSub',maxlength:'90',placeholder:tr('Διεύθυνση · τηλέφωνο (προαιρετικό)')});
  shop.value=pref.shop||(bk&&bk.name)||cat.shop||'';sub.value=pref.sub!=null?pref.sub:(cat.sub||'');
  const thumbs=el('div',{cls:'ffm-thumbs'},items.slice(0,12).map((d,i)=>el('button',{type:'button','data-i':String(i),'aria-label':tr('Στοιχεία πιάτου')+' · '+(titleOf(d)||i+1)},[el('img',{src:d.url,alt:''}),el('span',{text:price(d.price)||'—'})])));
  const editB=el('button',{type:'button',text:tr('Επεξεργασία πιάτων')});
  const htmlB=el('button',{type:'button',cls:'btnR',text:tr('Λήψη σελίδας (HTML)')}),shB=el('button',{type:'button',text:tr('Κοινοποίηση'),hidden:true}),pvB=el('a',{cls:'ffm-a',target:'_blank',rel:'noopener',text:tr('Προεπισκόπηση'),hidden:true});
  const st1=el('p',{cls:'ffm-st',role:'status','aria-live':'polite'});
  const url=el('input',{type:'url',id:'ffmUrl',inputmode:'url',autocomplete:'url',placeholder:EN()?'https://www.your-shop.com/menu.html':'https://www.to-magazi-sou.gr/menu.html',spellcheck:'false'});url.value=pref.url||'';
  const pvF=el('iframe',{cls:'ffm-qpvf',title:tr('Προεπισκόπηση'),sandbox:'allow-same-origin',loading:'eager'}),pvSt=el('p',{cls:'ffm-note',text:tr('Ετοιμάζω την προεπισκόπηση…')});
  const pvBox=el('div',{cls:'ffm-qpv'},[el('h3',{text:tr('Προεπισκόπηση: έτσι θα το δει ο πελάτης στο κινητό')}),el('div',{cls:'ffm-phone'},[pvF]),pvSt]);
  const cv=el('canvas',{cls:'ffm-qrc',width:'10',height:'10','aria-label':'QR'});const qrBox=el('div',{cls:'ffm-qrbox',hidden:true},[cv]);
  const pngB=el('button',{type:'button',cls:'btnR',text:tr('Λήψη QR (PNG)'),disabled:true}),pdfB=el('button',{type:'button',text:tr('Καρτελάκι τραπεζιού A6 (PDF)'),disabled:true});
  const st2=el('p',{cls:'ffm-st',role:'status','aria-live':'polite'});
  const sh0=window.FFCatalog&&FFCatalog.themeGet?FFCatalog.themeGet():{theme:'ivory',color:'#1f6f5c'};   /* v1.08: the one shared menu style */
  let theme=THEMES.some(t=>t[0]===pref.theme)?pref.theme:sh0.theme,color=pref.color||sh0.color;
  const steps=el('ol',{cls:'ffm-steps'},[
    ['Φτιάξε το μενού σου','τίτλοι, περιγραφές, τιμές, κατηγορίες'],['Διάλεξε πρότυπο','5 στυλ, ακριβώς από κάτω'],
    ['Βάλε το QR στα τραπέζια','ο πελάτης βλέπει το μενού στο κινητό'],['Διόρθωσε όποτε θέλεις','τιμές, φωτογραφίες, πιάτα, στυλ · το QR μένει ίδιο']
  ].map(([a,b])=>el('li',{},[el('b',{text:tr(a)}),el('span',{text:tr(b)})])));
  const thRow=el('div',{cls:'ffm-themes',role:'radiogroup','aria-label':tr('Πρότυπο')},THEMES.map(([k,l])=>el('button',{type:'button',cls:'ffm-th th-'+k,'data-k':k,role:'radio'},[el('i'),el('span',{text:tr(l)})])));
  const colI=el('input',{type:'color',value:color,'aria-label':tr('Χρώμα μαγαζιού'),cls:'ffm-col'});
  const thSee=el('a',{cls:'ffm-a',target:'_blank',rel:'noopener',href:'https://www.foodfoto.gr/m/protypa/',text:tr('Δες όλα τα πρότυπα ↗')});
  const paintTh=()=>{[...thRow.children].forEach(b=>b.setAttribute('aria-checked',String(b.dataset.k===theme)));colI.hidden=theme!=='modern'};paintTh();
  m.body.append(
    el('p',{cls:'ffm-note',text:tr('Μια σελίδα μενού για κινητά, με τις φωτογραφίες, τις τιμές και τις περιγραφές σου, και ένα QR για τα τραπέζια.')}),
    steps,
    el('h3',{text:tr('Στυλ χρωμάτων')}),thRow,el('div',{cls:'ffm-row ffm-thx'},[colI,thSee]),el('p',{cls:'ffm-note',text:tr('Ίδιο στυλ με τον κατάλογο PDF: όποια αλλαγή κάνεις εδώ ή εκεί ισχύει και στα δύο.')}),
    el('label',{cls:'ffm-f',for:'ffmShop'},[el('span',{text:tr('Όνομα καταστήματος')}),shop]),
    el('p',{cls:'ffm-warn',text:tr('Διάλεξε προσεκτικά το όνομα: από αυτό βγαίνει η διεύθυνση της σελίδας σου, που είναι μέσα στο QR. Τα πιάτα και οι τιμές αλλάζουν όποτε θέλεις, η διεύθυνση όμως μένει η ίδια για πάντα.')}),
    el('label',{cls:'ffm-f',for:'ffmSub'},[el('span',{text:tr('Δεύτερη γραμμή')}),sub]),
    el('h3',{text:tr('1. Η σελίδα του μενού')}),thumbs,el('div',{cls:'ffm-row'},[editB]),pvBox,
    el('div',{cls:'ffm-row'},[htmlB,shB,pvB]),st1,
    el('p',{cls:'ffm-warn',text:tr('Σημαντικό: το QR δουλεύει μόνο αφού ανεβάσεις αυτό το αρχείο κάπου στο ίντερνετ, π.χ. στην ιστοσελίδα σου. Το Foodfoto Cam δεν το ανεβάζει για σένα.')}),
    el('h3',{text:tr('2. Το QR για τα τραπέζια')}),
    el('label',{cls:'ffm-f',for:'ffmUrl'},[el('span',{text:tr('Η διεύθυνση όπου θα ανεβάσεις τη σελίδα')}),url]),
    qrBox,el('div',{cls:'ffm-row'},[pngB,pdfB]),st2,
    el('p',{cls:'ffm-note',text:tr('Σκάναρε το QR με το κινητό σου για να ελέγξεις ότι ανοίγει τη σελίδα, πριν το τυπώσεις.')}));
  const save=()=>lsSet(QKEY,{shop:shop.value.trim(),sub:sub.value.trim(),url:url.value.trim(),theme,color});
  let page=null,pvUrl=null,q=null,qUrl='';
  m.cleanup.push(()=>{if(pvUrl)URL.revokeObjectURL(pvUrl)});
  let pvT=0,pvG=0;
  async function livePv(){const my=++pvG;if(!menu().length){pvBox.hidden=true;return}pvBox.hidden=false;
    try{const html=await buildMenuHtml({shop:shop.value,sub:sub.value,items:menu(),logo:logoSrc(),theme,color});if(my!==pvG||modal!==m)return;
      const y=(()=>{try{return pvF.contentWindow.scrollY||0}catch(e){return 0}})();pvF.srcdoc=html;pvF.onload=()=>{try{pvF.contentWindow.scrollTo(0,y)}catch(e){}};pvSt.textContent=''}
    catch(e){console.warn('qr preview',e)}}
  const pvSoon=()=>{clearTimeout(pvT);pvT=setTimeout(livePv,400)};m.cleanup.push(()=>{clearTimeout(pvT);pvG++});
  const stale=()=>{page=null;shB.hidden=true;pvB.hidden=true;status(st1,'');pvSoon()};
  [shop,sub].forEach(i=>i.addEventListener('input',()=>{save();stale()}));
  thRow.addEventListener('click',e=>{const b=e.target.closest('button[data-k]');if(!b)return;theme=b.dataset.k;paintTh();save();stale();track('qr-theme-'+theme)});
  colI.addEventListener('input',()=>{color=colI.value;save();stale()});
  const ed=i=>{closeModal();openEdit(i)};
  thumbs.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(b)ed(+b.dataset.i)});editB.addEventListener('click',()=>ed(0));
  editB.disabled=!items.length;
  async function make(){if(!menu().length){status(st1,tr('Πρόσθεσε πρώτα πιάτα στο «Το μενού μου».'),true);return null}
    status(st1,tr('Ετοιμάζω τη σελίδα…'));htmlB.disabled=true;
    try{const html=await buildMenuHtml({shop:shop.value,sub:sub.value,items:menu(),logo:logoSrc(),theme,color});
      const blob=new Blob([html],{type:'text/html'}),f=(fslug(shop.value)||'menu')+'-menu.html';
      page={blob,f};if(pvUrl)URL.revokeObjectURL(pvUrl);pvUrl=URL.createObjectURL(blob);pvB.href=pvUrl;pvB.hidden=false;
      shB.hidden=!canShareType('text/html');status(st1,tr('Έτοιμη η σελίδα: {f} · {s}',{f,s:fmtSize(blob.size)}));return page}
    finally{htmlB.disabled=false}}
  htmlB.addEventListener('click',async()=>{const p=page||await make();if(p){dlBlob(p.blob,p.f);track('qr-html')}});
  shB.addEventListener('click',async()=>{const p=page||await make();if(p&&!(await shareFile(p.blob,p.f)))status(st1,tr('Η κοινοποίηση δεν υποστηρίζεται εδώ. Χρησιμοποίησε τη λήψη.'),true)});
  let uT=0;
  async function refreshQR(){const u=normUrl(url.value);qUrl=u;pngB.disabled=pdfB.disabled=!u;
    if(!u){qrBox.hidden=true;q=null;status(st2,url.value.trim()?tr('Γράψε μια διεύθυνση σαν https://www.to-magazi-sou.gr/menu.html'):'',!!url.value.trim());return}
    try{const qq=await makeQR(u);if(qUrl!==u)return;q=qq;const n=q.getModuleCount()+8,s=Math.max(4,Math.floor(232/n));cv.width=cv.height=n*s;
      drawQR(cv.getContext('2d'),q,0,0,n*s,'#000','#fff');qrBox.hidden=false;status(st2,shortUrl(u))}
    catch(e){q=null;pngB.disabled=pdfB.disabled=true;status(st2,tr('Δεν φόρτωσε η γεννήτρια QR. Δοκίμασε ξανά.'),true)}}
  url.addEventListener('input',()=>{save();clearTimeout(uT);uT=setTimeout(refreshQR,250)});
  url.addEventListener('blur',()=>{const u=normUrl(url.value);if(u&&u!==url.value){url.value=u;save()}});
  pngB.addEventListener('click',async()=>{if(!q)await refreshQR();if(!q)return;const c=await qrPng(q,qUrl,shop.value.trim());
    const b=await toBlob(c,'image/png');dlBlob(b,(fslug(shop.value)||'menu')+'-qr.png');track('qr-png')});
  pdfB.addEventListener('click',async()=>{if(!q)await refreshQR();if(!q)return;
    if(!window.FFCatalog||!FFCatalog.loadJsPDF){status(st2,tr('Δεν φόρτωσε το εργαλείο PDF. Έλεγξε τη σύνδεση στο ίντερνετ και δοκίμασε ξανά.'),true);return}
    status(st2,tr('Φτιάχνω το PDF…'));pdfB.disabled=true;let J;
    try{J=await FFCatalog.loadJsPDF()}catch(e){status(st2,tr('Δεν φόρτωσε το εργαλείο PDF. Έλεγξε τη σύνδεση στο ίντερνετ και δοκίμασε ξανά.'),true);pdfB.disabled=false;return}
    try{const c=await qrCard(q,qUrl,shop.value.trim(),sub.value.trim(),logoSrc()),doc=new J({orientation:'portrait',unit:'mm',format:'a6',compress:true}),
        f=(fslug(shop.value)||'menu')+'-qr-a6.pdf';
      doc.setProperties({title:(shop.value.trim()||'Menu')+' · QR',creator:'Foodfoto Cam v'+VER+' - foodfoto.gr'});
      doc.addImage(c.toDataURL('image/jpeg',.92),'JPEG',0,0,105,148,undefined,'NONE');doc.save(f);status(st2,tr('Αποθηκεύτηκε ως «{f}».',{f}));track('qr-pdf')}
    catch(e){console.warn(e);status(st2,tr('Δεν φόρτωσε το εργαλείο PDF. Έλεγξε τη σύνδεση στο ίντερνετ και δοκίμασε ξανά.'),true)}
    pdfB.disabled=false});
  if(!items.length)status(st1,tr('Πρόσθεσε πρώτα πιάτα στο «Το μενού μου».'),true);
  refreshQR();livePv();track('qr-open')}

/* =====================================================================
   (9) HISTORY: last 20 exported photos in IndexedDB
   ===================================================================== */
const DBN='ffcam',STN='history',HMAX=20;
let dbP=null,hOk=!!window.indexedDB,hNote='';
function db(){if(dbP)return dbP;
  dbP=new Promise((ok,no)=>{if(!window.indexedDB){no(new Error('no indexedDB'));return}let r;try{r=indexedDB.open(DBN,1)}catch(e){no(e);return}
    r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains(STN))d.createObjectStore(STN,{keyPath:'id',autoIncrement:true})};
    r.onsuccess=()=>{const d=r.result;d.onversionchange=()=>{d.close();dbP=null};ok(d)};r.onerror=()=>no(r.error);r.onblocked=()=>no(new Error('blocked'))})
   .catch(e=>{dbP=null;hOk=false;throw e});return dbP}
function req(mode,fn){return db().then(d=>new Promise((ok,no)=>{let t;try{t=d.transaction(STN,mode)}catch(e){no(e);return}
  const s=t.objectStore(STN);let res;try{const r=fn(s);if(r)r.onsuccess=()=>{res=r.result}}catch(e){no(e);return}
  t.oncomplete=()=>ok(res);t.onerror=e=>{e.preventDefault&&e.preventDefault();no(t.error)};t.onabort=()=>no(t.error||new Error('abort'))}))}
const hAll=()=>req('readonly',s=>s.getAll()).then(a=>(a||[]).sort((x,y)=>y.id-x.id));
const hDel=id=>req('readwrite',s=>s.delete(id));
const hClear=()=>req('readwrite',s=>s.clear());
const isQuota=e=>e&&(e.name==='QuotaExceededError'||e.code===22||/quota/i.test(String(e.message||e)));
async function hTrim(keep){const a=await hAll();for(const r of a.slice(keep))await hDel(r.id)}
async function hPut(rec){try{await req('readwrite',s=>s.add(rec))}
  catch(e){if(e&&e.name==='DataCloneError'&&rec.blob instanceof Blob){rec.buf=await rec.blob.arrayBuffer();delete rec.blob;return hPut(rec)}
    if(!isQuota(e))throw e;
    /* storage full: drop the oldest half and try once more */
    hNote=tr('Ο χώρος της συσκευής γέμισε: σβήστηκαν οι παλαιότερες φωτογραφίες του ιστορικού.');
    try{const a=await hAll();await hTrim(Math.floor(a.length/2));await req('readwrite',s=>s.add(rec))}catch(e2){if(!isQuota(e2))throw e2}}
  try{await hTrim(HMAX)}catch(e){}}
const recBlob=r=>r.blob instanceof Blob?r.blob:new Blob([r.buf||new ArrayBuffer(0)],{type:r.type||'image/jpeg'});
function curFile(){const s=ST()||{},n=(($('dname')&&$('dname').value)||'piato').trim().replace(/[^\p{L}\p{N}]+/gu,'-'),
  src=($('fin')&&$('fin').getAttribute('src'))||'';return `${n}_${String(s.ratio||'1:1').replace(':','x')}.${src.startsWith('data:image/png')?'png':'jpg'}`}
let lastSig='',hBusy=Promise.resolve();
function record(via){const fin=$('fin'),src=fin&&fin.getAttribute('src');if(!src||!/^data:image\//.test(src)||!hOk)return;
  const sig=hashStr(src),name=(($('dname')&&$('dname').value)||'').trim(),file=curFile();
  hBusy=hBusy.then(async()=>{try{
    if(sig===lastSig){/* same photo again (e.g. saved, then shared): keep one entry */
      const a=await hAll();const r=a[0];if(r&&r.sig===sig){if(!r.via.includes(via)){r.via.push(via);await req('readwrite',s=>s.put(r))}return}}
    const blob=await (await fetch(src)).blob(),im=await loadImg(src);if(!im)return;
    const k=Math.min(1,300/Math.max(im.naturalWidth,im.naturalHeight)),c=mk(Math.round(im.naturalWidth*k),Math.round(im.naturalHeight*k)),x=c.getContext('2d');
    x.fillStyle='#1a1714';x.fillRect(0,0,c.width,c.height);x.imageSmoothingQuality='high';x.drawImage(im,0,0,c.width,c.height);
    await hPut({ts:Date.now(),name,file,w:im.naturalWidth,h:im.naturalHeight,size:blob.size,type:blob.type||'image/jpeg',blob,thumb:c.toDataURL('image/jpeg',.7),sig,via:[via]});
    lastSig=sig;if(hView)hView()}
    catch(e){if(!isQuota(e))console.warn('history',e)}})}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('#dlB,#shB,#addMenu');if(!b)return;
  record(b.id==='dlB'?'save':b.id==='shB'?'share':'menu')},true);
let hView=null;
function fmtDate(ts){try{return new Date(ts).toLocaleString(EN()?'en-GB':'el-GR',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}catch(e){return new Date(ts).toISOString().slice(0,16)}}
function openHistory(){const m=openModal(tr('Ιστορικό'),'ffm-hist');
  const intro=el('p',{cls:'ffm-note',text:tr('Οι τελευταίες 20 φωτογραφίες που αποθήκευσες, κοινοποίησες ή πρόσθεσες στο μενού. Μένουν μόνο σε αυτή τη συσκευή.')});
  const grid=el('div',{cls:'ffm-hgrid'}),det=el('div',{cls:'ffm-hdet',hidden:true}),st=el('p',{cls:'ffm-st',role:'status','aria-live':'polite'});
  const clr=el('button',{type:'button',cls:'ffm-mini',text:tr('Διαγραφή όλων'),hidden:true});
  m.body.append(intro,grid,det,st,el('div',{cls:'ffm-row'},[clr]));
  let recs=[],urls=[];const free=()=>{urls.forEach(u=>URL.revokeObjectURL(u));urls=[]};m.cleanup.push(free,()=>{hView=null});
  async function list(){if(!hOk){status(st,tr('Το ιστορικό δεν είναι διαθέσιμο σε αυτό το πρόγραμμα περιήγησης (π.χ. ιδιωτική περιήγηση).'),true);return}
    try{recs=await hAll()}catch(e){hOk=false;status(st,tr('Το ιστορικό δεν είναι διαθέσιμο σε αυτό το πρόγραμμα περιήγησης (π.χ. ιδιωτική περιήγηση).'),true);return}
    grid.textContent='';clr.hidden=!recs.length;
    if(!recs.length){grid.appendChild(el('p',{cls:'ffm-empty',text:tr('Δεν υπάρχει ακόμη τίποτα. Κάθε φωτογραφία που αποθηκεύεις μπαίνει εδώ.')}));}
    recs.forEach(r=>grid.appendChild(el('button',{type:'button',cls:'ffm-hit','data-id':String(r.id),'aria-label':(r.name||r.file)+' · '+fmtDate(r.ts)},
      [el('img',{src:r.thumb,alt:''}),el('span',{text:fmtDate(r.ts)})])));
    if(hNote){status(st,hNote);hNote=''}}
  hView=()=>{if(det.hidden)list()};
  function detail(r){free();const b=recBlob(r),u=URL.createObjectURL(b);urls.push(u);grid.hidden=true;intro.hidden=true;clr.hidden=true;det.hidden=false;det.textContent='';status(st,'');
    const back=el('button',{type:'button',cls:'ffm-mini',text:'‹ '+tr('Πίσω')});
    const dl=el('button',{type:'button',cls:'btnR',text:tr('Λήψη')}),sh=el('button',{type:'button',text:tr('Κοινοποίηση')}),
      add=el('button',{type:'button',text:tr('Πρόσθεσε στο μενού')}),del=el('button',{type:'button',cls:'ffm-del',text:tr('Διαγραφή')});
    det.append(back,el('img',{src:u,alt:r.name||r.file}),
      el('p',{cls:'ffm-hinfo'},[el('b',{text:r.name||dishName(r.file)||r.file}),el('span',{text:`${fmtDate(r.ts)} · ${r.w}×${r.h} · ${fmtSize(r.size||b.size)}`})]),
      el('div',{cls:'ffm-row'},[dl,sh]),el('div',{cls:'ffm-row'},[add,del]));
    back.addEventListener('click',()=>{det.hidden=true;grid.hidden=false;intro.hidden=false;list()});
    dl.addEventListener('click',()=>{dlBlob(b,r.file||'foodfoto.jpg');track('history-save')});
    sh.addEventListener('click',async()=>{if(!(await shareFile(b,r.file||'foodfoto.jpg')))status(st,tr('Η κοινοποίηση δεν υποστηρίζεται εδώ. Χρησιμοποίησε τη λήψη.'),true)});
    add.addEventListener('click',async()=>{const s=ST(),A=APP();if(!s||!A)return;const url=await blobToDataURL(b.type?b:new Blob([b],{type:r.type}));
      const it={name:r.file||'piato.jpg',url};if(r.name)it.title=r.name;ensureMeta(it);s.menu.push(it);try{A.renderMenu()}catch(e){}status(st,tr('Προστέθηκε στο μενού.'));track('history-menu')});
    del.addEventListener('click',async()=>{try{await hDel(r.id)}catch(e){}back.click();status(st,tr('Διαγράφηκε.'))})}
  grid.addEventListener('click',e=>{const b=e.target.closest('.ffm-hit');if(!b)return;const r=recs.find(x=>x.id===+b.dataset.id);if(r)detail(r)});
  clr.addEventListener('click',async()=>{if(!confirm(tr('Σίγουρα; Θα σβηστούν όλες οι φωτογραφίες του ιστορικού.')))return;try{await hClear()}catch(e){}lastSig='';list()});
  list();track('history-open')}

/* =====================================================================
   (10) BEFORE / AFTER VIDEO for Reels (1080×1920, 5 s)
   ===================================================================== */
const VW=1080,VH=1920,VDUR=5;
const vidOK=()=>!!(window.MediaRecorder&&HTMLCanvasElement.prototype.captureStream);
function pickMime(){const L=['video/mp4;codecs=avc1.42E01E','video/mp4;codecs=avc1','video/mp4','video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'];
  for(const t of L)try{if(MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t))return t}catch(e){}return ''}
function beforeSrc(){const p=$('prev'),s=ST();if(!p||!p.width||!p.height||!s||!s.orig)return null;
  const c=s.crop;if(c&&c.W===p.width&&c.H===p.height)return {img:p,sx:c.sx,sy:c.sy,sw:c.cw,sh:c.ch};return {img:p,sx:0,sy:0,sw:p.width,sh:p.height}}
function rrect(x,X,Y,W,H,r){x.beginPath();x.moveTo(X+r,Y);x.arcTo(X+W,Y,X+W,Y+H,r);x.arcTo(X+W,Y+H,X,Y+H,r);x.arcTo(X,Y+H,X,Y,r);x.arcTo(X,Y,X+W,Y,r);x.closePath()}
/* full 1080×1920 frame for one state: blurred backdrop + photo card */
function frameOf(src,sx,sy,sw,sh,box,title){const c=mk(VW,VH),x=c.getContext('2d');
  /* backdrop: the photo scaled down and back up (blur that works in every browser), darkened */
  const t=mk(27,48),tx=t.getContext('2d'),k=Math.max(27/sw,48/sh);tx.imageSmoothingQuality='high';
  tx.drawImage(src,sx+(sw-27/k)/2,sy+(sh-48/k)/2,27/k,48/k,0,0,27,48);x.imageSmoothingQuality='high';x.drawImage(t,0,0,VW,VH);
  const g=x.createLinearGradient(0,0,0,VH);g.addColorStop(0,'rgba(11,10,9,.72)');g.addColorStop(.5,'rgba(11,10,9,.5)');g.addColorStop(1,'rgba(11,10,9,.82)');x.fillStyle=g;x.fillRect(0,0,VW,VH);
  x.save();rrect(x,box.x,box.y,box.w,box.h,30);x.clip();x.fillStyle='#1a1714';x.fillRect(box.x,box.y,box.w,box.h);x.drawImage(src,sx,sy,sw,sh,box.x,box.y,box.w,box.h);x.restore();
  x.strokeStyle='rgba(201,168,106,.35)';x.lineWidth=2;rrect(x,box.x,box.y,box.w,box.h,30);x.stroke();
  x.textAlign='center';
  if(title){x.fillStyle='#f5efe4';const tt=fitText(x,title,'italic 500 {s}px '+F_SER,76,VW-160,40);x.fillText(tt,VW/2,box.y-70)}
  x.fillStyle='rgba(245,239,228,.7)';x.font='500 32px '+F_UI;x.fillText('Made with Foodfoto Cam · foodfoto.gr',VW/2,box.y+box.h+110);return c}
function pill(x,t,X,Y,alignRight,a){if(a<=0)return;x.save();x.globalAlpha=a;x.font='600 38px '+F_UI;const w=x.measureText(t).width+52,h=68,px=alignRight?X-w:X;
  rrect(x,px,Y,w,h,34);x.fillStyle=alignRight?'rgba(201,168,106,.95)':'rgba(11,10,9,.72)';x.fill();
  x.fillStyle=alignRight?'#14110d':'#f5efe4';x.textAlign='center';x.textBaseline='middle';x.fillText(t,px+w/2,Y+h/2+2);x.restore()}
const ease=p=>p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;
function endCard(x,a){x.save();x.globalAlpha=a;x.fillStyle='#0b0a09';x.fillRect(0,0,VW,VH);
  const g=x.createRadialGradient(VW/2,VH*.42,0,VW/2,VH*.42,VW*.9);g.addColorStop(0,'rgba(201,168,106,.16)');g.addColorStop(1,'rgba(201,168,106,0)');x.fillStyle=g;x.fillRect(0,0,VW,VH);
  x.textAlign='center';x.fillStyle='#c9a86a';x.font='italic 500 120px '+F_SER;x.fillText('foodfoto.gr',VW/2,VH*.47);
  x.fillRect(VW/2-90,VH*.47+50,180,4);x.fillStyle='#f5efe4';x.font='500 40px '+F_UI;x.fillText('Made with Foodfoto Cam',VW/2,VH*.47+130);x.restore()}
function drawVideoFrame(x,t,F){/* t in seconds: 0–.8 before · .8–3 wipe · 3–4 after · 4–5 end card */
  const w=t<.8?0:t<3?ease((t-.8)/2.2):1,b=F.box;
  x.drawImage(F.before,0,0);
  if(w>0){x.save();x.beginPath();x.rect(0,0,b.x+b.w*w,VH);x.clip();x.drawImage(F.after,0,0);x.restore()}
  if(w>0&&w<1){const lx=b.x+b.w*w;x.fillStyle='#c9a86a';x.shadowColor='rgba(0,0,0,.5)';x.shadowBlur=18;x.fillRect(lx-3,b.y,6,b.h);x.shadowBlur=0;
    x.beginPath();x.arc(lx,b.y+b.h/2,26,0,Math.PI*2);x.fill();x.fillStyle='#14110d';x.beginPath();x.moveTo(lx-6,b.y+b.h/2-9);x.lineTo(lx-15,b.y+b.h/2);x.lineTo(lx-6,b.y+b.h/2+9);x.moveTo(lx+6,b.y+b.h/2-9);x.lineTo(lx+15,b.y+b.h/2);x.lineTo(lx+6,b.y+b.h/2+9);x.fill()}
  pill(x,tr('Πριν'),b.x+24,b.y+24,false,w<.6?1:Math.max(0,1-(w-.6)*4));
  pill(x,tr('Μετά'),b.x+b.w-24,b.y+24,true,w>.4?Math.min(1,(w-.4)*4):0);
  if(t>4)endCard(x,Math.min(1,(t-4)/.35))}
async function videoFrames(){const fin=$('fin'),bs=beforeSrc();if(!fin||!fin.getAttribute('src')||!bs)return null;
  const after=await loadImg(fin.getAttribute('src'));if(!after)return null;await fontsReady();
  const aw=after.naturalWidth,ah=after.naturalHeight,s=Math.min(980/aw,1340/ah),bw=Math.round(aw*s),bh=Math.round(ah*s),box={x:Math.round((VW-bw)/2),y:Math.round(300+(1340-bh)/2),w:bw,h:bh};
  const title=(($('dname')&&$('dname').value)||'').trim();
  return {box,before:frameOf(bs.img,bs.sx,bs.sy,bs.sw,bs.sh,box,title),after:frameOf(after,0,0,aw,ah,box,title)}}
/* records the video; onProg(0..1); resolves {blob, ext, mime} */
async function recordVideo(F,canvas,onProg){const x=canvas.getContext('2d');drawVideoFrame(x,0,F);
  const stream=canvas.captureStream(30),mime=pickMime();let rec;
  try{rec=new MediaRecorder(stream,mime?{mimeType:mime,videoBitsPerSecond:8e6}:{videoBitsPerSecond:8e6})}catch(e){rec=new MediaRecorder(stream)}
  const chunks=[];rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data)};
  const done=new Promise((ok,no)=>{rec.onstop=ok;rec.onerror=e=>no(e.error||e)});
  rec.start(250);const t0=performance.now();
  await new Promise(res=>{const tick=()=>{const t=(performance.now()-t0)/1000;drawVideoFrame(x,Math.min(t,VDUR),F);
      const tr0=stream.getVideoTracks()[0];if(tr0&&tr0.requestFrame)try{tr0.requestFrame()}catch(e){}
      if(onProg)onProg(Math.min(1,t/VDUR));if(t>=VDUR+.15){res();return}
      if(document.hidden)setTimeout(tick,33);else requestAnimationFrame(tick)};tick()});
  rec.stop();await done;stream.getTracks().forEach(t=>t.stop());
  const type=(rec.mimeType||mime||'video/webm').split(';')[0],blob=new Blob(chunks,{type});
  return {blob,mime:type,ext:/mp4/.test(type)?'mp4':'webm'}}
async function openVideo(){const m=openModal(tr('Βίντεο Πριν/Μετά (Reels)'),'ffm-vid');
  const note=el('p',{cls:'ffm-note',text:tr('Βίντεο 5 δευτερολέπτων 1080×1920 για Reels, Stories και TikTok.')});
  const stage=el('div',{cls:'ffm-vstage'}),bar=el('div',{cls:'ffm-prog',role:'progressbar','aria-valuemin':'0','aria-valuemax':'100','aria-valuenow':'0'},[el('i')]);
  const st=el('p',{cls:'ffm-st',role:'status','aria-live':'polite'}),acts=el('div',{cls:'ffm-row',hidden:true}),warn=el('p',{cls:'ffm-note',hidden:true});
  m.body.append(note,stage,bar,st,warn,acts);
  if(!vidOK()){bar.hidden=true;status(st,tr('Αυτό το πρόγραμμα περιήγησης δεν μπορεί να φτιάξει βίντεο. Δοκίμασε Safari (iPhone) ή Chrome.'),true);return}
  const F=await videoFrames();if(!F){bar.hidden=true;status(st,tr('Άνοιξε πρώτα μια φωτογραφία.'),true);return}
  let vUrl=null;m.cleanup.push(()=>{if(vUrl)URL.revokeObjectURL(vUrl)});
  async function run(){if(modal!==m)return;const cv=mk(VW,VH);cv.className='ffm-vcv';stage.textContent='';stage.appendChild(cv);acts.hidden=true;warn.hidden=true;bar.hidden=false;
    m.busy=true;const setP=p=>{const v=Math.round(p*100);bar.firstChild.style.width=v+'%';bar.setAttribute('aria-valuenow',v);status(st,tr('Εγγραφή βίντεο… {p}%',{p:v})+' '+tr('Κράτα την εφαρμογή ανοιχτή μέχρι να τελειώσει.'))};
    let r;try{r=await recordVideo(F,cv,setP)}catch(e){m.busy=false;console.warn(e);status(st,tr('Η εγγραφή απέτυχε. Δοκίμασε ξανά.'),true);acts.hidden=false;acts.textContent='';acts.append(el('button',{type:'button',text:tr('Ξανά'),onclick:run}));return}
    m.busy=false;if(!r.blob.size){status(st,tr('Η εγγραφή απέτυχε. Δοκίμασε ξανά.'),true);acts.hidden=false;acts.textContent='';acts.append(el('button',{type:'button',text:tr('Ξανά'),onclick:run}));return}
    const n=(slug(($('dname')&&$('dname').value)||'')||'foodfoto')+'_before-after.'+r.ext;
    if(vUrl)URL.revokeObjectURL(vUrl);vUrl=URL.createObjectURL(r.blob);
    const v=el('video',{src:vUrl,controls:true,playsinline:true,muted:true,loop:true,cls:'ffm-vcv'});v.muted=true;stage.textContent='';stage.appendChild(v);try{v.play().catch(()=>{})}catch(e){}
    bar.hidden=true;status(st,tr('Έτοιμο: {f} · {s}',{f:n,s:fmtSize(r.blob.size)}));
    if(r.ext==='webm'){warn.hidden=false;warn.textContent=tr('Το αρχείο είναι WebM. Αν το Instagram δεν το δέχεται, φτιάξε το βίντεο από iPhone ή μετάτρεψέ το σε MP4.')}
    const dl=el('button',{type:'button',cls:'btnR',text:tr('Αποθήκευση')}),sh=el('button',{type:'button',text:tr('Κοινοποίηση')}),again=el('button',{type:'button',cls:'ffm-mini',text:tr('Ξανά')});
    dl.addEventListener('click',()=>{dlBlob(r.blob,n);track('video-save')});
    sh.addEventListener('click',async()=>{if(!(await shareFile(r.blob,n)))status(st,tr('Η κοινοποίηση δεν υποστηρίζεται εδώ. Χρησιμοποίησε τη λήψη.'),true);else track('video-share')});
    again.addEventListener('click',run);acts.textContent='';acts.append(dl,sh,again);acts.hidden=false;
    window.FFMenu.lastVideo=r;track('video-make')}
  run()}

/* =====================================================================
   (11) WATERMARK for a future free tier (off while FF_TIER is 'pro')
   ===================================================================== */
function watermark(fc){if(window.FF_TIER==='pro')return;const x=fc.getContext('2d'),W=fc.width,H=fc.height,mn=Math.min(W,H),fs=Math.max(11,Math.round(mn*.022)),t='Made with Foodfoto Cam';
  const A=APP(),L=A&&A.L,pos=L&&L.img&&L.pos?L.pos:'tl';
  /* bottom corner away from the logo */
  const right=!(pos==='br');x.save();x.font=`500 ${fs}px ${F_UI}`;const tw=x.measureText(t).width,dot=fs*.42,padX=fs*.75,h=fs*1.9,w=tw+padX*2+dot+fs*.45,m=Math.round(mn*.03);
  const X=right?W-m-w:m,Y=H-m-h;rrect(x,X,Y,w,h,h/2);x.fillStyle='rgba(11,10,9,.32)';x.fill();
  x.fillStyle='rgba(201,168,106,.85)';x.beginPath();x.arc(X+padX+dot/2,Y+h/2,dot/2,0,Math.PI*2);x.fill();
  x.fillStyle='rgba(255,255,255,.82)';x.textBaseline='middle';x.fillText(t,X+padX+dot+fs*.45,Y+h/2+fs*.04);x.restore()}
function setTier(t){t=t==='free'?'free':'pro';window.FF_TIER=t;try{localStorage.setItem('ffcam_tier',t)}catch(e){}try{APP()&&APP().exportImg()}catch(e){}return t}

/* =====================================================================
   wiring: buttons in Export and in «Το μενού μου»
   ===================================================================== */
const IC={vid:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="2.5" width="12" height="19" rx="2.5"/><path d="M12 2.5v19"/><path d="M10 10.5l4 1.5-4 1.5z"/></svg>',
 hist:'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3 4v4h4"/><path d="M12 7.5V12l3 2"/></svg>',
 qr:'<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><path d="M14 14h3v3h-3zM20 14v.01M14 20h.01M17 20h4v-3"/></svg>'};
const btn=(id,ic,txt,fn)=>{const b=el('button',{type:'button',id,cls:'ffm-b'});b.innerHTML=IC[ic];b.appendChild(el('span',{text:tr(txt)}));b.addEventListener('click',fn);return b};
function mount(){
  if(!$('ffmExpRow')){const anchor=$('baBox')||($('baB')&&$('baB').closest('.row'));
    if(anchor)anchor.after(el('div',{cls:'row ffm-brow',id:'ffmExpRow',style:'justify-content:center'},[btn('ffmVidB','vid','Βίντεο Πριν/Μετά (Reels)',openVideo),btn('ffmHistB','hist','Ιστορικό',openHistory)]))}
  if(!$('ffmMenuRow')){const cb=$('catB'),row=cb&&cb.closest('.row');
    if(row)row.after(el('div',{cls:'row ffm-brow',id:'ffmMenuRow'},[btn('ffmQrB','qr','QR μενού',openQR),btn('ffmHist2','hist','Ιστορικό',openHistory)]))}
  watchGrid()}
mount();setInterval(mount,1500);
if(I18&&I18.translate&&EN())['ffmExpRow','ffmMenuRow'].forEach(id=>{const n=$(id);if(n)I18.translate(n)});
(function reg(n){const A=APP();if(A&&Array.isArray(A.exportPost)){if(!A.exportPost.includes(watermark))A.exportPost.push(watermark);if(window.FF_TIER!=='pro')try{A.exportImg()}catch(e){}}
  else if(n<40)setTimeout(()=>reg(n+1),250)})(0);
/* history needs IndexedDB: open it early so a private-mode failure is known before the panel opens */
db().catch(()=>{});

window.FFMenu={version:VER,build:BUILD,dict:T,openEdit,openQR,themes:THEMES,openHistory,openVideo,buildMenuHtml,makeQR,qrPng,qrCard,
  recordVideo,videoFrames,drawVideoFrame,watermark,setTier,get tier(){return window.FF_TIER},price,decorate,
  history:{all:hAll,del:hDel,clear:hClear,record},lastVideo:null};
})();
