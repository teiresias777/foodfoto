#!/usr/bin/env python3
"""foodfoto.gr menus · publish a menu · v1.01 · build 20261210.0350 · by Lambros Kazan

Turns a Foodfoto Cam menu project file (Αποθήκευση έργου → *.json) into a hosted menu at
    https://www.foodfoto.gr/m/<slug>/
and makes the table QR code for that address. Publishing again with the same slug replaces the
menu (prices, dishes, photos) — the address and the printed QR stay the same.

Usage (from the repo root):
    python3 tools/publish_menu.py PROJECT.json --slug taverna-manos [--shop "Ταβέρνα Ο Μάνος"]
        [--line2 "Καλαμαριά · 2310 000000"] [--logo logo.png] [--lang el|en] [--layout list|big]
        [--theme noir|blanc|taverna|cafe|modern] [--color '#1f6f5c']   (v1.02: themes; cut-out PNGs keep transparency)
Then commit and push the m/<slug>/ folder.
"""
import argparse, base64, io, json, os, re, sys, unicodedata
from PIL import Image
import segno

BASE = 'https://www.foodfoto.gr/m/'
GR = dict(zip('αάβγδεέζηήθιίϊΐκλμνξοόπρσςτυύϋΰφχψωώ',
              ['a','a','v','g','d','e','e','z','i','i','th','i','i','i','i','k','l','m','n','x','o','o','p','r','s','s','t','y','y','y','y','f','ch','ps','o','o']))

def slugify(s):
    s = str(s).lower().replace('ού', 'ou').replace('ου', 'ou').replace('αυ', 'av').replace('ευ', 'ev')
    s = ''.join(GR.get(c, c) for c in s)
    s = unicodedata.normalize('NFKD', s).encode('ascii', 'ignore').decode()
    return re.sub(r'[^a-z0-9]+', '-', s).strip('-')

def data_img(url):
    head, b64 = url.split(',', 1)
    im = Image.open(io.BytesIO(base64.b64decode(b64)))
    if im.mode in ('RGBA', 'LA', 'P'):
        im = im.convert('RGBA')
        if im.getextrema()[3][0] < 250:   # real transparency → keep it (cut-out dish)
            return im
    return im.convert('RGB')

def save_png(im, path, maxside):
    im = im.copy(); im.thumbnail((maxside, maxside), Image.LANCZOS)
    im.save(path, 'PNG')

def save_jpg(im, path, maxside, q):
    im = im.copy(); im.thumbnail((maxside, maxside), Image.LANCZOS)
    im.save(path, 'JPEG', quality=q, optimize=True, progressive=True)

INDEX = '''<!DOCTYPE html>
<html lang="{lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<title>{title}</title>
<meta name="robots" content="noindex">
<meta name="theme-color" content="#0b0a09">
<meta name="generator" content="foodfoto.gr menus v1.02 · by Lambros Kazan">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Commissioner:wght@400;600&family=Noto+Serif+Display:ital,wght@1,500&display=swap" rel="stylesheet">
<link rel="stylesheet" href="../viewer.css?v=102">
</head>
<body>
<div id="menu" data-src="menu.json"></div>
<script src="../viewer.js?v=102"></script>
</body>
</html>
'''

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('project'); ap.add_argument('--slug'); ap.add_argument('--shop'); ap.add_argument('--line2', default='')
    ap.add_argument('--logo'); ap.add_argument('--lang', default='el'); ap.add_argument('--layout', default='list')
    ap.add_argument('--theme', default=None, choices=['noir','blanc','taverna','cafe','modern']); ap.add_argument('--color', default='')
    ap.add_argument('--root', default=os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
    a = ap.parse_args()
    d = json.load(open(a.project, encoding='utf-8'))
    if d.get('ffcam') != 'menu-project':
        sys.exit('Not a Foodfoto Cam menu project file.')
    shop = a.shop or d.get('shop') or 'Μενού'
    slug = slugify(a.slug or shop)
    if not slug: sys.exit('Give --slug')
    out = os.path.join(a.root, 'm', slug); os.makedirs(os.path.join(out, 'img'), exist_ok=True)
    for f in os.listdir(os.path.join(out, 'img')):
        os.remove(os.path.join(out, 'img', f))
    items = []
    for n, it in enumerate(d.get('items', []), 1):
        title = (it.get('title') or '').strip() or re.sub(r'\.(jpe?g|png)$', '', it.get('name') or '').replace('_', ' ')
        rec = {'title': title, 'price': it.get('price') or '', 'desc': it.get('desc') or ''}
        if it.get('cat'): rec['cat'] = it['cat']
        url = it.get('url') or ''
        if url.startswith('data:image/'):
            im = data_img(url); base = '%02d-%s' % (n, slugify(title)[:40] or 'piato')
            if im.mode == 'RGBA':
                save_png(im, os.path.join(out, 'img', base + '.png'), 1200)
                save_png(im, os.path.join(out, 'img', base + '-s.png'), 500)
                rec['img'] = 'img/' + base + '.png'; rec['thumb'] = 'img/' + base + '-s.png'
            else:
                save_jpg(im, os.path.join(out, 'img', base + '.jpg'), 1400, 84)
                save_jpg(im, os.path.join(out, 'img', base + '-s.jpg'), 400, 80)
                rec['img'] = 'img/' + base + '.jpg'; rec['thumb'] = 'img/' + base + '-s.jpg'
        items.append(rec)
    menu = {'shop': shop, 'line2': a.line2, 'lang': a.lang, 'layout': a.layout, 'theme': a.theme or d.get('theme') or 'noir', 'updated': d.get('saved'), 'items': items}
    if a.color or d.get('color'): menu['color'] = a.color or d.get('color')
    if a.logo:
        lg = Image.open(a.logo); lg.thumbnail((400, 400)); lg.save(os.path.join(out, 'logo.png')); menu['logo'] = 'logo.png'
    json.dump(menu, open(os.path.join(out, 'menu.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    title = shop + (' · Menu' if a.lang == 'en' else ' · Μενού')
    open(os.path.join(out, 'index.html'), 'w', encoding='utf-8').write(INDEX.format(lang=a.lang, title=title.replace('<', '&lt;')))
    url = BASE + slug + '/'
    qr = segno.make(url, error='m')
    qr.save(os.path.join(out, 'qr.png'), scale=20, border=2, dark='#0b0a09')
    qr.save(os.path.join(out, 'qr.svg'), scale=10, border=2, dark='#0b0a09')
    print('OK', len(items), 'dishes →', url)
    print('QR:', os.path.join('m', slug, 'qr.png'), '(also qr.svg for print)')

if __name__ == '__main__':
    main()
