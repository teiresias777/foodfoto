/* Foodfoto Cam · Social v1.01 (test) — by Lambros Kazan
   Post 4:5, Story 9:16 and Square templates from the final photo (also AI Studio results),
   Greek caption + hashtags with Gemini, and a daily idea from a Greek food-business calendar.
   Visible only where AI Studio is on (localStorage ffcam_ai === '1'); uses the same Gemini key. */
(function () {
  const $ = id => document.getElementById(id);
  const get = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch (e) {} };
  if (/[?&]ai\b/.test(location.search)) put('ffcam_ai', '1');
  if (get('ffcam_ai') !== '1') return;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));

  const FMT = [['post', 'Post 4:5', 1080, 1350], ['story', 'Story 9:16', 1080, 1920], ['sq', 'Τετράγωνο', 1080, 1080]];
  const STY = [['clean', 'Καθαρό'], ['band', 'Όνομα + τιμή'], ['day', 'Πιάτο ημέρας'], ['offer', 'Προσφορά']];
  const st = { fmt: 'post', sty: 'band', url: '' };

  /* ---------- UI ---------- */
  const acc = document.createElement('details'); acc.className = 'acc'; acc.name = 'acc'; acc.id = 'xsSoc';
  acc.innerHTML = `<summary>📣 Social</summary>
  <div id="scBox" style="margin:6px 0 10px;padding:14px;border:1px solid #c9a86a;border-radius:14px;background:rgba(201,168,106,.06)">
    <p class="note" style="text-align:left;margin:0 0 10px">Έτοιμα post και story από την τελική φωτογραφία, με λεζάντα στα ελληνικά. <small style="opacity:.7">δοκιμή</small></p>
    <div id="scIdea" style="text-align:left;padding:10px 12px;border-radius:12px;background:rgba(201,168,106,.12);margin-bottom:10px;font-size:14px;line-height:1.45"></div>
    <div class="chips" id="scFmt"></div>
    <div class="chips" id="scSty" style="margin-top:6px"></div>
    <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:8px">
      <input id="scShop" placeholder="Όνομα μαγαζιού" style="border-radius:10px;padding:8px;font:inherit">
      <input id="scCity" placeholder="Πόλη (για hashtags)" style="border-radius:10px;padding:8px;font:inherit">
      <input id="scDish" placeholder="Όνομα πιάτου" style="border-radius:10px;padding:8px;font:inherit">
      <input id="scPrice" placeholder="Τιμή ή προσφορά (π.χ. 9,50 €)" style="border-radius:10px;padding:8px;font:inherit">
    </div>
    <div style="text-align:center;margin-top:10px"><img id="scPrev" alt="Προεπισκόπηση social" style="max-width:100%;max-height:62vh;border-radius:12px;box-shadow:0 6px 24px rgba(0,0,0,.4)"></div>
    <p class="note" id="scSt" aria-live="polite" style="text-align:left"></p>
    <div class="row" style="justify-content:center;gap:8px;flex-wrap:wrap">
      <button class="btnR" id="scSave">Αποθήκευση / Κοινοποίηση</button>
      <button id="scCapB">✍️ Λεζάντα με AI</button>
    </div>
    <div id="scCapBox" hidden style="margin-top:8px">
      <textarea id="scCap" rows="6" style="width:100%;box-sizing:border-box;border-radius:10px;padding:8px;font:inherit"></textarea>
      <div class="row" style="justify-content:center"><button id="scCopy">Αντιγραφή λεζάντας</button></div>
    </div>
    <p class="note" style="text-align:right;font-size:11px;opacity:.7;margin-top:8px">Social v1.01 · by Lambros Kazan</p>
  </div>`;
  const after = $('xsAI'), exp = $('aExp');
  if (after) after.parentNode.insertBefore(acc, after.nextSibling); else if (exp) exp.parentNode.insertBefore(acc, exp); else return;

  $('scShop').value = get('ffcam_sc_shop') || ''; $('scCity').value = get('ffcam_sc_city') || '';
  ['scShop', 'scCity'].forEach(id => $(id).addEventListener('input', () => { put(id === 'scShop' ? 'ffcam_sc_shop' : 'ffcam_sc_city', $(id).value.trim()); draw() }));
  ['scDish', 'scPrice'].forEach(id => $(id).addEventListener('input', () => draw()));
  const chips = (el, L, cur, key) => { $(el).innerHTML = L.map(x => `<button class="chip" data-k="${x[0]}" aria-pressed="${x[0] === cur}">${x[1]}</button>`).join('') };
  const ui = () => { chips('scFmt', FMT, st.fmt); chips('scSty', STY, st.sty) };
  $('scFmt').onclick = e => { const b = e.target.closest('button'); if (b) { st.fmt = b.dataset.k; ui(); draw() } };
  $('scSty').onclick = e => { const b = e.target.closest('button'); if (b) { st.sty = b.dataset.k; ui(); draw() } };
  acc.addEventListener('toggle', () => { if (acc.open) { if (!$('scDish').value && $('dname')) $('scDish').value = $('dname').value || ''; draw() } });

  /* ---------- Greek food-business calendar ---------- */
  function orthodoxEaster(y) { /* Meeus, Julian calendar + 13 days → Gregorian (valid 1900–2099) */
    const a = y % 4, b = y % 7, c = y % 19, d = (19 * c + 15) % 30, e = (2 * a + 4 * b - d + 34) % 7, m = Math.floor((d + e + 114) / 31), day = ((d + e + 114) % 31) + 1;
    const dt = new Date(y, m - 1, day); dt.setDate(dt.getDate() + 13); return dt;
  }
  const dayDiff = (a, b) => Math.round((new Date(a.getFullYear(), a.getMonth(), a.getDate()) - new Date(b.getFullYear(), b.getMonth(), b.getDate())) / 864e5);
  function idea(now) {
    const y = now.getFullYear(), E = orthodoxEaster(y), toE = dayDiff(E, now), md = (now.getMonth() + 1) * 100 + now.getDate();
    const ev = [];
    const near = (d, n, txt) => { const k = dayDiff(d, now); if (k >= 0 && k <= n) ev.push([k, txt(k)]) };
    const inD = k => k === 0 ? 'σήμερα' : k === 1 ? 'αύριο' : `σε ${k} μέρες`;
    near(new Date(E.getTime() - 59 * 864e5), 7, k => `🔥 Τσικνοπέμπτη ${inD(k)}: δείξε τα ψητά σου, πιατέλες και κάρβουνα. Ανέβασε story με τη σχάρα να καπνίζει.`);
    near(new Date(E.getTime() - 48 * 864e5), 7, k => `🪁 Καθαρά Δευτέρα ${inD(k)}: λαγάνα, ταραμάς, θαλασσινά. Post με τραπέζι νηστίσιμων.`);
    if (toE > 0 && toE < 48) ev.push([20, `🌿 Σαρακοστή: πρότεινε νηστίσιμα πιάτα (όσπρια, θαλασσινά, λαδερά) με τίτλο «Νηστίσιμο της ημέρας».`]);
    near(E, 10, k => `🥚 Πάσχα ${inD(k)}: αρνί, κοκορέτσι, μαγειρίτσα, τσουρέκι. Ανέβασε το πασχαλινό σου μενού ή κρατήσεις.`);
    near(new Date(y, 7, 15), 7, k => `☀️ Δεκαπενταύγουστος ${inD(k)}: καλοκαιρινό τραπέζι, δροσερά πιάτα, ωράριο αργίας.`);
    near(new Date(y, 1, 14), 7, k => `❤️ Αγίου Βαλεντίνου ${inD(k)}: μενού για δύο, επιδόρπιο σε σχήμα καρδιάς, κρατήσεις.`);
    near(new Date(y, 11, 25), 14, k => `🎄 Χριστούγεννα ${inD(k)}: γιορτινό μενού, γλυκά, παραγγελίες για το σπίτι. Βάλε ζεστό φως και λαμπάκια στο φόντο.`);
    if (md >= 1226 || md <= 101) ev.push([md >= 1226 ? 32 - now.getDate() : 0, `🥂 Πρωτοχρονιά: βασιλόπιτα, ευχές στους πελάτες, ωράριο γιορτών.`]);
    if (ev.length) return ev.sort((a, b) => a[0] - b[0])[0][1];
    return ['☀️ Κυριακή: οικογενειακό τραπέζι. Δείξε μια μεγάλη πιατέλα για παρέα.',
      '💪 Δευτέρα: ξεκίνα την εβδομάδα με το «Πιάτο της εβδομάδας».',
      '🥗 Τρίτη: κάτι ελαφρύ και φρέσκο. Σαλάτα ή μπολ, φωτογραφία από πάνω.',
      '👨‍🍳 Τετάρτη: πίσω από την κουζίνα. Story με τον σεφ ή τα υλικά.',
      '⭐ Πέμπτη: το πιο δημοφιλές σας πιάτο, με μια κριτική πελάτη στη λεζάντα.',
      '🍷 Παρασκευή: βραδινό mood, κρασί ή κοκτέιλ με το πιάτο. Καλύτερα σε low key φως.',
      '🎉 Σάββατο: παρέες και μεγάλα τραπέζια. Ανέβασε πριν το μεσημέρι για κρατήσεις.'][now.getDay()];
  }
  $('scIdea').innerHTML = '<b>💡 Ιδέα για σήμερα</b><br>' + esc(idea(new Date()));

  /* ---------- drawing ---------- */
  const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c };
  const load = u => new Promise((ok, no) => { if (!u) return no(); const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u });
  let logo = null; try { const L = JSON.parse(get('ffcam_logo') || 'null'); if (L && L.src) load(L.src).then(i => { logo = i; draw() }).catch(() => {}) } catch (e) {}
  const F1 = 'Commissioner, system-ui, sans-serif', F2 = '"Noto Serif Display", Georgia, serif';
  function fitText(x, t, max, size, font, weight) { let s = size; do { x.font = `${weight || 600} ${s}px ${font}`; if (x.measureText(t).width <= max) break; s -= 2 } while (s > 18); return s }
  function cover(x, im, W, H, dy) {
    const k = Math.max(W / im.width, H / im.height), w = im.width * k, h = im.height * k; x.drawImage(im, (W - w) / 2, (H - h) * (dy == null ? .5 : dy), w, h);
  }
  let busy = 0;
  async function draw() {
    if (!acc.open) return; const my = ++busy, src = $('fin') && $('fin').src;
    if (!src) { $('scSt').textContent = 'Βγάλε πρώτα μια φωτογραφία (ή χρησιμοποίησε ένα αποτέλεσμα του AI Studio ως τελική).'; return }
    let im; try { im = await load(src) } catch (e) { return } if (my !== busy) return;
    const [, , W, H] = FMT.find(f => f[0] === st.fmt), c = mk(W, H), x = c.getContext('2d'); x.imageSmoothingQuality = 'high';
    const shop = $('scShop').value.trim(), dish = $('scDish').value.trim(), price = $('scPrice').value.trim(), gold = '#d8b878';
    /* photo: cover; if the photo is much wider than the format, blurred fill behind and the full photo on top */
    const r = im.width / im.height, R = W / H;
    if (r > R * 1.45) {
      x.filter = 'blur(46px) brightness(.6) saturate(1.1)'; cover(x, im, W, H); x.filter = 'none';
      const w = W, h = w / r, y = st.sty === 'clean' ? (H - h) / 2 : H * .42 - h / 2;
      /* soft top/bottom edges so the photo melts into the blurred fill (no hard lines) */
      const t = mk(Math.round(w), Math.round(h)), tx = t.getContext('2d'); tx.drawImage(im, 0, 0, t.width, t.height);
      const fg = tx.createLinearGradient(0, 0, 0, t.height); fg.addColorStop(0, 'rgba(0,0,0,0)'); fg.addColorStop(.14, '#000'); fg.addColorStop(.86, '#000'); fg.addColorStop(1, 'rgba(0,0,0,0)');
      tx.globalCompositeOperation = 'destination-in'; tx.fillStyle = fg; tx.fillRect(0, 0, t.width, t.height); x.drawImage(t, 0, y);
    } else cover(x, im, W, H, .45);
    const m = Math.round(W * .06);
    if (st.sty === 'band' || st.sty === 'day' || st.sty === 'offer') {
      const bh = Math.round(H * (st.fmt === 'story' ? .2 : .24)), g = x.createLinearGradient(0, H - bh * 1.6, 0, H);
      g.addColorStop(0, 'rgba(10,9,8,0)'); g.addColorStop(.45, 'rgba(10,9,8,.72)'); g.addColorStop(1, 'rgba(10,9,8,.94)');
      x.fillStyle = g; x.fillRect(0, H - bh * 1.6, W, bh * 1.6);
      x.textBaseline = 'alphabetic'; x.textAlign = 'left';
      const yB = H - m - (st.fmt === 'story' ? H * .09 : 0); /* stories: keep clear of the reply bar */
      if (st.sty === 'day' || st.sty === 'offer') {
        const tag = st.sty === 'day' ? 'ΠΙΑΤΟ ΗΜΕΡΑΣ' : 'ΠΡΟΣΦΟΡΑ'; x.font = `600 ${Math.round(W * .03)}px ${F1}`; x.letterSpacing = '6px';
        const tw = x.measureText(tag).width + 48, th = Math.round(W * .062), ty = yB - Math.round(W * .2) - th;
        x.fillStyle = st.sty === 'offer' ? '#b3261e' : gold; x.beginPath(); x.roundRect(m, ty, tw, th, th / 2); x.fill();
        x.fillStyle = st.sty === 'offer' ? '#fff' : '#14110d'; x.fillText(tag, m + 24, ty + th * .66); x.letterSpacing = '0px';
      }
      const name = dish || (st.sty === 'offer' ? 'Η προσφορά της εβδομάδας' : 'Το πιάτο μας');
      const s = fitText(x, name, W - 2 * m - (price ? W * .28 : 0), Math.round(W * .085), F2, 500);
      x.font = `italic 500 ${s}px ${F2}`; x.fillStyle = '#fff'; x.fillText(name, m, yB - Math.round(W * .085));
      if (shop) { x.font = `500 ${Math.round(W * .034)}px ${F1}`; x.fillStyle = 'rgba(255,255,255,.78)'; x.fillText(shop, m, yB - Math.round(W * .02)) }
      if (price) {
        x.font = `700 ${Math.round(W * .06)}px ${F1}`; const pw = x.measureText(price).width + 56, ph = Math.round(W * .1);
        x.fillStyle = st.sty === 'offer' ? '#b3261e' : gold; x.beginPath(); x.roundRect(W - m - pw, yB - Math.round(W * .085) - ph * .72, pw, ph, ph / 2); x.fill();
        x.fillStyle = st.sty === 'offer' ? '#fff' : '#14110d'; x.textAlign = 'center'; x.fillText(price, W - m - pw / 2, yB - Math.round(W * .085) + ph * .06); x.textAlign = 'left';
      }
    } else if (shop) { /* clean: small name label top-left */
      x.font = `600 ${Math.round(W * .032)}px ${F1}`; const tw = x.measureText(shop).width + 44, th = Math.round(W * .065), ty = m + (st.fmt === 'story' ? H * .06 : 0);
      x.fillStyle = 'rgba(10,9,8,.55)'; x.beginPath(); x.roundRect(m, ty, tw, th, th / 2); x.fill(); x.fillStyle = '#fff'; x.fillText(shop, m + 22, ty + th * .66);
    }
    if (logo) { /* top-right (stories: below the progress bar) */
      const lw = W * .17, lh = lw * logo.height / logo.width, ly = m + (st.fmt === 'story' ? H * .06 : 0); x.globalAlpha = .95; x.drawImage(logo, W - m - lw, ly, lw, lh); x.globalAlpha = 1;
    }
    st.url = c.toDataURL('image/jpeg', .92); $('scPrev').src = st.url; $('scSt').textContent = '';
  }
  /* the final photo may change (AI Studio «Χρήση ως τελική», next dish…) */
  if ($('fin')) new MutationObserver(() => draw()).observe($('fin'), { attributes: true, attributeFilter: ['src'] });
  if (document.fonts) document.fonts.ready.then(() => draw());

  /* ---------- save / share (iPhone-safe) ---------- */
  function blobOf(u) { const b = atob(u.slice(u.indexOf(',') + 1)), a = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) a[i] = b.charCodeAt(i); return new Blob([a], { type: 'image/jpeg' }) }
  $('scSave').onclick = () => {
    if (!st.url) return; const name = ((($('scDish').value || 'piato').trim().replace(/[^\p{L}\p{N}]+/gu, '-')) || 'piato') + '_' + st.fmt + '.jpg';
    const f = new File([blobOf(st.url)], name, { type: 'image/jpeg' });
    if (navigator.canShare && navigator.canShare({ files: [f] })) {
      navigator.share({ files: [f], title: name, text: $('scCap').value || undefined }).then(() => { $('scSt').textContent = '✓ Έτοιμο.' })
        .catch(e => { if (e && e.name !== 'AbortError') $('scSt').textContent = 'Πάτα παρατεταμένα την εικόνα και διάλεξε «Αποθήκευση εικόνας».' });
      $('scSt').textContent = 'Στο μενού που άνοιξε: «Αποθήκευση εικόνας» ή κατευθείαν Instagram.'; return;
    }
    try { const a = document.createElement('a'); a.href = st.url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); $('scSt').textContent = '✓ Αποθηκεύτηκε στις λήψεις.' }
    catch (e) { $('scSt').textContent = 'Πάτα παρατεταμένα την εικόνα και διάλεξε «Αποθήκευση εικόνας».' }
  };

  /* ---------- caption with Gemini ---------- */
  async function textGen(model, key, parts) {
    const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`, { method: 'POST', headers: { 'Content-Type': 'application/json', 'x-goog-api-key': key }, body: JSON.stringify({ contents: [{ parts }], generationConfig: { temperature: .9 } }) });
    const j = await r.json().catch(() => ({})); if (!r.ok) throw new Error((j.error && j.error.message) || ('HTTP ' + r.status));
    const t = ((((j.candidates || [])[0] || {}).content || {}).parts || []).map(p => p.text || '').join('').trim(); if (!t) throw new Error('Κενή απάντηση'); return t;
  }
  $('scCapB').onclick = async () => {
    const key = get('ffcam_gkey'); if (!key) { $('scSt').textContent = 'Βάλε πρώτα το κλειδί Gemini στο ✨ AI Studio.'; return }
    const src = $('fin') && $('fin').src; if (!src) { $('scSt').textContent = 'Βγάλε πρώτα μια φωτογραφία.'; return }
    const shop = $('scShop').value.trim(), city = $('scCity').value.trim(), dish = $('scDish').value.trim(), price = $('scPrice').value.trim();
    let small = src; try { const im = await load(src), k = Math.min(1, 768 / Math.max(im.width, im.height)), c = mk(Math.round(im.width * k), Math.round(im.height * k)); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); small = c.toDataURL('image/jpeg', .85) } catch (e) {}
    const ask = `Γράψε λεζάντα για Instagram στα ελληνικά για εστιατόριο${shop ? ' «' + shop + '»' : ''}${city ? ' στην πόλη ' + city : ''}. Πιάτο: ${dish || 'αυτό της φωτογραφίας'}${price ? '. Τιμή/προσφορά: ' + price : ''}. ${st.sty === 'day' ? 'Είναι το πιάτο ημέρας. ' : st.sty === 'offer' ? 'Είναι προσφορά. ' : ''}Ιδέα της ημέρας: ${idea(new Date())}
Κανόνες: 2–3 σύντομες, ζεστές προτάσεις που ανοίγουν την όρεξη, φυσικά ελληνικά, χωρίς υπερβολές και χωρίς να επινοείς υλικά που δεν φαίνονται. 1–2 emoji το πολύ. Μια σύντομη πρόσκληση (κράτηση ή παραγγελία). Μετά, σε νέα γραμμή, 6–10 hashtags: ελληνικά και αγγλικά, για το πιάτο${city ? ' και τοπικά για ' + city + ' (π.χ. #' + city.toLowerCase().replace(/\s+/g, '') + ')' : ''}. Δώσε μόνο το κείμενο της λεζάντας.`;
    const parts = [{ text: ask }, { inlineData: { mimeType: 'image/jpeg', data: small.slice(small.indexOf(',') + 1) } }];
    $('scCapB').disabled = true; $('scSt').textContent = '✍️ Γράφω λεζάντα…';
    try {
      let t; try { t = await textGen('gemini-flash-latest', key, parts) } catch (e) { t = await textGen('gemini-2.5-flash', key, parts) }
      $('scCap').value = t; $('scCapBox').hidden = false; $('scSt').textContent = 'Έτοιμη η λεζάντα — άλλαξέ τη αν θέλεις και πάτα «Αντιγραφή».';
    } catch (e) { $('scSt').textContent = 'Σφάλμα: ' + e.message }
    $('scCapB').disabled = false;
  };
  $('scCopy').onclick = async () => {
    try { await navigator.clipboard.writeText($('scCap').value); $('scSt').textContent = '✓ Αντιγράφηκε. Κάνε επικόλληση στο Instagram.' }
    catch (e) { $('scCap').select(); document.execCommand && document.execCommand('copy'); $('scSt').textContent = 'Αντιγράφηκε (ή πάτα παρατεταμένα → Αντιγραφή).' }
  };
  ui();
})();
