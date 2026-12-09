/* Foodfoto Cam · fullscreen camera + motion & haptics · v1.01 · build 20261210.0200 · by Lambros Kazan
   Load at the end of <body>, after the main inline script, v2-skin.css, v2-ui.js and i18n.js (with v2-cam.css).
   The main script is wrapped in a { } block, so its const/let (S, vid…) are not reachable from here:
   this file works from the DOM only (#vid, #shutter, #prev, #zoomSw…) plus window.fitVf (a hoisted function).
   Changes no existing file. */
(()=>{
'use strict';
if(window.FFCAM_FS)return;
const g=id=>document.getElementById(id);
const H=document.documentElement;
const vf=g('vf'),shutter=g('shutter'),zsw=g('zoomSw'),fLib=g('fLib');
const V=g('vid');
if(!vf||!shutter||!V)return;
const live=()=>!V.hidden&&!!V.srcObject&&V.srcObject.active!==false;
const RM=window.matchMedia?matchMedia('(prefers-reduced-motion: reduce)'):{matches:false};
const buzz=ms=>{try{if(navigator.vibrate)navigator.vibrate(ms)}catch(e){}};
const SVG=(d,cls='')=>`<svg viewBox="0 0 24 24" aria-hidden="true"${cls?` class="${cls}"`:''}>${d}</svg>`;

/* ---------- build the fullscreen chrome ---------- */
const back=document.createElement('div');back.id='fsBack';
const top=document.createElement('div');top.id='fsTop';
top.innerHTML=`<button type="button" class="fsb" id="fsX" aria-label="Κλείσιμο κάμερας">${SVG('<path d="M6 6l12 12M18 6L6 18"/>')}</button><span class="fsby">Foodfoto Cam · by Lambros Kazan</span>`;
const bar=document.createElement('div');bar.id='fsBar';
bar.innerHTML=`<div class="fsL"><button type="button" id="fsGal" aria-label="Από τη συλλογή"><canvas width="112" height="112" hidden></canvas>${SVG('<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>')}</button></div><div class="fsC"></div><div class="fsR"></div>`;
const flash=document.createElement('div');flash.id='fsFlash';flash.setAttribute('aria-hidden','true');
document.body.append(back,top,bar,flash);
const go=document.createElement('button');go.type='button';go.id='fsGo';go.setAttribute('aria-label','Πλήρης οθόνη');
go.innerHTML=SVG('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>');
vf.appendChild(go);
const slotC=bar.querySelector('.fsC'),slotR=bar.querySelector('.fsR'),gal=g('fsGal'),thumb=gal.querySelector('canvas');

/* where the moved nodes go home to */
const shHome=shutter.parentNode,shNext=shutter.nextSibling;
const zHome=zsw?zsw.parentNode:null;

let on=false,pending=false,pushed=false;
/* placeholders keep the page's height unchanged while the viewfinder and shutter are lifted out,
   so the app's own scrollIntoView (run inside load(), before we can react) lands on the right spot */
const phV=document.createElement('div');phV.className='fsPh';phV.setAttribute('aria-hidden','true');
const phS=document.createElement('div');phS.className='fsPh';phS.setAttribute('aria-hidden','true');
function sizePh(){if(!on)return;H.classList.remove('fscam');const h=vf.getBoundingClientRect().height;H.classList.add('fscam');phV.style.height=h+'px'}

/* ---------- layout: the camera's own shape, centred in the black area ---------- */
function ratio(){return V&&V.videoWidth&&V.videoHeight?V.videoWidth/V.videoHeight:3/4}
function layout(){if(!on)return;
  const W=innerWidth,Hh=innerHeight;H.classList.toggle('fsland',W>Hh&&Hh<560);
  const tb=top.getBoundingClientRect(),bb=bar.getBoundingClientRect(),land=H.classList.contains('fsland');
  let ax=0,ay=0,aw=W,ah=Hh;
  if(land){aw=Math.max(80,bb.left)}else{ay=tb.bottom;ah=Math.max(80,bb.top-tb.bottom);
    /* a tall frame may use the space behind the top bar (as the iPhone does for 16:9) */
    if(W/ratio()>ah&&W/ratio()<=bb.top){ay=0;ah=bb.top}}
  const r=ratio();let w=aw,h=w/r;if(h>ah){h=ah;w=h*r}
  /* whole pixels whose ratio matches the camera's (grab() reads the integer clientWidth/Height): nothing gets cropped */
  {let bw=Math.floor(w),be=1;for(let t=Math.floor(w);t>Math.floor(w)-48&&t>40;t--){const e=Math.abs(t/r-Math.round(t/r));if(e<be-1e-9){be=e;bw=t;if(e<.02)break}}
   w=bw;h=Math.round(w/r)}
  const x=ax+Math.round((aw-w)/2),y=ay+Math.round((ah-h)/2);
  const s=H.style;s.setProperty('--fsx',x+'px');s.setProperty('--fsy',y+'px');s.setProperty('--fsw',w+'px');s.setProperty('--fsh',h+'px')}
function refit(){try{if(typeof window.fitVf==='function')window.fitVf()}catch(e){}if(on){sizePh();layout()}}

/* last photo as the gallery thumbnail */
function drawThumb(){const o=g('outC');if(!o||!o.width||!o.height)return;
  const x=thumb.getContext('2d'),q=Math.min(o.width,o.height);
  x.drawImage(o,(o.width-q)/2,(o.height-q)/2,q,q,0,0,thumb.width,thumb.height);thumb.hidden=false;gal.classList.add('has')}

/* ---------- enter / exit ---------- */
function enter(){if(on||!live())return;on=true;pending=false;
  phV.style.height=vf.getBoundingClientRect().height+'px';vf.parentNode.insertBefore(phV,vf);
  phS.style.cssText=`width:${shutter.offsetWidth}px;height:${shutter.offsetHeight}px`;shutter.parentNode.insertBefore(phS,shutter);
  H.classList.add('fscam','camon');
  slotC.appendChild(shutter);if(zsw)slotR.appendChild(zsw);
  drawThumb();refit();requestAnimationFrame(refit);setTimeout(refit,300);
  try{if(!(history.state&&history.state.fscam)){history.pushState({fscam:1},'');pushed=true}}catch(e){}
  try{shutter.focus({preventScroll:true})}catch(e){}}
function exit(viaHistory,keepHistory){if(!on)return;on=false;
  H.classList.remove('fscam','fsland');
  if(phS.parentNode)phS.replaceWith(shutter);else if(shNext&&shNext.parentNode===shHome)shHome.insertBefore(shutter,shNext);else shHome.appendChild(shutter);
  phV.remove();
  if(zsw&&zHome)zHome.appendChild(zsw);
  refit();
  if(!viaHistory&&!keepHistory&&pushed&&history.state&&history.state.fscam){pushed=false;try{history.back()}catch(e){}}}

g('fsX').addEventListener('click',()=>exit(false));
go.addEventListener('click',()=>enter());
gal.addEventListener('click',()=>{if(fLib)fLib.click()});
addEventListener('popstate',()=>{pushed=false;if(on)exit(true)});
addEventListener('keydown',e=>{if(on&&e.key==='Escape')exit(false)});
addEventListener('resize',()=>{if(on)refit()});
addEventListener('orientationchange',()=>{if(on)setTimeout(refit,250)});
if(window.visualViewport)visualViewport.addEventListener('resize',()=>{if(on)layout()});
['loadedmetadata','resize'].forEach(ev=>V.addEventListener(ev,()=>{if(on)setTimeout(refit,0)}));

/* the camera opens → go fullscreen (only when the user asked for the camera) */
g('camBtn')&&g('camBtn').addEventListener('click',()=>{pending=true},true);
const tryEnter=()=>{if(pending&&live()&&!shutter.hidden){H.classList.add('camon');enter()}};
new MutationObserver(tryEnter).observe(shutter,{attributes:true,attributeFilter:['hidden']});
V.addEventListener('playing',()=>{if(live())H.classList.add('camon');setTimeout(tryEnter,0)});
const ce=g('camErr');if(ce)new MutationObserver(()=>{if(!ce.hidden)pending=false}).observe(ce,{attributes:true,attributeFilter:['hidden']});

/* the "Λήψη" tab goes back into the fullscreen camera while it runs */
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.tbar button[data-i="0"]');
  if(b&&live()&&!on)setTimeout(enter,0)});

/* a photo arrives (shutter, gallery, batch): load() always redraws #prev → leave fullscreen.
   The placeholders kept the layout, so the app's own smooth scroll to the result is already aimed right. */
const prev=g('prev');
if(prev)new MutationObserver(()=>{if(on)exit(false,true);
  const o=document.querySelector('#s2 .out');if(o&&!RM.matches){o.classList.remove('ffnew');void o.offsetWidth;o.classList.add('ffnew');setTimeout(()=>o.classList.remove('ffnew'),400)}
}).observe(prev,{attributes:true,attributeFilter:['width','height']});

/* ---------- capture flash + haptics ---------- */
shutter.addEventListener('click',()=>{if(shutter.disabled)return;buzz(10);
  if(RM.matches||!flash.animate)return;
  flash.animate([{opacity:.85},{opacity:0}],{duration:120,easing:'ease-out'})},true);
document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest)return;
  if(t.closest('.chip, .tbar button, #fsBar button, #fsX, #fsGo'))buzz(10)},true);

/* ---------- accordion: content fades in (no height animation, no scroll jumps) ---------- */
document.querySelectorAll('details.acc').forEach(d=>d.addEventListener('toggle',()=>{
  if(!d.open||RM.matches)return;
  [...d.children].forEach(c=>{if(c.tagName!=='SUMMARY'&&c.animate)c.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.2,.7,.2,1)'})})}));

window.FFCAM_FS={version:'1.01',build:'20261210.0200',enter,exit,get on(){return on},layout:refit};
})();
