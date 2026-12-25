/* Foodfoto Cam · reads the live picture and suggests the guide outline · v1.01 · build 20261210.1210 · by Lambros Kazan
   A small ImageNet classifier (MobileNetV4-small, fp16, about 7.6 MB, ONNX, loaded once from Hugging Face)
   looks at the camera about once a second and recognises cups, glasses, bottles, plates, pizza, burgers.
   If the user has not picked the dish type by hand, the matching type and its outline are chosen
   automatically; if they have, a pill suggests it and one tap switches. Runs only while the camera is live. */
(()=>{
const $=id=>document.getElementById(id),A=window.FFApp;if(!A||!$('vid'))return;const S=A.S;
const MODEL='https://huggingface.co/onnx-community/mobilenetv4_conv_small.e2400_r224_in1k/resolve/main/onnx/model_fp16.onnx';
/* ImageNet-1k class index → dish key */
const MAP={coffee:[967,968,504],drink:[441,572,966,969,901],bottle:[440,907,898,737],pizza:[963],burger:[933,934],pasta:[959],plate:[923,925,926,935,924,927,928,929,930,931,932,936,937,938,939,940,941,942,943,944,945,946,947,948,949,950,951,952,953,954,955,956,957,958,960,961,962,964,965]};
const NAME={coffee:'φλιτζάνι',drink:'ποτήρι',bottle:'μπουκάλι',pizza:'πίτσα',burger:'μπέργκερ',pasta:'μπολ / ζυμαρικά',plate:'πιάτο'};
const NAME_EN={coffee:'a cup',drink:'a glass',bottle:'a bottle',pizza:'a pizza',burger:'a burger',pasta:'a bowl / pasta',plate:'a plate'};
const en=()=>document.documentElement.lang==='en';
try{const D=window.FFI18N&&FFI18N.DICT;if(D){const T={'Αλλαγή οδηγού':'Switch guide'};for(const k in T)if(!(k in D))D[k]=T[k]}}catch(e){}
let sess=null,ort=null,busy=false,manual=false,last=null,streak=0,timer=0,failed=false;
$('dishes').addEventListener('click',e=>{if(e.isTrusted&&e.target.closest('.chip'))manual=true},true);
const pill=document.createElement('button');pill.type='button';pill.id='pShape';pill.className='pill';pill.hidden=true;
const st=document.createElement('style');st.textContent=`#pShape{position:absolute;left:50%;transform:translateX(-50%);bottom:58px;z-index:4;white-space:nowrap;cursor:pointer;color:#f5efe4;font:500 12px Commissioner,system-ui,sans-serif}#pShape b{color:#c9a86a}`;
document.head.appendChild(st);
const hud=$('hud');(hud||$('vf')).appendChild(pill);
let sugg=null;pill.addEventListener('click',e=>{e.stopPropagation();if(sugg!=null)pick(sugg,true)});
function pick(k,user){const chips=[...document.querySelectorAll('#dishes .chip')],idx=keys().indexOf(k);if(idx<0)return;
  chips[idx].click();if(user)manual=true;pill.hidden=true}
function keys(){return A.DISH?A.DISH.map(d=>d.k):[]}
const shape=k=>({coffee:'cup',drink:'glass',cocktail:'glass',bottle:'bottle',jar:'jar',box:'box'})[k]||'ring';
async function load(){if(sess)return;const o=await window.loadU2ort();ort=o.ort;sess=await ort.InferenceSession.create(MODEL,{executionProviders:['wasm']})}
const cv=document.createElement('canvas');cv.width=cv.height=224;const cx=cv.getContext('2d',{willReadFrequently:true});
async function classify(src){const v=src||$('vid'),W=v.videoWidth||v.naturalWidth||v.width,H=v.videoHeight||v.naturalHeight||v.height;if(!W)return null;
  const s=Math.min(W,H)*.875;cx.drawImage(v,(W-s)/2,(H-s)/2,s,s,0,0,224,224);const p=cx.getImageData(0,0,224,224).data,N=224*224,f=new Float32Array(3*N),mu=[.485,.456,.406],sd=[.229,.224,.225];
  for(let i=0;i<N;i++)for(let k=0;k<3;k++)f[k*N+i]=(p[i*4+k]/255-mu[k])/sd[k];
  const out=await sess.run({[sess.inputNames[0]]:new ort.Tensor('float32',f,[1,3,224,224])}),l=out[sess.outputNames[0]].data;
  let mx=-1e9;for(const x of l)mx=Math.max(mx,x);let z=0;const e=new Float32Array(l.length);for(let i=0;i<l.length;i++){e[i]=Math.exp(l[i]-mx);z+=e[i]}
  let best=null,bp=0;for(const k in MAP){let q=0;for(const i of MAP[k])q+=e[i]/z;if(q>bp){bp=q;best=k}}return{k:best,p:bp}}
async function tick(){timer=0;const v=$('vid'),live=v&&!v.hidden&&v.srcObject&&v.srcObject.active&&!document.hidden;
  if(!live||failed){pill.hidden=true;return}
  if(!busy){busy=true;try{await load();const r=await classify();
      if(r&&r.p>=.35){streak=r.k===last?streak+1:1;last=r.k}else{streak=0;last=null}
      const cur=S.dish&&S.dish.k,ks=keys();
      if(last&&streak>=2&&ks.includes(last)){
        if(cur===last||shape(cur)===shape(last)){pill.hidden=true}
        else if(!manual){pick(last,false);pill.hidden=false;pill.innerHTML=(en()?'I see '+NAME_EN[last]+' · guide changed':'Βλέπω '+NAME[last]+' · άλλαξε ο οδηγός');setTimeout(()=>{if(S.dish&&S.dish.k===last)pill.hidden=true},2500)}
        else{sugg=last;pill.hidden=false;pill.innerHTML=(en()?'I see '+NAME_EN[last]+' · <b>Switch guide</b>':'Βλέπω '+NAME[last]+' · <b>Αλλαγή οδηγού</b>')}}
      else if(!last)pill.hidden=true}
    catch(e){console.warn('shape',e);failed=true;pill.hidden=true}busy=false}
  timer=setTimeout(tick,1100)}
/* start/stop with the camera */
setInterval(()=>{const v=$('vid'),live=v&&!v.hidden&&v.srcObject&&v.srcObject.active;if(live&&!timer&&!failed)timer=setTimeout(tick,600);if(!live){pill.hidden=true;manual=manual&&true}},800);
window.FFShape={version:'1.01',MAP,test:async img=>{await load();return classify(img)},get state(){return{last,streak,manual,failed,loaded:!!sess}}};
})();
