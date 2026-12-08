# PDF comparison pipeline

The scripts that produce `test/visual/screenshots/pdf-deltas.png` and every number in
[`refs/render-deltas.md`](../../refs/render-deltas.md). They are not part of the package and are not
part of `npm test`: they need `mutool`, `pdftoppm`, Pillow, numpy and Playwright, none of which are
dependencies here. Two of these scripts do run in CI, each in its own opt-in workflow, because the
page-side checks they make need a browser and nothing else: `override-angle-tail.mjs`,
`override-lower-tuck.mjs`, `no-has-fallback.mjs`, `katex-coexistence.mjs`,
`mathjax-coexistence.mjs` and `roof-containment.mjs` in `.github/workflows/browser-probes.yml`, and
`life-script-subset.mjs` in
`.github/workflows/life-script-subset.yml`. Those two workflows run every probe once per engine, and
`test/probe-coverage.test.js` under `npm test` fails when one of them stops covering a probe, an
engine or the package a probe loads, so the wiring cannot fall behind silently again.

```bash
export PDF_DELTAS_DIR=/tmp/pdf-deltas        # anywhere writable; holds the caches and outputs
mkdir -p "$PDF_DELTAS_DIR"
mutool draw -F stext -o "$PDF_DELTAS_DIR/f%d.xml" refs/actuarialsymbol.pdf 1-37
cp tools/pdf-deltas/spec.json "$PDF_DELTAS_DIR/"   # extract.py and capture.mjs read it there

python3 tools/pdf-deltas/extract.py           # crops each construct at its own em and baseline
python3 tools/pdf-deltas/make-ref.py --check   # the typeset crops reproduce a manual row
python3 tools/pdf-deltas/make-ref.py           # crops for rows the manual has no page for
npm run build                                # the harness serves dist/, so it must match src/
python3 -m http.server 5599 --bind 127.0.0.1 &
node tools/pdf-deltas/capture.mjs             # the same constructs at 200px em
python3 tools/pdf-deltas/analyze.py           # metrics.json + compare.png
python3 tools/pdf-deltas/regen-tables.py      # rewrite the tables from metrics.json
python3 tools/pdf-deltas/audit-table.py       # every measured cell in refs/render-deltas.md
```

## One command, in the order the steps require

`run-deltas.py` runs the steps below in that order, from an empty directory or a populated one:

```bash
export PLAYWRIGHT_MODULE=/path/to/node_modules/playwright/index.mjs   # unless playwright resolves
PDF_DELTAS_DIR=/tmp/pdf-deltas python3 tools/pdf-deltas/run-deltas.py
```

It creates `$PDF_DELTAS_DIR`, traces the manual, copies `spec.json` in from this directory so no
stale copy is measured, and stops at the first step that fails. The `make-ref.py --check` foot is a
gate, not an optional step: a row is never measured against a crop the check did not pass. It shows
the tables with `regen-tables.py --check`, and `--write` rewrites them instead. The harness on
127.0.0.1:5599 is reused if it is already answering and started (then stopped) if it is not;
`DELTAS_PORT` moves the run to another port. The last thing it writes is the commit-ready
`test/visual/screenshots/pdf-deltas.png` — `compare.png` at 0.62 scale and 16 colours — so the
sheet in the repository comes from the same run as the numbers, instead of being resized by hand
afterwards.

The individual steps, for when one of them needs a hand:

```bash
export PDF_DELTAS_DIR=/tmp/pdf-deltas        # anywhere writable; holds the caches and outputs
mkdir -p "$PDF_DELTAS_DIR"
mutool draw -F stext -o "$PDF_DELTAS_DIR/f%d.xml" refs/actuarialsymbol.pdf 1-37
cp tools/pdf-deltas/spec.json "$PDF_DELTAS_DIR/"   # extract.py and capture.mjs read it there

python3 tools/pdf-deltas/extract.py           # crops each construct at its own em and baseline
python3 tools/pdf-deltas/make-ref.py --check   # the typeset crops reproduce a manual row
python3 tools/pdf-deltas/make-ref.py           # crops for rows the manual has no page for
npm run build                                # the harness serves dist/, so it must match src/
python3 -m http.server 5599 --bind 127.0.0.1 &
node tools/pdf-deltas/capture.mjs             # the same constructs at 200px em
python3 tools/pdf-deltas/analyze.py           # metrics.json + compare.png
python3 tools/pdf-deltas/regen-tables.py      # rewrite the tables from metrics.json
python3 tools/pdf-deltas/audit-table.py       # every measured cell in refs/render-deltas.md
```

`compare.png` is committed at 0.62 scale as `test/visual/screenshots/pdf-deltas.png`.

`extract.py` rewrites `ref/index.json` from the manual, but carries forward the typeset rows
`make-ref.py` added to it, so re-extracting part-way through the pipeline does not empty those rows
out of the index (it used to, and the next step then measured them against nothing). The 600 dpi
page rasters in `ref/` are reused only while they are newer than `actuarialsymbol.pdf`, so a raster
left from an older PDF is redrawn rather than measured. If a metrics row still has no reference
crop, `regen-tables.py` and `audit-table.py` stop with the slug named and the missing step, instead
of a `KeyError: 'refmeta'`.

`regen-tables.py` is the writer to the audit's reader: it rewrites the numeric cells of both tables
from `metrics.json` and rebuilds the over-0.05 membership, keeping each listed row's cause and status
verbatim. A display that has just crossed 0.05 em is written with an `**open**` status and an empty
cause for a person to fill in — it never invents a classification. `--check` writes nothing and exits
1 if a cell would change, so a regeneration can be gated like the audit.

`audit-table.py` reads `$PDF_DELTAS_DIR/metrics.json` and checks every measured cell of both tables
in `refs/render-deltas.md` — PDF top, browser top, Δtop and Δbottom, plus the row membership and the
absolute pair in the over-0.05 table — then exits 1 on a mismatch. Membership is matched by display
(slug and source), not by macro name: two rows can share a macro (`\aringx` with and without `(m)`),
and a name-keyed check used to call the second one listed when only the first was. A display listed
twice, or listed while under 0.05 em, is a failure too. Δbottom is checked because the
first version of this audit looked at tops only, and two stale bottom cells (`\qx`, `\Vx`) survived
several rounds. Pass another document path to audit a copy.

`spec.json` is one row per construct: the manual's own example line (`key`), the page it is on, and
which side of the code cell the display sits, for rows that do not follow the default. A row with
`"skip": true` is listed in the report but not measured. A row with `"refsource": "typeset"` and a
`display` takes its reference from `angle-tail.tex` instead of the manual: `extract.py` skips it,
`make-ref.py` cuts the crop, and `analyze.py` measures it like any other. Four rows are typeset that
way: `\anglk` and `\ax{\angl{k}}` (the manual sets the angle over `K` and `T` but never over an
ascender), `\nthbottom{1}{z}` and `\nthbottom{1}{\angl{n}}` (the manual hangs its lower indices under
the two letters of one display, never under a flat letter alone or under a status that is not a
letter). `make-ref.py --check` runs
the same crop path on `\ax{\angl{K}}`, a construct the manual does have, and requires the foot to
land within 0.02 em of the manual crop's 0.484 before either row is trusted. All the scripts read
`spec.json` from `$PDF_DELTAS_DIR`, so copy it there (the command block above does).

A display is not always set on its code text's baseline: `\nthbottom`'s p7 example prints its
sample below both of the example's code lines, so `extract.py` falls back to the principal-size
baseline nearest the code text's when no principal glyph sits on the code's own. `foreign` is how
far (in em) ink may sit from the display's baseline before it counts as a neighbouring line and is
painted out (default 0.8); the plain and the starred row each raise it to 1.3 and their `bottom` to
1.35, because the indices reach 1.04 em below the baseline and the defaults would paint them out and
cut them off. The starred row takes the second code line of the same display as its `key`, because
both examples start with the same first line; `extract.py` matches lines, so that is what tells them
apart.

**The typeset is a regression witness, not independent evidence.** It is where the 0.26 em tail and
the 0.334 em drop in the stylesheet came from, so a row measured against it proves the layout still
puts the bracket, the letter and the stroke where they belong — it cannot confirm those constants,
and it carries a −0.01 em bottom offset of its own (Pazo against the manual's Computer Modern). The
manual's crops remain the independent comparison; `audit-table.py` excludes typeset-referenced rows
from the tables it checks for exactly that reason.

## Why the capture is Chromium-only

`capture.mjs` launches Chromium and nothing else, while every probe below runs in all three engines.
That is a decision about the table, not a limit of the pipeline: `refs/render-deltas.md` is one set of
numbers measured once, and `audit-table.py` checks the committed cells against one `metrics.json`, so
the browser side has to be the same renderer on every run or the table records whichever engine
happened to be installed.

The decision was measured, not assumed. A copy of `capture.mjs` that takes `PLAYWRIGHT_BROWSER` ran
in Chromium, Firefox and WebKit over the same 52 constructs at the same 200 px em, and the shots were
measured the way `analyze.py` measures them (`< 200` grey, banded to the baseline): the ink top,
bottom and width agree to 0.005 em between Chromium and either engine, 48 of 52 constructs (Firefox)
and 50 of 52 (WebKit) to 0.005 em on top and width at once, and the widest gaps are in the
descending-script symbols `\px`, `\qx` and `\Dx`. The case boxes differ by at most 0.4 px in width
and 0.5 px in height, the screenshots by a pixel in width, and the baseline by 1 px in Firefox and
0.5 px in WebKit — so a capture in another engine would rewrite cells, not reproduce them. No font is
substituted: all three resolve the same `system-ui` face, so the differences are layout and
rasterisation, not a fallback face.

Nothing in the component's gate depends on the choice: `capture.mjs` and the rest of the PDF pipeline
run by hand, no workflow runs them, and the claims that are gated — the tail's tie, the tuck's
cascade, the no-`:has()` fallback, the subset's glyphs, KaTeX coexistence — are measured in Chromium,
Firefox and WebKit by the probes below. If the table ever needs to be published per engine, the copy
that produced these numbers is the change: `capture.mjs` takes the engine from `PLAYWRIGHT_BROWSER`
and each engine writes its own `web/` and its own regenerated table.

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

## The tail's override, measured

The stylesheet states the angle's tail once, as `--act-angle-tail` on the symbol, and the element
reads the same property to tuck a precedence number under an angle, so the drawn stroke and the tuck
cannot part. `override-angle-tail.mjs` proves that in the browser instead of in the source: it puts
the property in place before the symbol is created, then reads the stroke's used height from
`getComputedStyle(.angl, '::after')` and the number's own box position, and fails when the two do not
move by the same number of pixels. Run it after touching the tail, the tuck or the angle's box.

```bash
npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
node tools/pdf-deltas/override-angle-tail.mjs   # DELTAS_URL moves the harness off :5599
```

`.github/workflows/browser-probes.yml` runs the three probes on every push to `main` and every pull
request against it, against the freshly built `dist`, with Playwright pinned to 1.65.2 and kept out of
`package.json`. Each probe loads Playwright through `load-playwright.mjs`, so a missing copy stops
with a failure that names `PLAYWRIGHT_MODULE` and the command to run, instead of a bare
module-not-found stack. Each of the four page probes that workflow runs does so once per engine — Chromium,
Firefox and WebKit — because a movement or a cascade measured in one parser is a claim about one
parser, and the life-script probe runs the same way in its own workflow. They
share one workflow because they need the same served harness and the same Playwright install; it is a workflow of its own rather than a job in `ci.yml`, so disabling it in the
Actions tab is all it takes to opt out, and `workflow_dispatch` runs it by hand.

`override-angle-tail.mjs` reads the baseline tail from the page rather than assuming the stylesheet's default, so retuning
`--act-angle-tail` leaves the prediction correct. At a 200 px em (a 136 px script em, a 102 px index
em) with the default of 0.26 em, a page rule of `0.46em` moves the stroke and the tuck by 27.19 px
each, an inline `0.66em` by 54.39, and a `40px` tail by 4.64 — always the new tail minus the page's
baseline, in px. It also reports the two limits the measurement found: a value on `:root` does not reach the angle, because a
declaration on the symbol beats an inherited one, and a change applied after the symbol rendered
moves the stroke at once but the tuck only on the next render, when the element measures again.

The same routes run again at a 24 px em — a 16.32 px script em, a 4.24 px baseline tail — because
that is the size most authors ship, and the tolerance scales with the em: 0.6 px at 200 px, 0.072 px
at 24 px, so a stroke that never moved cannot pass on a pixel of slack where the route asks for
3.26. At 24 px the three routes predict 3.26, 6.53 and 35.76 px, every engine lands within 0.01 px
of each, and the stroke and the tuck stay within 0.02 px of each other. `:root` still reaches
neither, and the change applied after render still moves the stroke to 19.36 px at once, with the
tuck at `0.52 em` by default and `0.78 em` under the page rule.

The tie is identical in all three engines: the same 0.26 em baseline (35.36 px), the same stroke
heights (133.27, 160.45, 187.66 and 137.91 px) and the same movement — 27.2, 54.4 and 4.64 px — from
all three routes, with `:root` reaching neither the stroke nor the tuck. The index's distance below
the angle differs by engine because that is a font metric, not the tail: 166.59 px in Chromium,
165.62 in Firefox and 166.09 in WebKit at the default, each engine constant across the routes, so
only the change matters. Firefox lands the exact deltas (27.2, 54.4, 4.63) where Chromium and WebKit
carry a −0.02 px rounding on the stroke-versus-tuck difference.

## The tuck's override, measured

The element measures the status and writes the tuck inline on the lower number, and an inline custom
property shadows a rule on `:root` or on the symbol for good. `override-lower-tuck.mjs` proves the
element takes its own write back out and leaves an authored `--act-lower-tuck` alone: the number's
box sits one tuck below the wrap's bottom edge, so the probe reads that distance with the default,
with `0.30em` on the symbol and with `0.30em` on `:root`, and fails if the authored value neither
reaches the number nor moves it.

```bash
npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
node tools/pdf-deltas/override-lower-tuck.mjs   # DELTAS_URL moves the harness off :5599
```

At a 200 px em the index's em is 102 px: `y` under a status measures 0.55 em, a gap of 56.09 px, and
`0.30em` from either the symbol or `:root` leaves the element's write out and puts the number 30.59 px
below the wrap, against the 30.6 px the property predicts. A rule cannot reach the wrap itself, which
lives in the shadow tree, so the symbol and `:root` are the two hooks.

The override holds in all three engines: `0.30em` from the symbol and from `:root` reaches the
number and the element leaves it alone (no inline write) in Chromium, Firefox and WebKit alike. The
gap reads 30.59 px in Chromium and WebKit and 30.6 in Firefox; the default reads 56.09 against 56.1,
the same hundredth-of-a-pixel layout rounding the fallback probe sees. The same three cases run at a
24 px em, where the index's em is 12.24 px: the default tuck is 6.72 px, and the authored `0.30em`
lands the number 3.67 px below the wrap — still the authored value, still not overwritten, at a size
where that is under four pixels.

## The fallback where `:has()` is missing, measured

The starred tuck and the run are two rules on purpose: a selector list parses as one unit, so an
engine without `:has()` drops every selector in the rule that contains it. The docs and README2 say
the starred form therefore keeps its tuck there and a plain run falls back to the per-status stagger.
`no-has-fallback.mjs` measures that instead of arguing it from the source. Every engine it can drive
has `:has()` and cannot be asked to forget it, so the probe finds the run rule in the constructed
sheet the element adopts, deletes it with `deleteRule` (the cascade an engine without `:has()` produces), and puts the
same text back with `insertRule` at the same index, showing the run level again afterwards.

```bash
npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
node tools/pdf-deltas/no-has-fallback.mjs   # DELTAS_URL moves the harness off :5599
```

The fixtures are the manual's p7 pair: `\actsymb{A}{\nthtop{3}{x}\nthbottom{1}{y}\nthbottom{2}{z}}`
run and `\actsymb{A}{\nthbottom*{1}{y}\nthbottom*{2}{z}}` starred, at a 200 px em (a 102 px index
em). With the rule in the sheet both numbers sit 41.81 px below their wrap — 0.41 em, level. Deleted,
the element still measures each status: `y` 56.09 px (0.55 em) and `z` 17.33 px (0.17 em), so the two
numbers' tops are 38.77 px apart, exactly the 0.38 em the descender adds — the manual's own stagger,
not a row that reads level. The starred run is 41.81 px square either way, and its wraps carry no
inline tuck at all, because the element never measures a starred wrap. Deleting the rule takes the
sheet from 62 rules to 61; the probe restores it and the run is level again.

The probe runs in all three engines, by naming one: `PLAYWRIGHT_BROWSER=firefox` or `webkit`, and
`.github/workflows/browser-probes.yml` runs it three times, each pass a gate. WebKit is in that list
because `--with-deps` gives it the GTK and GStreamer libraries it needs, and it launched and passed
both here and on the runner. Measured here, all three pass, and what differs is half a pixel of box
rounding:

| engine | run level with the rule | run deleted (y / z) | stagger | starred, either way |
| :-- | :-- | :-- | :-- | :-- |
| Chromium 159 | 41.81 / 41.81 | 56.09 / 17.33 | 38.77 | 41.81 / 41.81 |
| Firefox 159 | 41.82 / 41.82 | 56.1 / 17.33 | 38.77 | 41.82 / 41.82 |
| WebKit 27.2 | 41.81 / 41.81 | 56.09 / 17.33 | 38.77 | 41.81 / 41.81 |

Firefox lays the wrap boxes out half a pixel lower (bottom edge 394.5 px against 395) and lands the
0.41 em tuck on 41.82 px rather than 41.81; the stagger, the measured inline tucks, the rule count
(62 to 61), the selector the probe takes out and the no-inline-tuck rule for a starred wrap are
identical everywhere. All three engines support `:has()`, so all three are measured by deleting the
rule rather than by an engine that dropped it. A failure in any of the three passes fails the run.

The claim is about the row a reader sees, so the probe runs the four cases at two sizes: a 200 px em,
where the tucks are tens of pixels, and a 24 px em, where 0.41 em is 5.02 px. At 24 px the numbers
read 5.02 / 5.02 px with the rule, so the run is still level to the pixel, and 6.72 / 2.08 px without
it — a 4.64 px stagger. Each size is measured at `deviceScaleFactor` 1 and 2, and the readings are
the same at both: the only thing that moves at 2 is the wrap boxes' absolute bottom edge (47.53 px at
DPR 1, 46.53 px at DPR 2 in Chromium), not their distance from each other or the gaps.

## KaTeX beside the component, measured

The bundled face is registered with the document (`src/life-script-font.js`), so it is visible to
every element on the page, not only to the symbol that asked for it; `unicode-range` is what keeps it
to ℓ, ℒ and 𝒟. The life-script probe shows the face draws those three. `katex-coexistence.mjs`
shows the other half — that a real math typesetter on the same page keeps its own glyphs — by
rendering KaTeX, measuring it, then adding the component (and with it the face) and measuring again.

```bash
npm install --no-save --no-package-lock katex@0.16.25   # loaded from node_modules by the page
npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
node tools/pdf-deltas/katex-coexistence.mjs   # DELTAS_URL / PLAYWRIGHT_BROWSER as the others
```

At a 24 px line, KaTeX's box and its \ell glyph measure 12 x 34 px in Chromium, 12 x 34 in Firefox
and 12.02 x 34 in WebKit, with `A_{x}^{(m)}` at 57.44, 56.45 and 56.44 px. Adding the symbol changes
none of those numbers in any engine, while the symbol's own glyph advances 10 px — the bundle's
0.417 em at 24 px — in a family that starts with `Act Life Script` and a KaTeX glyph whose family is
`KaTeX_Main`. Widths alone would not prove the two are different faces: at this size KaTeX's \ell
and the subset's ℓ land within 0.1 px of each other, so the families are the check.

Two things the probe had to wait for, both of which first showed up as a false difference: KaTeX's
stylesheet is a `<link>`, and `document.fonts.ready` does not wait for a link to apply (in WebKit the
first reading was of unstyled markup, 13.79 px wide); and KaTeX loads its faces lazily, so the probe
now waits until three readings in a row agree. With those waits the invariance is exact in all three
engines, which is what the claim says.

## MathJax beside the component, measured

KaTeX is not the only typesetter a report may already use, so `mathjax-coexistence.mjs` asks the same
question of MathJax 3: it typesets `\ell_x` inline and an `aligned` array, reads the
`mjx-container` boxes and the family of the `mjx-c` glyphs, then appends an `<act-math>` carrying ℓ
and fails if MathJax moves or the two stop drawing from different faces. MathJax is loaded from the
served tree (`npm install --no-save mathjax@3.2.2`, as the workflow does) rather than from a CDN, so
the numbers describe a pinned copy; every reading is taken only once three in a row agree, because
MathJax fetches its MJX faces lazily.

Measured at a 24 px line, where the face puts ℓ at 0.417 em = 10.01 px and the symbol's own ℓ advanced
10.00, 10.00 and 10.02 px in Chromium, Firefox and WebKit:

| Engine | `\ell_x` container | aligned array | glyph family | moved when the symbol arrived |
|---|---|---|---|---|
| Chromium 159 | 20.47 × 27 | 72.86 × 57.31 | `MJXZERO, MJXTEX` | no |
| Firefox 159 | 23.9 × 41 | 85.1 × 66.97 | `MJXZERO, MJXTEX` | no |
| WebKit 27.2 | 23.89 × 40 | 85.06 × 66.94 | `MJXZERO, MJXTEX` | no |

The containers differ per engine because that is MathJax's own layout, not the component's; what has
to hold is that each engine's boxes are identical with and without the bundle's face on the page, and
that the two keep different families. Both hold in all three engines, so the claim is checked on every
push by the workflow rather than by opening the sample in one browser.

## The bundled script subset, measured

`src/life-script-font.js` carries a WOFF2 subset of Latin Modern Math holding only U+2113, U+2112 and
U+1D49F, so `\lx`, `\Lx` and `\Dx` render where no math face is installed. `life-script-subset.mjs`
proves the subset is what draws them, by measuring them in `test/visual/no-math-font.html` and
comparing the widths against the face's own advances:

```bash
npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
node tools/pdf-deltas/life-script-subset.mjs    # DELTAS_URL moves the page off :5599
```

In the subset ℓ, ℒ and 𝒟 advance 417, 770 and 871 units at 1000 upem, so at the page's 96 px em they
measure 40.03, 73.92 and 83.62 px — three distinct shapes, and a Range over the rendered glyphs
reads 40.05, 73.92 and 83.63. The probe fails if the subset does not lead the `.life-script` stack,
if the page renders the wrong character, if two of them share a width and height, if any measured
advance is more than 0.6 px from the face's, or if the control state measures the same. The page's
button points `--act-life-script-font` at `monospace` for that control (45.98, 79.97 and 77.00 px).

The glyphs are read with a Range over the rendered text. A canvas is not usable here: it can only
see fonts registered for the document, and this face is registered by the element when the bundle
loads — before that (and in any copy that only declares it in the shadow sheet) a canvas silently
measures the fallback, which is what an earlier version of this probe did, and why it passed on a
runner where the subset was drawing nothing.

The face itself used to be declared as an `@font-face` in the shadow stylesheet, and Chromium never
applied it: the same bytes registered with `document.fonts` render the letters, the rule did not, so
`\lx`, `\Lx` and `\Dx` were coming from the system's math face all along. `src/life-script-font.js`
now registers the face from the element, and `test/styles.test.js` fails if the face goes back into
the shadow stylesheet.

That registration is document-wide, so its effect on host text was measured before it was accepted.
A paragraph and a heading (16–32 px, system face) were screenshotted from two otherwise identical
pages, one loading the bundle and one not: **0 differing pixels**, and the same 6,819 and 2,136
colour-fringed pixels in both — the fringing is subpixel antialiasing, so it survives. Adding and
deleting an unrelated `FontFace` also moves nothing (0 px), while deleting the subset changes only
the symbol that carries ℓ (372 px in its own crop). Host text never reaches the family at all:
`unicode-range` limits it to the three codepoints. There is therefore nothing to scope to the shadow
tree — which is just as well, since Chromium does not apply a shadow root's `@font-face`.

The probe takes `PLAYWRIGHT_BROWSER=firefox` or `webkit` like the other page probes, and
`.github/workflows/life-script-subset.yml` runs it once per engine, each pass a gate. Measured at the
page's 96 px em, subset / control (monospace):

| engine | ℓ | ℒ | 𝒟 |
| :-- | :-- | :-- | :-- |
| Chromium | 40 / 45.98 | 74 / 79.97 | 84 / 77 |
| Firefox | 40.03 / 57.62 | 73.92 / 115.2 | 83.62 / 83.62 (heights 132 and 113) |
| WebKit | 40.05 / 49.92 | 73.92 / 79.97 | 83.63 / 76.61 |

All three draw the bundle and pass the probe. Firefox's monospace happens to give 𝒟 the same width
as the subset, which is why the shape comparison includes the height; the advance fingerprint is the
primary check either way. The glyphs' Range height is the line box, not the glyph: 96 px in Chromium
and WebKit and 132 px in Firefox, constant within an engine, so only glyphs of the same engine are
compared. The page's `local()` declarations do not strip installed faces in any of the
three engines, which is what the fingerprint exists for.

Hiding the math faces was the first design, and it does not work: an `@font-face` with an
unresolvable `local()` does not shadow an installed family of the same name. With every family on
the stack declared that way, Chromium still fell back to the installed Latin Modern Math here, and to
DejaVu Math TeX Gyre on a runner with no math face, so a subset that never loaded passed the check.
The page keeps those declarations as a best-effort strip of the faces a reader would otherwise get,
which is also what the screenshots show; the probe trusts the advances instead, because they are a
property of the bundle and not of the machine. The control state is `monospace` rather than "the same
stack without the subset" for the same reason: on a machine with Latin Modern Math installed that
fallback is the face the subset was cut from, and would measure identically.

`.github/workflows/life-script-subset.yml` runs this probe once per engine on every push to `main`
and every pull request against it, against the freshly built `dist`, with Playwright pinned to 1.65.2 and kept out
of `package.json`. Like the tie probe it is a workflow of its own, so disabling it in the Actions tab
is all it takes to opt out; `workflow_dispatch` runs it by hand.
