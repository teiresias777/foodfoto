# foodfoto.gr menus · v1.01 · build 20261210.0350 · by Lambros Kazan

Hidden for now: not linked from the site, `noindex`, and `/m/` is disallowed in `robots.txt`.

Each restaurant menu lives at `https://www.foodfoto.gr/m/<shop>/`. The table QR points there and
never changes; publishing the menu again (new prices, dishes, photos) updates the same address.

## Publish a menu (today: done by us)
1. The restaurant makes its menu in Foodfoto Cam (photos, names, prices, descriptions) and taps
   **Αποθήκευση έργου** in «Το μενού μου». It sends us the `.json` file.
2. From the repo root:
   ```
   python3 tools/publish_menu.py the-menu.json --slug taverna-manos \
       --shop "Ταβέρνα Ο Μάνος" --line2 "Καλαμαριά · 2310 000000" [--logo logo.png] [--lang en]
   ```
3. Commit and push `m/taverna-manos/`. Live in 1–2 minutes.
4. Give the restaurant `m/taverna-manos/qr.png` (or `qr.svg` for print).

Categories: add `"cat": "Πίτσες"` to items in `menu.json` (or in the project file) and the page shows
tabs and headings. `--layout big` shows large photos in two columns on wider screens.

Demo: `m/demo/`.

## Next step (self-serve)
A «Δημοσίευση» button in the app that uploads the menu straight to `/m/<shop>/` with a simple login
(email link) and a monthly subscription. Needs a small server (Cloudflare Workers + storage), an email
sender for the login links, and a payments account — see the plan in the chat of 10 Dec 2026.
