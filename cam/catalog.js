/* Foodfoto Cam · menu catalogue PDF · v1.02 · build 20261210.0300 · by Lambros Kazan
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
var VER='1.02';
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
    cur:function(p){return '€'+p}}
};
function lang(){return document.documentElement.lang==='en'?'en':'el'}
function fmt(s,o){return s.replace(/\{(\w+)\}/g,function(_,k){return o[k]})}

/* ---------- CSS (injected once) ---------- */
var CSS=[
'.ffc-ov{position:fixed;inset:0;z-index:70;background:var(--bg,#0f0e0d);color:var(--ink,#f4efe6);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;',
'padding:max(12px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) 0 max(14px,env(safe-area-inset-left));font:16px/1.5 Jost,system-ui,sans-serif}',
'.ffc-in{max-width:760px;margin:0 auto}',
'.ffc-hd{display:flex;align-items:center;gap:10px;padding:6px 0 4px}',
'.ffc-hd h2{flex:1;margin:0;font:italic 500 24px/1.15 "Playfair Display",Georgia,serif}',
'.ffc-ov button{min-height:44px;min-width:44px;border-radius:12px;border:1px solid var(--line,#302b25);background:var(--card,#1c1a17);color:var(--ink,#f4efe6);padding:0 16px;font:inherit;cursor:pointer}',
'.ffc-ov button.btnR{background:var(--red,#c9a86a);color:#0f0e0d;border:0;font-weight:600}',
'.ffc-ov button:disabled{opacity:.5;cursor:default}',
'.ffc-ov button:focus-visible,.ffc-ov input:focus-visible{outline:3px solid #9b7b3f;outline-offset:2px}',
'.ffc-x{padding:0!important;width:44px;font-size:18px!important}',
'.ffc-note{margin:4px 0 14px;color:var(--mut,#a59b8c);font-size:14px}',
'.ffc-f{display:block;margin:0 0 12px}',
'.ffc-f>span{display:block;font-size:14px;font-weight:500;margin-bottom:4px}',
'.ffc-ov input{width:100%;min-height:44px;border-radius:12px;border:1px solid var(--line,#302b25);background:var(--card,#1c1a17);color:var(--ink,#f4efe6);padding:0 12px;font:16px Jost,system-ui,sans-serif}',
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
'.ffc-lock{overflow:hidden!important}'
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
function loadImg(src){return new Promise(function(res){if(!src){res(null);return}var i=new Image();i.onload=function(){res(i)};i.onerror=function(){res(null)};i.src=src})}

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
var F_BODY='Jost, system-ui, sans-serif',F_TITLE='"Playfair Display", Georgia, serif';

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
  footer(x,pi+1,n)}
function pageCount(d){return Math.max(1,Math.ceil(d.items.length/PER[d.layout]))}
async function fontsReady(){
  try{await Promise.all([document.fonts.load('400 40px Jost'),document.fonts.load('500 40px Jost'),document.fonts.load('600 40px Jost'),document.fonts.load('italic 500 60px "Playfair Display"')]);await document.fonts.ready}catch(e){}}
/* d: {shop, sub, layout:'big'|'grid', logo, items:[{name,desc,price,url}]}; returns canvases (for tests / previews) */
async function renderPages(d,onPage){
  await fontsReady();
  var t=TXT[lang()],imgs=await Promise.all(d.items.map(function(it){return loadImg(it.url)}));
  var dd={shop:d.shop,sub:d.sub,layout:d.layout==='grid'?'grid':'big',logo:d.logo||null,
    items:d.items.map(function(it,i){return {name:it.name,desc:it.desc,priceTxt:niceprice(it.price,t),img:imgs[i],cut:/^data:image\/png/i.test(it.url||'')}})};
  var n=pageCount(dd),out=[];
  for(var i=0;i<n;i++){var c=document.createElement('canvas');c.width=PW;c.height=PH;drawPage(c,dd,i,n);
    if(onPage)await onPage(c,i,n);else out.push(c)}
  return out}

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
    blob:null,file:null,busy:false};
  var opener=document.activeElement;

  var title=el('h2',{id:'ffc-t',text:t.title});
  var xBtn=el('button',{type:'button',cls:'ffc-x','aria-label':t.close,text:'✕'});
  var shop=el('input',{type:'text',id:'ffc-shop',placeholder:t.shop,autocomplete:'organization',maxlength:'60'});
  var sub=el('input',{type:'text',id:'ffc-sub',placeholder:t.subPh,maxlength:'90'});
  shop.value=pref.shop||'';sub.value=pref.sub||'';
  var chips=el('div',{cls:'ffc-chips',role:'group','aria-labelledby':'ffc-lt'});
  [['big',t.big,t.bigH],['grid',t.grid,t.gridH]].forEach(function(a){
    var b=el('button',{type:'button',cls:'chip ffc-chip','data-l':a[0],'aria-pressed':String(st.layout===a[0])},[el('span',{text:a[1]}),el('small',{text:a[2]})]);chips.appendChild(b)});
  var h3=el('h3',{cls:'ffc-h3',id:'ffc-dh'});
  var list=el('ol',{cls:'ffc-list','aria-labelledby':'ffc-dh'});
  var go=el('button',{type:'button',cls:'btnR ffc-go',text:t.create});
  var shBtn=el('button',{type:'button',cls:'ffc-sh',text:t.share});shBtn.hidden=true;
  var status=el('p',{cls:'ffc-st',role:'status','aria-live':'polite'});
  var ov=el('div',{cls:'ffc-ov',role:'dialog','aria-modal':'true','aria-labelledby':'ffc-t'},[
    el('div',{cls:'ffc-in'},[
      el('div',{cls:'ffc-hd'},[title,xBtn]),
      el('p',{cls:'ffc-note',text:t.intro}),
      el('label',{cls:'ffc-f',for:'ffc-shop'},[el('span',{text:t.shop}),shop]),
      el('label',{cls:'ffc-f',for:'ffc-sub'},[el('span',{text:t.sub}),sub]),
      el('div',{cls:'ffc-lay'},[el('span',{id:'ffc-lt',text:t.layout}),chips]),
      h3,list,
      el('div',{cls:'ffc-act'},[go,shBtn,status]),
      el('small',{cls:'ffc-by',text:'v'+VER+' · by Lambros Kazan'})])]);

  function stale(){st.blob=null;st.file=null;shBtn.hidden=true}
  function setStatus(s,bad){status.textContent=s||'';status.classList.toggle('ffc-bad',!!bad)}
  function remember(){savePrefs({shop:shop.value.trim(),sub:sub.value.trim(),layout:st.layout})}
  function renderList(focusSel){
    h3.textContent=t.dishes+' ('+st.items.length+')';list.textContent='';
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
  list.addEventListener('input',function(e){var k=e.target.dataset.k;if(!k)return;var it=st.items[+e.target.dataset.i];it[k]=e.target.value;stale();
    /* write back to the menu item (title / price / desc) */
    if(it.src&&typeof it.src==='object'){it.src[k==='name'?'title':k]=e.target.value;
      try{document.dispatchEvent(new CustomEvent('ffc-meta',{detail:{item:it.src}}))}catch(_){}}});
  list.addEventListener('click',function(e){var b=e.target.closest('button[data-a]');if(!b||st.busy)return;var i=+b.dataset.i,a=b.dataset.a,j;
    if(a==='up'&&i>0){j=i-1}else if(a==='down'&&i<st.items.length-1){j=i+1}
    if(j!==undefined){var tmp=st.items[i];st.items[i]=st.items[j];st.items[j]=tmp;stale();renderList('button[data-a="'+a+'"][data-i="'+j+'"]');return}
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
    if(e.key==='Escape'){e.preventDefault();close();return}
    if(e.key==='Tab'){var f=[].slice.call(ov.querySelectorAll('button,input')).filter(function(n){return !n.disabled&&!n.hidden&&n.offsetParent!==null});if(!f.length)return;
      var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}}
  document.addEventListener('keydown',onKey,true);
  document.documentElement.classList.add('ffc-lock');document.body.classList.add('ffc-lock');
  document.body.appendChild(ov);
  renderList();
  shop.focus();
  cur={ov:ov,onKey:onKey,opener:opener};
  return ov}
function close(){
  if(!cur)return;var c=cur;cur=null;
  document.removeEventListener('keydown',c.onKey,true);c.ov.remove();
  document.documentElement.classList.remove('ffc-lock');document.body.classList.remove('ffc-lock');
  if(c.opener&&c.opener.focus&&document.contains(c.opener))c.opener.focus()}

window.FFCatalog={open:open,close:close,version:VER,loadJsPDF:loadJsPDF,niceprice:function(p){return niceprice(p,TXT[lang()])},_renderPages:renderPages,_dishName:dishName,_fileName:safeFile};
})();
