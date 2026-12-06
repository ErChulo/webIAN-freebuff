# PDF comparison pipeline

The scripts that produce `test/visual/screenshots/pdf-deltas.png` and every number in
[`refs/render-deltas.md`](../../../refs/render-deltas.md). They are not part of the package and never
run in CI: they need `mutool`, `pdftoppm`, Pillow, numpy and Playwright, none of which are
dependencies here.

```bash
export PDF_DELTAS_DIR=/tmp/pdf-deltas        # anywhere writable; holds the caches and outputs
mkdir -p "$PDF_DELTAS_DIR"
mutool draw -F stext -o "$PDF_DELTAS_DIR/f%d.xml" refs/actuarialsymbol.pdf 1-37

python3 test/visual/pdf/extract.py           # crops each construct at its own em and baseline
npm run build                                # the harness serves dist/, so it must match src/
python3 -m http.server 5599 --bind 127.0.0.1 &
node test/visual/pdf/capture.mjs             # the same constructs at 200px em
python3 test/visual/pdf/analyze.py           # metrics.json + compare.png
```

`compare.png` is committed at 0.62 scale as `test/visual/screenshots/pdf-deltas.png`.

`spec.json` is one row per construct: the manual's own example line (`key`), the page it is on, and
which side of the code cell the display sits, for rows that do not follow the default. A row with
`"skip": true` is listed in the report but not measured.

How the two sides are made equal — the baseline rule, the neighbour ink that is painted out and the
table rules that are dropped — is written up in
[`refs/render-deltas.md`](../../../refs/render-deltas.md).
