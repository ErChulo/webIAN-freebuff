# render-deltas — browser render vs `actuarialsymbol.pdf`

Each construct in [`macro-inventory.md`](macro-inventory.md) was rendered by the browser at a
known em and put next to the same notation cropped out of `refs/actuarialsymbol.pdf` at the same
em, with the text baseline drawn across both. The deltas below are measured from those pairs, and
the constructs whose rendering differed visibly were fixed.

## How the two sides are made equal

- **Reference.** `mutool draw -F stext` gives every glyph's baseline and font size, so the crop is
  taken from the page raster (600 dpi) around the row whose *code* cell matches the manual's own
  example, and its em is the principal glyph's size. The baseline is the code text's baseline: a
  `<line>` element can hold the whole display row, and a raised script would otherwise be mistaken
  for the row's baseline. Rules (the angle bracket, the roof, bars) are vector paths with no glyph,
  so their positions come from the raster, not the text layer.
- **Browser.** `renderTex()` output in `<act-math>` at `font-size: 200px`, screenshot per case, with
  a zero-height inline block to mark the baseline. Em is the font size, so `1em = 200px`.
- **Measurement.** Ink is thresholded and reported relative to the baseline in em,   restricted to a
  1.6 em band around the baseline so a neighbouring row can never be counted as part of the symbol.
  A row that ends with its footnote mark (`\Lx` and `\Dx` carry a dagger in Table 1) is cropped to
  the notation: the mark is page furniture in the upright text face, not part of the symbol.

The side-by-side layout is in `test/visual/screenshots/pdf-deltas.png`. Four narrower sheets use
the same comparison with the pre-fix build as a second column, so a fix can be seen rather than
inferred: `bar-accents.png` (accents and prefixed symbols), `angle-tail-roof-corner.png` (the stroke
ends), `status-baseline.png` (the status and precedence baselines) and
`harness-page-before-after.png` (the harness cases in both faces).

## Deltas that were defects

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
| `\paidup` | `\paidup[k]{\Ax*{x}}` | +0.80 | +0.83 | +0.04 | -0.44* |
| `\term` | `\Ax{\term{x}{n}}` | +0.89 | +0.89 | -0.01 | -0.03 |
| `\termxn` | `\Ax{\termxn}` | +0.89 | +0.89 | -0.00 | -0.29* |
| `\pureendow` | `\Ax{\pureendow{x}{n}}` | +1.01 | +0.96 | -0.05 | -0.28* |
| `\pureendowxn` | `\Ax{\pureendowxn}` | +1.02 | +0.96 | -0.05 | -0.03 |
| `\endow` | `\ax**{\endow{x}{n}}` | +0.65 | +0.71 | +0.06 | -0.03 |
| `\endowxn` | `\ax**{\endowxn}` | +0.66 | +0.71 | +0.06 | -0.03 |
| `\joint` | `\Ax*{\joint{xy}z}` | +0.83 | +0.83 | +0.01 | -0.05 |
| `\DA` | `\DA{\termxn}` | +0.86 | +0.89 | +0.03 | -0.29* |
| `\Da` | `\Da{x}` | +0.75 | +0.71 | -0.04 | -0.09 |
| `\DbA` | `\DbA{x}` | +0.79 | +0.83 | +0.05 | -0.10 |
| `\DmA` | `\DmA{x}` | +0.89 | +0.84 | -0.05 | -0.44* |
| `\Ds` | `\Ds{x}` | +0.75 | +0.71 | -0.03 | -0.10 |
| `\IA` | `\IA{x}` | +0.75 | +0.71 | -0.03 | -0.10 |
| `\Ia` | `\Ia{x}` | +0.75 | +0.71 | -0.04 | -0.09 |
| `\IbA` | `\IbA{x}` | +0.79 | +0.83 | +0.05 | -0.10 |
| `\ImA` | `\ImA{x}` | +0.89 | +0.84 | -0.05 | -0.44* |
| `\Is` | `\Is{x}` | +0.75 | +0.71 | -0.03 | -0.10 |
| `\twoletsymb` | `\twoletsymb{\bar{D}}{\bar{A}}` | +0.76 | +0.83 | +0.08 | -0.13 |
| `\nthtop` | `\actsymb{A}{\nthtop{1}{x}:\angln}` | +0.76 | +0.89 | +0.13* | -0.16 |
| `\nthbottom` | `\actsymb{A}{\nthtop{3}{x}\nthbottom{1}{y}\nthbottom{2}{z}}` | — | +0.89 | — | 0.00 |
| `\angl` | `\ax{\angl{K}}` | +0.48 | +0.55 | +0.06* | -0.17* |
| `\joint` | `\Ax{\joint{xy}}` | +0.71 | +0.71 | +0.01 | -0.28* |
| `\tilde` | `\actsymb{\tilde{A}}{\termxn}` | +0.89 | +0.90 | +0.00 | -0.03 |
| `\bar` | `\actsymb[t]{\bar{k}}{x}` | +0.85 | +0.83 | -0.02 | -0.01 |
| `\group` | `\Vx[t]{\itop{\group{xy}}:\angln}` | +0.89 | +0.89 | -0.01 | -0.28* |
| `\ax**` | `\ax**{x}[(m)]` | +1.03 | +1.02 | -0.01 | -0.45* |
| `\aringx` (ring) | `\aringx{x}[(m)]` | +1.03 | +1.02 | -0.01 | -0.45* |
| `\actsymb` | `\actsymb[n][2]{A}{x}[(m)]` | +0.88 | +1.02 | +0.14* | -0.25* |
| `\paidup*[k][h]` | `\paidup*[k][h]{\Ax*{x}}` | +0.87 | +1.02 | +0.15* | -0.18* |

`\Bx` has no typeset example anywhere in the manual (it appears only in prose, as an example of
defining a shortcut), so it has no crop; it is `\@actinssc{B}`, the same macro as `\Ax`.

## Reading the remaining numbers

- **`*` on Δbottom.** The PDF crop keeps a 1.6 em band, and the row below can leave its ascender
  inside that band; the browser shot has no neighbour. Those numbers are the neighbour's ink, not
  the symbol's.
- **`*` on Δtop for `\nthtop`, `\angl`, `\actsymb`.** Their rows sit in body displays, where the
  `\nthtop`/`\angl`/`(m)` output shares a `<line>` element with code that is set on a different
  baseline; the PDF baseline taken from that element is 0.13–0.14 em low. Verified against the text
  layer instead: the superscript rise is 0.54 em (pp. 5 and 14), the precedence baseline 0.39 em
  above the principal (p. 12), and the stroke foot 0.34 em below the baseline (six rows) — all of
  which the browser now matches.
- **The ascender angle has no PDF pair.** Every angle the manual sets encloses a capital
  (`\angl{K}`, `\angl{T}`, `\angl{K + 1}`), and `actuarialangle` measures the box it is handed, so
  no crop in the sheet shows the rule over an ascender. That case is checked against the face's own
  ink instead: `--act-asc` is the rendered height of `k`, and the rule's underside clears the `k` by
  0.12 em without the crop being involved.
- **`\Dx`, `\Lx`.** Their glyph widths differ from Palladio's calligraphic letters (`\Lx` 0.11 em
  narrower, `\Dx` 0.10 em wider, now that the row's footnote dagger is cropped away); the layout —
  scripts, status, bar — matches, and their tops now agree to 0.03 em.
- **`\paidup*[k][h]`** has the same 0.15 em Δtop for the same reason: the PDF sets that `h` 0.37 em up
  because Palladio's script `k` reaches only about 0.45 em, while DejaVu's reaches 0.50 em, so the
  clearance the corner needs is 0.54 em. Both put the `h` just above the `k`; the absolute height
  follows the face, as with every other rule anchored to measured metrics.
- **`\aringx`, `\ax`, `\px`, `\qx`, `\sx`, `\endow*`** differ in Δtop by 0.06 em because the
  browser's x-height is 0.535 em against Palladio's 0.43 em: every rule and accent here hangs off the
  measured x-height, which is the point of `--act-xh`, so the absolute height legitimately differs
  while the clearance stays the same.
- **Widths** are not compared as deltas: the reference is Palladio Italic and the browser is
  whatever sans the page uses. Two width defects were fixed and read in the sheet: `\twoletsymb`'s
  two bars no longer merge into one rule, and `\group`'s roof no longer overhangs its letters. After
  the trim that row is 2.56 em wide against the PDF's 2.71 (Δw −0.15, from −0.04); what remains is
  the sans `x` and `y`, which are wider than Palladio's italic.

## Reproducing

The scripts are not part of the package (Playwright is not a dependency, and the reference crops are
CTAN material). They live outside the repository and need `pdftoppm`, `mutool`, `Pillow`, `numpy`
and Playwright:

```bash
mutool draw -F stext -o /tmp/actest/p6/f%d.xml refs/actuarialsymbol.pdf 1-37
python3 extract.py      # crop each construct at its em, record its baseline
npm run build && node capture.mjs   # browser render at 200px em, same constructs
python3 analyze.py      # metrics.json + compare.png
                        # committed as test/visual/screenshots/pdf-deltas.png, scaled to 0.62
```
