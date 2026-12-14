# foodfoto
foodfoto

## Foodfoto Cam · changelog
- **v2.40 · build 20261214.2335** — Voice guide removed from the app (the code is kept in cam/v2-voice.js for later).
- **v2.39 · build 20261214.2140** — The AI cut-out is now the default when changing the background (the colour-only cut lost parts of a dish whose colour is close to the table, e.g. a yellow bowl on wood). «Χωρίς AI» stays available and is remembered if chosen.
- **v2.38 · build 20261214.2125** — Better dish recognition: MobileCLIP-S1 (Apple, fp16, ~43 MB, on the phone) compared with 90 dish and product names, incl. Greek dishes (freddo, frappé, souvlaki, gyros, moussaka, bougatsa, loukoumades). Labels and precomputed text embeddings in dish-clip.js. Replaces the Food-101 model.
- **v2.37 · build 20261214.2100** — The voice says «Καλωσόρισες στο Foodfoto Cam» at the start of each visit (on the first tap, as phones require), voice coach v1.04.
- **v2.36 · build 20261214.2055** — The 👁 "what do you see?" button is now separate, larger, gold-ringed and blinks (voice coach v1.03).
- **v2.35 · build 20261214.2050** — Voice teacher (voice coach v1.02): reads light level and direction, colour cast (warm, cool, green, magenta), the dish's main colours and colour contrast, burnt highlights and black shadows, framing and busy backgrounds; teacher mode explains the next step, the app's features and short lessons; 👁 button for a full spoken reading. Buttons moved to the top centre of the camera view, between Light and Colour.
- **v2.34 · build 20261214.2030** — Voice coach: spoken guidance while the camera is open (angle from the phone's tilt, light, shaking, "take the shot", a cheer after each photo). Uses the phone's own voice, Greek or English. 🔊 Voice button on the camera to turn it on/off. Help pages updated. A "fun" style is in the code but switched off for now.
