"""Measure the actuarial angle's right stroke (the "tail") from a local typeset.

The manual has no display of an angle over an ascender (`\\angl{k}`), so the
tail for that case cannot come from `actuarialsymbol.pdf`. `actuarialangle.sty`
draws the tail as a `\\vrule` whose depth is `\\dp` of a `\\mathstrut` in the
current math style, which says the tail ignores the enclosed letter — this
script checks that by typesetting the case with the same packages and size and
measuring the ink. The two displays the manual does have are measured too, so a
number is only trusted when it reproduces the manual's own crops.

Output: the tail and the enclosed baseline's drop, in em of the surrounding
text size, plus a check of the two controls against the PDF (0.339 and 0.484 em
below the principal's baseline, from refs/render-deltas.md).

    PDF_DELTAS_DIR=/tmp/pdf-deltas python3 tools/pdf-deltas/measure-angle.py
"""
import os
import re
import subprocess
import sys
import tempfile
import xml.etree.ElementTree as ET

HERE = os.path.dirname(os.path.abspath(__file__))
BASE = os.environ.get("PDF_DELTAS_DIR") or tempfile.mkdtemp(prefix="angle-tail-")
OUT = os.path.join(BASE, "angle")
TEX = os.path.join(HERE, "angle-tail.tex")
PAGE_HEIGHT = 792.0

# bottom ink below the principal's baseline, measured from actuarialsymbol.pdf
CONTROLS = {
    r"\ax{x:\angln}": 0.339,
    r"\ax{\angl{K}}": 0.484,
}
# The manual sets its math in Computer Modern, this file in Pazo, and the tail
# is the depth of a mathstrut, so the two fonts differ by a couple of hundredths
# of an em. The control is a sanity check on the method, not a fingerprint.
TOLERANCE = 0.02
# Every case must agree on the tail in its own style em: that is the finding.
TAIL_SPREAD = 0.01


def build():
    os.makedirs(OUT, exist_ok=True)
    subprocess.run(
        ["pdflatex", "-interaction=nonstopmode", "-halt-on-error",
         "-output-directory=" + OUT, TEX],
        check=True, stdout=subprocess.DEVNULL, stderr=subprocess.STDOUT,
    )
    pdf = os.path.join(OUT, "angle-tail.pdf")
    trace = os.path.join(OUT, "angle-tail.xml")
    subprocess.run(["mutool", "draw", "-F", "trace", "-o", trace, pdf],
                   check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    return trace


def displays(trace):
    """Group the traced glyphs and vertical strokes into one entry per line."""
    root = ET.parse(trace).getroot()
    items = []
    for el in root.iter():
        if el.tag == "g":
            parent = [p for p in root.iter("span") if el in list(p)]
            size = float(parent[0].get("trm").split()[0]) if parent else 0.0
            items.append({
                "kind": "glyph",
                "c": el.get("unicode"),
                "x": float(el.get("x")),
                "baseline": PAGE_HEIGHT - float(el.get("y")),
                "size": size,
            })
        elif el.tag == "stroke_path":
            line = el.find("lineto")
            if line is None:
                continue
            x0, y0 = float(el.find("moveto").get("x")), float(el.find("moveto").get("y"))
            x1, y1 = float(line.get("x")), float(line.get("y"))
            if abs(x0 - x1) > 0.01 or abs(y1 - y0) < 1.0:
                continue  # not a vertical rule
            tx, ty = (float(v) for v in el.get("transform").split()[4:6])
            a, b = ty - y0, ty - y1
            items.append({"kind": "rule", "x": tx + x0, "top": min(a, b), "foot": max(a, b)})

    out, current = [], []
    for item in items:
        y = item.get("baseline", item.get("foot"))
        if current and abs(y - current[-1]["y"]) > 4.0:
            out.append(current)
            current = []
        current.append(dict(item, y=y))
    if current:
        out.append(current)

    rows = []
    for group in out:
        glyphs = [i for i in group if i["kind"] == "glyph"]
        rules = [i for i in group if i["kind"] == "rule"]
        if not glyphs or not rules:
            continue
        em = max(g["size"] for g in glyphs)
        body = [g for g in glyphs if g["size"] >= em - 0.01]
        enclosed = [g for g in glyphs if g["size"] < em - 0.01] or body
        principal = max(body, key=lambda g: g["x"]) if len(body) > 1 else body[0]
        # the stroke is the rightmost rule of the display
        stroke = max(rules, key=lambda r: r["x"])
        # the angle is set in the style of the box it encloses, so that glyph's
        # size is the em the package measures the tail in
        style_em = max(g["size"] for g in enclosed)
        tail_pt = stroke["foot"] - max(g["baseline"] for g in enclosed)
        tail = tail_pt / em
        drop = (max(g["baseline"] for g in enclosed) - principal["baseline"]) / em
        rows.append({"em": em, "style_em": style_em, "drop": drop, "tail": tail,
                     "own": tail_pt / style_em, "foot": tail + drop})
    return rows


def main():
    rows = displays(build())
    names = [r"\ax{x:\angln}", r"\ax{\angl{K}}", r"\ax{\angl{k}}",
             r"\scriptstyle\angl{k}", r"\textstyle\angl{k}"]
    ok = True
    print("%-24s %6s %8s %8s %8s" % ("display", "em pt", "drop", "tail", "foot"))
    for name, row in zip(names, rows):
        print("%-24s %6.2f %8.3f %8.3f %8.3f"
              % (name, row["em"], row["drop"], row["tail"], row["foot"]))
        if name in CONTROLS:
            want = CONTROLS[name]
            good = abs(row["foot"] - want) <= TOLERANCE
            ok = ok and good
            print("    control %s: %.3f em measured against %.3f em in the manual (%.3f em apart)"
                  % ("ok" if good else "FAIL", row["foot"], want, row["foot"] - want))

    own = [row["own"] for row in rows]  # tail in the angle's own style em
    spread = max(own) - min(own)
    letters = "same" if spread <= TAIL_SPREAD else "DIFFERENT"
    print("\ntail in the angle's own style em: %.3f..%.3f across every case "
          "(%s, spread %.3f)" % (min(own), max(own), letters, spread))
    print("tail over an ascender: %.3f em below the enclosed baseline; x-height case %.3f em"
          % (rows[2]["tail"], rows[0]["tail"]))
    if not ok or spread > TAIL_SPREAD:
        print("the measurement does not support a single tail; do not use these numbers")
        return 1
    return 0


if __name__ == "__main__":
    sys.exit(main())
