/* Foodfoto Cam · Voice coach · v1.01 · build 20261214.2030 · by Lambros Kazan
   Speaks short coaching lines while the live camera is open: angle (from the phone's tilt), light, steadiness,
   and a cheer after each shot. Uses the phone's own voice (speechSynthesis), Greek or English with the page.
   Two styles: "normal" and "fun". Later the lines can be replaced by recorded audio files (same keys). */
(function(){
  const LS=k=>{try{return localStorage.getItem(k)}catch(e){return null}}, SS=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  const syn=window.speechSynthesis; if(!syn) return;
  const FUN_ENABLED=false; /* v1.01: the fun style is kept for later, not offered yet */
  const st={on:LS('ffv_on')!=='0', fun:FUN_ENABLED&&LS('ffv_fun')==='1', last:{}, lastAny:0, betas:[], ok:0, angOk:false};
  const L=()=>document.documentElement.lang==='en'?'en':'el';
  const P={
    el:{
      start:['Η φωνή σε καθοδηγεί. Βάλε το πιάτο στο κέντρο.'],
      up:['Σήκωσε λίγο το κινητό προς τα πάνω.','Λίγο πιο ψηλά.'],
      down:['Χαμήλωσε λίγο το κινητό.','Λίγο πιο χαμηλά.'],
      top:['Κράτα το κινητό παράλληλα με το τραπέζι, από πάνω.'],
      angOk:['Τέλεια γωνία.','Η γωνία είναι σωστή.'],
      dark:['Πολύ σκοτεινά. Πήγαινε πιο κοντά στο παράθυρο.','Χρειάζεται περισσότερο φως.'],
      bright:['Πολύ έντονο φως. Βρες λίγη σκιά.'],
      shake:['Κράτα το κινητό σταθερά.'],
      ready:['Όλα έτοιμα. Πάτα τη λήψη.','Τώρα. Πάτα τη λήψη.'],
      shot:['Ωραία φωτογραφία.','Μπράβο.','Πολύ καλή λήψη.'],
      on:['Η φωνή είναι ανοιχτή.'],
    },
    en:{
      start:['Voice coach on. Put the dish in the centre.'],
      up:['Tilt the phone up a little.','A little higher.'],
      down:['Tilt the phone down a little.','A little lower.'],
      top:['Hold the phone flat above the table.'],
      angOk:['Perfect angle.','The angle is right.'],
      dark:['Too dark. Move closer to the window.','It needs more light.'],
      bright:['The light is too harsh. Find some shade.'],
      shake:['Hold the phone steady.'],
      ready:['All set. Take the shot.','Now. Take the shot.'],
      shot:['Nice photo.','Well done.','Great shot.'],
      on:['Voice is on.'],
    }
  };
  const F={
    el:{
      start:['Καλώς ήρθες στο πλατό! Το πιάτο είναι ο σταρ, εμείς απλώς το φωτίζουμε.'],
      up:['Πιο ψηλά, σαν να σερβίρεις σε ψηλό πελάτη!','Σήκωσέ το λίγο, το πιάτο θέλει να σε δει στα μάτια.'],
      down:['Χαμήλωσε, μην το τρομάζεις από ψηλά!','Πιο κάτω, σαν να κάθεσαι να το φας.'],
      top:['Από πάνω, σαν drone που λιγουρεύεται!'],
      angOk:['Αυτή η γωνία; Αστέρι Michelin!','Γωνία… τέλεια. Σαν τον σεφ να την είχε σχεδιάσει.'],
      dark:['Εδώ είναι σκοτεινά σαν ντουλάπι! Πάμε στο παράθυρο.','Λίγο φως, να δούμε και τι τρώμε!'],
      bright:['Πολύς ήλιος! Το πιάτο δεν πήγε για μπάνιο.'],
      shake:['Ήρεμα… σαν σερβιτόρος με γεμάτο δίσκο.','Μη χορεύεις, το πιάτο ζαλίζεται!'],
      ready:['Όλα πράσινα! Τράβα πριν το φάει κανείς!','Τώρα! Πριν κρυώσει!'],
      shot:['Μπουκιά-μπουκιά… εννοώ κλικ-κλικ! Τέλειο!','Αυτή η φωτογραφία ανοίγει όρεξη!','Ο σεφ θα συγκινηθεί.'],
      on:['Η αστεία φωνή μπήκε στην κουζίνα!'],
    },
    en:{
      start:['Welcome to the set! The dish is the star, we just light it.'],
      up:['Higher, like serving a very tall customer!','Lift it up, the dish wants eye contact.'],
      down:['Lower! Don\u2019t scare it from up there.','Lower, like you\u2019re sitting down to eat it.'],
      top:['Straight from above, like a hungry drone!'],
      angOk:['That angle? Michelin star!','Perfect angle. The chef would approve.'],
      dark:['It\u2019s dark as a cupboard in here! Off to the window.','More light, so we can see what\u2019s for dinner!'],
      bright:['Too much sun! The dish didn\u2019t come for a tan.'],
      shake:['Steady… like a waiter with a full tray.','Stop dancing, the dish is getting dizzy!'],
      ready:['All green! Shoot before someone eats it!','Now! Before it gets cold!'],
      shot:['Yum… I mean, click! Perfect!','That photo makes me hungry!','The chef will cry happy tears.'],
      on:['The funny voice has entered the kitchen!'],
    }
  };
  function pick(key){const set=(st.fun?F:P)[L()][key]||P[L()][key];return set[Math.floor(Math.random()*set.length)]}
  function voiceFor(lang){const vs=syn.getVoices();const want=lang==='en'?/^en(-|_)?(US|GB)?/i:/^el/i;
    return vs.find(v=>want.test(v.lang)&&/premium|enhanced|natural/i.test(v.name))||vs.find(v=>want.test(v.lang))||null}
  function say(key,cool=6000,force=false){
    if(!st.on&&!force) return; const now=Date.now();
    if(!force&&(now-(st.last[key]||0)<cool||now-st.lastAny<2600||syn.speaking)) return;
    st.last[key]=now; st.lastAny=now;
    const u=new SpeechSynthesisUtterance(pick(key)),lg=L(); u.lang=lg==='en'?'en-US':'el-GR'; const v=voiceFor(lg); if(v)u.voice=v;
    u.rate=st.fun?1.04:1; u.pitch=st.fun?1.08:1; try{syn.cancel();syn.speak(u)}catch(e){}
  }
  /* controls: two small buttons on the camera view */
  const css=document.createElement('style');css.textContent=`.ffv{position:absolute;right:10px;top:10px;z-index:6;display:flex;gap:6px}
  .ffv button{border:0;border-radius:999px;background:rgba(15,14,13,.72);color:#f4efe6;font:600 13px Jost,system-ui,sans-serif;padding:8px 11px;cursor:pointer}
  .ffv button[aria-pressed="true"]{background:#c9a24a;color:#0f0e0d}`;document.head.appendChild(css);
  function ui(){const hud=document.getElementById('hud');if(!hud||document.getElementById('ffv'))return;const host=hud.parentElement;if(getComputedStyle(host).position==='static')host.style.position='relative';
    const d=document.createElement('div');d.className='ffv';d.id='ffv';
    d.innerHTML='<button id="ffvOn" aria-pressed="'+st.on+'"></button><button id="ffvFun" aria-pressed="'+st.fun+'"></button>';host.appendChild(d);label();
    d.querySelector('#ffvOn').onclick=()=>{st.on=!st.on;SS('ffv_on',st.on?'1':'0');label();if(st.on)say('on',0,true);else syn.cancel()};
    d.querySelector('#ffvFun').onclick=()=>{st.fun=!st.fun;SS('ffv_fun',st.fun?'1':'0');label();if(st.on)say('on',0,true)};
    new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    const show=()=>{d.hidden=hud.hidden};new MutationObserver(show).observe(hud,{attributes:true,attributeFilter:['hidden']});show()}
  function label(){const a=document.getElementById('ffvOn'),b=document.getElementById('ffvFun');if(!a)return;const en=L()==='en';
    a.textContent=(st.on?'🔊 ':'🔇 ')+(en?'Voice':'Φωνή');a.setAttribute('aria-pressed',st.on);
    b.textContent='😄 '+(en?'Fun':'Αστεία');b.setAttribute('aria-pressed',st.fun);b.hidden=!st.on||!FUN_ENABLED}
  /* iPhone: speech must start inside a tap → unlock on the camera button */
  const cam=document.getElementById('camBtn');
  if(cam) cam.addEventListener('click',()=>{try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;syn.speak(u)}catch(e){}
    ui();setTimeout(()=>say('start',0,!!st.on),1800);st.ok=0;st.angOk=false},true);
  const sh=document.getElementById('shutter'); if(sh) sh.addEventListener('click',()=>setTimeout(()=>say('shot',0),900));
  /* light from the live video, own tiny sample */
  const cv=document.createElement('canvas');cv.width=32;cv.height=24;const cx=cv.getContext('2d',{willReadFrequently:true});
  function light(){const v=document.getElementById('vid');if(!v||v.readyState<2||v.hidden)return null;try{cx.drawImage(v,0,0,32,24);const p=cx.getImageData(0,0,32,24).data;let s=0;for(let i=0;i<p.length;i+=4)s+=.299*p[i]+.587*p[i+1]+.114*p[i+2];return s/(p.length/4)/255}catch(e){return null}}
  setInterval(()=>{
    const hud=document.getElementById('hud');if(!st.on||!hud||hud.hidden)return;
    let S_;try{S_=S}catch(e){return}
    const b=S_&&S_.beta;if(b!=null){st.betas.push(b);if(st.betas.length>6)st.betas.shift()}
    const shake=st.betas.length>=5&&Math.max(...st.betas)-Math.min(...st.betas)>7;
    const lum=light();const target=S_&&S_.dish?S_.dish.ang:null;
    let angGood=true;
    if(b!=null&&target!=null){const ang=Math.max(0,Math.round(90-Math.abs(b))),diff=ang-target;angGood=Math.abs(diff)<8;
      if(!angGood){ if(target>=80&&ang<70) say('top',7000); else if(diff>0) say('down',5000); else say('up',5000); st.angOk=false; st.ok=0 }
      else if(!st.angOk){st.angOk=true;say('angOk',8000)} }
    if(lum!=null){ if(lum<0.26){say('dark',12000);st.ok=0;return} if(lum>0.8){say('bright',12000);st.ok=0;return} }
    if(shake){say('shake',9000);st.ok=0;return}
    if(angGood){st.ok++; if(st.ok===3) say('ready',10000)}
  },700);
  if(syn.onvoiceschanged!==undefined) syn.onvoiceschanged=()=>{};
})();
