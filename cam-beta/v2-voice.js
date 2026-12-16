/* Foodfoto Cam · Voice coach · v1.04 · build 20261214.2100 · by Lambros Kazan
   A photographer-teacher in your ear, using the phone's own voice (speechSynthesis), Greek or English with the page.
   Live: angle in degrees, light level and direction, colour cast (warm, cool, green, magenta), the dish's colours,
   contrast, burnt highlights, framing, steadiness. Teacher mode adds the next step, what the app can do, and short lessons.
   Buttons sit in the middle of the camera view, between Light and Colour: 🔊 voice · 🎓 teacher · 👁 "what do you see?" · 👨/👩 voice.
   When a photo is ready it explains what you can do now: auto fix, ready-made setups, background with "✨ With AI" for a cleaner cut-out, export. */
(function(){
  const LS=k=>{try{return localStorage.getItem(k)}catch(e){return null}}, SS=(k,v)=>{try{localStorage.setItem(k,v)}catch(e){}};
  const syn=window.speechSynthesis; if(!syn) return;
  const $=id=>document.getElementById(id), EN=()=>document.documentElement.lang==='en';
  const st={on:LS('ffv_on')!=='0',male:LS('ffv_male')==='1',teach:LS('ffv_teach')!=='0',last:{},lastAny:0,betas:[],ok:0,angOk:false,said:{},idle:0,step:1,dishK:null,q:[],an:null,hist:[]};
  const pick=a=>Array.isArray(a)?a[Math.floor(Math.random()*a.length)]:a;
  const fill=(s,v)=>String(s).replace(/\{(\w+)\}/g,(_,k)=>v&&v[k]!=null?v[k]:'');
  /* ---------- words ---------- */
  const COL={el:{red:'κόκκινο',orange:'πορτοκαλί',yellow:'κίτρινο',green:'πράσινο',teal:'τιρκουάζ',blue:'μπλε',purple:'μωβ',pink:'ροζ',brown:'καφέ',white:'λευκό',black:'μαύρο',grey:'γκρι',beige:'μπεζ'},
             en:{red:'red',orange:'orange',yellow:'yellow',green:'green',teal:'teal',blue:'blue',purple:'purple',pink:'pink',brown:'brown',white:'white',black:'black',grey:'grey',beige:'beige'}};
  const T={
   el:{
    welcome:'Καλωσόρισες στο Foodfoto Cam. Διάλεξε τι θα φωτογραφίσεις, και μετά πάτα «Άνοιξε την κάμερα».',
    welcomeShort:'Καλωσόρισες στο Foodfoto Cam.',
    start:'Γεια σου, είμαι ο φωτογράφος σου. Θα σου λέω τι βλέπω και τι να διορθώσεις. Πρώτα, βάλε το πιάτο κοντά σε παράθυρο, με το φως από το πλάι.',
    angNow:'Είσαι στις {a} μοίρες. Θέλουμε {t}.',
    up:['Σήκωσε λίγο το κινητό, να δει πιο πολύ από πάνω.','Λίγο πιο ψηλά.'], down:['Χαμήλωσε λίγο το κινητό, πιο κοντά στο ύψος του πιάτου.','Λίγο πιο χαμηλά.'],
    top:'Για αυτό το πιάτο θέλουμε κάτοψη. Κράτα το κινητό από πάνω, παράλληλα με το τραπέζι.',
    angOk:'Τέλεια, {a} μοίρες. Αυτή είναι η σωστή γωνία.',
    dark:'Είναι σκοτεινά. Φέρε το πιάτο πιο κοντά στο παράθυρο.', bright:'Το φως είναι πολύ δυνατό. Αν πέφτει ήλιος πάνω στο πιάτο, βρες σκιά ή βάλε μια λευκή κουρτίνα.',
    burn:'Κάποια σημεία καίγονται, γίνονται άσπρα χωρίς λεπτομέρεια. Μετακίνησε λίγο το πιάτο από το δυνατό φως.',
    deep:'Οι σκιές είναι πολύ μαύρες. Βάλε ένα λευκό χαρτί ή μια πετσέτα απέναντι από το παράθυρο, να γυρίσει φως.',
    flat:'Το φως είναι επίπεδο, χωρίς σκιές. Γύρισε το πιάτο ώστε το φως να έρχεται από το πλάι. Έτσι φαίνεται η υφή.',
    hard:'Η αντίθεση είναι πολύ δυνατή. Το φως είναι σκληρό, μαλάκωσέ το με μια κουρτίνα.',
    dirL:'Το φως έρχεται από αριστερά. Ωραία, το πλάγιο φως δείχνει την υφή.', dirR:'Το φως έρχεται από δεξιά. Ωραία, το πλάγιο φως δείχνει την υφή.',
    dirBack:'Το φως έρχεται από πίσω. Τέλειο για ποτά και ατμό, αλλά πρόσεξε να μη σκοτεινιάζει το μπροστά μέρος.',
    dirFront:'Το φως έρχεται από μπροστά, από πίσω σου. Αυτό κάνει το φαγητό επίπεδο. Γύρισε, ώστε το παράθυρο να είναι στο πλάι.',
    warm:'Το χρώμα είναι πολύ κίτρινο, πορτοκαλί. Μάλλον από λάμπες. Σβήσε τα φώτα του μαγαζιού και κράτα μόνο το φως της μέρας.',
    warmS:'Το χρώμα είναι λίγο ζεστό. Για φαγητό είναι συνήθως ωραίο, η αυτόματη διόρθωση θα το ισορροπήσει.',
    cool:'Το χρώμα είναι κρύο, μπλε. Μάλλον από σκιά ή συννεφιά. Πλησίασε στο φως, ή ζέστανέ το μετά με τη θερμοκρασία.',
    green:'Το φως έχει πράσινη απόχρωση. Μάλλον από λάμπες φθορίου. Σβήσε τες, γιατί κάνουν το φαγητό να φαίνεται άρρωστο.',
    magenta:'Το φως έχει ροζ μωβ απόχρωση. Μάλλον από LED λάμπες. Προτίμησε φως ημέρας.',
    neutral:'Το χρώμα είναι φυσικό, ισορροπημένο. Πολύ καλά.',
    dishCol:'Στο πιάτο βλέπω κυρίως {c}.', contrast:'Ωραία αντίθεση χρωμάτων, το πιάτο ξεχωρίζει.',
    dull:'Τα χρώματα του φαγητού είναι λίγο ξεθωριασμένα. Ένα πράσινο φύλλο, ντομάτα ή λεμόνι δίπλα θα δώσει ζωή.',
    allBrown:'Όλα είναι καφέ και μπεζ. Βάλε κάτι πράσινο, όπως μαϊντανό ή βασιλικό, για να ζωντανέψει.',
    sameBg:'Το πιάτο έχει σχεδόν το ίδιο χρώμα με το φόντο και δεν ξεχωρίζει. Δοκίμασε άλλο τραπέζι, ή άλλαξε φόντο μετά στη βελτίωση.',
    busy:'Το φόντο έχει πολλά πράγματα. Καθάρισε το τραπέζι γύρω από το πιάτο.',
    left:'Το πιάτο είναι πολύ αριστερά. Μετακίνησε το κινητό λίγο αριστερά.', right:'Το πιάτο είναι πολύ δεξιά. Μετακίνησε το κινητό λίγο δεξιά.',
    upF:'Το πιάτο είναι ψηλά στο κάδρο. Κατέβασε λίγο το κινητό.', downF:'Το πιάτο είναι χαμηλά στο κάδρο. Ανέβασε λίγο το κινητό.',
    shake:'Κράτα το κινητό σταθερά. Στήριξε τους αγκώνες στο σώμα σου ή στην καρέκλα.',
    ready:['Όλα είναι σωστά. Πάτα τη λήψη.','Τώρα. Πάτα τη λήψη.'],
    shot:'Ωραία λήψη. Η εφαρμογή κράτησε την πιο καθαρή από τέσσερις και ίσιωσε τον ορίζοντα. Μπορείς να τραβήξεις κι άλλη, ή να πας στη βελτίωση.',
    seeHead:'Να τι βλέπω.', seeLight:'Φως: {v}.', seeCol:'Χρώμα: {v}.', seeAng:'Γωνία: {a} μοίρες, ο στόχος είναι {t}.', seeOk:'Όλα καλά, μπορείς να τραβήξεις.',
    lvDark:'σκοτεινό', lvLow:'λίγο χαμηλό', lvGood:'καλό', lvHigh:'πολύ έντονο',
    cWarm:'ζεστό, κίτρινο', cCool:'κρύο, μπλε', cGreen:'πράσινη απόχρωση', cMag:'ροζ απόχρωση', cOk:'φυσικό',
    ready2:'Η φωτογραφία είναι έτοιμη. Να τι μπορείς να κάνεις τώρα.',
    step2:'Πρώτα, στο «Φως και χρώμα», πάτα «Αυτόματη διόρθωση». Διορθώνει φως και χρώμα με ένα πάτημα. Με το «Σύγκριση» βλέπεις πριν και μετά.',
    setups:'Αν θες γρήγορο αποτέλεσμα, άνοιξε τα «Έτοιμα setups». Σου δείχνει έξι εκδοχές με φόντο, φως και σκιά, και διαλέγεις.',
    bg:'Στο «Φόντο» αλλάζεις το τραπέζι: μάρμαρο, ξύλο, λινό ή στούντιο. Μετά πάτα «Με AI». Το AI κόβει το πιάτο πολύ πιο καθαρά, με ωραίες άκρες, και του βάζει φυσική σκιά.',
    aiTip:'Συμβουλή: για καλύτερο ξεφοντάρισμα, πάτα το κουμπί «Με AI, καλύτερο». Την πρώτη φορά κατεβάζει ένα μικρό μοντέλο, μετά δουλεύει αμέσως.',
    cut:'Αν το κόψιμο δεν είναι τέλειο, πάτα «Με AI», ή διόρθωσε τις άκρες με το πινέλο.',
    style:'Συμβουλή: όταν σου αρέσει ένα στυλ, πάτα «Αποθήκευση στυλ». Έτσι όλο το μενού βγαίνει ίδιο.',
    next3:'Όταν τελειώσεις, κατέβα στην εξαγωγή.',
    noMale:'Το κινητό σου δεν έχει αντρική ελληνική φωνή, γι αυτό χαμήλωσα τον τόνο. Στο iPhone, κατέβασε μια φωνή από τις Ρυθμίσεις, Προσβασιμότητα, Ομιλούμενο περιεχόμενο, Φωνές, Ελληνικά.',
    vMale:'Αντρική φωνή.', vFemale:'Γυναικεία φωνή.',
    step3:'Τελευταίο βήμα, η εξαγωγή. Τετράγωνο για μενού και social, τέσσερα προς πέντε για Instagram, φαρδύ για εξώφυλλο. Μπορείς να βάλεις και το λογότυπό σου.',
    menu:'Όταν φωτογραφίσεις όλα τα πιάτα, φτιάξε μενού σε PDF ή με QR κωδικό μέσα από την εφαρμογή.',
    dishSel:'Διάλεξες {n}. {tips}',
    lessons:['Μάθημα: το φως από το πλάι δείχνει την υφή. Το φως από πάνω κάνει το φαγητό επίπεδο.','Μάθημα: σκούπισε σταγόνες και ψίχουλα από το χείλος του πιάτου.',
      'Μάθημα: λίγος ατμός ή μια σταγόνα λάδι κάνουν το φαγητό να δείχνει φρέσκο.','Μάθημα: λίγα πράγματα στο κάδρο. Ένα πιάτο και το πολύ δύο συνοδευτικά.',
      'Μάθημα: γύρισε το πιάτο ώστε η πιο ωραία πλευρά να κοιτάει την κάμερα.','Μάθημα: χωρίς φλας. Κάνει το φαγητό να γυαλίζει άσχημα.',
      'Μάθημα: τα αντίθετα χρώματα, όπως κόκκινο με πράσινο, κάνουν το πιάτο να ξεχωρίζει.','Μάθημα: σερβίρισε λίγο λιγότερο φαγητό. Στη φωτογραφία δείχνει πιο κομψό.',
      'Μάθημα: για κάτοψη, γέμισε το κάδρο. Για πλάγια λήψη, άφησε χώρο πάνω για κείμενο.','Μάθημα: το ζουμ δύο φορές ισιώνει τις γραμμές και κάνει το πιάτο πιο φυσικό.'],
    on:'Η φωνή είναι ανοιχτή.', teachOn:'Λειτουργία δασκάλου. Θα σου λέω περισσότερα.', teachOff:'Θα μιλάω μόνο για διορθώσεις.'
   },
   en:{
    welcome:'Welcome to Foodfoto Cam. Pick what you\u2019re shooting, then tap Open camera.',
    welcomeShort:'Welcome to Foodfoto Cam.',
    start:'Hi, I\u2019m your photographer. I\u2019ll tell you what I see and what to fix. First, put the dish near a window, with light from the side.',
    angNow:'You are at {a} degrees. We want {t}.',
    up:['Tilt the phone up a little, to see more from above.','A little higher.'], down:['Lower the phone a little, closer to plate height.','A little lower.'],
    top:'This dish wants a top-down shot. Hold the phone flat above the table.', angOk:'Perfect, {a} degrees. That\u2019s the right angle.',
    dark:'It\u2019s dark. Bring the dish closer to the window.', bright:'The light is very strong. If the sun hits the dish, find shade or use a white curtain.',
    burn:'Some spots are burning out to pure white. Move the dish a little away from the strong light.',
    deep:'The shadows are very black. Put a white paper or napkin opposite the window to bounce light back.',
    flat:'The light is flat, with no shadows. Turn the dish so the light comes from the side. That shows texture.',
    hard:'The contrast is very strong. The light is hard; soften it with a curtain.',
    dirL:'Light is coming from the left. Good, side light shows texture.', dirR:'Light is coming from the right. Good, side light shows texture.',
    dirBack:'Light is coming from behind. Great for drinks and steam, but watch that the front doesn\u2019t go dark.',
    dirFront:'Light is coming from the front, from behind you. That makes food flat. Turn so the window is at the side.',
    warm:'The colour is very yellow-orange, probably from lamps. Switch off the room lights and keep only daylight.',
    warmS:'The colour is a little warm. That usually suits food; Auto fix will balance it.',
    cool:'The colour is cold and blue, probably shade or clouds. Move closer to the light, or warm it later with Temperature.',
    green:'The light has a green tint, probably fluorescent tubes. Switch them off; they make food look sick.',
    magenta:'The light has a pink-purple tint, probably LED lamps. Prefer daylight.', neutral:'The colour is natural and balanced. Very good.',
    dishCol:'On the plate I mostly see {c}.', contrast:'Nice colour contrast, the dish stands out.',
    dull:'The food\u2019s colours look a bit dull. A green leaf, a tomato or a lemon next to it will add life.',
    allBrown:'Everything is brown and beige. Add something green, like parsley or basil, to bring it to life.',
    sameBg:'The dish is almost the same colour as the background and doesn\u2019t stand out. Try another table, or change the background later.',
    busy:'The background is busy. Clear the table around the dish.',
    left:'The dish is too far left. Move the phone a little left.', right:'The dish is too far right. Move the phone a little right.',
    upF:'The dish is high in the frame. Lower the phone a little.', downF:'The dish is low in the frame. Raise the phone a little.',
    shake:'Hold the phone steady. Rest your elbows on your body or a chair.', ready:['Everything looks right. Take the shot.','Now. Take the shot.'],
    shot:'Nice shot. The app kept the sharpest of four frames and levelled the horizon. Take another, or go on to Improve.',
    seeHead:'Here\u2019s what I see.', seeLight:'Light: {v}.', seeCol:'Colour: {v}.', seeAng:'Angle: {a} degrees, the target is {t}.', seeOk:'All good, you can shoot.',
    lvDark:'dark', lvLow:'a little low', lvGood:'good', lvHigh:'very strong',
    cWarm:'warm, yellow', cCool:'cold, blue', cGreen:'green tint', cMag:'pink tint', cOk:'natural',
    ready2:'Your photo is ready. Here\u2019s what you can do now.',
    step2:'First, in Light and colour, tap Auto fix. It corrects light and colour in one tap. Compare shows before and after.',
    setups:'For a quick result, open Ready setups. It shows six versions with background, light and shadow, and you pick one.',
    bg:'In Background you change the table: marble, wood, linen or studio. Then tap With AI. The AI cuts out the plate much more cleanly and adds a natural shadow.',
    aiTip:'Tip: for a cleaner cut-out, tap With AI, better. The first time it downloads a small model, then it works instantly.',
    cut:'If the cut-out isn\u2019t perfect, tap With AI, or fix the edges with the brush.',
    next3:'When you\u2019re done, scroll down to Export.',
    noMale:'Your phone has no male voice for this language, so I lowered the pitch. On iPhone, download one in Settings, Accessibility, Spoken Content, Voices.',
    vMale:'Male voice.', vFemale:'Female voice.',
    style:'Tip: when you like a look, tap Save style, so the whole menu matches.',
    step3:'Last step, export. Square for menus and social, four by five for Instagram, wide for a cover. You can add your logo too.',
    menu:'When all dishes are done, build a menu as a PDF or a QR code inside the app.', dishSel:'You picked {n}. {tips}',
    lessons:['Lesson: side light shows texture. Light from above makes food flat.','Lesson: wipe drips and crumbs off the plate rim.',
      'Lesson: a little steam or a drop of oil makes food look fresh.','Lesson: keep the frame simple. One dish and two props at most.',
      'Lesson: turn the plate so its best side faces the camera.','Lesson: no flash. It makes food look greasy.',
      'Lesson: opposite colours, like red with green, make a dish stand out.','Lesson: serve a little less food. It looks more elegant in a photo.',
      'Lesson: for top-down, fill the frame. For side shots, leave space above for text.','Lesson: two-times zoom straightens lines and makes the dish look natural.'],
    on:'Voice is on.', teachOn:'Teacher mode. I\u2019ll tell you more.', teachOff:'I\u2019ll only speak about corrections.'
   }};
  const EN_DISH={pasta:['pasta or salad','Hold the phone at 45 degrees, like sitting at the table. Side light from a window.'],
    pizza:['pizza or tart','Shoot from directly above, phone parallel to the table. Fill most of the frame.'],
    burger:['burger or sandwich','Shoot from the side at plate height, so the layers show.'],
    drink:['a drink','Shoot at glass height, with light from behind so the drink glows. Clean glass, no fingerprints.'],
    coffee:['coffee','Shoot a little from above, so the crema or latte art shows.'],
    plate:['dish of the day','About 45 degrees, side light, no flash, wipe the rim.'],
    jar:['a jar','Straight on, at label height.'],bottle:['a bottle','Straight on, at the middle of the bottle.'],box:['a box','Slightly from above, so the front and top show.']};
  const tx=(k,v)=>fill(pick(T[EN()?'en':'el'][k]),v);
  /* ---------- speaking ---------- */
  /* male / female: picks a matching voice if the phone has one; otherwise lowers the pitch of the voice it has */
  const MALE=/\b(nikos|nikolaos|giorgos|kostas|dimitris|male|man|daniel|alex|fred|aaron|arthur|gordon|rishi|tom|oliver|james|reed|ralph|eddy|grandpa|rocko)\b|-[a-z]{2}-[a-z]+-(d|b)\b/i;
  const FEMALE=/\b(melina|female|woman|samantha|karen|moira|tessa|serena|kate|martha|flo|grandma|shelley|sandy)\b/i;
  function voiceFor(){const vs=syn.getVoices(),w=EN()?/^en/i:/^el/i,mine=vs.filter(v=>w.test(v.lang));
    const good=a=>a.find(v=>/premium|enhanced|natural/i.test(v.name))||a[0]||null;
    if(st.male){const m=mine.filter(v=>MALE.test(v.name)&&!FEMALE.test(v.name));if(m.length)return{v:good(m),pitch:1}
      return{v:good(mine.filter(v=>!FEMALE.test(v.name)))||good(mine),pitch:.72,fake:true}}
    const f=mine.filter(v=>!MALE.test(v.name));return{v:good(f)||good(mine),pitch:1}}
  function speak(text,interrupt){st.lastAny=Date.now();st.idle=0;const u=new SpeechSynthesisUtterance(text);u.lang=EN()?'en-US':'el-GR';const c=voiceFor();if(c.v)u.voice=c.v;u.pitch=c.pitch;u.rate=1.02;
    try{if(interrupt)syn.cancel();syn.speak(u)}catch(e){}}
  /* urgent = interrupts after a short gap; teach = queued, never cuts anyone off */
  function say(key,text,o={}){const cool=o.cool==null?8000:o.cool;
    if(!st.on&&!o.force)return; if(o.teach&&!st.teach&&!o.force)return; if(o.once&&st.said[key])return;
    const now=Date.now(); if(!o.force&&now-(st.last[key]||0)<cool)return; st.last[key]=now; if(o.once)st.said[key]=1;
    if(o.teach&&!o.force){if(!st.q.includes(text))st.q.push(text);return}
    if(!o.force&&(now-st.lastAny<2600||syn.speaking))return; speak(text,!!o.force)}
  setInterval(()=>{if(st.q.length&&!syn.speaking&&Date.now()-st.lastAny>1500)speak(st.q.shift(),false)},500);
  /* ---------- buttons: middle of the camera view, between Light and Colour ---------- */
  const css=document.createElement('style');css.textContent=`#ffv{position:absolute;top:0;left:50%;transform:translateX(-50%);display:flex;gap:2px;z-index:2}#pLight,#pCol{max-width:30%!important;font-size:12px}
  #ffv button{border:0;border-radius:999px;background:rgba(0,0,0,.62);color:#fff;font-size:14px;line-height:1;padding:6px 5px;cursor:pointer}
  #ffv button[aria-pressed="true"]{background:#c9a24a;color:#0f0e0d}#ffv button[hidden]{display:none}
  #ffvSee{position:absolute;top:40px;left:50%;transform:translateX(-50%);z-index:2;border:0;border-radius:999px;background:rgba(0,0,0,.62);color:#fff;font-size:30px;line-height:1;padding:8px 12px;cursor:pointer;box-shadow:0 0 0 2px rgba(201,162,74,.75)}
  #ffvSee[hidden]{display:none}#ffvSee span{display:inline-block;animation:ffvBlink 4.5s infinite;transform-origin:50% 55%}
  @keyframes ffvBlink{0%,90%,100%{transform:scaleY(1)}93%{transform:scaleY(.08)}96%{transform:scaleY(1)}97.5%{transform:scaleY(.08)}}
  @media (prefers-reduced-motion:reduce){#ffvSee span{animation:none}}`;document.head.appendChild(css);
  function ui(){const hud=$('hud');if(!hud||$('ffv'))return;const d=document.createElement('div');d.id='ffv';
    d.innerHTML='<button id="ffvOn"></button><button id="ffvTeach">🎓</button><button id="ffvSex"></button>';
    const col=$('pCol');hud.insertBefore(d,col||null);
    const eye=document.createElement('button');eye.id='ffvSee';eye.innerHTML='<span>👁</span>';hud.insertBefore(eye,col||null);label();
    $('ffvOn').onclick=()=>{st.on=!st.on;SS('ffv_on',st.on?'1':'0');label();if(st.on)say('on',tx('on'),{force:true});else{st.q=[];syn.cancel()}};
    $('ffvTeach').onclick=()=>{st.teach=!st.teach;SS('ffv_teach',st.teach?'1':'0');label();st.q=[];say('tm',tx(st.teach?'teachOn':'teachOff'),{force:true})};
    $('ffvSee').onclick=()=>{st.q=[];speak(report(),true)};
    $('ffvSex').onclick=()=>{st.male=!st.male;SS('ffv_male',st.male?'1':'0');label();st.q=[];const c=voiceFor();
      speak(tx(st.male?'vMale':'vFemale')+(st.male&&c.fake&&!st.said.noMale?' '+tx('noMale'):''),true);if(st.male&&c.fake)st.said.noMale=1};
    new MutationObserver(label).observe(document.documentElement,{attributes:true,attributeFilter:['lang']})}
  function label(){const a=$('ffvOn');if(!a)return;const en=EN();a.textContent=st.on?'🔊':'🔇';a.setAttribute('aria-pressed',st.on);a.setAttribute('aria-label',en?'Voice':'Φωνή');a.title=en?'Voice on/off':'Φωνή ανοιχτή/κλειστή';
    const b=$('ffvTeach');b.setAttribute('aria-pressed',st.teach);b.hidden=!st.on;b.title=en?'Teacher: steps, features, lessons':'Δάσκαλος: βήματα, δυνατότητες, μαθήματα';b.setAttribute('aria-label',b.title);
    const m=$('ffvSex');m.textContent=st.male?'👨':'👩';m.hidden=!st.on;m.title=en?'Male / female voice':'Αντρική / γυναικεία φωνή';m.setAttribute('aria-label',m.title);
    const c=$('ffvSee');c.hidden=!st.on;c.title=en?'What do you see? (full reading)':'Τι βλέπεις; (πλήρης ανάγνωση)';c.setAttribute('aria-label',c.title)}
  /* iPhone: speech must start inside a tap */
  const unlock=()=>{try{const u=new SpeechSynthesisUtterance(' ');u.volume=0;syn.speak(u)}catch(e){}};
  ui();
  /* welcome: phones only allow speech after a tap, so it is said on the first tap of the visit */
  const SSG=k=>{try{return sessionStorage.getItem(k)}catch(e){return null}},SSS=k=>{try{sessionStorage.setItem(k,'1')}catch(e){}};
  let welcomed=SSG('ffv_welcome')==='1';
  document.addEventListener('pointerdown',e=>{if(welcomed||!st.on)return;if(e.target.closest('#camBtn,#ffv,#ffvSee'))return;
    welcomed=true;SSS('ffv_welcome');unlock();setTimeout(()=>speak(tx('welcome'),true),150)},true);
  const cam=$('camBtn');if(cam)cam.addEventListener('click',()=>{unlock();ui();st.ok=0;st.angOk=false;st.hist=[];
    const w=welcomed?'':tx('welcomeShort')+' ';welcomed=true;SSS('ffv_welcome');
    setTimeout(()=>{if(st.on){speak(w+tx('start'),true);setTimeout(dishTips,6000)}},1600)},true);
  const sh=$('shutter');if(sh)sh.addEventListener('click',()=>setTimeout(()=>say('shot',tx('shot'),{cool:0,teach:true}),700));
  function dishTips(){let d;try{d=S.dish}catch(e){return}if(!d)return;st.dishK=d.k;
    if(EN()){const e=EN_DISH[d.k]||['this dish',''];say('dish',tx('dishSel',{n:e[0],tips:e[1]}),{cool:0,teach:true})}
    else say('dish',tx('dishSel',{n:d.n.replace(' / ',' ή '),tips:(d.l||[]).join('. ')}),{cool:0,teach:true})}
  const dishes=$('dishes');if(dishes)dishes.addEventListener('click',e=>{if(!e.target.closest('.chip'))return;unlock();setTimeout(()=>{if($('hud')&&!$('hud').hidden)dishTips()},200)});
  /* ---------- steps 2 and 3 ---------- */
  /* a new photo is ready (the app moves to step 2/3): tell what can be done now */
  let lastPhoto=0;
  function afterPhoto(){if(!st.on||Date.now()-lastPhoto<20000)return;lastPhoto=Date.now();st.q=[];
    const first=!st.said.afterFull;st.said.afterFull=1;
    const keys=first||st.teach?['ready2','step2','setups','bg','aiTip','next3']:['ready2','step2','aiTip'];
    setTimeout(()=>{speak(tx(keys[0]),true);keys.slice(1).forEach(k=>st.q.push(tx(k)));if(st.teach){st.q.push(tx('style'));st.q.push(tx('step3'))}},1200)}
  const stepObs=()=>{const s3=$('st3'),s2=$('st2');const n=s3&&s3.classList.contains('on')?3:s2&&s2.classList.contains('on')?2:1;
    if(n!==st.step){const was=st.step;st.step=n;if(n>=2&&was<2)afterPhoto()}};
  ['st2','st3'].forEach(id=>{const el=$(id);if(el)new MutationObserver(stepObs).observe(el,{attributes:true,attributeFilter:['class']})});
  /* a second photo keeps the steps at 3, so also watch the result canvas being redrawn after a shot or a file */
  ['fCam','fLib','fMulti'].forEach(id=>{const el=$(id);if(el)el.addEventListener('change',()=>{st.step=1;setTimeout(stepObs,1500)})});
  if(sh)sh.addEventListener('click',()=>{st.step=1;setTimeout(stepObs,3000)});
  document.addEventListener('click',e=>{const t=e.target.closest('button,summary,.chip');if(!t)return;const id=(t.id||'')+' '+((t.closest('[id]')||{}).id||'');
    if(/aBg|bgSug|pCut/.test(id))say('cut',tx('cut'),{teach:true,once:true});
    if(/aExp|ratios|fLogo/.test(id))say('menu',tx('menu'),{teach:true,once:true})},true);
  /* ---------- reading the picture ---------- */
  const W=48,H=36,cv=document.createElement('canvas');cv.width=W;cv.height=H;const cx=cv.getContext('2d',{willReadFrequently:true});
  function hueName(h,s,l){if(l>.88&&s<.18)return'white';if(l<.12)return'black';if(s<.16)return l>.6?'beige':'grey';
    if((h<35||h>=345)&&l<.42&&s<.6)return'brown';if(h>=20&&h<45&&l<.5)return'brown';if(h>=30&&h<55&&s<.35)return'beige';
    if(h<15||h>=345)return'red';if(h<40)return'orange';if(h<68)return'yellow';if(h<165)return'green';if(h<195)return'teal';if(h<255)return'blue';if(h<300)return'purple';return'pink'}
  function analyse(){const v=$('vid');if(!v||v.readyState<2)return null;try{cx.drawImage(v,0,0,W,H)}catch(e){return null}
    const p=cx.getImageData(0,0,W,H).data;let n=W*H,sl=0,sl2=0,R=0,G=0,B=0,clip=0,deep=0,lL=0,rL=0,tL=0,bL=0,cS=0,eS=0,cx_=0,cy_=0,wS=0,edge=0,cl=0,el=0,ce=0;const hues={},bgh={};
    const lum=i=>(.299*p[i]+.587*p[i+1]+.114*p[i+2])/255;
    for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=(y*W+x)*4,r=p[i]/255,g=p[i+1]/255,b=p[i+2]/255,l=.299*r+.587*g+.114*b;
      sl+=l;sl2+=l*l;R+=r;G+=g;B+=b;if(l>.96)clip++;if(l<.04)deep++;
      if(x<W/2)lL+=l;else rL+=l; if(y<H/2)tL+=l;else bL+=l;
      const mx=Math.max(r,g,b),mn=Math.min(r,g,b),L2=(mx+mn)/2,S=mx===mn?0:(mx-mn)/(1-Math.abs(2*L2-1)||1);let h=0;
      if(mx!==mn){h=mx===r?((g-b)/(mx-mn))%6:mx===g?(b-r)/(mx-mn)+2:(r-g)/(mx-mn)+4;h=(h*60+360)%360}
      const inC=x>W*.25&&x<W*.75&&y>H*.22&&y<H*.78,nm=hueName(h,S,L2);
      if(inC){cS+=S;ce++;cl+=l;hues[nm]=(hues[nm]||0)+1}else{eS+=S;el+=l;bgh[nm]=(bgh[nm]||0)+1}
      const w=S*S+.0001;cx_+=x*w;cy_+=y*w;wS+=w;
      if(x>0&&y>0&&!inC){edge+=Math.abs(l-lum(i-4))+Math.abs(l-lum(i-W*4))}}
    const mean=sl/n,sd=Math.sqrt(Math.max(0,sl2/n-mean*mean));R/=n;G/=n;B/=n;
    const top=Object.entries(hues).sort((a,b)=>b[1]-a[1]).filter(e=>e[1]>ce*.12).map(e=>e[0]).slice(0,3);
    const bgTop=Object.entries(bgh).sort((a,b)=>b[1]-a[1])[0];
    return{mean,sd,cast:R-B,tint:G-(R+B)/2,clip:clip/n,deep:deep/n,lr:(lL-rL)/(n/2),tb:(tL-bL)/(n/2),satC:cS/ce,satE:eS/(n-ce),
      lumC:cl/ce,lumE:el/(n-ce),offX:wS?cx_/wS/W-.5:0,offY:wS?cy_/wS/H-.5:0,busy:edge/(n-ce),top,bg:bgTop?bgTop[0]:null}}
  /* smoothed reading over the last ~3 s, so the voice doesn't jump */
  function smooth(a){st.hist.push(a);if(st.hist.length>4)st.hist.shift();const o={};
    for(const k in a){if(typeof a[k]==='number')o[k]=st.hist.reduce((s,h)=>s+h[k],0)/st.hist.length;else o[k]=a[k]}return o}
  const cName=list=>{const c=COL[EN()?'en':'el'],w=list.map(k=>c[k]);return w.length>1?w.slice(0,-1).join(', ')+(EN()?' and ':' και ')+w[w.length-1]:w[0]||''};
  const lvl=a=>a.mean<.26?'lvDark':a.mean<.38?'lvLow':a.mean>.8?'lvHigh':'lvGood';
  const castK=a=>a.tint>.05?'cGreen':a.tint<-.06&&a.cast>-.02?'cMag':a.cast>.12?'cWarm':a.cast<-.07?'cCool':'cOk';
  function report(){const a=st.an,parts=[tx('seeHead')];if(!a)return parts.concat(tx('dark')).join(' ');
    parts.push(tx('seeLight',{v:tx(lvl(a))}));parts.push(tx('seeCol',{v:tx(castK(a))}));
    if(a.top.length)parts.push(tx('dishCol',{c:cName(a.top)}));
    try{if(S.beta!=null){const ang=Math.max(0,Math.round(90-Math.abs(S.beta)));parts.push(tx('seeAng',{a:ang,t:S.dish.ang}))}}catch(e){}
    const fix=advice(a);parts.push(fix.length?fix[0][1]:tx('seeOk'));return parts.join(' ')}
  /* list of [key,text,priority]; lower priority = more urgent */
  function advice(a){const out=[],add=(k,p,v)=>out.push([k,tx(k,v),p]);
    if(a.mean<.26)add('dark',1);else if(a.mean>.8)add('bright',1);
    if(a.clip>.08)add('burn',2);if(a.deep>.18&&a.mean>.25)add('deep',4);
    if(a.tint>.05)add('green',2);else if(a.tint<-.06&&a.cast>-.02)add('magenta',3);else if(a.cast>.13)add('warm',2);else if(a.cast<-.08)add('cool',3);
    if(a.sd<.09&&a.mean>.3)add('flat',5);else if(a.sd>.3)add('hard',5);
    if(Math.abs(a.offX)>.14)add(a.offX<0?'left':'right',3);else if(Math.abs(a.offY)>.16)add(a.offY<0?'upF':'downF',4);
    if(a.busy>.24)add('busy',6);
    if(a.satC<.12&&a.mean>.3)add(a.top.every(c=>/brown|beige|white|grey/.test(c))?'allBrown':'dull',6);
    else if(Math.abs(a.satC-a.satE)<.04&&Math.abs(a.lumC-a.lumE)<.05)add('sameBg',6);
    return out.sort((x,y)=>x[2]-y[2])}
  /* things the teacher says once per camera session, when the picture is steady */
  function observe(a){const lr=a.lr,tb=a.tb;
    if(Math.abs(lr)>.08)say(lr>0?'dirL':'dirR',tx(lr>0?'dirL':'dirR'),{teach:true,cool:60000});
    else if(tb>.1)say('dirBack',tx('dirBack'),{teach:true,cool:60000});
    else if(tb<-.1&&a.sd<.14)say('dirFront',tx('dirFront'),{teach:true,cool:60000});
    if(a.top.length)say('dishCol',tx('dishCol',{c:cName(a.top)}),{teach:true,cool:45000});
    const k=castK(a);if(k==='cOk')say('neutral',tx('neutral'),{teach:true,cool:90000});else if(k==='cWarm'&&a.cast<=.13)say('warmS',tx('warmS'),{teach:true,cool:90000});
    const t=a.top;if(t.includes('red')&&t.includes('green')||t.includes('orange')&&t.includes('blue')||t.includes('yellow')&&t.includes('purple'))say('contrast',tx('contrast'),{teach:true,cool:90000})}
  /* ---------- the live loop ---------- */
  setInterval(()=>{const hud=$('hud');if(!st.on||!hud||hud.hidden)return;let S_;try{S_=S}catch(e){return}
    try{if(S_.dish&&st.dishK!==null&&S_.dish.k!==st.dishK)dishTips()}catch(e){}
    const b=S_.beta;if(b!=null){st.betas.push(b);if(st.betas.length>6)st.betas.shift()}
    const shake=st.betas.length>=5&&Math.max(...st.betas)-Math.min(...st.betas)>7;
    const raw=analyse();const a=raw?smooth(raw):null;st.an=a;let good=true;
    const target=S_.dish?S_.dish.ang:null;
    if(b!=null&&target!=null){const ang=Math.max(0,Math.round(90-Math.abs(b))),diff=ang-target;
      if(Math.abs(diff)>=8){good=false;st.angOk=false;st.ok=0;
        if(target>=80&&ang<70)say('top',tx('top'),{cool:10000});
        else{say(diff>0?'down':'up',tx(diff>0?'down':'up'),{cool:6000});if(st.teach)say('angNow',tx('angNow',{a:ang,t:target}),{cool:12000})}}
      else if(!st.angOk){st.angOk=true;say('angOk',tx('angOk',{a:ang}),{cool:9000})}}
    if(shake){say('shake',tx('shake'),{cool:9000});good=false}
    if(a&&st.hist.length>=3){const fx=advice(a);
      if(fx.length){const [k,t,p]=fx[0];if(p<=3)good=false;say(k,t,{cool:p<=2?14000:22000,teach:p>=5})}
      if(st.teach)observe(a)}
    if(good){st.ok++;if(st.ok===4)say('ready',tx('ready'),{cool:10000})}else st.ok=0;
    st.idle+=.7;if(st.teach&&st.idle>18&&!syn.speaking&&!st.q.length){st.idle=0;say('lesson',tx('lessons'),{cool:15000,teach:true})}
  },700);
})();
