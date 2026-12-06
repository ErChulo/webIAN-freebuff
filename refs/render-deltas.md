# render-deltas — browser render vs `actuarialsymbol.pdf`

Each construct in [`macro-inventory.md`](macro-inventory.md) was rendered by the browser at a
known em and put next to the same notation cropped out of `refs/actuarialsymbol.pdf` at the same
em, with the text baseline drawn across both. The deltas below are measured from those pairs, and
the constructs whose rendering differed visibly were fixed.

## How the two sides are made equal

- **Reference.** `mutool draw -F stext` gives every glyph's baseline and font size, so the crop is
  taken from the page raster (600 dpi) around the row whose *code* cell matches the manual's own
  example, and its em is the principal glyph's size. The baseline is the symbol's own: the
  principal-size letters and digits of the selected cell vote, which keeps out a bar or a tilde
  typeset as a character (it sits on a raised baseline of its own) and a script (smaller, and off
  the baseline). A table cell that centres its content moves the whole symbol, so the code cell's
  baseline is 0.13 em out on several rows and now only locates the cell. Ink from the line above or
  below is painted out from that line's glyph boxes, and a rule spanning the crop is dropped, so
  neither is read as the symbol's own. Rules (the angle bracket, the roof, bars) are vector paths
  with no glyph, so their positions come from the raster, not the text layer.
- **Browser.** `renderTex()` output in `<act-math>` at `font-size: 200px`, screenshot per case, with
  a zero-height inline block to mark the baseline. Em is the font size, so `1em = 200px`.
- **Measurement.** Ink is thresholded and reported relative to the baseline in em, inside the band
  the reference crop was taken with — the browser shot, which has no neighbour to exclude, uses the
  same offsets. A row that ends with its footnote mark (`\Lx` and `\Dx` carry a dagger in Table 1)
  is cropped to the notation: the mark is page furniture in the upright text face, not part of the
  symbol.

The side-by-side layout is in `test/visual/screenshots/pdf-deltas.png`. Four narrower sheets use
the same comparison with the pre-fix build as a second column, so a fix can be seen rather than
inferred: `bar-accents.png` (accents and prefixed symbols), `angle-tail-roof-corner.png` (the stroke
ends), `status-baseline.png` (the status and precedence baselines) and
`harness-page-before-after.png` (the harness cases in both faces).

## Deltas that were defects

Every row below was fixed and re-measured in the table that follows it. A row that still keeps a
delta over 0.05 em is not listed here: those are recorded separately, under
[Rows that keep a delta over 0.05 em](#rows-that-keep-a-delta-over-005-em).

| construct | what the PDF shows | what the browser did | fix |
| --- | --- | --- | --- |
| `\premium`, `\reserve`, `\paidup`, and every `\actsymb[…][…][P]…` | left scripts and the upper right script hang on the **prefix letter**, outside the parentheses: `t P(Ā x)`, `h P̄(Ā x:n)` | left scripts were set on the principal, inside the parentheses: `P(t Ā x)` | `renderSymbolGrid()` now builds the prefix as its own cell (`#3\sp{…}\sb{…}(#4\sb{…})`, dtx line 49) |
| `\bar{…}` | a short math accent centred on the letter: `\bar{k}` is `k̄`, `\twoletsymb{\bar{D}}{\bar{A}}` is `(D̄ Ā)` with two separate bars | a full-width overline, so the two bars merged into one long rule across `DA` | `\bar` is an accent (`.accent-bar`) for a single-token nucleus, `\overline` keeps the joint rule; the bar takes the cap height for capitals **and** ascender letters (`k`, `b`, `h`…), not just capitals |
| `\tilde{…}` | `Ã` in `\actsymb{\tilde{A}}{\termxn}` | the macro was unsupported and printed as a red `\tilde` | `\tilde` is an accent (`.accent-tilde`), cap-aware like the bar |
| `\angl{K}` and every angle over a capital | the rule clears the capital, because `actuarialangle` measures the enclosed box | the rule sat at the x-height and cut through the `K` | the angle takes the `cap` variant that the roof already had (`.angl.cap`) |
| `\anglk` and every angle over an ascender (`k`, `d`, `b`…) | the rule clears the ascender, which in a text face stands above the cap height | the rule sat at the x-height and cut through the `k`: `\anglk` emitted a bare `.angl`, and `k` is not a capital | the element measures the face's ascender ink as `--act-asc` and the rule takes the `asc` variant (`.angl.asc`) |
| `\group{xy}` rule | the bar hugs the letters: measured on the PDF, it runs 0.15 script-em past the leftmost ink and 0.08 past the right, with the legs hanging from its ends | the bar sat 0.18em wider than its box on each side, and the legs started inside it, so it read as a long rule with two ticks | `.roof` padding is 0.10em and `.roof-leg` offsets are 0, so the bar ends where its legs begin |
| upper-right script stacked on a lower-right script | the superscript is lifted clear of the subscript (TeXbook appendix G, rule 18): `(m)`'s baseline sits **0.54 em** above the principal's, measured on pp. 5 and 14 | every superscript used 0.36 em, so `(m)` overlapped the status and sat 0.18 em too low | `.scripts.stacked` raises the upper script of a corner that holds both to 0.54 em |
| precedence numbers (`\nthtop`, `\itop`, `\firsttop`, `\term`, `\pureendow`) | the number is set in the same `\scriptstyle` as the status, and its baseline is 0.39 em above the principal's | the number was shrunk again to 0.72 of the script size and hung too low over the status | `.preced-num` inherits the script size; the top offset was retuned (0.19 em below the wrap top) |
| `\ImA`, `\DmA` `(m)` index | raised above the first letter, `(I(m)Ā)` | the index sat on the baseline at nearly full size: the pair is a flex row, where `vertical-align` has no effect | `.twolet-sup` is lifted with `position: relative; top:` |
| `\paidup*[k][h]{…}` | `h` above `k` on the prefix letter: `_k^h W(Ā x)` | the two left scripts were set inside the parentheses and on one baseline, so only `k` read: the prefix cell took its `stacked` class from the *upper-right* script, which a prefix never has | the prefix cell is stacked when it carries both left scripts, lifted by the 0.54 em the status corner uses |
| right stroke of the angle | its foot is **0.34 em** below the enclosed baseline (measured on six rows) | stopped at 0.26 em | `.angl::after` height `100% + 0.235em` |
| `\pkg{…}` | `\textsf{…}` | unsupported, printed in red | `\pkg` renders in a sans face |
| ring accent (`\aringx`, `\eringx`) | a small circle centred over the letter | the `°` glyph, whose ink sits high and off-centre in the face | the ring is drawn (bordered circle) and anchored like the other accents |
| bar/tilde over a capital | 0.055 em above the capital, not 0.095/0.125 | 0.04–0.05 em too high | cap offsets retuned |

## Measured deltas after the fixes

`top` is the tallest ink above the baseline, `bottom` the lowest below it, both in em; `Δ` is the
browser minus the PDF. A width delta is glyph shape: DejaVu Sans is wider than Palladio Italic, and
the calligraphic letters come from whichever math face the platform ships.

| construct | example | PDF top | browser top | Δtop | Δbottom |
| --- | --- | --- | --- | --- | --- |
| `\aringx` | `\aringx{x:\angln}` | +0.73 | +0.85 | +0.13 | -0.03 |
| `\Ax` | `\Ax{x:\angln}` | +0.70 | +0.71 | +0.02 | -0.04 |
| `\ax` | `\ax{x:\angln}` | +0.49 | +0.55 | +0.06 | -0.03 |
| `\dx` | `\dx[n]{x}` | +0.74 | +0.76 | +0.02 | -0.01 |
| `\Dx` | `\Dx[n]{x}` | +0.72 | +0.72 | +0.00 | -0.01 |
| `\Ex` | `\Ex[n]{x}` | +0.70 | +0.71 | +0.02 | -0.01 |
| `\lx` | `\lx{x}` | +0.71 | +0.70 | -0.00 | -0.01 |
| `\Lx` | `\Lx{x}` | +0.72 | +0.69 | -0.03 | -0.01 |
| `\px` | `\px[t]{x}` | +0.48 | +0.55 | +0.06 | -0.04 |
| `\qx` | `\qx[t]{x}` | +0.49 | +0.55 | +0.06 | -0.03 |
| `\sx` | `\sx{x:\angln}` | +0.48 | +0.55 | +0.06 | -0.03 |
| `\Px` | `\Px[h]{x}` | +0.69 | +0.71 | +0.02 | -0.05 |
| `\Vx` | `\Vx[k]{x}` | +0.70 | +0.71 | +0.02 | -0.04 |
| `\Wx` | `\Wx[k]{x}` | +0.70 | +0.71 | +0.01 | -0.05 |
| `\premium` | `\premium[t]{\Ax*{x}}` | +0.80 | +0.83 | +0.04 | -0.10 |
| `\reserve` | `\reserve[t]{\ax**{x}}` | +0.74 | +0.71 | -0.03 | -0.10 |
| `\paidup` | `\paidup[k]{\Ax*{x}}` | +0.80 | +0.83 | +0.04 | -0.10 |
| `\term` | `\Ax{\term{x}{n}}` | +0.89 | +0.89 | -0.01 | -0.03 |
| `\termxn` | `\Ax{\termxn}` | +0.89 | +0.89 | -0.00 | -0.03 |
| `\pureendow` | `\Ax{\pureendow{x}{n}}` | +1.01 | +0.96 | -0.05 | -0.03 |
| `\pureendowxn` | `\Ax{\pureendowxn}` | +1.02 | +0.96 | -0.05 | -0.03 |
| `\endow` | `\ax**{\endow{x}{n}}` | +0.65 | +0.71 | +0.06 | -0.03 |
| `\endowxn` | `\ax**{\endowxn}` | +0.66 | +0.71 | +0.06 | -0.03 |
| `\joint` | `\Ax*{\joint{xy}z}` | +0.83 | +0.83 | +0.01 | -0.05 |
| `\DA` | `\DA{\termxn}` | +0.86 | +0.89 | +0.03 | -0.02 |
| `\Da` | `\Da{x}` | +0.75 | +0.71 | -0.04 | -0.09 |
| `\DbA` | `\DbA{x}` | +0.79 | +0.83 | +0.05 | -0.10 |
| `\DmA` | `\DmA{x}` | +0.89 | +0.84 | -0.05 | -0.10 |
| `\Ds` | `\Ds{x}` | +0.75 | +0.71 | -0.03 | -0.10 |
| `\IA` | `\IA{x}` | +0.75 | +0.71 | -0.03 | -0.10 |
| `\Ia` | `\Ia{x}` | +0.75 | +0.71 | -0.04 | -0.09 |
| `\IbA` | `\IbA{x}` | +0.79 | +0.83 | +0.05 | -0.10 |
| `\ImA` | `\ImA{x}` | +0.89 | +0.84 | -0.05 | -0.10 |
| `\Is` | `\Is{x}` | +0.75 | +0.71 | -0.03 | -0.10 |
| `\twoletsymb` | `\twoletsymb{\bar{D}}{\bar{A}}` | +0.79 | +0.83 | +0.04 | -0.09 |
| `\nthtop` | `\actsymb{A}{\nthtop{1}{x}:\angln}` | +0.89 | +0.89 | -0.00 | -0.03 |
| `\nthbottom` | `\actsymb{A}{\nthtop{3}{x}\nthbottom{1}{y}\nthbottom{2}{z}}` | — | — | — | — |
| `\angl` | `\ax{\angl{K}}` | +0.48 | +0.55 | +0.06 | -0.17 |
| `\joint` | `\Ax{\joint{xy}}` | +0.71 | +0.71 | +0.01 | -0.05 |
| `\tilde` | `\actsymb{\tilde{A}}{\termxn}` | +0.89 | +0.90 | +0.00 | -0.03 |
| `\bar` | `\actsymb[t]{\bar{k}}{x}` | +0.85 | +0.83 | -0.02 | -0.01 |
| `\group` | `\Vx[t]{\itop{\group{xy}}:\angln}` | +0.89 | +0.89 | -0.01 | -0.05 |
| `\ax**` | `\ax**{x}[(m)]` | +1.05 | +1.02 | -0.03 | -0.03 |
| `\aringx` (ring)| `\aringx{x}[(m)]` | +1.05 | +1.02 | -0.03 | -0.03 |
| `\actsymb` | `\actsymb[n][2]{A}{x}[(m)]` | +1.06 | +1.02 | -0.04 | -0.04 |
| `\paidup*[k][h]` | `\paidup*[k][h]{\Ax*{x}}` | +0.87 | +1.02 | +0.15 | -0.18 |

`\Bx` has no typeset example anywhere in the manual (it appears only in prose, as an example of
defining a shortcut), so it has no crop; it is `\@actinssc{B}`, the same macro as `\Ax`.

## Rows that keep a delta over 0.05 em

The rule for this sheet is that a row which keeps a real delta over 0.05 em is recorded rather than
tuned away. The line is drawn on the unrounded deltas, and the table above rounds to 0.01, so a row
printed there as `0.05` can fall either side: `\pureendowxn` (−0.054 at the top) is listed, while
`\DbA` and `\IbA` (+0.046), `\DmA` and `\ImA` (−0.047), `\Px` (−0.049), `\Wx` (−0.050) and both
`\joint` rows and `\group` (under 0.05 in top and bottom) are not.

**Face metric** means the same ink in the same place, whose absolute size follows the typeface: the
browser's x-height is 0.535 em against Palladio's 0.43, and its parenthesis descends 0.16 em against
Palladio's 0.26. The rules that hang off those metrics are correct by construction — the clearance is
the same, the absolute height is not — so the row is recorded, not retuned.

**Open** means a rule that is genuinely off: the table records the number, and the three rows are
measured and given the change they need below the table.

| construct | example | Δtop | Δbottom | PDF → browser | cause | status |
| --- | --- | --- | --- | --- | --- | --- |
| `\aringx` | `\aringx{x:\angln}` | +0.13 | −0.03 | 0.73 → 0.85 top, 0.34 → 0.31 bottom | x-height 0.43 → 0.535 em, plus the ring radius on the same anchor | face metric |
| `\ax` | `\ax{x:\angln}` | +0.06 | −0.03 | 0.49 → 0.55 top, 0.34 → 0.31 bottom | x-height 0.43 → 0.535 em; bar and angle ride `--act-xh` | face metric |
| `\px` | `\px[t]{x}` | +0.06 | −0.04 | 0.48 → 0.55 top, 0.28 → 0.24 bottom | x-height 0.43 → 0.535 em; bar and angle ride `--act-xh` | face metric |
| `\qx` | `\qx[t]{x}` | +0.06 | −0.03 | 0.49 → 0.55 top, 0.27 → 0.24 bottom | x-height 0.43 → 0.535 em; bar and angle ride `--act-xh` | face metric |
| `\sx` | `\sx{x:\angln}` | +0.06 | −0.03 | 0.48 → 0.55 top, 0.34 → 0.31 bottom | x-height 0.43 → 0.535 em; bar and angle ride `--act-xh` | face metric |
| `\endow` | `\ax**{\endow{x}{n}}` | +0.06 | −0.03 | 0.65 → 0.71 top, 0.34 → 0.31 bottom | x-height 0.43 → 0.535 em; bar and angle ride `--act-xh` | face metric |
| `\endowxn` | `\ax**{\endowxn}` | +0.06 | −0.03 | 0.66 → 0.71 top, 0.34 → 0.31 bottom | x-height 0.43 → 0.535 em; bar and angle ride `--act-xh` | face metric |
| `\pureendowxn` | `\Ax{\pureendowxn}` | −0.05 | −0.03 | 1.02 → 0.96 top, 0.34 → 0.31 bottom | precedence number sits lower; height matches (see below) | **open** |
| `\premium` | `\premium[t]{\Ax*{x}}` | +0.04 | −0.10 | 0.80 → 0.83 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.03 | face metric |
| `\reserve` | `\reserve[t]{\ax**{x}}` | −0.03 | −0.10 | 0.74 → 0.71 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.03 | face metric |
| `\paidup` | `\paidup[k]{\Ax*{x}}` | +0.04 | −0.10 | 0.80 → 0.83 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.03 | face metric |
| `\Da` | `\Da{x}` | −0.04 | −0.09 | 0.75 → 0.71 top, 0.25 → 0.16 bottom | parenthesis depth 0.25 → 0.16 em; tops agree to 0.04 | face metric |
| `\DbA` | `\DbA{x}` | +0.05 | −0.10 | 0.79 → 0.83 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.04 | face metric |
| `\DmA` | `\DmA{x}` | −0.05 | −0.10 | 0.89 → 0.84 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.05 | face metric |
| `\Ds` | `\Ds{x}` | −0.03 | −0.10 | 0.75 → 0.71 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.04 | face metric |
| `\IA` | `\IA{x}` | −0.03 | −0.10 | 0.75 → 0.71 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.04 | face metric |
| `\Ia` | `\Ia{x}` | −0.04 | −0.09 | 0.75 → 0.71 top, 0.25 → 0.16 bottom | parenthesis depth 0.25 → 0.16 em; tops agree to 0.04 | face metric |
| `\IbA` | `\IbA{x}` | +0.05 | −0.10 | 0.79 → 0.83 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.04 | face metric |
| `\ImA` | `\ImA{x}` | −0.05 | −0.10 | 0.89 → 0.84 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.05 | face metric |
| `\Is` | `\Is{x}` | −0.03 | −0.10 | 0.75 → 0.71 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.04 | face metric |
| `\twoletsymb` | `\twoletsymb{\bar{D}}{\bar{A}}` | +0.04 | −0.09 | 0.79 → 0.83 top, 0.25 → 0.16 bottom | parenthesis depth 0.25 → 0.16 em; tops agree to 0.04 | face metric |
| `\angl` | `\ax{\angl{K}}` | +0.06 | −0.17 | 0.48 → 0.55 top, 0.48 → 0.31 bottom | angle foot 0.48 → 0.31 em; top is the x-height case at +0.06 | **open** |
| `\paidup*[k][h]` | `\paidup*[k][h]{\Ax*{x}}` | +0.15 | −0.18 | 0.87 → 1.02 top, 0.34 → 0.16 bottom | prescript corner 0.87 → 1.02 em tall (see below) | **open** |

### The three open rows

- **`\angl` over a script-size argument, Δbottom −0.17.** The PDF's tallest ink and its lowest are
  both **0.484 em**, while the browser's top is 0.545 and its foot 0.310: the enclosed `K` and the
  rule above it agree to 0.06 em (the x-height case), and only the stroke's foot is short. The PDF
  scales the foot with the box the angle encloses — here the argument, set at script size — while the
  browser takes the 0.34 em foot that the six status rows set, below the host baseline. Follow-up:
  derive the foot from the enclosed box's own size, then re-measure this row and the six status rows
  that produced 0.34 em.
- **`\paidup*[k][h]`, Δtop +0.15, Δbottom −0.18.** Palladio sets the prescript `k` lower, with the
  `h` 0.37 em above it; DejaVu's `k` at the same script size reaches 0.50 em, so the corner sits
  higher and its `k` does not hang as low. The lift is the fixed 0.54 em borrowed from the status
  corner. Follow-up: anchor the prefix corner to the measured script ascender instead of the fixed
  lift, then re-measure across the three faces.
- **`\pureendowxn`, Δtop −0.05.** The precedence number's own height matches (0.47 em on both
  sides), but it sits 0.054 em lower over this `x:n` status, while the number over `\nthtop` is
  within 0.01. Follow-up: measure the number's baseline against the status baseline in this display
  and retune the `\preced-num` offset it exposes.

## Reading the remaining numbers

`top` and `bottom` are now the symbol's own ink on both sides: the reference crop is taken on the
baseline the symbol is set on, its neighbours and the table rules are removed, and the browser shot
has no neighbour to remove. The rows that pass the 0.05 em line are in the table just above; what is
left here is under it.

- **`\Dx`, `\Lx`.** Their glyph widths differ from Palladio's calligraphic letters (`\Lx` 0.11 em
  narrower, `\Dx` 0.10 em wider); the layout — scripts, status, bar — matches, and their tops agree
  to 0.03 em.
- **Widths** are not compared as deltas: the reference is Palladio Italic and the browser is
  whatever sans the page uses. Two width defects were fixed and read in the sheet: `\twoletsymb`'s
  two bars no longer merge into one rule, and `\group`'s roof no longer overhangs its letters. After
  the trim that row is 2.56 em wide against the PDF's 2.71 (Δw −0.15, from −0.04); what remains is
  the sans `x` and `y`, which are wider than Palladio's italic.
- **`\nthbottom` has no crop.** Its row in the manual is a two-line display that the code-cell
  matcher cannot pin, so it is listed without a reference rather than measured against the wrong
  cell.

## Reproducing

The pipeline lives in [`tools/pdf-deltas/`](../tools/pdf-deltas/), outside the package and out of CI:
Playwright is not a dependency, and the script needs `mutool`, `pdftoppm`, Pillow and numpy. Point
`PDF_DELTAS_DIR` at any writable directory and `PLAYWRIGHT_MODULE` at an installed copy of
Playwright:

```bash
export PDF_DELTAS_DIR=/tmp/pdf-deltas && mkdir -p "$PDF_DELTAS_DIR"
mutool draw -F stext -o "$PDF_DELTAS_DIR/f%d.xml" refs/actuarialsymbol.pdf 1-37
python3 tools/pdf-deltas/extract.py    # crop each construct on its own baseline
npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
node tools/pdf-deltas/capture.mjs      # browser render at 200px em, same constructs
python3 tools/pdf-deltas/analyze.py    # metrics.json + compare.png
                                      # committed as pdf-deltas.png, scaled to 0.62
```
