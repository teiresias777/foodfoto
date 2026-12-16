/* Foodfoto Cam · AI Studio (v2.41, test) — by Lambros Kazan
   The dish photo + a scene description go to Gemini (Nano Banana). "Exact dish" puts the real
   cut-out dish back on top, so the food itself never changes. "Keep this setup" saves a result
   as a reference: the next dishes are made in the same scene, light and props.
   TEST MODE: visible only with ?ai in the address (or after it was turned on once on this phone);
   the Gemini key is the owner's own and is kept only in this browser. */
(function () {
  const $ = id => document.getElementById(id);
  const LS = { key: 'ffcam_gkey', on: 'ffcam_ai', sets: 'ffcam_ai_setups', n: 'ffcam_ai_count', model: 'ffcam_ai_model' };
  const get = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch (e) {} };
  if (/[?&]ai\b/.test(location.search)) put(LS.on, '1');
  if (/[?&]noai\b/.test(location.search)) put(LS.on, null);
  if (get(LS.on) !== '1') return;

  const PRICE = { 'gemini-nano-banana-2.1': 0.05, 'gemini-3.1-flash-image-preview': 0.067, 'gemini-3-pro-image': 0.134 };
  const MODELS = Object.keys(PRICE);
  const READY = [
    ['Κουζίνα σεφ', 'professional restaurant kitchen counter of brushed stainless steel, chef knife and fresh herbs nearby, warm practical lights blurred in the background, soft window light from the left'],
    ['Fine dining μαύρο', 'fine dining, dark slate table, black background, one soft key light from the side, deep shadows, elegant silverware, low key, dramatic and minimal'],
    ['Ταβέρνα ξύλο', 'rustic Greek taverna, old weathered wooden table, linen napkin, olive oil bottle and bread nearby, warm afternoon sunlight'],
    ['Μάρμαρο φωτεινό', 'bright white Carrara marble table, airy natural daylight, light and fresh, minimal props, clean editorial look'],
    ['Low key καλλιτεχνικό', 'fine-art low key food photography, black backdrop, single soft light from above-left, rich textures, painterly chiaroscuro mood like an old master still life'],
    ['Θάλασσα', 'table by the sea in Greece, white and blue, bright summer light, sea softly visible in the background']
  ];
  const ASPECTS = [['1:1', 1], ['4:5', .8], ['5:4', 1.25], ['3:4', .75], ['4:3', 4 / 3], ['2:3', 2 / 3], ['3:2', 1.5], ['9:16', 9 / 16], ['16:9', 16 / 9]];
  const FMTS = [['photo', 'Όπως η φωτό', null], ['4:5', 'Post 4:5', .8], ['9:16', 'Story / Reel 9:16', 9 / 16], ['1:1', 'Τετράγωνο', 1]];
  const st = { fmt: 'photo', mode: 'exact', results: [], pick: -1, setup: null, busy: false, cut: null, real: 100 };
  const sets = () => { try { return JSON.parse(get(LS.sets) || '[]') } catch (e) { return [] } };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- UI ---------- */
  const box = document.createElement('div'); box.id = 'xsBox';
  box.style.cssText = 'margin:22px 0 8px;padding:14px;border:1px solid #c9a86a;border-radius:14px;background:rgba(201,168,106,.06)';
  box.innerHTML = `
  <h3 style="font-size:18px;margin:0 0 4px">✨ AI Studio <small style="font-size:11px;opacity:.7">δοκιμή · μόνο για σένα</small></h3>
  <p class="note" style="text-align:left;margin:0 0 10px">Το πιάτο σου σε σκηνή που περιγράφεις. Κράτα ένα αποτέλεσμα που σου αρέσει ως <b>setup</b> και τα επόμενα πιάτα βγαίνουν στο ίδιο στήσιμο.</p>
  <div id="xsKeyRow" class="row" style="gap:6px;flex-wrap:wrap"></div>
  <div class="chips" id="xsMode" style="margin-top:8px"></div>
  <p class="note" id="xsModeTxt" style="text-align:left;margin:4px 0 8px"></p>
  <div class="chips" id="xsFmt" style="margin-top:6px"></div>
  <div id="xsSetups"></div>
  <div class="chips" id="xsReady" style="margin-top:6px"></div>
  <textarea id="xsPrompt" rows="3" style="width:100%;box-sizing:border-box;margin-top:8px;border-radius:10px;padding:8px;font:inherit" placeholder="Γράψε τη σκηνή, π.χ. επαγγελματικό τραπέζι κουζίνας, ανοξείδωτο, χαμηλό φως, ατμός…"></textarea>
  <div class="row" style="justify-content:center;gap:8px;margin-top:8px">
    <button class="btnR" id="xsGo">✨ Φτιάξε 2 προτάσεις</button>
    <select id="xsModel" style="border-radius:10px;padding:6px"></select>
  </div>
  <p class="note" id="xsSt" aria-live="polite" style="text-align:left"></p>
  <div id="xsRes" style="display:grid;grid-template-columns:1fr 1fr;gap:8px"></div>
  <div id="xsAfter" hidden style="margin-top:10px">
    <div class="sl" id="xsRealRow"><label for="r_aireal">Αληθινό πιάτο</label><input type="range" id="r_aireal" min="0" max="100" value="100"><output id="o_aireal">100%</output></div>
    <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap">
      <button class="btnR" id="xsUse">Χρήση ως τελική</button>
      <button id="xsKeep">⭐ Κράτα αυτό το setup</button>
      <button id="xsSave">Αποθήκευση</button>
    </div>
  </div>
  <p class="note" id="xsCost" style="text-align:right;font-size:11px;opacity:.7;margin-top:8px"></p>`;
  /* its own section, just before «Εξαγωγή» */
  const exp = $('aExp'); if (!exp) return;
  const acc = document.createElement('details'); acc.className = 'acc'; acc.name = 'acc'; acc.id = 'xsAI';
  acc.innerHTML = '<summary>✨ AI Studio</summary>'; box.style.margin = '6px 0 8px'; acc.appendChild(box);
  exp.parentNode.insertBefore(acc, exp);

  function keyUi() {
    const k = get(LS.key);
    $('xsKeyRow').innerHTML = k
      ? `<span class="note" style="margin:0">🔑 Κλειδί Gemini αποθηκευμένο σε αυτή τη συσκευή</span><button id="xsKeyX" style="font-size:12px">Αλλαγή</button>`
      : `<input id="xsKeyIn" type="password" autocomplete="off" placeholder="Κλειδί Gemini API (μένει μόνο εδώ)" style="flex:1;min-width:200px;border-radius:10px;padding:8px"><button id="xsKeyOk">OK</button>`;
    if (k) $('xsKeyX').onclick = () => { put(LS.key, null); keyUi() };
    else $('xsKeyOk').onclick = () => { const v = $('xsKeyIn').value.trim(); if (v.length > 20) { put(LS.key, v); keyUi() } };
  }
  function modeUi() {
    $('xsMode').innerHTML = [['exact', 'Ακριβές πιάτο · για μενού'], ['art', 'Καλλιτεχνικό · για social']].map(([k, n]) => `<button class="chip" data-m="${k}" aria-pressed="${k === st.mode}">${n}</button>`).join('');
    $('xsModeTxt').textContent = st.mode === 'exact'
      ? 'Αλλάζει μόνο τραπέζι, φόντο, φως και props. Το αληθινό πιάτο μπαίνει από πάνω — σωστό για Wolt, efood και μενού.'
      : 'Το AI μπορεί να «ομορφύνει» λίγο και το ίδιο το πιάτο. Μόνο για Instagram και διαφήμιση, όχι για μενού παράδοσης.';
    $('xsRealRow').hidden = st.mode !== 'exact';
  }
  function setupsUi() {
    const L = sets();
    $('xsSetups').innerHTML = !L.length ? '' :
      `<p class="note" style="text-align:left;margin:4px 0">⭐ Τα setup μου (πάτα για να το χρησιμοποιήσεις):</p><div style="display:flex;gap:8px;overflow-x:auto;padding-bottom:4px">` +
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
  function costUi() { const n = +(get(LS.n) || 0), m = get(LS.model) || MODELS[0]; $('xsCost').textContent = `${n} εικόνες AI σε αυτή τη συσκευή · ~$${(n * (PRICE[m] || .05)).toFixed(2)} · AI Studio v2.43 · by Lambros Kazan` }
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
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify(body) });
    const j = await r.json().catch(() => ({}));
    if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
    for (const c of j.candidates || []) for (const p of (c.content && c.content.parts) || []) { const d = p.inlineData || p.inline_data; if (d && d.data) return 'data:' + (d.mimeType || d.mime_type || 'image/png') + ';base64,' + d.data }
    throw new Error('Το Gemini δεν έστειλε εικόνα (ίσως φίλτρο ασφαλείας). Δοκίμασε άλλη περιγραφή.');
  }

  /* ---------- run ---------- */
  $('xsGo').onclick = async () => {
    if (st.busy) return; const key = get(LS.key); if (!key) { $('xsSt').textContent = 'Βάλε πρώτα το κλειδί Gemini.'; return }
    const A = window.FFApp; if (!A || !A.S.orig || !A.outC.width) { $('xsSt').textContent = 'Βγάλε ή άνοιξε πρώτα μια φωτογραφία πιάτου.'; return }
    st.busy = true; $('xsGo').disabled = true; st.results = []; st.pick = -1; $('xsRes').innerHTML = ''; $('xsAfter').hidden = true;
    try {
      const outC = A.outC, model = $('xsModel').value, F = FMTS.find(f => f[0] === st.fmt);
      $('xsSt').textContent = 'Ετοιμάζω το πιάτο…';
      st.cut = st.mode === 'exact' ? await cutout() : null;
      if (st.mode === 'exact' && !st.cut) $('xsSt').textContent = 'Δεν βρήκα το περίγραμμα του πιάτου — θα βγει χωρίς το αληθινό πιάτο από πάνω.';
      const src = (() => { const S = A.S; if (S.out) { const t = mk(S.out.width, S.out.height); t.getContext('2d').putImageData(S.out, 0, 0); return t } return outC })();
      const P = onShape(src, F[2]), aspect = F[2] ? F[0] : aspectOf(src.width, src.height);
      if (st.cut && P.c !== src) { const c2 = mk(P.c.width, P.c.height); c2.getContext('2d').drawImage(st.cut, P.x, P.y, P.w, P.h); st.cut = c2 }
      const extend = P.c !== src ? ' The first image was placed on a taller/wider canvas: extend the table and the scene naturally to fill the WHOLE frame edge to edge (no blur, no borders), and keep the plate exactly where and how big it is.' : '';
      const parts = [{ text: prompt($('xsPrompt').value.trim(), st.setup != null) + extend }, { inlineData: { mimeType: 'image/jpeg', data: b64(scaled(P.c, 1536)) } }];
      if (st.setup != null && sets()[st.setup]) parts.push({ inlineData: { mimeType: 'image/jpeg', data: b64(sets()[st.setup].ref) } });
      $('xsSt').textContent = '✨ Φτιάχνω 2 προτάσεις… (15–40 δευτερόλεπτα)';
      const t0 = performance.now();
      const R = await Promise.allSettled([gen(parts, aspect, model, key), gen(parts, aspect, model, key)]);
      const ok = R.filter(r => r.status === 'fulfilled').map(r => r.value);
      put(LS.n, String(+(get(LS.n) || 0) + ok.length)); costUi();
      if (!ok.length) throw R[0].reason || new Error('Καμία εικόνα');
      st.results = []; for (const u of ok) st.results.push(await img(u));
      $('xsRes').innerHTML = st.results.map((im, i) => `<img src="${im.src}" data-i="${i}" style="width:100%;border-radius:10px;cursor:pointer" alt="Πρόταση ${i + 1}">`).join('');
      $('xsSt').textContent = `Έτοιμο σε ${Math.round((performance.now() - t0) / 1000)} δευτ. Πάτα μια πρόταση για να τη διαλέξεις.` + (R.some(r => r.status === 'rejected') ? ' (Η μία δεν βγήκε.)' : '');
      pick(0);
    } catch (e) { $('xsSt').textContent = 'Σφάλμα: ' + e.message }
    st.busy = false; $('xsGo').disabled = false;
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
  $('xsUse').onclick = () => { if (st.pick < 0) return; $('fin').src = view.toDataURL('image/jpeg', .92); $('fin').scrollIntoView({ behavior: 'smooth', block: 'center' }); $('xsSt').textContent = 'Μπήκε ως τελική — τη βρίσκεις στην «Εξαγωγή», για μενού ή κοινοποίηση.' };
  /* v2.42: iPhone ignores download links in the app — use the share sheet («Αποθήκευση εικόνας»), else a download, else long-press */
  function blobOf(u) { const b = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: 'image/jpeg' }) }
  $('xsSave').onclick = () => {
    if (st.pick < 0) return; const u = view.toDataURL('image/jpeg', .92);
    const name = (($('dname') && $('dname').value) || 'piato').trim().replace(/[^\p{L}\p{N}]+/gu, '-') + '_ai.jpg';
    const f = new File([blobOf(u)], name, { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      navigator.share({ files: [f], title: name }).then(() => { $('xsSt').textContent = '✓ Έτοιμο.' }).catch(e => { if (e && e.name !== 'AbortError') longPress(u) });
      $('xsSt').textContent = 'Στο μενού που άνοιξε πάτα «Αποθήκευση εικόνας».'; return;
    }
    try { const a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); $('xsSt').textContent = '✓ Αποθηκεύτηκε στις λήψεις.' } catch (e) { longPress(u) }
  };
  function longPress(u) { const el = $('xsRes').children[st.pick]; if (el) { el.src = u; el.scrollIntoView({ behavior: 'smooth', block: 'center' }) } $('xsSt').textContent = 'Πάτα παρατεταμένα την εικόνα και διάλεξε «Αποθήκευση εικόνας».' }
  $('xsKeep').onclick = () => {
    if (st.pick < 0) return; const name = (prompt_ => prompt_ && prompt_.trim())(window.prompt('Όνομα για το setup (π.χ. «Κυρίως · μαύρο»):', 'Setup ' + (sets().length + 1)));
    if (!name) return; const L = sets(); L.unshift({ name, prompt: $('xsPrompt').value.trim(), mode: st.mode, ref: scaled(view, 768, 'image/jpeg', .85) });
    while (L.length > 8) L.pop();
    try { localStorage.setItem(LS.sets, JSON.stringify(L)) } catch (e) { L.pop(); put(LS.sets, JSON.stringify(L)) }
    st.setup = 0; setupsUi(); $('xsSt').textContent = `⭐ Κράτησα το setup «${name}». Στο επόμενο πιάτο είναι ήδη επιλεγμένο.`;
  };

  keyUi(); modeUi(); fmtUi(); setupsUi(); readyUi(); costUi();
})();
