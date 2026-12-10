/* Foodfoto Cam · live export preview · v1.04 · build 20261210.0245 · by Lambros Kazan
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
html.ffexp body.ffs-on #ffsTop .stage .out{width:calc(100% - 20px);height:var(--ffs-ch,38vh)}
html.ffexp body.ffs-on #ffsTop .stage .out canvas{visibility:hidden}
html.ffexp body.ffs-on #ffLive{background:transparent}

@media (prefers-reduced-motion:reduce){#ffLive,#ffLiveTag{transition:none}}`;
document.head.appendChild(st);
const live=document.createElement('img');live.id='ffLive';live.alt='';
const tag=document.createElement('span');tag.id='ffLiveTag';tag.textContent='Προεπισκόπηση εξαγωγής';
if(getComputedStyle(out).position==='static')out.style.position='relative';
out.append(live,tag);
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
