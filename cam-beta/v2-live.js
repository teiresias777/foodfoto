/* Foodfoto Cam · live catalogue · v1.02 · build 20261217.0200 · by Lambros Kazan
   v1.02: «Δες στον κατάλογο» offers the v1.05 layouts (Πλέγμα, Κλασικό, Μωσαϊκό, Κάρτες) with the saved count per page and the magazine style.
   Load last, after catalog.js (≥ 1.03) and v2-menu.js (≥ 1.04):  <script src="v2-live.js?v=101"></script>
   (a) «Κατάλογος PDF» opens with live pages; «📷 Επεξεργασία φωτογραφίας» on a dish loads that photo back into
       the editor. A bar at the bottom then offers «✓ Βάλ' την στον κατάλογο» (replaces the dish photo, keeps its
       name / price / description and place) or «Άκυρο»; both return to the catalogue on that dish.
   (b) «👁 Δες στον κατάλογο» next to «Πρόσθεσε στο μενού»: the current photo placed on its catalogue page
       (outlined in gold) or in the QR-menu page the customer sees, before it is added.
   No network, no AI: everything is drawn on the device. */
(()=>{
'use strict';
if(window.FFLive)return;
const VER='1.02',BUILD='20261217.0200';
const $=id=>document.getElementById(id);
const APP=()=>window.FFApp||null;
const EN=()=>document.documentElement.lang==='en';
const TX={
  see:['Δες στον κατάλογο','See in catalogue'],
  seeT:['Έτσι θα φαίνεται','How it will look'],
  pdf:['Κατάλογος PDF','PDF catalogue'],qr:['QR μενού','QR menu'],
  close:['Κλείσιμο','Close'],
  noPhoto:['Βγάλε ή άνοιξε πρώτα μια φωτογραφία πιάτου.','Take or open a dish photo first.'],
  newDish:['Νέο πιάτο: θα μπει στο τέλος του καταλόγου.','New dish: it goes at the end of the catalogue.'],
  thisDish:['Η νέα φωτογραφία, στη θέση του πιάτου.','The new photo, in the dish’s place.'],
  editing:['Αλλάζεις τη φωτογραφία του πιάτου','You are changing the photo of'],
  put:['✓ Βάλ’ την στον κατάλογο','✓ Put it in the catalogue'],cancel:['Άκυρο','Cancel'],
  working:['Σχεδίαση…','Drawing…'],dish:['Πιάτο','Dish'],
  layout:['Διάταξη','Layout'],grid:['Πλέγμα','Grid'],list:['Κλασικό','Classic'],mag:['Μωσαϊκό','Mosaic'],cards:['Κάρτες','Cards']
};
const tr=k=>(TX[k]||[k,k])[EN()?1:0];
function el(tag,a,kids){const e=document.createElement(tag);if(a)for(const k in a){const v=a[k];if(v==null||v===false)continue;
  if(k==='text')e.textContent=v;else if(k==='cls')e.className=v;else if(k==='hidden')e.hidden=!!v;else e.setAttribute(k,v===true?'':v)}
  (kids||[]).forEach(c=>{if(c!=null)e.appendChild(typeof c==='string'?document.createTextNode(c):c)});return e}
const lsGet=(k,d)=>{try{const v=JSON.parse(localStorage.getItem(k)||'null');return v==null?d:v}catch(e){return d}};
const brandKit=()=>{const k=lsGet('ffcam_brand',null);return k&&k.ffcam==='brand'?k:null};
const dishName=f=>window.FFCatalog&&FFCatalog._dishName?FFCatalog._dishName(f):String(f||'');
const titleOf=m=>m&&m.title!=null&&String(m.title).trim()?String(m.title).trim():dishName(m&&m.name);
const menu=()=>{const A=APP();return A&&A.S&&Array.isArray(A.S.menu)?A.S.menu:[]};
const logoImg=()=>{const A=APP();return A&&A.L&&A.L.img||null};
const logoSrc=()=>{const L=logoImg();if(L&&L.src)return L.src;const k=brandKit();return k&&k.logo&&k.logo.src?k.logo.src:null};
const loadImg=src=>new Promise(res=>{if(!src){res(null);return}const i=new Image();i.onload=()=>res(i);i.onerror=()=>res(null);i.src=src});
function track(ev){try{if(window.goatcounter&&window.goatcounter.count)window.goatcounter.count({path:'cam-'+ev,title:ev,event:true})}catch(e){}}

const CSS=`
.ffl-b{display:inline-flex;align-items:center;gap:6px}
.ffl-bar{position:fixed;left:0;right:0;bottom:0;z-index:60;background:var(--card,#1c1a17);color:var(--ink,#f4efe6);border-top:2px solid #c9a86a;
 padding:10px max(14px,env(safe-area-inset-right)) max(12px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));box-shadow:0 -14px 30px -12px rgba(0,0,0,.6);font:15px/1.4 Jost,system-ui,sans-serif}
.ffl-bar .in{max-width:760px;margin:0 auto;display:grid;gap:8px}
.ffl-bar p{margin:0;display:flex;align-items:center;gap:10px}.ffl-bar img{width:44px;height:44px;object-fit:cover;border-radius:8px;flex:none;background:#faf7f1}
.ffl-bar .row{display:flex;gap:8px;flex-wrap:wrap}.ffl-bar button{flex:1 1 140px;min-height:44px;border-radius:12px;border:1px solid var(--line,#302b25);background:var(--bg,#0f0e0d);color:inherit;font:inherit;cursor:pointer}
.ffl-bar button.btnR{background:#c9a86a;color:#0f0e0d;border:0;font-weight:600}
.ffl-ov{position:fixed;inset:0;z-index:75;background:var(--bg,#0f0e0d);color:var(--ink,#f4efe6);overflow-y:auto;-webkit-overflow-scrolling:touch;overscroll-behavior:contain;
 padding:max(12px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));font:16px/1.5 Jost,system-ui,sans-serif}
.ffl-ov .in{max-width:520px;margin:0 auto}
.ffl-hd{display:flex;align-items:center;gap:10px;margin-bottom:8px}.ffl-hd h2{flex:1;margin:0;font:italic 500 24px/1.15 "Playfair Display",Georgia,serif}
.ffl-ov button{min-height:44px;min-width:44px;border-radius:12px;border:1px solid var(--line,#302b25);background:var(--card,#1c1a17);color:inherit;padding:0 14px;font:inherit;cursor:pointer}
.ffl-ov button[aria-pressed=true]{background:var(--ink,#f4efe6);color:var(--bg,#0f0e0d);border-color:var(--ink,#f4efe6)}
.ffl-tabs{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 8px}
.ffl-lay{display:flex;gap:8px;align-items:center;margin:0 0 8px;font-size:14px}.ffl-lay span{color:var(--mut,#a59b8c)}
.ffl-note{margin:0 0 10px;font-size:14px;color:var(--mut,#a59b8c)}
.ffl-pg canvas{display:block;width:100%;height:auto;border-radius:6px;background:#faf7f1;box-shadow:0 10px 28px -12px rgba(0,0,0,.7)}
.ffl-ph{width:min(100%,380px);margin:0 auto;border:10px solid #050505;border-radius:34px;overflow:hidden;background:#000}
.ffl-ph iframe{display:block;width:100%;height:min(70vh,640px);border:0;background:#fff}
.ffl-by{display:block;text-align:center;font-size:12px;color:var(--mut,#a59b8c);margin-top:12px}
.ffl-lock{overflow:hidden!important}`;
function injectCss(){if($('ffl-css'))return;const s=document.createElement('style');s.id='ffl-css';s.textContent=CSS;document.head.appendChild(s)}

/* ---------- (a) catalogue → editor → catalogue ---------- */
let EDIT=null; /* {item, k} while a catalogue photo is in the editor */
function openCatalogue(focus){if(!window.FFCatalog||!menu().length)return;const o={logo:logoImg()};if(typeof focus==='number'&&focus>=0)o.focus=focus;FFCatalog.open(menu(),o)}
async function editPhoto(item,k){const A=APP();if(!A||!A.load||!item||!item.url)return;
  const im=await loadImg(item.url);if(!im)return;
  EDIT={item,k};const dn=$('dname');if(dn)dn.value=titleOf(item)||'';
  await A.load(im,im.naturalWidth,im.naturalHeight,{});showBar();track('live-edit-photo')}
function showBar(){injectCss();let b=$('fflBar');if(b)b.remove();if(!EDIT)return;
  const img=el('img',{alt:'',src:EDIT.item.url}),put=el('button',{type:'button',cls:'btnR',text:tr('put')}),cancel=el('button',{type:'button',text:tr('cancel')});
  b=el('div',{id:'fflBar',cls:'ffl-bar',role:'region','aria-label':tr('editing')},[el('div',{cls:'in'},[
    el('p',{},[img,el('span',{},[tr('editing')+' ',el('b',{text:'«'+(titleOf(EDIT.item)||tr('dish'))+'»'})])]),
    el('div',{cls:'row'},[put,cancel])])]);
  put.addEventListener('click',putBack);cancel.addEventListener('click',()=>{const k=EDIT&&EDIT.k;endEdit();openCatalogue(k)});
  document.body.appendChild(b);document.body.classList.add('ffl-editing');placeBar()}
/* the bar sits just above the app's bottom tool bar (Λήψη · Φως · Φόντο · Σκιά · Εξαγωγή), so the tools stay usable */
function placeBar(){const b=$('fflBar');if(!b)return;const n=document.querySelector('nav.tbar'),r=n&&getComputedStyle(n).display!=='none'?n.getBoundingClientRect():null,h=r&&r.height>0&&r.top<innerHeight?innerHeight-r.top:0;
  b.style.bottom=Math.round(h)+'px';if(h)b.style.paddingBottom='10px';document.body.style.paddingBottom=Math.round(h+b.getBoundingClientRect().height+8)+'px'}
window.addEventListener('resize',placeBar);
function endEdit(){EDIT=null;const b=$('fflBar');if(b)b.remove();document.body.classList.remove('ffl-editing');document.body.style.paddingBottom=''}
function putBack(){if(!EDIT)return;const fin=$('fin'),src=fin&&fin.getAttribute('src');if(!src||!/^data:image\//.test(src))return;
  const it=EDIT.item,k=menu().indexOf(it);
  it.url=src;const png=/^data:image\/png/i.test(src);if(it.name)it.name=String(it.name).replace(/\.(jpe?g|png)$/i,png?'.png':'.jpg');
  try{it._k=0}catch(e){}  /* v2-menu re-keys the saved details by the new photo */
  try{document.dispatchEvent(new CustomEvent('ffc-meta',{detail:{item:it}}))}catch(e){}
  try{APP().renderMenu()}catch(e){}
  endEdit();track('live-put-back');openCatalogue(k>=0?k:undefined)}
function hookCatalogue(n){const C=window.FFCatalog;if(!C||!C.open){if(n<40)setTimeout(()=>hookCatalogue(n+1),250);return}
  if(C._live)return;const orig=C.open;
  C.open=function(items,opts){opts=Object.assign({},opts||{});if(!opts.onEditPhoto&&items===menu())opts.onEditPhoto=editPhoto;
    if(!opts.logo)opts.logo=logoImg();return orig.call(C,items,opts)};C._live=true}

/* ---------- (b) «Δες στον κατάλογο» ---------- */
let pv=null;
function closePv(){if(!pv)return;const p=pv;pv=null;document.removeEventListener('keydown',p.onKey,true);p.ov.remove();
  document.documentElement.classList.remove('ffl-lock');document.body.classList.remove('ffl-lock');if(p.opener&&p.opener.focus)try{p.opener.focus()}catch(e){}}
function draft(){const fin=$('fin'),src=fin&&fin.getAttribute('src');if(!src||!/^data:image\//.test(src))return null;
  const items=menu().slice();let f;
  if(EDIT&&items.indexOf(EDIT.item)>=0){f=items.indexOf(EDIT.item);items[f]=Object.assign({},EDIT.item,{url:src})}
  else{const dn=$('dname'),t=(dn&&dn.value||'').trim();items.push({name:'piato.jpg',title:t,url:src});f=items.length-1}
  return {items,f,isNew:!(EDIT&&f===menu().indexOf(EDIT.item))}}
async function openSee(){injectCss();if(pv)closePv();
  const d=draft();const A=APP();
  const tabPdf=el('button',{type:'button','aria-pressed':'true',text:tr('pdf')}),tabQr=el('button',{type:'button','aria-pressed':'false',text:tr('qr')});
  const LB=['grid','list','mag','cards'].map(k=>el('button',{type:'button','data-l':k,text:tr(k)}));
  const lay=el('div',{cls:'ffl-lay'},[el('span',{text:tr('layout')})].concat(LB));
  const note=el('p',{cls:'ffl-note','aria-live':'polite'}),stage=el('div',{cls:'ffl-pg'});
  const x=el('button',{type:'button','aria-label':tr('close'),text:'✕'});
  const ov=el('div',{cls:'ffl-ov',role:'dialog','aria-modal':'true','aria-label':tr('seeT')},[el('div',{cls:'in'},[
    el('div',{cls:'ffl-hd'},[el('h2',{text:tr('seeT')}),x]),
    el('div',{cls:'ffl-tabs',role:'group'},[tabPdf,tabQr]),lay,note,stage,
    el('small',{cls:'ffl-by',text:'Live catalogue v'+VER+' · by Lambros Kazan'})])]);
  const onKey=e=>{if(e.key==='Escape'){e.preventDefault();closePv()}};
  document.addEventListener('keydown',onKey,true);document.documentElement.classList.add('ffl-lock');document.body.classList.add('ffl-lock');
  document.body.appendChild(ov);pv={ov,onKey,opener:document.activeElement};x.addEventListener('click',closePv);x.focus({preventScroll:true});
  if(!d){note.textContent=tr('noPhoto');tabPdf.disabled=tabQr.disabled=true;lay.hidden=true;return}
  const cp=(window.FFCatalog&&FFCatalog.prefs?FFCatalog.prefs():lsGet('ffcam_catalog',{}))||{},bk=brandKit();
  const C0=FFCatalog.normCfg?FFCatalog.normCfg(cp):{layout:'grid'};
  let layout=C0.layout,mode='pdf',gen=0;
  const magOf=()=>{const m=cp.mag;return m&&m.on?{title:m.title||'',issue:m.issue||'',lines:m.lines||'',welcome:m.welcome||'',hours:m.hours||'',qr:m.qr||''}:null};
  const paintLay=()=>LB.forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.l===layout)));
  async function draw(){const my=++gen;note.textContent=tr('working');
    tabPdf.setAttribute('aria-pressed',String(mode==='pdf'));tabQr.setAttribute('aria-pressed',String(mode==='qr'));lay.hidden=mode!=='pdf';paintLay();
    const lead=d.isNew?tr('newDish'):tr('thisDish');
    if(mode==='pdf'){
      const items=d.items.map(m=>({url:m.url,name:titleOf(m),desc:m.desc||'',price:m.price||''}));
      const items2=d.items.map((m,i)=>Object.assign(items[i],{cat:m.cat||''}));
      const r=await FFCatalog.renderFocusPage({shop:cp.shop||(bk&&bk.name)||'',sub:cp.sub||'',layout,count:cp.count,pages:cp.pages,mag:magOf(),logo:logoImg(),items:items2,focus:d.f});
      if(my!==gen||pv===null)return;r.canvas.setAttribute('role','img');r.canvas.setAttribute('aria-label',tr('pdf'));
      stage.textContent='';stage.appendChild(r.canvas);note.textContent=lead+' · '+(EN()?'Page ':'Σελίδα ')+(r.page+1)+' / '+r.pages}
    else{
      if(!window.FFMenu||!FFMenu.buildMenuHtml){note.textContent='—';return}
      const q=lsGet('ffcam_qr',{})||{},html=await FFMenu.buildMenuHtml({shop:q.shop||cp.shop||(bk&&bk.name)||'',sub:q.sub!=null?q.sub:(cp.sub||''),items:d.items,logo:logoSrc(),theme:q.theme||'noir',color:q.color});
      if(my!==gen||pv===null)return;
      const fr=el('iframe',{title:tr('qr'),sandbox:'allow-same-origin'});
      fr.addEventListener('load',()=>{try{const doc=fr.contentDocument,a=doc.querySelectorAll('article')[d.f];if(a){
        const s=doc.createElement('style');s.textContent='article.ffl-f{outline:4px solid #c9a86a;outline-offset:3px}';doc.head.appendChild(s);a.classList.add('ffl-f');
        a.scrollIntoView({block:'center'})}}catch(e){}});
      fr.srcdoc=html;stage.textContent='';stage.appendChild(el('div',{cls:'ffl-ph'},[fr]));note.textContent=lead}}
  tabPdf.addEventListener('click',()=>{mode='pdf';draw()});tabQr.addEventListener('click',()=>{mode='qr';draw()});
  LB.forEach(b=>b.addEventListener('click',()=>{layout=b.dataset.l;draw()}));
  track('live-see');try{await draw()}catch(e){console.warn('see in catalogue',e);note.textContent='—'}}
function mount(){const add=$('addMenu');if(!add||$('fflSee'))return;
  const b=el('button',{type:'button',id:'fflSee',cls:'ffl-b'},['👁 ',el('span',{text:tr('see')})]);
  b.addEventListener('click',openSee);add.after(b)}
function relabel(){const s=$('fflSee');if(s){const sp=s.querySelector('span');if(sp)sp.textContent=tr('see')}}

hookCatalogue(0);mount();setInterval(()=>{mount();hookCatalogue(0)},1500);
try{new MutationObserver(relabel).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})}catch(e){}
window.FFLive={version:VER,build:BUILD,openSee,closeSee:closePv,editPhoto,putBack,cancel:endEdit,openCatalogue,get editing(){return EDIT}};
})();
