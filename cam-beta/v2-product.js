/* Foodfoto Cam · Product Studio · v1.03 · build 20261220.0150 · by Lambros Kazan
   Product photos on clean white for e-shops and catalogues. Its own light screen, separate from the dish tools.
   A · Clean white: the real product is cut out (AI on the device) and placed on pure white #FFFFFF, centred, same margin.
   B · Studio look (AI, uses credits): Gemini makes the studio light, contact shadow and reflection; the REAL product is put
       back on top in exactly the same place, so labels and text never change (important for medicines and cosmetics).
   C · Catalogue series: many photos at once, all at the same size, position and base line; save all or download a ZIP.
   Hidden test like AI Studio: only where AI Studio is switched on (?ai). Backgrounds: plain colours only (white default),
   made on the phone with no AI credits — no textures or scenes, on purpose. */
(function () {
  const VER = '1.03', BUILD = '20261220.0150';
  const get = k => { try { return localStorage.getItem(k) } catch (e) { return null } };
  const put = (k, v) => { try { v == null ? localStorage.removeItem(k) : localStorage.setItem(k, v) } catch (e) {} };
  if (/[?&]ai\b/.test(location.search)) put('ffcam_ai', '1');
  if (/[?&]noai\b/.test(location.search)) put('ffcam_ai', null);
  if (get('ffcam_ai') !== '1') return;
  const EN = ((window.FFI18N && window.FFI18N.lang) || get('ffcam_lang') || (window.FF_LANG_DEFAULT === 'en' ? 'en' : 'el')) === 'en';
  const t = (el, en) => EN ? en : el;
  const $ = id => document.getElementById(id);
  const mkC = (w, h) => { const c = document.createElement('canvas'); c.width = Math.max(1, Math.round(w)); c.height = Math.max(1, Math.round(h)); return c };
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const S0 = { fmt: '1:1', pos: 'center', shd: 'soft', mar: 8, bg: '#ffffff' };
  let st = Object.assign({}, S0); try { Object.assign(st, JSON.parse(get('ffcam_prod') || '{}')) } catch (e) {}
  const FMT = { '1:1': [2000, 2000], '4:5': [1600, 2000], '3:4': [1500, 2000] };
  const items = []; let busy = false;

  /* ---------- entry: its own card on the start screen ---------- */
  const s1 = $('s1'); if (!s1) return;
  const card = document.createElement('button'); card.id = 'pdOpen'; card.type = 'button';
  card.innerHTML = `<span style="font-size:30px">📦</span><span style="display:grid;text-align:left;gap:2px"><b style="font-size:17px">Foodfoto Product ↗</b><small style="font-size:13px;opacity:.75;font-weight:400">${t('Η εφαρμογή μας για προϊόντα σε λευκό φόντο', 'Our product app: products on clean white, for e-shops')}</small></span>`;
  card.style.cssText = 'display:flex;align-items:center;gap:14px;width:100%;margin:16px 0 4px;padding:14px 16px;border-radius:16px;background:#f7f6f3;color:#1a1815;border:1px solid #c9a86a;cursor:pointer;font:inherit;min-height:72px';
  s1.appendChild(card);

  /* ---------- the screen ---------- */
  const ov = document.createElement('div'); ov.id = 'pdOv'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-label', 'Product Studio');
  ov.innerHTML = `<style>
  #pdOv{position:fixed;inset:0;z-index:200;background:#f7f6f3;color:#1a1815;overflow-y:auto;-webkit-overflow-scrolling:touch;font-family:inherit}
  #pdOv .pdW{max-width:640px;margin:0 auto;padding:16px 16px 90px}
  #pdOv h2{font:600 24px/1.2 inherit;margin:0}#pdOv .pdSub{color:#6b645a;font-size:14px;margin:4px 0 0}
  #pdOv .pdTop{display:flex;align-items:flex-start;gap:10px;position:sticky;top:0;background:#f7f6f3;padding:8px 0 10px;z-index:2;border-bottom:1px solid #e4e0d8}
  #pdOv .pdX{margin-left:auto;min-height:40px;min-width:40px;border-radius:50%;border:1px solid #d8d2c7;background:#fff;color:#1a1815;font-size:18px;cursor:pointer}
  #pdOv h3{display:flex;align-items:center;gap:8px;font-size:16px;margin:20px 0 8px}
  #pdOv h3 b{display:inline-grid;place-items:center;width:24px;height:24px;border-radius:50%;background:#1a1815;color:#f7f6f3;font-size:13px}
  #pdOv .pdCard{background:#fff;border:1px solid #e4e0d8;border-radius:14px;padding:12px}
  #pdOv .pdBtn{min-height:48px;border-radius:12px;border:1px solid #d8d2c7;background:#fff;color:#1a1815;font:inherit;font-size:15px;padding:0 14px;cursor:pointer;display:inline-flex;align-items:center;justify-content:center;gap:6px}
  #pdOv .pdMain{background:#1a1815;color:#f7f6f3;border-color:#1a1815}
  #pdOv .pdGold{background:#c9a86a;color:#1a1815;border-color:#c9a86a}
  #pdOv .pdBtn:disabled{opacity:.45}
  #pdOv .pdRow{display:flex;gap:8px;flex-wrap:wrap}#pdOv .pdRow>*{flex:1 1 140px}
  #pdOv .pdSeg{display:flex;gap:6px;flex-wrap:wrap;margin:6px 0 10px}
  #pdOv .pdSeg button{flex:1 1 0;min-height:42px;border-radius:10px;border:1px solid #d8d2c7;background:#fff;color:#1a1815;font:inherit;font-size:13px;padding:4px 6px;cursor:pointer;line-height:1.15}
  #pdOv .pdSeg button[aria-pressed=true]{background:#1a1815;color:#f7f6f3;border-color:#1a1815}
  #pdOv #pdBg button{display:grid;justify-items:center;gap:3px;font-size:12px}#pdOv #pdBg i{width:26px;height:26px;border-radius:50%;border:1px solid #cfc8bc;display:block}
  #pdOv #pdBg button[aria-pressed=true]{background:#fff;color:#1a1815;outline:2px solid #1a1815}
  #pdOv #pdBg label{position:relative;flex:1 1 0;min-height:42px;border-radius:10px;border:1px solid #d8d2c7;background:#fff;display:grid;justify-items:center;align-content:center;gap:3px;font-size:12px;cursor:pointer}
  #pdOv #pdBg label input{position:absolute;inset:0;opacity:0;width:100%;height:100%;cursor:pointer}
  #pdOv .pdLbl{font-size:13px;color:#6b645a;margin-top:4px}
  #pdOv .pdTip{font-size:13px;color:#6b645a;line-height:1.45;margin:8px 0 0}
  #pdOv .pdSt{font-size:14px;color:#4a443c;min-height:1.4em;margin:8px 0 0}
  #pdOv .pdGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(130px,1fr));gap:10px}
  #pdOv .pdGrid figure{margin:0;background:#fff;border:1px solid #e4e0d8;border-radius:12px;overflow:hidden;cursor:pointer;position:relative}
  #pdOv .pdGrid img{display:block;width:100%;height:auto;background:#fff}
  #pdOv .pdGrid figcaption{font-size:11px;color:#6b645a;padding:4px 6px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #pdOv .pdGrid .pdAi{position:absolute;top:6px;left:6px;background:#c9a86a;color:#1a1815;font-size:11px;border-radius:8px;padding:2px 6px}
  #pdOv .pdGrid .pdWait{aspect-ratio:1;display:grid;place-items:center;font-size:13px;color:#6b645a}
  #pdOv input[type=range]{width:100%;accent-color:#1a1815}
  #pdOv input[type=text],#pdOv input[type=password]{width:100%;box-sizing:border-box;min-height:44px;border-radius:10px;border:1px solid #d8d2c7;padding:0 10px;font:inherit;background:#fff;color:#1a1815}
  #pdLb{position:fixed;inset:0;z-index:210;background:rgba(26,24,21,.92);display:grid;place-items:center;padding:16px}
  #pdLb img{max-width:100%;max-height:78vh;background:#fff;border-radius:6px}
  #pdLb .pdRow{margin-top:12px;justify-content:center}#pdLb .pdRow>*{flex:0 1 auto}
  </style>
  <div class="pdW">
    <div class="pdTop"><div><h2>📦 Product Studio</h2><p class="pdSub">${t('Καθαρό φόντο για e-shop, κατάλογο και Skroutz', 'Clean background for e-shops, catalogues and marketplaces')}</p></div><button class="pdX" id="pdClose" aria-label="${t('Κλείσιμο', 'Close')}">✕</button></div>

    <h3><b>1</b>${t('Φωτογραφίες προϊόντων', 'Product photos')}</h3>
    <div class="pdCard">
      <div class="pdRow">
        <label class="pdBtn pdMain">📷 ${t('Φωτογράφισε', 'Take photo')}<input type="file" accept="image/*" capture="environment" id="pdCam" hidden></label>
        <label class="pdBtn">🖼 ${t('Από τη συλλογή (μία ή πολλές)', 'From library (one or many)')}<input type="file" accept="image/*" multiple id="pdLib" hidden></label>
      </div>
      <p class="pdTip">${t('Για καλύτερο κόψιμο: απλό ανοιχτό φόντο (λευκό χαρτί ή τοίχος), φως από παράθυρο, το προϊόν να γεμίζει σχεδόν το κάδρο, ίσια γωνία στο ύψος του προϊόντος.', 'For a better cut-out: a plain light background (white paper or wall), window light, the product almost filling the frame, a straight angle at the product’s height.')}</p>
    </div>

    <h3><b>2</b>${t('Ίδια εμφάνιση για όλα', 'Same look for all')}</h3>
    <div class="pdCard">
      <div class="pdLbl">${t('Μέγεθος', 'Size')}</div>
      <div class="pdSeg" id="pdFmt"></div>
      <div class="pdLbl">${t('Χρώμα φόντου (χωρίς AI, δωρεάν)', 'Background colour (no AI, free)')}</div>
      <div class="pdSeg" id="pdBg"></div>
      <div class="pdLbl">${t('Θέση', 'Position')}</div>
      <div class="pdSeg" id="pdPos"></div>
      <div class="pdLbl">${t('Σκιά', 'Shadow')}</div>
      <div class="pdSeg" id="pdShd"></div>
      <div class="pdLbl">${t('Περιθώριο γύρω από το προϊόν', 'Margin around the product')}: <b id="pdMarO"></b></div>
      <input type="range" id="pdMar" min="2" max="25" step="1">
    </div>

    <h3><b>3</b>${t('Αποτελέσματα', 'Results')}</h3>
    <div class="pdGrid" id="pdGrid"></div>
    <p class="pdSt" id="pdSt" aria-live="polite">${t('Πρόσθεσε φωτογραφίες στο βήμα 1.', 'Add photos in step 1.')}</p>

    <h3><b>4</b>✨ Studio look ${t('με AI', 'with AI')}</h3>
    <div class="pdCard">
      <p class="pdTip" style="margin-top:0">${t('Το AI φτιάχνει φως στούντιο, φυσική σκιά και αντανάκλαση. Το <b>αληθινό προϊόν</b> μπαίνει από πάνω ακριβώς στη θέση του, οπότε ετικέτες και γράμματα δεν αλλάζουν ποτέ. Χρειάζεται κωδικό πρόσβασης· 1 εικόνα AI ανά προϊόν.', 'The AI makes studio light, a natural shadow and a reflection. The <b>real product</b> goes back on top in exactly its place, so labels and text never change. Needs an access code; 1 AI image per product.')}</p>
      <div id="pdCodeRow" class="pdRow" style="margin-top:8px" hidden><input type="password" id="pdCode" autocomplete="off" placeholder="${t('κωδικός πρόσβασης', 'access code')}"><button class="pdBtn" id="pdCodeOk" style="flex:0 0 auto">OK</button></div>
      <button class="pdBtn pdGold" id="pdAi" style="width:100%;margin-top:10px">✨ ${t('Studio look σε όλα', 'Studio look for all')}</button>
      <button class="pdBtn" id="pdAiOff" style="width:100%;margin-top:8px" hidden>${t('Πίσω στο απλό λευκό', 'Back to plain white')}</button>
    </div>

    <h3><b>5</b>${t('Αποθήκευση', 'Save')}</h3>
    <div class="pdCard">
      <div class="pdLbl">${t('Όνομα αρχείων (προαιρετικό) — π.χ. «siropi-vitamini» → siropi-vitamini-01.jpg. Κενό = όπως το αρχικό αρχείο.', 'File name (optional) — e.g. “vitamin-syrup” → vitamin-syrup-01.jpg. Empty = like the original file.')}</div>
      <input type="text" id="pdPre" style="margin:6px 0 10px" autocomplete="off">
      <div class="pdRow">
        <button class="pdBtn pdMain" id="pdSave">⬇ ${t('Αποθήκευση όλων', 'Save all')}</button>
        <button class="pdBtn" id="pdZip">🗜 ${t('Λήψη ZIP', 'Download ZIP')}</button>
      </div>
      <p class="pdTip" id="pdFmtNote"></p>
    </div>
    <p class="pdTip" style="text-align:center;margin-top:24px;font-size:11px">Product Studio v${VER} · build ${BUILD} · by Lambros Kazan</p>
  </div>`;
  document.body.appendChild(ov);

  const segUi = (id, list, key) => {
    $(id).innerHTML = list.map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${st[key] === k}">${n}</button>`).join('');
    $(id).onclick = e => { const b = e.target.closest('button'); if (!b || st[key] === b.dataset.k) return; st[key] = b.dataset.k; save(); segUi(id, list, key); layoutChanged() };
  };
  const FMTS = [['1:1', t('Τετράγωνο<br>2000×2000', 'Square<br>2000×2000')], ['4:5', t('Κάθετο 4:5<br>1600×2000', 'Portrait 4:5<br>1600×2000')], ['3:4', t('Κάθετο 3:4<br>1500×2000', 'Portrait 3:4<br>1500×2000')]];
  const POS = [['center', t('Στο κέντρο', 'Centred')], ['base', t('Ίδια βάση<br>(σειρά καταλόγου)', 'Same base line<br>(catalogue row)')]];
  const SHD = [['none', t('Καμία', 'None')], ['soft', t('Απαλή', 'Soft')], ['refl', t('Αντανάκλαση', 'Reflection')]];
  function save() { put('ffcam_prod', JSON.stringify({ fmt: st.fmt, pos: st.pos, shd: st.shd, mar: st.mar, bg: st.bg })) }
  /* v1.02: plain colours only — made on the phone, no AI credits */
  const BGS = [['#ffffff', t('Λευκό', 'White')], ['#f2f2f2', t('Γκρι ανοιχτό', 'Light grey')], ['#f4efe6', t('Κρεμ', 'Cream')], ['#111111', t('Μαύρο', 'Black')]];
  const isWhite = () => st.bg.toLowerCase() === '#ffffff';
  function bgUi() {
    const custom = !BGS.some(b => b[0] === st.bg.toLowerCase());
    $('pdBg').innerHTML = BGS.map(([k, n]) => `<button type="button" data-k="${k}" aria-pressed="${st.bg.toLowerCase() === k}"><i style="background:${k}"></i>${n}</button>`).join('') +
      `<label style="${custom ? 'outline:2px solid #1a1815' : ''}"><i style="width:26px;height:26px;border-radius:50%;border:1px solid #cfc8bc;display:block;background:${custom ? st.bg : 'conic-gradient(red,yellow,lime,cyan,blue,magenta,red)'}"></i>${t('Άλλο', 'Other')}<input type="color" id="pdBgC" value="${st.bg}"></label>`;
    $('pdFmtNote').textContent = `JPEG · ${st.bg.toUpperCase()} · sRGB`;
    $('pdBgC').onchange = e => setBg(e.target.value);
  }
  function setBg(v) { if (!/^#[0-9a-f]{6}$/i.test(v) || v.toLowerCase() === st.bg.toLowerCase()) return; st.bg = v.toLowerCase(); save(); bgUi(); layoutChanged() }
  $('pdBg').onclick = e => { const b = e.target.closest('button[data-k]'); if (b) setBg(b.dataset.k) };
  function controls() {
    bgUi(); segUi('pdFmt', FMTS, 'fmt'); segUi('pdPos', POS, 'pos'); segUi('pdShd', SHD, 'shd');
    $('pdMar').value = st.mar; $('pdMarO').textContent = st.mar + '%';
  }
  $('pdMar').oninput = e => { st.mar = +e.target.value; $('pdMarO').textContent = st.mar + '%' };
  $('pdMar').onchange = () => { save(); layoutChanged() };
  /* v1.03: products now live in their own app, Foodfoto Product (/product/); this card opens it */
  card.onclick = () => { location.href = '/product/' };
  $('pdClose').onclick = () => { ov.hidden = true; document.documentElement.style.overflow = '' };

  /* ---------- cut-out on the device (same models as the dish cut-out) ---------- */
  async function aiMask(c) {
    let res = null, err = null;
    const mobile = typeof MOBILE !== 'undefined' ? MOBILE : /iPhone|iPad|Android/.test(navigator.userAgent);
    if (!mobile && typeof loadAI === 'function') {
      const devs = (typeof hasGpu === 'function' && await hasGpu()) ? ['webgpu', 'wasm'] : ['wasm'];
      for (const dev of devs) {
        try { const seg = await loadAI(dev), out = await seg(c), w = out.width, h = out.height, ch = out.channels || 4, s = out.data, d = new Float32Array(w * h); for (let i = 0; i < w * h; i++) d[i] = s[i * ch + ch - 1] / 255; res = { d, w, h }; break }
        catch (e) { err = e }
      }
    }
    if (!res && typeof runU2 === 'function') { try { res = await runU2(c) } catch (e) { err = e } }
    if (!res) throw err || new Error(t('Το AI κοψίματος δεν φόρτωσε.', 'The cut-out AI did not load.'));
    return res;
  }
  /* full-res alpha: the AI mask, sharpened; on a plain background the edge is decided by colour (crisp label edges, no halo) */
  async function cutOut(im) {
    const L = 2000, k = Math.min(1, L / Math.max(im.naturalWidth, im.naturalHeight)), W = Math.round(im.naturalWidth * k), H = Math.round(im.naturalHeight * k);
    const src = mkC(W, H), sx = src.getContext('2d', { willReadFrequently: true }); sx.imageSmoothingQuality = 'high'; sx.drawImage(im, 0, 0, W, H);
    const k2 = Math.min(1, 1024 / Math.max(W, H)), sm = mkC(W * k2, H * k2); sm.getContext('2d').drawImage(src, 0, 0, sm.width, sm.height);
    const r = await aiMask(sm);
    const mc = mkC(r.w, r.h), mx = mc.getContext('2d'), md = mx.createImageData(r.w, r.h);
    for (let i = 0; i < r.w * r.h; i++) { const v = Math.round(r.d[i] * 255); md.data[i * 4] = v; md.data[i * 4 + 3] = 255 } mx.putImageData(md, 0, 0);
    const big = mkC(W, H), bx = big.getContext('2d', { willReadFrequently: true }); bx.imageSmoothingQuality = 'high'; bx.drawImage(mc, 0, 0, W, H);
    const A = bx.getImageData(0, 0, W, H).data, P = sx.getImageData(0, 0, W, H), p = P.data;
    /* background colour and how plain it is, from the photo's border */
    const bs = [[], [], []], step = Math.max(2, Math.round((W + H) / 400));
    const smp = (x, y) => { const i = (y * W + x) * 4; bs[0].push(p[i]); bs[1].push(p[i + 1]); bs[2].push(p[i + 2]) };
    for (let x = 0; x < W; x += step) { smp(x, 2); smp(x, H - 3) } for (let y = 0; y < H; y += step) { smp(2, y); smp(W - 3, y) }
    const med = a => { a.sort((u, v) => u - v); return a[a.length >> 1] }, B = bs.map(med);
    let dev = 0; for (let i = 0; i < bs[0].length; i++) dev += Math.abs(bs[0][i] - B[0]) + Math.abs(bs[1][i] - B[1]) + Math.abs(bs[2][i] - B[2]); dev /= bs[0].length;
    const plain = dev < 28;
    let x0 = W, y0 = H, x1 = -1, y1 = -1;
    for (let y = 0, i = 0; y < H; y++) for (let x = 0; x < W; x++, i += 4) {
      const a0 = A[i] / 255; let a;
      if (a0 <= .03) a = 0; else if (a0 >= .97) a = 1;
      else if (plain) { const d = Math.abs(p[i] - B[0]) + Math.abs(p[i + 1] - B[1]) + Math.abs(p[i + 2] - B[2]); a = Math.min(1, Math.max(0, (d - dev - 10) / 45)); if (a0 > .6) a = Math.max(a, (a0 - .6) * 2.5) }
      else a = Math.min(1, Math.max(0, (a0 - .3) / .4));
      if (a > 0 && a < 1 && plain && a > .05) for (let c = 0; c < 3; c++) p[i + c] = Math.min(255, Math.max(0, Math.round((p[i + c] - (1 - a) * B[c]) / a)));
      p[i + 3] = Math.round(a * 255);
      if (a > .3) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y }
    }
    if (x1 < 0) throw new Error(t('Δεν βρέθηκε προϊόν στη φωτογραφία.', 'No product found in the photo.'));
    sx.putImageData(P, 0, 0);
    const pad = 2; x0 = Math.max(0, x0 - pad); y0 = Math.max(0, y0 - pad); x1 = Math.min(W - 1, x1 + pad); y1 = Math.min(H - 1, y1 + pad);
    const cut = mkC(x1 - x0 + 1, y1 - y0 + 1); cut.getContext('2d').drawImage(src, -x0, -y0); return cut;
  }

  /* ---------- layout + composition (white only) ---------- */
  function rectOf(cut, W, H) {
    const m = st.mar / 100, refl = st.shd === 'refl' ? .16 : 0;
    const iw = W * (1 - 2 * m), ih = H * (1 - 2 * m) * (1 - refl);
    const s = Math.min(iw / cut.width, ih / cut.height), w = cut.width * s, h = cut.height * s, x = (W - w) / 2;
    const y = st.pos === 'base' ? H * (1 - m) - H * (1 - 2 * m) * refl - h : H * m + (ih - h) / 2;
    return { x, y, w, h };
  }
  function shadow(x, R) {
    if (st.shd === 'soft') {
      const cx = R.x + R.w / 2, by = R.y + R.h, rx = R.w * .55, ry = Math.max(4, R.w * .07);
      const g1 = (a, rxx, ryy, oy) => { x.save(); x.translate(cx, by + oy); x.scale(1, ryy / rxx); const g = x.createRadialGradient(0, 0, 0, 0, 0, rxx); g.addColorStop(0, `rgba(0,0,0,${a})`); g.addColorStop(.55, `rgba(0,0,0,${a * .35})`); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.beginPath(); x.arc(0, 0, rxx, 0, 7); x.fill(); x.restore() };
      g1(.2, rx, ry, -ry * .15); g1(.32, R.w * .36, Math.max(2, R.w * .022), -R.w * .004);
    }
  }
  function reflection(x, cut, R) {
    if (st.shd !== 'refl') return;
    const rh = R.h * .35, c = mkC(R.w, rh), cx = c.getContext('2d');
    cx.save(); cx.translate(0, R.h); cx.scale(1, -1); cx.drawImage(cut, 0, 0, R.w, R.h); cx.restore();
    const g = cx.createLinearGradient(0, 0, 0, rh); g.addColorStop(0, 'rgba(0,0,0,.24)'); g.addColorStop(1, 'rgba(0,0,0,0)');
    cx.globalCompositeOperation = 'destination-in'; cx.fillStyle = g; cx.fillRect(0, 0, R.w, rh);
    x.drawImage(c, R.x, R.y + R.h + 1);
  }
  const lkey = () => [st.fmt, st.pos, st.mar, st.shd === 'refl' ? 'r' : 'n', st.bg].join('|');
  function compose(it, scale, bare) { /* bare: same layout, no shadow or reflection (what the AI receives) */
    const [FW, FH] = FMT[st.fmt], W = Math.round(FW * scale), H = Math.round(FH * scale), c = mkC(W, H), x = c.getContext('2d');
    x.imageSmoothingQuality = 'high'; x.fillStyle = st.bg; x.fillRect(0, 0, W, H);
    const R = rectOf(it.cut, W, H);
    if (bare) {} else if (it.ai && it.aiKey === lkey()) x.drawImage(it.ai, 0, 0, W, H);
    else { shadow(x, R); reflection(x, it.cut, R) }
    x.drawImage(it.cut, R.x, R.y, R.w, R.h);
    return c;
  }

  /* ---------- items ---------- */
  function grid() {
    $('pdGrid').innerHTML = items.map((it, i) => it.cut
      ? `<figure data-i="${i}">${it.ai && it.aiKey === lkey() ? '<span class="pdAi">✨ AI</span>' : ''}<img src="${it.th}" alt="${esc(it.name)}"><figcaption>${esc(fname(i))}</figcaption></figure>`
      : `<figure data-i="${i}"><div class="pdWait">${it.err ? '⚠️ ' + esc(it.err) : '⏳ ' + t('κόβεται…', 'cutting…')}</div><figcaption>${esc(it.name)}</figcaption></figure>`).join('');
    const anyAi = items.some(it => it.ai && it.aiKey === lkey()); $('pdAiOff').hidden = !anyAi;
  }
  function thumbs() { for (const it of items) if (it.cut) it.th = compose(it, 400 / FMT[st.fmt][0]).toDataURL('image/jpeg', .85); grid() }
  function layoutChanged() {
    let lost = 0; for (const it of items) if (it.ai && it.aiKey !== lkey()) lost++;
    thumbs(); if (lost) $('pdSt').textContent = t(`Άλλαξε η εμφάνιση· τα ${lost} studio AI δεν ταιριάζουν πια — πάτα ξανά «Studio look» αν τα θες.`, `The look changed; ${lost} studio AI images no longer fit — tap “Studio look” again if you want them.`);
  }
  const base = n => n.replace(/\.[^.]+$/, '').replace(/[^\p{L}\p{N}_-]+/gu, '-').replace(/^-+|-+$/g, '') || 'product';
  function fname(i) { const p = $('pdPre').value.trim(); return p ? `${base(p)}-${String(i + 1).padStart(2, '0')}.jpg` : `${base(items[i].name)}_${isWhite() ? 'white' : 'bg'}.jpg` }
  $('pdPre').oninput = () => grid();
  const loadImg = f => new Promise((ok, no) => { const u = URL.createObjectURL(f), i = new Image(); i.onload = () => { ok(i); setTimeout(() => URL.revokeObjectURL(u), 1000) }; i.onerror = () => no(new Error(t('Δεν ανοίγει η εικόνα', 'Cannot open image'))); i.src = u });
  async function add(files) {
    files = [...files].filter(f => /^image\//.test(f.type) || /\.(jpe?g|png|heic|webp)$/i.test(f.name)); if (!files.length) return;
    const start = items.length; for (const f of files) items.push({ name: f.name || 'product.jpg', file: f }); grid();
    if (busy) return; busy = true; $('pdSt').textContent = t('Φόρτωση AI κοψίματος… (την πρώτη φορά κατεβαίνει το μοντέλο)', 'Loading the cut-out AI… (the model downloads the first time)');
    for (let i = start; i < items.length; i++) {
      const it = items[i]; if (it.cut || it.err) continue;
      $('pdSt').textContent = t(`Κόβω ${i + 1} από ${items.length}…`, `Cutting ${i + 1} of ${items.length}…`);
      try { const im = await loadImg(it.file); it.cut = await cutOut(im); it.file = null; it.th = compose(it, 400 / FMT[st.fmt][0]).toDataURL('image/jpeg', .85) }
      catch (e) { it.err = String(e.message || e).slice(0, 60); console.warn(e) }
      grid(); await new Promise(r => setTimeout(r, 20));
    }
    busy = false; const ok = items.filter(i => i.cut).length;
    $('pdSt').textContent = t(`Έτοιμα ${ok} προϊόντα. Πάτα ένα για να το δεις μεγάλο.`, `${ok} products ready. Tap one to see it large.`);
  }
  $('pdCam').onchange = e => { add(e.target.files); e.target.value = '' };
  $('pdLib').onchange = e => { add(e.target.files); e.target.value = '' };

  /* big view */
  $('pdGrid').onclick = e => {
    const f = e.target.closest('figure[data-i]'); if (!f) return; const i = +f.dataset.i, it = items[i]; if (!it || !it.cut) { if (it && it.err && confirm(t('Αφαίρεση αυτής της φωτογραφίας;', 'Remove this photo?'))) { items.splice(i, 1); grid() } return }
    const lb = document.createElement('div'); lb.id = 'pdLb';
    lb.innerHTML = `<div style="text-align:center"><img src="${compose(it, .5).toDataURL('image/jpeg', .9)}" alt=""><div class="pdRow"><button class="pdBtn" id="pdLbDel">🗑 ${t('Αφαίρεση', 'Remove')}</button><button class="pdBtn pdMain" id="pdLbX">${t('Κλείσιμο', 'Close')}</button></div></div>`;
    ov.appendChild(lb); lb.onclick = ev => { if (ev.target === lb || ev.target.id === 'pdLbX') lb.remove() };
    $('pdLbDel').onclick = () => { items.splice(i, 1); lb.remove(); grid() };
  };

  /* ---------- B · Studio look with AI ---------- */
  function codeUi() { const ready = window.FFAI && window.FFAI.ready(); $('pdCodeRow').hidden = !!ready }
  $('pdCodeOk').onclick = () => { const v = $('pdCode').value.trim(); if (v.length < 10) return; if (/^AIza/.test(v)) put('ffcam_gkey', v); else put('ffcam_ai_tok', v); codeUi() };
  const PROMPT = () => isWhite() ? PW : PW.replace('placed on a pure white background', `placed on a plain ${st.bg} background`).replace('seamless pure white background (#FFFFFF)', `seamless plain background of exactly this colour: ${st.bg}`).replace('glossy white acrylic', 'glossy acrylic of the same colour');
  const PW = 'This is a product photo for an online shop catalogue, already cut out and placed on a pure white background. Turn it into a professional studio packshot: seamless pure white background (#FFFFFF) edge to edge, soft even studio light, a soft natural contact shadow directly under the product and a subtle soft reflection on a glossy white acrylic surface. Do NOT change the product in any way: same shape, same size, same position in the frame, same label, same text and same colours. Do not add any objects, props, text, logos or watermark.';
  async function aiOne(it) {
    const key = lkey(), plain = compose(it, 1024 / FMT[st.fmt][1], true);
    const body = { contents: [{ parts: [{ text: PROMPT() }, { inlineData: { mimeType: 'image/jpeg', data: plain.toDataURL('image/jpeg', .9).split(',')[1] } }] }], generationConfig: { responseModalities: ['IMAGE'], imageConfig: { aspectRatio: st.fmt, imageSize: '2K' } } };
    const model = get('ffcam_ai_model') || 'gemini-nano-banana-2.1';
    const j = await window.FFAI.call(model === 'gemini-3-pro-image' && !get('ffcam_gkey') ? 'gemini-nano-banana-2.1' : model, body);
    let u = null; for (const c of j.candidates || []) for (const p of (c.content && c.content.parts) || []) { const d = p.inlineData || p.inline_data; if (d && d.data) u = 'data:' + (d.mimeType || d.mime_type || 'image/png') + ';base64,' + d.data }
    if (!u) throw new Error(t('Το Gemini δεν έστειλε εικόνα.', 'Gemini sent no image.'));
    const im = await new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = u });
    /* make the near-white of the AI background truly #FFFFFF */
    const [FW, FH] = FMT[st.fmt], c = mkC(FW, FH), x = c.getContext('2d', { willReadFrequently: true }); x.imageSmoothingQuality = 'high'; x.drawImage(im, 0, 0, FW, FH);
    if (isWhite()) { const D = x.getImageData(0, 0, FW, FH), p = D.data; for (let i = 0; i < p.length; i += 4) if (p[i] > 238 && p[i + 1] > 238 && p[i + 2] > 238) p[i] = p[i + 1] = p[i + 2] = 255; x.putImageData(D, 0, 0) }
    it.ai = c; it.aiKey = key; put('ffcam_ai_count', String(+(get('ffcam_ai_count') || 0) + 1));
  }
  $('pdAi').onclick = async () => {
    if (busy) return; if (!(window.FFAI && window.FFAI.ready())) { codeUi(); $('pdSt').textContent = t('Βάλε πρώτα τον κωδικό πρόσβασης στο βήμα 4.', 'Enter the access code in step 4 first.'); return }
    const L = items.filter(it => it.cut && !(it.ai && it.aiKey === lkey())); if (!L.length) { $('pdSt').textContent = t('Δεν υπάρχουν προϊόντα για studio look.', 'No products for the studio look.'); return }
    if (L.length > 3 && !confirm(t(`Θα γίνουν ${L.length} εικόνες AI. Συνέχεια;`, `This makes ${L.length} AI images. Continue?`))) return;
    busy = true; $('pdAi').disabled = true; let ok = 0, err = '';
    for (let n = 0; n < L.length; n++) {
      $('pdSt').textContent = t(`✨ Studio look ${n + 1} από ${L.length}… (15–40″ το καθένα)`, `✨ Studio look ${n + 1} of ${L.length}… (15–40 s each)`);
      try { await aiOne(L[n]); ok++; L[n].th = compose(L[n], 400 / FMT[st.fmt][0]).toDataURL('image/jpeg', .85); grid() } catch (e) { err = e.message || String(e); if (/402|Τελείωσαν|out of AI/.test(err)) break }
    }
    busy = false; $('pdAi').disabled = false;
    $('pdSt').textContent = t(`✨ Έτοιμα ${ok} με studio look.`, `✨ ${ok} done with the studio look.`) + (err ? ' ' + t('Σφάλμα: ', 'Error: ') + err : '');
  };
  $('pdAiOff').onclick = () => { for (const it of items) it.ai = null; thumbs(); $('pdSt').textContent = t('Πίσω στο απλό λευκό.', 'Back to plain white.') };

  /* ---------- save ---------- */
  const blobOf = c => new Promise(ok => c.toBlob(ok, 'image/jpeg', .92));
  async function files() { const out = []; for (let i = 0; i < items.length; i++) if (items[i].cut) out.push(new File([await blobOf(compose(items[i], 1))], fname(i), { type: 'image/jpeg' })); return out }
  $('pdSave').onclick = async () => {
    if (!items.some(i => i.cut)) return; $('pdSt').textContent = t('Ετοιμάζω τα αρχεία…', 'Preparing the files…'); const F = await files();
    if (navigator.canShare && navigator.canShare({ files: F })) {
      try { await navigator.share({ files: F }); $('pdSt').textContent = t('✓ Έτοιμο.', '✓ Done.') } catch (e) { if (e && e.name !== 'AbortError') zipDl(F) } return;
    }
    if (F.length === 1) { dl(F[0], F[0].name); $('pdSt').textContent = t('✓ Αποθηκεύτηκε στις λήψεις.', '✓ Saved to downloads.') } else zipDl(F);
  };
  $('pdZip').onclick = async () => { if (!items.some(i => i.cut)) return; $('pdSt').textContent = t('Φτιάχνω το ZIP…', 'Making the ZIP…'); zipDl(await files()) };
  function dl(blob, name) { const u = URL.createObjectURL(blob), a = document.createElement('a'); a.href = u; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(u), 4000) }
  async function zipDl(F) {
    const z = await zip(F), nm = ($('pdPre').value.trim() ? base($('pdPre').value.trim()) : 'products') + (isWhite() ? '_white.zip' : '_bg.zip');
    dl(z, nm); $('pdSt').textContent = t(`✓ ZIP με ${F.length} φωτογραφίες: ${nm}`, `✓ ZIP with ${F.length} photos: ${nm}`);
  }
  /* minimal ZIP (stored, no compression — JPEGs are already compressed) */
  const CRC = (() => { const T = new Uint32Array(256); for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; T[n] = c >>> 0 } return T })();
  const crc32 = b => { let c = 0xFFFFFFFF; for (let i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0 };
  async function zip(F) {
    const enc = new TextEncoder(), parts = [], cen = []; let off = 0; const used = {}, N = new Date(), dt = ((N.getHours() << 11) | (N.getMinutes() << 5) | (N.getSeconds() >> 1)), dd = (((N.getFullYear() - 1980) << 9) | ((N.getMonth() + 1) << 5) | N.getDate());
    for (const f of F) {
      let nm = f.name; if (used[nm]) nm = nm.replace(/\.jpg$/, `-${++used[f.name]}.jpg`); else used[nm] = 1;
      const d = new Uint8Array(await f.arrayBuffer()), n = enc.encode(nm), c = crc32(d);
      const h = new DataView(new ArrayBuffer(30)); h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(6, 0x0800, true); h.setUint16(10, dt, true); h.setUint16(12, dd, true); h.setUint32(14, c, true); h.setUint32(18, d.length, true); h.setUint32(22, d.length, true); h.setUint16(26, n.length, true);
      parts.push(h.buffer, n, d);
      const e = new DataView(new ArrayBuffer(46)); e.setUint32(0, 0x02014b50, true); e.setUint16(4, 20, true); e.setUint16(6, 20, true); e.setUint16(8, 0x0800, true); e.setUint16(12, dt, true); e.setUint16(14, dd, true); e.setUint32(16, c, true); e.setUint32(20, d.length, true); e.setUint32(24, d.length, true); e.setUint16(28, n.length, true); e.setUint32(42, off, true);
      cen.push(e.buffer, n); off += 30 + n.length + d.length;
    }
    const cs = cen.reduce((s, b) => s + b.byteLength, 0), end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true); end.setUint16(8, F.length, true); end.setUint16(10, F.length, true); end.setUint32(12, cs, true); end.setUint32(16, off, true);
    return new Blob([...parts, ...cen, end.buffer], { type: 'application/zip' });
  }

  controls(); grid();
  window.FFProduct = { VER, BUILD };
})();
