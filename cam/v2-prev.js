/* Foodfoto Cam · live export preview · v1.02 · build 20261210.0212 · by Lambros Kazan
   While Export is open, the big preview at the top shows the finished export (#fin), updated live
   as settings change. New frames are decoded off-screen and swapped in, so nothing blinks. */
(()=>{
const $=id=>document.getElementById(id);
const fin=$('fin'),exp=$('aExp'),out=document.querySelector('.stage .out');
if(!fin||!exp||!out)return;
const st=document.createElement('style');st.textContent=`
#ffLive{position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#0d0a10;pointer-events:none;opacity:0;transition:opacity .18s ease;z-index:1}
html.ffexp #ffLive.ready{opacity:1}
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
})();
