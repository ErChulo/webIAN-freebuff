# PDF comparison pipeline

The scripts that produce `test/visual/screenshots/pdf-deltas.png` and every number in
[`refs/render-deltas.md`](../../refs/render-deltas.md). They are not part of the package and never
run in CI: they need `mutool`, `pdftoppm`, Pillow, numpy and Playwright, none of which are
dependencies here.

```bash
export PDF_DELTAS_DIR=/tmp/pdf-deltas        # anywhere writable; holds the caches and outputs
mkdir -p "$PDF_DELTAS_DIR"
mutool draw -F stext -o "$PDF_DELTAS_DIR/f%d.xml" refs/actuarialsymbol.pdf 1-37
cp tools/pdf-deltas/spec.json "$PDF_DELTAS_DIR/"   # extract.py and capture.mjs read it there

python3 tools/pdf-deltas/extract.py           # crops each construct at its own em and baseline
npm run build                                # the harness serves dist/, so it must match src/
python3 -m http.server 5599 --bind 127.0.0.1 &
node tools/pdf-deltas/capture.mjs             # the same constructs at 200px em
python3 tools/pdf-deltas/analyze.py           # metrics.json + compare.png
python3 tools/pdf-deltas/audit-table.py       # every measured cell in refs/render-deltas.md
```

`compare.png` is committed at 0.62 scale as `test/visual/screenshots/pdf-deltas.png`.

`audit-table.py` reads `$PDF_DELTAS_DIR/metrics.json` and checks every measured cell of both tables
in `refs/render-deltas.md` — PDF top, browser top, Δtop and Δbottom, plus the row membership and the
absolute pair in the over-0.05 table — then exits 1 on a mismatch. Δbottom is checked because the
first version of this audit looked at tops only, and two stale bottom cells (`\qx`, `\Vx`) survived
several rounds. Pass another document path to audit a copy.

`spec.json` is one row per construct: the manual's own example line (`key`), the page it is on, and
which side of the code cell the display sits, for rows that do not follow the default. A row with
`"skip": true` is listed in the report but not measured. A row with `"nomissing": true` and no
`page`/`key` has no crop to find — `\anglk` is the one such row, because the manual sets angles over
`K` and `T` but never over an ascender — so it is captured and drawn in the sheet under `no crop`,
with its browser numbers in `metrics.json` and no reference column. Both scripts read `spec.json`
from `$PDF_DELTAS_DIR`, so copy it there (the command block above does).

## The angle's tail where the manual has no crop

`actuarialangle.sty` draws the angle's right stroke from a `\mathstrut`, so its depth does not
depend on the letter inside. The manual only ever sets `\angl{K}`, `\angl{T}` and `\angl{K + 1}`,
which leaves the ascender case (`.angl.asc`) with no crop to measure. `angle-tail.tex` typesets it,
next to the manual's two angle displays, and `measure-angle.py` reads the glyph baselines and the
rule from the PDF:

```bash
python3 tools/pdf-deltas/measure-angle.py      # PDF_DELTAS_DIR picks where the build goes
```

It prints the tail in the angle's own style em and the enclosed baseline's drop, and fails if the
manual's own two cases (`\angl{n}` 0.339 em, `\angl{K}` 0.484 em below the principal's baseline) do
not come back within tolerance, or if the tail is not the same for every case.

How the two sides are made equal — the baseline rule, the neighbour ink that is painted out and the
table rules that are dropped — is written up in
[`refs/render-deltas.md`](../../refs/render-deltas.md).
