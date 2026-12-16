/* Foodfoto Cam · menu catalogue PDF · v1.04 · build 20261217.0112 · by Lambros Kazan
   v1.03: live preview — the real A4 pages (same drawing as the PDF) are shown and redrawn ~250 ms after any change;
          tap a dish on a page → a small editor (name, price, description, ↑/↓, remove, edit photo);
          the dish order is written back to the menu (S.menu); opts.onEditPhoto(item,index) re-opens a photo in the editor;
          opts.focus opens the editor on that dish. FFCatalog.renderFocusPage() draws the page that holds one dish (outlined).
   Turns the dishes of «Το μενού μου» into a printable A4 menu catalogue (PDF).
   Usage from the app:  FFCatalog.open(S.menu, {logo: L.img})
     items: [{name:'Μουσακάς_1x1.jpg', url:'data:image/jpeg;base64,...', title?, price?, desc?}, ...]
       title / price / desc (set by v2-menu.js in the menu grid) prefill the form; edits made here are
       written back to the same item objects (title, price, desc) and announced with a document event
       'ffc-meta' {detail:{item}}, so the menu grid and the QR menu stay in step. Photos are never changed.
     opts.logo: HTMLImageElement or null (shop logo, drawn small at top left; falls back to the brand kit logo)
     opts.shop: shop name (falls back to the last one typed here, then to the brand kit name «Το κατάστημά μου»)
   v1.02: price (right, gold) and description from the menu items, shop name/logo from the brand kit,
          prices like "9.5", "9,50€", "€ 9.50" are all shown as 9,50 € (Greek) / €9.50 (English).
   Greek text: jsPDF's built-in fonts have no Greek, so every page is drawn on a canvas
   with the page's own web fonts (Jost, Playfair Display) and added to the PDF as one JPEG.
   jsPDF is loaded only when needed (UMD build from jsDelivr; ES fallback via /+esm). */
(function(){
'use strict';
var VER='1.04';
var JSPDF_UMD='https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js';
var JSPDF_ESM='https://cdn.jsdelivr.net/npm/jspdf@2.5.2/+esm';
var LS='ffcam_catalog';

/* ---------- strings ---------- */
var TXT={
  el:{title:'Κατάλογος μενού (PDF)',intro:'Γράψε όνομα, περιγραφή και τιμή για κάθε πιάτο. Το PDF φτιάχνεται μέσα στη συσκευή σου, σε μέγεθος A4.',
    close:'Κλείσιμο',shop:'Όνομα καταστήματος',sub:'Δεύτερη γραμμή',subPh:'Διεύθυνση · τηλέφωνο (προαιρετικό)',
    layout:'Διάταξη',big:'Μεγάλες φωτογραφίες',grid:'Πλέγμα',bigH:'3 πιάτα ανά σελίδα',gridH:'6 πιάτα ανά σελίδα',
    dishes:'Πιάτα',dName:'Όνομα πιάτου',dDesc:'Σύντομη περιγραφή (προαιρετικό)',dPrice:'Τιμή',pricePh:'π.χ. 9,50 €',
    up:'Μετακίνηση πάνω',down:'Μετακίνηση κάτω',del:'Αφαίρεση από τον κατάλογο',dish:'Πιάτο',
    create:'Δημιουργία PDF',share:'Κοινοποίηση',loading:'Φόρτωση…',drawing:'Σχεδίαση σελίδας {a} από {b}…',
    done:'Έτοιμο: {n} σελίδες, αποθηκεύτηκε ως «{f}».',done1:'Έτοιμο: 1 σελίδα, αποθηκεύτηκε ως «{f}».',
    empty:'Δεν υπάρχουν πιάτα. Πρόσθεσε πρώτα φωτογραφίες στο «Το μενού μου».',
    errLoad:'Δεν φόρτωσε το εργαλείο PDF. Έλεγξε τη σύνδεση στο ίντερνετ και δοκίμασε ξανά.',
    errMake:'Κάτι πήγε στραβά στη δημιουργία του PDF. Δοκίμασε ξανά με λιγότερα πιάτα.',
    errShare:'Η κοινοποίηση δεν έγινε.',page:'Σελίδα',
    pv:'Προεπισκόπηση · έτσι θα τυπωθεί',tap:'Πάτα ένα πιάτο πάνω στη σελίδα για να το αλλάξεις.',list:'Λίστα πιάτων',
    of:'Πιάτο {a} από {b}',ok:'Τέλος',editPhoto:'Επεξεργασία φωτογραφίας',pages:'{n} σελίδες',page1:'1 σελίδα',
    cur:function(p){return p+' €'}},
  en:{title:'Menu catalogue (PDF)',intro:'Add a name, a description and a price for each dish. The PDF is made on your device, in A4 size.',
    close:'Close',shop:'Shop name',sub:'Second line',subPh:'Address · phone (optional)',
    layout:'Layout',big:'Large photos',grid:'Grid',bigH:'3 dishes per page',gridH:'6 dishes per page',
    dishes:'Dishes',dName:'Dish name',dDesc:'Short description (optional)',dPrice:'Price',pricePh:'e.g. €9.50',
    up:'Move up',down:'Move down',del:'Remove from catalogue',dish:'Dish',
    create:'Create PDF',share:'Share',loading:'Loading…',drawing:'Drawing page {a} of {b}…',
    done:'Done: {n} pages, saved as “{f}”.',done1:'Done: 1 page, saved as “{f}”.',
    empty:'No dishes yet. First add photos to “My menu”.',
    errLoad:'The PDF tool did not load. Check your internet connection and try again.',
    errMake:'Something went wrong while making the PDF. Try again with fewer dishes.',
    errShare:'Sharing did not work.',page:'Page',
    pv:'Preview · this is how it prints',tap:'Tap a dish on the page to change it.',list:'List of dishes',
    of:'Dish {a} of {b}',ok:'Done',editPhoto:'Edit photo',pages:'{n} pages',page1:'1 page',
    cur:function(p){return '€'+p}}
};
function lang(){return document.documentElement.lang==='en'?'en':'el'}
function fmt(s,o){return s.replace(/\{(\w+)\}/g,function(_,k){return o[k]})}

/* ---------- CSS (injected once) ---------- */
var CSS=[
'.ffc-ov{position:fixed;inset:0;z-index:70;background:var(--bg,#0f0e0d);color:var(--ink,#f4efe6);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;',
'padding:max(12px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) 0 max(14px,env(safe-area-inset-left));font:16px/1.5 Commissioner,Jost,system-ui,sans-serif}',
'.ffc-in{max-width:760px;margin:0 auto}',
'.ffc-hd{display:flex;align-items:center;gap:10px;padding:6px 0 4px}',
'.ffc-hd h2{flex:1;margin:0;font:italic 500 24px/1.15 "Noto Serif Display","Playfair Display",Georgia,serif}',
'.ffc-ov button{min-height:44px;min-width:44px;border-radius:12px;border:1px solid var(--line,#302b25);background:var(--card,#1c1a17);color:var(--ink,#f4efe6);padding:0 16px;font:inherit;cursor:pointer}',
'.ffc-ov button.btnR{background:var(--red,#c9a86a);color:#0f0e0d;border:0;font-weight:600}',
'.ffc-ov button:disabled{opacity:.5;cursor:default}',
'.ffc-ov button:focus-visible,.ffc-ov input:focus-visible{outline:3px solid #9b7b3f;outline-offset:2px}',
'.ffc-x{padding:0!important;width:44px;font-size:18px!important}',
'.ffc-note{margin:4px 0 14px;color:var(--mut,#a59b8c);font-size:14px}',
'.ffc-f{display:block;margin:0 0 12px}',
'.ffc-f>span{display:block;font-size:14px;font-weight:500;margin-bottom:4px}',
'.ffc-ov input{width:100%;min-height:44px;border-radius:12px;border:1px solid var(--line,#302b25);background:var(--card,#1c1a17);color:var(--ink,#f4efe6);padding:0 12px;font:16px Commissioner,Jost,system-ui,sans-serif}',
'.ffc-ov input::placeholder{color:var(--mut,#a59b8c);opacity:1}',
'.ffc-sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}',
'.ffc-lay{margin:4px 0 16px}.ffc-lay>span{display:block;font-size:14px;font-weight:500;margin-bottom:6px}',
'.ffc-chips{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
'.ffc-chip{border-radius:16px!important;text-align:left;display:inline-flex;flex-direction:column;align-items:flex-start;justify-content:center;line-height:1.2;padding:6px 16px!important}',
'.ffc-chip small{font-size:12px;opacity:.85}',
'.ffc-chip[aria-pressed=true]{background:var(--ink,#f4efe6)!important;color:var(--bg,#0f0e0d)!important;border-color:var(--ink,#f4efe6)!important}',
'.ffc-h3{margin:8px 0 8px;font-size:17px;font-weight:600}',
'.ffc-list{list-style:none;margin:0;padding:0;display:grid;gap:10px}',
'.ffc-row{display:grid;grid-template-columns:64px 1fr 44px;gap:10px;align-items:start;padding:10px;border-radius:14px;background:var(--card,#1c1a17);border:1px solid var(--line,#302b25)}',
'.ffc-row img{width:64px;height:64px;object-fit:cover;border-radius:10px;display:block;background:#faf7f1}',
'.ffc-fl{display:grid;gap:6px}',
'.ffc-fl input{background:var(--bg,#0f0e0d)}',
'.ffc-btns{display:grid;gap:6px}.ffc-btns button{padding:0!important;width:44px}',
'.ffc-num{font-size:12px;color:var(--mut,#a59b8c);text-align:center;margin-top:4px}',
'.ffc-act{position:sticky;bottom:0;display:flex;gap:8px;flex-wrap:wrap;padding:12px 0 max(12px,env(safe-area-inset-bottom));margin-top:14px;background:var(--bg,#0f0e0d);border-top:1px solid var(--line,#302b25)}',
'.ffc-act .btnR{flex:1 1 180px}',
'.ffc-st{margin:0;flex:1 0 100%;font-size:14px;min-height:1.5em}',
'.ffc-st.ffc-bad{color:light-dark(#a82f1c,#ff9a85);font-weight:500}',
'.ffc-by{display:block;text-align:center;font-size:12px;color:var(--mut,#a59b8c);padding:4px 0 2px}',
'.ffc-lock{overflow:hidden!important}',
'.ffc-pvh{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:6px 0 6px}.ffc-pvh b{font-size:17px;font-weight:600}.ffc-pvh small{color:var(--mut,#a59b8c);font-size:13px}',
'.ffc-pv{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;padding:4px 2px 12px;margin:0 -2px}',
'.ffc-pg{flex:none;width:min(86vw,440px);scroll-snap-align:center;position:relative}',
'.ffc-pg canvas{display:block;width:100%;height:auto;border-radius:6px;box-shadow:0 10px 28px -12px rgba(0,0,0,.7);cursor:pointer;background:#faf7f1;touch-action:pan-x pan-y}',
'.ffc-pg small{display:block;text-align:center;font-size:12px;color:var(--mut,#a59b8c);margin-top:4px}',
'.ffc-tip{margin:0 0 10px;font-size:14px;color:var(--mut,#a59b8c)}',
'.ffc-ld{margin:6px 0 0}.ffc-ld>summary{cursor:pointer;font-size:17px;font-weight:600;padding:10px 0;min-height:44px;list-style-position:inside}',
'.ffc-sheet{position:fixed;left:0;right:0;bottom:0;z-index:72;background:var(--card,#1c1a17);border-top:1px solid var(--line,#302b25);border-radius:20px 20px 0 0;box-shadow:0 -18px 40px -10px rgba(0,0,0,.6);',
'padding:12px max(14px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));max-height:78vh;overflow-y:auto}',
'.ffc-sheet .ffc-in{display:grid;gap:8px}',
'.ffc-shd{display:flex;align-items:center;gap:10px}.ffc-shd img{width:56px;height:56px;object-fit:cover;border-radius:10px;background:#faf7f1}.ffc-shd b{flex:1;font-size:16px}',
'.ffc-sheet input{background:var(--bg,#0f0e0d)}','.ffc-sf{margin:0!important}.ffc-sf>span{font-size:13px!important;margin-bottom:2px!important;color:var(--mut,#a59b8c)}',
'.ffc-srow{display:flex;gap:8px;flex-wrap:wrap}.ffc-srow button{flex:1 1 auto}',
'.ffc-sheet .btnR{flex:1 1 140px}'
].join('');
function injectCss(){if(document.getElementById('ffc-css'))return;var s=document.createElement('style');s.id='ffc-css';s.textContent=CSS;document.head.appendChild(s)}

/* ---------- helpers ---------- */
function el(tag,attrs,kids){var e=document.createElement(tag);if(attrs)for(var k in attrs){if(k==='text')e.textContent=attrs[k];else if(k==='cls')e.className=attrs[k];else e.setAttribute(k,attrs[k])}(kids||[]).forEach(function(c){if(c)e.appendChild(c)});return e}
function dishName(file){
  var n=String(file||'').replace(/_\d+x\d+\.(jpe?g|png|webp)$/i,'').replace(/\.(jpe?g|png|webp)$/i,'').replace(/[-_]+/g,' ').replace(/\s+/g,' ').trim();
  return /^(piato|πιάτο)$/i.test(n)?'':n}
function loadPrefs(){try{return JSON.parse(localStorage.getItem(LS)||'null')||{}}catch(e){return {}}}
function savePrefs(o){try{localStorage.setItem(LS,JSON.stringify(o))}catch(e){}}
function safeFile(shop){var n=(shop||'').trim().replace(/\s+/g,'-').replace(/[^\p{L}\p{N}-]+/gu,'').replace(/-+/g,'-').replace(/^-|-$/g,'');return (n||'menu')+'_katalogos.pdf'}
function niceprice(p,t){p=String(p==null?'':p).trim();var q=p.replace(/€|eur(o|os)?\b/gi,'').replace(/\s+/g,'');if(/^\d+([.,]\d{1,2})?$/.test(q))p=q;else return p;
  var a=p.split(/[.,]/),n=a[0]+(a[1]?(t===TXT.en?'.':',')+(a[1].length===1?a[1]+'0':a[1]):'');return t.cur(n)}
function brandKit(){try{var k=JSON.parse(localStorage.getItem('ffcam_brand')||'null');return k&&k.ffcam==='brand'?k:null}catch(e){return null}}
var IMC=new Map(); /* url → Promise<Image>, so live redraws do not decode the same photo again */
function loadImg(src){if(!src)return Promise.resolve(null);var h=IMC.get(src);if(h)return h;
  h=new Promise(function(res){var i=new Image();i.onload=function(){res(i)};i.onerror=function(){IMC.delete(src);res(null)};i.src=src});
  IMC.set(src,h);if(IMC.size>80){var k=IMC.keys().next().value;IMC.delete(k)}return h}

/* ---------- jsPDF, loaded on demand ---------- */
var jsP=null;
function loadJsPDF(){
  if(window.jspdf&&window.jspdf.jsPDF)return Promise.resolve(window.jspdf.jsPDF);
  if(jsP)return jsP;
  jsP=new Promise(function(res,rej){
    var s=document.createElement('script');s.src=JSPDF_UMD;s.async=true;s.crossOrigin='anonymous';
    s.onload=function(){window.jspdf&&window.jspdf.jsPDF?res(window.jspdf.jsPDF):rej(new Error('jsPDF missing'))};
    s.onerror=function(){s.remove();rej(new Error('jsPDF load failed'))};
    document.head.appendChild(s);
  }).catch(function(){return import(JSPDF_ESM).then(function(m){var J=m.jsPDF||(m.default&&m.default.jsPDF)||m.default;if(!J)throw new Error('jsPDF missing');return J})})
    .catch(function(e){jsP=null;throw e});
  return jsP}

/* ---------- page drawing (A4 at 150 dpi) ---------- */
var PW=1240,PH=1754,M=96,CT=292,CB=PH-140;
var PAPER='#faf7f1',INK='#1d1a16',MUT='#655d52',GOLD='#c9a86a',GOLDT='#86662c',LINE='#e2d9c8';
var F_BODY='Commissioner, Jost, system-ui, sans-serif',F_TITLE='"Noto Serif Display", "Playfair Display", Georgia, serif';  /* v1.04: Greek-capable fonts first */

function ellipsis(x,s,w){if(x.measureText(s).width<=w)return s;while(s.length&&x.measureText(s+'…').width>w)s=s.slice(0,-1);return s.replace(/\s+$/,'')+'…'}
/* wrap text to at most maxLines lines of width w; long words are broken; overflow ends in … */
function wrap(x,text,w,maxLines){
  text=String(text||'').replace(/\s+/g,' ').trim();if(!text)return [];
  var words=text.split(' '),lines=[],cur='';
  for(var i=0;i<words.length;i++){
    var t=cur?cur+' '+words[i]:words[i];
    if(x.measureText(t).width<=w){cur=t;continue}
    if(cur)lines.push(cur);cur=words[i];
    while(x.measureText(cur).width>w&&cur.length>1){var k=cur.length-1;while(k>1&&x.measureText(cur.slice(0,k)).width>w)k--;lines.push(cur.slice(0,k));cur=cur.slice(k)}
  }
  if(cur)lines.push(cur);
  if(lines.length>maxLines){var last=lines.slice(maxLines-1).join(' ');lines=lines.slice(0,maxLines-1);lines.push(ellipsis(x,last+'…',w))}
  return lines}
function rr(x,X,Y,W,H,r){x.beginPath();x.moveTo(X+r,Y);x.lineTo(X+W-r,Y);x.quadraticCurveTo(X+W,Y,X+W,Y+r);x.lineTo(X+W,Y+H-r);x.quadraticCurveTo(X+W,Y+H,X+W-r,Y+H);x.lineTo(X+r,Y+H);x.quadraticCurveTo(X,Y+H,X,Y+H-r);x.lineTo(X,Y+r);x.quadraticCurveTo(X,Y,X+r,Y);x.closePath()}
function photo(x,img,X,Y,W,H,cut){
  x.save();rr(x,X,Y,W,H,22);x.fillStyle=PAPER;x.fill();x.clip(); /* transparent PNGs sit on paper colour */
  if(img){var iw=img.naturalWidth,ih=img.naturalHeight;x.imageSmoothingQuality='high';
    if(cut){var c=Math.min(W/iw,H/ih),dw=iw*c,dh=ih*c;x.drawImage(img,X+(W-dw)/2,Y+(H-dh)/2,dw,dh)} /* cut-out dish: show it whole */
    else{var s=Math.max(W/iw,H/ih),sw=W/s,sh=H/s;x.drawImage(img,(iw-sw)/2,(ih-sh)/2,sw,sh,X,Y,W,H)}} /* photo: cover-crop */
  x.restore()}
function header(x,d){
  var logoW=0;
  if(d.logo&&d.logo.naturalWidth){var b=118,s=Math.min(b/d.logo.naturalWidth,b/d.logo.naturalHeight),lw=d.logo.naturalWidth*s,lh=d.logo.naturalHeight*s;
    x.imageSmoothingQuality='high';x.drawImage(d.logo,M,64+(b-lh)/2,lw,lh);logoW=b+24}
  var maxW=PW-2*(M+logoW),title=d.shop||'Menu',fs=80;
  x.textAlign='center';x.textBaseline='alphabetic';x.fillStyle=INK;
  do{x.font='italic 500 '+fs+'px '+F_TITLE}while(x.measureText(title).width>maxW&&(fs-=4)>=48);
  x.fillText(ellipsis(x,title,maxW),PW/2,154);
  x.fillStyle=GOLD;x.fillRect(PW/2-90,186,180,3);
  if(d.sub){x.font='400 28px '+F_BODY;x.fillStyle=MUT;x.fillText(ellipsis(x,d.sub,PW-2*M),PW/2,236)}
  x.textAlign='left'}
function footer(x,i,n){
  x.fillStyle=LINE;x.fillRect(M,PH-112,PW-2*M,2);
  x.font='400 24px '+F_BODY;x.fillStyle=MUT;x.textBaseline='alphabetic';
  x.textAlign='left';x.fillText(i+' / '+n,M,PH-70);
  x.textAlign='right';x.fillText('foodfoto.gr',PW-M,PH-70);x.textAlign='left'}
/* text block: name (+price on first line, right) and description; returns height or draws */
function textBlock(x,it,X,Y,W,o,draw){
  x.font='600 '+o.pf+'px '+F_BODY;var price=it.priceTxt,pw=price?x.measureText(price).width+24:0;
  x.font='600 '+o.nf+'px '+F_BODY;var nl=wrap(x,it.name,W-pw,o.nMax);if(!nl.length&&price)nl=[''];
  x.font='400 '+o.df+'px '+F_BODY;var dl=wrap(x,it.desc,W,o.dMax);
  var h=nl.length*o.nl+(dl.length?o.gap+dl.length*o.dl:0);
  if(!draw)return h;
  var y=Y+o.nf*.8;
  if(price){x.font='600 '+o.pf+'px '+F_BODY;x.fillStyle=GOLDT;x.textAlign='right';x.fillText(price,X+W,y);x.textAlign='left'}
  x.font='600 '+o.nf+'px '+F_BODY;x.fillStyle=INK;nl.forEach(function(l,i){x.fillText(l,X,y+i*o.nl)});
  y+=(nl.length-1)*o.nl+o.gap+o.dl*.98;
  x.font='400 '+o.df+'px '+F_BODY;x.fillStyle=MUT;dl.forEach(function(l,i){x.fillText(l,X,y+i*o.dl)});
  return h}
var PER={big:3,grid:6};
/* rectangle of slot k (0-based, on its page) in page pixels: the whole area that belongs to the dish */
function slotRect(layout,k){var H=CB-CT;
  if(layout==='grid'){var G=48,cw=(PW-2*M-G)/2,rh=H/3;return {x:M+(k%2)*(cw+G),y:CT+Math.floor(k/2)*rh,w:cw,h:rh}}
  var sh=H/3;return {x:M,y:CT+k*sh,w:PW-2*M,h:sh}}
/* page pixels → slot on the page, or -1 */
function hitSlot(layout,px,py){for(var k=0;k<PER[layout==='grid'?'grid':'big'];k++){var r=slotRect(layout==='grid'?'grid':'big',k);if(px>=r.x-12&&px<=r.x+r.w+12&&py>=r.y&&py<=r.y+r.h)return k}return -1}
function outline(x,layout,k){var r=slotRect(layout,k);x.save();x.strokeStyle=GOLD;x.lineWidth=8;x.setLineDash([]);rr(x,r.x-18,r.y-2,r.w+36,r.h-6,26);x.stroke();x.restore()}
function drawPage(c,d,pi,n){
  var x=c.getContext('2d'),per=PER[d.layout],items=d.items.slice(pi*per,pi*per+per);
  x.fillStyle=PAPER;x.fillRect(0,0,PW,PH);
  header(x,d);
  var H=CB-CT;
  if(d.layout==='big'){
    var sh=H/3,P=Math.round(sh-56),tx=M+P+56,tw=PW-M-tx,o={nf:46,nl:56,nMax:2,pf:42,df:30,dl:42,dMax:5,gap:14};
    items.forEach(function(it,k){var y0=CT+k*sh;
      photo(x,it.img,M,y0+(sh-P)/2,P,P,it.cut);
      var th=textBlock(x,it,tx,0,tw,o,false);textBlock(x,it,tx,y0+(sh-th)/2,tw,o,true);
      if(k<items.length-1){x.fillStyle=LINE;x.fillRect(tx,y0+sh-1,tw,2)}});
  }else{
    var G=48,cw=(PW-2*M-G)/2,rh=H/3,ph=Math.round(rh-178),o2={nf:32,nl:40,nMax:2,pf:30,df:23,dl:31,dMax:2,gap:6};
    items.forEach(function(it,k){var cx=M+(k%2)*(cw+G),y0=CT+Math.floor(k/2)*rh+6;
      photo(x,it.img,cx,y0,cw,ph,it.cut);textBlock(x,it,cx,y0+ph+16,cw,o2,true)});
  }
  if(d.focus!=null&&d.focus>=pi*per&&d.focus<pi*per+per)outline(x,d.layout,d.focus-pi*per);
  footer(x,pi+1,n)}
function pageCount(d){return Math.max(1,Math.ceil(d.items.length/PER[d.layout]))}
async function fontsReady(){
  try{await Promise.all([document.fonts.load('400 40px Commissioner','Αα'),document.fonts.load('500 40px Commissioner','Αα'),document.fonts.load('600 40px Commissioner','Αα'),document.fonts.load('italic 500 60px "Noto Serif Display"','Αα')]);await document.fonts.ready}catch(e){}}
/* d: {shop, sub, layout:'big'|'grid', logo, items:[{name,desc,price,url}]}; returns canvases (for tests / previews) */
/* o (optional): {scale: 0.3–1 for screen previews, page: draw only this page index} */
async function renderPages(d,onPage,o){
  o=o||{};await fontsReady();
  var t=TXT[lang()],imgs=await Promise.all(d.items.map(function(it){return loadImg(it.url)}));
  var dd={shop:d.shop,sub:d.sub,layout:d.layout==='grid'?'grid':'big',logo:d.logo||null,focus:d.focus==null?null:d.focus,
    items:d.items.map(function(it,i){return {name:it.name,desc:it.desc,priceTxt:niceprice(it.price,t),img:imgs[i],cut:/^data:image\/png/i.test(it.url||'')}})};
  var n=pageCount(dd),out=[],s=o.scale?Math.max(.2,Math.min(1,o.scale)):1;
  for(var i=0;i<n;i++){if(o.page!=null&&i!==o.page)continue;
    var c=document.createElement('canvas');c.width=Math.round(PW*s);c.height=Math.round(PH*s);
    var x=c.getContext('2d');if(s!==1)x.setTransform(s,0,0,s,0,0);drawPage(c,dd,i,n);
    if(onPage)await onPage(c,i,n);else out.push(c)}
  return out}
function previewScale(){var w=Math.min((window.innerWidth||400)*.86,440)*Math.min(3,window.devicePixelRatio||1);return Math.max(.35,Math.min(1,w/PW))}
/* the page that holds dish `focus` (0-based), outlined in gold; d as renderPages + focus; resolves {canvas,page,pages} */
async function renderFocusPage(d,scale){var lay=d.layout==='grid'?'grid':'big',f=Math.max(0,Math.min((d.items||[]).length-1,d.focus|0)),pg=Math.floor(f/PER[lay]);
  var cs=await renderPages(Object.assign({},d,{layout:lay,focus:f}),null,{scale:scale||previewScale(),page:pg});
  return {canvas:cs[0],page:pg,pages:Math.max(1,Math.ceil(d.items.length/PER[lay]))}}

/* ---------- modal ---------- */
var cur=null;
function open(items,opts){
  if(cur)close();
  injectCss();opts=opts||{};
  var t=TXT[lang()],pref=loadPrefs(),bk=brandKit();
  if(!pref.shop&&(opts.shop||(bk&&bk.name)))pref.shop=opts.shop||bk.name;
  if(!opts.logo&&bk&&bk.logo&&bk.logo.src){loadImg(bk.logo.src).then(function(im){if(im&&!opts.logo)opts.logo=im})}
  var st={layout:pref.layout==='grid'?'grid':'big',
    items:(items||[]).filter(function(m){return m&&m.url}).map(function(m){
      return {url:m.url,name:m.title!=null&&String(m.title).trim()?String(m.title):dishName(m.name),desc:m.desc||'',price:m.price||'',src:m}}),
    blob:null,file:null,busy:false,sel:null};
  var srcArr=Array.isArray(items)?items:null; /* v1.03: the menu itself — dish order is written back to it */
  var opener=document.activeElement;

  var title=el('h2',{id:'ffc-t',text:t.title});
  var xBtn=el('button',{type:'button',cls:'ffc-x','aria-label':t.close,text:'✕'});
  var shop=el('input',{type:'text',id:'ffc-shop',placeholder:t.shop,autocomplete:'organization',maxlength:'60'});
  var sub=el('input',{type:'text',id:'ffc-sub',placeholder:t.subPh,maxlength:'90'});
  shop.value=pref.shop||'';sub.value=pref.sub||'';
  var chips=el('div',{cls:'ffc-chips',role:'group','aria-labelledby':'ffc-lt'});
  [['big',t.big,t.bigH],['grid',t.grid,t.gridH]].forEach(function(a){
    var b=el('button',{type:'button',cls:'chip ffc-chip','data-l':a[0],'aria-pressed':String(st.layout===a[0])},[el('span',{text:a[1]}),el('small',{text:a[2]})]);chips.appendChild(b)});
  var h3=el('summary',{cls:'ffc-h3',id:'ffc-dh'});
  var list=el('ol',{cls:'ffc-list','aria-labelledby':'ffc-dh'});
  var ld=el('details',{cls:'ffc-ld'},[h3,list]);
  /* v1.03 live preview */
  var pvInfo=el('small',{'aria-live':'polite'});
  var pvHead=el('div',{cls:'ffc-pvh'},[el('b',{text:t.pv}),pvInfo]);
  var strip=el('div',{cls:'ffc-pv',role:'group','aria-label':t.pv});
  var tip=el('p',{cls:'ffc-tip',text:t.tap});
  var go=el('button',{type:'button',cls:'btnR ffc-go',text:t.create});
  var shBtn=el('button',{type:'button',cls:'ffc-sh',text:t.share});shBtn.hidden=true;
  var status=el('p',{cls:'ffc-st',role:'status','aria-live':'polite'});
  var ov=el('div',{cls:'ffc-ov',role:'dialog','aria-modal':'true','aria-labelledby':'ffc-t'},[
    el('div',{cls:'ffc-in'},[
      el('div',{cls:'ffc-hd'},[title,xBtn]),
      el('p',{cls:'ffc-note',text:t.intro}),
      pvHead,strip,tip,
      el('div',{cls:'ffc-lay'},[el('span',{id:'ffc-lt',text:t.layout}),chips]),
      el('label',{cls:'ffc-f',for:'ffc-shop'},[el('span',{text:t.shop}),shop]),
      el('label',{cls:'ffc-f',for:'ffc-sub'},[el('span',{text:t.sub}),sub]),
      ld,
      el('div',{cls:'ffc-act'},[go,shBtn,status]),
      el('small',{cls:'ffc-by',text:'v'+VER+' · by Lambros Kazan'})])]);

  function stale(){st.blob=null;st.file=null;shBtn.hidden=true;schedule()}
  /* ---- v1.03: live preview of the real pages ---- */
  var gen=0,pvT=0;
  function schedule(){clearTimeout(pvT);pvT=setTimeout(drawPreview,250)}
  async function drawPreview(){
    var my=++gen;if(!st.items.length){strip.textContent='';pvInfo.textContent='';tip.hidden=true;return}tip.hidden=false;
    var frag=[],sc=previewScale();
    try{await renderPages({shop:shop.value.trim(),sub:sub.value.trim(),layout:st.layout,logo:opts.logo||null,items:st.items,focus:st.sel},async function(c,i,n){
        if(my!==gen)return;c.setAttribute('data-p',String(i));c.setAttribute('role','img');c.setAttribute('aria-label',t.page+' '+(i+1)+' / '+n);
        frag.push(el('div',{cls:'ffc-pg'},[c,el('small',{text:t.page+' '+(i+1)+' / '+n})]))},{scale:sc})}
    catch(e){console.warn('preview',e);return}
    if(my!==gen||!cur)return;
    var keep=strip.scrollLeft;strip.textContent='';frag.forEach(function(f){strip.appendChild(f)});strip.scrollLeft=keep;
    pvInfo.textContent=frag.length===1?t.page1:fmt(t.pages,{n:frag.length})}
  function showPage(p){var c=strip.children[p];if(c)strip.scrollLeft=c.offsetLeft-strip.offsetLeft-(strip.clientWidth-c.clientWidth)/2}
  strip.addEventListener('click',function(e){var c=e.target.closest('canvas[data-p]');if(!c||st.busy)return;
    var b=c.getBoundingClientRect(),px=(e.clientX-b.left)/b.width*PW,py=(e.clientY-b.top)/b.height*PH,
      k=hitSlot(st.layout,px,py);if(k<0)return;var gi=(+c.getAttribute('data-p'))*PER[st.layout]+k;if(gi<st.items.length)openSheet(gi)});
  /* write the catalogue order back to the menu: the catalogue's dishes take the menu positions they already hold, in the new order */
  function syncOrder(){if(!srcArr)return;var srcs=st.items.map(function(it){return it.src}).filter(function(x){return x&&srcArr.indexOf(x)>=0});
    var pos=srcs.map(function(x){return srcArr.indexOf(x)}).sort(function(a,b){return a-b});
    pos.forEach(function(p,i){srcArr[p]=srcs[i]});
    try{window.FFApp&&FFApp.renderMenu&&FFApp.renderMenu()}catch(_){}
    try{document.dispatchEvent(new CustomEvent('ffc-order',{detail:{menu:srcArr}}))}catch(_){}}
  function setField(i,k,v){var it=st.items[i];if(!it)return;it[k]=v;stale();
    if(it.src&&typeof it.src==='object'){it.src[k==='name'?'title':k]=v;
      try{document.dispatchEvent(new CustomEvent('ffc-meta',{detail:{item:it.src}}))}catch(_){}}}
  function move(i,j){if(j<0||j>=st.items.length||i===j)return false;var tmp=st.items[i];st.items[i]=st.items[j];st.items[j]=tmp;syncOrder();stale();return true}
  /* ---- v1.03: tap-a-dish editor (bottom sheet) ---- */
  var sheet=null;
  function closeSheet(){if(!sheet)return;var sh=sheet;sheet=null;sh.remove();st.sel=null;renderList();schedule()}
  function openSheet(i){
    if(sheet){sheet.remove();sheet=null}
    st.sel=i;schedule();
    var it=st.items[i],nm=el('input',{type:'text',maxlength:'80',placeholder:t.dName,'aria-label':t.dName}),
      ds=el('input',{type:'text',maxlength:'140',placeholder:t.dDesc,'aria-label':t.dDesc}),
      pr=el('input',{type:'text',maxlength:'20',placeholder:t.pricePh,inputmode:'decimal','aria-label':t.dPrice}),
      img=el('img',{alt:''}),cnt=el('b'),
      up=el('button',{type:'button','aria-label':t.up,text:'↑'}),dn=el('button',{type:'button','aria-label':t.down,text:'↓'}),
      rm=el('button',{type:'button','aria-label':t.del,text:'✕'}),
      ph=el('button',{type:'button',text:'📷 '+t.editPhoto}),ok=el('button',{type:'button',cls:'btnR',text:t.ok});
    if(!opts.onEditPhoto)ph.hidden=true;
    function fill(){it=st.items[st.sel];if(!it){closeSheet();return}img.src=it.url;nm.value=it.name;ds.value=it.desc;pr.value=it.price;
      cnt.textContent=fmt(t.of,{a:st.sel+1,b:st.items.length});up.disabled=st.sel===0;dn.disabled=st.sel===st.items.length-1}
    nm.addEventListener('input',function(){setField(st.sel,'name',nm.value)});
    ds.addEventListener('input',function(){setField(st.sel,'desc',ds.value)});
    pr.addEventListener('input',function(){setField(st.sel,'price',pr.value)});
    up.addEventListener('click',function(){if(move(st.sel,st.sel-1)){st.sel--;fill();showPageSoon()}});
    dn.addEventListener('click',function(){if(move(st.sel,st.sel+1)){st.sel++;fill();showPageSoon()}});
    rm.addEventListener('click',function(){st.items.splice(st.sel,1);stale();if(!st.items.length){closeSheet();return}st.sel=Math.min(st.sel,st.items.length-1);fill()});
    ph.addEventListener('click',function(){var src=it&&it.src,k=srcArr?srcArr.indexOf(src):-1;if(!src||!opts.onEditPhoto)return;close();opts.onEditPhoto(src,k)});
    ok.addEventListener('click',closeSheet);
    sheet=el('div',{cls:'ffc-sheet',role:'group','aria-label':t.dish},[el('div',{cls:'ffc-in'},[
      el('div',{cls:'ffc-shd'},[img,cnt]),
      el('label',{cls:'ffc-f ffc-sf'},[el('span',{text:t.dName}),nm]),el('label',{cls:'ffc-f ffc-sf'},[el('span',{text:t.dDesc}),ds]),el('label',{cls:'ffc-f ffc-sf'},[el('span',{text:t.dPrice}),pr]),
      el('div',{cls:'ffc-srow'},[up,dn,rm,ph]),el('div',{cls:'ffc-srow'},[ok])])]);
    ov.appendChild(sheet);fill();showPageSoon();
    setTimeout(function(){try{nm.focus({preventScroll:true})}catch(e){}},60)}
  function showPageSoon(){setTimeout(function(){if(st.sel!=null)showPage(Math.floor(st.sel/PER[st.layout]))},320)}
  function setStatus(s,bad){status.textContent=s||'';status.classList.toggle('ffc-bad',!!bad)}
  function remember(){savePrefs({shop:shop.value.trim(),sub:sub.value.trim(),layout:st.layout})}
  function renderList(focusSel){
    h3.textContent=t.list+' ('+st.items.length+')';list.textContent='';
    go.disabled=!st.items.length;if(!st.items.length)setStatus(t.empty);
    st.items.forEach(function(it,i){
      var nm=t.dish+' '+(i+1);
      function field(key,lab,ph,max,mode){var id='ffc-'+key+i,inp=el('input',{type:'text',id:id,placeholder:ph,maxlength:String(max),'data-k':key,'data-i':String(i)});
        if(mode)inp.setAttribute('inputmode',mode);inp.value=it[key];
        return [el('label',{cls:'ffc-sr',for:id,text:lab+' · '+nm}),inp]}
      var fl=el('div',{cls:'ffc-fl'});
      field('name',t.dName,t.dName,80).concat(field('desc',t.dDesc,t.dDesc,140),field('price',t.dPrice,t.pricePh,20,'decimal')).forEach(function(n){fl.appendChild(n)});
      var up=el('button',{type:'button','data-a':'up','data-i':String(i),'aria-label':t.up+' · '+nm,text:'▲'});up.disabled=i===0;
      var dn=el('button',{type:'button','data-a':'down','data-i':String(i),'aria-label':t.down+' · '+nm,text:'▼'});dn.disabled=i===st.items.length-1;
      var rm=el('button',{type:'button','data-a':'del','data-i':String(i),'aria-label':t.del+' · '+nm,text:'✕'});
      list.appendChild(el('li',{cls:'ffc-row'},[
        el('div',null,[el('img',{src:it.url,alt:''}),el('div',{cls:'ffc-num','aria-hidden':'true',text:String(i+1)})]),
        fl,el('div',{cls:'ffc-btns'},[up,dn,rm])]));
    });
    if(focusSel){var f=list.querySelector(focusSel);if(f&&!f.disabled)f.focus();else{var any=list.querySelector('button:not(:disabled)');(any||go).focus()}}
  }
  list.addEventListener('input',function(e){var k=e.target.dataset.k;if(!k)return;setField(+e.target.dataset.i,k,e.target.value)});
  list.addEventListener('click',function(e){var b=e.target.closest('button[data-a]');if(!b||st.busy)return;var i=+b.dataset.i,a=b.dataset.a,j;
    if(a==='up'&&i>0){j=i-1}else if(a==='down'&&i<st.items.length-1){j=i+1}
    if(j!==undefined){move(i,j);renderList('button[data-a="'+a+'"][data-i="'+j+'"]');return}
    if(a==='del'){st.items.splice(i,1);stale();renderList('button[data-a="del"][data-i="'+Math.min(i,st.items.length-1)+'"]')}});
  chips.addEventListener('click',function(e){var b=e.target.closest('button[data-l]');if(!b)return;st.layout=b.dataset.l;
    chips.querySelectorAll('button').forEach(function(c){c.setAttribute('aria-pressed',String(c===b))});stale();remember()});
  [shop,sub].forEach(function(i){i.addEventListener('input',function(){stale();remember()})});
  xBtn.addEventListener('click',close);

  go.addEventListener('click',async function(){
    if(st.busy||!st.items.length)return;st.busy=true;go.disabled=true;stale();remember();
    setStatus(t.loading);var J;
    try{J=await loadJsPDF()}catch(e){setStatus(t.errLoad,true);st.busy=false;go.disabled=false;return}
    try{
      var doc=new J({orientation:'portrait',unit:'mm',format:'a4',compress:true}),fname=safeFile(shop.value);
      doc.setProperties({creator:'Foodfoto Cam v'+VER+' - foodfoto.gr'});
      var n=0;
      await renderPages({shop:shop.value.trim(),sub:sub.value.trim(),layout:st.layout,logo:opts.logo||null,items:st.items},async function(c,i,tot){
        setStatus(fmt(t.drawing,{a:i+1,b:tot}));await new Promise(function(r){setTimeout(r,0)});
        if(i>0)doc.addPage('a4','portrait');
        doc.addImage(c.toDataURL('image/jpeg',.88),'JPEG',0,0,210,297,undefined,'NONE');c.width=c.height=1;n=tot});
      var blob=doc.output('blob');
      doc.save(fname);
      st.blob=blob;
      try{var file=new File([blob],fname,{type:'application/pdf'});if(navigator.canShare&&navigator.share&&navigator.canShare({files:[file]})){st.file=file;shBtn.hidden=false}}catch(e){}
      setStatus(fmt(n===1?t.done1:t.done,{n:n,f:fname}));
      ov.dispatchEvent(new CustomEvent('ffc-done',{bubbles:true,detail:{pages:n,file:fname,blob:blob}}));
    }catch(e){console.error(e);setStatus(t.errMake,true)}
    st.busy=false;go.disabled=!st.items.length});
  shBtn.addEventListener('click',async function(){if(!st.file)return;
    try{await navigator.share({files:[st.file],title:st.file.name})}catch(e){if(e&&e.name!=='AbortError')setStatus(t.errShare,true)}});

  function onKey(e){
    if(e.key==='Escape'){e.preventDefault();if(sheet)closeSheet();else close();return}
    if(e.key==='Tab'){var f=[].slice.call(ov.querySelectorAll('button,input')).filter(function(n){return !n.disabled&&!n.hidden&&n.offsetParent!==null});if(!f.length)return;
      var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}}
  document.addEventListener('keydown',onKey,true);
  document.documentElement.classList.add('ffc-lock');document.body.classList.add('ffc-lock');
  document.body.appendChild(ov);
  renderList();
  cur={ov:ov,onKey:onKey,opener:opener};
  drawPreview().then(function(){if(typeof opts.focus==='number'&&opts.focus>=0&&cur&&cur.ov===ov){
    var fi=-1;st.items.forEach(function(it,i){if(srcArr&&it.src===srcArr[opts.focus])fi=i});if(fi<0&&opts.focus<st.items.length)fi=opts.focus;
    if(fi>=0)openSheet(fi)}});
  if(typeof opts.focus!=='number')try{xBtn.focus({preventScroll:true})}catch(e){}
  return ov}
function close(){
  if(!cur)return;var c=cur;cur=null;try{clearTimeout(c.pvT)}catch(e){}
  document.removeEventListener('keydown',c.onKey,true);c.ov.remove();
  document.documentElement.classList.remove('ffc-lock');document.body.classList.remove('ffc-lock');
  if(c.opener&&c.opener.focus&&document.contains(c.opener))c.opener.focus()}

window.FFCatalog={open:open,close:close,version:VER,loadJsPDF:loadJsPDF,niceprice:function(p){return niceprice(p,TXT[lang()])},_renderPages:renderPages,_dishName:dishName,_fileName:safeFile,
  renderFocusPage:renderFocusPage,previewScale:previewScale,prefs:loadPrefs,PER:PER,slotRect:slotRect};
})();
