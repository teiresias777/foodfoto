/* Foodfoto Cam · sample menu «Ταβέρνα Δείγμα» · v1.02 · build 20261217.0250 · by Lambros Kazan
   Shows the catalogue, magazine and QR menu live with 12 sample dishes (demo/demo.json + photos), to show restaurant owners.
   The user's own menu is never touched: it is put aside while the sample is open (and its IndexedDB save is paused),
   the catalogue / QR settings are backed up and everything is restored on «Έξοδος» (also after a reload).
   Load after v2-menustore.js, catalog.js, v2-menu.js and v2-menuch.js. API: FFDemo.enter(), FFDemo.exit(), FFDemo.on */
(()=>{
'use strict';
const A=window.FFApp;if(!A||window.FFDemo)return;
const VER='1.02',BUILD='20261217.0250';
const BASE=(()=>{try{const s=document.currentScript&&document.currentScript.src;return s?s.replace(/[^/]*(\?.*)?$/,''):''}catch(e){return ''}})();
const EN=()=>document.documentElement.lang==='en';
const tr=(el,en)=>EN()?en:el;
const KEYS=['ffcam_catalog','ffcam_qr'],BK='ffcam_demo_backup';
let on=false,saved=null,bar=null;

/* the menu store must not save the sample over the user's menu: skip its 'menu' writes while the sample is open */
const P=window.IDBObjectStore&&IDBObjectStore.prototype,put0=P&&P.put;
if(P&&put0)P.put=function(v,k){if(on&&k==='menu'&&v&&v.ffcam==='menu')return null;return put0.apply(this,arguments)};

function ls(k){try{return localStorage.getItem(k)}catch(e){return null}}
function lsw(k,v){try{if(v==null)localStorage.removeItem(k);else localStorage.setItem(k,v)}catch(e){}}
/* a backup left by a closed tab while the sample was open → restore the user's settings */
(function heal(){const b=ls(BK);if(!b)return;try{const o=JSON.parse(b);KEYS.forEach(k=>lsw(k,o[k]))}catch(e){}lsw(BK,null)})();

const css=document.createElement('style');css.textContent=`
#ffDemoBar{position:fixed;left:0;right:0;top:0;z-index:67;display:flex;align-items:center;justify-content:center;gap:12px;
 padding:max(8px,env(safe-area-inset-top)) 14px 8px;background:#c9a86a;color:#1d1a16;font:600 14px/1.2 Commissioner,system-ui,sans-serif;letter-spacing:.06em;box-shadow:0 2px 12px rgba(0,0,0,.35)}
#ffDemoBar b{font-weight:700}#ffDemoBar span{font-weight:500;letter-spacing:0;opacity:.85}
#ffDemoBar button{min-height:36px;padding:0 14px;border-radius:999px;border:0;background:#1d1a16;color:#f4efe6;font:600 14px Commissioner,system-ui,sans-serif;cursor:pointer}
html.ff-demo body{padding-top:52px}html.ff-demo #mnuCh{padding-top:calc(52px + env(safe-area-inset-top))}`;
document.head.appendChild(css);

async function data(){const r=await fetch(BASE+'demo/demo.json',{cache:'no-cache'});if(!r.ok)throw new Error('demo '+r.status);return r.json()}

async function enter(){
  if(on)return;
  const d=await data();
  try{if(window.FFMenuStore&&FFMenuStore.save)await FFMenuStore.save()}catch(e){}
  saved={menu:A.S.menu,keys:{}};KEYS.forEach(k=>saved.keys[k]=ls(k));
  lsw(BK,JSON.stringify(saved.keys));
  on=true;
  A.S.menu=d.dishes.map(x=>({name:x.file,url:BASE+'demo/'+x.file,title:x.name,price:x.price,desc:x.desc,cat:x.cat,alg:(x.alg||[]).slice(),_demo:1}));
  lsw('ffcam_catalog',JSON.stringify({shop:d.shop,sub:d.sub,layout:'mag',count:5,pages:[],mag:d.mag}));
  lsw('ffcam_qr',JSON.stringify({shop:d.shop,sub:d.sub,url:'',theme:'taverna',color:'#1f6f5c'}));
  document.documentElement.classList.add('ff-demo');
  bar=document.createElement('div');bar.id='ffDemoBar';bar.setAttribute('role','status');
  bar.innerHTML=`<b>${tr('ΔΕΙΓΜΑ','SAMPLE')}</b><span>${tr('Ταβέρνα Δείγμα','Sample taverna')}</span><button type="button">${tr('Έξοδος','Exit')}</button>`;
  bar.querySelector('button').addEventListener('click',()=>exit());
  document.body.appendChild(bar);
  try{A.renderMenu()}catch(e){}
  try{if(window.goatcounter&&goatcounter.count)goatcounter.count({path:'cam-demo',title:'demo',event:true})}catch(e){}
  document.dispatchEvent(new CustomEvent('ffdemo',{detail:{on:true}}));
}
function exit(){
  if(!on)return;
  try{if(window.FFCatalog&&FFCatalog.close)FFCatalog.close()}catch(e){}
  A.S.menu=saved.menu;KEYS.forEach(k=>lsw(k,saved.keys[k]));lsw(BK,null);
  on=false;saved=null;
  document.documentElement.classList.remove('ff-demo');if(bar){bar.remove();bar=null}
  try{A.renderMenu()}catch(e){}
  document.dispatchEvent(new CustomEvent('ffdemo',{detail:{on:false}}));
}
addEventListener('pagehide',()=>{if(on)exit()});

window.FFDemo={version:VER,build:BUILD,enter,exit,get on(){return on}};
})();
