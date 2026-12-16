/* Foodfoto Cam · shooting aids: auto capture, level line, ghost of the previous shot · v1.01 · build 20261210.0300 · by Lambros Kazan
   Load at the end of <body>, after the main inline script, i18n.js and v2-cam.js (with v2-shoot.css).
   Works from the DOM (#vid, #vf, #shutter, #pLight, #pAngle, #fsTop) plus window.FFApp.S (dish, orig, beta, gamma, busy).
   Live camera only. Nothing here is drawn into the photo: grab() reads the <video>, the aids are DOM overlays.
   Changes no existing file. */
(()=>{
'use strict';
if(window.FFSHOOT)return;
const g=id=>document.getElementById(id);
const H=document.documentElement;
const vf=g('vf'),V=g('vid'),shutter=g('shutter');
if(!vf||!V||!shutter)return;
const St=()=>(window.FFApp&&window.FFApp.S)||{};
const LS={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}}};

/* ---------- i18n (Greek is the source; add only what is missing) ---------- */
const PAIRS={
  'Φάντασμα':'Ghost',
  'Αυτόματη λήψη':'Auto capture',
  'Φάντασμα προηγούμενης λήψης':'Ghost of the previous shot',
  'Αυτόματη λήψη σε 1 δευτερόλεπτο':'Auto capture in 1 second',
  'Η αυτόματη λήψη ακυρώθηκε':'Auto capture cancelled'
};
try{const D=window.FFI18N&&window.FFI18N.DICT;if(D)for(const k in PAIRS)if(!Object.prototype.hasOwnProperty.call(D,k))D[k]=PAIRS[k]}catch(e){}

/* ---------- state ---------- */
let auto=LS.get('ffcam_auto')==='1';                 /* default off */
let ghostOn=LS.get('ffcam_ghost')!=='0';             /* default on (shown once there is a previous photo) */
const live=()=>!V.hidden&&!!V.srcObject&&V.srcObject.active!==false&&!shutter.hidden;

/* ---------- UI: toggles in the fullscreen top bar and near the shutter ---------- */
function pill(kind){const b=document.createElement('button');b.type='button';b.className='pill ffsP';b.dataset.ffs=kind;
  if(kind==='auto'){b.setAttribute('aria-label','Αυτόματη λήψη');b.innerHTML='<i></i>AUTO'}
  else{b.setAttribute('aria-label','Φάντασμα προηγούμενης λήψης');b.innerHTML='<i></i>Φάντασμα'}
  return b}
function group(id){const d=document.createElement('div');d.id=id;d.className='ffsT';d.append(pill('auto'),pill('ghost'));return d}
const gFs=group('ffsFs'),gNo=group('ffsNorm');
const fsTop=g('fsTop'),fsX=g('fsX');
if(fsTop){if(fsX&&fsX.parentNode===fsTop)fsX.after(gFs);else fsTop.prepend(gFs)}
const shoot=shutter.closest('.shoot')||(shutter.parentNode&&shutter.parentNode.parentNode);
if(shoot)shoot.prepend(gNo);
const live_msg=document.createElement('span');live_msg.className='sr-only';live_msg.setAttribute('aria-live','polite');
live_msg.style.cssText='position:absolute;width:1px;height:1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap';
vf.appendChild(live_msg);
const say=t=>{live_msg.textContent='';setTimeout(()=>{live_msg.textContent=t},30)};

function syncUi(){document.querySelectorAll('button.ffsP').forEach(b=>{
    if(b.dataset.ffs==='auto')b.setAttribute('aria-pressed',auto);
    else{b.setAttribute('aria-pressed',ghostOn);b.hidden=!hasPhoto()}});
  shutter.classList.toggle('ffsArmed',auto&&H.classList.contains('ffslive'));
  ghostVis()}
document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('button.ffsP');if(!b)return;
  if(b.dataset.ffs==='auto'){auto=!auto;LS.set('ffcam_auto',auto?'1':'0');if(!auto)cancel(false);armed=true;notReadySince=0}
  else{ghostOn=!ghostOn;LS.set('ffcam_ghost',ghostOn?'1':'0')}
  try{if(navigator.vibrate)navigator.vibrate(10)}catch(_){}
  syncUi()});

/* ---------- countdown ring (inside the shutter, so it follows it into the fullscreen bar) ---------- */
const NS='http://www.w3.org/2000/svg';
const ring=document.createElementNS(NS,'svg');ring.id='ffsRing';ring.setAttribute('viewBox','0 0 122 122');ring.setAttribute('aria-hidden','true');
ring.innerHTML='<circle class="bg" cx="61" cy="61" r="58"/><circle class="fg" cx="61" cy="61" r="58"/>';
shutter.appendChild(ring);

/* ---------- orientation samples (for level + steadiness) ---------- */
const ori=[];let lastOri=0,ob=null,og=null;
addEventListener('deviceorientation',e=>{if(e.beta==null||e.gamma==null)return;
  const t=performance.now();ob=e.beta;og=e.gamma;lastOri=t;ori.push([t,e.beta,e.gamma]);
  while(ori.length&&t-ori[0][0]>1500)ori.shift();
  if(H.classList.contains('ffslive'))level()});
const hasOri=()=>performance.now()-lastOri<1500;
/* devicemotion: rotation rate (deg/s) as an extra steadiness cue where available */
const mot=[];
addEventListener('devicemotion',e=>{const r=e.rotationRate;if(!r||r.alpha==null)return;const t=performance.now();
  mot.push([t,Math.hypot(r.alpha||0,r.beta||0,r.gamma||0)]);while(mot.length&&t-mot[0][0]>800)mot.shift()});

/* ---------- level line / bubble level (inside #vf → works in normal and fullscreen) ---------- */
const lvl=document.createElement('div');lvl.id='ffsLvl';lvl.setAttribute('aria-hidden','true');
lvl.innerHTML='<div class="rf"></div><div class="ln"></div><div class="ring"></div><div class="bub"></div>';
const ov=g('ov');if(ov&&ov.parentNode===vf)ov.after(lvl);else vf.appendChild(lvl);
const ln=lvl.querySelector('.ln'),bub=lvl.querySelector('.bub');
function level(){
  if(!hasOri()){lvl.classList.remove('on');return}
  const d=St().dish,top=!!(d&&d.ang>=80);lvl.classList.add('on');lvl.classList.toggle('top',top);
  if(top){const k=2.2,cl=v=>Math.max(-34,Math.min(34,v*k));
    bub.style.transform=`translate(${cl(og).toFixed(1)}px,${cl(ob).toFixed(1)}px)`;
    lvl.classList.toggle('ok',Math.abs(ob)<2&&Math.abs(og)<2)}
  else{ln.style.transform=`rotate(${(-og).toFixed(2)}deg)`;lvl.classList.toggle('ok',Math.abs(og)<=1.5)}}

/* ---------- ghost of the previous shot ---------- */
const ghost=document.createElement('canvas');ghost.id='ffsGhost';ghost.setAttribute('aria-hidden','true');
const pv=g('prev');if(pv&&pv.parentNode===vf)pv.after(ghost);else vf.insertBefore(ghost,vf.firstChild);
let gSrc=null,gFrac=null,shotRec=null;
const hasPhoto=()=>!!St().orig||!!gSrc;
/* remember how the shutter frame sat in the video (grab() keeps the cover-cropped centre) */
shutter.addEventListener('click',()=>{if(shutter.disabled||!V.videoWidth)return;
  const W=V.videoWidth,Hh=V.videoHeight,ew=V.clientWidth||W,eh=V.clientHeight||Hh,k=Math.max(ew/W,eh/Hh);
  shotRec={t:performance.now(),fw:Math.min(1,ew/k/W),fh:Math.min(1,eh/k/Hh)}},true);
function grabGhost(o){
  const M=900,sc=Math.min(1,M/Math.max(o.width,o.height)),t=document.createElement('canvas');t.width=o.width;t.height=o.height;
  t.getContext('2d').putImageData(o,0,0);ghost.width=Math.round(o.width*sc);ghost.height=Math.round(o.height*sc);
  const x=ghost.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(t,0,0,ghost.width,ghost.height);
  /* a shutter photo maps back onto the video crop it came from; any other photo simply fills the frame */
  gFrac=shotRec&&performance.now()-shotRec.t<8000&&Math.abs(o.width/o.height-(shotRec.fw*V.videoWidth)/(shotRec.fh*V.videoHeight))<.04?{fw:shotRec.fw,fh:shotRec.fh}:null;
  shotRec=null;gSrc=o;
  if(LS.get('ffcam_ghost')==null)ghostOn=true;
  syncUi()}
function placeGhost(){
  const ew=vf.clientWidth,eh=vf.clientHeight;if(!ew||!eh||!ghost.width)return;
  let w,h;
  if(gFrac&&V.videoWidth){const W=V.videoWidth,Hh=V.videoHeight,vw=V.clientWidth||ew,vh=V.clientHeight||eh,k=Math.max(vw/W,vh/Hh);w=gFrac.fw*W*k;h=gFrac.fh*Hh*k}
  else{const k=Math.max(ew/ghost.width,eh/ghost.height);w=ghost.width*k;h=ghost.height*k}
  const s=ghost.style;s.width=w+'px';s.height=h+'px';s.left=((ew-w)/2)+'px';s.top=((eh-h)/2)+'px'}
function ghostVis(){const on=ghostOn&&!!gSrc&&H.classList.contains('ffslive');ghost.classList.toggle('on',on);if(on)placeGhost()}

/* ---------- readiness ---------- */
const okPill=el=>{if(!el)return false;const i=el.querySelector('i');return !!i&&/--ok/.test(i.getAttribute('style')||'')};
const fx=document.createElement('canvas');fx.width=32;fx.height=24;const fxx=fx.getContext('2d',{willReadFrequently:true});
let prevF=null,fDiff=99,fT=0;
function frameDiff(){const t=performance.now();if(t-fT<200)return fDiff;fT=t;
  try{fxx.drawImage(V,0,0,32,24);const d=fxx.getImageData(0,0,32,24).data,gr=new Float32Array(768);
    for(let i=0;i<768;i++)gr[i]=.299*d[i*4]+.587*d[i*4+1]+.114*d[i*4+2];
    if(prevF){let s=0;for(let i=0;i<768;i++)s+=Math.abs(gr[i]-prevF[i]);fDiff=s/768}prevF=gr}catch(e){fDiff=99}
  return fDiff}
function steady(){
  if(hasOri()){const t=performance.now(),w=ori.filter(o=>t-o[0]<=700);if(w.length<2)return false;
    const rb=Math.max(...w.map(o=>o[1]))-Math.min(...w.map(o=>o[1])),rg=Math.max(...w.map(o=>o[2]))-Math.min(...w.map(o=>o[2]));
    if(rb>1.5||rg>1.5)return false;
    if(mot.length&&Math.max(...mot.map(m=>m[1]))>12)return false;
    return true}
  return frameDiff()<4}
let viewSince=0;
function inView(){const r=vf.getBoundingClientRect(),vis=Math.min(r.bottom,innerHeight)-Math.max(r.top,0),v=r.height>0&&vis>=r.height*.6;
  /* the viewfinder must have been on screen for a moment (e.g. coming back from the result screen) */
  if(!v){viewSince=0;return false}if(!viewSince)viewSince=performance.now();return performance.now()-viewSince>=800}
function ready(){
  if(!live()||document.hidden||shutter.disabled||St().busy||!inView())return false;
  if(!okPill(g('pLight')))return false;
  const pa=g('pAngle');if(pa&&!pa.hidden&&!okPill(pa))return false;
  return steady()}

/* ---------- auto capture ---------- */
const MS=1000;let armed=true,notReadySince=0,cdT=0,lastFire=0;
shutter.style.setProperty('--ffs-ms',MS+'ms');
function startCount(){cdT=performance.now();shutter.classList.remove('ffsCount');void shutter.offsetWidth;shutter.classList.add('ffsCount');say('Αυτόματη λήψη σε 1 δευτερόλεπτο')}
function cancel(announce){if(!cdT)return;cdT=0;shutter.classList.remove('ffsCount');if(announce)say('Η αυτόματη λήψη ακυρώθηκε')}
function fire(){cdT=0;shutter.classList.remove('ffsCount');armed=false;lastFire=performance.now();notReadySince=0;
  if(!shutter.disabled&&live())shutter.click()}
function tick(){
  const lv=live();if(H.classList.contains('ffslive')!==lv){H.classList.toggle('ffslive',lv);syncUi();if(!lv){cancel(false);lvl.classList.remove('on')}}
  const o=St().orig;if(o&&o!==gSrc&&o.width)grabGhost(o);
  if(lv){if(!hasOri())lvl.classList.remove('on');else level();if(ghost.classList.contains('on'))placeGhost()}
  if(!lv||!auto){cancel(false);return}
  const t=performance.now(),r=ready();
  /* one stray 100 ms blip (a pill repainting) is forgiven; 200 ms of "not ready" cancels */
  if(!r){if(!notReadySince)notReadySince=t;if(!armed&&t-notReadySince>=300)armed=true;if(cdT&&t-notReadySince>=180)cancel(true);return}
  notReadySince=0;
  if(!armed||t-lastFire<2000)return;
  if(!cdT)startCount();else if(t-cdT>=MS)fire()}
setInterval(tick,100);
addEventListener('resize',()=>{if(ghost.classList.contains('on'))placeGhost()});
syncUi();

window.FFSHOOT={version:'1.01',build:'20261210.0300',get auto(){return auto},get ghost(){return ghostOn},ready,steady,tick,
  get armed(){return armed},get counting(){return !!cdT},get frameDiff(){return fDiff}};
})();
