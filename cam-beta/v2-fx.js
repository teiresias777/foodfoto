/* Foodfoto Cam · Retouch: spot heal, steam, gloss · v1.02 · build 20261210.1025 · by Lambros Kazan
   Load at the very end of <body>, after the app's inline script and the other v2 files:
     <link rel="stylesheet" href="v2-fx.css?v=101"><script src="v2-fx.js?v=101"></script>
   Adds the «Ρετούς» section (details#aFx) right after #aFix inside #s2:
   (4) Σβήσιμο λεκέδων: tap on the preview → colour/light from an exact Laplace membrane (Poisson kernel of the
       disk) of the spot's own edge + fine texture (high-pass) from the best clean nearby patch (robust ring
       match, crumb/leaf outlier rejection) + cosine feather. Edits S.orig,
       so every later adjustment keeps them. Undo (region copies, max 8) and «Επαναφορά όλων».
   (5) Ατμός: seeded procedural wisps (domain-warped ridged noise) above the food box, cached per photo.
   (6) Γυάλισμα: specular extraction (pixels above local mean, bright + detailed + in the food mask),
       soft glints + bloom with 'screen', plus a gentle 'soft-light' local-contrast layer. Cached by a
       pixel signature of the render, so dragging the slider only re-composites.
   Hooks: FFApp.post (gloss then steam, drawn on outC before export). Nothing in the app is edited. */
(function(){
'use strict';
var A=window.FFApp,$=function(id){return document.getElementById(id)};
if(!A||!A.S||!$('aFix')||$('aFx')||window.FFFX)return;
var S=A.S,outC=A.outC;

/* ---------- i18n (Greek is the source; add English pairs without overriding) ---------- */
var I18N={
 'Ρετούς':'Retouch',
 'Σβήσε ψίχουλα και λεκέδες, πρόσθεσε ατμό ή γυάλισμα στο φαγητό.':'Remove crumbs and stains, add steam or gloss to the food.',
 'Σβήσιμο λεκέδων':'Spot removal',
 'Αναίρεση':'Undo',
 'Επαναφορά όλων':'Reset all',
 'Μέγεθος πινέλου':'Brush size',
 'Ατμός':'Steam','Μέγεθος ατμού':'Steam size','Μετακίνηση ατμού':'Move steam','Σύρε τον ατμό πάνω στη φωτογραφία. Με δύο δάχτυλα τον μικραίνεις ή τον μεγαλώνεις.':'Drag the steam on the photo. Pinch with two fingers to make it smaller or bigger.','Ο ατμός ταιριάζει σε λήψεις με γωνία. Στις λήψεις από πάνω δεν φαίνεται φυσικός, γι\'αυτό δεν προτείνεται.':'Steam suits angled shots. In top-down shots it does not look natural, so it is not offered.',
 'Γυάλισμα':'Gloss',
 'Πάτα πάνω σε ψίχουλα ή λεκέδες στη φωτογραφία. Ο κύκλος δείχνει το μέγεθος του πινέλου.':'Tap crumbs or stains on the photo. The circle shows the brush size.',
 'Πάτα πάνω στους λεκέδες':'Tap the stains',
 'Ο ατμός βγαίνει πάνω από το φαγητό. Το γυάλισμα κάνει πιο ζουμερές τις σάλτσες και το λάδι.':'Steam rises above the food. Gloss makes sauces and oil look juicier.'
};
var EN=false;
try{if(window.FFI18N){EN=window.FFI18N.lang==='en';var D=window.FFI18N.DICT;for(var k in I18N)if(!Object.prototype.hasOwnProperty.call(D,k))D[k]=I18N[k]}}catch(e){}
var T=function(s){if(!EN)return s;try{var t=window.FFI18N.tr(s);return t==null?s:t}catch(e){return s}};

/* ---------- UI ---------- */
var ICON='<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M14.5 4.5l5 5L10 19H5v-5z"/><path d="M12.5 6.5l5 5"/><path d="M4 21h16" opacity=".5"/><path d="M19 2.5v3M17.5 4h3"/></svg>';
var sec=document.createElement('details');sec.className='acc';sec.setAttribute('name','acc');sec.id='aFx';
sec.innerHTML='<summary><span class="sic">'+ICON+'</span>Ρετούς</summary>'+
 '<div class="panel" id="pFx">'+
 '<p class="tabhint">Σβήσε ψίχουλα και λεκέδες, πρόσθεσε ατμό ή γυάλισμα στο φαγητό.</p>'+
 '<div class="fxrow"><button type="button" id="fxHeal" aria-pressed="false"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="7" stroke-dasharray="3 2.5"/><circle cx="12" cy="12" r="1.6"/></svg>Σβήσιμο λεκέδων</button>'+
 '<button type="button" id="fxUndo" disabled><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14L4 9l5-5"/><path d="M4 9h10a6 6 0 0 1 0 12h-3"/></svg>Αναίρεση</button></div>'+
 '<p class="honest fxhint" id="fxHint" hidden>Πάτα πάνω σε ψίχουλα ή λεκέδες στη φωτογραφία. Ο κύκλος δείχνει το μέγεθος του πινέλου.</p>'+
 '<div class="sl" id="fxBRow" hidden><label for="r_fxb">Μέγεθος πινέλου</label><input type="range" id="r_fxb" min="8" max="90" value="26"><output id="o_fxb">26</output></div>'+
 '<div id="fxSteamBox"><div class="sl"><label for="r_fxs">Ατμός</label><input type="range" id="r_fxs" min="0" max="100" value="0"><output id="o_fxs">0</output></div>'+
 '<div id="fxSteamMore" hidden><div class="sl"><label for="r_fxz">Μέγεθος ατμού</label><input type="range" id="r_fxz" min="40" max="220" value="100"><output id="o_fxz">100</output></div>'+
 '<div class="fxrow fxrow1"><button type="button" id="fxMove" aria-pressed="false"><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3v18M3 12h18M12 3l-3 3M12 3l3 3M12 21l-3-3M12 21l3-3M3 12l3-3M3 12l3 3M21 12l-3-3M21 12l-3 3"/></svg>Μετακίνηση ατμού</button></div>'+
 '<p class="honest fxhint" id="fxMHint" hidden>Σύρε τον ατμό πάνω στη φωτογραφία. Με δύο δάχτυλα τον μικραίνεις ή τον μεγαλώνεις.</p></div></div>'+
 '<p class="honest" id="fxTopNote" hidden>Ο ατμός ταιριάζει σε λήψεις με γωνία. Στις λήψεις από πάνω δεν φαίνεται φυσικός, γι\'αυτό δεν προτείνεται.</p>'+
 '<div class="sl"><label for="r_fxg">Γυάλισμα</label><input type="range" id="r_fxg" min="0" max="100" value="0"><output id="o_fxg">0</output></div>'+
 '<p class="honest" style="margin-top:2px">Ο ατμός βγαίνει πάνω από το φαγητό. Το γυάλισμα κάνει πιο ζουμερές τις σάλτσες και το λάδι.</p>'+
 '<div class="fxrow fxrow1"><button type="button" id="fxReset" disabled><svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>Επαναφορά όλων</button></div>'+
 '<p class="fxby">by Lambros Kazan</p>'+
 '</div>';
$('aFix').after(sec);

var out=outC.parentElement;if(getComputedStyle(out).position==='static')out.style.position='relative';
var ring=document.createElement('div');ring.id='fxRing';ring.setAttribute('aria-hidden','true');
var tag=document.createElement('span');tag.id='fxTag';tag.textContent='Πάτα πάνω στους λεκέδες';
out.append(ring,tag);

var FX={steam:0,gloss:0,brush:26,heal:false,move:false,sx:0,sy:0,sz:1};
var bHeal=$('fxHeal'),bUndo=$('fxUndo'),bReset=$('fxReset');
function setOut(id,v){var r=$('r_'+id);r.value=v;$('o_'+id).textContent=v}
function uiSync(){bUndo.disabled=!undo.length;bReset.disabled=!(undo.length||baseCopy||FX.steam||FX.gloss)}
function setHeal(on){FX.heal=!!on&&!!S.orig;if(FX.heal&&FX.move)setMove(false);bHeal.setAttribute('aria-pressed',FX.heal);$('fxHint').hidden=!FX.heal;$('fxBRow').hidden=!FX.heal;
  document.documentElement.classList.toggle('fx-heal',FX.heal);if(!FX.heal)ring.classList.remove('on')}
bHeal.addEventListener('click',function(){setHeal(!FX.heal)});
var rq=0;function rerender(){cancelAnimationFrame(rq);rq=requestAnimationFrame(function(){A.render()})}
$('r_fxb').addEventListener('input',function(e){FX.brush=+e.target.value;$('o_fxb').textContent=FX.brush;showRingCentre()});
$('r_fxs').addEventListener('input',function(e){FX.steam=+e.target.value;$('o_fxs').textContent=FX.steam;$('fxSteamMore').hidden=!FX.steam;if(!FX.steam)setMove(false);uiSync();rerender()});
$('r_fxz').addEventListener('input',function(e){FX.sz=+e.target.value/100;$('o_fxz').textContent=e.target.value;rerender()});
var bMove=$('fxMove');
function setMove(on){FX.move=!!on&&!!S.orig&&FX.steam>0;bMove.setAttribute('aria-pressed',FX.move);$('fxMHint').hidden=!FX.move;document.documentElement.classList.toggle('fx-move',FX.move);if(FX.move)setHeal(false)}
bMove.addEventListener('click',function(){setMove(!FX.move)});
/* steam is suggested only for angled shots: hidden for top-down (90°) */
function viewSync(){var top=S.view==='top';$('fxSteamBox').hidden=top;$('fxTopNote').hidden=!top;if(top&&FX.steam){FX.steam=0;setOut('fxs',0);$('fxSteamMore').hidden=true;setMove(false);rerender()}}
setInterval(viewSync,600);
$('r_fxg').addEventListener('input',function(e){FX.gloss=+e.target.value;$('o_fxg').textContent=FX.gloss;uiSync();rerender()});
bUndo.addEventListener('click',function(){var u=undo.pop();if(u&&S.orig===photo){putRegion(u);A.render()}uiSync()});
bReset.addEventListener('click',function(){if(baseCopy&&S.orig===photo)S.orig.data.set(baseCopy);baseCopy=null;undo=[];
  FX.steam=0;FX.gloss=0;FX.sx=0;FX.sy=0;FX.sz=1;setOut('fxs',0);setOut('fxg',0);setOut('fxz',100);$('fxSteamMore').hidden=true;setMove(false);uiSync();A.render()});
/* only one section open (older browsers ignore name="acc"); heal mode only while Retouch is open */
sec.addEventListener('toggle',function(){
  if(sec.open){document.querySelectorAll('details.acc').forEach(function(o){if(o!==sec)o.open=false});
    var sc=sec.closest('.ffs-scroll');if(sc)requestAnimationFrame(function(){var su=sec.querySelector('summary'),dy=su.getBoundingClientRect().top-sc.getBoundingClientRect().top-6;if(Math.abs(dy)>2)sc.scrollTo({top:Math.max(0,sc.scrollTop+dy),behavior:'smooth'})})}
  else{setHeal(false);setMove(false)}
  if(typeof window.modeVis==='function')try{window.modeVis()}catch(_){}});

/* ---------- photo identity: reset when a new photo loads ---------- */
var photo=null,seed=1,undo=[],baseCopy=null;
function newPhoto(){if(S.orig===photo)return false;photo=S.orig;undo=[];baseCopy=null;steamCache=null;glossCache=null;boxCache=null;maskCache=null;
  FX.steam=0;FX.gloss=0;FX.sx=0;FX.sy=0;FX.sz=1;setOut('fxs',0);setOut('fxg',0);setOut('fxz',100);$('fxSteamMore').hidden=true;setMove(false);setHeal(false);seed=photo?hashImg(photo):1;uiSync();return true}
function hashImg(im){var d=im.data,h=2166136261>>>0,st=Math.max(4,(Math.floor(d.length/4/997))*4);
  for(var i=0;i<d.length;i+=st){h^=d[i]|(d[i+1]<<8)|(d[i+2]<<16);h=Math.imul(h,16777619)>>>0}h^=im.width*31+im.height;return h>>>0||1}
var pv=$('prev');if(pv)new MutationObserver(function(){setTimeout(newPhoto,0)}).observe(pv,{attributes:true,attributeFilter:['width','height']});

/* ================= steam move / pinch ================= */
var mv=null,mpts={};
function onMove(e){return FX.move&&S.orig&&e.target===outC}
window.addEventListener('pointerdown',function(e){if(!onMove(e))return;e.stopImmediatePropagation();e.preventDefault();try{outC.setPointerCapture(e.pointerId)}catch(_){}
  mpts[e.pointerId]={x:e.clientX,y:e.clientY};var ids=Object.keys(mpts);
  if(ids.length===2){var a=mpts[ids[0]],b=mpts[ids[1]];mv={pinch:true,d:Math.hypot(a.x-b.x,a.y-b.y)||1,sz:FX.sz}}
  else mv={x:e.clientX,y:e.clientY,sx:FX.sx,sy:FX.sy}},true);
window.addEventListener('pointermove',function(e){if(!mv||!mpts[e.pointerId])return;e.stopImmediatePropagation();e.preventDefault();mpts[e.pointerId]={x:e.clientX,y:e.clientY};
  var b=disp();if(mv.pinch){var ids=Object.keys(mpts);if(ids.length<2)return;var p=mpts[ids[0]],q=mpts[ids[1]];FX.sz=Math.max(.4,Math.min(2.2,mv.sz*Math.hypot(p.x-q.x,p.y-q.y)/mv.d));setOut('fxz',Math.round(FX.sz*100))}
  else{FX.sx=Math.max(-.6,Math.min(.6,mv.sx+(e.clientX-mv.x)/b.width));FX.sy=Math.max(-.6,Math.min(.6,mv.sy+(e.clientY-mv.y)/b.height))}rerender()},true);
function mEnd(e){if(!mpts[e.pointerId])return;e.stopImmediatePropagation();delete mpts[e.pointerId];var ids=Object.keys(mpts);
  if(!ids.length)mv=null;else{var p=mpts[ids[0]];mv={x:p.x,y:p.y,sx:FX.sx,sy:FX.sy}}}
window.addEventListener('pointerup',mEnd,true);window.addEventListener('pointercancel',mEnd,true);
window.addEventListener('click',function(e){if(onMove(e)){e.stopImmediatePropagation();e.preventDefault()}},true);
['touchstart','touchmove'].forEach(function(t){outC.addEventListener(t,function(e){if(FX.move&&e.cancelable)e.preventDefault()},{passive:false})});
outC.addEventListener('wheel',function(e){if(!FX.move)return;e.preventDefault();FX.sz=Math.max(.4,Math.min(2.2,FX.sz*Math.exp(-e.deltaY*.0015)));setOut('fxz',Math.round(FX.sz*100));rerender()},{passive:false});

/* ================= (4) spot heal ================= */
function disp(){/* displayed image box of #outC (handles object-fit:contain too) */
  var r=outC.getBoundingClientRect(),W=outC.width,H=outC.height,fit=getComputedStyle(outC).objectFit;
  if(fit==='contain'&&W&&H){var s=Math.min(r.width/W,r.height/H),w=W*s,h=H*s;return{left:r.left+(r.width-w)/2,top:r.top+(r.height-h)/2,width:w,height:h}}
  return{left:r.left,top:r.top,width:r.width,height:r.height}}
var last=null;
function placeRing(cx,cy){var o=out.getBoundingClientRect(),d=FX.brush;ring.style.width=ring.style.height=d+'px';
  ring.style.left=(cx-o.left-d/2)+'px';ring.style.top=(cy-o.top-d/2)+'px';ring.classList.add('on')}
var rt=0;function showRingCentre(){if(!FX.heal)return;var b=disp();placeRing(last?last.x:b.left+b.width/2,last?last.y:b.top+b.height/2);clearTimeout(rt);rt=setTimeout(function(){if(!drag)ring.classList.remove('on')},700)}
var drag=null;
function onOut(e){return FX.heal&&S.orig&&(e.target===outC)}
window.addEventListener('pointerdown',function(e){if(!onOut(e))return;e.stopImmediatePropagation();e.preventDefault();
  drag={id:e.pointerId};try{outC.setPointerCapture(e.pointerId)}catch(_){}last={x:e.clientX,y:e.clientY};clearTimeout(rt);placeRing(e.clientX,e.clientY)},true);
window.addEventListener('pointermove',function(e){if(drag&&e.pointerId===drag.id){e.stopImmediatePropagation();e.preventDefault();last={x:e.clientX,y:e.clientY};placeRing(e.clientX,e.clientY);return}
  if(FX.heal&&e.target===outC&&e.pointerType==='mouse'){last={x:e.clientX,y:e.clientY};placeRing(e.clientX,e.clientY)}},true);
window.addEventListener('pointerup',function(e){if(!drag||e.pointerId!==drag.id)return;e.stopImmediatePropagation();e.preventDefault();drag=null;
  try{outC.releasePointerCapture(e.pointerId)}catch(_){}
  var b=disp(),W=outC.width,H=outC.height,sx=W/b.width,x=(e.clientX-b.left)*sx,y=(e.clientY-b.top)*(H/b.height);
  ring.classList.add('busy');
  setTimeout(function(){try{if(x>=0&&y>=0&&x<W&&y<H&&S.orig&&S.orig.width===W)healAt(x,y,FX.brush/2*sx)}catch(err){console.warn(err)}
    ring.classList.remove('busy');rt=setTimeout(function(){if(!drag&&e.pointerType!=='mouse')ring.classList.remove('on')},350)},16)},true);
window.addEventListener('pointercancel',function(e){if(drag&&e.pointerId===drag.id){e.stopImmediatePropagation();drag=null;ring.classList.remove('on')}},true);
window.addEventListener('click',function(e){if(onOut(e)){e.stopImmediatePropagation();e.preventDefault()}},true);
['touchstart','touchmove'].forEach(function(t){outC.addEventListener(t,function(e){if(FX.heal&&e.cancelable)e.preventDefault()},{passive:false})});
outC.addEventListener('pointerleave',function(e){if(e.pointerType==='mouse'&&!drag)ring.classList.remove('on')});

function putRegion(u){var d=S.orig.data,W=S.orig.width;for(var y=0;y<u.h;y++)d.set(u.data.subarray(y*u.w*4,(y+1)*u.w*4),((u.y+y)*W+u.x)*4)}
function getRegion(x0,y0,w,h){var d=S.orig.data,W=S.orig.width,o=new Uint8ClampedArray(w*h*4);for(var y=0;y<h;y++)o.set(d.subarray(((y0+y)*W+x0)*4,((y0+y)*W+x0+w)*4),y*w*4);return{x:x0,y:y0,w:w,h:h,data:o}}

function healAt(cx,cy,r){
  if(newPhoto())return;var im=S.orig,W=im.width,H=im.height,d=im.data;
  r=Math.max(2,r);var R1=r*1.3,rw=Math.max(3,r*.5),Ro=R1+rw;
  var x0=Math.max(0,Math.floor(cx-R1-1)),y0=Math.max(0,Math.floor(cy-R1-1)),x1=Math.min(W,Math.ceil(cx+R1+2)),y1=Math.min(H,Math.ceil(cy+R1+2));
  if(x1<=x0||y1<=y0)return;
  if(!baseCopy)baseCopy=new Uint8ClampedArray(d);
  undo.push(getRegion(x0,y0,x1-x0,y1-y0));if(undo.length>8)undo.shift();
  var cl=function(v,m){return v<0?0:v>m?m:v};
  var px=function(x,y,o){var i=(cl(Math.round(y),H-1)*W+cl(Math.round(x),W-1))*4;o[0]=d[i];o[1]=d[i+1];o[2]=d[i+2]};
  /* ring samples (target) */
  var K=Math.max(48,Math.min(192,Math.round(2*Math.PI*Ro/2))),RX=[],RY=[],TR=[],tmp=[0,0,0];
  for(var k=0;k<K;k++){var a=k/K*2*Math.PI+(k&1)*.5/K*2*Math.PI,rr=R1+rw*(k&1?.8:.3);RX.push(Math.cos(a)*rr);RY.push(Math.sin(a)*rr);
    px(cx+RX[k],cy+RY[k],tmp);TR.push(tmp[0],tmp[1],tmp[2])}
  /* interior samples (for the crumb-in-the-source penalty) */
  var NI=Math.max(80,Math.min(260,Math.round(R1*R1/18))),IX=[],IY=[];for(var i=0;i<NI;i++){var ra=R1*Math.sqrt((i+.5)/NI),an=i*2.39996;IX.push(Math.cos(an)*ra);IY.push(Math.sin(an)*ra)}
  /* robust ring statistics (median / MAD) in luma + two opponent chroma axes, so crumbs on the ring do not count */
  var FT=function(r,g,b,o){o[0]=.299*r+.587*g+.114*b;o[1]=r-g;o[2]=b-g},fe=[0,0,0];
  var med=[0,0,0],mF=[0,0,0],sF=[0,0,0],vR=0,ch,arr=new Float32Array(K);
  for(ch=0;ch<3;ch++){for(k=0;k<K;k++)arr[k]=TR[k*3+ch];arr.sort();med[ch]=arr[K>>1];
    for(k=0;k<K;k++)arr[k]=Math.abs(arr[k]-med[ch]);arr.sort();var sg=1.4826*arr[K>>1];vR+=sg*sg/3}
  for(ch=0;ch<3;ch++){for(k=0;k<K;k++){FT(TR[k*3],TR[k*3+1],TR[k*3+2],fe);arr[k]=fe[ch]}arr.sort();mF[ch]=arr[K>>1];
    for(k=0;k<K;k++)arr[k]=Math.abs(arr[k]-mF[ch]);arr.sort();sF[ch]=1.4826*arr[K>>1]}
  var LIM=[Math.max(3.5*sF[0],32),Math.max(4*sF[1],12),Math.max(4*sF[2],12)];
  var ER=new Float32Array(K),keep=Math.round(K*.8);
  var SF=[new Float32Array(K),new Float32Array(K),new Float32Array(K)];
  function cost(dx,dy){var sx=cx+dx,sy=cy+dy,t2=[0,0,0],k,i,ch;
    for(k=0;k<K;k++){px(sx+RX[k],sy+RY[k],t2);var a=t2[0]-TR[k*3],b=t2[1]-TR[k*3+1],c=t2[2]-TR[k*3+2];ER[k]=a*a+b*b+c*c;FT(t2[0],t2[1],t2[2],fe);SF[0][k]=fe[0];SF[1][k]=fe[1];SF[2][k]=fe[2]}
    ER.sort();var s=0;for(k=0;k<keep;k++)s+=ER[k];s/=keep*3;           /* trimmed: ignore the worst 20 % (crumbs) */
    /* the source's own ring (robust: median + inter-quartile spread): an object inside the source patch that is
       not on its ring (a leaf, a crumb) is an outlier */
    var sm=[0,0,0],sl=[0,0,0];for(ch=0;ch<3;ch++){var A3=SF[ch];A3.sort();sm[ch]=A3[K>>1];var iq=(A3[Math.floor(K*.75)]-A3[Math.floor(K*.25)])/1.349;sl[ch]=ch?Math.max(4*iq,12):Math.max(3.5*iq,30)}
    var m0=0,m1=0,m2=0,q=0,n=IX.length,out=0;
    for(i=0;i<n;i++){px(sx+IX[i],sy+IY[i],t2);FT(t2[0],t2[1],t2[2],fe);m0+=fe[0];m1+=fe[1];m2+=fe[2];var e=fe[0]-mF[0];q+=e*e;
      /* outliers: far from the clean ring (target's or the source's own) in brightness or hue */
      var ex=Math.max(Math.abs(e)/LIM[0],Math.abs(fe[1]-mF[1])/LIM[1],Math.abs(fe[2]-mF[2])/LIM[2],
         Math.abs(fe[0]-sm[0])/sl[0],Math.abs(fe[1]-sm[1])/sl[1],Math.abs(fe[2]-sm[2])/sl[2])-1;   /* how far beyond the limit */
      if(ex>0)out+=Math.min(4,ex+.15)}
    m0/=n;m1/=n;m2/=n;q/=n;
    /* the patch that goes in must look like clean surroundings: same brightness and hue, no extra detail */
    var mp=(m0-mF[0])*(m0-mF[0])+3*((m1-mF[1])*(m1-mF[1])+(m2-mF[2])*(m2-mF[2]));
    s+=mp*1.5+Math.max(0,q-1.3*sF[0]*sF[0]-20)*1.2+out/n*25000;
    return s*(1+.015*Math.hypot(dx,dy)/R1)}
  var SR=Math.round(Math.max(Ro*4,48)),st=Math.max(1,Math.round(R1/3),Math.ceil(SR*Math.sqrt(Math.PI/900))),minD=2*R1+2,best=1e12,bd=null;
  for(var dy=-SR;dy<=SR;dy+=st)for(var dx=-SR;dx<=SR;dx+=st){var dd=Math.hypot(dx,dy);if(dd<minD||dd>SR)continue;
    if(cx+dx-R1<1||cy+dy-R1<1||cx+dx+R1>W-2||cy+dy+R1>H-2)continue;var c=cost(dx,dy);if(c<best){best=c;bd=[dx,dy]}}
  /* coarse-to-fine refinement around the best candidate (3×3 neighbourhood, halving the step) */
  for(var rs2=st>>1;bd&&rs2>=1;rs2>>=1){var b0=bd.slice();for(dy=-rs2;dy<=rs2;dy+=rs2)for(dx=-rs2;dx<=rs2;dx+=rs2){if(!dx&&!dy)continue;var ex=b0[0]+dx,ey=b0[1]+dy;if(Math.hypot(ex,ey)<minD)continue;
    if(cx+ex-R1<1||cy+ey-R1<1||cx+ex+R1>W-2||cy+ey+R1>H-2)continue;c=cost(ex,ey);if(c<best){best=c;bd=[ex,ey]}}}
  /* target colour on the circle R1 (3×3 averages, median + smoothing along the circle) */
  var Nb=Math.max(32,Math.min(256,Math.round(2*Math.PI*R1/3))),CB=new Float32Array(Nb),SB=new Float32Array(Nb),F=[new Float32Array(Nb),new Float32Array(Nb),new Float32Array(Nb)];
  var avg=function(x,y,o){var s0=0,s1=0,s2=0;for(var j=-1;j<=1;j++)for(var i=-1;i<=1;i++){px(x+i,y+j,tmp);s0+=tmp[0];s1+=tmp[1];s2+=tmp[2]}o[0]=s0/9;o[1]=s1/9;o[2]=s2/9};
  var ta=[0,0,0];
  for(k=0;k<Nb;k++){var th=k/Nb*2*Math.PI,ux=Math.cos(th),uy=Math.sin(th);CB[k]=ux;SB[k]=uy;avg(cx+ux*R1,cy+uy*R1,ta);
    F[0][k]=ta[0];F[1][k]=ta[1];F[2][k]=ta[2]}
  /* edge samples that are crumbs / sauce (outliers of the clean ring) are re-interpolated from their clean neighbours */
  var bad=new Uint8Array(Nb),nb=0;for(k=0;k<Nb;k++){FT(F[0][k],F[1][k],F[2][k],fe);if(Math.abs(fe[0]-mF[0])>LIM[0]||Math.abs(fe[1]-mF[1])>LIM[1]||Math.abs(fe[2]-mF[2])>LIM[2]){bad[k]=1;nb++}}
  if(nb&&nb<Nb*.6)F.forEach(function(f){var g=Float32Array.from(f);for(var k=0;k<Nb;k++)if(bad[k]){var a=1,b=1;while(bad[(k-a+Nb)%Nb])a++;while(bad[(k+b)%Nb])b++;
    g[k]=(f[(k-a+Nb)%Nb]*b+f[(k+b)%Nb]*a)/(a+b)}f.set(g)});
  F=F.map(function(f){var m=new Float32Array(Nb),w7=new Float32Array(7),g=new Float32Array(Nb),k,j;
    for(k=0;k<Nb;k++){for(j=-3;j<=3;j++)w7[j+3]=f[(k+j+Nb)%Nb];w7.sort();m[k]=w7[3]}            /* median: a crumb on the edge is not smeared in */
    for(k=0;k<Nb;k++){var s=0;for(j=-2;j<=2;j++)s+=m[(k+j+Nb)%Nb]*(3-Math.abs(j));g[k]=s/9}return g});
  /* grain for the no-source fallback */
  var sd=Math.sqrt(vR)*.5,rs=seed^(Math.round(cx)*73856093)^(Math.round(cy)*19349663),rnd=function(){rs=(rs^(rs<<13))>>>0;rs^=rs>>>17;rs=(rs^(rs<<5))>>>0;return rs/4294967296};
  var w=x1-x0,h=y1-y0,o=new Uint8ClampedArray(w*h*4),R2=R1*R1;
  /* texture = high-pass of the source patch (source − its local mean), so only grain and fine detail travel;
     the colour and light come from the membrane of the target's own edge → no blotches, no hard seams */
  var HPv=null,sx0=0,sy0=0,ww=0;
  if(bd){var rb=Math.max(2,Math.round(R1/3)),hx0=Math.floor(cx+bd[0]-R1-rb-2),hy0=Math.floor(cy+bd[1]-R1-rb-2);ww=Math.ceil(2*R1+2*rb+5);sx0=hx0;sy0=hy0;
    var C=[new Float32Array(ww*ww),new Float32Array(ww*ww),new Float32Array(ww*ww)];
    for(var yy=0;yy<ww;yy++)for(var xx=0;xx<ww;xx++){var qi=(Math.min(H-1,Math.max(0,hy0+yy))*W+Math.min(W-1,Math.max(0,hx0+xx)))*4,wi=yy*ww+xx;C[0][wi]=d[qi];C[1][wi]=d[qi+1];C[2][wi]=d[qi+2]}
    /* luminance-only, softly limited to the clean ring's own grain (σ): no colour ghosts, no copied crumbs */
    var Y=new Float32Array(ww*ww);for(var i3=0;i3<Y.length;i3++)Y[i3]=.299*C[0][i3]+.587*C[1][i3]+.114*C[2][i3];
    var Yb=blurF(blurF(Y,ww,ww,Math.round(rb/2)),ww,ww,Math.round(rb/2)),cc=Math.max(5,1.8*sF[0]);HPv=new Float32Array(ww*ww);
    for(i3=0;i3<Y.length;i3++){var hv=Y[i3]-Yb[i3];HPv[i3]=cc*Math.tanh(hv/cc)}}
  /* Poisson kernel of the disk = exact harmonic (membrane) interpolation of the boundary differences.
     It is smooth, so it is evaluated on a coarse grid (≤ ~48 cells across) and interpolated bilinearly. */
  var gs=Math.max(1,R1/24),gn=Math.ceil(2*R1/gs)+3,GU=[new Float32Array(gn*gn),new Float32Array(gn*gn),new Float32Array(gn*gn)];
  for(var gj=0;gj<gn;gj++)for(var gi=0;gi<gn;gi++){var X=-R1+(gi-1)*gs,Y=-R1+(gj-1)*gs,rho2=X*X+Y*Y,rho=Math.sqrt(rho2);
    if(rho>R1+gs*1.5)continue;if(rho>R1*.999){rho=R1*.999;var f0=rho/Math.sqrt(rho2);X*=f0;Y*=f0;rho2=rho*rho}
    var cph=rho>1e-6?X/rho:1,sph=rho>1e-6?Y/rho:0,num=R2-rho2,sw=0,u0=0,u1=0,u2=0;
    for(k=0;k<Nb;k++){var p=num/(R2+rho2-2*R1*rho*(cph*CB[k]+sph*SB[k])+1e-3);sw+=p;u0+=p*F[0][k];u1+=p*F[1][k];u2+=p*F[2][k]}
    var gI=gj*gn+gi;GU[0][gI]=u0/sw;GU[1][gI]=u1/sw;GU[2][gI]=u2/sw}
  var lerpG=function(c,X,Y){var fx=(X+R1)/gs+1,fy=(Y+R1)/gs+1,ix=Math.floor(fx),iy=Math.floor(fy);fx-=ix;fy-=iy;
    if(ix<0){ix=0;fx=0}if(iy<0){iy=0;fy=0}if(ix>gn-2){ix=gn-2;fx=1}if(iy>gn-2){iy=gn-2;fy=1}
    var g=GU[c],i0=iy*gn+ix;return g[i0]*(1-fx)*(1-fy)+g[i0+1]*fx*(1-fy)+g[i0+gn]*(1-fx)*fy+g[i0+gn+1]*fx*fy};
  for(var y=y0;y<y1;y++)for(var x=x0;x<x1;x++){var oi=((y-y0)*w+(x-x0))*4,ti=(y*W+x)*4,X=x-cx,Y=y-cy,rho=Math.sqrt(X*X+Y*Y);
    o[oi]=d[ti];o[oi+1]=d[ti+1];o[oi+2]=d[ti+2];o[oi+3]=255;if(rho>=R1)continue;
    var al=rho<=r?1:.5+.5*Math.cos(Math.PI*(rho-r)/(R1-r));
    var u0=lerpG(0,X,Y),u1=lerpG(1,X,Y),u2=lerpG(2,X,Y),s0,s1,s2;
    if(HPv){var hp2=HPv[(y+bd[1]-sy0)*ww+(x+bd[0]-sx0)];s0=u0+hp2;s1=u1+hp2;s2=u2+hp2}
    else{var nz=(rnd()+rnd()+rnd()-1.5)*sd*1.4;s0=u0+nz;s1=u1+nz;s2=u2+nz}
    o[oi]=d[ti]+(s0-d[ti])*al;o[oi+1]=d[ti+1]+(s1-d[ti+1])*al;o[oi+2]=d[ti+2]+(s2-d[ti+2])*al}
  putRegion({x:x0,y:y0,w:w,h:h,data:o});uiSync();A.render();
}

/* ================= shared helpers ================= */
function mk(w,h){var c=document.createElement('canvas');c.width=w;c.height=h;return c}
function ctx2(c){return c.getContext('2d',{willReadFrequently:true})}
function sst(a,b,x){var t=(x-a)/(b-a);t=t<0?0:t>1?1:t;return t*t*(3-2*t)}
function blurF(a,w,h,r){r=Math.max(1,Math.round(r));var t=new Float32Array(w*h),o=new Float32Array(w*h),n=2*r+1,x,y,acc,row;
  for(y=0;y<h;y++){row=y*w;acc=0;for(x=-r;x<=r;x++)acc+=a[row+Math.min(w-1,Math.max(0,x))];
    for(x=0;x<w;x++){t[row+x]=acc/n;acc+=a[row+Math.min(w-1,x+r+1)]-a[row+Math.max(0,x-r)]}}
  for(x=0;x<w;x++){acc=0;for(y=-r;y<=r;y++)acc+=t[Math.min(h-1,Math.max(0,y))*w+x];
    for(y=0;y<h;y++){o[y*w+x]=acc/n;acc+=t[Math.min(h-1,y+r+1)*w+x]-t[Math.max(0,y-r)*w+x]}}
  return o}
/* food box (normalised) from the mask confidence, else a centre-upper default */
var boxCache=null;
function foodBox(){var c=S.conf;if(c&&boxCache&&boxCache.c===c)return boxCache.b;var b=null;
  if(c){var d=c.d,w=c.w,h=c.h,x0=w,y0=h,x1=-1,y1=-1;for(var y=0;y<h;y+=2)for(var x=0;x<w;x+=2)if(d[y*w+x]>.5){if(x<x0)x0=x;if(x>x1)x1=x;if(y<y0)y0=y;if(y>y1)y1=y}
    if(x1>x0&&y1>y0&&(x1-x0)*(y1-y0)<.97*w*h)b={x0:x0/w,y0:y0/h,x1:(x1+1)/w,y1:(y1+1)/h}}
  if(!b)b={x0:.24,y0:.3,x1:.76,y1:.8};boxCache={c:c,b:b};return b}
/* food mask at (w,h): from S.conf, else a soft centre ellipse */
var maskCache=null;
function foodMask(w,h){var c=S.conf,key=w+'x'+h+':'+(S.edge||0);if(maskCache&&maskCache.c===c&&maskCache.k===key&&maskCache.p===S.paint)return maskCache.m;
  var m=new Float32Array(w*h),x,y;
  if(c){var t=.5-(S.edge||0)*.006,mc=mk(c.w,c.h),id=new ImageData(c.w,c.h),a=id.data,P=S.paint;
    for(var i=0;i<c.d.length;i++){var v=(c.d[i]-t)/.08+.5;v=v<0?0:v>1?1:v;if(P&&P[i])v=P[i]>0?1:0;a[i*4]=a[i*4+1]=a[i*4+2]=255;a[i*4+3]=v*255}
    mc.getContext('2d').putImageData(id,0,0);var sc=mk(w,h),sx=ctx2(sc);sx.imageSmoothingQuality='high';sx.drawImage(mc,0,0,w,h);var dd=sx.getImageData(0,0,w,h).data;
    for(i=0;i<w*h;i++)m[i]=dd[i*4+3]/255;
    var fr=0;for(i=0;i<w*h;i+=7)fr+=m[i];if(fr/(w*h/7)>.97)c=null}
  if(!c)for(y=0;y<h;y++)for(x=0;x<w;x++){var qx=(x/w-.5)/.42,qy=(y/h-.55)/.4;m[y*w+x]=1-sst(.7,1.05,Math.sqrt(qx*qx+qy*qy))}
  maskCache={c:S.conf,k:key,p:S.paint,m:m};return m}
function sig(c){var s=mk(48,48),x=ctx2(s);x.drawImage(c,0,0,48,48);var d=x.getImageData(0,0,48,48).data,h=2166136261>>>0;
  for(var i=0;i<d.length;i+=4){h^=d[i]|(d[i+1]<<8)|(d[i+2]<<16);h=Math.imul(h,16777619)>>>0}return h+':'+c.width+'x'+c.height}

/* ================= (6) gloss ================= */
var glossCache=null,glossT=0,glossNow=false;
function glossBuild(src){
  var W=src.width,H=src.height,gs=Math.min(1,900/Math.max(W,H)),gw=Math.max(8,Math.round(W*gs)),gh=Math.max(8,Math.round(H*gs));
  var c=mk(gw,gh),cx=ctx2(c);cx.imageSmoothingQuality='high';cx.drawImage(src,0,0,gw,gh);var p=cx.getImageData(0,0,gw,gh).data,n=gw*gh;
  var L=new Float32Array(n),L2=new Float32Array(n),R=new Float32Array(n),G=new Float32Array(n),B=new Float32Array(n),i;
  for(i=0;i<n;i++){var r=p[i*4]/255,g=p[i*4+1]/255,b=p[i*4+2]/255;R[i]=r;G[i]=g;B[i]=b;L[i]=.299*r+.587*g+.114*b;L2[i]=L[i]*L[i]}
  var r1=Math.max(2,Math.round(Math.max(gw,gh)*.012)),mL=blurF(L,gw,gh,r1),mL2=blurF(L2,gw,gh,r1),mR=blurF(R,gw,gh,r1*2),mG=blurF(G,gw,gh,r1*2),mB=blurF(B,gw,gh,r1*2);
  var m=foodMask(gw,gh),spec=new Float32Array(n),HP=new Float32Array(n),SD=new Float32Array(n);
  for(i=0;i<n;i++){var hp=L[i]-mL[i],sd=Math.sqrt(Math.max(0,mL2[i]-mL[i]*mL[i]));HP[i]=hp;SD[i]=sd;if(m[i]<.01)continue;
    var mx=Math.max(mR[i],mG[i],mB[i]),mn=Math.min(mR[i],mG[i],mB[i]),sat=mx>0?(mx-mn)/mx:0;
    /* a glint is a local peak: clearly above the local mean relative to the local contrast, and bright */
    var z=hp/(sd+.025),w=sst(.9,2.3,z)*sst(.5,.88,L[i])*sst(.02,.08,sd)*(.4+.6*sst(.1,.42,sat))*m[i];
    spec[i]=Math.min(1,w*(.45+hp*3.5))}
  var core=blurF(spec,gw,gh,1),bl=blurF(blurF(spec,gw,gh,Math.max(2,r1*.45)),gw,gh,Math.max(2,r1*.45));
  var A1=mk(gw,gh),D1=mk(gw,gh),ia=new ImageData(gw,gh),idd=new ImageData(gw,gh),a=ia.data,dd=idd.data;
  for(i=0;i<n;i++){var al=Math.min(1,core[i]*1.1+bl[i]*.3);
    var mx2=Math.max(R[i],G[i],B[i],.01),tr=.78+.22*R[i]/mx2,tg=.78+.22*G[i]/mx2,tb=.78+.22*B[i]/mx2;
    a[i*4]=255*tr;a[i*4+1]=255*tg;a[i*4+2]=255*tb;a[i*4+3]=al*255;
    var v=128+Math.max(-90,Math.min(90,HP[i]*1.7*255));dd[i*4]=dd[i*4+1]=dd[i*4+2]=v;
    dd[i*4+3]=255*m[i]*sst(.2,.6,L[i])*sst(.012,.06,SD[i])*.7}
  A1.getContext('2d').putImageData(ia,0,0);D1.getContext('2d').putImageData(idd,0,0);
  return{spec:A1,detail:D1}}
function glossDraw(x,W,H,g,k){x.save();x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
  x.globalCompositeOperation='soft-light';x.globalAlpha=Math.min(1,k*.85);x.drawImage(g.detail,0,0,W,H);
  x.globalCompositeOperation='screen';x.globalAlpha=Math.min(1,k*1.1);x.drawImage(g.spec,0,0,W,H);
  x.restore()}

/* ================= (5) steam ================= */
function rng(s){return function(){s|=0;s=s+0x6D2B79F5|0;var t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function noise(seedv){var R=rng(seedv),P=new Uint8Array(512),V=new Float32Array(256),i;for(i=0;i<256;i++){P[i]=i;V[i]=R()}
  for(i=255;i>0;i--){var j=Math.floor(R()*(i+1)),t=P[i];P[i]=P[j];P[j]=t}for(i=0;i<256;i++)P[i+256]=P[i];
  function n2(x,y){var xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,u=xf*xf*(3-2*xf),v=yf*yf*(3-2*yf);xi&=255;yi&=255;
    var a=V[P[P[xi]+yi]],b=V[P[P[xi+1]+yi]],c=V[P[P[xi]+yi+1]],d=V[P[P[xi+1]+yi+1]];return a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v}
  function fbm(x,y,o){var s=0,am=.5,nn=0;for(var k=0;k<o;k++){s+=am*n2(x,y);nn+=am;var X=x*1.6-y*1.2+17.3,Y=x*1.2+y*1.6+5.1;x=X;y=Y;am*=.5}return s/nn}
  return{n2:n2,fbm:fbm}}
var steamCache=null;
function steamBuild(W,H){
  var b=foodBox(),key=seed+':'+W+'x'+H+':'+[b.x0,b.y0,b.x1,b.y1].map(function(v){return v.toFixed(3)}).join(',');
  if(steamCache&&steamCache.key===key)return steamCache.c;
  var ss=Math.min(1,520/Math.max(W,H)),sw=Math.max(8,Math.round(W*ss)),sh=Math.max(8,Math.round(H*ss));
  var N=noise(seed),R=rng(seed^0x9e3779b9),bx0=b.x0*sw,by0=b.y0*sh,bw=Math.max(8,(b.x1-b.x0)*sw),bh=Math.max(8,(b.y1-b.y0)*sh);
  var np=3+Math.floor(R()*2),pl=[],i;
  for(i=0;i<np;i++){var hp=Math.max(bh*.95,bw*.75)*(.75+.45*R());
    pl.push({xb:bx0+bw*(.18+.64*(i+.5)/np+(R()-.5)*.1),yb:by0+bh*(.18+.22*R()),H:hp,w0:bw*(.03+.02*R()),ph:R(),ps:R()*50+i*13.7,am:.06+.08*R(),str:.75+.4*R()})}
  var ymin=sh,ymax=0;pl.forEach(function(p){ymin=Math.min(ymin,p.yb-p.H);ymax=Math.max(ymax,p.yb+bh*.08)});
  var X0=Math.max(0,Math.floor(bx0-bw*.35)),X1=Math.min(sw,Math.ceil(bx0+bw*1.35)),Y0=Math.max(0,Math.floor(ymin)),Y1=Math.min(sh,Math.ceil(ymax));
  var c=mk(sw,sh),id=new ImageData(sw,sh),a=id.data,s1=seed%97,s2=(seed>>>8)%89;
  /* per-plume sway along height (1D noise, precomputed) */
  for(var y=Y0;y<Y1;y++)for(var x=X0;x<X1;x++){
    var wx=x/bw,wy=y/bw,warp=N.fbm(wx*2.1+s1,wy*1.3+s2,3)-.5,acc=0;
    for(i=0;i<np;i++){var p=pl[i],t=(p.yb-y)/p.H;if(t<-.08||t>1.02)continue;
      var env=sst(-.04,.2,t)*(1-sst(.4,1,t));if(env<=0)continue;
      var sway=bw*(.02+p.am*t)*Math.sin(6.2832*(t*.85+p.ph))+bw*.3*t*(N.n2(t*2.4+p.ps,p.ps)-.5);
      var w=p.w0*(1+2.6*t),u=(x-p.xb-sway)/w+warp*(.8+3.2*t);
      var g=Math.exp(-u*u*.45);if(g<.01)continue;
      /* thin curling strands: ridged noise, stretched along the rise, sharpened */
      var f=N.fbm(u*1.05+p.ps,(p.yb-y)/bw*2.2+warp*1.6-p.ps*.37,4),rd=1-Math.abs(2*f-1),r4=rd*rd;r4*=r4;
      var brk=sst(.3,.7,N.fbm(wx*3.2+p.ps,wy*2.2-p.ps,3));
      var dn=g*env*(.05+1.35*sst(.25,.85,r4))*(1-.3*t)*(1-t*(1-brk))*p.str;
      acc=1-(1-acc)*(1-Math.min(1,dn))}
    if(acc>.002){var o=(y*sw+x)*4;a[o]=250;a[o+1]=249;a[o+2]=246;a[o+3]=Math.min(255,acc*235)}}
  c.getContext('2d').putImageData(id,0,0);
  /* soften (two cheap downscale passes keep the wisps smooth when scaled up) */
  var h2=mk(Math.max(4,Math.round(sw/2)),Math.max(4,Math.round(sh/2))),hx=h2.getContext('2d');hx.imageSmoothingQuality='high';hx.drawImage(c,0,0,h2.width,h2.height);
  var fc=mk(sw,sh),fx=fc.getContext('2d');fx.imageSmoothingQuality='high';fx.globalAlpha=.35;fx.drawImage(h2,0,0,sw,sh);fx.globalAlpha=.9;fx.drawImage(c,0,0);
  steamCache={key:key,c:fc};return fc}
function steamDraw(x,W,H,k){var c=steamBuild(W,H);x.save();x.imageSmoothingEnabled=true;x.imageSmoothingQuality='high';
  var b=foodBox(),px=(b.x0+b.x1)/2*W,py=(b.y0+(b.y1-b.y0)*.25)*H;x.translate(px+FX.sx*W,py+FX.sy*H);x.scale(FX.sz,FX.sz);x.translate(-px,-py);
  x.globalCompositeOperation='screen';x.globalAlpha=Math.min(1,k*.85);x.drawImage(c,0,0,W,H);
  if(k>.7){x.globalAlpha=(k-.7)*1.1;x.drawImage(c,0,0,W,H)}x.restore()}

/* ================= post hook: gloss, then steam ================= */
A.post.push(function(oc,x,S_){
  newPhoto();
  var W=oc.width,H=oc.height,g=FX.gloss/100,st=FX.steam/100;
  if(g>0){var key=sig(oc),dims=W+'x'+H;
    /* debounce: while other sliders are being dragged, reuse the last gloss layers and rebuild once things settle */
    if(!glossCache||glossCache.dims!==dims||glossNow){glossNow=false;clearTimeout(glossT);glossCache={key:key,dims:dims,g:glossBuild(oc),t:performance.now()}}
    else if(glossCache.key!==key){clearTimeout(glossT);glossT=setTimeout(function(){glossNow=true;A.render()},260)}
    glossDraw(x,W,H,glossCache.g,g);
    /* transparent PNG export uses the cut-out (fgC): give it the same gloss, clipped to its alpha */
    var fg=A.fgC;if(S.png&&S.bg!=='none'&&S.conf&&fg&&fg.width===W&&fg.height===H){var t=mk(W,H),tx=t.getContext('2d');tx.drawImage(fg,0,0);glossDraw(tx,W,H,glossCache.g,g);
      tx.globalCompositeOperation='destination-in';tx.drawImage(fg,0,0);var fx=fg.getContext('2d');fx.clearRect(0,0,W,H);fx.drawImage(t,0,0)}}
  if(st>0)steamDraw(x,W,H,st);
});

window.FFFX={version:'1.01',build:'20261210.0300',state:FX,heal:function(x,y,r){healAt(x,y,r)},undo:function(){bUndo.click()},
  setSteam:function(v){FX.steam=v;setOut('fxs',v);uiSync();rerender()},setGloss:function(v){FX.gloss=v;setOut('fxg',v);uiSync();rerender()},setHeal:setHeal};
newPhoto();
})();
