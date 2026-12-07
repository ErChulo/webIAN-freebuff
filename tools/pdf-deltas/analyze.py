"""Measure browser and PDF crops at equal em and lay them out side by side."""
import json

import numpy as np
from PIL import Image, ImageDraw, ImageFont

import os

BASE = os.environ.get('PDF_DELTAS_DIR', '/tmp/pdf-deltas')
REF = os.path.join(BASE, 'ref')
WEB = os.path.join(BASE, 'web')
OUT = BASE
TARGET_EM = 150

ref_index = {m['slug']: m for m in json.load(open(f'{REF}/index.json'))}
web_index = {m['slug']: m for m in json.load(open(f'{WEB}/index.json'))}

F = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf', 17)
FB = ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf', 18)


def mask_of(path):
    return np.array(Image.open(path).convert('L')) < 200


def metrics(mask, em, base, top=1.02, bottom=0.6):
    # Only this row's band. For a reference crop the extractor records the band
    # it cropped to, which already stops short of any neighbouring line; the
    # browser shot has no neighbour and keeps the default.
    band = mask.copy()
    band[: max(0, int(base - top * em))] = False
    band[int(base + bottom * em):] = False
    ys, xs = np.where(band)
    mask = band
    if len(xs) == 0:
        return None
    return {
        'top': (base - ys.min()) / em,
        'bottom': (ys.max() + 1 - base) / em,
        'left': xs.min() / em,
        'right': (xs.max() + 1) / em,
        'width': (xs.max() + 1 - xs.min()) / em,
    }


def scale_crop(path, em, base):
    img = Image.open(path).convert('L')
    m = mask_of(path)
    ys, xs = np.where(m)
    s = TARGET_EM / em
    l = int(xs.min() - 4)
    r = int(xs.max() + 5)
    t = int(base - 1.15 * em)
    b = int(base + 0.75 * em)
    crop = img.crop((max(0, l), max(0, t), min(img.width, r), min(img.height, b)))
    crop = crop.resize(
        (max(1, int(crop.width * s)), max(1, int(crop.height * s))), Image.LANCZOS
    )
    return crop, (base - max(0, t)) * s


rows = []
for slug, w in web_index.items():
    r = ref_index.get(slug)
    # The browser side is measured over the same window as its reference, or a
    # mark the reference keeps (a lower precedence index) is cut off by the
    # default band and the row reads short at the bottom.
    wb = max(0.6, r.get('band_bottom_em', 0.6)) if r else 0.6
    wm = metrics(mask_of(w['shot']), w['em'], w['baseline'], 1.02, wb)
    rec = {'slug': slug, 'macro': w['macro'], 'tex': w['tex'], 'web': wm}
    if r:
        rm = metrics(
            mask_of(f"{REF}/{r['font']}"), r['em_px'], r['base_px'],
            r.get('band_top_em', 1.02), r.get('band_bottom_em', 0.6),
        )
        rec['ref'] = rm
        rec['refmeta'] = r
    rec['webmeta'] = w
    rows.append(rec)

json.dump(rows, open(f'{OUT}/metrics.json', 'w'), indent=1)

cols = ['ref', 'web']
colm_w = 470
row_h = int(TARGET_EM * 2.4)
sheet_w = 470 + colm_w * 2
sheet = Image.new('RGB', (sheet_w, 120 + row_h * len(rows)), (252, 252, 252))
d = ImageDraw.Draw(sheet)
d.text((14, 14), 'actuarialsymbol PDF (Palladio)      browser (system sans)', font=FB, fill=(20, 20, 20))
d.text((14, 40), 'equal em, baseline drawn in pink', font=F, fill=(110, 110, 110))

for i, rec in enumerate(rows):
    y = 120 + i * row_h
    d.text((14, y + 10), rec['macro'], font=FB, fill=(20, 20, 20))
    d.text((14, y + 34), rec['tex'][:34], font=F, fill=(90, 90, 90))
    wm, rm = rec['web'], rec.get('ref')
    if rm:
        line = (
            f"ref  top {rm['top']:+.2f}  bot {rm['bottom']:+.2f}  w {rm['width']:.2f}"
        )
        d.text((14, y + 58), line, font=F, fill=(60, 60, 60))
        line = (
            f"web  top {wm['top']:+.2f}  bot {wm['bottom']:+.2f}  w {wm['width']:.2f}"
        )
        d.text((14, y + 80), line, font=F, fill=(60, 60, 60))
        line = (
            f"d    top {wm['top'] - rm['top']:+.2f}  bot {wm['bottom'] - rm['bottom']:+.2f}"
            f"  w {wm['width'] - rm['width']:+.2f}"
        )
        hot = max(
            abs(wm['top'] - rm['top']),
            abs(wm['bottom'] - rm['bottom']),
            abs(wm['width'] - rm['width']) * 0.5,
        )
        d.text((14, y + 102), line, font=F, fill=(180, 40, 40) if hot > 0.09 else (40, 120, 60))
    r = rec.get('refmeta')
    if r:
        img, by = scale_crop(f"{REF}/{r['font']}", r['em_px'], r['base_px'])
        x = 400
        sheet.paste(img, (x, y + 30))
        d.line([(x, y + 30 + by), (x + img.width, y + 30 + by)], fill=(255, 0, 170), width=1)
    else:
        d.text((400, y + 58), 'no crop', font=F, fill=(160, 40, 40))
    w = rec['webmeta']
    img, by = scale_crop(w['shot'], w['em'], w['baseline'])
    x = 400 + colm_w
    sheet.paste(img, (x, y + 30))
    d.line([(x, y + 30 + by), (x + img.width, y + 30 + by)], fill=(255, 0, 170), width=1)

sheet.save(f'{OUT}/compare.png')
print(sheet.size, len(rows))
