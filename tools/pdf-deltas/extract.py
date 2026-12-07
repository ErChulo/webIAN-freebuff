"""Crop each construct's typeset form out of refs/actuarialsymbol.pdf.

The PDF text layer gives every glyph's baseline and font size, so a crop can be
normalised to an exact em and keep its baseline. Rules (the angle bracket, the
roof, bars) are vector paths and carry no char, so the raster is what decides
where they are; the char layer only gives the box to rasterise.
"""
import json
import os
import re
import subprocess

import numpy as np
from PIL import Image

BASE = os.environ.get("PDF_DELTAS_DIR", "/tmp/pdf-deltas")
HERE = os.path.dirname(os.path.abspath(__file__))
PDF = os.path.normpath(os.path.join(HERE, "../../refs/actuarialsymbol.pdf"))
STEXT = BASE
OUT = os.path.join(BASE, "ref")
DPI = 600
PT = DPI / 72.0

os.makedirs(OUT, exist_ok=True)

FOOTNOTE_MARKS = {"\u2020", "\u2021", "\u00b6"}

CHAR_RE = re.compile(
    r'<char quad="([-\d. ]+)" x="([\d.]+)" y="([\d.]+)" color="[^"]*" c="(.*?)"/>'
)
FONT_RE = re.compile(r'<font name="([^"]*)" size="([\d.]+)">(.*?)</font>', re.S)
LINE_RE = re.compile(
    r'<line bbox="([\d.]+) ([\d.]+) ([\d.]+) ([\d.]+)"[^>]*>(.*?)</line>', re.S
)


def decode_entity(m):
    """mutool writes non-ASCII as numeric character references."""
    return chr(int(m.group(1), 16))


def xml_text(s):
    s = re.sub(r"&#x([0-9a-fA-F]+);", decode_entity, s)
    return (
        s.replace("&amp;", "&")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&#x27e8;", "\u27e8")
        .replace("&#x27e9;", "\u27e9")
        .replace("&#xa8;", "\u00a8")
        .replace("&#xaf;", "\u00af")
    )


def page_data(page):
    s = open(f"{STEXT}/f{page}.xml").read()
    chars = []
    for fm in FONT_RE.finditer(s):
        font, size = fm.group(1), float(fm.group(2))
        for cm in CHAR_RE.finditer(fm.group(3)):
            q = [float(v) for v in cm.group(1).split()]
            chars.append(
                {
                    "c": xml_text(cm.group(4)),
                    "x0": min(q[0], q[2], q[4], q[6]),
                    "x1": max(q[0], q[2], q[4], q[6]),
                    "base": float(cm.group(3)),
                    "size": size,
                    "font": font,
                }
            )
    lines = []
    for m in LINE_RE.finditer(s):
        x0, y0, x1, y1 = (float(v) for v in m.groups()[:4])
        body = m.group(5)
        txt = xml_text("".join(CHAR_RE.search(c).group(4) for c in [body] if False)) if False else None
        txt = xml_text("".join(re.findall(r'c="(.*?)"/>', body, re.S)))
        bases = [float(v) for v in re.findall(r'y="([\d.]+)" color=', body)]
        lines.append(
            {
                "x0": x0,
                "x1": x1,
                "y0": y0,
                "y1": y1,
                "base": min(bases) if bases else y1,
                "text": txt,
            }
        )
    return chars, lines


def raster(page):
    path = f"{OUT}/page-{page}-{DPI}.png"
    # A raster left over from an earlier PDF would be measured as this page, so
    # the cache only stands while the PDF is older than it.
    if not os.path.exists(path) or os.path.getmtime(path) < os.path.getmtime(PDF):
        subprocess.run(
            ["mutool", "draw", "-q", "-r", str(DPI), "-o", path, PDF, str(page)],
            check=True,
        )
    return Image.open(path).convert("L")


def ink_bbox(img):
    a = np.array(img)
    ys, xs = np.where(a < 200)
    if len(xs) == 0:
        return None
    return xs.min(), ys.min(), xs.max() + 1, ys.max() + 1


def find_trim(img, box):
    """Crop box, then tighten to the ink actually inside it."""
    l, t, r, b = [int(round(v)) for v in box]
    l, t = max(0, l), max(0, t)
    r, b = min(img.width, r), min(img.height, b)
    if r <= l or b <= t:
        return None, None
    sub = img.crop((l, t, r, b))
    bb = ink_bbox(sub)
    if bb is None:
        return None, None
    pad = 6
    l2, t2 = max(0, l + bb[0] - pad), max(0, t + bb[1] - pad)
    r2, b2 = min(img.width, l + bb[2] + pad), min(img.height, t + bb[3] + pad)
    return img.crop((l2, t2, r2, b2)), (l2, t2)


def drop_page_rules(img):
    """Remove a table rule that runs across the crop.

    A rule has no glyph, so the text layer cannot mark it; it shows up as a row
    of ink spanning the whole crop, which the symbol itself never does (the crop
    keeps 0.45 em of padding on each side). Returns the tightened image and the
    offset of its top-left corner inside the old one.
    """
    a = np.array(img)
    mask = a < 200
    if mask.size == 0:
        return img, (0, 0)
    ruled = mask.mean(axis=1) > 0.9
    if not ruled.any():
        return img, (0, 0)
    mask[ruled, :] = False
    ys, xs = np.where(mask)
    if len(ys) == 0:
        return img, (0, 0)
    pad = 4
    l = max(0, int(xs.min()) - pad)
    t = max(0, int(ys.min()) - pad)
    r = min(img.width, int(xs.max()) + 1 + pad)
    b = min(img.height, int(ys.max()) + 1 + pad)
    return img.crop((l, t, r, b)), (l, t)


def crop(spec):
    page = spec["page"]
    chars, lines = page_data(page)
    want = spec["key"]
    line = next((ln for ln in lines if ln["text"].strip() == want), None)
    if line is None:
        raise SystemExit(f"key not found on p{page}: {want!r}")
    side = spec.get("side", "left")
    code_em = 11.1273
    # Table rows sit two ems apart, so a band over half an em each way keeps the
    # row's own glyphs and nothing from the row above or below. Displays in the
    # body set their code across two lines, so those take a taller band.
    band = spec.get("band", 0.55) * code_em
    near = [
        c
        for c in chars
        if abs(c["base"] - line["base"]) <= band and c["c"].strip()
    ]
    # The symbol sits in its own table cell. Group the row's glyphs into cells by
    # horizontal gap, drop the cell(s) holding the mono code, then take the cell
    # on the wanted side of the code line.
    groups = []
    for c in sorted(near, key=lambda c: c["x0"]):
        if groups and c["x0"] - groups[-1][-1]["x1"] < 12:
            groups[-1].append(c)
        else:
            groups.append([c])

    mono = lambda c: c["font"].startswith("Inconsolata")
    # The code may share a group with the column beside it and may itself be
    # split by a wide subscript, so match the mono group that carries the most
    # of the key rather than demanding an exact string.
    code_cell, best = None, 0
    for g in groups:
        if not any(mono(c) for c in g):
            continue
        t = "".join(c["c"] for c in g).strip()
        if not t:
            continue
        n = len(t) if (t in want or want in t) else 0
        if n > best:
            code_cell, best = g, n
    if code_cell is None:
        raise SystemExit(f"code cell not found for {want!r} on p{page}")
    code_left = min(c["x0"] for c in code_cell)
    code_right = max(c["x1"] for c in code_cell)
    # A <line> element can hold the whole display row - code, output and its
    # superscripts. The row's baseline is the code text's own, not the minimum
    # over everything in the line, which a raised script would pull upward.
    mono_bases = [c["base"] for c in code_cell if mono(c)]
    base_pt = max(set(mono_bases), key=mono_bases.count)
    near = [c for c in near if abs(c["base"] - base_pt) <= 1.15 * code_em]
    groups = []
    for c in sorted(near, key=lambda c: c["x0"]):
        if groups and c["x0"] - groups[-1][-1]["x1"] < 12:
            groups[-1].append(c)
        else:
            groups.append([c])

    # A cell holding any mono glyph is code, not the typeset symbol: that is
    # what separates Table 1's definition and example columns from its output
    # column, whose cell carries only math-face glyphs.
    cells = [
        g for g in groups if not any(mono(c) for c in g) and len(g) >= 2
    ]

    def pick(which):
        if which == "left":
            cand = [g for g in cells if max(c["x1"] for c in g) <= code_left + 1]
            return max(cand, key=lambda g: max(c["x1"] for c in g)) if cand else []
        cand = [g for g in cells if min(c["x0"] for c in g) >= code_right - 1]
        return min(cand, key=lambda g: min(c["x0"] for c in g)) if cand else []

    sel = pick(side) or pick("right" if side == "left" else "left")
    if not sel:
        raise SystemExit(f"no symbol glyphs beside {want!r} on p{page}")
    # A table entry can end with the footnote mark for that row (the dagger on
    # \\Lx and \\Dx): page furniture, printed in the upright text face, never
    # part of the notation.
    footnotes = [c for c in sel if c["c"].strip() in FOOTNOTE_MARKS]
    sel = [c for c in sel if c["c"].strip() not in FOOTNOTE_MARKS]

    # The principal's size is the em: scripts in the corners are smaller, so a
    # mode would pick the script size on a status-heavy row.
    em_pt = max(c["size"] for c in sel)

    # A <line> element can hold the display and its code together, and the
    # display's baseline is not the mono one: Palladio sits 0.13em above it on
    # p6. The row's baseline is the one the symbol itself is set on, so the
    # principal-size glyphs decide it - a raised script or a superscript is
    # smaller and off the baseline, and would pull a minimum the wrong way.
    code_base = base_pt
    # A bar or a tilde is typeset as a character at the principal size but sits
    # on its own raised baseline, so only letters and digits can vote.
    primary = [
        c["base"]
        for c in sel
        if c["size"] >= 0.9 * em_pt
        and c["c"].isalnum()
        and abs(c["base"] - code_base) <= 0.3 * em_pt
    ]
    if primary:
        base_pt = max(set(primary), key=primary.count)
    else:
        # The display is not always set on the code's own baseline: \\actsymb's
        # two-line p7 example prints its sample below both code lines. Then the
        # display's baseline is the principal-size one nearest the code text.
        principal_bases = sorted({
            c["base"]
            for c in sel
            if c["size"] >= 0.9 * em_pt and c["c"].isalnum()
        })
        if principal_bases:
            nearest = min(principal_bases, key=lambda b: abs(b - code_base))
            # Only a display set well off the code line (the two-line p7
            # example) changes the baseline; a hair's difference is the same
            # line and keeps the code's own.
            if abs(nearest - code_base) > 0.3 * em_pt:
                base_pt = nearest
    if abs(base_pt - code_base) > spec.get("codeoffset", 0.3) * em_pt:
        raise SystemExit(
            f"baseline for {want!r} sits {((base_pt - code_base) / em_pt):+.2f} em "
            "off the code text; check the cell"
        )
    # A cell can also pick up the line below when the two share an x range:
    # keep its own line, its scripts and its precedence numbers. Those can sit
    # outside the band that found the code cell - \\actsymb's two-line p7
    # example prints its sample below both code lines, digits and all - so the
    # row is collected from the page over the cell's own x span, not from the
    # band alone.
    rowband = spec.get("rowband", 1.0) * em_pt
    if sel and spec.get("rowband"):
        cell_left = min(c["x0"] for c in sel) - 1.0
        cell_right = max(c["x1"] for c in sel) + 1.0
        row = [
            c
            for c in chars
            if c["c"].strip()
            and c["c"].strip() not in FOOTNOTE_MARKS
            and c["x1"] > cell_left
            and c["x0"] < cell_right
            and abs(c["base"] - base_pt) <= rowband
        ]
        sel = row or sel
    else:
        sel = [c for c in sel if abs(c["base"] - base_pt) <= rowband]

    left = min(c["x0"] for c in sel) - 0.45 * em_pt
    right = max(c["x1"] for c in sel) + 0.45 * em_pt
    # Keep the padding off a footnote mark that follows the entry, or the crop
    # carries the dagger into the comparison.
    if footnotes:
        gap = min(c["x0"] for c in footnotes) - max(c["x1"] for c in sel)
        right = max(c["x1"] for c in sel) + min(0.45 * em_pt, 0.6 * max(gap, 0.0))
    # Rows are two ems apart: a 1.67 em band holds every mark and script of
    # this row and stops short of the neighbouring rows' ink.
    # A table rule or the next row's ink can sit inside the default band; a spec
    # may tighten either edge without moving the baseline.
    top = base_pt - spec.get("top", 1.05) * em_pt
    bottom = base_pt + spec.get("bottom", 0.62) * em_pt

    # A neighbouring line's ink can reach into that band: body displays set
    # their next line about 1.2em below, and its brackets rise 0.78em above
    # their own baseline. Stop each edge at the nearest foreign baseline rather
    # than hand-tuning the band per row.
    # Lines are a line apart while a script, a superscript or a precedence
    # number stays closer than that, so anything further off is a different
    # line - even when the x-gap grouping above put it in the symbol's cell.
    foreign = [
        c
        for c in chars
        if c["c"].strip()
        and c["x1"] > left
        and c["x0"] < right
        and abs(c["base"] - base_pt) > spec.get("foreign", 0.8) * em_pt
    ]
    above = [c for c in foreign if c["base"] < base_pt]
    below = [c for c in foreign if c["base"] > base_pt]
    if above:
        nearest = max(above, key=lambda c: c["base"])
        top = max(top, nearest["base"] + 0.26 * nearest["size"])
    if below:
        nearest = min(below, key=lambda c: c["base"])
        bottom = min(bottom, nearest["base"] - 0.78 * nearest["size"])
    # Keep the row's own ink even if a neighbour crowds it.
    top = min(top, base_pt - 0.35 * em_pt)
    bottom = max(bottom, base_pt + 0.2 * em_pt)

    img = raster(page)
    sub, origin = find_trim(
        img, (left * PT, top * PT, right * PT, bottom * PT)
    )
    if sub is None:
        raise SystemExit(f"empty crop for {want!r}")
    # A neighbouring line can reach into the crop even after the band is
    # clamped, and its ink would be measured as this symbol's. Paint its ink
    # boxes out: base is the line's baseline, so 0.78em up and 0.26em down
    # covers the glyphs of that line in any face.
    if foreign:
        px = sub.load()
        for c in foreign:
            x0 = int((c["x0"] - 1 - origin[0] / PT) * PT)
            x1 = int((c["x1"] + 1 - origin[0] / PT) * PT)
            y0 = int((c["base"] - 0.78 * c["size"] - origin[1] / PT) * PT)
            y1 = int((c["base"] + 0.26 * c["size"] - origin[1] / PT) * PT)
            for yy in range(max(0, y0), min(sub.height, y1 + 1)):
                for xx in range(max(0, x0), min(sub.width, x1 + 1)):
                    px[xx, yy] = 255
        sub, (dx, dy) = drop_page_rules(sub)
    else:
        sub, (dx, dy) = drop_page_rules(sub)
    origin = (origin[0] + dx, origin[1] + dy)
    name = spec["slug"]
    path = f"{OUT}/{name}.png"
    sub.save(path)
    meta = {
        "slug": name,
        "macro": spec.get("macro"),
        "tex": spec.get("tex"),
        "page": page,
        "key": want,
        "em_px": em_pt * PT,
        "base_px": (base_pt - origin[1] / PT) * PT,
        "band_top_em": (base_pt - top) / em_pt,
        "band_bottom_em": (bottom - base_pt) / em_pt,
        "width_px": sub.width,
        "height_px": sub.height,
        "origin_pt": [origin[0] / PT, origin[1] / PT],
        "font": os.path.basename(path),
    }
    json.dump(meta, open(f"{OUT}/{name}.json", "w"), indent=1)
    return meta


if __name__ == "__main__":
    specs = json.load(open(os.path.join(BASE, "spec.json")))
    out = []
    for spec in specs:
        if spec.get("skip"):
            continue
        # a row whose reference is the local typeset is cut by make-ref.py, not
        # from the manual, and must not be looked for on a page
        if spec.get("refsource", "pdf") != "pdf":
            continue
        try:
            out.append(crop(spec))
        except SystemExit as e:
            print("!!", spec["slug"], e)
    # make-ref.py adds its typeset crops to this same index. Rewriting it from
    # the manual alone would drop them (and re-extracting mid-pipeline is an
    # ordinary thing to do), leaving those rows with no reference at all: carry
    # them forward, in spec order, instead of starting from nothing.
    index_path = f"{OUT}/index.json"
    have = {m["slug"] for m in out}
    typeset = {s["slug"] for s in specs if s.get("refsource") == "typeset"}
    kept = []
    if os.path.exists(index_path):
        kept = [
            m
            for m in json.load(open(index_path))
            if m.get("refsource") == "typeset" and m["slug"] in typeset and m["slug"] not in have
        ]
    out.extend(kept)
    json.dump(out, open(index_path, "w"), indent=1)
    if kept:
        print(f"kept {len(kept)} typeset crop(s): {', '.join(m['slug'] for m in kept)}")
    print(f"{len(out)} crops")
    for m in out:
        print(
            f"{m['slug']:>14} p{m['page']:<2} em={m['em_px']:.1f}px "
            f"base={m['base_px']:.1f} {m['width_px']}x{m['height_px']}"
        )
