/* Foodfoto Cam · live export preview · v1.05 · build 20261210.1210 · by Lambros Kazan
   While Export is open, the big preview at the top shows the finished export (#fin), updated live
   as settings change. New frames are decoded off-screen and swapped in, so nothing blinks. */
(()=>{
const $=id=>document.getElementById(id);
const fin=$('fin'),exp=$('aExp'),out=document.querySelector('.stage .out');
if(!fin||!exp||!out)return;
const st=document.createElement('style');st.textContent=`
#ffLive{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#0d0a10;pointer-events:none;-webkit-user-select:none;user-select:none;-webkit-user-drag:none;opacity:0;transition:opacity .18s ease;z-index:1}
html.ffexp #ffLive.ready{opacity:1;pointer-events:auto;touch-action:none}
html.ffexp #ffLive.pan{touch-action:none;cursor:grab}
html.ffexp #ffLive.pan.drag{cursor:grabbing}
#ffLiveTag{position:absolute;z-index:2;bottom:12px;left:50%;transform:translateX(-50%);font:600 11px Commissioner,system-ui,sans-serif;letter-spacing:.12em;text-transform:uppercase;padding:5px 11px;border-radius:999px;background:rgba(10,9,8,.6);color:#c9a86a;border:1px solid rgba(201,168,106,.4);-webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);pointer-events:none;opacity:0;transition:opacity .18s}
html.ffexp #ffLive.ready~#ffLiveTag{opacity:1}
html.ffexp .stage .badge{opacity:0}
#ffGrid{position:absolute;z-index:2;pointer-events:none;display:none}
html.ffexp.ffgrid #ffLive.ready~#ffGrid{display:block}
#ffGrid line{stroke:rgba(255,255,255,.75);stroke-width:1;vector-effect:non-scaling-stroke;filter:drop-shadow(0 0 1px rgba(0,0,0,.8))}
#ffGridB{position:absolute;z-index:3;top:12px;left:12px;display:none;align-items:center;gap:6px;min-height:34px;padding:0 12px;border-radius:999px;font:600 12px Commissioner,system-ui,sans-serif;background:rgba(10,9,8,.62);-webkit-backdrop-filter:blur(10px);backdrop-filter:blur(10px);border:1px solid rgba(255,255,255,.16);color:#f5efe4}
#ffGridB[aria-pressed="true"]{background:#c9a86a;color:#14110d;border-color:#c9a86a}
html.ffexp #ffGridB{display:flex}
#ffGridB svg{width:15px;height:15px}
html.ffexp body.ffs-on #ffsTop .stage .out{width:calc(100% - 20px);height:var(--ffs-ch,38vh)}
html.ffexp body.ffs-on #ffsTop .stage .out canvas{visibility:hidden}
html.ffexp body.ffs-on #ffLive{background:transparent}

@media (prefers-reduced-motion:reduce){#ffLive,#ffLiveTag{transition:none}}`;
document.head.appendChild(st);
const live=document.createElement('img');live.id='ffLive';live.alt='';
const tag=document.createElement('span');tag.id='ffLiveTag';tag.textContent='Προεπισκόπηση εξαγωγής';
if(getComputedStyle(out).position==='static')out.style.position='relative';
out.append(live,tag);
/* rule-of-thirds grid over the export preview, like the phone camera (not saved in the photo) */
const grid=document.createElementNS('http://www.w3.org/2000/svg','svg');grid.id='ffGrid';grid.setAttribute('viewBox','0 0 3 3');grid.setAttribute('preserveAspectRatio','none');
grid.innerHTML='<line x1="1" y1="0" x2="1" y2="3"/><line x1="2" y1="0" x2="2" y2="3"/><line x1="0" y1="1" x2="3" y2="1"/><line x1="0" y1="2" x2="3" y2="2"/>';
const gb=document.createElement('button');gb.type='button';gb.id='ffGridB';gb.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M9 3v18M15 3v18M3 9h18M3 15h18"/></svg><span>Πλέγμα</span>';
live.after(grid);out.appendChild(gb);
let gOn=false;try{gOn=localStorage.getItem('ffcam_grid')==='1'}catch(e){}
const gSet=v=>{gOn=v;gb.setAttribute('aria-pressed',v);document.documentElement.classList.toggle('ffgrid',v);try{localStorage.setItem('ffcam_grid',v?'1':'0')}catch(e){}};gSet(gOn);
gb.addEventListener('click',e=>{e.stopPropagation();gSet(!gOn)});
function gFit(){const r=live.getBoundingClientRect(),o=out.getBoundingClientRect(),iw=live.naturalWidth,ih=live.naturalHeight;if(!iw||!r.width)return;
  const k=Math.min(r.width/iw,r.height/ih),w=iw*k,h=ih*k;Object.assign(grid.style,{left:(r.left-o.left+(r.width-w)/2)+'px',top:(r.top-o.top+(r.height-h)/2)+'px',width:w+'px',height:h+'px'})}
live.addEventListener('load',gFit);addEventListener('resize',gFit);setInterval(()=>{if(document.documentElement.classList.contains('ffexp'))gFit()},400);
let want='',busy=false;
function show(src){live.src=src;live.classList.add('ready')}
function pull(){const s=fin.getAttribute('src')||'';if(!s||s===want)return;want=s;if(busy)return;busy=true;
  const im=new Image();let done=false;
  const fin2=()=>{if(done)return;done=true;show(im.src);busy=false;if((fin.getAttribute('src')||'')!==want||want!==im.src){const w=want;want='';if(w)pull()}};
  im.onload=fin2;im.onerror=()=>{done=true;busy=false};im.src=s;
  setTimeout(()=>{if(!done){show(s);done=true;busy=false}},900)}
new MutationObserver(pull).observe(fin,{attributes:true,attributeFilter:['src']});
function sync(){const on=!!exp.open&&!$('s3').hidden;document.documentElement.classList.toggle('ffexp',on);if(on)pull()}
exp.addEventListener('toggle',sync);
new MutationObserver(sync).observe($('s3'),{attributes:true,attributeFilter:['hidden']});
setInterval(sync,500);
sync();
/* one finger: drag to move / centre the frame · two fingers: pinch to zoom (1×–3×) · mouse wheel on desktop */
const zr=$('r_zoom');
const getZ=()=>zr?+zr.value:100;
function setZ(v){if(!zr)return;v=Math.round(Math.min(+zr.max||300,Math.max(+zr.min||100,v)));if(v===getZ())return;zr.value=v;zr.dispatchEvent(new Event('input',{bubbles:true}))}
const pts=new Map();let dr=null,pinch=null;
function box(){const r=live.getBoundingClientRect(),iw=live.naturalWidth||1,ih=live.naturalHeight||1,k=Math.min(r.width/iw,r.height/ih);return{w:iw*k,h:ih*k}}
const dist=()=>{const [a,b]=[...pts.values()];return Math.hypot(a.x-b.x,a.y-b.y)||1};
function startDrag(e){if(!window.ffPan||!ffPan.can()){dr=null;return}dr={x:e.clientX,y:e.clientY,p:ffPan.get(),b:box(),id:e.pointerId}}
live.addEventListener('pointerdown',e=>{if(!live.classList.contains('ready'))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  try{live.setPointerCapture(e.pointerId)}catch(_){}e.preventDefault();live.classList.add('drag');
  if(pts.size===2){dr=null;pinch={d:dist(),z:getZ()}}else if(pts.size===1)startDrag(e)});
live.addEventListener('pointermove',e=>{if(!pts.has(e.pointerId))return;pts.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(pinch&&pts.size>=2){setZ(pinch.z*dist()/pinch.d);return}
  if(dr&&e.pointerId===dr.id)ffPan.set(dr.p,(e.clientX-dr.x)/dr.b.w,(e.clientY-dr.y)/dr.b.h)});
function up(e){pts.delete(e.pointerId);if(pts.size<2)pinch=null;
  if(pts.size===1){const [id,pt]=[...pts.entries()][0];startDrag({clientX:pt.x,clientY:pt.y,pointerId:id})}
  if(!pts.size){dr=null;live.classList.remove('drag')}}
['pointerup','pointercancel','lostpointercapture'].forEach(ev=>live.addEventListener(ev,up));
live.addEventListener('wheel',e=>{if(!live.classList.contains('ready'))return;e.preventDefault();setZ(getZ()*Math.exp(-e.deltaY*.0015))},{passive:false});
live.addEventListener('dblclick',()=>setZ(getZ()>101?100:200));
live.addEventListener('dragstart',e=>e.preventDefault());
setInterval(()=>{const c=!!(window.ffPan&&ffPan.can());live.classList.toggle('pan',c);
  const t=c?'Σύρε για κεντράρισμα · τσίμπημα για ζουμ':'Τσίμπημα με δύο δάχτυλα για ζουμ';if(tag.dataset.t!==t){tag.dataset.t=t;tag.textContent=t}},400);
})();
