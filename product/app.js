/* Foodfoto Product · v1.08 · build 20261221.0020
   v1.08: level = the Foodfoto Cam horizon line in the middle (green when level), not the small bar at the top
   v1.07: levels show credits, not money: Free 0 · Simple 5 · Premium 9 credits per image (server charges the same, worker v1.02)
   v1.06: the «Open the camera» card hides once the camera is on (the hidden attribute lost to display:grid)
   v1.05: prices on the level buttons — Free, Simple 0,25 € / image, Premium 0,45 € / image
   v1.04: three clear levels on the camera screen with their price — Free (0), Simple ✨ (1 credit: AI light, real label),
   Premium ✨✨ (1 credit: AI redoes light, angle, clean-up); tighter edges on the AI cut-out; no plain-background tip after Premium.
   (was v1.03 · build 20261220.0140)
   v1.03: ✨ Full no longer lets the AI draw studio gear: the AI picture is cut out again on the phone, so only the product is
   kept; output as transparent PNG (default) or JPG on white.
   (was v1.02 · build 20261220.0135) · by Lambros Kazan — all rights reserved
   v1.02: AI has three levels — Off / Safe (real label, only light) / Full (default: the AI redoes light, angle, perspective
   and clean-up; the result is then re-framed so every product of a series has the same size and base line).
   Products on clean white, fast: shoot → perfect white → save & next.
   - Cut-out on the device (BiRefNet lite on computers, U²-Net-p on phones — same as Foodfoto Cam).
   - Free: background colour, auto light + straighten (no AI), soft shadow / reflection, sizes, series ZIP.
   - ✨ AI studio light (1 credit): Gemini makes studio light and shadow; the REAL product is put back on top and only
     takes the AI's soft light (low-frequency shading transfer), so labels and text stay exactly real.
   - ✨ AI angle (option): Gemini redraws the product straight — the label must be checked.
   - Series lock: same size, position, shadow and light as the first product (the first AI result is the reference).
   Locked with the same access code as the Foodfoto Cam AI Studio (shared on foodfoto.gr). */
(function () {
  'use strict';
  const VER = '1.17', BUILD = '20261225.1525';
  const WORKER = 'https://foodfoto-ai.lamproukosk.workers.dev';
  const $ = id => document.getElementById(id);
  const get = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch (e) {} };
  const EN = (get('ffcam_lang') || 'en') === 'en';
  const t = (el, en) => EN ? en : el;
  const MOBILE = /iPhone|iPad|iPod|Android/.test(navigator.userAgent) || (navigator.maxTouchPoints > 1 && /Macintosh/.test(navigator.userAgent)) || (navigator.deviceMemory && navigator.deviceMemory <= 4);
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  /* ---------- text ---------- */
  const TX = {
    lockTxt: 'Premium (AI) needs an access code. Simple is free and open to everyone.', back: '← Go on free with Simple', lib: 'Library', set: 'Settings', saveNext: 'Save & next', redo: 'Again',
    outL: 'File', lvlL: 'Level · price', bgL: 'Background (for JPG, free)', aiL: '✨ AI studio light', aiS: '1 credit per product. The real product stays — label and text never change.',
    angL: '✨ AI angle correction', angS: 'The AI redraws the product straight. Always check the label.', autoL: 'Auto light & straighten (free)', autoS: 'Brightens a dark product and straightens a small tilt, without AI.',
    labL: '🏷 Real label', labS: 'Premium keeps the real label of your photo — every letter and number stays as it is. Always on for pharmacy.', lockL: '🔒 Lock the series', lockS: 'Every product comes out with the same size, position, shadow and light as the first.', shdL: 'Shadow', fmtL: 'Size', posL: 'Position', marL: 'Margin',
    how: '❓ How it works', how2: 'See how it works →', i1: 'Your photo', i1s: 'with the phone', i2: 'Simple', i2s: 'PNG, free', i3s: 'studio, with AI', preL: 'File name (e.g. “vitamin” → vitamin-01.jpg)', serT: 'My series', all: 'All', newSer: 'New series', serNote: 'The series is kept while this page is open.'
  };
  if (EN) document.querySelectorAll('[data-t]').forEach(el => { const v = TX[el.dataset.t]; if (v) el.textContent = v });
  if (EN) { $('phTxt').textContent = 'Put the product in front of white paper or a white wall, with window light.'; $('camOn').textContent = 'Open the camera'; $('code').placeholder = 'access code'; document.documentElement.lang = 'en' }

  /* ---------- settings ---------- */
  const D = { cat: 'pharma', out: 'png', bg: '#ffffff', ai: 'full', auto: true, lock: true, lab: true, mkt: '', shot: 0, shd: 'soft', fmt: '1:1', pos: 'base', mar: 8, pre: '' };
  /* product categories: each one sets its own ready settings (always white first), a shooting tip and an extra AI note */
  const CATS = [
    { k: 'pharma', ic: '💊', n: t('Φαρμακείο', 'Pharmacy'), set: { fmt: '1:1', pos: 'base', shd: 'soft', mar: 10 },
      tip: t('Ίσια μπροστά, στο ύψος της ετικέτας. Η ετικέτα να διαβάζεται.', 'Straight on, at label height. The label must be readable.'), ai: 'This is a pharmacy or supplement product: the label text, dosage and logos must stay perfectly sharp and readable.' },
    { k: 'cosm', ic: '🧴', n: t('Καλλυντικά', 'Cosmetics'), set: { fmt: '4:5', pos: 'base', shd: 'refl', mar: 10 },
      tip: t('Καθάρισε δαχτυλιές. Λίγο πιο ψηλά από τη μέση του προϊόντος.', 'Wipe off fingerprints. Slightly above the middle of the product.'), ai: 'This is a cosmetics product: clean premium beauty look, soft glossy highlights, elegant and minimal.' },
    { k: 'drink', ic: '🍾', n: t('Μπουκάλια', 'Bottles'), set: { fmt: '3:4', pos: 'base', shd: 'refl', mar: 8 },
      tip: t('Μπουκάλια κάθε είδους: λάδι, χυμός, γάλα, σάλτσα, σαπούνι. Όρθιο, κινητό στο ύψος της ετικέτας.', 'Any bottle: oil, juice, milk, sauce, soap. Upright, phone at label height.'), ai: 'This is a bottle (glass or plastic, any content): keep the glass realistic with natural vertical highlights on its edges, keep the liquid colour true.' },
    { k: 'food', ic: '🫙', n: t('Τρόφιμα · βάζα', 'Food · jars'), set: { fmt: '1:1', pos: 'base', shd: 'soft', mar: 10 },
      tip: t('Βάζα, λάδια, σάλτσες, συσκευασίες. Ίσια μπροστά, ετικέτα στο κέντρο.', 'Jars, oils, sauces, packs. Straight on, label in the centre.'), ai: 'This is a packaged food product (jar, bottle or pack): appetising, true colours, clean label.' },
    { k: 'fashion', ic: '👜', n: t('Ρούχα · αξεσουάρ', 'Fashion · bags'), set: { fmt: '4:5', pos: 'center', shd: 'soft', mar: 8 },
      tip: t('Τσάντες, ρούχα απλωμένα. Τράβα από λίγο ψηλότερα, όλο το αντικείμενο μέσα.', 'Bags, flat clothes. Shoot from a bit higher, the whole item inside.'), ai: 'This is a fashion item: show the real fabric or leather texture, natural colours, no mannequin, no model.' },
    { k: 'jewel', ic: '💍', n: t('Κοσμήματα', 'Jewellery'), set: { fmt: '1:1', pos: 'center', shd: 'refl', mar: 18 },
      tip: t('Πολύ κοντά, χωρίς ζουμ στο μέγιστο. Απαλό φως, όχι ήλιος.', 'Very close, not at full zoom. Soft light, no direct sun.'), ai: 'This is jewellery: crisp metal and stone detail, small natural sparkle, clean luxury look.' },
    { k: 'shoes', ic: '👟', n: t('Παπούτσια', 'Shoes'), set: { fmt: '4:5', pos: 'base', shd: 'soft', mar: 8 }, shots: true,
      tip: t('4 κάδρα: πλάι, 3/4, από πάνω, σόλα. Η εφαρμογή σε πηγαίνει από το ένα στο άλλο.', '4 frames: side, 3/4, top, sole. The app takes you from one to the next.'), ai: 'These are shoes: show the real material, stitching, laces and sole exactly as they are; clean, no creases from wear, no dust.' },
    { k: 'craft', ic: '🕯', n: t('Χειροποίητα', 'Handmade'), set: { fmt: '1:1', pos: 'base', shd: 'soft', mar: 10 },
      tip: t('Κεριά, σαπούνια, κεραμικά, πλεκτά. Φως από παράθυρο για να φαίνεται η υφή.', 'Candles, soaps, ceramics, knits. Window light so the texture shows.'), ai: 'This is a handmade item: keep its real handmade texture, small irregularities and natural colours — do not make it look mass-produced; warm soft natural light.' },
    { k: 'box', ic: '🎁', n: t('Κουτιά', 'Boxes'), set: { fmt: '1:1', pos: 'base', shd: 'soft', mar: 10 },
      tip: t('Ίσια μπροστά, ή λίγο από το πλάι για να φαίνονται δύο πλευρές. Ίσιες ακμές.', 'Straight on, or slightly from the side to show two faces. Straight edges.'), ai: 'This is a box or package: perfectly straight sharp edges and corners, flat faces without warping, all printed text and graphics exactly as they are.' },
    { k: 'other', ic: '✳️', n: t('Άλλο', 'Other'), set: { fmt: '1:1', pos: 'base', shd: 'soft', mar: 8 },
      tip: t('Το προϊόν να γεμίζει το πλαίσιο, ίσια γωνία.', 'Fill the frame with the product, straight angle.'), ai: '' }
  ];
  const cat = () => CATS.find(c => c.k === st.cat) || CATS[0];
  /* v1.14: shoes come in 4 frames; the app walks through them */
  const SHOTS = [
    { k: 'side', ic: '👟', n: t('Πλάι', 'Side'), tip: t('Προφίλ, μύτη προς τα αριστερά, κινητό στο ύψος της σόλας.', 'Profile, toe to the left, phone at sole height.'), ai: 'Camera angle: exact side profile, toe pointing left.' },
    { k: '34', ic: '↗️', n: '3/4', tip: t('Λοξά από μπροστά: να φαίνεται η μύτη και το πλάι.', 'Angled from the front: toe and side both visible.'), ai: 'Camera angle: three-quarter front view.' },
    { k: 'top', ic: '⬇️', n: t('Πάνω', 'Top'), tip: t('Το ζευγάρι δίπλα-δίπλα, κινητό από πάνω, ίσιο.', 'The pair side by side, phone straight above.'), ai: 'Camera angle: straight top-down view of the pair.' },
    { k: 'sole', ic: '🔄', n: t('Σόλα', 'Sole'), tip: t('Η σόλα προς την κάμερα, ή η φτέρνα από πίσω.', 'Sole towards the camera, or the heel from behind.'), ai: 'Camera angle: the sole facing the camera (or the heel from behind).' }];
  const shoes = () => !!cat().shots, shot = () => SHOTS[st.shot % 4];
  /* v1.14: where the photo goes — each shop's own rules, set in one tap */
  const MKT = [
    { k: 'etsy', n: 'Etsy', set: { out: 'jpg', bg: '#ffffff', fmt: '1:1', mar: 8, shd: 'soft' }, tip: t('Etsy: 2000×2000, JPG σε λευκό — το Etsy δείχνει μαύρο το διάφανο φόντο.', 'Etsy: 2000×2000, JPG on white — Etsy shows transparent backgrounds as black.') },
    { k: 'amazon', n: 'Amazon', set: { out: 'jpg', bg: '#ffffff', fmt: '1:1', mar: 6, shd: 'none' }, tip: t('Amazon: καθαρό λευκό 255, το προϊόν πιάνει πάνω από το 85% του κάδρου, χωρίς σκιά.', 'Amazon: pure white 255, the product fills over 85% of the frame, no shadow.') },
    { k: 'shop', n: t('Skroutz · e-shop', 'Web shop'), set: { out: 'jpg', bg: '#ffffff', fmt: '1:1', mar: 10, shd: 'soft' }, tip: t('E-shop: τετράγωνο 2000×2000 σε λευκό, απαλή σκιά.', 'Web shop: square 2000×2000 on white, soft shadow.') },
    { k: 'insta', n: 'Instagram', set: { out: 'jpg', bg: '#f4efe6', fmt: '4:5', mar: 12, shd: 'soft' }, tip: t('Instagram: κάθετο 4:5, κρεμ φόντο, απαλή σκιά.', 'Instagram: portrait 4:5, cream background, soft shadow.') }];
  const mkt = () => MKT.find(m => m.k === st.mkt);
  const st = Object.assign({}, D); try { Object.assign(st, JSON.parse(get('ffprod_set') || '{}')) } catch (e) {}
  if (typeof st.ai !== 'string') st.ai = 'full'; if (st.ai === 'off') st.ai = 'safe'; if (typeof st.lab !== 'boolean') st.lab = true; /* v1.09: Free merged into Simple */ delete st.ang;
  const saveSet = () => put('ffprod_set', JSON.stringify(st));
  const FMT = { '1:1': [2000, 2000], '4:5': [1600, 2000], '3:4': [1500, 2000] };
  const outPng = () => (st.ai === 'safe' && !mkt()) || st.out === 'png';
  const isWhite = () => st.bg.toLowerCase() === '#ffffff';

  /* ---------- access (same code as Foodfoto Cam AI Studio) ---------- */
  const own = () => get('ffcam_gkey'), tok = () => get('ffcam_ai_tok');
  const hasCode = () => !!(own() || tok());
  let credits = null;
  async function balance() { if (!tok() || own()) return creditsUi(); try { const r = await fetch(WORKER + '/ai/balance?token=' + encodeURIComponent(tok())); const j = await r.json(); if (r.ok) credits = j.credits; else if (r.status === 404) { put('ffcam_ai_tok', null); return gate() } } catch (e) {} creditsUi() }
  function creditsUi() { $('credits').hidden = !hasCode(); $('credits').textContent = own() ? '🔑' : '✨ ' + (credits == null ? '…' : credits); $('credits').className = 'pill' + (st.ai === 'full' ? ' gold' : '') }
  async function callGemini(model, body) {
    let r;
    if (own()) r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': own() }, body: JSON.stringify(body) });
    else if (tok()) {
      r = await fetch(WORKER + '/ai/generate', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(Object.assign({ token: tok(), model }, body)) });
      const left = r.headers.get('X-Credits-Left'); if (left != null) { credits = +left; creditsUi() }
      if (r.status === 402) { credits = 0; creditsUi(); throw new Error(t('Τελείωσαν οι μονάδες AI.', 'You are out of AI credits.')) }
      if (r.status === 429) throw new Error(t('Πολλά αιτήματα — περίμενε ένα λεπτό.', 'Too many requests — wait a minute.'));
    } else throw new Error(t('Χρειάζεται κωδικός.', 'Access code needed.'));
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && (j.error.message || j.error)) || ('HTTP ' + r.status));
    return j;
  }
  /* v1.15: the free Simple is open to everyone; only Premium asks for a code */
  function gate() { if (!hasCode() && st.ai === 'full') st.ai = 'safe'; $('lock').hidden = true; $('shoot').hidden = false; creditsUi(); tierUi(); if (hasCode()) balance() }
  function askCode() { $('shoot').hidden = true; $('lock').hidden = false; $('lockSt').textContent = ''; setTimeout(() => $('code').focus(), 50) }
  $('lockBack').onclick = () => gate();
  $('codeOk').onclick = () => { const v = $('code').value.trim(); if (v.length < 10) { $('lockSt').textContent = t('Λάθος κωδικός.', 'Wrong code.'); return } if (/^AIza/.test(v)) put('ffcam_gkey', v); else put('ffcam_ai_tok', v); put('ffcam_ai', '1'); st.ai = 'full'; saveSet(); gate() };

  /* ---------- camera ---------- */
  let stream = null, hintT = 0, tilt = null;
  async function camOn() {
    try {
      if (window.DeviceOrientationEvent && typeof DeviceOrientationEvent.requestPermission === 'function') { try { await DeviceOrientationEvent.requestPermission() } catch (e) {} }
      stream = await navigator.mediaDevices.getUserMedia({ audio: false, video: { facingMode: { ideal: 'environment' }, width: { ideal: 3840 }, height: { ideal: 2160 } } });
      const v = $('vid'); v.srcObject = stream; v.hidden = false; await v.play().catch(() => {});
      $('ph').hidden = true; $('shoot').classList.add('live'); $('guide').hidden = $('gridL').hidden = false; $('level').hidden = tilt == null; put('ffprod_cam', '1'); clearInterval(hintT); hintT = setInterval(hints, 400);
    } catch (e) { $('phTxt').textContent = t('Η κάμερα δεν άνοιξε εδώ. Πάτα το κουμπί λήψης για την κάμερα του κινητού.', 'The camera did not open here. Tap the shutter to use the phone camera.'); $('camOn').hidden = true }
  }
  $('camOn').onclick = camOn;
  addEventListener('deviceorientation', e => { if (e.gamma == null) return; tilt = { g: e.gamma, b: e.beta }; if (stream) $('level').hidden = false; const L = $('level'); L.querySelector('.ln').style.transform = `rotate(${(-e.gamma).toFixed(2)}deg)`; L.classList.toggle('ok', Math.abs(e.gamma) <= 1.5) });
  const probe = mk(48, 48), px = probe.getContext('2d', { willReadFrequently: true });
  function hints() {
    const v = $('vid'); if (!v.videoWidth) return; px.drawImage(v, 0, 0, 48, 48); const d = px.getImageData(0, 0, 48, 48).data; let L = 0; for (let i = 0; i < d.length; i += 4) L += .3 * d[i] + .59 * d[i + 1] + .11 * d[i + 2]; L /= 2304;
    let m = '', ok = false;
    if (tilt && Math.abs(tilt.g) > 4) m = t('Ίσιωσε το κινητό ↔', 'Level the phone ↔');
    else if (tilt && tilt.b != null && !(shoes() && shot().k === 'top') && Math.abs(tilt.b - 85) > 18) m = t('Κράτα το κινητό όρθιο, στο ύψος του προϊόντος', 'Hold the phone upright, at product height');
    else if (L < 70) m = t('Λίγο φως — πήγαινε πιο κοντά στο παράθυρο', 'Too dark — move closer to the window');
    else if (L > 235) m = t('Πολύ φως — λίγο πιο μακριά από το φως', 'Too bright — move a bit away from the light');
    else { m = t('Ίσια · φως καλό', 'Level · good light'); ok = true }
    const h = $('hint'); h.hidden = false; h.textContent = m; h.className = 'hint' + (ok ? ' ok' : '');
  }
  function grab() { const v = $('vid'); const c = mk(v.videoWidth, v.videoHeight); c.getContext('2d').drawImage(v, 0, 0); return c }
  $('shutter').onclick = () => { if (stream && $('vid').videoWidth) run([grab()]); else $('fCam').click() };
  $('fCam').onchange = e => { if (e.target.files.length) run([...e.target.files]); e.target.value = '' };
  $('fLib').onchange = e => { if (e.target.files.length) run([...e.target.files]); e.target.value = '' };

  /* ---------- cut-out models (same as Foodfoto Cam) ---------- */
  const TJS = 'https://cdn.jsdelivr.net/npm/@huggingface/transformers@4.3.2/dist/transformers.min.js', AIM = 'studioludens/birefnet-lite-512';
  const ORTV = 'https://cdn.jsdelivr.net/npm/onnxruntime-web@1.31.1/dist/', U2 = 'https://huggingface.co/BritishWerewolf/U-2-Netp/resolve/main/onnx/model.onnx';
  const aiP = {}; let u2P = null;
  function loadAI(dev) { if (!aiP[dev]) aiP[dev] = (async () => { const T = await import(TJS); T.env.allowLocalModels = false; return T.pipeline('background-removal', AIM, { device: dev, dtype: 'fp16' }) })().catch(e => { delete aiP[dev]; throw e }); return aiP[dev] }
  function loadU2() { if (!u2P) u2P = (async () => { const ort = await import(ORTV + 'ort.wasm.min.mjs'); ort.env.wasm.wasmPaths = ORTV; ort.env.wasm.numThreads = 1; const s = await ort.InferenceSession.create(U2, { executionProviders: ['wasm'] }); return { ort, s } })().catch(e => { u2P = null; throw e }); return u2P }
  async function runU2(src) {
    const { ort, s } = await loadU2(), Z = 320, c = mk(Z, Z), x = c.getContext('2d'); x.drawImage(src, 0, 0, Z, Z);
    const p = x.getImageData(0, 0, Z, Z).data, f = new Float32Array(3 * Z * Z), m = [.485, .456, .406], sd = [.229, .224, .225];
    for (let i = 0; i < Z * Z; i++) for (let k = 0; k < 3; k++) f[k * Z * Z + i] = (p[i * 4 + k] / 255 - m[k]) / sd[k];
    const o = await s.run({ [s.inputNames[0]]: new ort.Tensor('float32', f, [1, 3, Z, Z]) }), y = o[s.outputNames[0]].data;
    let mn = Infinity, mx = -Infinity; for (const v of y) { if (v < mn) mn = v; if (v > mx) mx = v } const d = new Float32Array(Z * Z), r = (mx - mn) || 1; for (let i = 0; i < Z * Z; i++) d[i] = (y[i] - mn) / r;
    return { d, w: Z, h: Z };
  }
  let gpu = null; async function hasGpu() { if (gpu === null) { try { gpu = !!(navigator.gpu && await navigator.gpu.requestAdapter()) } catch (e) { gpu = false } } return gpu }
  async function aiMask(c) {
    if (window.__ffMask) return window.__ffMask(c); /* test hook only */
    let res = null, err = null;
    if (!MOBILE) for (const dev of (await hasGpu()) ? ['webgpu', 'wasm'] : ['wasm']) {
      try { const seg = await loadAI(dev), out = await seg(c), w = out.width, h = out.height, ch = out.channels || 4, s = out.data, d = new Float32Array(w * h); for (let i = 0; i < w * h; i++) d[i] = s[i * ch + ch - 1] / 255; res = { d, w, h }; break } catch (e) { err = e }
    }
    if (!res) { try { res = await runU2(c) } catch (e) { err = e } }
    if (!res) throw err || new Error('cut-out');
    return res;
  }

  /* ---------- cut-out → straighten → auto light ---------- */
  async function cutOut(im, noAuto) {
    const iw = im.naturalWidth || im.width, ih = im.naturalHeight || im.height, k = Math.min(1, 2000 / Math.max(iw, ih)), W = Math.round(iw * k), H = Math.round(ih * k);
    const src = mk(W, H), sx = src.getContext('2d', { willReadFrequently: true }); sx.imageSmoothingQuality = 'high'; sx.drawImage(im, 0, 0, W, H);
    const k2 = Math.min(1, 1024 / Math.max(W, H)), sm = mk(W * k2, H * k2); sm.getContext('2d').drawImage(src, 0, 0, sm.width, sm.height);
    const r = await aiMask(sm);
    const mc = mk(r.w, r.h), mx = mc.getContext('2d'), md = mx.createImageData(r.w, r.h); for (let i = 0; i < r.w * r.h; i++) { md.data[i * 4] = Math.round(r.d[i] * 255); md.data[i * 4 + 3] = 255 } mx.putImageData(md, 0, 0);
    const big = mk(W, H), bx = big.getContext('2d', { willReadFrequently: true }); bx.imageSmoothingQuality = 'high'; bx.drawImage(mc, 0, 0, W, H);
    const A = bx.getImageData(0, 0, W, H).data, P = sx.getImageData(0, 0, W, H), p = P.data;
    const bs = [[], [], []], step = Math.max(2, Math.round((W + H) / 400)), smp = (x, y) => { const i = (y * W + x) * 4; bs[0].push(p[i]); bs[1].push(p[i + 1]); bs[2].push(p[i + 2]) };
    for (let x = 0; x < W; x += step) { smp(x, 2); smp(x, H - 3) } for (let y = 0; y < H; y += step) { smp(2, y); smp(W - 3, y) }
    const med = a => { a.sort((u, v) => u - v); return a[a.length >> 1] }, B = bs.map(med);
    let dev = 0; for (let i = 0; i < bs[0].length; i++) dev += Math.abs(bs[0][i] - B[0]) + Math.abs(bs[1][i] - B[1]) + Math.abs(bs[2][i] - B[2]); dev /= bs[0].length;
    const plain = dev < 28; let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
      const a0 = A[i] / 255; let a;
      if (a0 <= .03) a = 0; else if (a0 >= .97) a = 1;
      else if (plain) { const d = Math.abs(p[i] - B[0]) + Math.abs(p[i + 1] - B[1]) + Math.abs(p[i + 2] - B[2]); a = Math.min(1, Math.max(0, (d - dev - 10) / 45)); if (a0 > .6) a = Math.max(a, (a0 - .6) * 2.5) }
      else a = Math.min(1, Math.max(0, (a0 - .3) / .4));
      if (plain && a > .05 && a < 1) for (let c = 0; c < 3; c++) p[i + c] = Math.min(255, Math.max(0, Math.round((p[i + c] - (1 - a) * B[c]) / a)));
      if (noAuto && a < 1) a = a * a; /* AI result: tighter edge, no light rim */
      p[i + 3] = Math.round(a * 255);
      if (a > .3) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
    }
    if (x1 < 0) throw new Error(t('Δεν βρέθηκε προϊόν στη φωτογραφία.', 'No product found in the photo.'));
    sx.putImageData(P, 0, 0);
    let cut = crop(src, x0, y0, x1, y1);
    if (st.auto && !noAuto) { cut = straighten(cut); autoLight(cut) }
    return { cut, plain };
  }
  function crop(c, x0, y0, x1, y1) { const o = mk(x1 - x0 + 5, y1 - y0 + 5); o.getContext('2d').drawImage(c, -x0 + 2, -y0 + 2); return o }
  function bboxOf(c) { const W = c.width, H = c.height, d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data; let x0 = W, y0 = H, x1 = -1, y1 = -1; for (let y = 0, i = 3; y < H; y++) for (let x = 0; x < W; x++, i += 4) if (d[i] > 76) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y } return x1 < 0 ? null : [x0, y0, x1, y1] }
  /* free straighten: the product's main axis from its shape; tall things only, up to 12° */
  function straighten(c) {
    const W = c.width, H = c.height, s = Math.max(1, Math.round(Math.max(W, H) / 300)), d = c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, W, H).data;
    let n = 0, mx = 0, my = 0; for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) if (d[(y * W + x) * 4 + 3] > 127) { n++; mx += x; my += y }
    if (n < 50) return c; mx /= n; my /= n; let a = 0, b = 0, cc = 0;
    for (let y = 0; y < H; y += s) for (let x = 0; x < W; x += s) if (d[(y * W + x) * 4 + 3] > 127) { const dx = x - mx, dy = y - my; a += dx * dx; b += dy * dy; cc += dx * dy }
    const l1 = (a + b) / 2 + Math.sqrt(((a - b) / 2) ** 2 + cc * cc), l2 = (a + b) / 2 - Math.sqrt(((a - b) / 2) ** 2 + cc * cc);
    if (l2 <= 0 || l1 / l2 < 1.8 || b < a) return c;
    const ang = Math.atan2(l1 - a, cc) * 180 / Math.PI, tiltDeg = ang > 0 ? ang - 90 : ang + 90;
    if (Math.abs(tiltDeg) < .6 || Math.abs(tiltDeg) > 12) return c;
    const r = -tiltDeg * Math.PI / 180, cs = Math.abs(Math.cos(r)), sn = Math.abs(Math.sin(r)), o = mk(W * cs + H * sn, W * sn + H * cs), ox = o.getContext('2d');
    ox.imageSmoothingQuality = 'high'; ox.translate(o.width / 2, o.height / 2); ox.rotate(r); ox.drawImage(c, -W / 2, -H / 2);
    const bb = bboxOf(o); return bb ? crop(o, ...bb) : c;
  }
  /* free light: lift an under-exposed product (levels on luminance, colours kept) */
  function autoLight(c) {
    const x = c.getContext('2d', { willReadFrequently: true }), D = x.getImageData(0, 0, c.width, c.height), p = D.data, h = new Uint32Array(256); let n = 0;
    for (let i = 0; i < p.length; i += 4) if (p[i + 3] > 200) { h[Math.round(.3 * p[i] + .59 * p[i + 1] + .11 * p[i + 2])]++; n++ }
    if (n < 100) return; let s = 0, hi = 255, lo = 0; for (let v = 0; v < 256; v++) { s += h[v]; if (s >= n * .005 && !lo) lo = v; if (s >= n * .995) { hi = v; break } }
    const g = Math.min(1.45, Math.max(1, 246 / Math.max(hi, 1))); if (g < 1.03) return;
    const L = new Uint8ClampedArray(256); for (let v = 0; v < 256; v++) L[v] = Math.round(255 * Math.pow(Math.min(1, v * g / 255), .97));
    for (let i = 0; i < p.length; i += 4) { p[i] = L[p[i]]; p[i + 1] = L[p[i + 1]]; p[i + 2] = L[p[i + 2]] } x.putImageData(D, 0, 0);
  }

  /* ---------- layout & composition ---------- */
  let lockRect = null; /* in the locked series: the product height share and base line of the first product */
  function rectOf(cut, W, H) {
    const m = st.mar / 100, refl = st.shd === 'refl' ? .16 : 0, iw = W * (1 - 2 * m), ih = H * (1 - 2 * m) * (1 - refl);
    const s = Math.min(iw / cut.width, ih / cut.height), w = cut.width * s, h = cut.height * s, x = (W - w) / 2;
    const y = st.pos === 'base' ? H * (1 - m) - H * (1 - 2 * m) * refl - h : H * m + (ih - h) / 2;
    return { x, y, w, h };
  }
  function shadow(x, R) {
    const cx = R.x + R.w / 2, by = R.y + R.h;
    const e = (a, rx, ry, oy) => { x.save(); x.translate(cx, by + oy); x.scale(1, ry / rx); const g = x.createRadialGradient(0, 0, 0, 0, 0, rx); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.55, `rgba(0,0,0,${a * .35})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rx, 0, 7); x.fill(); x.restore() };
    e(.22, R.w * .58, Math.max(4, R.w * .075), -R.w * .01); e(.35, R.w * .38, Math.max(2, R.w * .024), -R.w * .004);
  }
  function reflection(x, cut, R) {
    const rh = R.h * .35, c = mk(R.w, rh), cx = c.getContext('2d'); cx.save(); cx.translate(0, R.h); cx.scale(1, -1); cx.drawImage(cut, 0, 0, R.w, R.h); cx.restore();
    const g = cx.createLinearGradient(0, 0, 0, rh); g.addColorStop(0, 'rgba(0,0,0,.24)'); g.addColorStop(1, 'rgba(0,0,0,0)'); cx.globalCompositeOperation = 'destination-in'; cx.fillStyle = g; cx.fillRect(0, 0, R.w, rh);
    x.drawImage(c, R.x, R.y + R.h + 1);
  }
  function composeFree(cut, W, H) {
    const c = mk(W, H), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.fillStyle = st.bg; x.fillRect(0, 0, W, H);
    const R = rectOf(cut, W, H); if (st.shd === 'soft') shadow(x, R); else if (st.shd === 'refl') reflection(x, cut, R);
    x.drawImage(cut, R.x, R.y, R.w, R.h); return c;
  }
  function onClear(cut, W, H) { const c = mk(W, H), x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; const R = rectOf(cut, W, H); x.drawImage(cut, R.x, R.y, R.w, R.h); return c }
  function bare(cut, W, H) { const c = mk(W, H), x = c.getContext('2d'); x.fillStyle = st.bg; x.fillRect(0, 0, W, H); const R = rectOf(cut, W, H); x.drawImage(cut, R.x, R.y, R.w, R.h); return c }
  /* the real product takes only the AI's soft light: gain = blur(AI) / blur(real), kept gentle */
  /* v1.12: label lock needs a stronger pull to the AI colours (a dark evening photo next to a bright AI picture) */
  function shadeTransfer(cut, ai, R, LIM = [.75, 1.35, .8]) {
    const w = Math.round(R.w), h = Math.round(R.h), P = mk(w, h), px = P.getContext('2d', { willReadFrequently: true }); px.imageSmoothingQuality = 'high'; px.drawImage(cut, 0, 0, w, h);
    const sw = Math.max(8, Math.round(w / 40)), sh = Math.max(8, Math.round(h / 40)), a = mk(sw, sh), b = mk(sw, sh), ax = a.getContext('2d', { willReadFrequently: true }), bx = b.getContext('2d', { willReadFrequently: true });
    ax.imageSmoothingQuality = bx.imageSmoothingQuality = 'high'; ax.drawImage(ai, R.x, R.y, R.w, R.h, 0, 0, sw, sh); bx.drawImage(P, 0, 0, sw, sh);
    const ad = ax.getImageData(0, 0, sw, sh).data, bd = bx.getImageData(0, 0, sw, sh).data, G = mk(sw, sh), gx = G.getContext('2d', { willReadFrequently: true }), gd = gx.createImageData(sw, sh);
    for (let i = 0; i < ad.length; i += 4) { const al = bd[i + 3] / 255; for (let k = 0; k < 3; k++) { let g = 1; if (al > .6) { const rv = bd[i + k] / al; g = (ad[i + k] + 4) / (rv + 4); g = 1 + (Math.min(LIM[1], Math.max(LIM[0], g)) - 1) * LIM[2] } gd.data[i + k] = Math.round(g * 127.5) } gd.data[i + 3] = 255 }
    gx.putImageData(gd, 0, 0); const GB = mk(w, h), gbx = GB.getContext('2d', { willReadFrequently: true }); gbx.imageSmoothingQuality = 'high'; gbx.drawImage(G, 0, 0, w, h);
    const g = gbx.getImageData(0, 0, w, h).data, D = px.getImageData(0, 0, w, h), p = D.data;
    for (let i = 0; i < p.length; i += 4) if (p[i + 3]) for (let k = 0; k < 3; k++) p[i + k] = Math.min(255, p[i + k] * g[i + k] / 127.5);
    px.putImageData(D, 0, 0); return P;
  }
  function whiten(c) { if (!isWhite()) return; const x = c.getContext('2d', { willReadFrequently: true }), D = x.getImageData(0, 0, c.width, c.height), p = D.data; for (let i = 0; i < p.length; i += 4) if (p[i] > 238 && p[i + 1] > 238 && p[i + 2] > 238) p[i] = p[i + 1] = p[i + 2] = 255; x.putImageData(D, 0, 0) }
  let seriesRef = null;
  function aiPrompt(full, withRef, hasLab) {
    const bg = isWhite() ? 'a seamless pure white studio background (#FFFFFF) edge to edge, no gradient, no vignette' : `a seamless plain studio background of exactly this colour: ${st.bg}, edge to edge`;
    const shd = st.shd === 'refl' ? 'a soft natural contact shadow and a subtle soft reflection under the product on a glossy acrylic surface of the same colour' : st.shd === 'none' ? 'no visible shadow' : 'a soft natural contact shadow directly under the product';
    const lock = full && labOn(), withLab = full && lock && hasLab;
    const ref = withRef ? ` REFERENCE: image ${withLab ? 3 : 2} is the approved first photo of this catalogue series — match its camera height, light direction and softness, shadow, background and overall look exactly, so the whole series looks like one photoshoot.` : '';
    if (!full) return `Professional e-commerce product packshot for an online shop catalogue. ${cat().ai} Do NOT change the product: same shape, size, position in the frame, label, text and colours. Make ${bg}, completely uniform and empty (no studio equipment, no lights, no walls), soft even studio light, ${shd}. True-to-life colours.${ref} No props, no added text, no watermark, no people, no hands.`;
    return [
      'Recreate this exact product as a high-end commercial e-commerce packshot, exactly as a top studio product photographer would shoot it for a premium online shop.',
      lock ? 'CAMERA: keep EXACTLY the same camera angle, perspective, position, size and outline of the product as in the first image. Do not rotate, turn, tilt, move, re-frame or re-shape the product in any way — only the light, the glass, the materials and the clean-up change.' : 'CAMERA: perfectly straight-on front view at the product\'s mid-height, long lens look (100 mm), no perspective distortion: vertical edges perfectly vertical and parallel, the product perfectly upright, centred and symmetrical. Correct any tilt, wrong camera angle, top-down view or wide-angle phone distortion of the input photo.',
      'LIGHT: soft, even, high-end commercial studio light on the product: smooth specular highlights that follow its shape, gentle edge highlights, no harsh glare, no hot spots, neutral white balance, no colour cast, correct exposure, rich true-to-life colours. The lights themselves must NOT be visible.',
      'CLEAN-UP: remove dust, fingerprints, scratches, dents, creases, price stickers, reflections of the room, hands and anything that is not the product.',
      `BACKGROUND: ${bg}, completely uniform and empty: no studio equipment, no lights, no softboxes, no light tent, no walls, no corners, no floor line, no horizon, no table edge. Only the product on the background, with a faint soft shadow right under it.`,
      withLab ? 'LABEL: image 2 is a sharp close-up of the real label of this exact product. Copy its text, numbers, logos and layout letter by letter onto the product. Never redraw, rewrite, invent or translate any text; if a word is too small to read, keep it as it is in the photo.' : '',
      'PRODUCT FIDELITY (most important): it must be the SAME product — same shape and proportions, same materials, same colours, same cap or lid, same label design, logos and every word and number of the text, letter by letter. Do not invent, translate, add or change any text. Keep all text crisp and readable.',
      cat().ai, shoes() ? shot().ai + ' Keep exactly this camera angle.' : '',
      'Show the whole product, nothing cut off, with clear space around it.' + ref,
      'No props, no added text, no watermark, no people, no hands.'
    ].filter(Boolean).join(' ');
  }
  /* v1.10 label lock: the real label goes back onto the Premium picture */
  const labOn = () => st.lab || st.cat === 'pharma';
  /* where the label is (v1.12): the band of rows full of lettering, across the whole product — one solid band, no patches */
  function textMask(c) {
    const W = c.width, H = c.height, k = Math.min(1, 500 / Math.max(W, H)), w = Math.max(8, Math.round(W * k)), h = Math.max(8, Math.round(H * k));
    const s = mk(w, h), sx = s.getContext('2d', { willReadFrequently: true }); sx.drawImage(c, 0, 0, w, h);
    const d = sx.getImageData(0, 0, w, h).data, L = new Float32Array(w * h), A = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) { L[i] = .3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2]; A[i] = d[i * 4 + 3] > 200 }
    const sc = new Float32Array(h);
    for (let y = 1; y < h - 1; y++) { let n = 0, p = 0; for (let x = 1; x < w - 1; x++) { const i = y * w + x; if (!A[i]) continue; p++; if (!A[i - 1] || !A[i + 1] || !A[i - w] || !A[i + w]) continue; if (Math.abs(L[i + 1] - L[i - 1]) + Math.abs(L[i + w] - L[i - w]) > 30) n++ } sc[y] = p > w * .05 ? n / p : 0 }
    const r = Math.max(1, Math.round(h * .01)), sm = new Float32Array(h); for (let y = 0; y < h; y++) { let t = 0, m = 0; for (let q = y - r; q <= y + r; q++) if (q >= 0 && q < h) { t += sc[q]; m++ } sm[y] = t / m }
    /* rows with lettering, small gaps closed; the longest run is the label */
    const on = Array.from(sm, v => v > .05), gap = Math.round(h * .03); let best = [0, -1], a = -1, last = -1e9;
    for (let y = 0; y < h; y++) if (on[y]) { if (y - last > gap) a = y; last = y; if (y - a > best[1] - best[0]) best = [a, y] }
    if (best[1] - best[0] < h * .08) return null;
    const y0 = best[0], y1 = best[1];
    const m = mk(W, H), mx = m.getContext('2d'); mx.drawImage(c, 0, 0); mx.globalCompositeOperation = 'source-in'; mx.fillStyle = '#fff'; mx.fillRect(0, 0, W, H);
    /* keep only the band, with soft top and bottom edges */
    const f = Math.max(2, (y1 - y0) / k * .02), Y0 = y0 / k + f, Y1 = (y1 + 1) / k - f, g = mx.createLinearGradient(0, Y0 - f, 0, Y1 + f);
    const H2 = Y1 - Y0 + 2 * f; g.addColorStop(0, 'rgba(0,0,0,0)'); g.addColorStop(Math.min(.49, 2 * f / H2), 'rgba(0,0,0,1)'); g.addColorStop(Math.max(.51, 1 - 2 * f / H2), 'rgba(0,0,0,1)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    mx.globalCompositeOperation = 'destination-in'; mx.fillStyle = g; mx.fillRect(0, 0, W, H); mx.globalCompositeOperation = 'source-over';
    return m;
  }
  /* v1.12: the real label takes the AI's colours and brightness as a whole (mean and contrast per channel, measured on the label band) — no local patches, so no coloured halos */
  function colourMatch(real, ai, M) {
    const w = real.width, h = real.height, gr = c => c.getContext('2d', { willReadFrequently: true }).getImageData(0, 0, w, h);
    const R = gr(real), A = gr(ai), Mk = gr(M), r = R.data, a = A.data, m = Mk.data, S = [[0, 0, 0, 0, 0], [0, 0, 0, 0, 0], [0, 0, 0, 0, 0]]; let n = 0;
    for (let i = 0; i < r.length; i += 16) if (m[i + 3] > 200 && r[i + 3] > 200 && a[i + 3] > 200) { n++; for (let c = 0; c < 3; c++) { S[c][0] += r[i + c]; S[c][1] += r[i + c] * r[i + c]; S[c][2] += a[i + c]; S[c][3] += a[i + c] * a[i + c] } }
    if (n < 50) return real; const F = S.map(t => { const mr = t[0] / n, ma = t[2] / n, sr = Math.sqrt(Math.max(1, t[1] / n - mr * mr)), sa = Math.sqrt(Math.max(1, t[3] / n - ma * ma)), k = Math.min(2.2, Math.max(.6, sa / sr)); return [mr, ma, k] });
    for (let i = 0; i < r.length; i += 4) for (let c = 0; c < 3; c++) r[i + c] = (r[i + c] - F[c][0]) * F[c][2] + F[c][1];
    const o = mk(w, h); o.getContext('2d').putImageData(R, 0, 0); return o;
  }
  /* edges at low size, for lining the real photo up with the AI picture */
  function edgesOf(c, w, h, grow) {
    const s = mk(w, h), x = s.getContext('2d', { willReadFrequently: true }); x.drawImage(c, 0, 0, w, h); const d = x.getImageData(0, 0, w, h).data, L = new Float32Array(w * h), E = new Uint8Array(w * h);
    for (let i = 0; i < w * h; i++) L[i] = d[i * 4 + 3] > 200 ? .3 * d[i * 4] + .59 * d[i * 4 + 1] + .11 * d[i * 4 + 2] : -999;
    for (let y = 1; y < h - 1; y++) for (let xx = 1; xx < w - 1; xx++) { const i = y * w + xx; if (L[i] < 0 || L[i - 1] < 0 || L[i + 1] < 0 || L[i - w] < 0 || L[i + w] < 0) continue; E[i] = Math.abs(L[i + 1] - L[i - 1]) + Math.abs(L[i + w] - L[i - w]) > 45 }
    if (!grow) return E; const G = new Uint8Array(w * h); for (let y = 1; y < h - 1; y++) for (let xx = 1; xx < w - 1; xx++) { const i = y * w + xx; G[i] = E[i] | E[i - 1] | E[i + 1] | E[i - w] | E[i + w] | E[i - w - 1] | E[i - w + 1] | E[i + w - 1] | E[i + w + 1] } return G;
  }
  /* the real product lined up on the AI product (small shift and scale search), with the AI light; only the label block is kept.
     If the AI moved or re-shaped the product too much, the label cannot be locked safely → null */
  function labelLock(real, ai) {
    const w = ai.width, h = ai.height, R2 = mk(w, h), rx = R2.getContext('2d'); rx.imageSmoothingQuality = 'high'; rx.drawImage(real, 0, 0, w, h);
    const M = textMask(R2); if (!M) return null;
    const k = 300 / Math.max(w, h), sw = Math.round(w * k), sh = Math.round(h * k), Ea = edgesOf(ai, sw, sh, true), Er = edgesOf(R2, sw, sh, false), Mm = edgesOf(M, sw, sh, false);
    const ms = mk(sw, sh), msx = ms.getContext('2d', { willReadFrequently: true }); msx.drawImage(M, 0, 0, sw, sh); const mdat = msx.getImageData(0, 0, sw, sh).data;
    const P = []; for (let y = 0; y < sh; y++) for (let x = 0; x < sw; x++) { const i = y * sw + x; if (Er[i] && mdat[i * 4 + 3] > 128) P.push(x, y) }
    if (P.length < 120) return null; if (P.length > 3000) { const q = [], st3 = P.length / 3000; for (let i = 0; i < 1500; i++) { const j = Math.floor(i * st3) * 2; q.push(P[j], P[j + 1]) } P.length = 0; P.push(...q) } const cx = sw / 2, cy = sh / 2;
    const score = (sx, sy, dx, dy) => { let n = 0; for (let i = 0; i < P.length; i += 2) { const X = Math.round(cx + (P[i] - cx) * sx + dx), Y = Math.round(cy + (P[i + 1] - cy) * sy + dy); if (X >= 0 && Y >= 0 && X < sw && Y < sh && Ea[Y * sw + X]) n++ } return n / (P.length / 2) };
    let bs = { v: -1 }; const D = Math.round(Math.max(sw, sh) * .06);
    for (let sx = .85; sx <= 1.151; sx += .025) for (let sy = .85; sy <= 1.151; sy += .025) for (let dx = -D; dx <= D; dx += 3) for (let dy = -D; dy <= D; dy += 3) { const v = score(sx, sy, dx, dy); if (v > bs.v) bs = { v, sx, sy, dx, dy } }
    const c0 = bs; for (let sx = c0.sx - .02; sx <= c0.sx + .021; sx += .01) for (let sy = c0.sy - .02; sy <= c0.sy + .021; sy += .01) for (let dx = c0.dx - 2; dx <= c0.dx + 2; dx++) for (let dy = c0.dy - 2; dy <= c0.dy + 2; dy++) { const v = score(sx, sy, dx, dy); if (v > bs.v) bs = { v, sx, sy, dx, dy } }
    /* and the other way round: the AI's own lettering inside the label must sit on the real lettering, or the AI wrote something else */
    /* the label is laid on the full width of the AI product (the AI often makes it a little wider); height and position follow the match */
    const tr = (src) => { const o = mk(w, h), x = o.getContext('2d'); x.imageSmoothingQuality = 'high'; x.translate(w / 2, h / 2 + bs.dy / k); x.scale(1, bs.sy); x.drawImage(src, -w / 2, -h / 2); return o };
    const R3 = tr(R2), M3 = tr(M);
    /* safe only if the AI kept the shape: most real letters land on AI letters and the size hardly changed */
    labelLock.last = bs; const lim = bs.v >= .9 ? .15 : .08; if (bs.v < .82 || Math.abs(bs.sx - 1) > lim || Math.abs(bs.sy - 1) > lim) return null;
    const lit = colourMatch(R3, ai, M3), lx = lit.getContext('2d');
    lx.globalCompositeOperation = 'destination-in'; lx.drawImage(M3, 0, 0); lx.drawImage(ai, 0, 0);
    const o = mk(w, h), ox = o.getContext('2d'); ox.drawImage(ai, 0, 0); ox.drawImage(lit, 0, 0); return o;
  }
  /* a sharp close-up of the label for the AI (v1.10, point 3) */
  function labelCrop(cut) {
    const M = textMask(cut); if (!M) return null; const bb = bboxOf(M); if (!bb) return null;
    const [x0, y0, x1, y1] = bb, pw = (x1 - x0) * .06, ph = (y1 - y0) * .06, X = Math.max(0, x0 - pw), Y = Math.max(0, y0 - ph), Wd = Math.min(cut.width, x1 + pw) - X, Hd = Math.min(cut.height, y1 + ph) - Y;
    const k = Math.min(1, 1536 / Math.max(Wd, Hd)), c = mk(Wd * k, Hd * k), x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.imageSmoothingQuality = 'high'; x.drawImage(cut, X, Y, Wd, Hd, 0, 0, c.width, c.height);
    return c.toDataURL('image/jpeg', .92).split(',')[1];
  }
  /* full mode: find the product in the AI picture and re-frame it, so size and base line follow the settings (same for the whole series) */
  function reframe(c, W, H) {
    const x = c.getContext('2d', { willReadFrequently: true }), d = x.getImageData(0, 0, c.width, c.height).data, w = c.width, h = c.height;
    const bc = [parseInt(st.bg.slice(1, 3), 16), parseInt(st.bg.slice(3, 5), 16), parseInt(st.bg.slice(5, 7), 16)];
    let x0 = w, y0 = h, x1 = -1, y1 = -1; const s = 2;
    for (let y = 0; y < h; y += s) for (let xx = 0; xx < w; xx += s) { const i = (y * w + xx) * 4; if (Math.abs(d[i] - bc[0]) + Math.abs(d[i + 1] - bc[1]) + Math.abs(d[i + 2] - bc[2]) > 110) { if (xx < x0) x0 = xx; if (xx > x1) x1 = xx; if (y < y0) y0 = y; if (y > y1) y1 = y } }
    if (x1 < 0 || x1 - x0 < w * .05) return c;
    const R = rectOf({ width: x1 - x0 + 1, height: y1 - y0 + 1 }, W, H), k = R.h / (y1 - y0 + 1);
    const o = mk(W, H), ox = o.getContext('2d'); ox.fillStyle = st.bg; ox.fillRect(0, 0, W, H); ox.imageSmoothingQuality = 'high';
    ox.drawImage(c, R.x - x0 * k, R.y - y0 * k, w * k, h * k); return o;
  }
  async function aiRun(cut, W, H, full) {
    const sc = (full ? 1536 : 1024) / Math.max(W, H), B = bare(cut, W * sc, H * sc);
    const lab = full && labOn() ? labelCrop(cut) : null;
    const parts = [{ text: aiPrompt(full, !!(st.lock && seriesRef), !!lab) }, { inlineData: { mimeType: 'image/jpeg', data: B.toDataURL('image/jpeg', .9).split(',')[1] } }];
    if (lab) parts.push({ inlineData: { mimeType: 'image/jpeg', data: lab } });
    if (st.lock && seriesRef) parts.push({ inlineData: { mimeType: 'image/jpeg', data: seriesRef.split(',')[1] } });
    const body = { contents: [{ parts }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: st.fmt, imageSize: '2K' } } };
    const base = get('ffcam_ai_model') || 'gemini-nano-banana-2.1';
    /* full mode with the owner's own key: the Pro image model keeps label text better; falls back if it fails */
    let j; if (full && own()) { try { j = await callGemini('gemini-3-pro-image', body) } catch (e) { j = await callGemini(base === 'gemini-3-pro-image' ? 'gemini-nano-banana-2.1' : base, body) } }
    else j = await callGemini(base === 'gemini-3-pro-image' && !own() ? 'gemini-nano-banana-2.1' : base, body);
    let u = null; for (const c of j.candidates || []) for (const p of (c.content && c.content.parts) || []) { const d = p.inlineData || p.inline_data; if (d && d.data) u = 'data:' + (d.mimeType || d.mime_type || 'image/png') + ';base64,' + d.data }
    if (!u) throw new Error(t('Το AI δεν έστειλε εικόνα.', 'The AI sent no image.'));
    put('ffcam_ai_count', String(+(get('ffcam_ai_count') || 0) + 1));
    const im = await loadImg(u); let c = mk(W, H); const x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, W, H);
    if (full) { busy(t('Καθαρίζω το αποτέλεσμα…', 'Cleaning the result…')); const r2 = await cutOut(c, true); if (!labOn()) return { cut: r2.cut }; busy(t('Βάζω την αληθινή ετικέτα…', 'Putting back the real label…')); const lk = labelLock(cut, r2.cut); return lk ? { cut: lk, locked: true } : { cut: r2.cut, unlock: true } }
    whiten(c); const R = rectOf(cut, W, H), lit = shadeTransfer(cut, c, R); x.drawImage(lit, R.x, R.y, R.w, R.h);
    return { bg: c, cut: lit, R };
  }

  /* ---------- run ---------- */
  const loadImg = src => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => no(new Error(t('Δεν ανοίγει η εικόνα.', 'Cannot open the image.'))); if (src instanceof Blob) { const u = URL.createObjectURL(src); i.src = u } else i.src = src });
  const busy = m => { $('busy').hidden = !m; if (m) $('busyT').textContent = m };
  const series = []; let cur = null, queue = [];
  function fname(n, png, sx) { return `${(st.pre || 'product').trim().replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '') || 'product'}-${String(n).padStart(2, '0')}${sx ? '-' + sx : ''}.${(png == null ? outPng() : png) ? 'png' : 'jpg'}` }
  async function make(srcCanvasOrFile) {
    const im = srcCanvasOrFile instanceof HTMLCanvasElement ? srcCanvasOrFile : await loadImg(srcCanvasOrFile);
    busy(t('Κόβω το προϊόν…', 'Cutting out the product…')); await new Promise(r => setTimeout(r, 30));
    const { cut, plain } = await cutOut(im), [W, H] = FMT[st.fmt];
    let out = null, note = '', ai = false;
    if (st.ai === 'full' && hasCode()) {
      const full = st.ai === 'full';
      busy(full ? t('✨✨ Premium: φως, γωνία και καθάρισμα… (20–60″)', '✨✨ Premium: light, angle and clean-up… (20–60 s)') : t('✨ Απλό: φως στούντιο… (15–40″)', '✨ Simple: studio light… (15–40 s)'));
      try { out = await aiRun(cut, W, H, full); ai = true; if (full) note = out.unlock ? t('⚠️ Το AI άλλαξε πολύ το σχήμα και δεν μπόρεσα να βάλω την αληθινή ετικέτα. Έλεγξε τα γράμματα ή πάτα «Ξανά».', '⚠️ The AI changed the shape too much, so the real label could not be put back. Check the lettering or press “Again”.') : out.locked ? (t('🏷 Η ετικέτα είναι η αληθινή από τη φωτογραφία σου.', '🏷 The label is the real one from your photo.') + (cut.height < 1100 ? t(' Το προϊόν ήταν μικρό στη φωτογραφία — πλησίασε το κινητό για πιο καθαρά γράμματα.', ' The product was small in the photo — come closer for sharper lettering.') : '')) : t('⚠️ Το AI ξαναέφτιαξε το προϊόν — έλεγξε ότι η ετικέτα είναι σωστή.', '⚠️ The AI rebuilt the product — check that the label is right.') }
      catch (e) { note = t('AI: ', 'AI: ') + e.message + t(' — βγήκε δωρεάν, χωρίς AI (καμία χρέωση).', ' — made free, without AI (no charge).') }
    }
    const png = outPng();
    if (out && out.bg && !png) out = out.bg;
    else if (out && out.R && png) { const o = mk(W, H); o.getContext('2d').drawImage(out.cut, out.R.x, out.R.y, out.R.w, out.R.h); out = o }
    else { const pc = (out && out.cut) || cut; out = png ? onClear(pc, W, H) : composeFree(pc, W, H) }
    if (!plain && !(ai && st.ai === 'full')) note = (note ? note + ' ' : '') + t('Συμβουλή: σε απλό λευκό φόντο το κόψιμο βγαίνει πιο καθαρό.', 'Tip: on a plain white background the cut-out is cleaner.');
    if (st.lock && ai && !seriesRef) { const r = mk(768 * W / Math.max(W, H), 768 * H / Math.max(W, H)), rx = r.getContext('2d'); rx.fillStyle = '#fff'; rx.fillRect(0, 0, r.width, r.height); rx.drawImage(out, 0, 0, r.width, r.height); seriesRef = r.toDataURL('image/jpeg', .85) }
    const blob = await new Promise(ok => out.toBlob(ok, png ? 'image/png' : 'image/jpeg', .92));
    return { blob, url: URL.createObjectURL(blob), ai, note, angle: ai && st.ai === 'full', png };
  }
  async function run(srcs) {
    if (srcs.length > 1) { /* library batch: everything straight into the series */
      let ok = 0, err = ''; for (let i = 0; i < srcs.length; i++) { try { busy(t(`Προϊόν ${i + 1} από ${srcs.length}…`, `Product ${i + 1} of ${srcs.length}…`)); const r = await make(srcs[i]); series.push(Object.assign(r, { name: fname(series.length + 1, r.png) })); ok++ } catch (e) { err = e.message } }
      busy(null); serUi(); openSer(); $('serSt').textContent = t(`Μπήκαν ${ok} προϊόντα.`, `${ok} products added.`) + (err ? ' ' + err : ''); return;
    }
    try { cur = await make(srcs[0]); cur.src = srcs[0]; if (shoes()) cur.shot = shot().k; busy(null); showRes() }
    catch (e) { busy(null); alert(e.message || String(e)) }
  }
  function showRes() {
    $('shoot').hidden = true; $('result').hidden = false; $('resImg').src = cur.url;
    $('resT').textContent = t('Έτοιμο', 'Ready'); $('resS').textContent = `${FMT[st.fmt].join('×')} · ${cur.png ? t('PNG χωρίς φόντο', 'PNG, no background') : 'JPG ' + st.bg.toUpperCase()}${cur.ai ? (cur.angle ? ' · Premium ✨✨' : ' · ' + t('Απλό ✨', 'Simple ✨')) : ' · ' + t('Απλό · δωρεάν', 'Simple · free')}`;
    $('resNote').textContent = cur.note || ''; $('resNote').className = 'note' + (cur.angle ? ' warn' : '');
  }
  function backToShoot() { $('result').hidden = true; $('shoot').hidden = false; if (!stream && get('ffprod_cam') === '1') camOn() }
  $('saveNext').onclick = async () => {
    if (!cur) return; const name = fname(series.length + 1, cur.png, cur.shot), f = new File([cur.blob], name, { type: cur.blob.type });
    series.push(Object.assign(cur, { name })); serUi(); const item = cur; cur = null;
    if (navigator.canShare && navigator.canShare({ files: [f] })) { try { await navigator.share({ files: [f] }) } catch (e) { if (e && e.name !== 'AbortError') dl(f, name) } }
    else dl(item.blob, name);
    if (shoes() && item.shot) { st.shot = (st.shot + 1) % 4; saveSet(); shotUi() }
    backToShoot();
  };
  $('redo').onclick = () => { if (cur) URL.revokeObjectURL(cur.url); cur = null; backToShoot() };

  /* ---------- series ---------- */
  function serUi() { $('serN').textContent = $('serN2').textContent = series.length; $('serGrid').innerHTML = series.map((s, i) => `<figure><img src="${s.url}" alt=""><button data-x="${i}" aria-label="✕">✕</button><figcaption>${esc(s.name)}${s.ai ? ' ✨' : ''}</figcaption></figure>`).join('') }
  const openSer = () => { $('serSheet').hidden = false };
  $('serBtn').onclick = $('serBtn2').onclick = openSer;
  $('serGrid').onclick = e => { const b = e.target.closest('[data-x]'); if (!b) return; const s = series.splice(+b.dataset.x, 1)[0]; if (s) URL.revokeObjectURL(s.url); series.forEach((s, i) => s.name = fname(i + 1, s.png)); serUi() };
  $('serAll').onclick = async () => {
    if (!series.length) return; const F = series.map(s => new File([s.blob], s.name, { type: s.blob.type }));
    if (navigator.canShare && navigator.canShare({ files: F })) { try { await navigator.share({ files: F }) } catch (e) { if (e && e.name !== 'AbortError') zipDl(F) } } else zipDl(F);
  };
  $('serZip').onclick = () => { if (series.length) zipDl(series.map(s => new File([s.blob], s.name, { type: s.blob.type }))) };
  $('serNew').onclick = () => { if (series.length && !confirm(t('Να ξεκινήσει νέα σειρά; Η τωρινή θα σβηστεί από εδώ.', 'Start a new series? The current one will be cleared here.'))) return; series.splice(0).forEach(s => URL.revokeObjectURL(s.url)); seriesRef = null; serUi(); $('serSheet').hidden = true };
  function dl(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000) }
  async function zipDl(F) { dl(await zip(F), ((st.pre || 'products').trim() || 'products') + '.zip'); $('serSt').textContent = t(`✓ ZIP με ${F.length} φωτογραφίες.`, `✓ ZIP with ${F.length} photos.`) }
  const CRC = (() => { const T = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0 } return T })();
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0 };
  async function zip(F) {
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0; const N = new Date(), dt = (N.getHours() << 11) | (N.getMinutes() << 5) | (N.getSeconds() >> 1), dd = ((N.getFullYear() - 1980) << 9) | ((N.getMonth() + 1) << 5) | N.getDate();
    for (const f of F) {
      const d = new Uint8Array(await f.arrayBuffer()), n = enc.encode(f.name), c = crc32(d);
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(10, dt, true); h.setUint16(12, dd, true); h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
      parts.push(h.buffer, n, d);
      const e = new DataView(new ArrayBuffer(46)); e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x0800, true); e.setUint16(12, dt, true); e.setUint16(14, dd, true); e.setUint32(16, c, true); e.setUint32(20, d.length, true); e.setUint32(24, d.length, true); e.setUint16(28, n.length, true); e.setUint32(42, off, true);
      cen.push(e.buffer, n); off += 30 + n.length + d.length;
    }
    const cs = cen.reduce((s, b) => s + b.byteLength, 0), end = new DataView(new ArrayBuffer(22)); end.setUint32(0, 0x06054b50, true); end.setUint16(8, F.length, true); end.setUint16(10, F.length, true); end.setUint32(12, cs, true); end.setUint32(16, off, true);
    return new Blob([...parts, ...cen, end.buffer], { type: 'application/zip' });
  }

  /* ---------- settings sheet ---------- */
  const BGS = [['#ffffff', t('Λευκό', 'White')], ['#f2f2f2', t('Γκρι', 'Grey')], ['#f4efe6', t('Κρεμ', 'Cream')], ['#111111', t('Μαύρο', 'Black')]];
  const SEG = { sOut: ['out', [['png', t('PNG χωρίς φόντο', 'PNG, no background')], ['jpg', t('JPG σε φόντο', 'JPG on background')]]], sShd: ['shd', [['none', t('Καμία', 'None')], ['soft', t('Απαλή', 'Soft')], ['refl', t('Αντανάκλαση', 'Reflection')]]], sFmt: ['fmt', [['1:1', '2000×2000'], ['4:5', '1600×2000'], ['3:4', '1500×2000']]], sPos: ['pos', [['base', t('Ίδια βάση', 'Same base')], ['center', t('Κέντρο', 'Centred')]]] };
  function setUi() {
    const custom = !BGS.some(b => b[0] === st.bg);
    $('sBg').innerHTML = BGS.map(([k, n]) => `<button data-bg="${k}" aria-pressed="${st.bg === k}"><i style="background:${k}"></i>${n}</button>`).join('') + `<label style="${custom ? 'outline:2px solid #1a1815' : ''}"><i style="width:22px;height:22px;border-radius:50%;display:block;margin:0 auto 3px;border:1px solid #cfc8bc;background:${custom ? st.bg : 'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)'}"></i>${t('Άλλο', 'Other')}<input type="color" id="sBgC" value="${st.bg}"></label>`;
    $('sBgC').onchange = e => { st.bg = e.target.value.toLowerCase(); changed() };
    for (const id in SEG) { const [k, L] = SEG[id]; $(id).innerHTML = L.map(([v, n]) => `<button data-v="${v}" aria-pressed="${st[k] === v}">${n}</button>`).join(''); $(id).onclick = e => { const b = e.target.closest('button'); if (b) { st[k] = b.dataset.v; changed() } } }
    tierUi(); $('sAuto').checked = st.auto; $('sLock').checked = st.lock; $('sLab').checked = labOn(); $('sLab').disabled = st.cat === 'pharma'; $('sMar').value = st.mar; $('sMarO').textContent = st.mar + '%'; $('sPre').value = st.pre;
    $('vb').textContent = $('vb2').textContent = `v${VER} · build ${BUILD}`;
    $('ver').textContent = `Foodfoto Product v${VER} · build ${BUILD} · by Lambros Kazan`;
  }
  function catUi() {
    $('cats').innerHTML = CATS.map(c => `<button data-c="${c.k}" aria-pressed="${st.cat === c.k}"><span>${c.ic}</span>${c.n}</button>`).join('');
    $('catTip').textContent = cat().tip; shotUi(); mktUi();
  }
  function shotUi() {
    const on = shoes(); $('shots').hidden = !on; if (!on) return;
    $('shots').innerHTML = SHOTS.map((s, i) => `<button data-s="${i}" aria-pressed="${st.shot % 4 === i}"><i>${s.ic}</i>${s.n}</button>`).join('');
    $('catTip').textContent = `${st.shot % 4 + 1}/4 · ${shot().tip}`;
  }
  $('shots').onclick = e => { const b = e.target.closest('button[data-s]'); if (b) { st.shot = +b.dataset.s; saveSet(); shotUi() } };
  function mktUi() {
    $('mkts').innerHTML = `<span>${t('Για:', 'For:')}</span>` + MKT.map(m => `<button data-m="${m.k}" aria-pressed="${st.mkt === m.k}">${m.n}</button>`).join('');
    $('mktTip').textContent = mkt() ? mkt().tip : ''; $('mktTip').hidden = !mkt();
  }
  $('mkts').onclick = e => { const b = e.target.closest('button[data-m]'); if (!b) return; st.mkt = st.mkt === b.dataset.m ? '' : b.dataset.m; if (mkt()) Object.assign(st, mkt().set); seriesRef = null; saveSet(); setUi(); mktUi(); creditsUi() };
  $('cats').onclick = e => { const b = e.target.closest('button[data-c]'); if (!b || b.dataset.c === st.cat) return; st.cat = b.dataset.c; Object.assign(st, { bg: '#ffffff' }, cat().set, mkt() ? mkt().set : {}); st.shot = 0; seriesRef = null; saveSet(); catUi(); setUi(); creditsUi() };
  function changed() { if (st.lock && series.length) seriesRef = null; saveSet(); setUi(); creditsUi() }
  $('sBg').onclick = e => { const b = e.target.closest('button[data-bg]'); if (b) { st.bg = b.dataset.bg; changed() } };
  /* the levels, with what each one does and costs (1 credit = 1 AI image, shown to customers);
     v1.07: credits, not money (Lambros, 21 Dec 2026): Simple 5, Premium 9 credits per image; 1 credit = 0,05 € (so 0,25 € / 0,45 €); real Google cost ~$0.05 / ~$0.13 */
  const AIS = [
    ['safe', t('Απλό', 'Simple'), () => t('Δωρεάν', 'Free'), () => mkt() ? t(`Κόψιμο, ίσιωμα και αυτόματο φως μέσα στο κινητό. Για ${mkt().n} βγαίνει JPG σε φόντο, όπως το θέλει. Χωρίς AI, χωρίς χρέωση.`, `Cut-out, straighten and auto light on the phone. For ${mkt().n} it comes out as JPG on a background, as required. No AI, no charge.`) : t('Κόψιμο, ίσιωμα και αυτόματο φως μέσα στο κινητό. Βγαίνει PNG χωρίς φόντο. Χωρίς AI, χωρίς χρέωση.', 'Cut-out, straighten and auto light on the phone. Comes out as PNG with no background. No AI, no charge.')],
    ['full', 'Premium ✨✨', () => t('9 μονάδες', '9 credits'), () => (labOn() ? t('Το AI κάνει φως, γυαλί και καθάρισμα σαν στούντιο. Η ετικέτα μένει η αληθινή από τη φωτογραφία σου. Η φωτογραφία στέλνεται στη Google για επεξεργασία.', 'The AI does studio light, glass and clean-up. The label stays the real one from your photo. The photo is sent to Google for processing.') : t('Το AI ξαναφτιάχνει φως, γωνία και καθάρισμα — σαν φωτογράφιση στούντιο. Έλεγχε την ετικέτα. Η φωτογραφία στέλνεται στη Google για επεξεργασία.', 'The AI redoes light, angle and clean-up — like a studio shoot. Check the label. The photo is sent to Google for processing.'))]];
  /* v1.09 (Lambros, 21 Dec 2026): Simple = free on the phone, transparent PNG only; the background, file and shadow settings are for Premium */
  function simpleUi() { const on = st.ai === 'safe'; ['sOut', 'sBg', 'sShd'].forEach(id => { const el = $(id), l = el.previousElementSibling; el.hidden = on; if (l && l.classList.contains('lbl')) l.hidden = on }) }
  function tierUi() {
    const h = AIS.map(([v, n, c]) => `<button data-v="${v}" aria-pressed="${st.ai === v}"><b>${n}</b><small>${c()}</small></button>`).join('');
    $('tiers').innerHTML = h; $('sAi').innerHTML = h; let d = AIS.find(a => a[0] === st.ai)[3]; if (typeof d === 'function') d = d(); $('tierTxt').textContent = d; $('sAiN').textContent = d; simpleUi();
  }
  $('tiers').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v === 'full' && !hasCode()) return askCode(); st.ai = b.dataset.v; changed() };
  $('sAi').onclick = e => { const b = e.target.closest('button'); if (!b) return; if (b.dataset.v === 'full' && !hasCode()) { $('setSheet').hidden = true; return askCode() } st.ai = b.dataset.v; changed() };
  $('sAuto').onchange = e => { st.auto = e.target.checked; changed() }; $('sLab').onchange = e => { st.lab = e.target.checked; changed() }; $('sLock').onchange = e => { st.lock = e.target.checked; if (!st.lock) seriesRef = null; changed() };
  $('sMar').oninput = e => { st.mar = +e.target.value; $('sMarO').textContent = st.mar + '%' }; $('sMar').onchange = () => changed();
  $('sPre').onchange = e => { st.pre = e.target.value.trim(); saveSet(); series.forEach((s, i) => s.name = fname(i + 1, s.png)); serUi() };
  $('setBtn').onclick = $('setBtn2').onclick = () => { setUi(); $('setSheet').hidden = false };
  document.querySelectorAll('.sheet').forEach(s => s.addEventListener('click', e => { if (e.target === s || e.target.closest('[data-close]')) s.hidden = true }));

  if (get('ffprod_intro') !== '0') $('introBox').hidden = false; $('introX').onclick = () => { $('introBox').hidden = true; put('ffprod_intro', '0') };
  setUi(); catUi(); serUi(); gate();
  if (get('ffprod_cam') === '1' && !MOBILE) camOn();
  window.FFProduct = { VER, BUILD, _test: { textMask, labelLock, labelCrop, cutOut, straighten, composeFree, shadeTransfer, st, series } };
})();
