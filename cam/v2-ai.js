/* Foodfoto Cam · AI Studio (v2.41, test) — by Lambros Kazan
   The dish photo + a scene description go to Gemini (Nano Banana). "Exact dish" puts the real
   cut-out dish back on top, so the food itself never changes. "Keep this setup" saves a result
   as a reference: the next dishes are made in the same scene, light and props.
   TEST MODE: visible only with ?ai in the address (or after it was turned on once on this phone);
   the Gemini key is the owner's own and is kept only in this browser. */
(function () {
  const $ = id => document.getElementById(id);
  const WORKER = 'https://foodfoto-ai.lamproukosk.workers.dev';
  const LS = { tok: 'ffcam_ai_tok', key: 'ffcam_gkey', on: 'ffcam_ai', sets: 'ffcam_ai_setups', n: 'ffcam_ai_count', model: 'ffcam_ai_model' };
  const get = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch (e) {} };
  if (/[?&]ai\b/.test(location.search)) put(LS.on, '1');
  if (/[?&]noai\b/.test(location.search)) put(LS.on, null);
  if (get(LS.on) !== '1') return;

  /* v2.44: follows the app language (i18n.js: FFI18N.lang, saved 'ffcam_lang', default English) */
  const EN = ((window.FFI18N && window.FFI18N.lang) || get('ffcam_lang') || (window.FF_LANG_DEFAULT === 'en' ? 'en' : 'el')) === 'en';
  const t = (el, en) => EN ? en : el;
  const PRICE = { 'gemini-nano-banana-2.1': 0.05, 'gemini-3.1-flash-image-preview': 0.067, 'gemini-3-pro-image': 0.134 };
  const MODELS = Object.keys(PRICE);
  const READY = [
    [t('Κουζίνα σεφ', 'Chef’s kitchen'), 'professional restaurant kitchen counter of brushed stainless steel, chef knife and fresh herbs nearby, warm practical lights blurred in the background, soft window light from the left'],
    [t('Fine dining μαύρο', 'Fine dining black'), 'fine dining, dark slate table, black background, one soft key light from the side, deep shadows, elegant silverware, low key, dramatic and minimal'],
    [t('Ταβέρνα ξύλο', 'Taverna wood'), 'rustic Greek taverna, old weathered wooden table, linen napkin, olive oil bottle and bread nearby, warm afternoon sunlight'],
    [t('Μάρμαρο φωτεινό', 'Bright marble'), 'bright white Carrara marble table, airy natural daylight, light and fresh, minimal props, clean editorial look'],
    [t('Low key καλλιτεχνικό', 'Low key fine art'), 'fine-art low key food photography, black backdrop, single soft light from above-left, rich textures, painterly chiaroscuro mood like an old master still life'],
    [t('Θάλασσα', 'By the sea'), 'table by the sea in Greece, white and blue, bright summer light, sea softly visible in the background']
  ];
  const ASPECTS = [['1:1', 1], ['4:5', .8], ['5:4', 1.25], ['3:4', .75], ['4:3', 4 / 3], ['2:3', 2 / 3], ['3:2', 1.5], ['9:16', 9 / 16], ['16:9', 16 / 9]];
  const FMTS = [['photo', t('Όπως η φωτό', 'As photo'), null], ['4:5', 'Post 4:5', .8], ['9:16', 'Story / Reel 9:16', 9 / 16], ['1:1', t('Τετράγωνο', 'Square'), 1]];
  const st = { credits: null, fmt: 'photo', mode: 'exact', results: [], pick: -1, setup: null, busy: false, cut: null, real: 100 };
  const sets = () => { try { return JSON.parse(get(LS.sets) || '[]') } catch (e) { return [] } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- UI ---------- */
  const box = document.createElement('div'); box.id = 'xsBox';
  box.style.cssText = 'margin:22px 0 8px;padding:14px;border:1px solid #c9a86a;border-radius:14px;background:rgba(201,168,106,.06)';
  box.innerHTML = `
  <h3 style="font-size:18px;margin:0 0 4px">✨ AI Studio <small style="font-size:11px;opacity:.7">${t('δοκιμή · μόνο για σένα', 'test · only for you')}</small></h3>
  <p class="note" style="text-align:left;margin:0 0 10px">${t('Το πιάτο σου σε σκηνή που περιγράφεις. Κράτα ένα αποτέλεσμα που σου αρέσει ως <b>setup</b> και τα επόμενα πιάτα βγαίνουν στο ίδιο στήσιμο.', 'Your dish in a scene you describe. Keep a result you like as a <b>setup</b> and your next dishes come out in the same set-up.')}</p>
  <div id="xsKeyRow" class="row" style="gap:6px;flex-wrap:wrap"></div>
  <div class="chips" id="xsMode" style="margin-top:8px"></div>
  <p class="note" id="xsModeTxt" style="text-align:left;margin:4px 0 8px"></p>
  <div class="chips" id="xsFmt" style="margin-top:6px"></div>
  <div id="xsSetups"></div>
  <div class="chips" id="xsReady" style="margin-top:6px"></div>
  <textarea id="xsPrompt" rows="3" style="width:100%;box-sizing:border-box;margin-top:8px;border-radius:10px;padding:8px;font:inherit" placeholder="${t('Γράψε τη σκηνή, π.χ. επαγγελματικό τραπέζι κουζίνας, ανοξείδωτο, χαμηλό φως, ατμός…', 'Describe the scene, e.g. professional kitchen counter, stainless steel, low light, steam…')}"></textarea>
  <div class="row" style="justify-content:center;gap:8px;margin-top:8px">
    <button class="btnR" id="xsGo">${t('✨ Φτιάξε 2 προτάσεις', '✨ Make 2 options')}</button>
    <select id="xsModel" style="border-radius:10px;padding:6px"></select>
  </div>
  <p class="note" id="xsSt" aria-live="polite" style="text-align:left"></p>
  <div id="xsRes" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"></div>
  <div id="xsAfter" hidden style="margin-top:10px">
    <div class="sl" id="xsRealRow"><label for="r_aireal">${t('Αληθινό πιάτο', 'Real dish')}</label><input type="range" id="r_aireal" min="0" max="100" value="100"><output id="o_aireal">100%</output></div>
    <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap">
      <button class="btnR" id="xsUse">${t('Χρήση ως τελική', 'Use as final')}</button>
      <button id="xsKeep">${t('⭐ Κράτα αυτό το setup', '⭐ Keep this setup')}</button>
      <button id="xsSave">${t('Αποθήκευση', 'Save')}</button>
    </div>
  </div>
  <p class="note" id="xsCost" style="text-align:right;font-size:11px;opacity:.7;margin-top:8px"></p>`;
  /* its own section, just before «Εξαγωγή» */
  const exp = $('aExp'); if (!exp) return;
  const acc = document.createElement('details'); acc.className = 'acc'; acc.name = 'acc'; acc.id = 'xsAI';
  acc.innerHTML = '<summary>✨ AI Studio</summary>'; box.style.margin = '6px 0 8px'; acc.appendChild(box);
  exp.parentNode.insertBefore(acc, exp);

  /* v2.45: customers use credits through the Foodfoto server (the Gemini key stays hidden there);
     the owner can still use his own key for tests */
  const tok = () => get(LS.tok), own = () => get(LS.key);
  async function balance() {
    if (!tok()) return; try { const r = await fetch(WORKER + '/ai/balance?token=' + encodeURIComponent(tok())); const j = await r.json(); if (r.ok) { st.credits = j.credits; keyUi() } else if (r.status === 404) { put(LS.tok, null); keyUi() } } catch (e) {}
  }
  function keyUi() {
    const R = $('xsKeyRow');
    if (own()) {
      R.innerHTML = `<span class="note" style="margin:0">${t('🔑 Δικό σου κλειδί Gemini (δοκιμή)', '🔑 Your own Gemini key (test)')}</span><button id="xsKeyX" style="font-size:12px">${t('Αφαίρεση', 'Remove')}</button>`;
      $('xsKeyX').onclick = () => { put(LS.key, null); keyUi() }; return;
    }
    if (tok()) {
      R.innerHTML = `<span class="note" style="margin:0">✨ <b>${st.credits == null ? '…' : st.credits}</b> ${t('εικόνες AI διαθέσιμες', 'AI images left')}</span><button id="xsTokX" style="font-size:12px">${t('Αποσύνδεση', 'Sign out')}</button>`;
      $('xsTokX').onclick = () => { if (confirm(t('Να αποσυνδεθεί αυτή η συσκευή; Κράτα τον κωδικό σου για να ξαναμπείς.', 'Sign this device out? Keep your code to sign in again.'))) { put(LS.tok, null); st.credits = null; keyUi() } };
      if (st.credits == null) balance(); return;
    }
    R.innerHTML = `<div style="width:100%"><p class="note" style="text-align:left;margin:0 0 6px">${t('🎁 <b>20 δωρεάν εικόνες AI</b> — γράψε το email σου:', '🎁 <b>20 free AI images</b> — enter your email:')}</p>
      <div class="row" style="gap:6px;margin:0"><input id="xsMail" type="email" autocomplete="email" placeholder="email" style="flex:1;min-width:180px;border-radius:10px;padding:8px"><button class="btnR" id="xsTrial">${t('Ξεκίνα', 'Start')}</button></div>
      <p class="note" style="text-align:left;margin:6px 0 0;font-size:12px"><a href="#" id="xsHaveTok" style="color:inherit">${t('Έχω κωδικό', 'I have a code')}</a> · <a href="#" id="xsHaveKey" style="color:inherit;opacity:.6">${t('Έχω δικό μου κλειδί Gemini', 'I have my own Gemini key')}</a></p></div>`;
    $('xsTrial').onclick = async () => {
      const m = $('xsMail').value.trim(); if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m)) { $('xsSt').textContent = t('Γράψε ένα σωστό email.', 'Enter a valid email.'); return }
      const btn = $('xsTrial'); btn.disabled = true;
      try { const r = await fetch(WORKER + '/ai/trial', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ email: m }) }); const j = await r.json().catch(() => ({}));
        if (r.ok && j.token) { put(LS.tok, j.token); st.credits = j.credits; keyUi(); $('xsSt').textContent = t('🎉 Έτοιμο! Ο κωδικός σου: ', '🎉 Ready! Your code: ') + j.token + t(' — κράτα τον για άλλη συσκευή.', ' — keep it for another device.') }
        else $('xsSt').textContent = r.status === 409 ? t('Αυτό το email έχει ήδη πάρει τις δωρεάν εικόνες. Αν έχεις τον κωδικό, πάτα «Έχω κωδικό».', 'This email already used the free images. If you have your code, tap «I have a code».') : t('Σφάλμα: ', 'Error: ') + (j.error || r.status);
      } catch (e) { $('xsSt').textContent = t('Δεν υπάρχει σύνδεση.', 'No connection.') }
      if (document.body.contains(btn)) btn.disabled = false;
    };
    $('xsHaveTok').onclick = e => { e.preventDefault(); const v = (prompt(t('Ο κωδικός σου:', 'Your code:')) || '').trim(); if (v.length > 10) { put(LS.tok, v); st.credits = null; keyUi() } };
    $('xsHaveKey').onclick = e => { e.preventDefault(); const v = (prompt(t('Κλειδί Gemini API (μένει μόνο σε αυτή τη συσκευή):', 'Gemini API key (stays on this device):')) || '').trim(); if (v.length > 20) { put(LS.key, v); keyUi() } };
  }
  /* one door to Gemini for AI Studio and Social: own key → Google; otherwise → Foodfoto server with credits */
  async function callGemini(model, body) {
    let r;
    if (own()) r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': own() }, body: JSON.stringify(body) });
    else if (tok()) {
      r = await fetch(WORKER + '/ai/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: tok(), model }, body)) });
      const left = r.headers.get('X-Credits-Left'); if (left != null) { st.credits = +left; keyUi() }
      if (r.status === 402) { st.credits = 0; keyUi(); throw new Error(t('Τελείωσαν οι εικόνες AI σου. Για περισσότερες: foodfoto.gr', 'You are out of AI images. For more: foodfoto.gr')) }
      if (r.status === 429) throw new Error(t('Πολλά αιτήματα μαζί — περίμενε ένα λεπτό.', 'Too many requests — wait a minute.'));
    } else throw new Error(t('Γράψε πρώτα το email σου για τις δωρεάν εικόνες.', 'Enter your email first for the free images.'));
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && (j.error.message || j.error)) || ('HTTP ' + r.status));
    return j;
  }
  window.FFAI = { call: callGemini, ready: () => !!(own() || tok()), t };
  function modeUi() {
    $('xsMode').innerHTML = [['exact', t('Ακριβές πιάτο · για μενού', 'Exact dish · for menus')], ['art', t('Καλλιτεχνικό · για social', 'Artistic · for social')]].map(([k, n]) => `<button class="chip" data-m="${k}" aria-pressed="${k === st.mode}">${n}</button>`).join('');
    $('xsModeTxt').textContent = st.mode === 'exact'
      ? t('Αλλάζει μόνο τραπέζι, φόντο, φως και props. Το αληθινό πιάτο μπαίνει από πάνω — σωστό για Wolt, efood και μενού.', 'Only the table, background, light and props change. The real dish goes on top — right for Wolt, delivery apps and menus.')
      : t('Το AI μπορεί να «ομορφύνει» λίγο και το ίδιο το πιάτο. Μόνο για Instagram και διαφήμιση, όχι για μενού παράδοσης.', 'The AI may also style the dish itself a little. Only for Instagram and ads, not for delivery menus.');
    $('xsRealRow').hidden = st.mode !== 'exact';
  }
  function setupsUi() {
    const L = sets();
    $('xsSetups').innerHTML = !L.length ? '' :
      `<p class="note" style="text-align:left;margin:4px 0">${t('⭐ Τα setup μου (πάτα για να το χρησιμοποιήσεις):', '⭐ My setups (tap one to use it):')}</p><div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px">` +
      L.map((s, i) => `<div style="flex:0 0 auto;text-align:center;width:92px"><img src="${s.ref}" data-i="${i}" style="width:92px;height:92px;object-fit:cover;border-radius:10px;cursor:pointer;outline:${st.setup === i ? '3px solid #c9a86a' : 'none'}" alt="${esc(s.name)}"><div style="font-size:11px;line-height:1.2">${esc(s.name)} <a href="#" data-x="${i}" style="color:inherit;opacity:.6">✕</a></div></div>`).join('') + '</div>';
  }
  function fmtUi() { $('xsFmt').innerHTML = FMTS.map(([k, n]) => `<button class="chip" data-f="${k}" aria-pressed="${k === st.fmt}">${n}</button>`).join('') }
  $('xsFmt').onclick = e => { const b = e.target.closest('button'); if (b) { st.fmt = b.dataset.f; fmtUi() } };
  /* v2.43: vertical/square for social — the photo is placed on a canvas of that shape (the empty part softly filled),
     Gemini extends the scene, and the real dish goes back in exactly the same place */
  function onShape(src, ratio) {
    const W = src.width, H = src.height, r = W / H; if (!ratio || Math.abs(Math.log(ratio / r)) < .03) return { c: src, x: 0, y: 0, w: W, h: H };
    let cw, ch; if (ratio < r) { cw = W; ch = Math.round(W / ratio) } else { ch = H; cw = Math.round(H * ratio) }
    const c = mk(cw, ch), x = c.getContext('2d'), ox = Math.round((cw - W) / 2), oy = Math.round((ch - H) * (ratio < r ? .55 : .5));
    x.filter = 'blur(40px)'; x.drawImage(src, -cw * .1, -ch * .1, cw * 1.2, ch * 1.2); x.filter = 'none'; x.drawImage(src, ox, oy);
    return { c, x: ox, y: oy, w: W, h: H };
  }
  function readyUi() { $('xsReady').innerHTML = READY.map(([n], i) => `<button class="chip" data-r="${i}">${n}</button>`).join('') }
  function costUi() { const n = +(get(LS.n) || 0), m = get(LS.model) || MODELS[0]; $('xsCost').textContent = `${n} ${t('εικόνες AI σε αυτή τη συσκευή', 'AI images on this device')} · ~$${(n * (PRICE[m] || .05)).toFixed(2)} · AI Studio v2.45 · by Lambros Kazan` }
  $('xsModel').innerHTML = MODELS.map(m => `<option value="${m}">${m.replace('gemini-', '')} · $${PRICE[m]}</option>`).join('');
  $('xsModel').value = get(LS.model) || MODELS[0];
  $('xsModel').onchange = e => { put(LS.model, e.target.value); costUi() };
  $('xsMode').onclick = e => { const b = e.target.closest('button'); if (!b) return; st.mode = b.dataset.m; modeUi(); showPick() };
  $('xsReady').onclick = e => { const b = e.target.closest('button'); if (!b) return; $('xsPrompt').value = READY[+b.dataset.r][1] };
  $('xsSetups').onclick = e => {
    const x = e.target.closest('[data-x]'); if (x) { e.preventDefault(); const L = sets(); L.splice(+x.dataset.x, 1); put(LS.sets, JSON.stringify(L)); st.setup = null; setupsUi(); return }
    const im = e.target.closest('img[data-i]'); if (!im) return; const i = +im.dataset.i; st.setup = st.setup === i ? null : i;
    if (st.setup != null) { const s = sets()[i]; $('xsPrompt').value = s.prompt; st.mode = s.mode || st.mode; modeUi() }
    setupsUi();
  };
  $('r_aireal').oninput = e => { st.real = +e.target.value; $('o_aireal').textContent = st.real + '%'; showPick() };

  /* ---------- helpers ---------- */
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  function scaled(src, max, type, q) {
    const w = src.width, h = src.height, k = Math.min(1, max / Math.max(w, h)), c = mk(Math.round(w * k), Math.round(h * k));
    const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(src, 0, 0, c.width, c.height);
    return c.toDataURL(type || 'image/jpeg', q || .9);
  }
  const b64 = u => u.slice(u.indexOf(',') + 1);
  const img = u => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u });
  function aspectOf(w, h) { const r = w / h; let best = ASPECTS[0]; for (const a of ASPECTS) if (Math.abs(Math.log(a[1] / r)) < Math.abs(Math.log(best[1] / r))) best = a; return best[0] }

  async function cutout() { /* the real dish, cut out at the size of the current photo */
    const A = window.FFApp; if (!A) return null; const S = A.S, outC = A.outC;
    if (!S.conf && typeof segment === 'function') {
      try { await segment() } catch (e) { console.warn(e) }
    }
    if (typeof maskF === 'undefined' || !maskF.width || !S.conf) return null;
    const W = outC.width, H = outC.height, c = mk(W, H), x = c.getContext('2d');
    /* the dish pixels from the photo as edited (colour/light), without any table replacement */
    if (S.out) { const t = mk(S.out.width, S.out.height); t.getContext('2d').putImageData(S.out, 0, 0); x.drawImage(t, 0, 0, W, H) } else x.drawImage(outC, 0, 0);
    x.globalCompositeOperation = 'destination-in'; x.drawImage(maskF, 0, 0, W, H); x.globalCompositeOperation = 'source-over';
    return c;
  }

  function prompt(scene, withRef) {
    const keep = st.mode === 'exact'
      ? 'Keep the food and the plate EXACTLY as in the first image: same dish, same ingredients, same shapes and colours, same portion, same plate. Keep the same framing, the same position and size of the plate in the frame and the same camera angle, so the plate sits exactly where it is now. Change ONLY the table surface, the background, the props around the plate and the lighting.'
      : 'It must stay the same dish with the same ingredients and plate, in the same position, size and camera angle; you may refine its styling (gloss, fresh garnish, appetising light) like a top food stylist would.';
    const ref = withRef ? ' The second image is the approved setup of this restaurant: copy its table surface, background, props, light direction, colour grade and mood exactly, so both photos look like the same photoshoot on the same day.' : '';
    return `Professional food photograph for a restaurant, as shot by an award-winning food photographer with a full-frame camera. ${keep}${ref} Scene: ${scene || 'a beautiful professional setting that suits this dish'}. Realistic light and natural contact shadows under the plate, true-to-life colours, sharp focus on the food. No text, no logos, no watermark, no people, no hands.`;
  }

  async function gen(parts, aspect, model, key) {
    const body = { contents: [{ parts }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: aspect, imageSize: '2K' } } };
    const j = await callGemini(model, body);
    for (const c of j.candidates || []) for (const p of (c.content && c.content.parts) || []) { const d = p.inlineData || p.inline_data; if (d && d.data) return 'data:' + (d.mimeType || d.mime_type || 'image/png') + ';base64,' + d.data }
    throw new Error(t('Το Gemini δεν έστειλε εικόνα (ίσως φίλτρο ασφαλείας). Δοκίμασε άλλη περιγραφή.', 'Gemini sent no image (maybe a safety filter). Try another description.'));
  }

  /* ---------- run ---------- */
  $('xsGo').onclick = async () => {
    if (st.busy) return; if (!window.FFAI.ready()) { $('xsSt').textContent = t('Γράψε πρώτα το email σου για τις δωρεάν εικόνες.', 'Enter your email first for the free images.'); return }
    if (!own() && $('xsModel').value === 'gemini-3-pro-image') $('xsModel').value = MODELS[0]; const key = null;
    const A = window.FFApp; if (!A || !A.S.orig || !A.outC.width) { $('xsSt').textContent = t('Βγάλε ή άνοιξε πρώτα μια φωτογραφία πιάτου.', 'Take or open a dish photo first.'); return }
    st.busy = true; $('xsGo').disabled = true; st.results = []; st.pick = -1; $('xsRes').innerHTML = ''; $('xsAfter').hidden = true;
    try {
      const outC = A.outC, model = $('xsModel').value, F = FMTS.find(f => f[0] === st.fmt);
      $('xsSt').textContent = t('Ετοιμάζω το πιάτο…', 'Preparing the dish…');
      st.cut = st.mode === 'exact' ? await cutout() : null;
      if (st.mode === 'exact' && !st.cut) $('xsSt').textContent = t('Δεν βρήκα το περίγραμμα του πιάτου — θα βγει χωρίς το αληθινό πιάτο από πάνω.', 'Could not find the dish outline — the result will not have the real dish on top.');
      const src = (() => { const S = A.S; if (S.out) { const t = mk(S.out.width, S.out.height); t.getContext('2d').putImageData(S.out, 0, 0); return t } return outC })();
      const P = onShape(src, F[2]), aspect = F[2] ? F[0] : aspectOf(src.width, src.height);
      if (st.cut && P.c !== src) { const c2 = mk(P.c.width, P.c.height); c2.getContext('2d').drawImage(st.cut, P.x, P.y, P.w, P.h); st.cut = c2 }
      const extend = P.c !== src ? ' The first image was placed on a taller/wider canvas: extend the table and the scene naturally to fill the WHOLE frame edge to edge (no blur, no borders), and keep the plate exactly where and how big it is.' : '';
      const parts = [{ text: prompt($('xsPrompt').value.trim(), st.setup != null) + extend }, { inlineData: { mimeType: 'image/jpeg', data: b64(scaled(P.c, 1536)) } }];
      if (st.setup != null && sets()[st.setup]) parts.push({ inlineData: { mimeType: 'image/jpeg', data: b64(sets()[st.setup].ref) } });
      $('xsSt').textContent = t('✨ Φτιάχνω 2 προτάσεις… (15–40 δευτερόλεπτα)', '✨ Making 2 options… (15–40 seconds)');
      const t0 = performance.now();
      const R = await Promise.allSettled([gen(parts, aspect, model, key), gen(parts, aspect, model, key)]);
      const ok = R.filter(r => r.status === 'fulfilled').map(r => r.value);
      put(LS.n, String(+(get(LS.n) || 0) + ok.length)); costUi();
      if (!ok.length) throw R[0].reason || new Error(t('Καμία εικόνα', 'No image'));
      st.results = []; for (const u of ok) st.results.push(await img(u));
      $('xsRes').innerHTML = st.results.map((im, i) => `<img src="${im.src}" data-i="${i}" style="width:100%;border-radius:10px;cursor:pointer" alt="${t('Πρόταση', 'Option')} ${i + 1}">`).join('');
      $('xsSt').textContent = t(`Έτοιμο σε ${Math.round((performance.now() - t0) / 1000)} δευτ. Πάτα μια πρόταση για να τη διαλέξεις.`, `Done in ${Math.round((performance.now() - t0) / 1000)} s. Tap an option to choose it.`) + (R.some(r => r.status === 'rejected') ? t(' (Η μία δεν βγήκε.)', ' (One failed.)') : '');
      pick(0);
    } catch (e) { $('xsSt').textContent = t('Σφάλμα: ', 'Error: ') + e.message }
    st.busy = false; $('xsGo').disabled = false; acc.open = true;
  };
  $('xsRes').onclick = e => { const im = e.target.closest('img[data-i]'); if (im) pick(+im.dataset.i) };
  const view = mk(1, 1);
  function pick(i) {
    st.pick = i; [...$('xsRes').children].forEach((el, j) => el.style.outline = j === i ? '3px solid #c9a86a' : 'none');
    $('xsAfter').hidden = false; showPick();
  }
  function showPick() { /* the chosen AI image + the real cut-out dish on top (exact mode) */
    const g = st.results[st.pick]; if (!g) return; const W = g.naturalWidth, H = g.naturalHeight; view.width = W; view.height = H;
    const x = view.getContext('2d'); x.drawImage(g, 0, 0);
    if (st.mode === 'exact' && st.cut && st.real > 0) { x.globalAlpha = st.real / 100; x.imageSmoothingQuality = 'high'; x.drawImage(st.cut, 0, 0, W, H); x.globalAlpha = 1 }
    const el = $('xsRes').children[st.pick]; if (el) el.src = view.toDataURL('image/jpeg', .92);
  }
  /* v2.44: show the chosen AI image in the big preview on top — as an overlay, so the app's own rendering is untouched;
     it goes away as soon as anything is re-rendered (any change, another photo, back to the original) */
  function prevOff() { const o = $('xsPrev'); if (o) o.remove(); const b = $('badge'); if (b && b.dataset.xs) { b.textContent = b.dataset.xs; delete b.dataset.xs } }
  function prevOn(u) {
    const outC = window.FFApp && window.FFApp.outC, box = outC && outC.parentNode; if (!box) return;
    if (getComputedStyle(box).position === 'static') box.style.position = 'relative';
    let o = $('xsPrev'); if (!o) { o = document.createElement('img'); o.id = 'xsPrev'; o.alt = 'AI'; o.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;object-fit:contain;background:#0d0c0b;border-radius:inherit;z-index:1;pointer-events:none'; box.insertBefore(o, outC.nextSibling) }
    o.src = u; const b = $('badge'); if (b) { if (!b.dataset.xs) b.dataset.xs = b.textContent; b.textContent = '✨ AI'; b.style.zIndex = 2 }
  }
  if (window.FFApp) window.FFApp.post.push(() => { if (!st.keepPrev) prevOff() });
  ['fCam', 'fLib', 'fMulti'].forEach(id => { const f = $(id); if (f) f.addEventListener('change', prevOff) });
  $('xsUse').onclick = () => { if (st.pick < 0) return; const u = view.toDataURL('image/jpeg', .92); prevOn(u); $('fin').src = u; acc.open = true; $('xsSt').textContent = t('Μπήκε ως τελική — τη βρίσκεις στην «Εξαγωγή», για μενού ή κοινοποίηση.', 'Set as final — find it in Export, for your menu or sharing.') };
  /* v2.42: iPhone ignores download links in the app — use the share sheet («Αποθήκευση εικόνας»), else a download, else long-press */
  function blobOf(u) { const b = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: 'image/jpeg' }) }
  $('xsSave').onclick = () => {
    if (st.pick < 0) return; const u = view.toDataURL('image/jpeg', .92);
    const name = (($('dname') && $('dname').value) || 'piato').trim().replace(/[^\p{L}\p{N}]+/gu, '-') + '_ai.jpg';
    const f = new File([blobOf(u)], name, { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      navigator.share({ files: [f], title: name }).then(() => { $('xsSt').textContent = t('✓ Έτοιμο.', '✓ Done.') }).catch(e => { if (e && e.name !== 'AbortError') longPress(u) });
      $('xsSt').textContent = t('Στο μενού που άνοιξε πάτα «Αποθήκευση εικόνας».', 'In the menu that opened, tap “Save Image”.'); return;
    }
    try { const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); $('xsSt').textContent = t('✓ Αποθηκεύτηκε στις λήψεις.', '✓ Saved to downloads.') } catch (e) { longPress(u) }
  };
  function longPress(u) { const el = $('xsRes').children[st.pick]; if (el) { el.src = u; el.scrollIntoView({ behavior: 'smooth', block: 'center' }) } $('xsSt').textContent = t('Πάτα παρατεταμένα την εικόνα και διάλεξε «Αποθήκευση εικόνας».', 'Press and hold the image and choose “Save Image”.') }
  $('xsKeep').onclick = () => {
    if (st.pick < 0) return; const name = (prompt_ => prompt_ && prompt_.trim())(window.prompt(t('Όνομα για το setup (π.χ. «Κυρίως · μαύρο»):', 'Name for this setup (e.g. “Mains · black”):'), 'Setup ' + (sets().length + 1)));
    if (!name) return; const L = sets(); L.unshift({ name, prompt: $('xsPrompt').value.trim(), mode: st.mode, ref: scaled(view, 768, 'image/jpeg', .85) });
    while (L.length > 8) L.pop();
    try { localStorage.setItem(LS.sets, JSON.stringify(L)) } catch (e) { L.pop(); put(LS.sets, JSON.stringify(L)) }
    st.setup = 0; setupsUi(); $('xsSt').textContent = t(`⭐ Κράτησα το setup «${name}». Στο επόμενο πιάτο είναι ήδη επιλεγμένο.`, `⭐ Saved setup “${name}”. It is already selected for your next dish.`);
  };

  keyUi(); modeUi(); fmtUi(); setupsUi(); readyUi(); costUi();
})();
