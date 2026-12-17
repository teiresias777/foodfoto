/* Foodfoto Cam · menu catalogue PDF · v1.12 · build 20261217.0245 · by Lambros Kazan
   v1.11: Premium templates with their own design — Fine dining, Bistro Paris (chalkboard), Μεσόγειος (olive branch, arches), Νύχτα / Bar (two-column cocktail list); larger allergen legend; magazine legend only on the back cover.
   v1.10: Premium shown locked (magazine, Custom, premium templates) + «Θέλω Premium» contact; demo mode and ?pro unlock; free pages say «Φτιαγμένο με Foodfoto Cam».
   v1.09: one colour style for the whole menu (shared with the QR menu in ffcam_qr): Κρεμ, Λευκό, Σκοτεινό, Ταβέρνα, Café, Μοντέρνο; paper/phone view; QR menu from the same place.
   v1.06: FFCatalog.open(items,{style:'mag'|'plain'}) opens straight in that catalogue style.
   v1.05: page layouts Πλέγμα 6/9/12/15/18/21, Κλασικό (one under the other, 5–20), Μωσαϊκό (hero + mosaic, 3–9), Κάρτες (2–6);
          every page can have its own count (− / + / ↺ under the page), keeping the style; old «big» → grid 6.
          Catalogue style «Περιοδικό»: cover (hero photo, masthead, issue, cover lines), welcome page, contents by category,
          section openers, pull-quote descriptions and price tags, back cover (address, hours, QR); double-page spreads in the preview.
          Dish category field (sections). Greek fonts: Commissioner, Noto Serif Display.
   v1.03: live preview — the real A4 pages (same drawing as the PDF) are shown and redrawn ~250 ms after any change;
          tap a dish on a page → a small editor (name, price, description, ↑/↓, remove, edit photo);
          the dish order is written back to the menu (S.menu); opts.onEditPhoto(item,index) re-opens a photo in the editor;
          opts.focus opens the editor on that dish. FFCatalog.renderFocusPage() draws the page that holds one dish (outlined).
   Turns the dishes of «Το μενού μου» into a printable A4 menu catalogue (PDF).
   Usage from the app:  FFCatalog.open(S.menu, {logo: L.img})
     items: [{name:'Μουσακάς_1x1.jpg', url:'data:image/jpeg;base64,...', title?, price?, desc?}, ...]
       title / price / desc (set by v2-menu.js in the menu grid) prefill the form; edits made here are
       written back to the same item objects (title, price, desc) and announced with a document event
       'ffc-meta' {detail:{item}}, so the menu grid and the QR menu stay in step. Photos are never changed.
     opts.logo: HTMLImageElement or null (shop logo, drawn small at top left; falls back to the brand kit logo)
     opts.shop: shop name (falls back to the last one typed here, then to the brand kit name «Το κατάστημά μου»)
   v1.02: price (right, gold) and description from the menu items, shop name/logo from the brand kit,
          prices like "9.5", "9,50€", "€ 9.50" are all shown as 9,50 € (Greek) / €9.50 (English).
   Greek text: jsPDF's built-in fonts have no Greek, so every page is drawn on a canvas
   with the page's own web fonts (Jost, Playfair Display) and added to the PDF as one JPEG.
   jsPDF is loaded only when needed (UMD build from jsDelivr; ES fallback via /+esm). */
(function(){
'use strict';
var VER='1.12';
var JSPDF_UMD='https://cdn.jsdelivr.net/npm/jspdf@2.5.2/dist/jspdf.umd.min.js';
var JSPDF_ESM='https://cdn.jsdelivr.net/npm/jspdf@2.5.2/+esm';
var LS='ffcam_catalog';

/* ---------- strings ---------- */
var TXT={
  el:{title:'Το μενού μου',intro:'Ένα μενού, δύο μορφές: χαρτί (PDF) και κινητό (QR). Ίδια πιάτα, σειρά, χρώματα και αλλεργιογόνα.',
    theme:'Στυλ χρωμάτων',color:'Χρώμα μαγαζιού',vPaper:'Χαρτί (PDF)',vPhone:'Κινητό (QR)',qrOut:'QR μενού · σύνδεσμος και κάρτα τραπεζιού',phoneNote:'Έτσι θα το δει ο πελάτης στο κινητό, με το ίδιο στυλ.',
    close:'Κλείσιμο',shop:'Όνομα καταστήματος',sub:'Δεύτερη γραμμή',subPh:'Διεύθυνση · τηλέφωνο (προαιρετικό)',
    layout:'Διάταξη σελίδας',grid:'Πλέγμα',gridH:'6 έως 21 ανά σελίδα',lList:'Κλασικό',lListH:'το ένα κάτω από το άλλο',mag:'Μωσαϊκό',magH:'ένα μεγάλο και μικρά',cards:'Κάρτες',cardsH:'μεγάλα, εναλλάξ',
    perPage:'Πιάτα ανά σελίδα',onPage:'{n} σε αυτή τη σελίδα',less:'Ένα βήμα λιγότερα σε αυτή τη σελίδα',more:'Ένα βήμα περισσότερα σε αυτή τη σελίδα',reset:'Όπως οι άλλες σελίδες',
    style:'Στυλ καταλόγου',plain:'Απλός',plainH:'μόνο τα πιάτα',maga:'Περιοδικό',magaH:'εξώφυλλο, κεφάλαια, οπισθόφυλλο',
    mTitle:'Τίτλος εξωφύλλου',mTitlePh:'π.χ. το όνομα του μαγαζιού',mIssue:'Τεύχος',mLines:'Γραμμές εξωφύλλου (μία ανά γραμμή)',mLinesPh:'π.χ. Νέο: γιουβέτσι με θαλασσινά',
    mWel:'Καλωσόρισμα (προαιρετικό, βγαίνει σελίδα)',mWelPh:'Λίγα λόγια για το μαγαζί, την κουζίνα, την ιστορία σας…',mHours:'Ωράριο (οπισθόφυλλο)',mHoursPh:'π.χ. Καθημερινά 13:00–00:00',
    mQr:'Link για QR στο οπισθόφυλλο (προαιρετικό)',mQrPh:'π.χ. https://…',dCat:'Κατηγορία',catPh:'π.χ. Ορεκτικά',
    section:'Ενότητα',welcomeK:'Καλώς ήρθατε',inIssue:'Σε αυτό το τεύχος',contents:'Περιεχόμενα',ourDishes:'Τα πιάτα μας',scan:'Σκανάρετε για το μενού στο κινητό',bon:'Καλή όρεξη',madeWith:'Φτιαγμένο με Foodfoto Cam · foodfoto.gr',
    dishes:'Πιάτα',dName:'Όνομα πιάτου',dDesc:'Σύντομη περιγραφή (προαιρετικό)',dPrice:'Τιμή',pricePh:'π.χ. 9,50 €',
    up:'Μετακίνηση πάνω',down:'Μετακίνηση κάτω',del:'Αφαίρεση από τον κατάλογο',dish:'Πιάτο',
    create:'PDF για εκτύπωση',share:'Κοινοποίηση',loading:'Φόρτωση…',drawing:'Σχεδίαση σελίδας {a} από {b}…',
    done:'Έτοιμο: {n} σελίδες, αποθηκεύτηκε ως «{f}».',done1:'Έτοιμο: 1 σελίδα, αποθηκεύτηκε ως «{f}».',
    empty:'Δεν υπάρχουν πιάτα. Πρόσθεσε πρώτα φωτογραφίες στο «Το μενού μου».',
    errLoad:'Δεν φόρτωσε το εργαλείο PDF. Έλεγξε τη σύνδεση στο ίντερνετ και δοκίμασε ξανά.',
    errMake:'Κάτι πήγε στραβά στη δημιουργία του PDF. Δοκίμασε ξανά με λιγότερα πιάτα.',
    errShare:'Η κοινοποίηση δεν έγινε.',page:'Σελίδα',
    pv:'Προεπισκόπηση · έτσι θα τυπωθεί',tap:'Πάτα ένα πιάτο πάνω στη σελίδα για να το αλλάξεις.',list:'Λίστα πιάτων',
    of:'Πιάτο {a} από {b}',ok:'Τέλος',editPhoto:'Επεξεργασία φωτογραφίας',pages:'{n} σελίδες',page1:'1 σελίδα',
    cur:function(p){return p+' €'}},
  en:{title:'My menu',intro:'One menu, two forms: paper (PDF) and phone (QR). Same dishes, order, colours and allergens.',
    theme:'Colour style',color:'Shop colour',vPaper:'Paper (PDF)',vPhone:'Phone (QR)',qrOut:'QR menu · link and table card',phoneNote:'This is what the customer sees on the phone, in the same style.',
    close:'Close',shop:'Shop name',sub:'Second line',subPh:'Address · phone (optional)',
    layout:'Page layout',grid:'Grid',gridH:'6 to 21 per page',lList:'Classic',lListH:'one under the other',mag:'Mosaic',magH:'one large, the rest small',cards:'Cards',cardsH:'large, alternating',
    perPage:'Dishes per page',onPage:'{n} on this page',less:'One step fewer on this page',more:'One step more on this page',reset:'Same as the other pages',
    style:'Catalogue style',plain:'Plain',plainH:'just the dishes',maga:'Magazine',magaH:'cover, sections, back cover',
    mTitle:'Cover title',mTitlePh:'e.g. the shop name',mIssue:'Issue',mLines:'Cover lines (one per line)',mLinesPh:'e.g. New: seafood giouvetsi',
    mWel:'Welcome text (optional, adds a page)',mWelPh:'A few words about the place, the kitchen, your story…',mHours:'Opening hours (back cover)',mHoursPh:'e.g. Daily 13:00–00:00',
    mQr:'Link for a QR code on the back cover (optional)',mQrPh:'e.g. https://…',dCat:'Category',catPh:'e.g. Starters',
    section:'Section',welcomeK:'Welcome',inIssue:'In this issue',contents:'Contents',ourDishes:'Our dishes',scan:'Scan for the menu on your phone',bon:'Enjoy your meal',madeWith:'Made with Foodfoto Cam · foodfoto.gr',
    dishes:'Dishes',dName:'Dish name',dDesc:'Short description (optional)',dPrice:'Price',pricePh:'e.g. €9.50',
    up:'Move up',down:'Move down',del:'Remove from catalogue',dish:'Dish',
    create:'PDF for printing',share:'Share',loading:'Loading…',drawing:'Drawing page {a} of {b}…',
    done:'Done: {n} pages, saved as “{f}”.',done1:'Done: 1 page, saved as “{f}”.',
    empty:'No dishes yet. First add photos to “My menu”.',
    errLoad:'The PDF tool did not load. Check your internet connection and try again.',
    errMake:'Something went wrong while making the PDF. Try again with fewer dishes.',
    errShare:'Sharing did not work.',page:'Page',
    pv:'Preview · this is how it prints',tap:'Tap a dish on the page to change it.',list:'List of dishes',
    of:'Dish {a} of {b}',ok:'Done',editPhoto:'Edit photo',pages:'{n} pages',page1:'1 page',
    cur:function(p){return '€'+p}}
};
function lang(){return document.documentElement.lang==='en'?'en':'el'}
function fmt(s,o){return s.replace(/\{(\w+)\}/g,function(_,k){return o[k]})}

/* ---------- CSS (injected once) ---------- */
var CSS=[
'.ffp-ov{position:fixed;inset:0;z-index:90;background:rgba(8,7,6,.72);display:flex;align-items:flex-end;justify-content:center}.ffp-in{width:100%;max-width:560px;max-height:92vh;overflow:auto;background:#151311;color:#f4efe6;border:1px solid #c9a86a;border-bottom:0;border-radius:22px 22px 0 0;padding:18px 18px max(18px,env(safe-area-inset-bottom));font:16px/1.5 Commissioner,system-ui,sans-serif}',
'.ffp-hd{display:flex;align-items:center;justify-content:space-between}.ffp-b{font:italic 500 26px "Noto Serif Display",Georgia,serif;color:#c9a86a}.ffp-x{width:44px;height:44px;border-radius:12px;border:1px solid #3a342d;background:#1c1a17;color:#f4efe6;font-size:18px}',
'.ffp-sub{margin:6px 0 10px;color:#b3a998}.ffp-l{margin:0 0 14px;padding-left:20px}.ffp-l li{margin:6px 0}.ffp-l li::marker{color:#c9a86a}',
'.ffp-go,.ffp-tel{display:block;text-align:center;text-decoration:none;min-height:48px;line-height:48px;border-radius:14px;font-weight:600;margin-top:8px}.ffp-go{background:#c9a86a;color:#1d1a16}.ffp-tel{border:1px solid #c9a86a;color:#f4efe6}.ffp-by{display:block;text-align:center;margin-top:10px;color:#7d7466;font-size:12px}',
'.ffc-lk{display:inline-block;margin-left:6px;padding:1px 7px;border-radius:999px;background:#c9a86a;color:#1d1a16;font-size:11px;font-weight:700;letter-spacing:.02em;vertical-align:2px}',
'.ffc-tpl{display:flex;gap:10px;overflow-x:auto;padding:2px 2px 8px;scroll-snap-type:x mandatory}.ffc-tpl button{flex:none;width:104px;scroll-snap-align:start;border:1px solid var(--line,#302b25);border-radius:14px;background:var(--card,#1c1a17);color:var(--ink,#f4efe6);padding:6px;font:inherit;font-size:12.5px;text-align:center;position:relative}',
'.ffc-tpl button[aria-pressed="true"]{border-color:#c9a86a;box-shadow:0 0 0 2px rgba(201,168,106,.35)}.ffc-tpl .tb{position:relative;width:90px;height:127px;margin:0 auto 6px;border-radius:6px;overflow:hidden;background:#2a2622}',
'.ffc-tpl canvas{width:100%;height:100%;display:block}.ffc-tpl .lk canvas{filter:blur(2.2px) brightness(.62)}.ffc-tpl .lk::after{content:"🔒";position:absolute;inset:0;display:grid;place-items:center;font-size:26px}',
'.ffc-tpl .cus{display:grid;place-items:end center;padding-bottom:12px!important;height:100%;background:linear-gradient(150deg,#1f6f5c,#0f3a30);color:#fff;font:italic 500 18px "Noto Serif Display",Georgia,serif;padding:8px}',
'.ffc-th{display:flex;flex-wrap:wrap;gap:8px}.ffc-th button{display:inline-flex;align-items:center;gap:8px;min-height:40px;padding:6px 12px 6px 8px;border-radius:999px;border:1px solid var(--line,#302b25);background:var(--card,#1c1a17);color:var(--ink,#f4efe6);font:inherit;font-size:14px}',
'.ffc-th button[aria-checked="true"]{border-color:#c9a86a;box-shadow:0 0 0 2px rgba(201,168,106,.35)}.ffc-th i{width:22px;height:22px;border-radius:50%;border:1px solid rgba(128,128,128,.5);flex:none}',
'.ffc-th .sw-ivory{background:linear-gradient(135deg,#fbf9f4 55%,#a8915f 55%)}.ffc-th .sw-blanc{background:linear-gradient(135deg,#fff 55%,#141414 55%)}.ffc-th .sw-noir{background:linear-gradient(135deg,#141210 55%,#c9a86a 55%)}',
'.ffc-th .sw-taverna{background:linear-gradient(135deg,#f5ecd9 55%,#b5523b 55%)}.ffc-th .sw-cafe{background:linear-gradient(135deg,#f6f2ec 55%,#a0643a 55%)}.ffc-th .sw-modern{background:linear-gradient(135deg,#fff 55%,var(--mc,#1f6f5c) 55%)}',
'.ffc-col{width:44px;height:36px;border:0;background:none;padding:0;vertical-align:middle}.ffc-vt{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:4px 0 8px}',
'.ffc-vt button{min-height:40px;border-radius:12px;border:1px solid var(--line,#302b25);background:var(--card,#1c1a17);color:var(--ink,#f4efe6);font:inherit;font-weight:600}.ffc-vt button[aria-pressed="true"]{border-color:#c9a86a;background:rgba(201,168,106,.16)}',
'.ffc-phone{margin:0 auto 6px;width:min(300px,82vw);height:560px;border-radius:34px;border:10px solid #050505;box-shadow:0 0 0 2px #3a342d,0 18px 40px -20px #000;overflow:hidden;background:#000}.ffc-phone iframe{width:100%;height:100%;border:0;display:block;background:#fff}',
'.ffc-qrb{width:100%;min-height:46px;border-radius:14px;border:1px solid #c9a86a;background:transparent;color:var(--ink,#f4efe6);font:inherit;font-weight:600;margin-top:8px}',
'.ffa-box{display:grid;gap:6px;margin:2px 0}.ffa-h{font-size:13px;color:var(--mut,#a59b8c)}.ffa-ch{display:flex;flex-wrap:wrap;gap:6px}',
'.ffa-c{display:inline-flex;align-items:center;gap:6px;min-height:34px;padding:4px 10px 4px 6px;border-radius:999px;border:1px solid var(--line,#302b25);background:transparent;color:inherit;font:inherit;font-size:13px;cursor:pointer}',
'.ffa-c b{display:inline-grid;place-items:center;width:22px;height:22px;border-radius:50%;border:1px solid currentColor;font-size:12px;font-weight:600}',
'.ffa-c[aria-pressed="true"]{background:#c9a86a;color:#1d1a16;border-color:#c9a86a}',
'.ffc-ov{position:fixed;inset:0;z-index:70;background:var(--bg,#0f0e0d);color:var(--ink,#f4efe6);overflow-y:auto;overscroll-behavior:contain;-webkit-overflow-scrolling:touch;',
'padding:max(12px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) 0 max(14px,env(safe-area-inset-left));font:16px/1.5 Commissioner,Jost,system-ui,sans-serif}',
'.ffc-in{max-width:760px;margin:0 auto}',
'.ffc-hd{display:flex;align-items:center;gap:10px;padding:6px 0 4px}',
'.ffc-hd h2{flex:1;margin:0;font:italic 500 24px/1.15 "Noto Serif Display","Playfair Display",Georgia,serif}',
'.ffc-ov button{min-height:44px;min-width:44px;border-radius:12px;border:1px solid var(--line,#302b25);background:var(--card,#1c1a17);color:var(--ink,#f4efe6);padding:0 16px;font:inherit;cursor:pointer}',
'.ffc-ov button.btnR{background:var(--red,#c9a86a);color:#0f0e0d;border:0;font-weight:600}',
'.ffc-ov button:disabled{opacity:.5;cursor:default}',
'.ffc-ov button:focus-visible,.ffc-ov input:focus-visible{outline:3px solid #9b7b3f;outline-offset:2px}',
'.ffc-x{padding:0!important;width:44px;font-size:18px!important}',
'.ffc-note{margin:4px 0 14px;color:var(--mut,#a59b8c);font-size:14px}',
'.ffc-f{display:block;margin:0 0 12px}',
'.ffc-f>span{display:block;font-size:14px;font-weight:500;margin-bottom:4px}',
'.ffc-ov input{width:100%;min-height:44px;border-radius:12px;border:1px solid var(--line,#302b25);background:var(--card,#1c1a17);color:var(--ink,#f4efe6);padding:0 12px;font:16px Commissioner,Jost,system-ui,sans-serif}',
'.ffc-ov input::placeholder{color:var(--mut,#a59b8c);opacity:1}',
'.ffc-sr{position:absolute!important;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0 0 0 0);white-space:nowrap;border:0}',
'.ffc-lay{margin:4px 0 16px}.ffc-lay>span{display:block;font-size:14px;font-weight:500;margin-bottom:6px}',
'.ffc-chips{display:grid;grid-template-columns:1fr 1fr;gap:8px}',
'.ffc-chip{border-radius:16px!important;text-align:left;display:inline-flex;flex-direction:column;align-items:flex-start;justify-content:center;line-height:1.2;padding:6px 16px!important}',
'.ffc-chip small{font-size:12px;opacity:.85}',
'.ffc-chip[aria-pressed=true]{background:var(--ink,#f4efe6)!important;color:var(--bg,#0f0e0d)!important;border-color:var(--ink,#f4efe6)!important}',
'.ffc-h3{margin:8px 0 8px;font-size:17px;font-weight:600}',
'.ffc-list{list-style:none;margin:0;padding:0;display:grid;gap:10px}',
'.ffc-row{display:grid;grid-template-columns:64px 1fr 44px;gap:10px;align-items:start;padding:10px;border-radius:14px;background:var(--card,#1c1a17);border:1px solid var(--line,#302b25)}',
'.ffc-row img{width:64px;height:64px;object-fit:cover;border-radius:10px;display:block;background:#faf7f1}',
'.ffc-fl{display:grid;gap:6px}',
'.ffc-fl input{background:var(--bg,#0f0e0d)}',
'.ffc-btns{display:grid;gap:6px}.ffc-btns button{padding:0!important;width:44px}',
'.ffc-num{font-size:12px;color:var(--mut,#a59b8c);text-align:center;margin-top:4px}',
'.ffc-act{position:sticky;bottom:0;display:flex;gap:8px;flex-wrap:wrap;padding:12px 0 max(12px,env(safe-area-inset-bottom));margin-top:14px;background:var(--bg,#0f0e0d);border-top:1px solid var(--line,#302b25)}',
'.ffc-act .btnR{flex:1 1 180px}',
'.ffc-st{margin:0;flex:1 0 100%;font-size:14px;min-height:1.5em}',
'.ffc-st.ffc-bad{color:light-dark(#a82f1c,#ff9a85);font-weight:500}',
'.ffc-by{display:block;text-align:center;font-size:12px;color:var(--mut,#a59b8c);padding:4px 0 2px}',
'.ffc-lock{overflow:hidden!important}',
'.ffc-pvh{display:flex;align-items:baseline;justify-content:space-between;gap:8px;margin:6px 0 6px}.ffc-pvh b{font-size:17px;font-weight:600}.ffc-pvh small{color:var(--mut,#a59b8c);font-size:13px}',
'.ffc-pv{display:flex;gap:12px;overflow-x:auto;scroll-snap-type:x mandatory;-webkit-overflow-scrolling:touch;padding:4px 2px 12px;margin:0 -2px}',
'.ffc-pg{flex:none;width:min(86vw,440px);scroll-snap-align:center;position:relative}',
'.ffc-pg canvas{display:block;width:100%;height:auto;border-radius:6px;box-shadow:0 10px 28px -12px rgba(0,0,0,.7);cursor:pointer;background:#faf7f1;touch-action:pan-x pan-y}',
'.ffc-pg small{display:block;text-align:center;font-size:12px;color:var(--mut,#a59b8c);margin-top:4px}',
'.ffc-tip{margin:0 0 10px;font-size:14px;color:var(--mut,#a59b8c)}',
'.ffc-ld{margin:6px 0 0}.ffc-ld>summary{cursor:pointer;font-size:17px;font-weight:600;padding:10px 0;min-height:44px;list-style-position:inside}',
'.ffc-sheet{position:fixed;left:0;right:0;bottom:0;z-index:72;background:var(--card,#1c1a17);border-top:1px solid var(--line,#302b25);border-radius:20px 20px 0 0;box-shadow:0 -18px 40px -10px rgba(0,0,0,.6);',
'padding:12px max(14px,env(safe-area-inset-right)) max(14px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));max-height:78vh;overflow-y:auto}',
'.ffc-sheet .ffc-in{display:grid;gap:8px}',
'.ffc-shd{display:flex;align-items:center;gap:10px}.ffc-shd img{width:56px;height:56px;object-fit:cover;border-radius:10px;background:#faf7f1}.ffc-shd b{flex:1;font-size:16px}',
'.ffc-sheet input{background:var(--bg,#0f0e0d)}','.ffc-sf{margin:0!important}.ffc-sf>span{font-size:13px!important;margin-bottom:2px!important;color:var(--mut,#a59b8c)}',
'.ffc-srow{display:flex;gap:8px;flex-wrap:wrap}.ffc-srow button{flex:1 1 auto}',
'.ffc-sheet .btnR{flex:1 1 140px}',
'.ffc-cnt{display:flex;flex-wrap:wrap;gap:6px;margin:-6px 0 16px;align-items:center}.ffc-cnt>span{flex:1 0 100%;font-size:14px;font-weight:500}',
'.ffc-cnt button{min-width:52px!important;padding:0 10px!important}.ffc-cnt button[aria-pressed=true]{background:var(--ink,#f4efe6)!important;color:var(--bg,#0f0e0d)!important}',
'.ffc-cnt output{min-width:44px;text-align:center;font-weight:600;font-size:18px}',
'.ffc-ov textarea{width:100%;min-height:88px;border-radius:12px;border:1px solid var(--line,#302b25);background:var(--card,#1c1a17);color:var(--ink,#f4efe6);padding:10px 12px;font:16px/1.45 Commissioner,Jost,system-ui,sans-serif;resize:vertical}',
'.ffc-mag{border:1px solid var(--line,#302b25);border-radius:16px;padding:12px 12px 2px;margin:0 0 14px;background:rgba(201,168,106,.06)}',
'.ffc-ppc{display:flex;align-items:center;justify-content:center;gap:6px;margin-top:6px;font-size:13px;color:var(--mut,#a59b8c)}',
'.ffc-ppc button{min-height:36px!important;min-width:36px!important;padding:0 8px!important;border-radius:10px!important}.ffc-ppc b{color:var(--ink,#f4efe6);font-weight:600}',
'.ffc-spread{flex:none;display:flex;gap:3px;width:min(94vw,880px);scroll-snap-align:center}.ffc-spread.one{width:min(47vw,440px)}',
'.ffc-spread .ffc-pg{flex:1 1 0;width:auto;min-width:0}.ffc-spread .ffc-pg canvas{border-radius:3px}'
].join('');
function injectCss(){if(document.getElementById('ffc-css'))return;var s=document.createElement('style');s.id='ffc-css';s.textContent=CSS;document.head.appendChild(s)}

/* ---------- helpers ---------- */
function el(tag,attrs,kids){var e=document.createElement(tag);if(attrs)for(var k in attrs){if(k==='text')e.textContent=attrs[k];else if(k==='cls')e.className=attrs[k];else e.setAttribute(k,attrs[k])}(kids||[]).forEach(function(c){if(c)e.appendChild(c)});return e}
function dishName(file){
  var n=String(file||'').replace(/_\d+x\d+\.(jpe?g|png|webp)$/i,'').replace(/\.(jpe?g|png|webp)$/i,'').replace(/[-_]+/g,' ').replace(/\s+/g,' ').trim();
  return /^(piato|πιάτο)$/i.test(n)?'':n}
function loadPrefs(){try{return JSON.parse(localStorage.getItem(LS)||'null')||{}}catch(e){return {}}}
function savePrefs(o){try{localStorage.setItem(LS,JSON.stringify(o))}catch(e){}}
function safeFile(shop){var n=(shop||'').trim().replace(/\s+/g,'-').replace(/[^\p{L}\p{N}-]+/gu,'').replace(/-+/g,'-').replace(/^-|-$/g,'');return (n||'menu')+'_katalogos.pdf'}
function niceprice(p,t){p=String(p==null?'':p).trim();var q=p.replace(/€|eur(o|os)?\b/gi,'').replace(/\s+/g,'');if(/^\d+([.,]\d{1,2})?$/.test(q))p=q;else return p;
  var a=p.split(/[.,]/),n=a[0]+(a[1]?(t===TXT.en?'.':',')+(a[1].length===1?a[1]+'0':a[1]):'');return t.cur(n)}
function brandKit(){try{var k=JSON.parse(localStorage.getItem('ffcam_brand')||'null');return k&&k.ffcam==='brand'?k:null}catch(e){return null}}
var IMC=new Map(); /* url → Promise<Image>, so live redraws do not decode the same photo again */
function loadImg(src){if(!src)return Promise.resolve(null);var h=IMC.get(src);if(h)return h;
  h=new Promise(function(res){var i=new Image();i.onload=function(){res(i)};i.onerror=function(){IMC.delete(src);res(null)};i.src=src});
  IMC.set(src,h);if(IMC.size>80){var k=IMC.keys().next().value;IMC.delete(k)}return h}

/* ---------- jsPDF, loaded on demand ---------- */
var jsP=null;
function loadJsPDF(){
  if(window.jspdf&&window.jspdf.jsPDF)return Promise.resolve(window.jspdf.jsPDF);
  if(jsP)return jsP;
  jsP=new Promise(function(res,rej){
    var s=document.createElement('script');s.src=JSPDF_UMD;s.async=true;s.crossOrigin='anonymous';
    s.onload=function(){window.jspdf&&window.jspdf.jsPDF?res(window.jspdf.jsPDF):rej(new Error('jsPDF missing'))};
    s.onerror=function(){s.remove();rej(new Error('jsPDF load failed'))};
    document.head.appendChild(s);
  }).catch(function(){return import(JSPDF_ESM).then(function(m){var J=m.jsPDF||(m.default&&m.default.jsPDF)||m.default;if(!J)throw new Error('jsPDF missing');return J})})
    .catch(function(e){jsP=null;throw e});
  return jsP}

/* ---------- page drawing (A4 at 150 dpi) ---------- */
var PW=1240,PH=1754,M=96,CT=292,CB=PH-140;
var PAPER='#fbf9f4',INK='#1b1916',MUT='#6e665b',GOLD='#a8915f',GOLDT='#6e5b36',LINE='#d9d0bf',DOT='#c4baa6',BODYC='#3b342b',BACK='#1b1916';  /* v1.07: quieter, formal palette */
/* v1.09: ONE colour style for the whole menu — the same themes as the QR menu, stored once in 'ffcam_qr' {theme,color} */
var THEMES=[['ivory','Κρεμ','Cream'],['blanc','Λευκό','White'],['noir','Σκοτεινό','Dark'],['taverna','Ταβέρνα','Taverna'],['cafe','Café','Café'],['modern','Μοντέρνο','Modern']];
var TKEY='ffcam_qr';
function themeGet(){var o={};try{o=JSON.parse(localStorage.getItem(TKEY)||'null')||{}}catch(e){}
  var th=THEMES.some(function(t){return t[0]===o.theme})?o.theme:'ivory',col=/^#[0-9a-f]{6}$/i.test(o.color||'')?o.color:'#1f6f5c';
  return {theme:th,color:col,tpl:TPLS.indexOf(o.tpl)>=0&&isPro()?o.tpl:null}}   /* v1.11: a premium template is part of the one shared style */
function themeSet(th,col,tpl){var o={};try{o=JSON.parse(localStorage.getItem(TKEY)||'null')||{}}catch(e){}if(th)o.theme=th;if(col)o.color=col;if(tpl!==undefined){if(tpl)o.tpl=tpl;else delete o.tpl}
  try{localStorage.setItem(TKEY,JSON.stringify(o))}catch(e){}try{document.dispatchEvent(new CustomEvent('ff-theme',{detail:{theme:o.theme,color:o.color,tpl:o.tpl||null}}))}catch(e){}}
function mixHex(a,b,k){var p=function(h){return [1,3,5].map(function(i){return parseInt(h.substr(i,2),16)})},A=p(a),B=p(b);return '#'+A.map(function(v,i){return ('0'+Math.round(v+(B[i]-v)*k).toString(16)).slice(-2)}).join('')}
function setPal(th,col){col=/^#[0-9a-f]{6}$/i.test(col||'')?col:'#1f6f5c';
  var P={ivory:['#fbf9f4','#1b1916','#6e665b','#a8915f','#6e5b36','#d9d0bf','#c4baa6','#3b342b','#1b1916'],
    blanc:['#ffffff','#141414','#6b6b6b','#8c8c8c','#3c3c3c','#dedede','#c4c4c4','#2b2b2b','#141414'],
    noir:['#141210','#f3ece0','#b3a998','#c9a86a','#c9a86a','#3a342d','#5c544a','#e4dbcb','#0b0a09'],
    taverna:['#f5ecd9','#3b2a1e','#7a5a43','#b5523b','#8f3f2c','#e0cdae','#cdb48f','#4a3526','#3b2a1e'],
    cafe:['#f6f2ec','#2c2620','#6b5d50','#a0643a','#7d4b29','#ddd2c4','#c9b9a5','#3a322a','#2c2620'],
    modern:['#ffffff','#1a1a1a','#666666',col,mixHex(col,'#000000',.25),'#e2e2e2','#cfcfcf','#2a2a2a',mixHex(col,'#000000',.55)]}[th]||TPLPAL[th]||null;
  if(!P)P=[ '#fbf9f4','#1b1916','#6e665b','#a8915f','#6e5b36','#d9d0bf','#c4baa6','#3b342b','#1b1916'];
  PAPER=P[0];INK=P[1];MUT=P[2];GOLD=P[3];GOLDT=P[4];LINE=P[5];DOT=P[6];BODYC=P[7];BACK=P[8]}
var F_BODY='Commissioner, Jost, system-ui, sans-serif',F_TITLE='"Noto Serif Display", "Playfair Display", Georgia, serif';  /* v1.04: Greek-capable fonts first */

/* v1.08: the 14 EU allergens (Reg. (EU) 1169/2011, Annex II), numbered 1–14 as on printed menus */
var ALG={el:['Γλουτένη (δημητριακά)','Οστρακοειδή','Αυγά','Ψάρια','Αράπικα φιστίκια','Σόγια','Γάλα (λακτόζη)','Ξηροί καρποί','Σέλινο','Μουστάρδα','Σουσάμι','Διοξείδιο θείου / θειώδη','Λούπινο','Μαλάκια'],
  en:['Gluten (cereals)','Crustaceans','Eggs','Fish','Peanuts','Soy','Milk (lactose)','Tree nuts','Celery','Mustard','Sesame','Sulphur dioxide / sulphites','Lupin','Molluscs']};
var ALG_NOTE={el:'Για πληροφορίες σχετικά με αλλεργιογόνα ρωτήστε το προσωπικό.',en:'For information on allergens, please ask our staff.'};
function algList(a){var o=[];(Array.isArray(a)?a:[]).forEach(function(n){n=+n;if(n>=1&&n<=14&&o.indexOf(n)<0)o.push(n)});return o.sort(function(a,b){return a-b})}
var AMK='\u200b';   /* marks where the allergen numbers start inside a name line */
function nameA(it){var a=algList(it.alg);return a.length?String(it.name||'')+' '+AMK+a.join('·'):String(it.name||'')}
/* a name line: the name in the given font, the allergen numbers after it smaller and raised */
function fillName(x,line,X,Y,f,font){var i=line.indexOf(AMK);x.font=font(f);if(i<0){x.fillText(line,X,Y);return}
  var a=line.slice(0,i),b=line.slice(i+1);x.fillText(a,X,Y);var w=x.measureText(a).width;x.save();x.font='500 '+Math.max(13,Math.round(f*.52))+'px '+F_BODY;x.fillStyle=GOLDT;x.fillText(b,X+w,Y-f*.34);x.restore()}
/* legend under the footer rule: numbered names + the staff note; returns nothing */
function algLegend(x,t,used,X,Y,W,col,fs){if(!used.length)return;var L=ALG[t===TXT.en?'en':'el'],parts=used.map(function(n){return n+' '+L[n-1]});
  x.save();x.font='400 '+fs+'px '+F_BODY;x.fillStyle=col;x.textAlign='center';
  var head=(t===TXT.en?'Allergens: ':'Αλλεργιογόνα: '),lines=wrap(x,head+parts.join(' · '),W,3);lines.push(ALG_NOTE[t===TXT.en?'en':'el']);
  lines.forEach(function(l,i){if(i===lines.length-1)x.font='italic 400 '+fs+'px '+F_TITLE;x.fillText(l,X+W/2,Y+i*Math.round(fs*1.35))});x.restore()}
/* multi-select chips for the 14 allergens; onChange(list) */
function algChips(sel,onChange){injectCss();var L=ALG[lang()],cur=algList(sel),box=el('div',{cls:'ffa-box',role:'group','aria-label':lang()==='en'?'Allergens':'Αλλεργιογόνα'});
  box.appendChild(el('span',{cls:'ffa-h',text:lang()==='en'?'Allergens (EU, 1–14)':'Αλλεργιογόνα (ΕΕ, 1–14)'}));var wrapEl=el('div',{cls:'ffa-ch'});box.appendChild(wrapEl);
  L.forEach(function(nm,i){var b=el('button',{type:'button',cls:'ffa-c','aria-pressed':'false','data-n':String(i+1)},[el('b',{text:String(i+1)}),el('span',{text:nm})]);wrapEl.appendChild(b)});
  function paint(){[].forEach.call(wrapEl.children,function(b){b.setAttribute('aria-pressed',String(cur.indexOf(+b.dataset.n)>=0))})}
  wrapEl.addEventListener('click',function(e){var b=e.target.closest('.ffa-c');if(!b)return;var n=+b.dataset.n,k=cur.indexOf(n);if(k>=0)cur.splice(k,1);else cur.push(n);cur=algList(cur);paint();onChange(cur.slice())});
  paint();return {box:box,set:function(a){cur=algList(a);paint()}}}
function ellipsis(x,s,w){if(x.measureText(s).width<=w)return s;while(s.length&&x.measureText(s+'…').width>w)s=s.slice(0,-1);return s.replace(/\s+$/,'')+'…'}
/* wrap text to at most maxLines lines of width w; long words are broken; overflow ends in … */
function wrap(x,text,w,maxLines){
  text=String(text||'').replace(/\s+/g,' ').trim();if(!text||maxLines<=0)return [];
  var words=text.split(' '),lines=[],cur='';
  for(var i=0;i<words.length;i++){
    var t=cur?cur+' '+words[i]:words[i];
    if(x.measureText(t).width<=w){cur=t;continue}
    if(cur)lines.push(cur);cur=words[i];
    while(x.measureText(cur).width>w&&cur.length>1){var k=cur.length-1;while(k>1&&x.measureText(cur.slice(0,k)).width>w)k--;lines.push(cur.slice(0,k));cur=cur.slice(k)}
  }
  if(cur)lines.push(cur);
  if(lines.length>maxLines){var last=lines.slice(maxLines-1).join(' ');lines=lines.slice(0,maxLines-1);lines.push(ellipsis(x,last.replace(/[\s.,;:·]+$/,'')+'…',w))}
  return lines}
function rr(x,X,Y,W,H,r){x.beginPath();x.moveTo(X+r,Y);x.lineTo(X+W-r,Y);x.quadraticCurveTo(X+W,Y,X+W,Y+r);x.lineTo(X+W,Y+H-r);x.quadraticCurveTo(X+W,Y+H,X+W-r,Y+H);x.lineTo(X+r,Y+H);x.quadraticCurveTo(X,Y+H,X,Y+H-r);x.lineTo(X,Y+r);x.quadraticCurveTo(X,Y,X+r,Y);x.closePath()}
function photo(x,img,X,Y,W,H,cut){
  x.save();rr(x,X,Y,W,H,3);x.fillStyle=PAPER;x.fill();x.clip(); /* transparent PNGs sit on paper colour */
  if(img){var iw=img.naturalWidth,ih=img.naturalHeight;x.imageSmoothingQuality='high';
    if(cut){var c=Math.min(W/iw,H/ih),dw=iw*c,dh=ih*c;x.drawImage(img,X+(W-dw)/2,Y+(H-dh)/2,dw,dh)} /* cut-out dish: show it whole */
    else{var s=Math.max(W/iw,H/ih),sw=W/s,sh=H/s;x.drawImage(img,(iw-sw)/2,(ih-sh)/2,sw,sh,X,Y,W,H)}} /* photo: cover-crop */
  x.restore();x.save();x.strokeStyle=LINE;x.lineWidth=2;rr(x,X,Y,W,H,3);x.stroke();x.restore()}  /* v1.07: thin frame */
function header(x,d){   /* v1.07: formal — spaced serif capitals, ornament rule, italic subtitle */
  var logoW=0;
  if(d.logo&&d.logo.naturalWidth){var b=118,s=Math.min(b/d.logo.naturalWidth,b/d.logo.naturalHeight),lw=d.logo.naturalWidth*s,lh=d.logo.naturalHeight*s;
    x.imageSmoothingQuality='high';x.drawImage(d.logo,M,64+(b-lh)/2,lw,lh);logoW=b+24}
  var maxW=PW-2*(M+logoW),title=upper(d.shop||'Menu'),fs=64,sp=8;
  x.textBaseline='alphabetic';x.fillStyle=INK;
  do{x.font='500 '+fs+'px '+F_TITLE;sp=Math.round(fs*.14)}while(spacedW(x,title,sp)>maxW&&(fs-=4)>=38);
  var tw=Math.min(spacedW(x,title,sp),maxW);x.textAlign='left';spaced(x,title,PW/2-tw/2,150,sp);
  orn(x,PW/2,192,150);
  if(d.sub){x.font='italic 400 30px '+F_TITLE;x.fillStyle=MUT;x.textAlign='center';x.fillText(ellipsis(x,d.sub,PW-2*M),PW/2,246)}
  x.textAlign='left'}
/* thin rule — small diamond — thin rule, centred at cx */
function orn(x,cx,y,half){x.save();x.fillStyle=GOLD;x.fillRect(cx-half,y-1,half-16,2);x.fillRect(cx+16,y-1,half-16,2);
  x.beginPath();x.moveTo(cx,y-7);x.lineTo(cx+7,y);x.lineTo(cx,y+7);x.lineTo(cx-7,y);x.closePath();x.fill();x.restore()}
function footer(x,i,n,short){
  x.fillStyle=LINE;x.fillRect(M,PH-112,PW-2*M,2);
  x.font='400 24px '+F_BODY;x.fillStyle=MUT;x.textBaseline='alphabetic';
  x.textAlign='left';x.fillText(i+' / '+n,M,PH-70);
  x.textAlign='right';if(short!=='none')x.fillText(short?'foodfoto.gr':TXT[lang()].madeWith,PW-M,PH-70);x.textAlign='left'}   /* v1.11: premium templates carry no signature */   /* v1.10: free menus keep «Φτιαγμένο με Foodfoto Cam» */
/* text block: name (+price on first line, right) and description; returns height or draws */
function textBlock(x,it,X,Y,W,o,draw){
  x.font=NAME(o.pf);var price=it.priceTxt,pw=price?x.measureText(price).width+24:0;
  var nfit=o.nMax>=2?nameFit(x,it.nameA,W-pw,o.nf,o.nMax,NAME):(x.font=NAME(o.nf),{f:o.nf,lines:keepCodes(x,wrap(x,it.nameA,W-pw,o.nMax),W-pw,it.nameA)}),nf=nfit.f,nl=nfit.lines;if(!nl.length&&price)nl=[''];
  var DF=DESC(o.df);x.font=DF;var dl=o.dMax>0?wrap(x,it.desc,W,o.dMax):[];
  var h=nl.length*o.nl+(dl.length?o.gap+dl.length*o.dl:0);
  if(!draw)return h;
  var y=Y+o.nf*.8;
  if(price){x.font=NAME(o.pf);x.fillStyle=INK;x.textAlign='right';x.fillText(price,X+W,y);x.textAlign='left'}
  x.fillStyle=INK;nl.forEach(function(l,i){fillName(x,l,X,y+i*o.nl,nf,NAME)});
  y+=(nl.length-1)*o.nl+o.gap+o.dl*.98;
  x.font=DF;x.fillStyle=MUT;dl.forEach(function(l,i){x.fillText(l,X,y+i*o.dl)});
  return h}
/* ---------- v1.05 page layouts: grid 6–21, classic list 5–20, magazine mosaic 3–9, cards 2–6; every page can have its own count ---------- */
var LAYS=['grid','list','mag','cards'];
var GRID_N=[6,9,12,15,18,21];
var RANGE={grid:[6,21],list:[5,20],mag:[3,9],cards:[2,6]};
var DEF={grid:9,list:10,mag:5,cards:4};
function normLay(l){return LAYS.indexOf(l)>=0?l:(l==='big'?'grid':'list')} /* old 'big' (3 per page) → grid; v1.12: nothing chosen → Classic list, the one most restaurants prefer */
function clampN(lay,n){lay=normLay(lay);n=Math.round(+n);if(!isFinite(n))n=DEF[lay];
  if(lay==='grid'){var b=GRID_N[0];GRID_N.forEach(function(v){if(Math.abs(v-n)<Math.abs(b-n))b=v});return b}
  var r=RANGE[lay];return Math.max(r[0],Math.min(r[1],n))}
function stepN(lay,n,dir){if(normLay(lay)==='grid'){var i=GRID_N.indexOf(clampN('grid',n));return GRID_N[Math.max(0,Math.min(GRID_N.length-1,i+dir))]}return clampN(lay,n+dir)}
/* settings from prefs or a render call → {layout,count,pages:[per dish-page count or null]}; old {layout:'big'} → grid 6 */
function normCfg(d){d=d||{};var lay=normLay(d.layout),c=d.count&&typeof d.count==='object'?d.count[lay]:d.count;if(d.layout==='big'&&c==null)c=6;
  var p=d.pages&&!Array.isArray(d.pages)&&typeof d.pages==='object'?d.pages[lay]:d.pages;
  return {layout:lay,count:clampN(lay,c==null?DEF[lay]:c),pages:Array.isArray(p)?p.map(function(v){return v==null?null:clampN(lay,v)}):[]}}
/* sections = runs of dishes with the same category, in menu order */
function sections(items){var out=[];items.forEach(function(it,i){var c=String(it.cat||'').trim();if(!out.length||out[out.length-1].cat!==c)out.push({cat:c,start:i,n:0});out[out.length-1].n++});return out}
/* the plan of the whole catalogue: [{type:'dish',start,n,cap,dp,open?,sec?} | {type:'cover'|'welcome'|'contents'|'back'}]
   dp = dish-page number (its own count lives in cfg.pages[dp]); a magazine adds cover, welcome, contents, section openers and a back cover */
function buildPlan(items,cfg,mag){var P=[],k=0,N=items.length;
  function capOf(){return cfg.pages[k]!=null?cfg.pages[k]:cfg.count}
  if(!mag){var s=0;do{var cap=capOf();P.push({type:'dish',start:s,n:Math.max(0,Math.min(cap,N-s)),cap:cap,dp:k});s+=cap;k++}while(s<N&&k<400);P[P.length-1].lastDish=true;return P}
  P.push({type:'cover'});if(String(mag.welcome||'').trim())P.push({type:'welcome'});if(N)P.push({type:'contents'});
  sections(items).forEach(function(sc,si){var s2=0;while(s2<sc.n&&k<400){var cap2=capOf();P.push({type:'dish',start:sc.start+s2,n:Math.min(cap2,sc.n-s2),cap:cap2,dp:k,open:s2===0?(sc.cat||''):null,sec:si});s2+=cap2;k++}});
  P.push({type:'back'});return P}
function planPageOf(P,dish){for(var i=0;i<P.length;i++){var p=P[i];if(p.type==='dish'&&dish>=p.start&&dish<p.start+p.n)return i}return 0}
/* slot rectangles of one dish page in page pixels (area = the content box), kind tells how each slot is drawn */
function geom(lay,cap,area){var X0=M,W=PW-2*M,Y0=area?area.y0:CT,H=(area?area.y1:CB)-Y0,out=[],i,j;lay=normLay(lay);cap=Math.max(1,cap);
  if(TPL==='bistro'||TPL==='fine'){X0+=24;W-=48}
  if(TPL==='bar'&&lay==='list'&&cap>=10){var rows=Math.ceil(cap/2),cg=64,cw2=(W-cg)/2,rh3=H/rows;   /* v1.11: cocktail list in two narrow columns */
    for(i=0;i<cap;i++){var cc=i<rows?0:1,ri=i%rows;out.push({x:X0+cc*(cw2+cg),y:Y0+ri*rh3,w:cw2,h:rh3,kind:'row',last:ri===rows-1})}return out}
  if(lay==='grid'){var cols=cap<=6?2:3,rows=Math.ceil(cap/cols),G=cols===2?48:34,cw=(W-(cols-1)*G)/cols,rh=H/rows;
    for(i=0;i<cap;i++)out.push({x:X0+(i%cols)*(cw+G),y:Y0+Math.floor(i/cols)*rh,w:cw,h:rh,kind:'v'});return out}
  if(lay==='list'){var lh=H/cap;for(i=0;i<cap;i++)out.push({x:X0,y:Y0+i*lh,w:W,h:lh,kind:'row'});return out}
  if(lay==='cards'){var ch=H/cap;for(i=0;i<cap;i++)out.push({x:X0,y:Y0+i*ch,w:W,h:ch,kind:i%2?'cardR':'cardL'});return out}
  /* magazine mosaic: one hero dish, the rest in balanced rows of up to 3 */
  var hh=Math.round(H*(cap===1?1:cap<=4?.54:cap<=6?.45:.38)),G2=34,m=cap-1;
  out.push({x:X0,y:Y0,w:W,h:m?hh:H,kind:'hero'});
  if(m>0){var nr=Math.ceil(m/3),base=Math.floor(m/nr),ex=m%nr,ry=Y0+hh+G2,rh2=(H-hh-G2)/nr;
    for(j=0;j<nr;j++){var c2=base+(j<ex?1:0),w2=(W-(c2-1)*G2)/c2;for(i=0;i<c2;i++)out.push({x:X0+i*(w2+G2),y:ry+j*rh2,w:w2,h:rh2,kind:'v'})}}
  return out}
/* magazine dish pages: running head on top, a section opener on the first page of each category */
function pageArea(pg,magOn){if(!magOn)return {y0:CT,y1:CB};return {y0:pg.open!=null?360:190,y1:CB}}
/* slots drawn: a page keeps its own count (a half-empty last page keeps the same sizes); a magazine mosaic re-balances */
function pageGeom(d,pg){var L=normLay(d.layout),cap=pg.cap;
  if(pg.n<pg.cap&&(L==='mag'||d.mag))cap=Math.max(pg.n,L==='grid'?4:L==='list'?3:L==='cards'?2:1); /* short magazine sections: fewer, larger slots */
  var ar=pageArea(pg,!!d.mag);if(pg.lastDish&&d.leg&&!d.mag)ar={y0:ar.y0,y1:ar.y1-96};   /* v1.11: room for a readable allergen legend above the footer */
  return geom(L,cap,ar)}
function hitSlot(d,pg,px,py){var g=pageGeom(d,pg);for(var k=0;k<Math.min(g.length,pg.n);k++){var r=g[k];if(px>=r.x-12&&px<=r.x+r.w+12&&py>=r.y&&py<=r.y+r.h)return k}return -1}
function outline(x,r){if(!r)return;x.save();x.strokeStyle=GOLD;x.lineWidth=8;rr(x,r.x-14,r.y+2,r.w+28,r.h-4,24);x.stroke();x.restore()}
function clamp(v,a,b){return Math.max(a,Math.min(b,v))}
var BODY=function(w){return function(f){return w+' '+f+'px '+F_BODY}},SERIF=function(f){return 'italic 500 '+f+'px '+F_TITLE},
  NAME=function(f){return '500 '+f+'px '+F_TITLE},DESC=function(f){return 'italic 400 '+f+'px '+F_TITLE};  /* v1.07: names and prices in the same upright serif, descriptions in small italic */
/* name lines that fit, one font step smaller when a long (Greek) name would be cut */
function nameFit(x,name,w,nf,nMax,font){var f=nf;for(var t=0;t<2;t++){x.font=font(f);if(wrap(x,name,w,99).length<=nMax)return {f:f,lines:keepCodes(x,wrap(x,name,w,nMax),w,name)};f=Math.round(f*.88)}
  x.font=font(f);return {f:f,lines:keepCodes(x,wrap(x,name,w,nMax),w,name)}}
/* v1.08: allergen numbers are never cut — a shortened name keeps them at the end of its last line */
function keepCodes(x,lines,w,full){var k=String(full).indexOf(AMK);if(k<0||!lines.length)return lines;var code=String(full).slice(k);if(lines.join(' ').indexOf(code)>=0)return lines;
  var cw=x.measureText(code).width+8,last=lines[lines.length-1].split(AMK)[0].replace(/[\s…]+$/,'');lines[lines.length-1]=ellipsis(x,last+'…',Math.max(40,w-cw))+' '+code;return lines}
/* gold price tag ending at X (right edge), top at Y */
function tagW(x,txt,f){x.font='600 '+f+'px '+F_BODY;return x.measureText(txt).width+f*1.1}
function priceTag(x,txt,X,Y,f){var w=tagW(x,txt,f),h=f*1.7;
  x.save();x.shadowColor='rgba(0,0,0,.18)';x.shadowBlur=10;rr(x,X-w,Y,w,h,h/2);x.fillStyle=GOLD;x.fill();x.restore();
  x.font='600 '+f+'px '+F_BODY;x.fillStyle='#1d1a16';x.textAlign='center';x.fillText(txt,X-w/2,Y+h*.66);x.textAlign='left'}
/* photo on top, name + price, short description (grid cells, small magazine cells) */
function drawV(x,it,r,mz){var nf=clamp(Math.round(r.w/11),21,34),df=Math.round(nf*.74),nl=Math.round(nf*1.24),dl=Math.round(df*1.36),pad=12,
    opts=[[2,2],[2,1],[2,0],[1,0]],ph=0,o=null;
  for(var i=0;i<opts.length;i++){var th=opts[i][0]*nl+(opts[i][1]?6+opts[i][1]*dl:0);ph=r.h-2*pad-th-12;o={nMax:opts[i][0],dMax:opts[i][1]};if(ph>=r.w*.45)break}
  ph=Math.max(40,Math.min(ph,r.w*.92));
  photo(x,it.img,r.x,r.y+pad,r.w,ph,it.cut);
  var nf1=o.nMax===1?Math.round(nf*.84):nf; /* one-line names in dense grids: one even, smaller size */
  textBlock(x,it,r.x,r.y+pad+ph+12,r.w,{nf:nf1,nl:nl,nMax:o.nMax,pf:nf1,df:df,dl:dl,dMax:o.dMax,gap:6,dItal:mz},true)}
/* classic list: small photo, name …… price, description under it */
function drawRow(x,it,r){var pad=clamp(Math.round(r.h*.1),6,18),s=Math.min(r.h-2*pad,230),tx=r.x+s+26,tw=r.x+r.w-tx,
    nf=clamp(Math.round(r.h*.2),19,40),df=clamp(Math.round(nf*.72),15,28),dl=Math.round(df*1.36);
  photo(x,it.img,r.x,r.y+(r.h-s)/2,s,s,it.cut);
  x.font=NAME(nf);var price=it.priceTxt||'',pw=price?x.measureText(price).width:0;
  var nm=nameFit(x,it.nameA,tw-pw-(price?60:0),nf,r.h>=150?2:1,NAME),nf2=nm.f,nl2=Math.round(nf2*1.2);
  var room=r.h-2*pad-nm.lines.length*nl2-6,dMax=clamp(Math.floor(room/dl),0,3);x.font=DESC(df);var ds=dMax?wrap(x,it.desc,tw,dMax):[];
  var th=nm.lines.length*nl2+(ds.length?6+ds.length*dl:0),y=r.y+(r.h-th)/2+nf2*.82;
  x.fillStyle=INK;nm.lines.forEach(function(l,i){fillName(x,l,tx,y+i*nl2,nf2,NAME)});
  var ly=y+(nm.lines.length-1)*nl2;
  if(price){x.font=NAME(nf);x.fillStyle=INK;x.textAlign='right';x.fillText(price,r.x+r.w,ly);x.textAlign='left';
    x.font=NAME(nf2);var a=tx+x.measureText((nm.lines[nm.lines.length-1]||'').split(AMK)[0]).width+(String(nm.lines[nm.lines.length-1]||'').indexOf(AMK)>=0?nf2*1.6:0)+16,b=r.x+r.w-pw-16;
    x.fillStyle=DOT;for(var dx=a;dx<b;dx+=11){x.beginPath();x.arc(dx,ly-4,1.4,0,6.3);x.fill()}}
  x.font=DESC(df);x.fillStyle=MUT;ds.forEach(function(l,i){x.fillText(l,tx,ly+6+dl*.98+i*dl)});
  if(!r.last){x.fillStyle=LINE;x.fillRect(tx,r.y+r.h-1,tw,2)}}
/* text column (hero, cards): serif name, gold rule, description (a pull quote in magazines), price */
function textCol(x,it,X,Y,W,H,nf,mz){var df=clamp(Math.round(nf*(mz?.56:.52)),20,32),dl=Math.round(df*1.45),   /* v1.07: formal — no quote mark, no price tag */
    nm=nameFit(x,it.nameA,W,nf,3,NAME),nl=Math.round(nm.f*1.2),pf=clamp(Math.round(nf*.6),24,38),pl=Math.round(pf*1.9),
    room=H-nm.lines.length*nl-(it.priceTxt?pl:0)-44,dMax=clamp(Math.floor(room/dl),0,7);
  x.font=DESC(df);var ds=dMax?wrap(x,it.desc,W,dMax):[];
  var th=nm.lines.length*nl+30+(ds.length?ds.length*dl+10:0)+(it.priceTxt?pl:0),y=Y+Math.max(0,(H-th)/2)+nm.f*.85;
  x.fillStyle=INK;nm.lines.forEach(function(l,i){fillName(x,l,X,y+i*nl,nm.f,NAME)});
  y+=(nm.lines.length-1)*nl+20;x.fillStyle=GOLD;x.fillRect(X,y,48,2);y+=10;
  if(ds.length){x.font=DESC(df);x.fillStyle=MUT;ds.forEach(function(l,i){x.fillText(l,X,y+dl*.9+i*dl)});y+=ds.length*dl+10}
  if(it.priceTxt){x.font=NAME(pf);x.fillStyle=INK;x.fillText(it.priceTxt,X,y+pf*1.15)}}
function drawHero(x,it,r,mz){var pw=Math.round(r.w*.6);photo(x,it.img,r.x,r.y,pw,r.h,it.cut);
  textCol(x,it,r.x+pw+44,r.y,r.w-pw-44,r.h,clamp(Math.round(r.h*.085),40,60),mz)}
function drawCard(x,it,r,right,mz){var g=14,pad=clamp(Math.round(r.h*.07),12,26),Y=r.y+g,H=r.h-2*g;
  x.save();x.strokeStyle=LINE;x.lineWidth=2;x.strokeRect(r.x-10,Y,r.w+20,H);x.restore();  /* v1.07: thin frame */
  var ph=H-2*pad,pw=Math.round(Math.min(r.w*.5,ph*1.45)),tw=r.w-pw-2*pad-36,
    px=right?r.x+r.w-pad-pw:r.x+pad,tx=right?r.x+pad:r.x+pad+pw+36;
  photo(x,it.img,px,Y+pad,pw,ph,it.cut);
  textCol(x,it,tx,Y+pad,tw,ph,clamp(Math.round(H*.12),30,56),mz)}
/* ---------- magazine pages ---------- */
function season(t){var m=new Date().getMonth(),y=new Date().getFullYear(),en=t===TXT.en,s=en?['Winter','Spring','Summer','Autumn']:['Χειμώνας','Άνοιξη','Καλοκαίρι','Φθινόπωρο'],i=m===11||m<2?0:m<5?1:m<8?2:3;
  return en?s[i]+' '+y+' issue':'Τεύχος '+s[i]+' '+y}
function spaced(x,txt,X,Y,sp){var cx=X;for(var i=0;i<txt.length;i++){x.fillText(txt[i],cx,Y);cx+=x.measureText(txt[i]).width+sp}return cx-X-sp}
function spacedW(x,txt,sp){var w=0;for(var i=0;i<txt.length;i++)w+=x.measureText(txt[i]).width+sp;return w-sp}
function upper(s){return String(s||'').toLocaleUpperCase('el').normalize('NFD').replace(/[́̈]/g,'').normalize('NFC')} /* Greek caps without accents */
function runHead(x,d){x.font='600 22px '+F_BODY;x.fillStyle=MUT;var a=upper(d.mag.title||d.shop||''),b=upper(d.mag.issue||'');
  spaced(x,ellipsis(x,a,520),M,108,3);var w=spacedW(x,b,3);spaced(x,b,PW-M-w,108,3);x.fillStyle=LINE;x.fillRect(M,132,PW-2*M,2)}
function opener(x,title,t){x.textAlign='center';x.fillStyle=GOLDT;x.font='500 22px '+F_BODY;var lb=upper(t.section),lw=spacedW(x,lb,5);x.textAlign='left';spaced(x,lb,PW/2-lw/2,210,5);
  var f=80;do{x.font=NAME(f)}while(x.measureText(title).width>PW-2*M&&(f-=6)>44);x.fillStyle=INK;x.textAlign='center';x.fillText(ellipsis(x,title,PW-2*M),PW/2,292);x.textAlign='left';orn(x,PW/2,324,140)}   /* v1.07: centred, formal */
function shade(x,y0,y1,a0,a1){var g=x.createLinearGradient(0,y0,0,y1);g.addColorStop(0,'rgba(12,10,8,'+a0+')');g.addColorStop(1,'rgba(12,10,8,'+a1+')');x.fillStyle=g;x.fillRect(0,y0,PW,y1-y0)}
function photo0(x,img,X,Y,W,H){var iw=img.naturalWidth,ih=img.naturalHeight,s=Math.max(W/iw,H/ih),sw=W/s,sh=H/s;x.imageSmoothingQuality='high';x.drawImage(img,(iw-sw)/2,(ih-sh)/2,sw,sh,X,Y,W,H)}
function drawCover(x,d,t){var hero=d.items[d.mag.cover|0]||d.items[0];
  if(hero&&hero.img)photo0(x,hero.img,0,0,PW,PH);else{x.fillStyle=BACK;x.fillRect(0,0,PW,PH)}
  shade(x,0,PH*.42,.74,0);shade(x,PH*.48,PH,0,.88);
  var title=d.mag.title||d.shop||'Menu',f=200;x.textAlign='center';
  do{x.font=SERIF(f)}while(x.measureText(title).width>PW-140&&(f-=8)>70);
  var ty=100+f*.86;x.fillStyle='#fffaf0';x.shadowColor='rgba(0,0,0,.35)';x.shadowBlur=18;x.fillText(ellipsis(x,title,PW-140),PW/2,ty);x.shadowBlur=0;
  x.textAlign='left';var iy=ty+70;x.font='600 26px '+F_BODY;x.fillStyle=GOLD;var iss=upper(d.mag.issue),iw=spacedW(x,iss,5);spaced(x,iss,PW/2-iw/2,iy,5);
  x.fillRect(PW/2-60,iy+28,120,3);
  var lines=(d.mag.lines.length?d.mag.lines:d.items.slice(0,3).map(function(it){return it.name})).filter(Boolean).slice(0,4),y=PH-150-(lines.length-1)*72-34;
  lines.forEach(function(l,i){var fs=i===0?72:44;x.font=i===0?SERIF(fs):'500 '+fs+'px '+F_BODY;
    if(i>0){x.fillStyle=GOLD;x.fillRect(M,y-fs*.36,34,4)}
    x.fillStyle=i===0?'#fffaf0':'#f1e7d4';x.fillText(ellipsis(x,l,PW-2*M-(i?52:0)),M+(i?52:0),y);y+=i===0?106:72});
  x.font='400 22px '+F_BODY;x.fillStyle='rgba(255,250,240,.7)';x.textAlign='right';x.fillText('foodfoto.gr',PW-M,PH-56);x.textAlign='left'}
function drawWelcome(x,d,t){x.fillStyle=GOLDT;x.font='600 24px '+F_BODY;spaced(x,upper(t.welcomeK),M,250,5);
  var title=d.mag.title||d.shop||'',f=92;do{x.font=SERIF(f)}while(x.measureText(title).width>PW-2*M&&(f-=6)>48);x.fillStyle=INK;x.fillText(ellipsis(x,title,PW-2*M),M,350);
  x.fillStyle=GOLD;x.fillRect(M,380,120,4);
  var txt=String(d.mag.welcome||'').replace(/\s+/g,' ').trim(),fs=36,lh=56,y=490,cap=txt.charAt(0),rest=txt.slice(1),hasPic=d.items.length>1&&!!d.items[1].img,
    maxY=hasPic?PH-660:PH-280;
  x.font=SERIF(176);var cw=x.measureText(cap).width+24;x.fillStyle=GOLD;x.fillText(cap,M-4,y+90);
  x.font='400 '+fs+'px '+F_BODY;x.fillStyle=BODYC;
  /* words flow beside the drop cap for 3 lines, then full width */
  var words=rest.split(' '),lines=[],cur2='',maxL=Math.max(3,Math.floor((maxY-y)/lh));
  for(var wi=0;wi<words.length;wi++){var wl=lines.length<3?PW-2*M-cw:PW-2*M,tt=cur2?cur2+' '+words[wi]:words[wi];
    if(x.measureText(tt).width<=wl){cur2=tt;continue}if(cur2)lines.push(cur2);cur2=words[wi];if(lines.length>=maxL)break}
  if(cur2&&lines.length<maxL)lines.push(cur2);else if(lines.length>=maxL){lines=lines.slice(0,maxL);lines[maxL-1]=ellipsis(x,lines[maxL-1].replace(/[\s.,;:·]+$/,'')+'…',PW-2*M)}
  lines.forEach(function(l,i){x.fillText(l,i<3?M+cw:M,y+i*lh)});y+=Math.max(3,lines.length)*lh+36;
  x.font=SERIF(40);x.fillStyle=INK;x.fillText('— '+(d.shop||title),M,y+10);
  if(hasPic){var it=d.items[1];photo(x,it.img,M,PH-580,PW-2*M,420,it.cut)}}
function drawContents(x,d,t,P){x.fillStyle=GOLDT;x.font='600 24px '+F_BODY;spaced(x,upper(t.inIssue),M,250,5);
  x.font=SERIF(96);x.fillStyle=INK;x.fillText(t.contents,M,350);x.fillStyle=GOLD;x.fillRect(M,380,120,4);
  var secs=[];P.forEach(function(p,i){if(p.type==='dish'&&p.open!=null)secs.push({cat:p.open||t.ourDishes,page:i+1,sec:p.sec})});
  var S=sections(d.items),thumbs=d.items.filter(function(it){return it.img}).slice(0,4),bottom=thumbs.length?PH-600:PH-200,y=480,
    rowH=clamp(Math.floor((bottom-480)/Math.max(1,secs.length)),70,170);
  secs.forEach(function(s,i){if(y>bottom-40)return;var sc=S[s.sec]||{start:0,n:0},nm=String(i+1).padStart(2,'0');
    x.font=SERIF(60);x.fillStyle=GOLD;x.fillText(nm,M,y+8);
    var tx=M+120;x.font=SERIF(44);x.fillStyle=INK;var tt=ellipsis(x,s.cat,PW-2*M-300);x.fillText(tt,tx,y);var tEnd=tx+x.measureText(tt).width;
    var pg=String(s.page);x.font='600 32px '+F_BODY;x.fillStyle=GOLDT;x.textAlign='right';x.fillText(pg,PW-M,y);x.textAlign='left';
    var a=tEnd+18,b=PW-M-x.measureText(pg).width-18;x.fillStyle=DOT;for(var dx=a;dx<b;dx+=14){x.beginPath();x.arc(dx,y-6,2,0,6.3);x.fill()}
    if(rowH>=110){x.font='400 26px '+F_BODY;x.fillStyle=MUT;var names=d.items.slice(sc.start,sc.start+sc.n).map(function(it){return it.name}).filter(Boolean).join(' · ');
      wrap(x,names,PW-M-tx,rowH>=150?2:1).forEach(function(l,j){x.fillText(l,tx,y+46+j*36)})}
    y+=rowH});
  var tw=(PW-2*M-3*24)/4;thumbs.forEach(function(it,i){photo(x,it.img,M+i*(tw+24),PH-560,tw,tw*1.2,it.cut)})}
function drawBack(x,d,t,qr){x.fillStyle=BACK;x.fillRect(0,0,PW,PH);x.textAlign='center';
  var title=d.mag.title||d.shop||'',f=110;do{x.font=SERIF(f)}while(x.measureText(title).width>PW-2*M&&(f-=6)>48);x.fillStyle='#fffaf0';x.fillText(ellipsis(x,title,PW-2*M),PW/2,330);
  x.fillStyle=GOLD;x.fillRect(PW/2-60,372,120,3);
  var y=460;x.font='400 34px '+F_BODY;x.fillStyle='#e9dfcc';[d.sub,d.mag.hours].forEach(function(s){wrap(x,s||'',PW-2*M,2).forEach(function(l){x.fillText(l,PW/2,y);y+=52})});
  if(qr){var qs=420,qx=(PW-qs)/2,qy=Math.max(y+60,640);x.fillStyle='#fffaf0';rr(x,qx-30,qy-30,qs+60,qs+60,24);x.fill();drawQRm(x,qr,qx,qy,qs);
    x.font='500 28px '+F_BODY;x.fillStyle='#e9dfcc';x.fillText(t.scan,PW/2,qy+qs+90)}
  if(d.algUsed&&d.algUsed.length){x.textAlign='left';algLegend(x,t,d.algUsed,M,PH-200,PW-2*M,'rgba(233,223,204,.75)',20);x.textAlign='center'}
  x.font=SERIF(64);x.fillStyle=GOLD;x.fillText(t.bon,PW/2,PH-300);
  x.font='400 22px '+F_BODY;x.fillStyle='rgba(233,223,204,.6)';x.fillText(t.madeWith,PW/2,PH-90);x.textAlign='left'}
function drawQRm(x,q,X,Y,size){var n=q.getModuleCount(),s=size/n;x.fillStyle='#1d1a16';
  for(var r=0;r<n;r++)for(var c=0;c<n;c++)if(q.isDark(r,c))x.fillRect(Math.floor(X+c*s),Math.floor(Y+r*s),Math.ceil(s),Math.ceil(s))}
var qrP=null,BASE=(function(){try{var s=document.currentScript&&document.currentScript.src;return s?s.replace(/[^/]*(\?.*)?$/,''):''}catch(e){return ''}})();
function loadQR(){if(window.qrcode)return Promise.resolve(window.qrcode);if(qrP)return qrP;
  qrP=new Promise(function(ok,no){var s=document.createElement('script');s.src=BASE+'qr.js?v=101';s.onload=function(){window.qrcode?ok(window.qrcode):no(new Error('qr'))};s.onerror=function(){s.remove();qrP=null;no(new Error('qr'))};document.head.appendChild(s)});return qrP}
var QRC={};
async function makeQR(text){if(QRC[text])return QRC[text];try{var Q=await loadQR();if(Q.stringToBytesFuncs&&Q.stringToBytesFuncs['UTF-8'])Q.stringToBytes=Q.stringToBytesFuncs['UTF-8'];var q=Q(0,'M');q.addData(text);q.make();QRC[text]=q;return q}catch(e){return null}}
/* ---------- v1.11: Premium templates with their own design (not just colours): fine · bistro · med · bar ---------- */
var TPLS=['fine','bistro','med','bar'],TPL=null;
var TPLPAL={fine:['#fbf8f0','#1c1a17','#7a7062','#a8915f','#7a6338','#e3dac8','#cfc3ab','#3b342b','#1c1a17'],
  bistro:['#22292b','#f3efe4','#c9c3b2','#f0d27a','#f0d27a','#4a5457','#8f978f','#e6e1d3','#151a1b'],
  med:['#fbfbf8','#16324f','#5f7186','#1f5f9e','#1f5f9e','#d6e1ec','#a9bed3','#2c3e52','#123a63'],
  bar:['#0b0b0d','#ece6da','#a59d8e','#e8c36a','#e8c36a','#2a2723','#4a453d','#d9d2c4','#050506']};
function rnd(seed){return function(){seed=(seed*16807)%2147483647;return (seed-1)/2147483646}}
/* page background and frame of a template page */
function tplBg(x){if(TPL==='fine'){x.strokeStyle=GOLD;x.lineWidth=2;x.strokeRect(44,44,PW-88,PH-88);x.lineWidth=1;x.strokeRect(56,56,PW-112,PH-112);return}
  if(TPL==='bistro'){var r=rnd(7);x.save();for(var i=0;i<2600;i++){x.fillStyle='rgba(255,255,255,'+(r()*.05).toFixed(3)+')';x.fillRect(r()*PW,r()*PH,1+r()*3,1+r()*2)}
      var g=x.createRadialGradient(PW/2,PH*.35,100,PW/2,PH/2,PH*.8);g.addColorStop(0,'rgba(255,255,255,.04)');g.addColorStop(1,'rgba(0,0,0,.25)');x.fillStyle=g;x.fillRect(0,0,PW,PH);
      var w=30,gr=x.createLinearGradient(0,0,PW,PH);gr.addColorStop(0,'#7a5333');gr.addColorStop(.5,'#5a3b22');gr.addColorStop(1,'#7a5333');x.strokeStyle=gr;x.lineWidth=w;rr(x,w/2+8,w/2+8,PW-w-16,PH-w-16,18);x.stroke();
      x.strokeStyle='rgba(0,0,0,.35)';x.lineWidth=2;rr(x,w+8,w+8,PW-2*w-16,PH-2*w-16,8);x.stroke();x.restore();return}
  if(TPL==='med'){x.save();x.fillStyle='rgba(31,95,158,.06)';x.beginPath();x.moveTo(0,PH-120);for(var X=0;X<=PW;X+=20)x.lineTo(X,PH-120+Math.sin(X/70)*10);x.lineTo(PW,PH);x.lineTo(0,PH);x.closePath();x.fill();
      x.strokeStyle='rgba(31,95,158,.35)';x.lineWidth=2;x.beginPath();for(var X2=M;X2<=PW-M;X2+=10)x[X2===M?'moveTo':'lineTo'](X2,PH-92+Math.sin(X2/28)*5);x.stroke();x.restore();return}
  if(TPL==='bar'){var g2=x.createRadialGradient(PW/2,-200,50,PW/2,0,PH*.9);g2.addColorStop(0,'rgba(232,195,106,.16)');g2.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=g2;x.fillRect(0,0,PW,PH);
      x.save();x.strokeStyle=GOLD;x.shadowColor=GOLD;x.shadowBlur=18;x.lineWidth=2;x.strokeRect(40,40,PW-80,PH-80);x.restore()}}
/* olive branch ornament (Μεσόγειος) centred at cx,cy */
function olive(x,cx,cy,len,col){x.save();x.strokeStyle=col;x.fillStyle=col;x.lineWidth=3;x.lineCap='round';
  [-1,1].forEach(function(s){x.beginPath();x.moveTo(cx+s*14,cy);x.quadraticCurveTo(cx+s*len*.5,cy-18,cx+s*len,cy-4);x.stroke();
    for(var i=1;i<=5;i++){var t=i/6,px=cx+s*(14+(len-14)*t),py=cy-14*Math.sin(Math.PI*t)-2;[-1,1].forEach(function(u){x.save();x.translate(px,py);x.rotate(s*(.5+u*.9));x.beginPath();x.ellipse(s*13,0,15,5.5,0,0,6.3);x.globalAlpha=u>0?1:.75;x.fill();x.restore()})}
    x.beginPath();x.ellipse(cx+s*len*.42,cy+12,6,8.5,s*.4,0,6.3);x.globalAlpha=.85;x.fill();x.globalAlpha=1});
  x.beginPath();x.arc(cx,cy,5,0,6.3);x.fill();x.restore()}
function tplHeader(x,d){var title=upper(d.shop||'Menu'),maxW=PW-2*M-40,f,sp;x.textAlign='left';x.textBaseline='alphabetic';
  if(TPL==='fine'){f=50;do{x.font='400 '+f+'px '+F_TITLE;sp=Math.round(f*.32)}while(spacedW(x,title,sp)>maxW&&(f-=3)>30);x.fillStyle=INK;var tw=spacedW(x,title,sp);spaced(x,title,PW/2-tw/2,170,sp);
    x.fillStyle=GOLD;x.fillRect(PW/2-160,200,120,1);x.fillRect(PW/2+40,200,120,1);x.font='400 22px '+F_TITLE;x.textAlign='center';x.fillText('✦',PW/2,208);
    if(d.sub){x.font='italic 400 27px '+F_TITLE;x.fillStyle=MUT;x.fillText(ellipsis(x,d.sub,PW-2*M),PW/2,254)}x.textAlign='left';return}
  if(TPL==='bistro'){f=96;x.textAlign='center';do{x.font='italic 500 '+f+'px '+F_TITLE}while(x.measureText(d.shop||'Menu').width>maxW&&(f-=6)>44);
    x.save();x.fillStyle=INK;x.shadowColor='rgba(255,255,255,.25)';x.shadowBlur=6;x.fillText(ellipsis(x,d.shop||'Menu',maxW),PW/2,172);x.restore();
    x.strokeStyle=GOLD;x.lineWidth=3;x.lineCap='round';x.beginPath();x.moveTo(PW/2-230,200);x.bezierCurveTo(PW/2-80,220,PW/2+80,180,PW/2+230,204);x.stroke();
    if(d.sub){x.font='italic 400 30px '+F_TITLE;x.fillStyle=GOLD;x.fillText(ellipsis(x,d.sub,maxW),PW/2,252)}x.textAlign='left';return}
  if(TPL==='med'){f=60;do{x.font='500 '+f+'px '+F_TITLE;sp=Math.round(f*.2)}while(spacedW(x,title,sp)>maxW&&(f-=4)>34);x.fillStyle=GOLD;var tw2=spacedW(x,title,sp);spaced(x,title,PW/2-tw2/2,150,sp);
    olive(x,PW/2,196,170,GOLD);if(d.sub){x.font='italic 400 28px '+F_TITLE;x.fillStyle=MUT;x.textAlign='center';x.fillText(ellipsis(x,d.sub,maxW),PW/2,258);x.textAlign='left'}return}
  /* bar */
  f=58;do{x.font='600 '+f+'px '+F_BODY;sp=Math.round(f*.42)}while(spacedW(x,title,sp)>maxW&&(f-=4)>30);var tw3=spacedW(x,title,sp);
  x.save();x.fillStyle=GOLD;x.shadowColor=GOLD;x.shadowBlur=26;spaced(x,title,PW/2-tw3/2,160,sp);x.shadowBlur=12;x.fillRect(PW/2-220,196,440,2);x.restore();
  if(d.sub){x.font='500 22px '+F_BODY;x.fillStyle=MUT;var s2=upper(d.sub),w2=spacedW(x,s2,5);spaced(x,ellipsis(x,s2,maxW),PW/2-Math.min(w2,maxW)/2,248,5)}}
/* a template dish in a slot: 'row' slots (list layouts) and cells (grid, mosaic, cards) */
function tplArch(x,X,Y,W,H){var r=W/2;x.beginPath();x.moveTo(X,Y+H);x.lineTo(X,Y+r);x.arc(X+r,Y+r,r,Math.PI,0);x.lineTo(X+W,Y+H);x.closePath()}
function tplPhoto(x,it,X,Y,W,H,shape){if(!it.img)return;x.save();
  if(shape==='round'){x.beginPath();x.arc(X+W/2,Y+H/2,Math.min(W,H)/2,0,6.3);x.clip()}else if(shape==='arch'){tplArch(x,X,Y,W,H);x.clip()}else{rr(x,X,Y,W,H,shape==='soft'?10:2);x.clip()}
  var iw=it.img.naturalWidth,ih=it.img.naturalHeight,s=Math.max(W/iw,H/ih),sw=W/s,sh=H/s;x.imageSmoothingQuality='high';x.drawImage(it.img,(iw-sw)/2,(ih-sh)/2,sw,sh,X,Y,W,H);
  if(TPL==='bar'){var g=x.createLinearGradient(0,Y,0,Y+H);g.addColorStop(.5,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.45)');x.fillStyle=g;x.fillRect(X,Y,W,H)}
  x.restore();x.save();
  if(TPL==='bistro'){x.strokeStyle='#f3efe4';x.lineWidth=7;rr(x,X,Y,W,H,2);x.stroke()}
  else if(TPL==='bar'){x.strokeStyle=GOLD;x.shadowColor=GOLD;x.shadowBlur=12;x.lineWidth=2;if(shape==='round'){x.beginPath();x.arc(X+W/2,Y+H/2,Math.min(W,H)/2,0,6.3);x.stroke()}else{rr(x,X,Y,W,H,2);x.stroke()}}
  else if(TPL==='med'){x.strokeStyle=GOLD;x.lineWidth=3;if(shape==='arch'){tplArch(x,X,Y,W,H);x.stroke()}else{x.beginPath();x.arc(X+W/2,Y+H/2,Math.min(W,H)/2,0,6.3);x.stroke()}}
  else{x.strokeStyle=LINE;x.lineWidth=2;x.beginPath();x.arc(X+W/2,Y+H/2,Math.min(W,H)/2,0,6.3);x.stroke()}
  x.restore()}
var CAPS=function(f){return '500 '+f+'px '+F_TITLE};
function nameCaps(it){var n=upper(it.name||''),a=algList(it.alg);return a.length?n+' '+AMK+a.join('·'):n}
function leader(x,a,b,y){x.fillStyle=DOT;for(var dx=a;dx<b;dx+=11){x.beginPath();x.arc(dx,y,1.5,0,6.3);x.fill()}}
function tplRow(x,it,r){var cx=r.x+r.w/2;
  if(TPL==='fine'){var nf=clamp(Math.round(r.h*.2),19,34),df=clamp(Math.round(nf*.8),15,26),dl=Math.round(df*1.32),sp=Math.round(nf*.12);
    x.font=CAPS(nf);var nm=nameCaps(it),dMax=r.h>=170?2:r.h>=92?1:0;x.font=DESC(df);var ds=dMax?wrap(x,it.desc,r.w*.78,dMax):[];
    var th=nf+(ds.length?8+ds.length*dl:0)+(it.priceTxt?10+nf:0),y=r.y+(r.h-th)/2+nf*.82;
    x.font=CAPS(nf);var main=nm.split(AMK)[0].trim(),code=nm.indexOf(AMK)>=0?nm.split(AMK)[1]:'';main=ellipsis(x,main,r.w*.8);var w=spacedW(x,main,sp);x.fillStyle=INK;spaced(x,main,cx-w/2,y,sp);
    if(code){x.save();x.font='500 '+Math.max(13,Math.round(nf*.52))+'px '+F_BODY;x.fillStyle=GOLDT;x.fillText(code,cx+w/2+6,y-nf*.34);x.restore()}
    x.textAlign='center';x.font=DESC(df);x.fillStyle=MUT;ds.forEach(function(l,i){x.fillText(l,cx,y+8+dl*.9+i*dl)});
    if(it.priceTxt){x.font='400 '+Math.round(nf*.92)+'px '+F_TITLE;x.fillStyle=GOLDT;x.fillText(it.priceTxt,cx,y+(ds.length?8+ds.length*dl:0)+10+nf)}x.textAlign='left';
    if(!r.last){x.fillStyle=LINE;x.fillRect(cx-40,r.y+r.h-1,80,1)}return}
  var photoS=TPL==='bistro'?0:TPL==='med'?Math.min(r.h-16,170):TPL==='bar'?Math.min(r.h-18,r.w<600?0:96):0,pad=photoS?photoS+26:0,tx=r.x+pad,tw=r.w-pad;
  if(photoS)tplPhoto(x,it,r.x,r.y+(r.h-photoS)/2,TPL==='med'?Math.round(photoS*.8):photoS,photoS,TPL==='med'?'arch':'round');
  var nf=clamp(Math.round(r.h*(TPL==='bistro'?.24:.2)),18,TPL==='bar'?30:40),df=clamp(Math.round(nf*.7),14,26),dl=Math.round(df*1.36),nm=TPL==='bar'?nameCaps(it):it.nameA,
    NF=TPL==='bistro'?function(f){return 'italic 500 '+f+'px '+F_TITLE}:TPL==='bar'?function(f){return '600 '+f+'px '+F_BODY}:NAME;
  x.font=NF(nf);var price=it.priceTxt||'',pw=price?x.measureText(price).width:0,fit=nameFit(x,nm,tw-pw-50,nf,1,NF),line=fit.lines[0]||'';
  var dMax=clamp(Math.floor((r.h-nf*1.3-12)/dl),0,2);x.font=DESC(df);var ds=dMax?wrap(x,it.desc,tw,dMax):[];
  var th=nf*1.1+(ds.length?8+ds.length*dl:0),y=r.y+(r.h-th)/2+nf*.85;
  x.save();if(TPL==='bar'){x.shadowColor=GOLD;x.shadowBlur=10;x.fillStyle=GOLD}else x.fillStyle=TPL==='med'?GOLD:INK;fillName(x,line,tx,y,fit.f,NF);x.restore();
  if(price){x.font=NF(nf);x.fillStyle=TPL==='bistro'?GOLD:TPL==='bar'?INK:GOLD;x.textAlign='right';x.fillText(price,r.x+r.w,y);x.textAlign='left';
    x.font=NF(fit.f);var a=tx+x.measureText(line.split(AMK)[0]).width+(line.indexOf(AMK)>=0?fit.f*1.6:0)+14;leader(x,a,r.x+r.w-pw-14,y-4)}
  x.font=DESC(df);x.fillStyle=MUT;ds.forEach(function(l,i){x.fillText(l,tx,y+8+dl*.92+i*dl)});
  if(!r.last&&TPL==='bar'){x.save();x.fillStyle='rgba(232,195,106,.35)';x.fillRect(tx,r.y+r.h-1,tw,1);x.restore()}
  if(!r.last&&TPL==='med'){x.fillStyle=LINE;x.fillRect(tx,r.y+r.h-1,tw,2)}}
function tplCell(x,it,r){var pad=12,cx=r.x+r.w/2,nf=clamp(Math.round(r.w/12),18,34),df=Math.round(nf*.74),dl=Math.round(df*1.34);
  var shape=TPL==='fine'?'round':TPL==='med'?'arch':TPL==='bar'?'sharp':'sharp';
  var textH=nf*1.4+(it.priceTxt?nf*1.3:0)+dl*2+10,ph=Math.max(50,Math.min(r.h-2*pad-textH,TPL==='fine'?r.w*.42:r.w*.95));
  var pw=TPL==='fine'?ph:TPL==='med'?Math.min(r.w,ph*.82):r.w;
  tplPhoto(x,it,cx-pw/2,r.y+pad,pw,ph,shape);
  var y=r.y+pad+ph+18+nf*.85,NF=TPL==='bistro'?function(f){return 'italic 500 '+f+'px '+F_TITLE}:TPL==='bar'?function(f){return '600 '+f+'px '+F_BODY}:TPL==='fine'?CAPS:NAME,
    nm=TPL==='fine'||TPL==='bar'?nameCaps(it):it.nameA,fit=nameFit(x,nm,r.w-8,nf,2,NF);
  x.textAlign='center';fit.lines.forEach(function(l,i){var a=l.split(AMK)[0],c=l.indexOf(AMK)>=0?l.split(AMK)[1]:'';x.font=NF(fit.f);var w=x.measureText(a).width;
    x.save();if(TPL==='bar'){x.shadowColor=GOLD;x.shadowBlur=10;x.fillStyle=GOLD}else x.fillStyle=TPL==='med'?GOLD:INK;x.fillText(a,cx,y+i*fit.f*1.18);x.restore();
    if(c){x.save();x.textAlign='left';x.font='500 '+Math.max(13,Math.round(fit.f*.5))+'px '+F_BODY;x.fillStyle=GOLDT;x.fillText(c,cx+w/2+5,y+i*fit.f*1.18-fit.f*.34);x.restore()}});
  y+=(fit.lines.length-1)*fit.f*1.18;
  var room=r.y+r.h-pad-(y+8)-(it.priceTxt?nf*1.3:0),dMax=clamp(Math.floor(room/dl),0,2);x.font=DESC(df);x.fillStyle=MUT;var ds=dMax?wrap(x,it.desc,r.w-10,dMax):[];
  ds.forEach(function(l,i){x.fillText(l,cx,y+8+dl*.9+i*dl)});y+=ds.length?8+ds.length*dl:0;
  if(it.priceTxt){x.font=(TPL==='bar'?'600 ':'400 ')+Math.round(nf*.9)+'px '+(TPL==='bar'?F_BODY:F_TITLE);x.fillStyle=TPL==='fine'?GOLDT:TPL==='bar'?INK:GOLD;x.fillText(it.priceTxt,cx,y+nf*1.15)}
  x.textAlign='left'}
/* ---------- one page ---------- */
function drawPage(c,d,pg,pi,n,P,t,qr){
  var x=c.getContext('2d');x.fillStyle=PAPER;x.fillRect(0,0,PW,PH);x.textBaseline='alphabetic';x.textAlign='left';
  if(TPL&&pg.type!=='cover'&&pg.type!=='back'){x.save();tplBg(x);x.restore()}
  if(pg.type==='cover'){drawCover(x,d,t);return}
  if(pg.type==='back'){drawBack(x,d,t,qr);return}
  if(pg.type==='welcome'){runHead(x,d);drawWelcome(x,d,t);footer(x,pi+1,n);return}
  if(pg.type==='contents'){runHead(x,d);drawContents(x,d,t,P);footer(x,pi+1,n);return}
  var mz=!!d.mag,items=d.items.slice(pg.start,pg.start+pg.n),G=pageGeom(d,pg);
  if(mz){runHead(x,d);if(pg.open!=null)opener(x,pg.open||t.ourDishes,t)}else if(TPL)tplHeader(x,d);else header(x,d);
  items.forEach(function(it,k){var r=G[k];if(!r)return;
    if(TPL){if(r.kind==='row')tplRow(x,it,Object.assign({},r,{last:r.last!=null?(r.last||k===items.length-1):k===items.length-1}));else tplCell(x,it,r);return}
    if(r.kind==='row')drawRow(x,it,Object.assign({},r,{last:k===items.length-1}));
    else if(r.kind==='hero')drawHero(x,it,r,mz);
    else if(r.kind==='cardL'||r.kind==='cardR')drawCard(x,it,r,r.kind==='cardR',mz);
    else drawV(x,it,r,mz)});
  if(d.focus!=null&&d.focus>=pg.start&&d.focus<pg.start+pg.n)outline(x,G[d.focus-pg.start]);
  var leg=!!(!mz&&d.leg&&pg.lastDish);footer(x,pi+1,n,TPL?'none':false);   /* v1.11: in a magazine the legend is only on the back cover */
  if(leg)algLegend(x,t,d.algUsed,M,CB-62,PW-2*M,MUT,19)}   /* v1.11: 19 px ≈ 9 pt on A4, above the footer rule */
async function fontsReady(){
  try{await Promise.all([document.fonts.load('400 40px Commissioner','Αα'),document.fonts.load('500 40px Commissioner','Αα'),document.fonts.load('600 40px Commissioner','Αα'),document.fonts.load('italic 500 60px "Noto Serif Display"','Αα'),document.fonts.load('500 60px "Noto Serif Display"','Αα'),document.fonts.load('italic 400 40px "Noto Serif Display"','Αα')]);await document.fonts.ready}catch(e){}}
/* d: {shop, sub, layout:'grid'|'list'|'mag'|'cards' (old 'big' → grid 6), count, pages:[count per dish page], logo,
       mag: null | {title, issue, lines:[cover lines], welcome, hours, qr (link), cover (dish index)},
       items:[{name,desc,price,url,cat?}]}
   onPage(canvas, i, n, pageInfo); o (optional): {scale: 0.2–1 for screen previews, page: draw only this page index} */
async function renderPages(d,onPage,o){
  o=o||{};await fontsReady();
  var TH0=d.theme?{theme:d.theme,color:d.color,tpl:d.tpl}:themeGet();TPL=TPLS.indexOf(TH0.tpl)>=0?TH0.tpl:null;var PAL=TPL||TH0.theme;setPal(PAL,TH0.color);   /* v1.09 · v1.11: premium template */
  var t=TXT[lang()],imgs=await Promise.all(d.items.map(function(it){return loadImg(it.url)})),cfg=normCfg(d),mag=d.mag||null;
  var dd={shop:d.shop,sub:d.sub,layout:cfg.layout,logo:d.logo||null,focus:d.focus==null?null:d.focus,
    mag:mag?Object.assign({},mag,{issue:String(mag.issue||'').trim()||season(t),lines:(Array.isArray(mag.lines)?mag.lines:String(mag.lines||'').split('\n')).map(function(s){return String(s).trim()}).filter(Boolean)}):null,
    items:d.items.map(function(it,i){var o={name:it.name,desc:it.desc,cat:it.cat||'',alg:algList(it.alg),priceTxt:niceprice(it.price,t),img:imgs[i],cut:/^data:image\/png/i.test(it.url||'')};o.nameA=nameA(o);return o})};
  dd.premium=!!(d.premium||TPL);dd.algUsed=algList([].concat.apply([],dd.items.map(function(it){return it.alg})));dd.leg=dd.algUsed.length>0;
  var P=buildPlan(dd.items,cfg,dd.mag),n=P.length,out=[],s=o.scale?Math.max(.2,Math.min(1,o.scale)):1,
    qr=dd.mag&&dd.mag.qr&&String(dd.mag.qr).trim()?await makeQR(String(dd.mag.qr).trim()):null;
  for(var i=0;i<n;i++){if(o.page!=null&&i!==o.page)continue;
    var c=document.createElement('canvas');c.width=Math.round(PW*s);c.height=Math.round(PH*s);
    var x=c.getContext('2d');if(s!==1)x.setTransform(s,0,0,s,0,0);setPal(PAL,TH0.color);TPL=TPLS.indexOf(TH0.tpl)>=0?TH0.tpl:null;drawPage(c,dd,P[i],i,n,P,t,qr);if(dd.premium&&demoOn())ribbon(x);
    if(onPage)await onPage(c,i,n,P[i]);else out.push(c)}
  return out}
function planOf(d){return buildPlan((d.items||[]).map(function(it){return {cat:it.cat||''}}),normCfg(d),d.mag||null)}
function previewScale(){var w=Math.min((window.innerWidth||400)*.86,440)*Math.min(3,window.devicePixelRatio||1);return Math.max(.35,Math.min(1,w/PW))}
/* the page that holds dish `focus` (0-based), outlined in gold; d as renderPages + focus; resolves {canvas,page,pages} */
async function renderFocusPage(d,scale){var N=(d.items||[]).length,f=Math.max(0,Math.min(N-1,d.focus|0)),P=planOf(d),pg=planPageOf(P,f);
  var cs=await renderPages(Object.assign({},d,{focus:f}),null,{scale:scale||previewScale(),page:pg});
  return {canvas:cs[0],page:pg,pages:P.length}}

/* ---------- v1.10: Premium — shown locked for now (no payments). Demo mode and ?pro (remembered) unlock everything ---------- */
var PKEY='ffcam_pro';
(function(){try{if(/[?&]pro(=|&|$)/.test(location.search))localStorage.setItem(PKEY,'1')}catch(e){}})();
function demoOn(){return !!(window.FFDemo&&FFDemo.on)}
function isPro(){if(demoOn())return true;try{return localStorage.getItem(PKEY)==='1'}catch(e){return false}}
var PRESETS=[
  {k:'custom',el:'Custom (με το brand σου)',en:'Custom (your brand)',lock:true,p:{theme:'modern',layout:'cards',count:4}},
  {k:'fine',el:'Fine dining',en:'Fine dining',p:{theme:'blanc',tpl:'fine',layout:'list',count:8}},
  {k:'bistro',el:'Bistro Paris',en:'Bistro Paris',p:{theme:'noir',tpl:'bistro',layout:'list',count:9}},
  {k:'med',el:'Μεσόγειος',en:'Mediterranean',p:{theme:'blanc',tpl:'med',layout:'grid',count:6}},
  {k:'bar',el:'Νύχτα / Bar',en:'Night / Bar',p:{theme:'noir',tpl:'bar',layout:'list',count:12}}];
var PTX={el:{h:'Premium',sub:'Για το μαγαζί που θέλει μενού που ξεχωρίζει.',inc:['Custom σχέδιο μενού με το brand σου: χρώματα, γραμματοσειρές, λογότυπο','Επαγγελματική φωτογράφιση των πιάτων από τον Lambros Kazan','Μενού σε μορφή περιοδικού, με εξώφυλλο και κεφάλαια','Premium πρότυπα: Fine dining, Bistro Paris, Μεσόγειος, Νύχτα / Bar','Προτεραιότητα στον οδηγό εστιατορίων που ετοιμάζουμε','Χωρίς την υπογραφή «Φτιαγμένο με Foodfoto Cam»'],
    want:'Θέλω Premium',mail:'Email',tel:'Τηλέφωνο',close:'Κλείσιμο',lock:'Premium 🔒',ribbon:'PREMIUM',tpl:'Premium πρότυπα',demo:'Ξεκλείδωτο στο δείγμα',subj:'Foodfoto Cam Premium',
    body:'Γεια σας, θα ήθελα πληροφορίες για το Premium μενού.\n\nΚατάστημα: {s}\nΤηλέφωνο: '},
  en:{h:'Premium',sub:'For the place that wants a menu that stands out.',inc:['Custom menu design in your brand: colours, fonts, logo','Professional food photography by Lambros Kazan','Magazine-style menu with cover and sections','Premium templates: Fine dining, Bistro Paris, Mediterranean, Night / Bar','Priority in the restaurant guide we are preparing','No «Made with Foodfoto Cam» signature'],
    want:'I want Premium',mail:'Email',tel:'Phone',close:'Close',lock:'Premium 🔒',ribbon:'PREMIUM',tpl:'Premium templates',demo:'Unlocked in the sample',subj:'Foodfoto Cam Premium',
    body:'Hello, I would like information about the Premium menu.\n\nShop: {s}\nPhone: '}};
function premium(shop){injectCss();var P=PTX[lang()],old=document.getElementById('ffp-ov');if(old)old.remove();
  var mail='mailto:lamproukosk@gmail.com?subject='+encodeURIComponent(P.subj+(shop?' · '+shop:''))+'&body='+encodeURIComponent(P.body.replace('{s}',shop||''));
  var x=el('button',{type:'button',cls:'ffp-x','aria-label':P.close,text:'✕'});
  var ov=el('div',{id:'ffp-ov',cls:'ffp-ov',role:'dialog','aria-modal':'true','aria-label':P.h},[el('div',{cls:'ffp-in'},[
    el('div',{cls:'ffp-hd'},[el('span',{cls:'ffp-b',text:'★ '+P.h}),x]),el('p',{cls:'ffp-sub',text:P.sub}),
    el('ul',{cls:'ffp-l'},P.inc.map(function(t){return el('li',{text:t})})),
    el('a',{cls:'ffp-go',href:mail,text:P.want+' · '+P.mail}),el('a',{cls:'ffp-tel',href:'tel:+306976507793',text:P.tel+' · 697 650 7793'}),
    el('small',{cls:'ffp-by',text:'Lambros Kazan · foodfoto.gr'})])]);
  function shut(){ov.remove();document.removeEventListener('keydown',k,true)}
  function k(e){if(e.key==='Escape'){e.preventDefault();e.stopPropagation();shut()}}
  x.addEventListener('click',shut);ov.addEventListener('click',function(e){if(e.target===ov)shut()});document.addEventListener('keydown',k,true);
  ov.querySelector('.ffp-go').addEventListener('click',function(){try{window.goatcounter&&goatcounter.count&&goatcounter.count({path:'cam-premium-mail',event:true})}catch(_){}});
  document.body.appendChild(ov);try{x.focus({preventScroll:true})}catch(_){}return ov}
/* small gold «PREMIUM» ribbon on premium pages while showing the sample */
function ribbon(x){x.save();x.translate(PW-150,64);x.rotate(Math.PI/4);x.fillStyle='#c9a86a';x.fillRect(-160,-26,320,52);
  x.fillStyle='#1d1a16';x.font='700 26px '+F_BODY;x.textAlign='center';x.fillText(PTX[lang()].ribbon,0,9);x.restore()}

/* ---------- modal ---------- */
var cur=null;
function open(items,opts){
  if(cur)close();
  injectCss();opts=opts||{};
  var t=TXT[lang()],pref=loadPrefs(),bk=brandKit();
  if(!pref.shop&&(opts.shop||(bk&&bk.name)))pref.shop=opts.shop||bk.name;
  if(!opts.logo&&bk&&bk.logo&&bk.logo.src){loadImg(bk.logo.src).then(function(im){if(im&&!opts.logo)opts.logo=im})}
  var cfg0=normCfg(pref),pm=pref.mag||{};
  var st={layout:cfg0.layout,count:cfg0.count,pages:cfg0.pages.slice(),magOn:!!pm.on,
    items:(items||[]).filter(function(m){return m&&m.url}).map(function(m){
      return {url:m.url,name:m.title!=null&&String(m.title).trim()?String(m.title):dishName(m.name),desc:m.desc||'',price:m.price||'',cat:m.cat||'',alg:algList(m.alg),src:m}}),
    blob:null,file:null,busy:false,sel:null,presetK:themeGet().tpl||null};
  var wantMag=false;if(!isPro()&&st.magOn){st.magOn=false}   /* v1.10: magazine is Premium */
  if(opts.style==='mag'&&!isPro()){wantMag=true;opts.style='plain'}
  if(opts.style==='mag'||opts.style==='plain'){st.magOn=opts.style==='mag';   /* v1.06: open straight in a style (the MENU chapter's «Περιοδικό» tile) */
    if(st.magOn&&st.layout==='grid'){var c3=normCfg(Object.assign({},pref,{layout:'mag'}));st.layout='mag';st.count=c3.count;st.pages=c3.pages.slice()}}
  var srcArr=Array.isArray(items)?items:null; /* v1.03: the menu itself — dish order is written back to it */
  var opener=document.activeElement;

  var title=el('h2',{id:'ffc-t',text:t.title});
  var xBtn=el('button',{type:'button',cls:'ffc-x','aria-label':t.close,text:'✕'});
  var shop=el('input',{type:'text',id:'ffc-shop',placeholder:t.shop,autocomplete:'organization',maxlength:'60'});
  var sub=el('input',{type:'text',id:'ffc-sub',placeholder:t.subPh,maxlength:'90'});
  shop.value=pref.shop||'';sub.value=pref.sub||'';
  /* v1.09: one colour style for paper and phone (shared with the QR menu), and a paper / phone view of the same menu */
  var TH=themeGet(),view='paper';
  var thRow=el('div',{cls:'ffc-th',role:'radiogroup','aria-labelledby':'ffc-tht'});
  THEMES.forEach(function(a){thRow.appendChild(el('button',{type:'button',role:'radio','data-k':a[0],'aria-checked':String(TH.theme===a[0])},[el('i',{cls:'sw-'+a[0]}),el('span',{text:lang()==='en'?a[2]:a[1]})]))});
  var colI=el('input',{type:'color',cls:'ffc-col','aria-label':t.color});colI.value=TH.color;colI.hidden=TH.theme!=='modern';thRow.style.setProperty('--mc',TH.color);
  var vt=el('div',{cls:'ffc-vt',role:'group'},[el('button',{type:'button','data-v':'paper','aria-pressed':'true',text:t.vPaper}),el('button',{type:'button','data-v':'phone','aria-pressed':'false',text:t.vPhone})]);
  var phF=el('iframe',{title:t.vPhone,sandbox:'allow-same-origin',loading:'eager'}),phBox=el('div',{hidden:true},[el('div',{cls:'ffc-phone'},[phF]),el('p',{cls:'ffc-tip',text:t.phoneNote})]);
  var qrB=el('button',{type:'button',cls:'ffc-qrb',text:'▦ '+t.qrOut});if(!(window.FFMenu&&FFMenu.openQR))qrB.hidden=true;
  var tplRow=el('div',{cls:'ffc-tpl',role:'group','aria-labelledby':'ffc-tpt'});
  PRESETS.forEach(function(p){var lk=p.lock||!isPro(),tb=el('div',{cls:'tb'+(lk?' lk':'')},[p.k==='custom'?el('div',{cls:'cus',text:lang()==='en'?'Your brand':'Το brand σου'}):null]);
    tplRow.appendChild(el('button',{type:'button','data-p':p.k,'aria-pressed':'false','aria-label':(lang()==='en'?p.en:p.el)+(lk?' · Premium 🔒':'')},[tb,el('span',{text:lang()==='en'?p.en:p.el})]))});
  var chips=el('div',{cls:'ffc-chips',role:'group','aria-labelledby':'ffc-lt'});
  [['grid',t.grid,t.gridH],['list',t.lList,t.lListH],['mag',t.mag,t.magH],['cards',t.cards,t.cardsH]].forEach(function(a){
    var b=el('button',{type:'button',cls:'chip ffc-chip','data-l':a[0],'aria-pressed':String(st.layout===a[0])},[el('span',{text:a[1]}),el('small',{text:a[2]})]);chips.appendChild(b)});
  /* v1.05: dishes per page (grid 6…21 chips, the others − n +), catalogue style (plain / magazine) and the magazine texts */
  var cntBox=el('div',{cls:'ffc-cnt',role:'group','aria-label':t.perPage});
  var sty=el('div',{cls:'ffc-chips',role:'group','aria-labelledby':'ffc-styl'});
  [['plain',t.plain,t.plainH],['mag',t.maga,t.magaH]].forEach(function(a){var pro=a[0]==='mag'&&!isPro();sty.appendChild(el('button',{type:'button',cls:'chip ffc-chip','data-s':a[0],'aria-pressed':String(st.magOn===(a[0]==='mag'))},[el('span',{},[document.createTextNode(a[1]),pro?el('span',{cls:'ffc-lk',text:PTX[lang()].lock}):null]),el('small',{text:a[2]})]))});
  function mfield(id,lab,ph,area,val,max){var i=el(area?'textarea':'input',area?{id:id,placeholder:ph,maxlength:String(max||600)}:{type:'text',id:id,placeholder:ph,maxlength:String(max||80)});i.value=val||'';
    return {i:i,l:el('label',{cls:'ffc-f',for:id},[el('span',{text:lab}),i])}}
  var mT=mfield('ffc-mt',t.mTitle,t.mTitlePh,false,pm.title),mI=mfield('ffc-mi',t.mIssue,season(t),false,pm.issue),mL=mfield('ffc-ml',t.mLines,t.mLinesPh,true,pm.lines,300),
    mW=mfield('ffc-mw',t.mWel,t.mWelPh,true,pm.welcome,900),mH=mfield('ffc-mh',t.mHours,t.mHoursPh,false,pm.hours,90),mQ=mfield('ffc-mq',t.mQr,t.mQrPh,false,pm.qr,200);
  mQ.i.setAttribute('inputmode','url');
  var magBox=el('div',{cls:'ffc-mag'},[mT.l,mI.l,mL.l,mW.l,mH.l,mQ.l]);magBox.hidden=!st.magOn;
  var catList=el('datalist',{id:'ffc-cats'});
  function renderCats(){catList.textContent='';var seen={};st.items.forEach(function(it){var c=String(it.cat||'').trim();if(c&&!seen[c]){seen[c]=1;catList.appendChild(el('option',{value:c}))}})}
  function magD(){return st.magOn?{title:mT.i.value.trim(),issue:mI.i.value.trim(),lines:mL.i.value,welcome:mW.i.value,hours:mH.i.value.trim(),qr:mQ.i.value.trim()}:null}
  function cfgD(extra){return Object.assign({premium:!!(st.magOn||st.presetK),theme:TH.theme,color:TH.color,tpl:st.presetK&&st.presetK!=='custom'?st.presetK:null,shop:shop.value.trim(),sub:sub.value.trim(),layout:st.layout,count:st.count,pages:st.pages,logo:opts.logo||null,items:st.items,mag:magD()},extra||{})}
  function renderCnt(){cntBox.textContent='';cntBox.appendChild(el('span',{text:t.perPage}));
    if(st.layout==='grid')GRID_N.forEach(function(v){cntBox.appendChild(el('button',{type:'button','data-n':String(v),'aria-pressed':String(st.count===v),text:String(v)}))});
    else{var r=RANGE[st.layout],m=el('button',{type:'button','data-d':'-1','aria-label':'−',text:'−'}),pl=el('button',{type:'button','data-d':'1','aria-label':'+',text:'+'});
      m.disabled=st.count<=r[0];pl.disabled=st.count>=r[1];cntBox.appendChild(m);cntBox.appendChild(el('output',{text:String(st.count)}));cntBox.appendChild(pl)}}
  var h3=el('summary',{cls:'ffc-h3',id:'ffc-dh'});
  var list=el('ol',{cls:'ffc-list','aria-labelledby':'ffc-dh'});
  var ld=el('details',{cls:'ffc-ld'},[h3,list]);
  /* v1.03 live preview */
  var pvInfo=el('small',{'aria-live':'polite'});
  var pvHead=el('div',{cls:'ffc-pvh'},[el('b',{text:t.pv}),pvInfo]);
  var strip=el('div',{cls:'ffc-pv',role:'group','aria-label':t.pv});
  var tip=el('p',{cls:'ffc-tip',text:t.tap});
  var go=el('button',{type:'button',cls:'btnR ffc-go',text:t.create});
  var shBtn=el('button',{type:'button',cls:'ffc-sh',text:t.share});shBtn.hidden=true;
  var status=el('p',{cls:'ffc-st',role:'status','aria-live':'polite'});
  var ov=el('div',{cls:'ffc-ov',role:'dialog','aria-modal':'true','aria-labelledby':'ffc-t'},[
    el('div',{cls:'ffc-in'},[
      el('div',{cls:'ffc-hd'},[title,xBtn]),
      el('p',{cls:'ffc-note',text:t.intro}),
      el('div',{cls:'ffc-lay'},[el('span',{id:'ffc-tht',text:t.theme}),thRow,colI]),
      el('div',{cls:'ffc-lay'},[el('span',{id:'ffc-tpt'},[document.createTextNode(PTX[lang()].tpl),isPro()?null:el('span',{cls:'ffc-lk',text:PTX[lang()].lock})]),tplRow]),
      vt,pvHead,strip,tip,phBox,
      el('div',{cls:'ffc-lay'},[el('span',{id:'ffc-styl',text:t.style}),sty]),
      el('div',{cls:'ffc-lay'},[el('span',{id:'ffc-lt',text:t.layout}),chips]),cntBox,
      el('label',{cls:'ffc-f',for:'ffc-shop'},[el('span',{text:t.shop}),shop]),
      el('label',{cls:'ffc-f',for:'ffc-sub'},[el('span',{text:t.sub}),sub]),magBox,catList,
      ld,
      el('div',{cls:'ffc-act'},[go,shBtn,status,qrB]),
      el('small',{cls:'ffc-by',text:'v'+VER+' · by Lambros Kazan'})])]);

  function stale(){st.blob=null;st.file=null;shBtn.hidden=true;schedule()}
  /* ---- v1.03: live preview of the real pages ---- */
  var gen=0,pvT=0;
  function schedule(){clearTimeout(pvT);pvT=setTimeout(function(){if(view==='phone')drawPhone();else drawPreview()},250)}
  var phG=0;
  async function drawPhone(){var my=++phG;if(!(window.FFMenu&&FFMenu.buildMenuHtml))return;
    try{var html=await FFMenu.buildMenuHtml({shop:shop.value,sub:sub.value,theme:TH.theme,color:TH.color,tpl:st.presetK&&st.presetK!=='custom'?st.presetK:null,logo:opts.logo&&opts.logo.src||null,
        items:st.items.map(function(it){return {title:it.name,name:it.name,price:it.price,desc:it.desc,url:it.url,alg:it.alg}})});
      if(my!==phG||!cur)return;phF.srcdoc=html}catch(e){console.warn('phone preview',e)}}
  function paintTh(){[].forEach.call(thRow.children,function(b){b.setAttribute('aria-checked',String(b.dataset.k===TH.theme))});colI.hidden=TH.theme!=='modern';thRow.style.setProperty('--mc',TH.color)}
  thRow.addEventListener('click',function(e){var b=e.target.closest('button[data-k]');if(!b)return;st.presetK=null;paintTpl();TH.theme=b.dataset.k;themeSet(TH.theme,TH.color,null);paintTh();stale()});
  colI.addEventListener('input',function(){TH.color=colI.value;themeSet(TH.theme,TH.color);paintTh();stale()});
  vt.addEventListener('click',function(e){var b=e.target.closest('button[data-v]');if(!b)return;view=b.dataset.v;
    [].forEach.call(vt.children,function(c){c.setAttribute('aria-pressed',String(c===b))});
    var ph=view==='phone';phBox.hidden=!ph;strip.hidden=ph;pvHead.hidden=ph;tip.hidden=ph||!st.items.length;schedule()});
  /* v1.10: premium templates — locked previews; in the sample / with ?pro they apply theme + layout */
  function paintTpl(){[].forEach.call(tplRow.children,function(b){b.setAttribute('aria-pressed',String(b.dataset.p===st.presetK))})}
  tplRow.addEventListener('click',function(e){var b=e.target.closest('button[data-p]');if(!b)return;var p=PRESETS.filter(function(q){return q.k===b.dataset.p})[0];
    if(!p||p.lock||!isPro()){premium(shop.value.trim());return}
    TH.theme=p.p.theme;themeSet(TH.theme,TH.color,p.p.tpl||null);paintTh();remember();st.layout=p.p.layout;st.count=clampN(st.layout,p.p.count);st.pages=[];
    chips.querySelectorAll('button').forEach(function(c){c.setAttribute('aria-pressed',String(c.dataset.l===st.layout))});renderCnt();st.presetK=p.k;paintTpl();stale();remember()});
  async function tplThumbs(){var its=st.items.slice(0,6);if(!its.length)return;
    for(var i=0;i<PRESETS.length;i++){var p=PRESETS[i];if(p.k==='custom')continue;var box=tplRow.children[i]&&tplRow.children[i].querySelector('.tb');if(!box)continue;
      try{var cs=await renderPages({theme:p.p.theme,tpl:p.p.tpl,color:TH.color,shop:shop.value.trim()||'Menu',sub:'',layout:p.p.layout,count:p.p.count,items:its},null,{scale:.18,page:0});
        if(!cur)return;if(cs[0]){box.insertBefore(cs[0],box.firstChild)}}catch(e){}}}
  qrB.addEventListener('click',function(){if(!(window.FFMenu&&FFMenu.openQR))return;remember();close();setTimeout(function(){FFMenu.openQR()},60)});
  async function drawPreview(){
    var my=++gen;if(!st.items.length){strip.textContent='';pvInfo.textContent='';tip.hidden=true;return}tip.hidden=false;
    var pgs=[],plan=[],sc=previewScale()*(st.magOn?.9:1);
    try{await renderPages(cfgD({focus:st.sel}),async function(c,i,n,pg){
        if(my!==gen)return;plan[i]=pg;c.setAttribute('data-p',String(i));c.setAttribute('role','img');c.setAttribute('aria-label',t.page+' '+(i+1)+' / '+n);
        var kids=[c,el('small',{text:t.page+' '+(i+1)+' / '+n})];
        if(pg.type==='dish'){var ov2=st.pages[pg.dp]!=null,lo=stepN(st.layout,pg.cap,-1),hi=stepN(st.layout,pg.cap,1),
            m=el('button',{type:'button','data-pc':String(pg.dp),'data-d':'-1','aria-label':t.less+' ('+t.page+' '+(i+1)+')',text:'−'}),
            pl=el('button',{type:'button','data-pc':String(pg.dp),'data-d':'1','aria-label':t.more+' ('+t.page+' '+(i+1)+')',text:'+'});
          m.disabled=lo===pg.cap;pl.disabled=hi===pg.cap;
          var row=[m,el('span',{},[el('b',{text:String(pg.cap)}),el('span',{text:' / '+(lang()==='en'?'page':'σελίδα')})]),pl];
          if(ov2)row.push(el('button',{type:'button','data-pc':String(pg.dp),'data-d':'0','aria-label':t.reset,title:t.reset,text:'↺'}));
          kids.push(el('div',{cls:'ffc-ppc'},row))}
        pgs.push(el('div',{cls:'ffc-pg'},kids))},{scale:sc})}
    catch(e){console.warn('preview',e);return}
    if(my!==gen||!cur)return;st.plan=plan;
    var keep=strip.scrollLeft;strip.textContent='';
    if(st.magOn){/* magazine: cover alone, then double-page spreads */
      var i=0;strip.appendChild(el('div',{cls:'ffc-spread one'},[pgs[0]]));i=1;
      while(i<pgs.length){var grp=[pgs[i]];if(i+1<pgs.length&&!(i+1===pgs.length-1&&pgs.length%2===0))grp.push(pgs[i+1]);
        strip.appendChild(el('div',{cls:'ffc-spread'+(grp.length===1?' one':'')},grp));i+=grp.length}}
    else pgs.forEach(function(f){strip.appendChild(f)});
    strip.scrollLeft=keep;
    pvInfo.textContent=pgs.length===1?t.page1:fmt(t.pages,{n:pgs.length})}
  function showPage(p){var cv=strip.querySelector('canvas[data-p="'+p+'"]'),c=cv&&(cv.closest('.ffc-spread')||cv.closest('.ffc-pg'));if(c)strip.scrollLeft=c.offsetLeft-strip.offsetLeft-(strip.clientWidth-c.clientWidth)/2}
  strip.addEventListener('click',function(e){var c=e.target.closest('canvas[data-p]');if(!c||st.busy)return;
    var b=c.getBoundingClientRect(),px=(e.clientX-b.left)/b.width*PW,py=(e.clientY-b.top)/b.height*PH,
      pg=st.plan&&st.plan[+c.getAttribute('data-p')];if(!pg)return;
    if(pg.type!=='dish'){var tgt=pg.type==='welcome'?mW.i:pg.type==='back'?mH.i:mT.i;if(st.magOn&&tgt){tgt.scrollIntoView({block:'center',behavior:'smooth'});setTimeout(function(){try{tgt.focus({preventScroll:true})}catch(_){}},350)}return}
    var k=hitSlot({layout:st.layout,mag:st.magOn,leg:st.items.some(function(it){return algList(it.alg).length})},pg,px,py);if(k<0)return;var gi=pg.start+k;if(gi<st.items.length)openSheet(gi)});
  /* v1.05: per-page count (− / + / ↺): only that page changes, the following pages reflow */
  strip.addEventListener('click',function(e){var b=e.target.closest('button[data-pc]');if(!b||st.busy)return;e.stopPropagation();
    var dp=+b.dataset.pc,d=+b.dataset.d,cur0=st.pages[dp]!=null?st.pages[dp]:st.count;
    var nv=d===0?null:stepN(st.layout,cur0,d);if(nv===st.count)nv=null;while(st.pages.length<dp)st.pages.push(null);st.pages[dp]=nv;
    while(st.pages.length&&st.pages[st.pages.length-1]==null)st.pages.pop();stale();remember()});
  /* write the catalogue order back to the menu: the catalogue's dishes take the menu positions they already hold, in the new order */
  function syncOrder(){if(!srcArr)return;var srcs=st.items.map(function(it){return it.src}).filter(function(x){return x&&srcArr.indexOf(x)>=0});
    var pos=srcs.map(function(x){return srcArr.indexOf(x)}).sort(function(a,b){return a-b});
    pos.forEach(function(p,i){srcArr[p]=srcs[i]});
    try{window.FFApp&&FFApp.renderMenu&&FFApp.renderMenu()}catch(_){}
    try{document.dispatchEvent(new CustomEvent('ffc-order',{detail:{menu:srcArr}}))}catch(_){}}
  function setField(i,k,v){var it=st.items[i];if(!it)return;it[k]=v;stale();
    if(it.src&&typeof it.src==='object'){it.src[k==='name'?'title':k]=v;
      try{document.dispatchEvent(new CustomEvent('ffc-meta',{detail:{item:it.src}}))}catch(_){}}}
  function move(i,j){if(j<0||j>=st.items.length||i===j)return false;var tmp=st.items[i];st.items[i]=st.items[j];st.items[j]=tmp;syncOrder();stale();return true}
  /* ---- v1.03: tap-a-dish editor (bottom sheet) ---- */
  var sheet=null;
  function closeSheet(){if(!sheet)return;var sh=sheet;sheet=null;sh.remove();st.sel=null;renderList();schedule()}
  function openSheet(i){
    if(sheet){sheet.remove();sheet=null}
    st.sel=i;schedule();
    var it=st.items[i],nm=el('input',{type:'text',maxlength:'80',placeholder:t.dName,'aria-label':t.dName}),
      ds=el('input',{type:'text',maxlength:'140',placeholder:t.dDesc,'aria-label':t.dDesc}),
      pr=el('input',{type:'text',maxlength:'20',placeholder:t.pricePh,inputmode:'decimal','aria-label':t.dPrice}),
      ct=el('input',{type:'text',maxlength:'40',placeholder:t.catPh,list:'ffc-cats','aria-label':t.dCat}),
      img=el('img',{alt:''}),cnt=el('b'),ach=algChips([],function(a){setField(st.sel,'alg',a)}),
      up=el('button',{type:'button','aria-label':t.up,text:'↑'}),dn=el('button',{type:'button','aria-label':t.down,text:'↓'}),
      rm=el('button',{type:'button','aria-label':t.del,text:'✕'}),
      ph=el('button',{type:'button',text:'📷 '+t.editPhoto}),ok=el('button',{type:'button',cls:'btnR',text:t.ok});
    if(!opts.onEditPhoto)ph.hidden=true;
    function fill(){it=st.items[st.sel];if(!it){closeSheet();return}img.src=it.url;nm.value=it.name;ds.value=it.desc;pr.value=it.price;ct.value=it.cat||'';ach.set(it.alg);
      cnt.textContent=fmt(t.of,{a:st.sel+1,b:st.items.length});up.disabled=st.sel===0;dn.disabled=st.sel===st.items.length-1}
    nm.addEventListener('input',function(){setField(st.sel,'name',nm.value)});
    ds.addEventListener('input',function(){setField(st.sel,'desc',ds.value)});
    pr.addEventListener('input',function(){setField(st.sel,'price',pr.value)});
    ct.addEventListener('input',function(){setField(st.sel,'cat',ct.value)});ct.addEventListener('change',renderCats);
    up.addEventListener('click',function(){if(move(st.sel,st.sel-1)){st.sel--;fill();showPageSoon()}});
    dn.addEventListener('click',function(){if(move(st.sel,st.sel+1)){st.sel++;fill();showPageSoon()}});
    rm.addEventListener('click',function(){st.items.splice(st.sel,1);stale();if(!st.items.length){closeSheet();return}st.sel=Math.min(st.sel,st.items.length-1);fill()});
    ph.addEventListener('click',function(){var src=it&&it.src,k=srcArr?srcArr.indexOf(src):-1;if(!src||!opts.onEditPhoto)return;close();opts.onEditPhoto(src,k)});
    ok.addEventListener('click',closeSheet);
    sheet=el('div',{cls:'ffc-sheet',role:'group','aria-label':t.dish},[el('div',{cls:'ffc-in'},[
      el('div',{cls:'ffc-shd'},[img,cnt]),
      el('label',{cls:'ffc-f ffc-sf'},[el('span',{text:t.dName}),nm]),el('label',{cls:'ffc-f ffc-sf'},[el('span',{text:t.dDesc}),ds]),el('label',{cls:'ffc-f ffc-sf'},[el('span',{text:t.dPrice}),pr]),el('label',{cls:'ffc-f ffc-sf'},[el('span',{text:t.dCat}),ct]),ach.box,
      el('div',{cls:'ffc-srow'},[up,dn,rm,ph]),el('div',{cls:'ffc-srow'},[ok])])]);
    ov.appendChild(sheet);fill();showPageSoon();
    setTimeout(function(){try{nm.focus({preventScroll:true})}catch(e){}},60)}
  function showPageSoon(){setTimeout(function(){if(st.sel!=null)showPage(planPageOf(planOf(cfgD()),st.sel))},320)}
  function setStatus(s,bad){status.textContent=s||'';status.classList.toggle('ffc-bad',!!bad)}
  function remember(){var p0=loadPrefs(),cnt=p0.count&&typeof p0.count==='object'?p0.count:{},pgs=p0.pages&&!Array.isArray(p0.pages)&&typeof p0.pages==='object'?p0.pages:{};
    cnt[st.layout]=st.count;pgs[st.layout]=st.pages.slice();
    savePrefs({shop:shop.value.trim(),sub:sub.value.trim(),layout:st.layout,count:cnt,pages:pgs,
      mag:{on:st.magOn,title:mT.i.value,issue:mI.i.value,lines:mL.i.value,welcome:mW.i.value,hours:mH.i.value,qr:mQ.i.value}})}
  function renderList(focusSel){
    h3.textContent=t.list+' ('+st.items.length+')';list.textContent='';
    go.disabled=!st.items.length;if(!st.items.length)setStatus(t.empty);
    st.items.forEach(function(it,i){
      var nm=t.dish+' '+(i+1);
      function field(key,lab,ph,max,mode){var id='ffc-'+key+i,inp=el('input',{type:'text',id:id,placeholder:ph,maxlength:String(max),'data-k':key,'data-i':String(i)});
        if(mode)inp.setAttribute('inputmode',mode);if(key==='cat')inp.setAttribute('list','ffc-cats');inp.value=it[key]||'';
        return [el('label',{cls:'ffc-sr',for:id,text:lab+' · '+nm}),inp]}
      var fl=el('div',{cls:'ffc-fl'});
      field('name',t.dName,t.dName,80).concat(field('desc',t.dDesc,t.dDesc,140),field('price',t.dPrice,t.pricePh,20,'decimal'),field('cat',t.dCat,t.catPh,40)).forEach(function(n){fl.appendChild(n)});
      var up=el('button',{type:'button','data-a':'up','data-i':String(i),'aria-label':t.up+' · '+nm,text:'▲'});up.disabled=i===0;
      var dn=el('button',{type:'button','data-a':'down','data-i':String(i),'aria-label':t.down+' · '+nm,text:'▼'});dn.disabled=i===st.items.length-1;
      var rm=el('button',{type:'button','data-a':'del','data-i':String(i),'aria-label':t.del+' · '+nm,text:'✕'});
      list.appendChild(el('li',{cls:'ffc-row'},[
        el('div',null,[el('img',{src:it.url,alt:''}),el('div',{cls:'ffc-num','aria-hidden':'true',text:String(i+1)})]),
        fl,el('div',{cls:'ffc-btns'},[up,dn,rm])]));
    });
    if(focusSel){var f=list.querySelector(focusSel);if(f&&!f.disabled)f.focus();else{var any=list.querySelector('button:not(:disabled)');(any||go).focus()}}
  }
  list.addEventListener('input',function(e){var k=e.target.dataset.k;if(!k)return;setField(+e.target.dataset.i,k,e.target.value)});
  list.addEventListener('click',function(e){var b=e.target.closest('button[data-a]');if(!b||st.busy)return;var i=+b.dataset.i,a=b.dataset.a,j;
    if(a==='up'&&i>0){j=i-1}else if(a==='down'&&i<st.items.length-1){j=i+1}
    if(j!==undefined){move(i,j);renderList('button[data-a="'+a+'"][data-i="'+j+'"]');return}
    if(a==='del'){st.items.splice(i,1);stale();renderList('button[data-a="del"][data-i="'+Math.min(i,st.items.length-1)+'"]')}});
  chips.addEventListener('click',function(e){var b=e.target.closest('button[data-l]');if(!b)return;remember();   /* v1.11: a template keeps its design in every layout */
    var c1=normCfg(Object.assign({},loadPrefs(),{layout:b.dataset.l}));st.layout=c1.layout;st.count=c1.count;st.pages=c1.pages.slice();
    chips.querySelectorAll('button').forEach(function(c){c.setAttribute('aria-pressed',String(c===b))});renderCnt();stale();remember()});
  cntBox.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;
    st.count=b.dataset.n?clampN(st.layout,+b.dataset.n):stepN(st.layout,st.count,+b.dataset.d);renderCnt();stale();remember()});
  sty.addEventListener('click',function(e){var b=e.target.closest('button[data-s]');if(!b)return;if(b.dataset.s==='mag'&&!isPro()){premium(shop.value.trim());return}var was=st.magOn;st.magOn=b.dataset.s==='mag';
    if(st.magOn&&!was&&st.layout==='grid'){remember();var c2=normCfg(Object.assign({},loadPrefs(),{layout:'mag'}));st.layout='mag';st.count=c2.count;st.pages=c2.pages.slice();chips.querySelectorAll('button').forEach(function(c){c.setAttribute('aria-pressed',String(c.dataset.l==='mag'))});renderCnt()}
    sty.querySelectorAll('button').forEach(function(c){c.setAttribute('aria-pressed',String(c===b))});magBox.hidden=!st.magOn;
    if(st.magOn&&!mT.i.value.trim())mT.i.value=shop.value.trim();stale();remember()});
  [mT.i,mI.i,mL.i,mW.i,mH.i,mQ.i].forEach(function(i){i.addEventListener('input',function(){stale();remember()})});
  [shop,sub].forEach(function(i){i.addEventListener('input',function(){stale();remember()})});
  xBtn.addEventListener('click',close);

  go.addEventListener('click',async function(){
    if(st.busy||!st.items.length)return;st.busy=true;go.disabled=true;stale();remember();
    setStatus(t.loading);var J;
    try{J=await loadJsPDF()}catch(e){setStatus(t.errLoad,true);st.busy=false;go.disabled=false;return}
    try{
      var doc=new J({orientation:'portrait',unit:'mm',format:'a4',compress:true}),fname=safeFile(shop.value);
      doc.setProperties({creator:'Foodfoto Cam v'+VER+' - foodfoto.gr'});
      var n=0;
      await renderPages(cfgD(),async function(c,i,tot){
        setStatus(fmt(t.drawing,{a:i+1,b:tot}));await new Promise(function(r){setTimeout(r,0)});
        if(i>0)doc.addPage('a4','portrait');
        doc.addImage(c.toDataURL('image/jpeg',.88),'JPEG',0,0,210,297,undefined,'NONE');c.width=c.height=1;n=tot});
      var blob=doc.output('blob');
      doc.save(fname);
      st.blob=blob;
      try{var file=new File([blob],fname,{type:'application/pdf'});if(navigator.canShare&&navigator.share&&navigator.canShare({files:[file]})){st.file=file;shBtn.hidden=false}}catch(e){}
      setStatus(fmt(n===1?t.done1:t.done,{n:n,f:fname}));
      ov.dispatchEvent(new CustomEvent('ffc-done',{bubbles:true,detail:{pages:n,file:fname,blob:blob}}));
    }catch(e){console.error(e);setStatus(t.errMake,true)}
    st.busy=false;go.disabled=!st.items.length});
  shBtn.addEventListener('click',async function(){if(!st.file)return;
    try{await navigator.share({files:[st.file],title:st.file.name})}catch(e){if(e&&e.name!=='AbortError')setStatus(t.errShare,true)}});

  function onKey(e){
    if(document.getElementById('ffp-ov'))return;
    if(e.key==='Escape'){e.preventDefault();if(sheet)closeSheet();else close();return}
    if(e.key==='Tab'){var f=[].slice.call(ov.querySelectorAll('button,input')).filter(function(n){return !n.disabled&&!n.hidden&&n.offsetParent!==null});if(!f.length)return;
      var a=f[0],z=f[f.length-1];if(e.shiftKey&&document.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&document.activeElement===z){e.preventDefault();a.focus()}}}
  document.addEventListener('keydown',onKey,true);
  document.documentElement.classList.add('ffc-lock');document.body.classList.add('ffc-lock');
  document.body.appendChild(ov);
  renderList();renderCnt();renderCats();
  cur={ov:ov,onKey:onKey,opener:opener};
  setTimeout(tplThumbs,900);if(wantMag)setTimeout(function(){premium(shop.value.trim())},400);
  drawPreview().then(function(){if(typeof opts.focus==='number'&&opts.focus>=0&&cur&&cur.ov===ov){
    var fi=-1;st.items.forEach(function(it,i){if(srcArr&&it.src===srcArr[opts.focus])fi=i});if(fi<0&&opts.focus<st.items.length)fi=opts.focus;
    if(fi>=0)openSheet(fi)}});
  if(typeof opts.focus!=='number')try{xBtn.focus({preventScroll:true})}catch(e){}
  return ov}
function close(){
  if(!cur)return;var c=cur;cur=null;try{clearTimeout(c.pvT)}catch(e){}
  document.removeEventListener('keydown',c.onKey,true);c.ov.remove();
  document.documentElement.classList.remove('ffc-lock');document.body.classList.remove('ffc-lock');
  if(c.opener&&c.opener.focus&&document.contains(c.opener))c.opener.focus()}

window.FFCatalog={open:open,close:close,version:VER,premium:premium,isPro:isPro,PRESETS:PRESETS,THEMES:THEMES,themeGet:themeGet,themeSet:themeSet,ALG:ALG,ALG_NOTE:ALG_NOTE,algChips:algChips,algList:algList,loadJsPDF:loadJsPDF,niceprice:function(p){return niceprice(p,TXT[lang()])},_renderPages:renderPages,_dishName:dishName,_fileName:safeFile,
  renderFocusPage:renderFocusPage,previewScale:previewScale,prefs:loadPrefs,normCfg:normCfg,planOf:planOf,geom:geom,GRID_N:GRID_N,RANGE:RANGE,LAYS:LAYS};
})();
