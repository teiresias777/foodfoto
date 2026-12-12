/* Foodfoto Cam · bottom sheet & result screen · v1.01 · build 20261210.0200 · by Lambros Kazan
   Load at the very end of <body>, after the app's inline script, v2-skin.css, v2-ui.js and i18n.js:
     <link rel="stylesheet" href="v2-sheet.css?v=101"><script src="v2-sheet.js?v=101"></script>
   (2) Phones (max-width 640px): once a photo is loaded, the preview stays fixed at the top and the tools
       (Light & colour, Background, Shadow, Export, guide, footer) live in a draggable bottom sheet.
       Existing DOM nodes are MOVED (not cloned), so every app handler keeps working; they go back when
       the sheet closes (Shoot tab, Next dish, wider screen).
   (4) Result screen after a successful Save / Share: big final photo, check animation, before→after wipe. */
(function(){
'use strict';
var $=function(id){return document.getElementById(id)};
var s2=$('s2'),s3=$('s3');
if(!s2||!s3||window.FFSHEET)return;

/* ---------- i18n: add our Greek → English pairs to the app dictionary (never override) ---------- */
var I18N={
 'Πρόχειρο εργαλείων':'Tools sheet',
 'Σύρε για μεγαλύτερο ή μικρότερο πάνελ':'Drag to resize the panel',
 'Αποθηκεύτηκε':'Saved',
 'Κοινοποιήθηκε':'Shared',
 'Επόμενο πιάτο':'Next dish',
 'Πριν / Μετά για social':'Before / After for social',
 'Κλείσιμο':'Close',
 'Πριν':'Before',
 'Μετά':'After',
 'Πάτα τη φωτογραφία για επανάληψη':'Tap the photo to replay',
 'Η φωτογραφία σου είναι έτοιμη':'Your photo is ready'
};
var EN=false;
try{if(window.FFI18N){EN=window.FFI18N.lang==='en';var D=window.FFI18N.DICT;for(var k in I18N)if(!Object.prototype.hasOwnProperty.call(D,k))D[k]=I18N[k]}}catch(e){}
var T=function(s){if(!EN)return s;try{var t=window.FFI18N.tr(s);return t==null?s:t}catch(e){return s}};

/* ======================================================================
   (2) bottom sheet
   ====================================================================== */
var mq=window.matchMedia('(max-width:640px)');
var SNAP=[.38,.66,.85];           /* v1.02: opens at about two thirds */           /* sheet height as a share of the viewport */
var view='edit';                  /* 'edit' = sheet; 'cap' = classic page (after Shoot tab / Next dish) */
var mounted=false,snapI=1,curY=0,ph=[];
var stage=s2.querySelector('.stage');

var top=document.createElement('div');top.id='ffsTop';
var sheet=document.createElement('div');sheet.id='ffSheet';
sheet.setAttribute('role','region');sheet.setAttribute('aria-label','Πρόχειρο εργαλείων');
sheet.innerHTML='<div class="ffs-grab" role="slider" tabindex="0" aria-orientation="vertical" aria-valuemin="0" aria-valuemax="2" aria-valuenow="0" aria-label="Σύρε για μεγαλύτερο ή μικρότερο πάνελ"><i></i><span class="ffs-by" aria-hidden="true">by Lambros Kazan</span></div><div class="ffs-scroll"></div>';
var grab=sheet.firstChild,scr=sheet.lastChild;
document.body.appendChild(top);document.body.appendChild(sheet);

function vh(){return window.innerHeight||document.documentElement.clientHeight}
function yFor(i){return Math.round(vh()*(1-SNAP[i]))}
function minY(){return Math.round(vh()*.12)}
function maxY(){return Math.round(vh()*.7)}

/* canvas height = free space above the sheet minus the other rows of the stage */
var others=0;
function measure(){others=0;if(!stage)return;
  for(var c=stage.firstElementChild;c;c=c.nextElementSibling){if(c.classList.contains('out')||c.hidden)continue;
    var cs=getComputedStyle(c);if(cs.display==='none')continue;others+=c.offsetHeight+(parseFloat(cs.marginTop)||0)+(parseFloat(cs.marginBottom)||0)}}
function safeTop(){var v=parseFloat(getComputedStyle(top).paddingTop);return isNaN(v)?0:v}
function tbH(){var b=document.querySelector('.tbar');return b&&getComputedStyle(b).display!=='none'?b.offsetHeight:0}
function setY(y){curY=y;var r=document.documentElement.style;r.setProperty('--ffs-y',y+'px');r.setProperty('--ffs-tb',tbH()+'px');
  r.setProperty('--ffs-ch',Math.max(56,Math.floor(y-safeTop()-others-16))+'px')}
function snapTo(i,anim){snapI=Math.max(0,Math.min(SNAP.length-1,i));
  if(anim){sheet.classList.add('anim');top.classList.add('anim');clearTimeout(snapTo.t);snapTo.t=setTimeout(function(){sheet.classList.remove('anim');top.classList.remove('anim')},340)}
  measure();setY(yFor(snapI));grab.setAttribute('aria-valuenow',snapI)}

function hold(el){var c=document.createComment('ffs');el.parentNode.insertBefore(c,el);ph.push([c,el])}
function mount(){if(mounted)return;mounted=true;ph=[];
  var guide=$('guide'),foot=document.querySelector('main.wrap>footer')||document.querySelector('footer');
  [s2,s3,guide,foot,stage].forEach(function(el){if(el&&el.parentNode)hold(el)});
  if(stage)top.insertBefore(stage,top.firstChild);
  [s2,s3,guide,foot].forEach(function(el){if(el)scr.appendChild(el)});
  document.documentElement.classList.add('ffs-on');document.body.classList.add('ffs-on');
  window.scrollTo(0,0);scr.scrollTop=0;snapTo(snapI,false);
  requestAnimationFrame(function(){snapTo(snapI,false)})}
function unmount(){if(!mounted)return;mounted=false;
  /* restore in reverse order: the stage placeholder lives inside #s2, so #s2 must be home first */
  ph.slice().reverse().forEach(function(p){var c=p[0],el=p[1];if(c.parentNode){c.parentNode.insertBefore(el,c);c.remove()}});
  ph.slice().forEach(function(p){if(p[0].parentNode)p[0].remove()});ph=[];
  document.documentElement.classList.remove('ffs-on');document.body.classList.remove('ffs-on')}
function active(){return mq.matches&&!s2.hidden&&view==='edit'}
function apply(){if(active())mount();else unmount()}

/* scroll the sheet (never the page) so a section heading sits at the top */
function sheetTo(el,smooth){if(!el||!mounted)return;
  var dy=el.getBoundingClientRect().top-scr.getBoundingClientRect().top-6;
  if(Math.abs(dy)>2)scr.scrollTo({top:Math.max(0,scr.scrollTop+dy),behavior:smooth?'smooth':'instant'})}

/* drag the grabber */
var dg=null;
grab.addEventListener('pointerdown',function(e){if(!mounted)return;dg={id:e.pointerId,y0:e.clientY,top0:curY,t:performance.now(),ly:e.clientY,lt:performance.now(),v:0,moved:false};
  measure();sheet.classList.add('drag');try{grab.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault()});
grab.addEventListener('pointermove',function(e){if(!dg||e.pointerId!==dg.id)return;var dy=e.clientY-dg.y0;if(Math.abs(dy)>4)dg.moved=true;
  var now=performance.now();if(now>dg.lt){dg.v=(e.clientY-dg.ly)/(now-dg.lt);dg.ly=e.clientY;dg.lt=now}
  setY(Math.max(minY(),Math.min(maxY(),dg.top0+dy)))});
function endDrag(e){if(!dg||(e&&e.pointerId!==dg.id))return;var d=dg;dg=null;sheet.classList.remove('drag');
  if(!d.moved){snapTo(snapI===SNAP.length-1?0:SNAP.length-1,true);return}   /* tap: collapsed ↔ expanded */
  var best=0,bd=1e9;for(var i=0;i<SNAP.length;i++){var dd=Math.abs(yFor(i)-curY);if(dd<bd){bd=dd;best=i}}
  if(Math.abs(d.v)>.5&&performance.now()-d.lt<120){var cur=best;best=d.v<0?Math.min(SNAP.length-1,Math.max(cur,nearestUp())):Math.max(0,Math.min(cur,nearestDown()))}
  snapTo(best,true)}
function nearestUp(){for(var i=0;i<SNAP.length;i++)if(yFor(i)<curY-2)return i;return SNAP.length-1}
function nearestDown(){for(var i=SNAP.length-1;i>=0;i--)if(yFor(i)>curY+2)return i;return 0}
grab.addEventListener('pointerup',endDrag);grab.addEventListener('pointercancel',endDrag);
grab.addEventListener('keydown',function(e){if(e.key==='ArrowUp'){snapTo(snapI+1,true);e.preventDefault()}else if(e.key==='ArrowDown'){snapTo(snapI-1,true);e.preventDefault()}
  else if(e.key==='Enter'||e.key===' '){snapTo(snapI===SNAP.length-1?0:SNAP.length-1,true);e.preventDefault()}});

/* tab bar: capture phase, before v2-ui.js scrolls the page */
var ACC=[null,'aFix','aBg','aShd','aExp'];
document.addEventListener('click',function(e){var b=e.target&&e.target.closest&&e.target.closest('.tbar button');if(!b)return;
  if(!mq.matches||s2.hidden)return;                   /* desktop / no photo: v2-ui.js as before */
  var i=+b.dataset.i;
  if(i===0){view='cap';apply();return}               /* Shoot: classic page, v2-ui.js scrolls to the camera */
  var id=ACC[i],d=id&&$(id);if(!d)return;
  if(id==='aExp'&&s3.hidden)return;
  e.stopImmediatePropagation();e.preventDefault();
  view='edit';apply();
  if(!d.open){d._ffsTop=true;d.open=true}            /* toggle handler below aligns it */
  else requestAnimationFrame(function(){sheetTo(d.querySelector('summary'),true)});
  if(typeof window.modeVis==='function')try{window.modeVis()}catch(_){}
},true);

/* accordion inside the sheet: keep the tapped heading under the finger (the app does this with window.scrollBy) */
scr.addEventListener('click',function(e){var su=e.target.closest&&e.target.closest('details.acc>summary');if(su)su._ffy=su.getBoundingClientRect().top},true);
document.querySelectorAll('details.acc').forEach(function(d){d.addEventListener('toggle',function(){if(!mounted||!d.open)return;
  var su=d.querySelector('summary');
  if(d._ffsTop){d._ffsTop=false;su._ffy=null;requestAnimationFrame(function(){sheetTo(su,false)});setTimeout(function(){sheetTo(su,true)},260);return}
  if(su._ffy!=null){var y0=su._ffy;su._ffy=null;var fix=function(){var dy=su.getBoundingClientRect().top-y0;if(Math.abs(dy)>2)scr.scrollBy({top:dy,behavior:'instant'})};requestAnimationFrame(fix);setTimeout(fix,250)}
  measure();setY(curY)})});

/* a new photo: the app calls #s2.scrollIntoView() at the end of load(): open the sheet instead of scrolling the page */
var siv=HTMLElement.prototype.scrollIntoView;
s2.scrollIntoView=function(o){if(mq.matches){view='edit';apply();if(mounted){scr.scrollTo({top:0,behavior:'instant'});snapTo(1,true);return}}return siv.apply(this,arguments)};
['fLib','fCam'].forEach(function(id){var f=$(id);if(f)f.addEventListener('change',function(){view='edit'})});
var sh=$('shutter');if(sh)sh.addEventListener('click',function(){view='edit'});

/* Next dish: back to the camera (runs after the app's handler, which keeps the style) */
var nx=$('nextB');if(nx)nx.addEventListener('click',function(){if(!mounted&&view==='cap')return;view='cap';apply();window.scrollTo({top:0,behavior:'instant'})});

/* keep it in step */
new MutationObserver(apply).observe(s2,{attributes:true,attributeFilter:['hidden']});
if(stage)new MutationObserver(function(){if(mounted){measure();setY(curY)}}).observe(stage,{attributes:true,attributeFilter:['hidden'],subtree:true,childList:true});
var onMq=function(){var was=mounted;apply();if(was&&!mounted&&!s2.hidden)siv.call(s2,{block:'start'})};
if(mq.addEventListener)mq.addEventListener('change',onMq);else if(mq.addListener)mq.addListener(onMq);
var rT=0;window.addEventListener('resize',function(){clearTimeout(rT);rT=setTimeout(function(){if(mounted)snapTo(snapI,false)},60)});
apply();

/* ======================================================================
   (4) result screen
   ====================================================================== */
/* The app keeps the original photo in #prev (load() puts S.orig there) at the same size as #outC.
   To line the "before" up with the exported crop (ratio, zoom, pan) we note the crop that exportImg()
   draws from #outC into its off-screen canvas. Read-only: every call goes straight through. */
var crop=null,DI=CanvasRenderingContext2D.prototype.drawImage;
try{CanvasRenderingContext2D.prototype.drawImage=function(src,a,b,c,d,e,f,g,h){
  if(arguments.length===9&&e===0&&f===0&&this.canvas&&!this.canvas.isConnected&&!this.canvas._ffd&&g===this.canvas.width&&h===this.canvas.height){
    var oc=$('outC');if(oc&&src&&src.width===oc.width&&src.height===oc.height)crop={sx:a,sy:b,sw:c,sh:d,W:src.width,H:src.height,ow:g,oh:h}}
  return DI.apply(this,arguments)}}catch(e){}

var ov=null,wipeRaf=0,lastFocus=null;
var IC={next:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>',
 ba:'<svg class="ic" viewBox="0 0 24 24" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2"/><path d="M12 4v16"/></svg>'};
function build(){ov=document.createElement('div');ov.className='ffd';ov.id='ffDone';ov.hidden=true;
  ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');ov.setAttribute('aria-labelledby','ffdT');
  ov.innerHTML='<button type="button" class="ffd-x" aria-label="Κλείσιμο">✕</button>'+
   '<div class="ffd-head"><h2 class="ffd-t" id="ffdT">Αποθηκεύτηκε</h2><svg class="ffd-ck" viewBox="0 0 36 36" aria-hidden="true"><circle cx="18" cy="18" r="16"/><path d="M11 18.5l5 5 9-10"/></svg></div>'+
   '<p class="ffd-sub"></p>'+
   '<figure class="ffd-fig" title="Πάτα τη φωτογραφία για επανάληψη"><div class="ffd-b"></div><div class="ffd-a"><img alt="Η φωτογραφία σου είναι έτοιμη"></div><span class="ffd-line"></span><span class="ffd-lbl b">Πριν</span><span class="ffd-lbl a">Μετά</span></figure>'+
   '<div class="ffd-acts"><button type="button" class="btnR ffd-next">'+IC.next+'<span>Επόμενο πιάτο</span></button>'+
   '<div class="ffd-2"><button type="button" class="ffd-ba">'+IC.ba+'<span>Πριν / Μετά για social</span></button><button type="button" class="ffd-close">Κλείσιμο</button></div></div>'+
   '<div class="ffd-by">Foodfoto Cam · by Lambros Kazan</div>';
  document.body.appendChild(ov);
  ov.querySelector('.ffd-x').addEventListener('click',close);
  ov.querySelector('.ffd-close').addEventListener('click',close);
  ov.querySelector('.ffd-next').addEventListener('click',function(){close();var n=$('nextB');if(n)n.click()});
  ov.querySelector('.ffd-ba').addEventListener('click',function(){close();var e=$('aExp');if(e&&!e.open){e._ffsTop=false;e.open=true}var b=$('baB');if(b)b.click()});
  ov.querySelector('.ffd-fig').addEventListener('click',function(){runWipe(0)});
  ov.addEventListener('keydown',function(e){if(e.key==='Escape'){close();e.preventDefault()}
    else if(e.key==='Tab'){var f=[].slice.call(ov.querySelectorAll('button'));var i=f.indexOf(document.activeElement);
      if(e.shiftKey&&i<=0){f[f.length-1].focus();e.preventDefault()}else if(!e.shiftKey&&i===f.length-1){f[0].focus();e.preventDefault()}}})}

function beforeCanvas(fw,fh){var p=$('prev');if(!p||!p.width||!p.height)return null;
  var c=crop,sx,sy,sw,sh;
  if(c&&c.W===p.width&&c.H===p.height&&Math.abs(c.ow/c.oh-fw/fh)<.01){sx=c.sx;sy=c.sy;sw=c.sw;sh=c.sh}
  else{var want=fw/fh;sw=p.width;sh=Math.round(sw/want);if(sh>p.height){sh=p.height;sw=Math.round(sh*want)}sx=Math.round((p.width-sw)/2);sy=Math.round((p.height-sh)/2)}
  var k=Math.min(1,1200/Math.max(sw,sh)),o=document.createElement('canvas');o._ffd=true;o.width=Math.max(1,Math.round(sw*k));o.height=Math.max(1,Math.round(sh*k));
  var x=o.getContext('2d');x.imageSmoothingQuality='high';DI.call(x,p,sx,sy,sw,sh,0,0,o.width,o.height);return o}

function fit(fig,fw,fh){var W=Math.min(window.innerWidth-36,560),H=Math.max(160,window.innerHeight*.52),k=Math.min(W/fw,H/fh);
  fig.style.width=Math.round(fw*k)+'px';fig.style.height=Math.round(fh*k)+'px'}

function runWipe(delay){if(!ov)return;cancelAnimationFrame(wipeRaf);var fig=ov.querySelector('.ffd-fig'),a=fig.querySelector('.ffd-a'),line=fig.querySelector('.ffd-line'),lb=fig.querySelector('.ffd-lbl.b'),la=fig.querySelector('.ffd-lbl.a');
  var hasB=!!fig.querySelector('.ffd-b canvas');
  var set=function(p){a.style.clipPath=a.style.webkitClipPath='inset(0 '+(100-p*100).toFixed(2)+'% 0 0)';line.style.left=(p*100).toFixed(2)+'%'};
  if(!hasB||matchMedia('(prefers-reduced-motion:reduce)').matches){set(1);line.style.opacity=0;lb.style.opacity=hasB?1:0;la.style.opacity=1;if(!hasB)lb.style.opacity=0;return}
  set(0);line.style.opacity=0;lb.style.opacity=1;la.style.opacity=0;
  var t0=performance.now()+(delay==null?650:delay),dur=1300;
  var step=function(now){var t=(now-t0)/dur;if(t<0){wipeRaf=requestAnimationFrame(step);return}
    var p=Math.min(1,t),e=p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2;set(e);line.style.opacity=p<1?1:0;
    lb.style.opacity=e<.55?1:Math.max(0,1-(e-.55)*4);la.style.opacity=e>.45?Math.min(1,(e-.45)*4):0;
    if(p<1)wipeRaf=requestAnimationFrame(step)};
  wipeRaf=requestAnimationFrame(step)}

function show(kind){var fin=$('fin');if(!fin||!fin.getAttribute('src'))return;if(!ov)build();
  var img=ov.querySelector('.ffd-a img'),fig=ov.querySelector('.ffd-fig'),bx=ov.querySelector('.ffd-b');
  ov.querySelector('.ffd-t').textContent=T(kind==='share'?'Κοινοποιήθηκε':'Αποθηκεύτηκε');
  var go=function(){var fw=img.naturalWidth||fin.naturalWidth||1,fh=img.naturalHeight||fin.naturalHeight||1;
    var png=/^data:image\/png/.test(fin.src);fig.classList.toggle('chk',png);
    ov.querySelector('.ffd-sub').textContent=fw+' × '+fh+' · '+(png?'PNG':'JPG');
    bx.innerHTML='';var bc=beforeCanvas(fw,fh);if(bc)bx.appendChild(bc);fit(fig,fw,fh);
    ov.hidden=false;document.documentElement.classList.add('ffd-lock');lastFocus=document.activeElement;
    void ov.offsetWidth;ov.classList.add('on');runWipe();
    setTimeout(function(){var b=ov.querySelector('.ffd-next');if(b&&!ov.hidden)try{b.focus({preventScroll:true})}catch(_){}},60)};
  if(img.getAttribute('src')===fin.src&&img.complete)go();else{img.onload=function(){img.onload=null;go()};img.onerror=function(){img.onerror=null;go()};img.src=fin.src}}
function close(){if(!ov||ov.hidden)return;cancelAnimationFrame(wipeRaf);ov.classList.remove('on');document.documentElement.classList.remove('ffd-lock');
  setTimeout(function(){ov.hidden=true},200);
  if(lastFocus&&lastFocus.focus&&document.contains(lastFocus))try{lastFocus.focus({preventScroll:true})}catch(_){}}
window.addEventListener('resize',function(){if(ov&&!ov.hidden){var i=ov.querySelector('.ffd-a img');fit(ov.querySelector('.ffd-fig'),i.naturalWidth||1,i.naturalHeight||1)}});

/* Save: the app's own click handler (registered earlier) runs first; it only fails if building the link throws */
var dl=$('dlB');if(dl)dl.addEventListener('click',function(){var n=$('dlNote'),t0=n?n.textContent:'',h0=n?n.hidden:true;
  setTimeout(function(){var f=$('fin');if(!f||!f.getAttribute('src'))return;if(n&&n.hidden===false&&h0===true)return;show('save')},140)});
/* Share: success = navigator.share() resolved for a share that #shB started (cancel / unsupported: no screen) */
var shT=0,shBtn=$('shB');if(shBtn)shBtn.addEventListener('click',function(){shT=Date.now()},true);
try{if(typeof navigator.share==='function'){var NS=navigator.share;
  Object.defineProperty(navigator,'share',{configurable:true,writable:true,value:function(){var mine=Date.now()-shT<8000;shT=0;
    var p=NS.apply(navigator,arguments);if(mine&&p&&p.then)p.then(function(){show('share')},function(){});return p}})}}catch(e){}

window.FFSHEET={version:'1.02',build:'20261212.2105',open:function(){view='edit';apply()},close:function(){view='cap';apply()},snap:function(i){snapTo(i,true)},done:show,closeDone:close,state:function(){return{mounted:mounted,view:view,snap:snapI,y:curY}}};
})();
