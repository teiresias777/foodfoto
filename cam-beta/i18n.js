/* Foodfoto Cam · English (i18n) · v1.07 · build 20261210.0230 · by Lambros Kazan
   Load at the very end of <body>, after the app's main script:  <script src="i18n.js"></script>
   Greek stays the default for Greek phones; everyone else gets English. The switch in the header
   saves the choice in localStorage 'ffcam_lang' ('el' | 'en') and reloads the page. */
(function(){
'use strict';

/* ---------- language choice ---------- */
var LS='ffcam_lang';
function getSaved(){try{var v=localStorage.getItem(LS);return v==='el'||v==='en'?v:null}catch(e){return null}}
function setSaved(v){try{localStorage.setItem(LS,v)}catch(e){}}
function detect(){
  var saved=getSaved();if(saved)return saved;
  if(window.FF_LANG_DEFAULT==='en')return 'en';
  var list=[];try{list=(navigator.languages&&navigator.languages.length)?navigator.languages:[navigator.language||'']}catch(e){}
  var first=String(list[0]||navigator.language||'').toLowerCase();
  return first.indexOf('el')===0?'el':'en';
}
var LANG=detect();

/* ---------- dictionaries ---------- */
/* Exact Greek text (trimmed, whitespace collapsed) → English */
var DICT={
 /* header, steps, welcome */
 'Βήματα':'Steps','1 · Λήψη':'1 · Shoot','2 · Βελτίωση':'2 · Enhance','3 · Εξαγωγή':'3 · Export',
 'Καλώς ήρθες στο Foodfoto Cam':'Welcome to Foodfoto Cam',
 'Επαγγελματική φωτογραφία φαγητού, από το κινητό σου':'Professional food photos, straight from your phone',
 'Φωτογράφισε':'Shoot','το πιάτο, με οδηγίες για γωνία και φως':'the dish, with guidance on angle and light',
 'Βελτίωσε':'Enhance','φως και χρώμα, και άλλαξε φόντο με AI':'light and color, and swap the background with AI',
 'Αποθήκευσε':'Save','έτοιμη για μενού, delivery και social':'ready for menus, delivery apps and social media',
 'Δωρεάν. Οι φωτογραφίες σου μένουν στη συσκευή σου. Μόνο αν χρησιμοποιήσεις το AI Studio, η φωτογραφία στέλνεται στη Google για επεξεργασία.':'Free. Your photos stay on your device. Only if you use AI Studio is the photo sent to Google for processing.',
 'Ξεκίνα':'Start',

 /* step 1: shoot */
 'Τι φωτογραφίζουμε σήμερα;':'What are we shooting today?',
 'Βάλε το πιάτο δίπλα σε παράθυρο':'Place the dish next to a window',
 'Βάλε το προϊόν δίπλα σε παράθυρο':'Place the product next to a window',
 'Άνοιξε την κάμερα':'Open the camera',
 'Τράβηξε με την κάμερα του κινητού':'Use the phone’s camera',
 'Γωνία —':'Angle —','Φως —':'Light —','Χρώμα —':'Color —',
 'Ζουμ':'Zoom','Λήψη φωτογραφίας':'Take photo','Κλικ':'Shoot',
 'Από τη συλλογή':'From gallery','Πολλά πιάτα μαζί':'Several dishes at once',
 'Η ζωντανή καθοδήγηση χρειάζεται άδεια για την κάμερα. Αν δεν δίνεται, τράβηξε κανονικά και η εφαρμογή ελέγχει τη φωτογραφία μετά.':'Live guidance needs camera permission. If it isn’t available, shoot as usual and the app checks the photo afterwards.',
 'Άνοιγμα κάμερας…':'Opening camera…',
 'Ακολούθησε τις ενδείξεις: όταν είναι όλες πράσινες, πάτα τη λήψη.':'Follow the indicators: when they are all green, take the shot.',
 'Ξαναδοκίμασε':'Try again',
 'Η ζωντανή κάμερα θέλει ασφαλή σύνδεση (https), που δεν είναι ακόμα ενεργή σε αυτή τη διεύθυνση. Πάτα «Τράβηξε με την κάμερα του κινητού»: η φωτογραφία ελέγχεται αμέσως μετά.':'The live camera needs a secure connection (https), which isn’t active at this address yet. Tap “Use the phone’s camera”: the photo is checked right after.',
 'Δεν δόθηκε άδεια για την κάμερα. Πάτα το λουκέτο δίπλα στη διεύθυνση → Άδειες → Κάμερα → Να επιτρέπεται, και ξαναφόρτωσε τη σελίδα.':'Camera permission was not granted. Tap the lock icon next to the address → Permissions → Camera → Allow, then reload the page.',
 'Η κάμερα χρησιμοποιείται από άλλη εφαρμογή. Κλείσε την και ξαναδοκίμασε.':'The camera is being used by another app. Close it and try again.',
 'Δεν βρέθηκε κάμερα σε αυτή τη συσκευή.':'No camera was found on this device.',
 'Αυτός ο browser δεν δίνει ζωντανή κάμερα. Δοκίμασε Safari ή Chrome, ή τράβηξε με την κάμερα του κινητού.':'This browser doesn’t offer a live camera. Try Safari or Chrome, or use the phone’s camera.',
 /* live HUD */
 'Φως: πολύ σκοτεινό':'Light: too dark','Φως: λίγο σκοτεινό':'Light: a bit dark','Φως: πολύ έντονο':'Light: too bright','Φως: καλό':'Light: good',
 'Χρώμα: κίτρινο φως':'Color: yellow light','Χρώμα: μπλε/κρύο':'Color: blue/cool','Χρώμα: φυσικό':'Color: natural',

 /* dish types (DISH) */
 'Ζυμαρικά / σαλάτα':'Pasta / salad','Πίτσα / τάρτα':'Pizza / tart','Μπέργκερ / σάντουιτς':'Burger / sandwich',
 'Ποτό / γλυκό σε ποτήρι':'Drink / dessert in a glass','Πιάτο ημέρας':'Dish of the day','Βάζο / κονσέρβα':'Jar / can',
 'Μπουκάλι':'Bottle','Κουτί / συσκευασία':'Box / package',
 'Γωνία 45°':'45° angle','Κάτοψη 90°':'Top-down 90°','Πλάγια 0–20°':'Side 0–20°','Πλάγια 0–10°':'Side 0–10°',
 'Προϊόν: ίσια μπροστά, 0–10°':'Product: straight on, 0–10°','Προϊόν: λίγο από πάνω, 15–25°':'Product: slightly from above, 15–25°',
 'Κράτα το κινητό λοξά, σαν να κάθεσαι στο τραπέζι':'Hold the phone at an angle, as if seated at the table',
 'Φως από το πλάι (παράθυρο), όχι από πάνω':'Light from the side (window), not from above',
 'Σκούπισε τις σταγόνες στο χείλος του πιάτου':'Wipe any drips off the plate rim',
 'Κινητό παράλληλο με το τραπέζι, από πάνω':'Phone parallel to the table, from above',
 'Γέμισε σχεδόν όλο το κάδρο με το πιάτο':'Fill almost the whole frame with the dish',
 'Πρόσεξε να μην πέφτει η σκιά σου πάνω του':'Make sure your shadow doesn’t fall on it',
 'Στο ύψος του πιάτου: φαίνονται οι στρώσεις':'At plate height: the layers show',
 'Φως από πίσω-πλάγια για να γυαλίζει':'Light from behind and to the side, so it shines',
 'Κόψε στη μέση αν έχει ωραία γέμιση':'Cut it in half if the filling looks good',
 'Στο ύψος του ποτηριού':'At glass height',
 'Φως από πίσω: το υγρό φωτίζεται':'Light from behind: the liquid glows',
 'Καθαρό ποτήρι, χωρίς δαχτυλιές':'Clean glass, no fingerprints',
 'Κλείσε τα κίτρινα φώτα της κουζίνας':'Turn off the yellow kitchen lights',
 'Χωρίς φλας':'No flash',
 'Ένα μαχαιροπίρουνο ή ψωμί στο πλάι δίνει ζωή':'Cutlery or bread on the side adds life',
 'Κινητό στο ύψος της ετικέτας, ίσιο, όχι από πάνω':'Phone at label height, level, not from above',
 'Η ετικέτα κοιτάει κατευθείαν την κάμερα':'The label faces the camera directly',
 'Φακός 2x: οι γραμμές μένουν ίσιες':'2x lens: lines stay straight',
 'Κινητό στη μέση του μπουκαλιού, ίσιο':'Phone level with the middle of the bottle',
 'Φως από πίσω-πλάγια: το υγρό φωτίζεται':'Light from behind and to the side: the liquid glows',
 'Μαύρο χαρτόνι στα πλάγια για καθαρές άκρες στο γυαλί':'Black card at the sides for clean edges on glass',
 'Να φαίνεται η μπροστινή και λίγο η πάνω πλευρά':'Show the front and a little of the top',
 'Ίσιες γραμμές, στο κέντρο του κάδρου':'Straight lines, centered in the frame',
 'Μαλακό φως από το πλάι, χωρίς γυαλάδες στην ετικέτα':'Soft light from the side, no glare on the label',

 /* step 2: check & enhance */
 'Έλεγχος & βελτίωση':'Check & enhance',
 'Μετά':'After','Πριν ◀ ▶ Μετά':'Before ◀ ▶ After','Πριν | Μετά':'Before | After',
 'Τρόπος αλλαγής φόντου':'Background cut-out mode',
 'Φως παραθύρου από το πλάι':'Window light from the side','Φλας: σκληρή σκιά, λάμψεις':'Flash: harsh shadow, glare','Μόνο φως ημέρας':'Daylight only',
 'Λάμπα και παράθυρο μαζί: παράξενα χρώματα':'Lamp and window together: strange colors','Πλησίασε με το κινητό':'Move the phone closer','Ψηφιακό ζουμ: θολό, με «κουτάκια»':'Digital zoom: blurry and blocky',
 'Λευκό πιάτο σε σκούρο τραπέζι':'White plate on a dark table','Άσπρο σε άσπρο: το πιάτο χάνεται':'White on white: the plate disappears','Καθαρό χείλος πιάτου':'Clean plate rim','Σταγόνες και πιτσιλιές':'Drips and splashes',
 'Ένα στοιχείο στο πλάι':'One prop on the side','Πολλά αντικείμενα: χάνεται το πιάτο':'Too many objects: the dish gets lost',
 'Κάτοψη 90° για πίτσα και σαλάτες · 45° για τα περισσότερα πιάτα · πλάγια 0–20° για μπέργκερ και ποτά':'Top-down 90° for pizza and salads · 45° for most dishes · side 0–20° for burgers and drinks',
 'Φωτεινά σημεία':'Highlights','Σκιές':'Shadows','Υφή φαγητού':'Food texture','Χρώμα φαγητού':'Food color',
 'Φυσικό':'Natural','Ζεστό εστιατόριο':'Warm restaurant','Φωτεινό καφέ':'Bright café','Σκοτεινό moody':'Dark moody','Ίσιωμα':'Leveling',
 'Ενιαίο ύφος σε όλα':'One look for all','Κατάλογος PDF':'PDF catalogue','Χρειάζονται τουλάχιστον 2 πιάτα στο μενού.':'You need at least 2 dishes in the menu.',
 'Ευθυγραμμίζω τα πιάτα…':'Matching the dishes…','Τα πιάτα έχουν ήδη ενιαίο ύφος.':'The dishes already share one look.',
 'Ο κατάλογος φορτώνει, δοκίμασε ξανά σε λίγο.':'The catalogue is loading, try again in a moment.','Instagram 4:5':'Instagram 4:5','Έτοιμο 1080×1350':'Ready at 1080×1350',
 'μεγάλο πιάτο':'large plate','μικρό πιάτο':'small plate','μεσαίο':'medium','μικρό':'small',
 'Φως & χρώμα':'Light & color','Φόντο':'Background',
 'Διορθώνει φως και χρώμα. Πάτα «Αυτόματη διόρθωση» ή ρύθμισε με το χέρι.':'Fixes light and color. Tap “Auto fix” or adjust by hand.',
 'Αρχική':'Original','Αυτόματη διόρθωση':'Auto fix','Σύγκριση':'Compare',
 'Φωτεινότητα':'Brightness','Αντίθεση':'Contrast','Θερμοκρασία':'Warmth','Ζωντάνια':'Vibrance',
 'Φως':'Light','Χρώμα':'Color','Ευκρίνεια':'Sharpness',
 'Σκοτεινή. Πλησίασε στο παράθυρο.':'Dark. Move closer to the window.',
 'Καμένα λευκά. Απόφυγε τον ήλιο απευθείας.':'Blown-out whites. Avoid direct sun.',
 'Λίγο σκοτεινή, διορθώνεται.':'A bit dark, can be fixed.',
 'Καλό φως.':'Good light.',
 'Κίτρινο φως λάμπας. Κλείσε τα φώτα.':'Yellow lamp light. Turn off the lights.',
 'Κρύο, μπλε. Διορθώνεται.':'Cool, blue. Can be fixed.',
 'Φυσικά χρώματα.':'Natural colors.',
 'Θολή. Στήριξε τους αγκώνες, ξανατράβηξε.':'Blurry. Brace your elbows and shoot again.',
 'Λίγο μαλακή. Πάτα στην οθόνη για εστίαση.':'A bit soft. Tap the screen to focus.',
 'Καθαρή.':'Sharp.',
 'Το στυλ μου':'My style','Εφαρμογή':'Apply','Αποθήκευση':'Save',
 'Πάτα ένα φόντο και αλλάζει αμέσως. Μετά διαλέγεις εδώ «Χωρίς AI» ή «Με AI» για πιο καθαρές άκρες. Το φαγητό μένει ακριβώς όπως είναι.':'Tap a background and it changes right away. Then choose “No AI” or “With AI” here for cleaner edges. The food stays exactly as it is.',
 'Διάλεξε φόντο σε':'Pick a background in','αντίθεση':'contrast','με το πιάτο, για να ξεχωρίζει το φαγητό.':'with the dish, so the food stands out.',
 'Υφές φόντου:':'Background textures:','(CC0, ελεύθερες για κάθε χρήση).':'(CC0, free for any use).',
 'Ρύθμιση άκρης πιάτου':'Fine-tune plate edge',
 'Αν δεν έπιασε σωστά το πιάτο: μεγάλωσε ή μίκρυνε την άκρη, ή διάλεξε «Σχήμα με το χέρι» και βάλε εσύ έναν κύκλο πάνω στο πιάτο.':'If it didn’t catch the dish correctly: grow or shrink the edge, or choose “Manual shape” and place a circle over the dish yourself.',
 /* AI download prompt (desktop and phone versions, split around <b>) */
 'Το':'The','AI υψηλής ποιότητας':'high-quality AI',
 'κόβει πολύ καθαρότερα τις άκρες (σάλτσες, ποτήρια, ψίχουλα). Την πρώτη φορά κατεβάζει περίπου':'cuts edges much more cleanly (sauces, glasses, crumbs). The first time, it downloads about',
 'και μετά μένει στο κινητό. Καλύτερα με Wi-Fi. Το κόψιμο παίρνει μερικά δευτερόλεπτα.':'and then stays on the phone. Best on Wi-Fi. Cutting takes a few seconds.',
 'ξεχωρίζει το πιάτο από το φόντο με ένα μικρό μοντέλο που τρέχει μέσα στο κινητό. Την πρώτη φορά κατεβάζει περίπου':'separates the dish from the background with a small model that runs on the phone. The first time, it downloads about',
 'Κατέβασμα (95 MB) και χρήση':'Download (95 MB) and use','Κατέβασμα (5 MB) και χρήση':'Download (5 MB) and use','Όχι τώρα':'Not now',
 'Μέγεθος':'Size','Ύψος':'Height',
 'Σύρε πάνω στη φωτογραφία για να βάλεις το σχήμα πάνω στο πιάτο ή το προϊόν.':'Drag on the photo to place the shape over the dish or product.',
 'Μέγεθος πινέλου':'Brush size','Άκρη πιάτου':'Plate edge','Άκρη τραπεζιού':'Table edge','Απαλή άκρη':'Soft edge',
 'Διάλεξε πρώτα φόντο από πάνω.':'Pick a background above first.','Διάλεξε πρώτα φόντο.':'Pick a background first.',
 'Διορθώνει μόνο φως και χρώμα, και αν θέλεις αλλάζει το τραπέζι. Δεν προσθέτει, δεν αφαιρεί και δεν αλλάζει τίποτα στο φαγητό: ο πελάτης παίρνει αυτό που βλέπει.':'It only fixes light and color and, if you want, changes the table. It never adds, removes or changes anything in the food: the customer gets what they see.',
 /* backgrounds */
 'Έτοιμα setups':'Ready setups','Έξι έτοιμα σκηνικά με ένα πάτημα: φόντο, φως και σκιά. Το φαγητό μένει όπως είναι.':'Six ready-made scenes in one tap: background, light and shadow. The food stays exactly as it is.','Δείξε τις 6 εκδοχές':'Show the 6 versions','Ετοιμάζω τις εκδοχές…':'Preparing the versions…','Πάτα μια εκδοχή για να την κρατήσεις.':'Tap a version to keep it.','Τράβηξε ή άνοιξε πρώτα μια φωτογραφία.':'Take or open a photo first.','Δεν ξεχώρισα το πιάτο. Δοκίμασε από την καρτέλα «Φόντο».':'I could not find the plate. Try from the «Background» tab.','Κάτι δεν πήγε καλά. Δοκίμασε ξανά.':'Something went wrong. Try again.','Ταβέρνα low key':'Low-key taverna','Φωτεινό brunch':'Bright brunch','Ελληνικό καλοκαίρι':'Greek summer','Fine dining':'Fine dining','Ρουστίκ ξύλο':'Rustic wood',
 'Λευκό Carrara':'White Carrara','Μαύρο μάρμαρο φλέβες':'Black veined marble','Πράσινο μάρμαρο':'Green marble','Τραβερτίνη':'Travertine','Σχιστόλιθος':'Slate','Παλιά δρυς':'Aged oak','Ελιά':'Olive wood','Μπλε ξύλο':'Blue wood','Μαύρο ξύλο':'Black wood','Ελληνικό λευκό τραπέζι':'Greek white table','Τερακότα':'Terracotta','Low key στούντιο':'Low key studio',
 'Χωρίς αλλαγή':'No change','Δικό μου φόντο':'My own background',
 'Βασικά':'Basics','Ξύλο':'Wood','Πέτρα':'Stone','Ύφασμα':'Fabric','Χρώματα':'Colors',
 'Ρουστίκ ξύλο':'Rustic wood','Σκούρο ξύλο':'Dark wood','Φυσική καρυδιά':'Natural walnut','Δρυς μόκα':'Mocha oak','Σφένδαμος':'Maple','Γκρι δρυς':'Gray oak','Ανθρακί ξύλο':'Charcoal wood','Καρυδιά':'Walnut','Ανοιχτή καρυδιά':'Light walnut','Δρυς':'Oak','Ανοιχτή δρυς':'Light oak',
 'Μαύρη πέτρα':'Black stone','Σκούρο μάρμαρο':'Dark marble',
 'Καρό τραπεζομάντιλο':'Gingham tablecloth','Λινάτσα':'Burlap','Μπλε λινό':'Blue linen','Ροζ βαμβάκι':'Pink cotton',
 'Κίτρινο πικέ':'Yellow piqué','Ψαροκόκαλο':'Herringbone','Γκρι ζακάρ':'Gray jacquard','Κόκκινο ζακάρ':'Red jacquard',
 'Λευκό':'White','Κρεμ':'Cream','Γκρι':'Gray','Τερακότα':'Terracotta','Λαδί':'Olive','Μπλε νύχτας':'Navy','Μαύρο':'Black',
 'Άμμος':'Sand','Γκρι πέτρας':'Stone gray','Φασκόμηλο':'Sage','Γκρι μπλε':'Dusty blue','Απαλή τερακότα':'Soft terracotta',
 'Ανθρακί':'Charcoal','Δικό μου χρώμα':'My own color',
 'Προϊόν → καθαρό, απλό φόντο:':'Product → clean, simple background:',
 'Ανοιχτό πιάτο → σκούρο φόντο:':'Light dish → dark background:',
 'Σκούρο πιάτο → ανοιχτό φόντο:':'Dark dish → light background:',
 'Ταιριάζουν και ανοιχτά και σκούρα:':'Both light and dark work:',
 /* background views */
 'Λοξά 45°':'Angled 45°',
 'Η γωνία των φόντων ορίστηκε από τη γωνία του κινητού στη λήψη. Άλλαξέ τη αν δεν ταιριάζει με τη φωτογραφία.':'The background angle was set from the phone’s angle when you shot. Change it if it doesn’t match the photo.',
 'Η γωνία των φόντων ορίστηκε από τον τύπο πιάτου. Άλλαξέ τη αν δεν ταιριάζει με τη φωτογραφία.':'The background angle was set from the dish type. Change it if it doesn’t match the photo.',
 'Η γωνία των φόντων ορίστηκε από εσένα.':'You set the background angle.',
 'Η γωνία ήρθε από το στυλ σου.':'The angle came from your style.',
 /* selection modes, brush */
 '✨ AI · καλύτερο':'✨ AI · best','Γρήγορο (πάτημα)':'Quick (tap)','Σχήμα με το χέρι':'Manual shape',
 'Χωρίς AI':'No AI','✨ Με AI · καλύτερο':'✨ With AI · best',
 'Επιλογή πιάτου':'Select dish','Πινέλο + πιάτο':'Brush + dish','Πινέλο − φόντο':'Brush − background',
 /* background status (bgst) */
 'Ξεχωρίζω το πιάτο…':'Finding the dish…',
 'Φόρτωση εργαλείου φόντου (μόνο την πρώτη φορά)…':'Loading the background tool (first time only)…',
 "Δεν φόρτωσε το αυτόματο εργαλείο. Πέρασα στο «Σχήμα με το χέρι»: βάλ' το πάνω στο πιάτο ή το προϊόν.":'The automatic tool didn’t load. Switched to “Manual shape”: place it over the dish or product.',
 'Δεν βρήκα καλά το πιάτο. Πάτα πάνω στο πιάτο στη φωτογραφία.':'I couldn’t find the dish clearly. Tap on the dish in the photo.',
 'Έπιασε σχεδόν όλη τη φωτογραφία. Πάτα πάνω στο πιάτο.':'It selected almost the whole photo. Tap on the dish.',
 'Έτοιμο. Αν δεν έπιασε σωστά το πιάτο, πάτα πάνω του στη φωτογραφία.':'Done. If it didn’t catch the dish correctly, tap on it in the photo.',
 'Δεν μπόρεσα να ξεχωρίσω το πιάτο σε αυτή τη φωτογραφία.':'I couldn’t separate the dish in this photo.',
 'Δεν άνοιξε αυτή η εικόνα. Δοκίμασε JPEG ή PNG.':'This image didn’t open. Try a JPEG or PNG.',
 'Φόρτωση φόντου…':'Loading background…',
 'Δεν φόρτωσε το φόντο. Έλεγξε τη σύνδεση.':'The background didn’t load. Check your connection.',
 'Το στυλ σου αποθηκεύτηκε σε αυτό το κινητό.':'Your style was saved on this phone.',
 'Φόρτωση AI…':'Loading AI…','Το AI κόβει το πιάτο…':'The AI is cutting out the dish…',

 /* step 3: export */
 'Εξαγωγή':'Export','Λευκό μάρμαρο':'White marble','Γκρι μάρμαρο':'Grey marble','Nero μάρμαρο':'Nero marble','Μαύρο μάρμαρο':'Black marble','Λευκό στούντιο':'White studio','Μπεζ στούντιο':'Beige studio','Γκρι στούντιο':'Grey studio','Ανθρακί στούντιο':'Charcoal studio','Στούντιο':'Studio','Πέτρα / μάρμαρο':'Stone / marble','Δρυς τραπεζιού':'Oak table','Πλέγμα':'Grid','Ποτό / κρύος καφές':'Drink / iced coffee','Καφές (φλιτζάνι)':'Coffee (cup)','Γωνία 30–45°':'Angle 30–45°','Λίγο από πάνω: να φαίνονται η κρέμα ή το latte art και το φλιτζάνι':'A little from above: show the crema or latte art and the cup','Για latte art σκέτο, τράβηξε και μία από πάνω (90°)':'For latte art alone, also take one from above (90°)','Πιατάκι, κουταλάκι ή ένα μπισκότο δίνουν ζωή':'A saucer, spoon or a biscuit bring it to life','Τράβηξε αμέσως: η κρέμα χαλάει σε 1–2 λεπτά':'Shoot right away: the crema fades in 1–2 minutes','Φως από το πλάι, όχι από πάνω':'Light from the side, not from above','Όλο το πιάτο':'Whole plate','Μόνο το φαγητό':'Food only','Ξεχωρίζω όλο το πιάτο…':'Finding the whole plate…','Νέα λήψη':'Retake','Άλλη φωτογραφία':'Another photo','Πώς δουλεύει':'How it works','Προεπισκόπηση εξαγωγής':'Export preview','Σύρε για κεντράρισμα':'Drag to centre','Σύρε για κεντράρισμα · τσίμπημα για ζουμ':'Drag to centre · pinch to zoom','Τσίμπημα με δύο δάχτυλα για ζουμ':'Pinch with two fingers to zoom','Σύρε πάνω στη φωτογραφία για να μετακινήσεις και να κεντράρεις το κάδρο.':'Drag on the photo to move and centre the frame.','Κλείσιμο κάμερας':'Close camera','Πλήρης οθόνη':'Full screen','Πρόχειρο εργαλείων':'Tools sheet','Σύρε για μεγαλύτερο ή μικρότερο πάνελ':'Drag to resize the panel','Αποθηκεύτηκε':'Saved','Κοινοποιήθηκε':'Shared','Επόμενο πιάτο':'Next dish','Πάτα τη φωτογραφία για επανάληψη':'Tap the photo to replay','Η φωτογραφία σου είναι έτοιμη':'Your photo is ready','Λήψη':'Shoot','Πριν':'Before','Διπλό πάτημα στην τιμή: επαναφορά':'Double-tap the value to reset',
 'Όνομα πιάτου (για το όνομα αρχείου)':'Dish name (for the file name)',
 'π.χ. Μουσακάς':'e.g. Moussaka',
 'Τετράγωνο 1:1':'Square 1:1','Μενού, QR, social':'Menu, QR, social',
 'Οριζόντιο 4:3':'Landscape 4:3','Κατάλογοι delivery':'Delivery listings',
 'Φαρδύ 16:9':'Wide 16:9','Banner, εξώφυλλο':'Banner, cover',
 'Κάθετο 4:5':'Portrait 4:5',
 'Μεγέθυνση':'Zoom',
 'Γέμισε το κάδρο με το πιάτο':'Fill the frame with the dish','Όλη η φωτογραφία':'Whole photo',
 'Σύρε πάνω στη φωτογραφία από κάτω για να μετακινήσεις το κάδρο.':'Drag on the photo below to move the frame.',
 'Βρίσκω το πιάτο…':'Finding the dish…',
 'Δεν βρήκα το πιάτο. Χρησιμοποίησε τη «Μεγέθυνση» και σύρε το κάδρο.':'Couldn’t find the dish. Use “Zoom” and drag the frame.',
 'Μεγάλη μεγέθυνση: την επόμενη φορά πλησίασε περισσότερο στη λήψη για πιο καθαρή εικόνα.':'High zoom: next time get closer when shooting for a sharper image.',
 'Λογότυπο':'Logo','Πρόσθεσε το λογότυπό σου':'Add your logo','Άλλαξε λογότυπο':'Change logo','Αφαίρεση':'Remove',
 'Πάνω αριστερά':'Top left','Πάνω δεξιά':'Top right','Κάτω αριστερά':'Bottom left','Κάτω δεξιά':'Bottom right',
 'Διαφάνεια':'Opacity',
 'Καλύτερα PNG με διάφανο φόντο. Το λογότυπο μένει αποθηκευμένο σε αυτό το κινητό για την επόμενη φορά.':'A PNG with a transparent background works best. The logo stays saved on this phone for next time.',
 'Τελική φωτογραφία':'Final photo','Κοινοποίηση':'Share',
 'Αν το κουμπί δεν αποθηκεύει, πάτα παρατεταμένα την εικόνα και διάλεξε «Αποθήκευση».':'If the button doesn’t save, press and hold the image and choose “Save”.',
 'Η κοινοποίηση δεν υποστηρίζεται εδώ. Πάτα παρατεταμένα την εικόνα.':'Sharing isn’t supported here. Press and hold the image.',
 'Πρόσθεσε στο μενού':'Add to menu','Επόμενο πιάτο →':'Next dish →',
 'Το «Επόμενο πιάτο» κρατάει φόντο, γωνία, ρυθμίσεις, κάδρο και λογότυπο, ώστε όλο το μενού να έχει το ίδιο στυλ.':'“Next dish” keeps the background, angle, settings, frame and logo, so your whole menu has the same style.',
 'Τράβηξε ή διάλεξε το επόμενο πιάτο: θα πάρει το ίδιο στυλ.':'Shoot or pick the next dish: it will get the same style.',
 'Συμβουλή: ρύθμισε πρώτα ένα πιάτο και πάτα «Αποθήκευση» στο «Το στυλ μου», για να πάρουν όλα το ίδιο στυλ.':'Tip: set up one dish first and tap “Save” under “My style”, so they all get the same style.',
 'Κλείσιμο':'Close',
 'Επαγγελματική φωτογράφιση για όλο το μενού σας':'A professional photo shoot for your whole menu',
 'Η εταιρεία μας έχει φωτογραφίσει πάνω από 500 καταστήματα εστίασης.':'Our company has photographed more than 500 restaurants and food businesses.',
 'Ζητήστε προσφορά':'Request a quote',
 'Το μενού μου (':'My menu (','Το μενού μου':'My menu',
 'Αποθήκευση όλων':'Save all','Άδειασμα':'Clear',

 /* guide */
 'Οδηγός & μυστικά':'Guide & pro tips',
 '<b>Για αλλαγή φόντου, φωτογράφισε σε λευκό ή ανοιχτόχρωμο φόντο</b> (δες «Για καθαρό ξεφόντισμα»).':'<b>To change the background, shoot on a white or light background</b> (see “For a clean cut-out”).',
 'Για αλλαγή φόντου, φωτογράφισε σε λευκό ή ανοιχτόχρωμο φόντο':'To change the background, shoot on a white or light background',
 ' (δες «Για καθαρό ξεφόντισμα»).':' (see “For a clean cut-out”).',
 'Πώς δουλεύει η εφαρμογή, και τα κόλπα του επαγγελματία για καλύτερες φωτογραφίες με το κινητό.':'How the app works, plus a pro’s tricks for better photos with your phone.',
 'Πώς δουλεύει (βίντεο 38″)':'How it works (38-second video)',
 'Λήψη:':'Shoot:',
 'διάλεξε τύπο πιάτου, άνοιξε την κάμερα και ακολούθησε τον κύκλο και τις ενδείξεις. Πάτα λήψη όταν είναι πράσινες.':'pick the dish type, open the camera and follow the circle and the indicators. Take the shot when they turn green.',
 'Βελτίωση:':'Enhance:',
 'πάτα «Αυτόματη διόρθωση» ή ρύθμισε με το χέρι. Αν θες, άλλαξε το φόντο. Για καθαρό κόψιμο, τράβα το πιάτο πάνω σε επιφάνεια με εντελώς διαφορετικό χρώμα από το πιάτο και το φαγητό.':'tap “Auto fix” or adjust by hand. If you like, change the background. For a clean cut-out, shoot the dish on a surface whose color is completely different from the dish and the food.',
 'Εξαγωγή:':'Export:',
 'διάλεξε κάδρο (μενού, delivery, Instagram), βάλε λογότυπο και αποθήκευσε.':'pick a frame (menu, delivery, Instagram), add your logo and save.',
 'Όλο το μενού:':'Whole menu:',
 '«Αποθήκευση» στο «Το στυλ μου» και «Επόμενο πιάτο», για να έχουν όλα τα πιάτα την ίδια εμφάνιση.':'“Save” under “My style”, then “Next dish”, so every dish gets the same look.',
 'Φως: το πιο σημαντικό':'Light: the most important thing',
 'Φως παραθύρου, από το πλάι ή λίγο από πίσω.':'Window light, from the side or slightly behind.',
 'Αναδεικνύει την υφή και κάνει το φαγητό να γυαλίζει. Το φως από μπροστά το «πλακώνει».':'It brings out texture and makes food glisten. Light from the front makes it look flat.',
 'Κλείσε τα φώτα του χώρου.':'Turn off the room lights.',
 'Το κίτρινο φως της λάμπας με το φως της μέρας δίνει παράξενα χρώματα.':'Yellow lamp light mixed with daylight gives strange colors.',
 'Ήλιος κατευθείαν; Μαλάκωσέ τον.':'Direct sun? Soften it.',
 'Μια λευκή κουρτίνα, χαρτί ψησίματος ή ένα λευκό σεντόνι στο τζάμι κάνει τις σκιές απαλές.':'A white curtain, baking paper or a white sheet over the window softens the shadows.',
 'Λευκό χαρτόνι απέναντι από το παράθυρο':'A white card opposite the window',
 '(ή ένα λευκό μενού) ανοίγει τις σκοτεινές σκιές. Ένα':'(or a white menu) opens up dark shadows. A',
 'μαύρο':'black',
 'τις κάνει πιο δραματικές, ιδανικό για σκούρα πιάτα και κρέατα.':'one makes them more dramatic, ideal for dark dishes and meats.',
 'Ποτέ φλας.':'Never use flash.','Ισιώνει το φαγητό και καίει τις λάμψεις.':'It flattens the food and blows out the highlights.',
 'Καλύτερη ώρα:':'Best time:',
 'πρωί ή απόγευμα, με φωτεινό αλλά όχι καυτό ήλιο. Φωτογράφιζε όλο το μενού την ίδια ώρα, για ίδια χρώματα.':'morning or afternoon, with bright but not harsh sun. Shoot the whole menu at the same time of day, for matching colors.',
 'Το κινητό σου':'Your phone',
 'Καθάρισε τον φακό':'Clean the lens',
 'με ένα μαλακό πανί. Στην κουζίνα μαζεύει λίπος και η φωτογραφία βγαίνει θαμπή.':'with a soft cloth. In the kitchen it picks up grease and the photo comes out hazy.',
 'Όχι ψηφιακό ζουμ.':'No digital zoom.',
 'Πλησίασε. Για λοξές και πλάγιες λήψεις, ο φακός':'Move closer. For angled and side shots, the',
 '2x ή 3x':'2x or 3x',
 'δίνει πιο φυσικές αναλογίες από τον ευρυγώνιο (1x).':'lens gives more natural proportions than the wide one (1x).',
 'Πάτα πάνω στο φαγητό':'Tap on the food',
 'για εστίαση. Σύρε λίγο προς τα κάτω για πιο σκούρα φωτογραφία, ώστε να κρατήσεις λεπτομέρεια στα λευκά.':'to focus. Slide down a little for a darker photo, so you keep detail in the whites.',
 'Σταθερά χέρια:':'Steady hands:',
 'στήριξε τους αγκώνες στο τραπέζι ή ακούμπησε το κινητό σε ένα ποτήρι. Ένα μικρό τρίποδο κάνει θαύματα.':'rest your elbows on the table or lean the phone against a glass. A small tripod works wonders.',
 'Πορτρέτο (θολό φόντο):':'Portrait mode (blurred background):',
 'ωραίο για μπέργκερ και ποτά, αλλά πρόσεξε τις άκρες. Για κάτοψη μην το χρησιμοποιείς.':'great for burgers and drinks, but watch the edges. Don’t use it for top-down shots.',
 'Στήσιμο πιάτου':'Plating',
 'Θα αλλάξεις φόντο; Τράβα το πιάτο πάνω σε επιφάνεια με εντελώς διαφορετικό χρώμα':'Changing the background? Shoot the dish on a surface of a completely different color',
 'από το πιάτο και το φαγητό, π.χ. λευκό πιάτο σε σκούρο ξύλο ή σκούρο τραπεζομάντιλο, σκούρο πιάτο σε ανοιχτή επιφάνεια. Έτσι η εφαρμογή ξεχωρίζει καθαρά τις άκρες και το κόψιμο βγαίνει πολύ καλύτερο. Απόφυγε λευκό πιάτο σε λευκό τραπέζι.':'from the dish and the food, e.g. a white plate on dark wood or a dark tablecloth, a dark plate on a light surface. That way the app separates the edges cleanly and the cut-out comes out much better. Avoid a white plate on a white table.',
 'Φωτογράφισε αμέσως.':'Shoot right away.',
 'Σε 2–3 λεπτά το φαγητό «πέφτει», στεγνώνει και χάνει τη λάμψη του.':'Within 2–3 minutes food “sags”, dries out and loses its shine.',
 'Λίγο λάδι ή νερό με πινέλο':'A little oil or water with a brush',
 'λίγο πριν τη λήψη δίνει φρεσκάδα και γυαλάδα.':'just before the shot adds freshness and shine.',
 'Μικρότερη μερίδα, στο κέντρο, με ύψος.':'Smaller portion, centered, with height.',
 'Ένα γεμάτο πιάτο φαίνεται βαρύ στη φωτογραφία.':'A full plate looks heavy in a photo.',
 'Καθαρό χείλος πιάτου.':'Clean plate rim.',
 'Σκούπισε σταγόνες και δαχτυλιές με χαρτί κουζίνας.':'Wipe off drips and fingerprints with kitchen paper.',
 'Ένα στοιχείο ιστορίας':'One storytelling prop',
 'στο πλάι: μαχαιροπίρουνο, πετσέτα, ένα υλικό της συνταγής, ψωμί. Ένα, όχι πέντε.':'on the side: cutlery, a napkin, an ingredient from the recipe, bread. One, not five.',
 'Ίδια εικόνα σε όλο το μενού:':'Same look across the whole menu:',
 'ίδιο φόντο, ίδια γωνία ανά κατηγορία, ίδια πιάτα.':'same background, same angle per category, same plates.',
 'Μυστικά ανά πιάτο':'Tips by dish','Προϊόντα για e-shop; Foodfoto Product':'Product photos for e-shops: Foodfoto Product',
 'Γλυκό / τούρτα':'Cake / dessert','Ψωμί / σφολιάτα':'Bread / pastry','Cocktail':'Cocktail','Γωνία 20–40°':'Angle 20–40°',
 'Λίγο πάνω από το ύψος του γλυκού: να φαίνονται οι στρώσεις':'Slightly above the cake, so the layers show','Κόψε ένα κομμάτι και γύρνα το κομμένο προς την κάμερα':'Cut a slice and turn the cut side to the camera','Μαλακό φως από το πλάι, χωρίς φλας':'Soft side light, no flash',
 'Χαμηλό φως από το πλάι: δείχνει την κρούστα':'Low side light shows the crust','Άνοιξε ή κόψε ένα κομμάτι να φαίνεται το εσωτερικό':'Break or cut a piece to show the inside','Λίγα ψίχουλα ή αλεύρι δίνουν ζωή':'A few crumbs or some flour add life',
 'Φως από πίσω: το χρώμα ανάβει':'Light from behind makes the colour glow','Σκούρο φόντο και γυαλισμένο ποτήρι':'Dark background and a polished glass','Γαρνιτούρα και πάγος την τελευταία στιγμή':'Garnish and ice at the last moment',
 'Ζεστό καφέ':'Warm café','Ανοιχτή πέτρα':'Light stone',
 'Ζυμαρικά':'Pasta',
 'Γωνία 45°. Στρίψε τα με πιρούνι σε «φωλιά» για ύψος. Λίγη σάλτσα από πάνω, τριμμένο τυρί και φρέσκο βασιλικό την τελευταία στιγμή.':'45° angle. Twirl it with a fork into a “nest” for height. A little sauce on top, grated cheese and fresh basil at the last moment.',
 'Σαλάτες':'Salads',
 'Κάτοψη ή 45°. Ψέκασε λίγο νερό για φρεσκάδα. Το dressing στο πλάι ή τελευταία στιγμή, αλλιώς τα φύλλα μαραίνονται.':'Top-down or 45°. Mist with a little water for freshness. Dressing on the side or at the last moment, otherwise the leaves wilt.',
 'Πίτσα & τάρτες':'Pizza & tarts',
 'Κάτοψη 90°, ολόκληρη. Για να φανεί το λιωμένο τυρί, τράβα ένα κομμάτι λίγο έξω και φωτογράφισε πλάγια, χαμηλά.':'Top-down 90°, whole. To show the melted cheese, pull a slice out a little and shoot from the side, low.',
 'Μπέργκερ & σάντουιτς':'Burgers & sandwiches',
 'Πλάγια, στο ύψος του, με φακό 2x–3x και φως από πίσω-πλάγια. Κόψε το στη μέση να φανεί η γέμιση. Μια οδοντογλυφίδα από πίσω το κρατάει όρθιο.':'From the side, at its own height, with a 2x–3x lens and light from behind and to the side. Cut it in half to show the filling. A toothpick at the back keeps it upright.',
 'Σούπες & ζεστά πιάτα':'Soups & hot dishes',
 '45° ή κάτοψη. Ο ατμός φαίνεται μόνο με φως από πίσω και σκούρο φόντο. Η γαρνιτούρα να επιπλέει στη μέση.':'45° or top-down. Steam only shows with light from behind and a dark background. Let the garnish float in the middle.',
 'Κρέατα & ψητά':'Meats & grills',
 'Πλάγιο φως για να φανεί η κρούστα. Κόψε μια φέτα να φαίνεται το εσωτερικό και πέρασε λίγο λάδι για γυαλάδα. Σκούρο ξύλο ή πέτρα στο φόντο.':'Side light to show the crust. Cut a slice to show the inside and brush on a little oil for shine. Dark wood or stone in the background.',
 'Ψάρι & θαλασσινά':'Fish & seafood',
 'Φως ημέρας, όχι κίτρινο. Λεμόνι, μυρωδικά, λίγο λάδι. Ανοιχτό φόντο ή μπλε λινό για αίσθηση θάλασσας.':'Daylight, not yellow light. Lemon, herbs, a little oil. A light background or blue linen for a feel of the sea.',
 'Γλυκά':'Desserts',
 'Πλάγια ή 45°. Κόψε ένα κομμάτι για να φανούν οι στρώσεις. Άχνη ζάχαρη και σάλτσες στο τέλος. Το παγωτό μένει στην κατάψυξη ως την τελευταία στιγμή.':'Side or 45°. Cut a piece to show the layers. Powdered sugar and sauces go on last. Ice cream stays in the freezer until the last moment.',
 'Καφές':'Coffee',
 'Latte art από πάνω (κάτοψη). Freddo και φραπέ πλάγια, στο ύψος του ποτηριού, με φως από πίσω.':'Latte art from above (top-down). Freddo and frappé from the side, at glass height, with light from behind.',
 'Προϊόντα: βάζα, κονσέρβες, μπουκάλια, κουτιά':'Products: jars, cans, bottles, boxes',
 'Κινητό ίσιο, στο ύψος της ετικέτας, με φακό 2x για ίσιες γραμμές. Η ετικέτα κοιτάει κατευθείαν την κάμερα. Σκούπισε δαχτυλιές και σκόνη. Για το γυαλί: φως από πίσω-πλάγια και μαύρο χαρτόνι στα πλάγια για καθαρές άκρες, λευκό χαρτόνι μπροστά για να μη «σβήνει» η ετικέτα. Απόφυγε αντανακλάσεις από παράθυρα και λάμπες. Λευκό ή γκρι φόντο με καμπύλη (Πλάγια) δίνει καθαρή εικόνα για e-shop.':'Phone level, at label height, with the 2x lens for straight lines. The label faces the camera directly. Wipe off fingerprints and dust. For glass: light from behind and to the side, with black card at the sides for clean edges and white card in front so the label doesn’t go dark. Avoid reflections from windows and lamps. A white or gray background with a curve (Side view) gives a clean look for e-shops.',
 'Ποτά & κοκτέιλ':'Drinks & cocktails',
 'Πλάγια, στο ύψος του ποτηριού. Φως από πίσω για να «ανάψει» το υγρό. Γυάλισε το ποτήρι. Για θολάδα, βάλε το ποτήρι στην κατάψυξη 10 λεπτά.':'From the side, at glass height. Light from behind makes the liquid “glow”. Polish the glass. For a frosted look, put the glass in the freezer for 10 minutes.',

 /* footer, install help, coach */
 "Βάλ' το στην αρχική οθόνη σαν εφαρμογή:":'Add it to your home screen as an app:',
 'Οδηγίες (Help)':'Help',
 'Επαγγελματική φωτογράφιση: foodfoto.gr':'Professional photo shoot: foodfoto.gr',
 'Οδηγός εγκατάστασης':'Install guide',
 'Πάτα το κουμπί':'Tap the',
 'εδώ πάνω δεξιά, στη γραμμή διεύθυνσης και μετά':'button up here at top right, in the address bar, then',
 'εδώ κάτω, στη μπάρα του Safari και μετά':'button down here, in the Safari bar, then',
 '«Προσθήκη στην οθόνη Αφετηρίας»':'“Add to Home Screen”',
 'Αν η γραμμή διεύθυνσης είναι κάτω, το κουμπί είναι εκεί. Αν δεν φαίνεται, πάτα ⋯ → Κοινοποίηση. Πάτα οπουδήποτε για να κλείσει.':'If the address bar is at the bottom, the button is there. If you don’t see it, tap ⋯ → Share. Tap anywhere to close.',
 'Αν δεν φαίνεται, πάτα πρώτα τις τρεις τελείες ⋯. Πάτα οπουδήποτε για να κλείσει.':'If you don’t see it, first tap the three dots ⋯. Tap anywhere to close.',
 '1. Πάτα το κουμπί':'1. Tap the',
 'δεξιά στη γραμμή διεύθυνσης, πάνω. Αν δεν φαίνεται, πάτα τις':'button on the right of the address bar, at the top. If you don’t see it, tap the',
 'τρεις τελείες ⋯':'three dots ⋯',
 'και μετά':'and then',
 '2. Κατέβα στη λίστα και πάτα':'2. Scroll down the list and tap',
 '. Αν δεν τη βλέπεις, πάτα':'. If you don’t see it, tap',
 '«Περισσότερα»':'“More”','«Επεξεργασία ενεργειών»':'“Edit Actions”',
 'ή':'or',
 '3. Πάτα':'3. Tap','Προσθήκη':'Add',
 'Χρειάζεται iOS 16.4 ή νεότερο. Αλλιώς άνοιξε τη σελίδα στο Safari.':'Requires iOS 16.4 or later. Otherwise, open the page in Safari.',
 'του Safari':'',
 'στη μπάρα κάτω. Αν δεν φαίνεται, πάτα πρώτα τις':'button in Safari’s bottom bar. If you don’t see it, first tap the',
 'Αν άνοιξες τη σελίδα μέσα από Instagram ή Facebook, άνοιξέ τη πρώτα στο Safari.':'If you opened the page from Instagram or Facebook, open it in Safari first.',
 '1. Πάτα το μενού':'1. Tap the menu','πάνω δεξιά.':'at top right.','2. Πάτα':'2. Tap',
 '«Εγκατάσταση εφαρμογής»':'“Install app”','«Προσθήκη στην αρχική οθόνη»':'“Add to Home screen”',
 '3. Επιβεβαίωσε. Το εικονίδιο του Foodfoto Cam εμφανίζεται στην οθόνη σου.':'3. Confirm. The Foodfoto Cam icon appears on your screen.',

 /* dish recognition pill */
 'Δεν αναγνωρίζω ακόμα το πιάτο':'Can’t recognize the dish yet',
 'Η αναγνώριση δεν δούλεψε εδώ':'Recognition didn’t work here',
 'Αναγνώριση πιάτου':'Dish recognition','· πάτα (34 MB)':'· tap (34 MB)',
 'Φόρτωση αναγνώρισης…':'Loading recognition…',
 'Η αναγνώριση δεν φόρτωσε. Χρειάζεται internet την πρώτη φορά.':'Recognition didn’t load. It needs internet the first time.',

 /* new strings (being added to index.html in parallel) */
 'Σκιά':'Shadow','Διάφραγμα':'Aperture','Διάφραγμα: πόσο θολώνει το μακρινό τραπέζι στις λήψεις υπό γωνία.':'Aperture: how much the far table softens in angled shots.','Φως από αριστερά':'Light from left','Από πάνω':'From above','Από δεξιά':'From right',
 'Διάφανο φόντο (PNG)':'Transparent background (PNG)','Πριν / Μετά για social':'Before / After for social',
 'ΠΡΙΝ':'BEFORE','ΜΕΤΑ':'AFTER','Θέλω επαγγελματική φωτογράφιση':'I want a professional photo shoot',
 'Αποθήκευση Πριν / Μετά':'Save Before / After','Πριν / Μετά':'Before / After',
 'Η σκιά κάτω από το πιάτο κάνει το νέο φόντο να δείχνει αληθινό.':'A shadow under the plate makes the new background look real.',
 'Για e-shop και καταλόγους: μόνο το πιάτο, χωρίς φόντο.':'For e-shops and catalogues: just the dish, no background.'
};

/* Food-101 dish names (FDL list in index.html, same order) → standard English Food-101 names */
'Μηλόπιτα:Apple pie|Χοιρινά παϊδάκια:Baby back ribs|Μπακλαβάς:Baklava|Καρπάτσιο:Beef carpaccio|Ταρτάρ μοσχαριού:Beef tartare|Παντζαροσαλάτα:Beet salad|Λουκουμάδες:Beignets|Μπιμπιμπάπ:Bibimbap|Πουτίγκα ψωμιού:Bread pudding|Μπουρίτο:Breakfast burrito|Μπρουσκέτα:Bruschetta|Σαλάτα Caesar:Caesar salad|Κανόλι:Cannoli|Καπρέζε:Caprese salad|Κέικ καρότου:Carrot cake|Σεβίτσε:Ceviche|Τσίζκεϊκ:Cheesecake|Πιατέλα τυριών:Cheese plate|Κοτόπουλο κάρι:Chicken curry|Κεσαντίγια:Chicken quesadilla|Φτερούγες κοτόπουλου:Chicken wings|Κέικ σοκολάτας:Chocolate cake|Μους σοκολάτας:Chocolate mousse|Τσούρος:Churros|Σούπα clam chowder:Clam chowder|Κλαμπ σάντουιτς:Club sandwich|Κροκέτες καβουριού:Crab cakes|Κρεμ μπρουλέ:Crème brûlée|Κροκ μαντάμ:Croque madame|Καπκέικ:Cupcakes|Αυγά γεμιστά:Deviled eggs|Ντόνατς:Donuts|Ντάμπλινγκ:Dumplings|Εντάμαμε:Edamame|Αυγά Μπενεντίκτ:Eggs Benedict|Σαλιγκάρια:Escargots|Φαλάφελ:Falafel|Φιλέτο:Filet mignon|Ψάρι με πατάτες:Fish and chips|Φουά γκρα:Foie gras|Πατάτες τηγανητές:French fries|Κρεμμυδόσουπα:French onion soup|Αυγόφετες:French toast|Καλαμαράκια:Fried calamari|Τηγανητό ρύζι:Fried rice|Παγωμένο γιαούρτι:Frozen yogurt|Σκορδόψωμο:Garlic bread|Νιόκι:Gnocchi|Χωριάτικη σαλάτα:Greek salad|Τοστ τυριού:Grilled cheese sandwich|Σολομός σχάρας:Grilled salmon|Γουακαμόλε:Guacamole|Γκιόζα:Gyoza|Μπέργκερ:Hamburger|Σούπα:Hot and sour soup|Χοτ ντογκ:Hot dog|Ουέβος ραντσέρος:Huevos rancheros|Χούμους:Hummus|Παγωτό:Ice cream|Λαζάνια / μουσακάς:Lasagna|Μπισκ αστακού:Lobster bisque|Σάντουιτς αστακού:Lobster roll sandwich|Μακαρόνια με τυρί:Macaroni and cheese|Μακαρόν:Macarons|Μίσο σούπα:Miso soup|Μύδια:Mussels|Νάτσος:Nachos|Ομελέτα:Omelette|Δαχτυλίδια κρεμμυδιού:Onion rings|Στρείδια:Oysters|Παντ τάι:Pad thai|Παέγια:Paella|Πανκέικ:Pancakes|Πανακότα:Panna cotta|Πάπια Πεκίνου:Peking duck|Φο:Pho|Πίτσα:Pizza|Μπριζόλα χοιρινή:Pork chop|Πουτίν:Poutine|Μοσχαρίσια μπριζόλα:Prime rib|Σάντουιτς pulled pork:Pulled pork sandwich|Ράμεν:Ramen|Ραβιόλια:Ravioli|Κέικ red velvet:Red velvet cake|Ριζότο:Risotto|Σαμόσα:Samosa|Σασίμι:Sashimi|Χτένια:Scallops|Σαλάτα φυκιών:Seaweed salad|Γαρίδες με γκριτς:Shrimp and grits|Μακαρόνια μπολονέζ:Spaghetti bolognese|Καρμπονάρα:Spaghetti carbonara|Ανοιξιάτικα ρολά:Spring rolls|Στέικ:Steak|Τούρτα φράουλα:Strawberry shortcake|Σούσι:Sushi|Τάκος:Tacos|Τακογιάκι:Takoyaki|Τιραμισού:Tiramisu|Ταρτάρ τόνου:Tuna tartare|Βάφλες:Waffles'
 .split('|').forEach(function(p){var i=p.indexOf(':');var g=p.slice(0,i);if(!Object.prototype.hasOwnProperty.call(DICT,g))DICT[g]=p.slice(i+1)});

/* Mixed-markup sentences: element innerHTML (whitespace collapsed) → English innerHTML.
   Applied only to elements whose children are inline tags without ids. */
var HTML_DICT={
 'Διάλεξε φόντο σε <b>αντίθεση</b> με το πιάτο, για να ξεχωρίζει το φαγητό.':'Pick a background that <b>contrasts</b> with the dish, so the food stands out.',
 '<b>Λευκό χαρτόνι απέναντι από το παράθυρο</b> (ή ένα λευκό μενού) ανοίγει τις σκοτεινές σκιές. Ένα <b>μαύρο</b> τις κάνει πιο δραματικές, ιδανικό για σκούρα πιάτα και κρέατα.':'<b>A white card opposite the window</b> (or a white menu) opens up dark shadows. A <b>black</b> one makes them more dramatic, ideal for dark dishes and meats.',
 '<b>Όχι ψηφιακό ζουμ.</b> Πλησίασε. Για λοξές και πλάγιες λήψεις, ο φακός <b>2x ή 3x</b> δίνει πιο φυσικές αναλογίες από τον ευρυγώνιο (1x).':'<b>No digital zoom.</b> Move closer. For angled and side shots, the <b>2x or 3x</b> lens gives more natural proportions than the wide one (1x).',
 '<b>Θα αλλάξεις φόντο; Τράβα το πιάτο πάνω σε επιφάνεια με εντελώς διαφορετικό χρώμα</b> από το πιάτο και το φαγητό, π.χ. λευκό πιάτο σε σκούρο ξύλο ή σκούρο τραπεζομάντιλο, σκούρο πιάτο σε ανοιχτή επιφάνεια. Έτσι η εφαρμογή ξεχωρίζει καθαρά τις άκρες και το κόψιμο βγαίνει πολύ καλύτερο. Απόφυγε λευκό πιάτο σε λευκό τραπέζι.':'<b>Changing the background? Shoot the dish on a surface of a completely different color</b> from the dish and the food, e.g. a white plate on dark wood or a dark tablecloth, a dark plate on a light surface. That way the app separates the edges cleanly and the cut-out comes out much better. Avoid a white plate on a white table.'
};

/* Dynamic strings with numbers or names */
function plural(n,one,many){return (+n===1)?one:many}
var RX=[
 [/^Ισιώθηκε αυτόματα κατά ([\d.,]+)°\.$/,'Leveled automatically by $1°.'],
 [/^Ευθυγραμμίστηκαν (\d+) πιάτα, για ενιαίο φως και χρώμα\.$/,'Matched $1 dishes for one light and color.'],
 [/^Γωνία (-?\d+)° \(στόχος (\d+)°\)$/,'Angle $1° (target $2°)'],
 [/^Κατέβασμα AI: (\d+) \/ (\d+) MB \(μόνο την πρώτη φορά\)$/,'Downloading AI: $1 / $2 MB (first time only)'],
 [/^Έτοιμο σε ([\d.,]+)″\. Αν θες, διάλεξε άλλο φόντο\.$/,'Done in $1 s. Pick another background if you like.'],
 [/^Επεξεργασία (\d+) από (\d+)…$/,'Processing $1 of $2…'],
 [/^Έτοιμα (\d+) πιάτα στο «Το μενού μου»\.(?: (Συμβουλή: .*))?$/,function(m,n,tip){
   return n+' '+plural(n,'dish','dishes')+' ready in “My menu”.'+(tip?' '+(DICT[tip]||tip):'')}],
 [/^Το μενού μου \((\d+)\)$/,'My menu ($1)'],
 [/^Η ζωντανή κάμερα δεν άνοιξε(?: \(([^)]*)\))?\. Τράβηξε με την κάμερα του κινητού: η φωτογραφία ελέγχεται αμέσως μετά\.$/,function(m,code){
   return 'The live camera didn’t open'+(code?' ('+code+')':'')+'. Use the phone’s camera: the photo is checked right after.'}],
 [/^Το AI δεν δούλεψε σε αυτή τη συσκευή(?: \(([\s\S]*)\))?\. Γύρισα στο «Χωρίς AI»\.$/,function(m,msg){
   return 'The AI didn’t work on this device'+(msg?' ('+msg+')':'')+'. Switched back to “No AI”.'}],
 [/^Μέσα από Instagram ή Facebook η κάμερα δεν ανοίγει\. Άνοιξε τη σελίδα στο (Safari ή στο Chrome|Chrome)\.$/,function(m,b){
   return 'The camera doesn’t open inside Instagram or Facebook. Open the page in '+(b==='Chrome'?'Chrome':'Safari or Chrome')+'.'}],
 [/^Δεν δόθηκε άδεια για την κάμερα\. Άνοιξε Ρυθμίσεις → (Chrome|Safari) → Κάμερα → «Να επιτρέπεται», (ή στο Safari πάτα «ᴀA» στη γραμμή διεύθυνσης → Ρυθμίσεις ιστοτόπου → Κάμερα, )?και ξαναφόρτωσε τη σελίδα\.$/,function(m,b,alt){
   return 'Camera permission was not granted. Open Settings → '+b+' → Camera → “Allow”, '+(alt?'or in Safari tap “ᴀA” in the address bar → Website Settings → Camera, ':'')+'then reload the page.'}]
];

/* ---------- translation core ---------- */
var GREEK=/[Ͱ-Ͽἀ-῿]/;
var has=function(o,k){return Object.prototype.hasOwnProperty.call(o,k)};
function norm(s){return String(s).replace(/\s+/g,' ').trim()}
function trOne(k){
  if(has(DICT,k))return DICT[k];
  for(var i=0;i<RX.length;i++){var re=RX[i][0];if(re.test(k))return k.replace(re,RX[i][1])}
  return null;
}
/* returns English for a Greek string, or null if unknown */
function tr(s){
  var k=norm(s);if(!k||!GREEK.test(k))return null;
  var t=trOne(k);if(t!==null)return t;
  /* "Name · detail" (e.g. dish recognition pill): translate each part */
  if(k.indexOf(' · ')>0){var parts=k.split(' · '),ok=true;
    for(var j=0;j<parts.length;j++){if(GREEK.test(parts[j])){var p=trOne(parts[j]);if(p===null){ok=false;break}parts[j]=p}}
    if(ok)return parts.join(' · ')}
  return null;
}

var SKIP='script,style,svg,textarea,figcaption,[data-i18n-skip]';
function skipped(el){return !el||(el.closest&&el.closest(SKIP))}
function trText(n){
  if(!n||n.nodeType!==3)return;var v=n.nodeValue;if(!v||!GREEK.test(v))return;
  if(skipped(n.parentElement))return;
  var t=tr(v);if(t===null)return;
  var lead=v.match(/^\s*/)[0],trail=v.match(/\s*$/)[0];
  var nv=t===''?((lead||trail)?' ':''):lead+t+trail;
  if(nv!==v)n.nodeValue=nv;
}
var ATTRS=['placeholder','aria-label','title','alt'];
function trAttr(el,a){
  if(!el||el.nodeType!==1||!el.hasAttribute(a))return;if(el.closest&&el.closest('[data-i18n-skip]'))return;
  var v=el.getAttribute(a),t=tr(v);if(t!==null&&t!==v)el.setAttribute(a,t);
}
var INLINE={B:1,STRONG:1,I:1,EM:1,A:1,BR:1,SMALL:1,SPAN:1};
function inlineOnly(el){
  for(var c=el.firstElementChild;c;c=c.nextElementSibling){if(!INLINE[c.tagName]||c.id||!inlineOnly(c))return false}
  return true;
}
function trHtml(el){
  if(!el||el.nodeType!==1||!el.firstElementChild||skipped(el))return;
  var h=norm(el.innerHTML);if(!has(HTML_DICT,h)||!inlineOnly(el))return;
  if(el.innerHTML!==HTML_DICT[h])el.innerHTML=HTML_DICT[h];
}
var EN_SITE='https://www.foodfoto.gr/en/';
function fixLink(a){
  if(!a||a.tagName!=='A')return;var h=a.getAttribute('href');if(!h)return;var nh=h;
  var m=h.match(/^https?:\/\/(?:www\.)?foodfoto\.gr\/?([?#].*)?$/i); /* the site root, with or without ?query / #hash */
  if(m)nh=EN_SITE+(m[1]||'');
  else if(/(^|\/)help\.html(?=$|[?#])/.test(h))nh=h.replace(/help\.html(?=$|[?#])/,'help-en.html');
  if(nh!==h)a.setAttribute('href',nh);
}
function translate(root){
  if(!root)return;
  if(root.nodeType===3){trText(root);return}
  if(root.nodeType!==1&&root.nodeType!==9&&root.nodeType!==11)return;
  var el=root.nodeType===9?root.body:root;if(!el)return;
  if(el.nodeType===1&&skipped(el))return;
  /* 1. mixed-markup sentences */
  if(el.nodeType===1)trHtml(el);
  var all=el.querySelectorAll('*');for(var i=0;i<all.length;i++)trHtml(all[i]);
  /* 2. text nodes */
  var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),list=[],n;
  while((n=w.nextNode()))list.push(n);
  for(var j=0;j<list.length;j++)trText(list[j]);
  /* 3. attributes and links */
  var els=[el].concat(Array.prototype.slice.call(el.querySelectorAll('[placeholder],[aria-label],[title],[alt],a[href]')));
  for(var k=0;k<els.length;k++){var e=els[k];if(e.nodeType!==1)continue;
    for(var a=0;a<ATTRS.length;a++)trAttr(e,ATTRS[a]);fixLink(e)}
}

/* ---------- language switch button ---------- */
function addSwitch(){
  if(document.getElementById('langB'))return;
  var wrap=document.querySelector('header.top .wrap');if(!wrap)return;
  var b=document.createElement('button');
  b.id='langB';b.className='mini';b.type='button';b.setAttribute('data-i18n-skip','');
  b.textContent=LANG==='el'?'EN':'ΕΛ';
  b.setAttribute('aria-label',LANG==='el'?'English':'Ελληνικά');
  b.setAttribute('lang',LANG==='el'?'en':'el');
  b.style.cssText='background:transparent;color:#c9a86a;border:1px solid rgba(201,168,106,.5);border-radius:999px;min-height:32px;padding:0 10px;font-size:13px;margin-left:8px;cursor:pointer';
  b.addEventListener('click',function(){setSaved(LANG==='el'?'en':'el');location.reload()});
  var ver=wrap.querySelector('.ver');
  if(ver){
    /* keep the header layout: the CSS rule ".morelink+.ver{margin-left:0}" no longer applies once the button sits between them */
    var prev=ver.previousElementSibling;
    wrap.insertBefore(b,ver);
    if(prev&&prev.classList&&prev.classList.contains('morelink'))ver.style.marginLeft='0';
  }else wrap.appendChild(b);
}

/* ---------- start ---------- */
function start(){
  addSwitch();
  if(LANG!=='en')return;
  document.documentElement.lang='en';
  document.title='Foodfoto Cam · foodfoto.gr';
  translate(document.body);
  if(typeof MutationObserver==='function'){
    new MutationObserver(function(recs){
      for(var i=0;i<recs.length;i++){var r=recs[i];
        if(r.type==='childList'){
          if(r.target&&r.target.nodeType===1)trHtml(r.target);
          for(var j=0;j<r.addedNodes.length;j++)translate(r.addedNodes[j]);
        }else if(r.type==='characterData')trText(r.target);
        else if(r.type==='attributes')trAttr(r.target,r.attributeName);
      }
    }).observe(document.body,{childList:true,subtree:true,characterData:true,attributes:true,attributeFilter:ATTRS});
  }
}
window.FFI18N={lang:LANG,tr:tr,translate:translate,DICT:DICT,HTML_DICT:HTML_DICT,RX:RX,version:'1.01'};
if(document.body)start();else document.addEventListener('DOMContentLoaded',start);
})();
