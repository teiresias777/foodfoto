/* Foodfoto Cam · saved menu + menu project file · v1.02 · build 20261217.0250 · by Lambros Kazan
   1) «Το μενού μου» is kept on this device (IndexedDB 'ffcam_menu'): photos, names, prices, descriptions.
      It comes back when the app is opened again, and a card on the start screen opens it straight away
      (edit, PDF catalogue, QR menu) without taking a new photo.
   2) Menu project file (.json): the whole menu in one file, to move it to another phone or send it to
      the photographer for corrections. Importing adds the dishes (same photo twice is skipped). */
(()=>{
const A=window.FFApp;if(!A)return;const S=A.S,$=id=>document.getElementById(id);
const tr=t=>{try{const D=window.FFI18N&&FFI18N.DICT;return(document.documentElement.lang==='en'&&D&&D[t])||t}catch(e){return t}};
const T={'Το μενού μου':'My menu','πιάτα':'dishes','πιάτο':'dish','Άνοιγμα μενού':'Open menu','Επεξεργασία τιμών':'Edit prices',
 'Κατάλογος PDF':'PDF catalogue','QR μενού':'QR menu','Αποθήκευση έργου':'Save project','Άνοιγμα έργου':'Open project',
 'Κλείσιμο':'Close','Το μενού μένει αποθηκευμένο σε αυτή τη συσκευή. Άλλαξε τιμές και ξαναβγάλε τον κατάλογο όποτε θέλεις.':'Your menu stays saved on this device. Change prices and make the catalogue again whenever you like.',
 'Αρχείο έργου: όλο το μενού σε ένα αρχείο, για άλλο κινητό ή για διορθώσεις από τον φωτογράφο.':'Project file: the whole menu in one file, for another phone or for corrections by the photographer.',
 'Προστέθηκαν {n} πιάτα από το αρχείο.':'{n} dishes added from the file.','Αυτό το αρχείο δεν είναι μενού του Foodfoto Cam.':'This file is not a Foodfoto Cam menu.',
 'Όλα τα πιάτα του αρχείου υπάρχουν ήδη στο μενού.':'All dishes in the file are already in the menu.','Ο κατάλογος φορτώνει, δοκίμασε ξανά σε λίγο.':'The catalogue is loading, try again in a moment.',
 'Το μενού είναι άδειο.':'The menu is empty.','Χωρίς τιμή':'No price'};
try{const D=window.FFI18N&&FFI18N.DICT;if(D)for(const k in T)if(!(k in D))D[k]=T[k]}catch(e){}

/* ---------- storage ---------- */
const DB='ffcam_menu';let dbP=null;
function db(){if(dbP)return dbP;dbP=new Promise((res,rej)=>{if(!window.indexedDB)return rej(new Error('no idb'));const r=indexedDB.open(DB,1);
  r.onupgradeneeded=()=>r.result.createObjectStore('kv');r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error)});return dbP}
async function put(v){const d=await db();return new Promise((res,rej)=>{const t=d.transaction('kv','readwrite');t.objectStore('kv').put(v,'menu');t.oncomplete=res;t.onerror=()=>rej(t.error)})}
async function get(){const d=await db();return new Promise((res,rej)=>{const r=d.transaction('kv').objectStore('kv').get('menu');r.onsuccess=()=>res(r.result||null);r.onerror=()=>rej(r.error)})}
/* security: a menu file may come from someone else. Only real base64 PNG/JPEG/WebP pictures are accepted, every field becomes
   plain text of a sensible length, and everything is escaped before it goes into the page. */
const str=(v,n)=>(typeof v==='string'||typeof v==='number')?String(v).slice(0,n):'';
const okUrl=u=>typeof u==='string'&&/^data:image\/(?:png|jpe?g|webp);base64,[A-Za-z0-9+\/]+={0,2}$/.test(u);
const esc=v=>String(v).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const pick=m=>({name:str(m.name,120),url:m.url,title:str(m.title,120),price:str(m.price,40),desc:str(m.desc,600),cat:str(m.cat,60),alg:Array.isArray(m.alg)?m.alg.slice(0,30).map(a=>str(a,20)):[]});
const hash=u=>{let h=2166136261;const s=String(u||'');for(let i=0;i<s.length;i+=7){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return (h>>>0).toString(36)+':'+s.length};
const sig=()=>(S.menu||[]).map(m=>[hash(m.url),m.name,m.title,m.price,m.desc,m.cat,(m.alg||[]).join(',')].join('|')).join('§');
let last=null,ready=false,saveT=0;
function saveSoon(){clearTimeout(saveT);saveT=setTimeout(save,500)}
async function save(){if(!ready)return;const s=sig();if(s===last)return;last=s;
  try{await put({ffcam:'menu',v:1,saved:new Date().toISOString(),items:(S.menu||[]).map(pick)})}catch(e){console.warn('menu save',e)}
  card()}
async function restore(){try{const v=await get();if(v&&Array.isArray(v.items)&&v.items.length&&!(S.menu&&S.menu.length)){
    S.menu=v.items.filter(m=>m&&okUrl(m.url)).map(pick);A.renderMenu()}}catch(e){console.warn('menu restore',e)}
  last=sig();ready=true;card()}
setInterval(()=>{if(ready&&sig()!==last)saveSoon()},1000);
document.addEventListener('ffc-meta',saveSoon);
addEventListener('pagehide',()=>{if(ready&&sig()!==last)save()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&ready&&sig()!==last)save()});

/* ---------- start-screen card + menu panel ---------- */
const st=document.createElement('style');st.textContent=`
#ffmsCard{display:flex;align-items:center;gap:12px;margin:14px 0 4px;padding:12px 14px;border-radius:18px;background:var(--card);border:1px solid var(--line);cursor:pointer;text-align:left;width:100%;min-height:64px;color:var(--ink)}
#ffmsCard .th{display:flex;flex:none}#ffmsCard .th img{width:40px;height:40px;object-fit:cover;border-radius:10px;border:2px solid var(--bg);margin-left:-12px}#ffmsCard .th img:first-child{margin-left:0}
#ffmsCard b{display:block;font-size:16px}#ffmsCard small{display:block;color:var(--mut);font-size:13px}#ffmsCard .go{margin-left:auto;color:var(--gold,#c9a86a);font-size:22px}
#ffmsPanel{position:fixed;inset:0;z-index:75;background:rgba(5,4,4,.72);display:flex;align-items:flex-end;justify-content:center}
#ffmsPanel .box{width:100%;max-width:560px;max-height:88vh;overflow:auto;background:linear-gradient(180deg,#1d1a16,#12100e);border:1px solid rgba(201,168,106,.35);border-radius:24px 24px 0 0;padding:16px 16px calc(18px + env(safe-area-inset-bottom));color:var(--ink)}
#ffmsPanel h3{font-size:24px;margin:2px 0 4px}#ffmsPanel p{color:var(--mut);font-size:13px;margin:4px 0 10px}
#ffmsPanel .gr{display:grid;grid-template-columns:repeat(auto-fill,minmax(96px,1fr));gap:10px;margin:8px 0 14px}
#ffmsPanel figure{margin:0}#ffmsPanel figure img{width:100%;aspect-ratio:1;object-fit:cover;border-radius:12px;display:block}
#ffmsPanel figcaption{font-size:12px;line-height:1.3;margin-top:4px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}#ffmsPanel figcaption i{display:block;font-style:normal;color:var(--gold,#c9a86a)}
#ffmsPanel .act{display:grid;grid-template-columns:1fr 1fr;gap:8px}#ffmsPanel .act .wide{grid-column:1/-1}
#ffmsPanel .io{display:flex;gap:8px;flex-wrap:wrap;margin-top:12px}#ffmsPanel .io label{position:relative}
#ffmsPanel .io input{position:absolute;opacity:0;width:1px;height:1px}
#ffmsPanel .msg{min-height:1.4em;margin-top:8px;font-size:13px;color:var(--gold,#c9a86a)}
#ffmsX{position:absolute;right:14px;top:12px;min-height:38px;width:38px;padding:0;border-radius:50%}
#ffmsIO{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}#ffmsIO label{position:relative}#ffmsIO input{position:absolute;opacity:0;width:1px;height:1px}`;
document.head.appendChild(st);
const n=()=>(S.menu||[]).length;
const price=m=>{const p=String(m.price||'').trim();if(!p)return '';try{return window.FFCatalog&&FFCatalog.niceprice?FFCatalog.niceprice(p):p}catch(e){return p}};
function card(){let c=$('ffmsCard');const host=$('s1');if(!host)return;
  if(!c){c=document.createElement('button');c.type='button';c.id='ffmsCard';c.addEventListener('click',openPanel);
    const anchor=$('dsel')||$('dishes')||host.querySelector('.shoot');(anchor||host.lastElementChild).after(c)}
  const k=n();c.hidden=!k;if(!k)return;
  c.innerHTML=`<span class="th">${(S.menu||[]).slice(0,3).map(m=>`<img src="${esc(m.url)}" alt="">`).join('')}</span><span><b>${tr('Το μενού μου')}</b><small>${k} ${tr(k===1?'πιάτο':'πιάτα')}</small></span><span class="go" aria-hidden="true">›</span>`;
  c.setAttribute('aria-label',tr('Άνοιγμα μενού'))}
function closePanel(){const p=$('ffmsPanel');if(p)p.remove()}
function openPanel(){closePanel();const p=document.createElement('div');p.id='ffmsPanel';p.setAttribute('role','dialog');p.setAttribute('aria-modal','true');
  const items=S.menu||[];
  p.innerHTML=`<div class="box" style="position:relative"><button id="ffmsX" type="button" aria-label="${tr('Κλείσιμο')}">✕</button>
   <h3>${tr('Το μενού μου')} (${items.length})</h3><p>${tr('Το μενού μένει αποθηκευμένο σε αυτή τη συσκευή. Άλλαξε τιμές και ξαναβγάλε τον κατάλογο όποτε θέλεις.')}</p>
   <div class="gr">${items.map((m,i)=>`<figure data-i="${i}"><img src="${esc(m.url)}" alt=""><figcaption>${esc(m.title||m.name||'')}<i>${esc(price(m))||'&nbsp;'}</i></figcaption></figure>`).join('')}</div>
   <div class="act"><button type="button" class="btnR wide" id="ffmsEd">${tr('Επεξεργασία τιμών')}</button><button type="button" id="ffmsCat">${tr('Κατάλογος PDF')}</button><button type="button" id="ffmsQR">${tr('QR μενού')}</button></div>
   <p style="margin-top:14px">${tr('Αρχείο έργου: όλο το μενού σε ένα αρχείο, για άλλο κινητό ή για διορθώσεις από τον φωτογράφο.')}</p>
   <div class="io"><button type="button" class="mini" id="ffmsExp">${tr('Αποθήκευση έργου')}</button><label class="mini file">${tr('Άνοιγμα έργου')}<input type="file" accept="application/json,.json" id="ffmsImp"></label></div>
   <div class="msg" id="ffmsMsg" aria-live="polite"></div></div>`;
  document.body.appendChild(p);
  p.addEventListener('click',e=>{if(e.target===p)closePanel()});$('ffmsX').addEventListener('click',closePanel);
  p.querySelector('.gr').addEventListener('click',e=>{const f=e.target.closest('figure');if(!f||!window.FFMenu)return;closePanel();FFMenu.openEdit(+f.dataset.i)});
  $('ffmsEd').addEventListener('click',()=>{if(!n()||!window.FFMenu)return;closePanel();FFMenu.openEdit(0)});
  $('ffmsCat').addEventListener('click',()=>{if(!n())return;if(!window.FFCatalog){$('ffmsMsg').textContent=tr('Ο κατάλογος φορτώνει, δοκίμασε ξανά σε λίγο.');return}closePanel();FFCatalog.open(S.menu,{logo:A.L&&A.L.img||null})});
  $('ffmsQR').addEventListener('click',()=>{if(!n()||!window.FFMenu)return;closePanel();FFMenu.openQR()});
  $('ffmsExp').addEventListener('click',exportProject);$('ffmsImp').addEventListener('change',importProject);
  setTimeout(()=>$('ffmsX').focus(),30)}
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('ffmsPanel'))closePanel()});

/* ---------- project file ---------- */
function shopName(){try{const k=JSON.parse(localStorage.getItem('ffcam_brand')||'null');return k&&k.name||''}catch(e){return ''}}
const slug=s=>{const g='αάβγδεέζηήθιίϊΐκλμνξοόπρσςτυύϋΰφχψωώ',l=['a','a','v','g','d','e','e','z','i','i','th','i','i','i','i','k','l','m','n','x','o','o','p','r','s','s','t','y','y','y','y','f','ch','ps','o','o'];
  return String(s||'').toLowerCase().split('').map(c=>{const i=g.indexOf(c);return i>=0?l[i]:c}).join('').replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')};
function msg(t){const m=$('ffmsMsg')||$('harmSt');if(m)m.textContent=t}
async function exportProject(){if(!n()){msg(tr('Το μενού είναι άδειο.'));return}
  const shop=shopName(),d=new Date(),stamp=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');
  const data={ffcam:'menu-project',v:1,app:'Foodfoto Cam',by:'Lambros Kazan',saved:d.toISOString(),shop,...(()=>{try{const q=JSON.parse(localStorage.getItem('ffcam_qr')||'{}');return q.theme?{theme:q.theme,color:q.color||''}:{}}catch(e){return {}}})(),items:S.menu.map(pick)};
  const name=(slug(shop)||'foodfoto')+'-menu-'+stamp+'.json';
  const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
  try{const f=new File([blob],name,{type:'application/json'});if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f],title:name});return}}catch(e){if(e&&e.name==='AbortError')return}
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
async function importProject(e){const f=e.target.files&&e.target.files[0];e.target.value='';if(!f)return;
  try{const d=JSON.parse(await f.text());if(!d||d.ffcam!=='menu-project'||!Array.isArray(d.items))throw 0;
    const have=new Set((S.menu||[]).map(m=>hash(m.url)));let k=0;
    d.items.forEach(m=>{if(m&&okUrl(m.url)&&!have.has(hash(m.url))){S.menu.push(pick(m));have.add(hash(m.url));k++}});
    A.renderMenu();saveSoon();
    if($('ffmsPanel')){openPanel()}
    msg(k?tr('Προστέθηκαν {n} πιάτα από το αρχείο.').replace('{n}',k):tr('Όλα τα πιάτα του αρχείου υπάρχουν ήδη στο μενού.'))}
  catch(err){msg(tr('Αυτό το αρχείο δεν είναι μενού του Foodfoto Cam.'))}}

/* project buttons also inside the Export › menu box */
function mountIO(){const box=$('menuBox');if(!box||$('ffmsIO'))return;const d=document.createElement('div');d.id='ffmsIO';
  d.innerHTML=`<button type="button" class="mini" id="ffmsExp2">${tr('Αποθήκευση έργου')}</button><label class="mini file">${tr('Άνοιγμα έργου')}<input type="file" accept="application/json,.json" id="ffmsImp2"></label>`;
  const hs=$('harmSt');(hs||box.lastElementChild).before(d);
  $('ffmsExp2').addEventListener('click',exportProject);$('ffmsImp2').addEventListener('change',importProject)}
mountIO();
window.FFMenuStore={version:'1.03',save,restore,exportProject,openPanel};
restore();
})();
