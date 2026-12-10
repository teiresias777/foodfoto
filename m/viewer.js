/* foodfoto.gr menus · viewer · v1.01 · build 20261210.0350 · by Lambros Kazan
   Each menu lives in /m/<shop>/ with menu.json and its photos. The QR on the tables points to
   https://www.foodfoto.gr/m/<shop>/ and never changes: updating menu.json updates the menu.
   menu.json: {shop, line2, logo, lang, layout:'list'|'big', items:[{title, price, desc, img, cat}]} */
(()=>{
const root=document.getElementById('menu');if(!root)return;
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
function price(p,lang){let s=String(p==null?'':p).trim();if(!s)return '';const n=parseFloat(s.replace(/[^\d.,]/g,'').replace(',','.'));
  if(!isFinite(n))return esc(s);return lang==='en'?'€'+n.toFixed(2):n.toFixed(2).replace('.',',')+' €'}
const src=root.dataset.src||'menu.json';
fetch(src+'?t='+Date.now(),{cache:'no-store'}).then(r=>{if(!r.ok)throw 0;return r.json()}).then(d=>{
  const lang=d.lang||'el';document.documentElement.lang=lang;
  if(d.shop)document.title=d.shop+(lang==='en'?' · Menu':' · Μενού');
  const items=(d.items||[]).filter(i=>i&&(i.title||i.img));
  const cats=[];items.forEach(i=>{const c=i.cat||'';if(!cats.includes(c))cats.push(c)});
  const hasCats=cats.length>1||(cats[0]||'')!=='';
  const slug=c=>'c-'+(cats.indexOf(c));
  let h=`<header class="top"><div class="wrap">${d.logo?`<img class="logo" src="${esc(d.logo)}" alt="">`:''}<h1>${esc(d.shop||'Μενού')}</h1>${d.line2?`<p>${esc(d.line2)}</p>`:''}</div></header><main class="wrap">`;
  if(hasCats)h+=`<nav class="cats">${cats.map(c=>`<a href="#${slug(c)}">${esc(c||(lang==='en'?'Other':'Άλλα'))}</a>`).join('')}</nav>`;
  cats.forEach(c=>{const list=items.filter(i=>(i.cat||'')===c);
    if(hasCats)h+=`<h2 class="cat" id="${slug(c)}">${esc(c||(lang==='en'?'Other':'Άλλα'))}</h2>`;
    h+=`<div class="list${d.layout==='big'?' big':''}">`+list.map(i=>`<article class="dish${i.img?'':' nophoto'}">${i.img?`<button class="ph" type="button" data-img="${esc(i.img)}" data-t="${esc(i.title)}" data-p="${esc(price(i.price,lang))}" aria-label="${esc(i.title)}"><img src="${esc(i.thumb||i.img)}" alt="${esc(i.title)}" loading="lazy" decoding="async"></button>`:''}<div class="tx"><div class="row"><h3>${esc(i.title)}</h3><span class="pr">${price(i.price,lang)}</span></div>${i.desc?`<p>${esc(i.desc)}</p>`:''}</div></article>`).join('')+`</div>`});
  if(!items.length)h+=`<p class="empty">${lang==='en'?'The menu is being updated.':'Το μενού ενημερώνεται.'}</p>`;
  h+=`</main><footer>${lang==='en'?'Photos & menu by':'Φωτογραφίες & μενού:'} <a href="https://www.foodfoto.gr/" rel="noopener">foodfoto.gr</a></footer>`;
  root.innerHTML=h;
  root.addEventListener('click',e=>{const b=e.target.closest('button.ph');if(!b)return;const lb=document.createElement('div');lb.className='lb';lb.setAttribute('role','dialog');
    lb.innerHTML=`<img src="${esc(b.dataset.img)}" alt="${esc(b.dataset.t)}"><div class="cap">${esc(b.dataset.t)}${b.dataset.p?`<b>${esc(b.dataset.p)}</b>`:''}</div>`;lb.addEventListener('click',()=>lb.remove());document.body.appendChild(lb)});
  if(hasCats){const links=[...root.querySelectorAll('nav.cats a')],secs=links.map(a=>document.querySelector(a.getAttribute('href')));
    const on=()=>{let k=0;secs.forEach((s,i)=>{if(s&&s.getBoundingClientRect().top<90)k=i});links.forEach((a,i)=>a.classList.toggle('on',i===k))};addEventListener('scroll',on,{passive:true});on()}
}).catch(()=>{root.innerHTML='<p class="empty">Το μενού δεν βρέθηκε.<br>Menu not found.</p>'});
})();
