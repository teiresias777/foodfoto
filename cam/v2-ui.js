/* Foodfoto Cam v2.00 · premium UI layer · by Lambros Kazan */
(()=>{
const $=id=>document.getElementById(id);
const P={
 cam:'<path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z"/><circle cx="12" cy="13.5" r="4"/>',
 sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 layers:'<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
 shadow:'<ellipse cx="10" cy="10" rx="7.5" ry="3.5"/><path d="M4.5 15c3 2.6 11.5 3.4 16-.6"/><path d="M20 6.5v.01"/>',
 share:'<path d="M12 15V3M7 8l5-5 5 5"/><path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6"/>',
 down:'<path d="M12 3v12M7 10l5 5 5-5"/><path d="M5 19h14"/>',
 spark:'<path d="M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z"/><path d="M19 3v4M17 5h4"/>',
 cut:'<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1L20 20M8.1 15.9L20 4"/>',
 img:'<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
 stack:'<rect x="7" y="7" width="14" height="13" rx="2"/><path d="M3 16V6a2 2 0 0 1 2-2h11"/>',
 book:'<path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 19V5"/>',
 next:'<path d="M5 12h14M13 6l6 6-6 6"/>',
 plus:'<path d="M12 5v14M5 12h14"/>',
 reset:'<path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/>'
};
const ic=(k,c='ic')=>`<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true">${P[k]}</svg>`;
const pre=(el,k)=>{if(el&&!el.querySelector('svg.ic'))el.insertAdjacentHTML('afterbegin',ic(k))};

/* app bar title */
const h1=document.querySelector('.top h1');if(h1){h1.innerHTML='Foodfoto Cam<em>PRO</em>';const sub=h1.nextElementSibling;if(sub)sub.textContent='by Lambros Kazan'}

/* section icons */
[['aFix','sun'],['aBg','layers'],['aShd','shadow'],['aExp','share']].forEach(([id,k])=>{const su=$(id)&&$(id).querySelector('summary');if(su&&!su.querySelector('.sic'))su.insertAdjacentHTML('afterbegin',`<span class="sic">${ic(k)}</span>`)});
const cs=$('pCut')&&$('pCut').querySelector('summary');if(cs)cs.insertAdjacentHTML('afterbegin',ic('cut')+'&nbsp;');

/* button icons */
pre($('camBtn'),'cam');pre($('autoB'),'spark');pre($('dlB'),'down');pre($('shB'),'share');pre($('nextB'),'next');pre($('addMenu'),'plus');pre($('resetB'),'reset');pre($('catB'),'book');pre($('saveAll'),'down');
const lf=$('fLib')&&$('fLib').parentElement;if(lf)lf.insertAdjacentHTML('afterbegin',ic('img'));
const lm=$('fMulti')&&$('fMulti').parentElement;if(lm)lm.insertAdjacentHTML('afterbegin',ic('stack'));

/* bottom tab bar */
const T=[{t:'Λήψη',k:'cam',go:'s1'},{t:'Φως',k:'sun',acc:'aFix'},{t:'Φόντο',k:'layers',acc:'aBg'},{t:'Σκιά',k:'shadow',acc:'aShd'},{t:'Εξαγωγή',k:'share',acc:'aExp'}];
const bar=document.createElement('nav');bar.className='tbar';bar.setAttribute('aria-label','Εργαλεία');
bar.innerHTML='<div class="in">'+T.map((x,i)=>`<button type="button" data-i="${i}">${ic(x.k)}<span>${x.t}</span></button>`).join('')+'</div>';
document.body.appendChild(bar);
const btns=[...bar.querySelectorAll('button')];
const secOf=a=>a==='aExp'?$('s3'):$('s2');
function stageH(){const s=document.querySelector('.stage');return s&&!$('s2').hidden?s.getBoundingClientRect().height:0}
function goTo(el,off){const y=el.getBoundingClientRect().top+scrollY-off-8;window.scrollTo({top:Math.max(0,y),behavior:'smooth'})}
btns.forEach(b=>b.addEventListener('click',()=>{const x=T[+b.dataset.i];
  if(x.go){goTo($(x.go),0);return}
  const d=$(x.acc);if(!d||secOf(x.acc).hidden)return;
  if(!d.open)d.open=true;
  requestAnimationFrame(()=>setTimeout(()=>goTo(d.querySelector('summary'),stageH()),60));
}));
function sync(){const has=!$('s2').hidden;let on=has?-1:0;
  T.forEach((x,i)=>{if(x.acc){btns[i].disabled=!has||secOf(x.acc).hidden;if(has&&$(x.acc).open)on=i}});
  btns.forEach((b,i)=>b.classList.toggle('on',i===on))}
document.querySelectorAll('details.acc').forEach(d=>d.addEventListener('toggle',sync));
new MutationObserver(sync).observe($('s2'),{attributes:true,attributeFilter:['hidden']});
if($('s3'))new MutationObserver(sync).observe($('s3'),{attributes:true,attributeFilter:['hidden']});
sync();

/* pro sliders: gold fill from the neutral point, highlighted value, double-tap value to reset */
const R=()=>[...document.querySelectorAll('input[type=range]')].filter(r=>r.id!=='r_hue'&&r.id!=='r_lit');
function paint(r){const mn=+r.min||0,mx=+r.max||100,v=+r.value,d=+r.defaultValue;
  const pc=x=>((x-mn)/(mx-mn)*100).toFixed(2)+'%';
  const c=(mn<0&&mx>0)?0:mn;r.style.setProperty('--p',pc(v));r.style.setProperty('--c',pc(c));
  const o=r.parentElement&&r.parentElement.querySelector('output');if(o)o.classList.toggle('nz',v!==d)}
function all(){R().forEach(r=>{if(r._v!==r.value){r._v=r.value;paint(r)}})}
document.addEventListener('input',e=>{if(e.target.type==='range')paint(e.target)},true);
setInterval(all,300);all();
let lastT=0,lastEl=null;
document.addEventListener('pointerup',e=>{const o=e.target.closest('.sl>output, .sl>label');if(!o)return;
  const now=Date.now();if(lastEl===o&&now-lastT<350){const r=o.parentElement.querySelector('input[type=range]');
    if(r&&r.value!==r.defaultValue){r.value=r.defaultValue;r.dispatchEvent(new Event('input',{bubbles:true}));r.dispatchEvent(new Event('change',{bubbles:true}));if(navigator.vibrate)navigator.vibrate(8)}lastT=0;lastEl=null;return}
  lastT=now;lastEl=o});
const sl=$('sliders');if(sl&&!document.querySelector('.slhelp'))sl.insertAdjacentHTML('beforebegin','<p class="slhelp">Διπλό πάτημα στην τιμή: επαναφορά</p>');

/* retake / another photo, on the preview (hidden in Export, where the preview shows the result) */
{const out=document.querySelector('.stage .out');if(out&&!$('retk')){const st=document.createElement('style');st.textContent=`#retk{position:absolute;z-index:3;left:12px;bottom:12px;display:flex;gap:6px}#retk button{min-height:36px;padding:0 12px;border-radius:999px;font-size:13px;font-weight:600;background:rgba(10,9,8,.62);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.16);color:#f5efe4;display:flex;align-items:center;gap:6px}#retk .ic{width:17px;height:17px;margin:0}html.ffexp #retk{display:none}`;document.head.appendChild(st);
  if(getComputedStyle(out).position==='static')out.style.position='relative';
  const r=document.createElement('div');r.id='retk';r.innerHTML=`<button type="button" id="retCam">${ic('cam')}<span>Νέα λήψη</span></button><button type="button" id="retLib">${ic('img')}<span>Άλλη φωτογραφία</span></button>`;out.appendChild(r);
  $('retLib').addEventListener('click',e=>{e.stopPropagation();$('fLib').click()});
  $('retCam').addEventListener('click',e=>{e.stopPropagation();const v=$('vid'),live=v&&v.srcObject&&v.srcObject.active;
    btns[0].click();setTimeout(()=>{if(live&&window.FFCAM_FS)FFCAM_FS.enter();else{const c=$('camBtn');if(c)c.click()}},350)})}}

/* dish picker: icons only, chosen name below */
const ds=$('dishes');if(ds&&!$('dsel')){const n=document.createElement('div');n.id='dsel';n.setAttribute('aria-live','polite');ds.after(n);
  const upd=()=>{const b=ds.querySelector('[aria-pressed="true"] .dn');n.textContent=b?b.textContent:''};
  new MutationObserver(upd).observe(ds,{subtree:true,attributes:true,attributeFilter:['aria-pressed'],childList:true,characterData:true});upd()}

/* welcome hero: before / after of a real foodfoto.gr shoot */
const w=$('welcome'),art=w&&w.querySelector('.wart');
if(art){const h=document.createElement('div');h.className='whero';
  h.innerHTML='<img src="w-before.jpg" alt="" decoding="async"><img class="af" src="w-after.jpg" alt="Πέννες με παρμεζάνα και δεντρολίβανο, φωτογραφία foodfoto.gr" decoding="async"><div class="wlbl"><span class="b">Πριν</span><span class="a">Μετά</span></div><div class="wbrand">foodfoto.gr</div>';
  art.replaceWith(h);let a=false;const L=h.querySelectorAll('.wlbl span');
  const tick=()=>{a=!a;h.classList.toggle('aft',a);L[0].classList.toggle('on',!a);L[1].classList.toggle('on',a)};
  L[0].classList.add('on');setTimeout(tick,1400);setInterval(tick,3600)}
if(/[?&]welcome\b/.test(location.search)&&w){w.hidden=false;document.body.style.overflow='hidden'}
})();
