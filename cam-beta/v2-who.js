/* Foodfoto Cam · Who is it for · v1.01 · build 20261225.1510 · by Lambros Kazan
   One question, asked once: Restaurant, Café, Bakery & pastry, Bar, or Food lovers & creators.
   The answer is kept on the phone ('ffcam_who') and can be changed from the bar on top.
   It sets: which dish types show (the rest wait behind «+»), the suggested backgrounds, the six ready setups,
   the first frame (4:5 for creators) and, for creators, hides the restaurant menu tools (nothing is deleted).
   A link may choose it too: ?who=restaurant | cafe | bakery | bar | creator.
   Loads after v2-menuch.js. Drives the app through its own controls; never reorders #dishes in the page (v2-shape.js counts them). */
(() => {
'use strict';
const A = window.FFApp, $ = id => document.getElementById(id), H = document.documentElement;
if (!A || !$('dishes') || !$('s1')) return;
const EN = ((window.FFI18N && FFI18N.lang) || H.lang || 'en').startsWith('en'), t = (el, en) => EN ? en : el;
const KEY = 'ffcam_who', get = () => { try { return localStorage.getItem(KEY) } catch (e) { return null } }, put = v => { try { localStorage.setItem(KEY, v) } catch (e) {} };
const WHO = {
  restaurant: { n: t('Εστιατόριο', 'Restaurant'), s: t('Πιάτα, πίτσα, burger, κρασί', 'Dishes, pizza, burgers, wine'),
    d: ['plate', 'pasta', 'pizza', 'burger', 'bottle'], bg: ['ff_dark_oak', 'ff_white_carrara', 'ff_greek_white_table', 'ff_lowkey_studio'], r: '1:1' },
  cafe: { n: t('Καφέ', 'Café'), s: t('Καφές, brunch, σάντουιτς', 'Coffee, brunch, sandwiches'),
    d: ['coffee', 'drink', 'cake', 'burger', 'plate'], bg: ['ff_white_carrara', 'ff_olive_wood', 'ff_travertine', 'ff_blue_wood'], r: '1:1' },
  bakery: { n: t('Ζαχαροπλαστείο & φούρνος', 'Bakery & pastry'), s: t('Γλυκά, ψωμί, σφολιάτες', 'Cakes, bread, pastries'),
    d: ['cake', 'bread', 'pizza', 'coffee'], bg: ['ff_white_carrara', 'ff_travertine', 'ff_olive_wood', 'rough_linen'], r: '1:1' },
  bar: { n: 'Bar', s: t('Cocktail, κρασί, snacks', 'Cocktails, wine, snacks'),
    d: ['cocktail', 'drink', 'bottle', 'burger', 'plate'], bg: ['ff_black_marble', 'ff_dark_oak', 'ff_green_marble', 'ff_lowkey_studio'], r: '1:1' },
  creator: { n: t('Food lovers & creators', 'Food lovers & creators'), s: t('Για το σπίτι, το blog και τα social', 'For home, blogs and social media'),
    d: ['plate', 'pasta', 'burger', 'cake', 'coffee', 'cocktail'], bg: ['ff_white_carrara', 'ff_olive_wood', 'gingham_check', 'ff_black_marble'], r: '4:5', nomenu: 1 }
};
const ALWAYS_OFF = ['jar', 'box']; /* products have their own app, Foodfoto Product */
let who = null, all = false;

const css = document.createElement('style');
css.textContent = `
#dishes .chip.whoOff{display:none!important}
#dishes .whoMore{min-height:0;aspect-ratio:1;padding:0;display:grid;place-items:center;border-radius:14px;font-size:22px;font-weight:500;order:99;color:var(--gold,#c9a86a)}
#whoBar{display:flex;align-items:center;gap:12px;width:100%;margin:2px 0 16px;padding:7px 16px 7px 7px;border-radius:999px;border:1px solid rgba(201,168,106,.45);background:rgba(201,168,106,.07);color:inherit;font:inherit;text-align:left;cursor:pointer;min-height:58px}
#whoBar img{width:44px;height:44px;border-radius:50%;object-fit:cover;flex:none}
#whoBar b{font-size:16px;font-weight:600;line-height:1.2}#whoBar span{margin-left:auto;font-size:14px;color:#c9a86a;white-space:nowrap}
#whoOv{position:fixed;inset:0;z-index:58;background:var(--bg);overflow:auto;padding:max(26px,env(safe-area-inset-top)) 18px max(26px,env(safe-area-inset-bottom));display:grid;align-items:center}
#whoOv[hidden]{display:none}
#whoOv .wIn{width:100%;max-width:460px;margin:auto}
#whoOv h2{font:italic 500 28px/1.15 "Noto Serif Display","Playfair Display",Georgia,serif;margin:0 0 6px;text-align:center;text-wrap:balance}
#whoOv p{margin:0 0 20px;text-align:center;color:var(--mut);font-size:15px;line-height:1.45}
#whoOv .wL{display:grid;gap:10px}
#whoOv .wL button{display:flex;align-items:center;gap:16px;padding:9px 18px 9px 9px;border-radius:999px;border:1px solid var(--line);background:var(--card);color:var(--ink);font:inherit;text-align:left;cursor:pointer;min-height:86px;width:100%}
#whoOv .wL button[aria-pressed=true]{border-color:#c9a86a;box-shadow:0 0 0 1px #c9a86a}
#whoOv .wL img{width:68px;height:68px;border-radius:50%;object-fit:cover;flex:none}
#whoOv .wL b{display:block;font-size:18px;font-weight:600;line-height:1.2}#whoOv .wL small{display:block;margin-top:3px;font-size:14px;line-height:1.3;color:var(--mut)}
#whoBg{margin:2px 0 14px}#whoBg h4{margin:0 0 8px;font-size:14px;font-weight:600;color:var(--mut)}
#whoBg div{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}
#whoBg button{border:0;background:none;color:inherit;padding:0;font:inherit;font-size:12px;line-height:1.25;display:grid;gap:6px;justify-items:center;align-content:start;min-height:0;cursor:pointer}
#whoBg i{width:62px;height:62px;border-radius:50%;background-size:cover;background-position:center;border:2px solid rgba(255,255,255,.16)}
#whoBg button[aria-pressed=true] i{border-color:#c9a86a;box-shadow:0 0 0 2px #c9a86a}
html.who-nomenu #addMenu,html.who-nomenu #menuBox,html.who-nomenu #mnuB,html.who-nomenu #cta,html.who-nomenu #ffmsCard{display:none!important}`;
document.head.appendChild(css);

/* ---------- the bar on top ---------- */
const bar = document.createElement('button'); bar.type = 'button'; bar.id = 'whoBar'; bar.setAttribute('aria-haspopup', 'dialog');
$('s1').prepend(bar);

/* ---------- the question ---------- */
const ov = document.createElement('div'); ov.id = 'whoOv'; ov.hidden = true; ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true'); ov.setAttribute('aria-labelledby', 'whoT');
ov.innerHTML = `<div class="wIn"><h2 id="whoT">${t('Τι φωτογραφίζεις;', 'What do you photograph?')}</h2><p>${t('Η εφαρμογή δείχνει τις κατάλληλες γωνίες, φόντα και μορφές. Αλλάζει όποτε θέλεις.', 'The app shows the right angles, backgrounds and formats. You can change it any time.')}</p><div class="wL">` +
  Object.keys(WHO).map(k => `<button type="button" data-w="${k}" aria-pressed="false"><img src="who/${k}.jpg" alt="" width="68" height="68"><span><b>${WHO[k].n.replace('&', '&amp;')}</b><small>${WHO[k].s}</small></span></button>`).join('') + '</div></div>';
document.body.appendChild(ov);
let opener = null;
function open() { opener = document.activeElement; ov.querySelectorAll('[data-w]').forEach(b => b.setAttribute('aria-pressed', b.dataset.w === who)); ov.hidden = false; document.body.style.overflow = 'hidden'; const b = ov.querySelector('[aria-pressed=true]') || ov.querySelector('[data-w]'); setTimeout(() => b.focus({ preventScroll: true }), 30) }
function close() { ov.hidden = true; document.body.style.overflow = ''; if (opener && opener.isConnected && opener !== document.body) opener.focus({ preventScroll: true }) }
bar.addEventListener('click', open);
ov.addEventListener('click', e => { const b = e.target.closest('[data-w]'); if (b) { set(b.dataset.w, true); close() } });
ov.addEventListener('keydown', e => { if (e.key === 'Escape' && who) { close(); return }
  if (e.key === 'Tab') { const L = [...ov.querySelectorAll('[data-w]')], i = L.indexOf(document.activeElement); if (e.shiftKey ? i <= 0 : i === L.length - 1) { e.preventDefault(); L[e.shiftKey ? L.length - 1 : 0].focus() } } });

/* ---------- dish types ---------- */
const ds = $('dishes'), chips = () => [...ds.querySelectorAll('.chip')], kOf = c => A.DISH[+c.dataset.i].k;
const more = document.createElement('button'); more.type = 'button'; more.className = 'whoMore'; ds.appendChild(more);
more.addEventListener('click', e => { e.stopPropagation(); all = !all; dishes() });
function dishes() {
  const L = WHO[who].d;
  chips().forEach(c => { const k = kOf(c), i = L.indexOf(k), on = c.getAttribute('aria-pressed') === 'true';
    c.style.order = i < 0 ? 50 : i; c.classList.toggle('whoOff', !on && (ALWAYS_OFF.includes(k) || (i < 0 && !all))) });
  const n = chips().filter(c => !c.classList.contains('whoOff')).length + 1;
  ds.style.gridAutoFlow = n > 7 ? 'row' : ''; ds.style.gridTemplateColumns = n > 7 ? 'repeat(6,minmax(0,1fr))' : '';
  more.textContent = all ? '−' : '+'; more.setAttribute('aria-label', all ? t('Λιγότερα είδη', 'Fewer types') : t('Όλα τα είδη', 'All types')); more.setAttribute('aria-expanded', all);
}
/* a type picked by the camera's own recognition may be behind «+»: show it */
new MutationObserver(() => { if (who) dishes() }).observe(ds, { subtree: true, attributes: true, attributeFilter: ['aria-pressed'] });

/* ---------- suggested backgrounds ---------- */
const bgBox = document.createElement('div'); bgBox.id = 'whoBg'; if ($('bgs')) $('bgs').before(bgBox);
const bgBtn = k => document.querySelector(`#bgs button[data-k="${k}"]`);
function bgs() {
  bgBox.innerHTML = `<h4>${t('Προτεινόμενα για', 'Suggested for')}: ${WHO[who].n.replace('&', '&amp;')}</h4><div>` + WHO[who].bg.map(k => { const b = bgBtn(k); return b ? `<button type="button" data-k="${k}" aria-pressed="${A.S.bg === k}"><i style="background-image:url(../cam/bg/${k}-s.jpg?v=2)"></i><span>${b.textContent.trim()}</span></button>` : '' }).join('') + '</div>';
}
bgBox.addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const r = bgBtn(b.dataset.k); if (r) r.click() });
setInterval(() => { bgBox.querySelectorAll('button').forEach(b => { const v = String(A.S.bg === b.dataset.k); if (b.getAttribute('aria-pressed') !== v) b.setAttribute('aria-pressed', v) }) }, 400);

/* ---------- apply ---------- */
function set(k, user) {
  if (!WHO[k]) return; const was = who; who = k; put(k); all = false; A.who = k; H.dataset.who = k;
  const W = WHO[k];
  bar.innerHTML = `<img src="who/${k}.jpg" alt="" width="44" height="44"><b>${W.n.replace('&', '&amp;')}</b><span>${t('Αλλαγή', 'Change')}</span>`;
  /* creators do not need the restaurant menu tools; whoever already has a menu keeps them */
  H.classList.toggle('who-nomenu', !!W.nomenu && !(A.S.menu && A.S.menu.length));
  const cam = $('vid') && $('vid').srcObject;
  if (was !== k && !cam && !A.S.orig) { const c = chips().find(c => kOf(c) === W.d[0]); if (c) c.click();
    const r = document.querySelector(`#ratios button[data-r="${W.r}"]`); if (r) r.click() }
  dishes(); bgs(); if ($('setGrid')) $('setGrid').innerHTML = '';
}
/* a saved menu is read a moment after the start */
let n = 0; const iv = setInterval(() => { if (who && WHO[who].nomenu && A.S.menu && A.S.menu.length) H.classList.remove('who-nomenu'); if (++n > 20) clearInterval(iv) }, 500);
document.addEventListener('ff-lang', () => { if (who) bgs() });

const q = (new URLSearchParams(location.search).get('who') || '').toLowerCase(), first = WHO[q] ? q : get();
if (WHO[first]) set(first); else {
  bar.innerHTML = `<b style="padding-left:12px">${t('Τι φωτογραφίζεις;', 'What do you photograph?')}</b><span>${t('Επιλογή', 'Choose')}</span>`;
  who = 'restaurant'; dishes(); bgs(); who = null;
  /* after the welcome screen, never over it */
  if ($('welcome') && !$('welcome').hidden) $('wGo').addEventListener('click', () => setTimeout(open, 0), { once: true }); else open();
}
window.FFWho = { version: '1.01', get who() { return who }, set, open };
})();
