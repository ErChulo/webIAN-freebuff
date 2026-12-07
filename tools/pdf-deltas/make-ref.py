"""Cut reference crops for rows the manual has no page for, out of the local typeset.

`extract.py` crops the manual, so a construct the manual never sets has no
reference at all — `\\anglk` is the one: the angle is only ever set over `K` and
`T` there. `angle-tail.tex` typesets the missing cases with the same packages and
size, and this script turns a display of it into a crop shaped like the manual's,
so `analyze.py` measures the row like any other.

It is a regression witness, not independent evidence: the typeset is where the
0.26em tail and the 0.334em drop in the stylesheet came from, so a row measured
against it can catch a layout mistake (an inline angle taking a status drop, a
bracket in the wrong place) but cannot confirm the constants themselves.

Runs after `extract.py` (which rewrites `ref/index.json`) and before `analyze.py`:

    PDF_DELTAS_DIR=/tmp/pdf-deltas python3 tools/pdf-deltas/make-ref.py
"""
import json
import os
import subprocess
import sys
import xml.etree.ElementTree as ET

from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.environ.get("PDF_DELTAS_DIR") or "/tmp/pdf-deltas"
OUT = os.path.join(BASE, "ref")
DPI = 600
PT = DPI / 72.0
PAGE_HEIGHT = 792.0
PAD_EM = 0.45
BAND_TOP = 1.02
BAND_BOTTOM = 0.6
# the displays of angle-tail.tex, in the order they are typeset
DISPLAYS = [r"\ax{x:\angln}", r"\ax{\angl{K}}", r"\ax{\angl{k}}",
            r"\scriptstyle\angl{k}", r"\textstyle\angl{k}",
            r"\actsymb{A}{\nthtop{3}{x}\nthbottom{1}{z}}",
            r"\actsymb{A}{\nthbottom{1}{\angl{n}}}"]
# A display's script sits under it, nearer than the next display (a line plus the
# 8pt parskip is about 2 em); 1.3 em keeps a stacked number with its own line.
STACK_EM = 1.3


def build():
    """Compile the typeset and trace it; returns the trace path."""
    out = os.path.join(BASE, "angle")
    os.makedirs(out, exist_ok=True)
    subprocess.run(["pdflatex", "-interaction=nonstopmode", "-halt-on-error",
                    "-output-directory=" + out, os.path.join(HERE, "angle-tail.tex")],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.STDOUT)
    pdf = os.path.join(out, "angle-tail.pdf")
    trace = os.path.join(out, "angle-tail.xml")
    subprocess.run(["mutool", "draw", "-F", "trace", "-o", trace, pdf],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    subprocess.run(["pdftoppm", "-r", str(DPI), "-png", "-singlefile", "-f", "1", "-l", "1",
                    pdf, os.path.join(out, "page")],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return trace, Image.open(os.path.join(out, "page.png")).convert("L")


def geometry(trace):
    """One entry per display: style em, baseline, and the box its marks span.

    Glyph boxes come from the traced advances and rules from the traced paths,
    so the box is the geometry's own — the raster only supplies the pixels.
    A rule belongs to the display whose baseline is nearest it, which keeps one
    display's bracket out of the next one's box.
    """
    root = ET.parse(trace).getroot()
    glyphs, rules = [], []
    for span in root.iter("span"):
        size = float(span.get("trm").split()[0])
        for g in span.findall("g"):
            x = float(g.get("x"))
            glyphs.append({
                "x": x,
                "right": x + float(g.get("adv", 0)) * size,
                "baseline": PAGE_HEIGHT - float(g.get("y")),
                "size": size,
            })
    for path in root.iter("stroke_path"):
        pts = [path.find("moveto")] + path.findall("lineto")
        if len(pts) < 2:
            continue
        tx, ty = (float(v) for v in path.get("transform").split()[4:6])
        xs = [tx + float(p.get("x")) for p in pts]
        ys = [ty - float(p.get("y")) for p in pts]
        rules.append({"left": min(xs), "right": max(xs),
                      "top": min(ys), "bottom": max(ys)})

    # baselines are measured from the page top, so a larger one is lower down
    groups, current = [], []
    for g in sorted(glyphs, key=lambda g: g["baseline"]):
        if current and abs(g["baseline"] - current[0]["baseline"]) > STACK_EM * max(
            x["size"] for x in current
        ):
            groups.append(current)
            current = []
        current.append(g)
    if current:
        groups.append(current)

    out = []
    for group in groups:
        em = max(g["size"] for g in group)
        # the principal's baseline, not the lowest ink: an enclosed script sits
        # below it, and the crop has to be measured from the line, not from it
        body = [g for g in group if abs(g["size"] - em) < 0.01] or group
        baseline = max(g["baseline"] for g in body)
        left = min(g["x"] for g in group)
        right = max(g["right"] for g in group)
        own = [r for r in rules if abs((r["top"] + r["bottom"]) / 2 - baseline) < 0.8 * em]
        for r in own:
            left = min(left, r["left"])
            right = max(right, r["right"])
        out.append({"em": em, "baseline": baseline, "left": left, "right": right,
                    "marks": len(group) + len(own)})
    return out


def crop(page, geo, slug, display, band_top=BAND_TOP, band_bottom=BAND_BOTTOM):
    em_px = geo["em"] * PT
    base_px = geo["baseline"] * PT
    left = max(0, int((geo["left"] - PAD_EM * geo["em"]) * PT))
    right = min(page.width, int((geo["right"] + PAD_EM * geo["em"]) * PT) + 1)
    top = max(0, int(base_px - band_top * em_px))
    bottom = min(page.height, int(base_px + band_bottom * em_px))
    sub = page.crop((left, top, right, bottom))

    ink = sub.point(lambda v: 255 if v < 200 else 0).getbbox()
    if ink is None:
        raise SystemExit(f"no ink in the crop for {display!r}")
    if ink[0] <= 0 or ink[2] >= sub.width or ink[1] <= 0:
        raise SystemExit(f"ink touches the crop edge for {display!r}: {ink}")

    os.makedirs(OUT, exist_ok=True)
    name = f"{slug}.png"
    sub.save(os.path.join(OUT, name))
    meta = {
        "slug": slug,
        "macro": "\\angl",
        "tex": display,
        "page": 1,
        "key": display,
        "em_px": em_px,
        "base_px": base_px - top,
        "band_top_em": band_top,
        "band_bottom_em": band_bottom,
        "width_px": sub.width,
        "height_px": sub.height,
        "origin_pt": [left / PT, top / PT],
        "font": name,
        "refsource": "typeset",
    }
    json.dump(meta, open(os.path.join(OUT, f"{slug}.json"), "w"), indent=1)
    return meta, ink


MANUAL_FOOT = 0.484  # the \ax{\angl{K}} crop in actuarialsymbol.pdf, p14
CHECK_TOL = 0.02


def check(trace, page, displays):
    """Prove the crop path on a display the manual does have.

    The typeset's \ax{\angl{K}} is the same construct as the manual's p14 crop,
    so a crop cut here must land within CHECK_TOL of the manual's foot. If it
    does not, the geometry or the band is wrong and no row may be measured
    against a crop cut this way.
    """
    display = r"\ax{\angl{K}}"
    slug = "_check_anglK"
    meta, ink = crop(page, displays[DISPLAYS.index(display)], slug, display)
    top = (meta["base_px"] - ink[1]) / meta["em_px"]
    foot = (ink[3] - meta["base_px"]) / meta["em_px"]
    for ext in ("png", "json"):
        os.remove(os.path.join(OUT, f"{slug}.{ext}"))
    ok = abs(foot - MANUAL_FOOT) <= CHECK_TOL
    print(f"check: typeset {display} top {top:+.3f} foot {foot:+.3f} em, "
          f"manual foot {MANUAL_FOOT:+.3f} ({foot - MANUAL_FOOT:+.3f}) "
          f"{'ok' if ok else 'FAIL'}")
    return ok


def main():
    specs = json.load(open(os.path.join(BASE, "spec.json")))
    wanted = [s for s in specs if s.get("refsource") == "typeset"]
    trace, page = build()
    displays = geometry(trace)
    if len(displays) != len(DISPLAYS):
        raise SystemExit(f"trace has {len(displays)} displays, angle-tail.tex sets {len(DISPLAYS)}")
    if "--check" in sys.argv:
        return 0 if check(trace, page, displays) else 1
    if not wanted:
        print("no rows with refsource: typeset in spec.json")
        return 1
    index = json.load(open(os.path.join(OUT, "index.json")))
    by_slug = {m["slug"]: m for m in index}
    for spec in wanted:
        display = spec.get("display") or spec["tex"]
        if display not in DISPLAYS:
            raise SystemExit(f"{spec['slug']}: {display!r} is not a display of angle-tail.tex")
        meta, ink = crop(page, displays[DISPLAYS.index(display)], spec["slug"], display,
                         spec.get("top", BAND_TOP), spec.get("bottom", BAND_BOTTOM))
        meta["macro"] = spec.get("macro", meta["macro"])
        by_slug[spec["slug"]] = meta
        print(f"  {spec['slug']:12} {display:22} em {meta['em_px']:6.1f}px "
              f"base {meta['base_px']:6.1f} {meta['width_px']}x{meta['height_px']} "
              f"ink {ink[2] - ink[0]}x{ink[3] - ink[1]}")
    order, seen = [], set()
    for m in index + [by_slug[s["slug"]] for s in wanted]:
        if m["slug"] in seen:
            continue
        seen.add(m["slug"])
        order.append(by_slug[m["slug"]])
    json.dump(order, open(os.path.join(OUT, "index.json"), "w"), indent=1)
    print(f"{len(wanted)} typeset reference(s) written, {len(order)} crops in the index")
    return 0


if __name__ == "__main__":
    sys.exit(main())
