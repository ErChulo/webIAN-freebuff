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

The sheet carries 52 rows: the 48 measured against the manual above, and four measured against a
**local typeset** — `\anglk`, `\ax{\angl{k}}`, `\nthbottom{1}{z}` and `\nthbottom{1}{\angl{n}}` —
because the manual sets the angle over `K` and `T` but never over an ascender, hangs a lower index
under `y` and `z` together, never under a flat letter alone, and never under a status that is not a
letter. `extract.py` skips a row whose `refsource` is not `pdf`;
`make-ref.py` cuts its crop out of `angle-tail.tex` at the same em, band and padding as the manual's
crops; `analyze.py` then measures and draws it like any other row. The path itself is checked against
a construct the manual does have: the typeset's `\ax{\angl{K}}` crops to top +0.486 em and foot
+0.493 em against the manual crop's 0.484 and 0.484, so `make-ref.py --check` passes at 0.02 em
before either row is trusted.

What the four say, reference → browser: `\anglk` +0.89 → +0.94 top and +0.26 → +0.26 bottom (Δ +0.05 /
−0.00, width +0.21 em because DejaVu's `k` is wider than Palladio's); `\ax{\angl{k}}` +0.49 → +0.55 top
and +0.52 → +0.51 bottom (Δ +0.06 / −0.01); `\nthbottom{1}{z}` +0.91 → +0.88 top and +0.84 → +0.77
bottom (Δ −0.03 / −0.08); `\nthbottom{1}{\angl{n}}` +0.71 → +0.72 top and 1.03 → 0.95 bottom
(Δ +0.00 / −0.08). The second row witnesses the ascender drop: with the enclosed letter left at
status height its bottom would read −0.20 em instead of −0.01. The third witnesses the lower index's
descender rule: hung at the depth the manual reserves for a number under a descender it read +0.19 em
at the bottom, and it reads −0.08 since the tucks were raised 0.15 em (the step recorded under the
starred paragraph below). The fourth witnesses the same rule's
floor on a status that is not a letter: the number read −0.18 em before the angle's stroke tail was
added, because the canvas probe measures the enclosed `n` and the tail is the status box's depth.

**They are a regression witness, not independent evidence.** The typeset is where the 0.26 em tail and
the 0.334 em drop in the stylesheet came from, so a row measured against it can catch a layout
mistake — an inline angle taking a status drop, a bracket in the wrong place, a rule that no longer
clears the letter — but it cannot confirm the constants themselves, and the −0.01 em it leaves on the
bottom is the Pazo-against-Computer-Modern difference the capital row has too. The manual's 48 rows
remain the only independent comparison, which is why these four sit outside the tables below.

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
| `\group{xy}` rule | the bar hugs the letters: measured on the PDF, it runs 0.15 script-em past the leftmost ink and 0.08 past the right, with the legs hanging from its ends | the bar sat 0.18em wider than its box on each side, and the legs started inside it, so it read as a long rule with two ticks | `.roof` padding is 0.10em plus `--act-roof-reserve` (`0.34ex + half a stroke`, the reach of a rotated leg), and the rule and its legs are inset by that reserve, so the bar ends where its legs begin and the splayed foot stays inside the element's box |
| upper-right script stacked on a lower-right script | the superscript is lifted clear of the subscript (TeXbook appendix G, rule 18): `(m)`'s baseline sits **0.54 em** above the principal's, measured on pp. 5 and 14 | every superscript used 0.36 em, so `(m)` overlapped the status and sat 0.18 em too low | `.scripts.stacked` raises the upper script of a corner that holds both to 0.54 em |
| precedence numbers (`\nthtop`, `\itop`, `\firsttop`, `\term`, `\pureendow`) | the number is set in the same `\scriptstyle` as the status, and its baseline is 0.39 em above the principal's | the number was shrunk again to 0.72 of the script size and hung too low over the status | `.preced-num` is `--act-preced-scale` (0.75) of the status size, a deliberate step below it, and the tuck is re-derived for the smaller digit (0.01 em below the wrap top, against 0.19 em at script size) |
| `\ImA`, `\DmA` `(m)` index | raised above the first letter, `(I(m)Ā)` | the index sat on the baseline at nearly full size: the pair is a flex row, where `vertical-align` has no effect | `.twolet-sup` is lifted with `position: relative; top:` |
| tail of the angle over an ascender (`.angl.asc`) | the tail is the depth of a `\mathstrut` in the angle's own math style — `actuarialangle.sty` sets `\setbox\z@\hbox{$#1\mathstrut$}` and draws `\vrule … \@depth\dp\z@` — so it does not depend on the letter it encloses: a local typeset measures 0.261 em of the style em for `n`, `k` and `K` alike | the ascender case fell back on the x-height tail because it had no rule of its own, so the value held by accident | `.angl.asc::after` states the measured tail (0.26 em of the style em, 0.177 em of the text em) instead of leaving the case to inheritance. The manual never sets an angle over an ascender, so the reference is a local typeset, [`tools/pdf-deltas/angle-tail.tex`](../tools/pdf-deltas/angle-tail.tex), checked against the manual's own `\angl{n}` and `\angl{K}` before its number was used |
| `\paidup*[k][h]{…}` | `h` above `k` on the prefix letter: `_k^h W(Ā x)` | the two left scripts were set inside the parentheses and on one baseline, so only `k` read: the prefix cell took its `stacked` class from the *upper-right* script, which a prefix never has | the prefix cell is stacked when it carries both left scripts, lifted by the 0.54 em the status corner uses |
| enclosed baseline of an ascender angle (`.angl.asc`) | the package puts the enclosed `k` — and `d`, `b`, `h`, `l`, measured alike — 0.334 em below the principal's baseline, where an enclosed `n` sits at 0.155 em, and hangs the same stroke from each | the ascender angle rode at status height, 0.15 em down, so the enclosed letter and its rule sat 0.184 em high and the foot stopped 0.198 em short of the typeset (0.327 em against 0.525) | `.script .angl.asc` drops the enclosed letter by the difference, `top: calc((0.334 - var(--act-status-drop)) / var(--act-script-scale) * 1em)`, against the local typeset because the manual sets no ascender angle; the drop belongs to a status, so an inline `\anglk` keeps the line it is set on |
| right stroke of the angle | its foot sits 0.19em below an x-height enclosure and 0.33em below a capital (measured on p9 and p14), from one stroke length: the package hangs it from a mathstrut, so what changes under a capital is the enclosed baseline | a fixed 0.235em in the script em, so the foot stopped 0.15em short on an enclosed capital | `.angl::after` states the package's single tail, 0.26em of the angle's own style em, and `.angl.cap` drops the enclosed letter by the foot it used to gain instead of lengthening the stroke |
| `\paidup*[k][h]` prescript corner | the `h` sits 0.36em above the principal's baseline and the `k` 0.335em below it, 0.70em apart (p11) | both hung at status height, so the pair rode 0.18em high and its `k` 0.18em short | `.prefix-cell .scripts.stacked` drops the pair by the distance between the script rise and the stacked gap |
| precedence number sitting on an angle (`\pureendowxn`) | the `1` clears the bracket box, 0.054em higher than it clears plain text | the index kept the plain-text lift and sat 0.054em low over the angle | `.preced-wrap:has(> .angl) > .preced-num:first-child` lifts it, leaving the `x` case on the old offset |
| `\pkg{…}` | `\textsf{…}` | unsupported, printed in red | `\pkg` renders in a sans face |
| ring accent (`\aringx`, `\eringx`) | a small circle centred over the letter | the `°` glyph, whose ink sits high and off-centre in the face | the ring is drawn (bordered circle) and anchored like the other accents |
| bar/tilde over a capital | 0.055 em above the capital, not 0.095/0.125 | 0.04–0.05 em too high | cap offsets retuned |

### The angle's tail is one number

`.angl.cap`'s 0.33 em is not a second tail. `actuarialangle.sty` draws the stroke from a
`\mathstrut` in the angle's own math style, so the package has exactly one tail — 0.26 em of that
style's em — for every enclosure, and a local typeset measures it as 0.261 em for `\angl{n}`,
`\angl{k}` and `\angl{K}` alike (`tools/pdf-deltas/measure-angle.py`). What grows under a capital is
the enclosed baseline: TeX sets the enclosed `K` 0.307 em below the principal's baseline and the
enclosed `n` 0.155 em, then hangs the same stroke from each.

The stylesheet follows the package rather than fitting the two feet separately: one tail of 0.26 em
of the angle's own style em for `.angl`, `.angl.asc` and `.angl.cap` — 0.177 em of the text em at
the 0.68 script scale — and the capital's difference in the drop, where `.angl.cap` adds 0.153 em to
the 0.15 em every status sits at. That puts the enclosed `K` 0.303 em below the principal's baseline
against the package's 0.307, under the same stroke as every other enclosure, and the two feet the PDF
shows (0.19 em under `\angl{n}`, 0.33 under `\angl{K}`) still come out: they are the same stroke
hanging from two different baselines. That one length is stated once, as `--act-angle-tail` on the
symbol, and the rules that draw the stroke and the element both read it — the element needs it to
tuck a precedence number under an angle — so the drawn foot and the tuck cannot part.

That tie is measured, not read off the source. At a 200 px em (a 136 px script em), a page rule of
`act-math { --act-angle-tail: 0.46em }` lengthens the `::after` used height from 133.27 to 160.45 px
and moves the number under `\angl{n}` from 181.91 to 209.09 px below the angle's box top: both
+27.19 px, the 0.20 em the rule adds. An inline `0.66em` moves both by 54.39 px, and a `40px` tail
moves them by 4.64 and 4.63 px, so the px path reads the same length. Two limits the same run
showed: a value on `:root` does not reach the angle (a declaration on the symbol beats an inherited
one) and moves neither, and a change applied after the symbol has rendered moves the stroke at once
but leaves the tuck at its old 0.6667 em until the next render, when it reads 0.9333 em.

Measured, it moves the foot of the fourteen x-height angle rows 0.015 em up and leaves the capital's
row where it was (top +0.061, bottom −0.004 em), so no top moves, nothing crosses the 0.05 em line,
and the only picture that changed is the capital's own — which is why the sheet was regenerated.
Those 0.015 em are the reason the angle rows read −0.01 to −0.04 in `Δbottom` in the table below
instead of ±0.00: the browser's stroke is the package's, measured in the browser's own tie, and no
longer stretched to cover a baseline it was not dropping.

An ascender's enclosed baseline is a class value too, not the letter's: the typeset puts `k`, `d`,
`b`, `h` and `l` at 0.334 em below the principal's baseline, every one of them, against 0.155 em for
an x-height letter. A status only sits 0.15 em down, so `.script .angl.asc` drops the enclosed
ascender the remaining 0.184 em and the same stroke hangs from it. The drop is a property of a
scripted angle: an inline `\anglk` sits on the line it is set on, and the sheet's new `\anglk` row
measures that case — the browser's foot comes back at 0.26 em against the typeset's 0.261.

## Script marks set a step down

The manual sets a precedence number with `\mathpalette`, i.e. in the same `\scriptstyle` as the
status under it, and sets the payment frequency `[(m)]` one style below its corner. The browser keeps
that relation but pushes both a further step down, because at the manual's sizes the number reads as
a second letter and the frequency as part of the status:

- `--act-preced-scale: 0.75` — a precedence number is 0.75 of the status it sits on, upper and lower
  indices alike (`\nthtop`, `\nthbottom`, the `\firsttop` family, `\itop`, and the `1` that `\term`
  and `\pureendow` insert).
- `--act-freq-scale: 0.85` — the `(m)` is 0.85 of the corner script that holds it, including the
  `(m)` that `.twolet-sup` raises over `\ImA` and `\DmA`.

Measured, the index loses about 0.155 em of ink height against the typeset's, so a display whose
tallest ink is the index drops with it if the old tuck is kept: at 0.75 with the script-size tuck the
six index rows read −0.10 to −0.15 em and crowded the angle in the pure-endowment rows. The tuck is
re-derived for the smaller digit — 0.01 em below the wrap top, against 0.19 em at script size, and
0.28 em of lift when the wrap holds the angle. That lift is one number for both shapes: measured at a
200 px em, `\actsymb{A}{x:\nthtop{1}{\angln}}` (the angle nested in the status span) and
`\pureendowxn` (the angle as the wrap's own child) lay out the same box — 0.68 em tall, its top
0.45 em above the baseline, the angle at 0.34 to −0.15 em — so the second constant the direct child
used to carry (0.229 em) was not a second geometry, just 0.02 em low on `\pureendowxn`, and it is
gone. With those, the seven rows come back inside 0.03 em of the typeset (`\term` −0.02,
`\termxn` −0.01, `\nthtop` −0.01, `\nthtopangle` 0.00, `\group` −0.02,
`\pureendow` +0.01, `\pureendowxn` 0.00 in Δtop; Δbottom −0.01 to −0.04) and leave the over-0.05
table, with `\DA` — whose status carries the index — leaving with them: the mark is smaller than the
PDF's, its place is the PDF's.

The lower index has a row of its own now, and it was hanging too high: `\nthbottom`'s manual
display sets it 1.04 em below the principal's baseline, and with the rule back at `top: 100%` the
browser puts it at 0.68 em. Both are measured — the second by re-running the pipeline on the
untucked rule — and the 0.36 host em between them is what the manual's rule carries, as 0.70 em of
the index's own font (0.51 of the principal's). The 0.60 em this row read before the browser's
window was widened was that window's cut, not a placement. With the tuck, the row read Δtop −0.02,
Δbottom 0.00; it then read −0.07 at the bottom when the run of two lower numbers was set level (the
paragraph after the next one), and −0.15 after the 0.15 em step described below it.

The 0.20 em stagger between the manual's two numbers is the descender of the letter above, not a
rule of its own: they sit 0.206 em apart and the italic `y`'s ink depth is 0.207 em, because
`\nthbottom` hangs each number a constant `\nthbottomsep` (0.18 em, p33) below the status's box,
and `y`'s box carries that depth where `z`'s does not. The manual says so twice over — p7's starred
display, `\nthbottom*` with the same two letters, is level at 0.965 em — so the command, not the
letters, sets the depth. The library sets the tuck from each status's measured descent: the manual's
0.32 em of the index's font under a flat letter and 0.70 em under a descending one, each 0.15 em
higher here (0.17 and 0.55 em) because at display sizes a lone index read too far from the status it
marks — 3 px at the 39 px preview of the demo, where `q`'s `2` stood 21 px below the baseline. The
typeset row under `z` is what checks the first half: it read +0.19 em at the bottom before the split
and −0.08 after the step.
The arithmetic behind those two values — the split at the 0.1 em floor, the starred wrap's skip
and the angle's tail — is `src/lower-tuck.js`, unit-tested in `test/lower-tuck.test.js`, so CI
covers it and not only this pipeline.

A plain run of two or more lower numbers now takes the starred tuck, so the 0.206 em stagger above
survives only for a lone number under its status. The reason is the one this document has measured
all along: the manual's own pair is level at 0.965 em in the starred display, and the plain form's
stagger is a property of `\nthbottomsep` under two different letters, not of the letters' order. At
display sizes the stagger reads as numbers under the wrong letters — `1` hanging 0.075 em below `2`
looks like a mis-ordering rather than a typographic nicety — so a run of two or more bottoms takes
the starred tuck. The stylesheet's one `.aligned` rule picks the run itself, from where the wraps
sit: a lower number is the wrap's last child (a top one is its first), so a wrap with another such
wrap in the same parent is in a run, and the rule names the first member (one with a lower wrap
after it) and the rest (ones with a lower wrap before them), because `:has()` cannot look backwards
and cannot nest. The measured row for the plain form is the one below, which has two bottoms: it
moves from the 1.04 / 0.84 pair to 0.89 / 0.89 and reads Δbottom −0.15, because the manual's plain
display is the staggered one and this row is now set to the level the manual's starred display
shows. That is a recorded design step, not a drift; a lone lower number — every other measured row —
is untouched. Because the run's tuck is a constant the stylesheet states, a page that renders the
markup without scripting (SSR, or scripting off) sets the level row on its first paint; only a lone
number waits for the element and shows the 0.55 em fallback until it measures.

The starred form has a measured row of its own, because it is the manual's other half of that
evidence: `\nthbottom*` leaves one `\nthbottomskip` (0.82 em, p33) instead of a `\nthbottomsep` under
each status, so its numbers bottom-align. p7's starred display reads 0.960 em at the bottom in its
crop, against the plain display's 1.04 under `y` and 0.84 under `z`, and the browser puts both of its
numbers at 0.89 (Δ −0.07, Δtop −0.02): one tuck of 0.41 em of the index's font. The manual's 0.56 em
is what would reach its 0.965 (0.965 − 0.68 = 0.285 host em, 0.56 of the index's 0.51-em font), and
the rule carries that less the same 0.15 em step the two plain tucks take, so the level row keeps its
place between a lone number under a flat status and one under a descender. A starred wrap is not
measured at all, since the command, not the status, sets the depth. The shortcuts are the same command in the dtx — `\firstbottom` is
`\@ifstar{\@varnthbottom{1}}{\@nthbottom{1}}` — so `\firstbottom*`, `\secondbottom*` and
`\thirdbottom*` are measured here too, and so are their `\let` aliases `\ibottom*`, `\iibottom*`
and `\iiibottom*`: identical markup to `\nthbottom*` with the number fixed, which the parser's
goldens pin.

A lower number under an angle is where the descent measurement's floor meets its limit. The manual
hangs the number from the status's box, and an angle's box is as deep as its stroke: 0.26 em of the
angle's own script em, measured on the local typeset, where the number sits 0.19 em below one under a
bare `n`. The canvas probe measures only the enclosed letter, whose `n` does not descend, so the
typeset row under `\angl{n}` read −0.18 em at the bottom until the tail was added where it reaches
past the letters' depth; it now reads +0.00 / −0.01. An `\angl{y}` gains nothing from that rule,
because its `y` is already deeper than the tail.

The frequency rows still displace the top because the `(m)` was their tallest ink: `\ax**` and
`\aringx` (ring) −0.10. In `\DmA` and `\ImA` the `(m)` rides inside the parenthesis, so the
parenthesis sets the row's top (−0.12), and `.twolet-sup` divides its lift by both scales so the mark
stays on its superscript baseline.

## Measured deltas after the fixes

`top` is the tallest ink above the baseline, `bottom` the lowest below it, both in em; `Δ` is the
browser minus the PDF. A width delta is glyph shape: DejaVu Sans is wider than Palladio Italic, and
the calligraphic letters come from whichever math face the platform ships.

| construct | example | PDF top | browser top | Δtop | Δbottom |
| --- | --- | --- | --- | --- | --- |
| `\aringx` | `\aringx{x:\angln}` | +0.73 | +0.85 | +0.13 | −0.01 |
| `\Ax` | `\Ax{x:\angln}` | +0.70 | +0.71 | +0.02 | −0.02 |
| `\ax` | `\ax{x:\angln}` | +0.49 | +0.55 | +0.06 | −0.01 |
| `\dx` | `\dx[n]{x}` | +0.74 | +0.76 | +0.02 | −0.01 |
| `\Dx` | `\Dx[n]{x}` | +0.72 | +0.72 | 0.00 | −0.01 |
| `\Ex` | `\Ex[n]{x}` | +0.70 | +0.71 | +0.02 | −0.01 |
| `\lx` | `\lx{x}` | +0.71 | +0.70 | 0.00 | −0.01 |
| `\Lx` | `\Lx{x}` | +0.72 | +0.69 | −0.03 | −0.01 |
| `\px` | `\px[t]{x}` | +0.48 | +0.55 | +0.06 | −0.04 |
| `\qx` | `\qx[t]{x}` | +0.49 | +0.55 | +0.06 | −0.03 |
| `\sx` | `\sx{x:\angln}` | +0.48 | +0.55 | +0.06 | −0.02 |
| `\Px` | `\Px[h]{x}` | +0.69 | +0.71 | +0.02 | −0.05 |
| `\Vx` | `\Vx[k]{x}` | +0.70 | +0.71 | +0.02 | −0.04 |
| `\Wx` | `\Wx[k]{x}` | +0.70 | +0.71 | +0.01 | −0.05 |
| `\premium` | `\premium[t]{\Ax*{x}}` | +0.80 | +0.83 | +0.04 | −0.10 |
| `\reserve` | `\reserve[t]{\ax**{x}}` | +0.74 | +0.71 | −0.03 | −0.10 |
| `\paidup` | `\paidup[k]{\Ax*{x}}` | +0.80 | +0.83 | +0.04 | −0.10 |
| `\term` | `\Ax{\term{x}{n}}` | +0.89 | +0.88 | −0.02 | −0.01 |
| `\termxn` | `\Ax{\termxn}` | +0.89 | +0.88 | −0.01 | −0.02 |
| `\pureendow` | `\Ax{\pureendow{x}{n}}` | +1.01 | +1.02 | +0.01 | −0.01 |
| `\pureendowxn` | `\Ax{\pureendowxn}` | +1.02 | +1.02 | 0.00 | −0.02 |
| `\endow` | `\ax**{\endow{x}{n}}` | +0.65 | +0.71 | +0.06 | −0.01 |
| `\endowxn` | `\ax**{\endowxn}` | +0.66 | +0.71 | +0.06 | −0.02 |
| `\joint` | `\Ax*{\joint{xy}z}` | +0.83 | +0.83 | +0.01 | −0.05 |
| `\DA` | `\DA{\termxn}` | +0.86 | +0.88 | +0.02 | −0.01 |
| `\Da` | `\Da{x}` | +0.75 | +0.71 | −0.04 | −0.09 |
| `\DbA` | `\DbA{x}` | +0.79 | +0.83 | +0.05 | −0.10 |
| `\DmA` | `\DmA{x}` | +0.89 | +0.78 | −0.12 | −0.10 |
| `\Ds` | `\Ds{x}` | +0.75 | +0.71 | −0.03 | −0.10 |
| `\IA` | `\IA{x}` | +0.75 | +0.71 | −0.03 | −0.10 |
| `\Ia` | `\Ia{x}` | +0.75 | +0.71 | −0.04 | −0.09 |
| `\IbA` | `\IbA{x}` | +0.79 | +0.83 | +0.05 | −0.10 |
| `\ImA` | `\ImA{x}` | +0.89 | +0.78 | −0.12 | −0.10 |
| `\Is` | `\Is{x}` | +0.75 | +0.71 | −0.03 | −0.10 |
| `\twoletsymb` | `\twoletsymb{\bar{D}}{\bar{A}}` | +0.79 | +0.83 | +0.04 | −0.09 |
| `\nthtop` | `\actsymb{A}{\nthtop{1}{x}:\angln}` | +0.89 | +0.88 | −0.01 | −0.02 |
| `\nthtop` | `\actsymb{A}{x:\nthtop{1}{\angln}}` | +1.02 | +1.02 | 0.00 | −0.02 |
| `\nthbottom` | `\actsymb{A}{\nthtop{3}{x}\nthbottom{1}{y}\nthbottom{2}{z}}` | +0.90 | +0.88 | −0.02 | −0.15 |
| `\nthbottom*` | `\actsymb{A}{\nthtop{3}{x}\nthbottom*{1}{y}\nthbottom*{2}{z}}` | +0.90 | +0.88 | −0.02 | −0.07 |
| `\angl` | `\ax{\angl{K}}` | +0.48 | +0.55 | +0.06 | 0.00 |
| `\joint` | `\Ax{\joint{xy}}` | +0.71 | +0.71 | +0.01 | −0.05 |
| `\tilde` | `\actsymb{\tilde{A}}{\termxn}` | +0.89 | +0.90 | 0.00 | −0.02 |
| `\bar` | `\actsymb[t]{\bar{k}}{x}` | +0.85 | +0.83 | −0.02 | −0.01 |
| `\group` | `\Vx[t]{\itop{\group{xy}}:\angln}` | +0.89 | +0.88 | −0.02 | −0.04 |
| `\ax**` | `\ax**{x}[(m)]` | +1.05 | +0.95 | −0.10 | −0.03 |
| `\aringx` (ring) | `\aringx{x}[(m)]` | +1.05 | +0.95 | −0.10 | −0.03 |
| `\actsymb` | `\actsymb[n][2]{A}{x}[(m)]` | +1.06 | +1.02 | −0.04 | −0.04 |
| `\paidup*[k][h]` | `\paidup*[k][h]{\Ax*{x}}` | +0.87 | +0.88 | +0.01 | −0.01 |
`\Bx` has no typeset example anywhere in the manual (it appears only in prose, as an example of
defining a shortcut), so it has no crop; it is `\@actinssc{B}`, the same macro as `\Ax`.

## Rows that keep a delta over 0.05 em

The rule for this sheet is that a row which keeps a real delta over 0.05 em is recorded rather than
tuned away. The line is drawn on the unrounded deltas, and the table above rounds to 0.01, so a row
printed there as `0.05` can fall either side: `\DbA` and `\IbA` (+0.046 top) and `\DmA` and `\ImA` are listed for the `(m)` mark they raise, `\group` for its precedence index, while
`\Px` (−0.049), `\Wx` (−0.050) and both `\joint` rows (under 0.05 in top and bottom) are not.

**Face metric** means the same ink in the same place, whose absolute size follows the typeface: the
browser's x-height is 0.535 em against Palladio's 0.43, and its parenthesis descends 0.16 em against
Palladio's 0.26. The rules that hang off those metrics are correct by construction — the clearance is
the same, the absolute height is not — so the row is recorded, not retuned.

**Design step** means the size is ours, not the typeset's. The payment frequency `(m)` is set at
0.85 of its corner script and the precedence numbers at 0.75 of their status (`--act-freq-scale`,
`--act-preced-scale`). Where a smaller mark would drag the display's top down with it, the placement
is re-derived rather than left on a constant that was measured for the old size: the precedence tuck
was rebuilt for the smaller digit, so those rows stay within 0.02 em and are not listed here. The
frequency rows do move, and that displacement is recorded, not retuned — shrinking the mark is the
point, not a regression away from it. The same reading covers the lower indices: a run of two or
more of them is set level at the starred tuck, since a stagger of 0.07 em reads as numbers under the
wrong letters at display sizes, and the level pair is what the manual's own starred display shows.
The same author's step then moved every lower tuck 0.15 em toward its status, lone numbers and runs
alike, because at display sizes a lone index read too far from the letter it marks; that is the one
place here where the size is the author's rather than the manual's, and it is why every row with a
lower index now reads short at the bottom.

Most rows here are face metrics; the frequency rows are the design step above, and `\DmA` and
`\ImA` carry both a face metric and the `(m)` step. The three rows that were open in the last round were defects, not
metrics, and are fixed in the table above: the angle has the package's one tail with the capital's
difference in the enclosed baseline, the prefix's stacked corner hangs where the PDF puts it, and the
precedence number clears the bracket it sits on.

| construct | example | Δtop | Δbottom | PDF → browser | cause | status |
| --- | --- | --- | --- | --- | --- | --- |
| `\aringx` | `\aringx{x:\angln}` | +0.13 | −0.01 | 0.73 → 0.85 top, 0.34 → 0.33 bottom | x-height 0.43 → 0.535 em, plus the ring radius on the same anchor | face metric |
| `\ax` | `\ax{x:\angln}` | +0.06 | −0.01 | 0.49 → 0.55 top, 0.34 → 0.33 bottom | the `(m)` frequency is a deliberate step below its corner script (`--act-freq-scale`) | design step |
| `\px` | `\px[t]{x}` | +0.06 | −0.04 | 0.48 → 0.55 top, 0.28 → 0.24 bottom | x-height 0.43 → 0.535 em; bar and angle ride `--act-xh` | face metric |
| `\qx` | `\qx[t]{x}` | +0.06 | −0.03 | 0.49 → 0.55 top, 0.27 → 0.24 bottom | x-height 0.43 → 0.535 em; bar and angle ride `--act-xh` | face metric |
| `\sx` | `\sx{x:\angln}` | +0.06 | −0.02 | 0.48 → 0.55 top, 0.34 → 0.33 bottom | x-height 0.43 → 0.535 em; bar and angle ride `--act-xh` | face metric |
| `\premium` | `\premium[t]{\Ax*{x}}` | +0.04 | −0.10 | 0.80 → 0.83 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.04 | face metric |
| `\reserve` | `\reserve[t]{\ax**{x}}` | −0.03 | −0.10 | 0.74 → 0.71 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.03 | face metric |
| `\paidup` | `\paidup[k]{\Ax*{x}}` | +0.04 | −0.10 | 0.80 → 0.83 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.04 | face metric |
| `\endow` | `\ax**{\endow{x}{n}}` | +0.06 | −0.01 | 0.65 → 0.71 top, 0.34 → 0.33 bottom | x-height 0.43 → 0.535 em; bar and angle ride `--act-xh` | face metric |
| `\endowxn` | `\ax**{\endowxn}` | +0.06 | −0.02 | 0.66 → 0.71 top, 0.34 → 0.33 bottom | x-height 0.43 → 0.535 em; bar and angle ride `--act-xh` | face metric |
| `\Da` | `\Da{x}` | −0.04 | −0.09 | 0.75 → 0.71 top, 0.25 → 0.16 bottom | parenthesis depth 0.25 → 0.16 em; tops agree to 0.04 | face metric |
| `\DbA` | `\DbA{x}` | +0.05 | −0.10 | 0.79 → 0.83 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.05 | face metric |
| `\DmA` | `\DmA{x}` | −0.12 | −0.10 | 0.89 → 0.78 top, 0.26 → 0.16 bottom | the `(m)` now rides inside the parenthesis, so that sets the top: 0.89 → 0.78 em, depth 0.26 → 0.16 em | face metric |
| `\Ds` | `\Ds{x}` | −0.03 | −0.10 | 0.75 → 0.71 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.03 | face metric |
| `\IA` | `\IA{x}` | −0.03 | −0.10 | 0.75 → 0.71 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.03 | face metric |
| `\Ia` | `\Ia{x}` | −0.04 | −0.09 | 0.75 → 0.71 top, 0.25 → 0.16 bottom | parenthesis depth 0.25 → 0.16 em; tops agree to 0.04 | face metric |
| `\IbA` | `\IbA{x}` | +0.05 | −0.10 | 0.79 → 0.83 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.05 | face metric |
| `\ImA` | `\ImA{x}` | −0.12 | −0.10 | 0.89 → 0.78 top, 0.26 → 0.16 bottom | the `(m)` now rides inside the parenthesis, so that sets the top: 0.89 → 0.78 em, depth 0.26 → 0.16 em | face metric |
| `\Is` | `\Is{x}` | −0.03 | −0.10 | 0.75 → 0.71 top, 0.26 → 0.16 bottom | parenthesis depth 0.26 → 0.16 em; tops agree to 0.03 | face metric |
| `\twoletsymb` | `\twoletsymb{\bar{D}}{\bar{A}}` | +0.04 | −0.09 | 0.79 → 0.83 top, 0.25 → 0.16 bottom | parenthesis depth 0.25 → 0.16 em; tops agree to 0.04 | face metric |
| `\nthbottom` | `\actsymb{A}{\nthtop{3}{x}\nthbottom{1}{y}\nthbottom{2}{z}}` | −0.02 | −0.15 | 0.90 → 0.88 top, 1.04 → 0.89 bottom | a run of two or more lower numbers is set level at the starred tuck, which is p7's own level display, where the manual's plain display is staggered by `y`'s descender; both tucks then rose 0.15 em at the author's request | design step |
| `\nthbottom*` | `\actsymb{A}{\nthtop{3}{x}\nthbottom*{1}{y}\nthbottom*{2}{z}}` | −0.02 | −0.07 | 0.90 → 0.88 top, 0.96 → 0.89 bottom | the level row's one tuck sits 0.15 em higher than p7's starred display at the author's request (3 px at the display size they read it at) | design step |
| `\angl` | `\ax{\angl{K}}` | +0.06 | 0.00 | 0.48 → 0.55 top, 0.48 → 0.48 bottom | the top is the principal `a`'s x-height (0.484 → 0.545 em); the stroke foot is fixed | face metric |
| `\ax**` | `\ax**{x}[(m)]` | −0.10 | −0.03 | 1.05 → 0.95 top, 0.18 → 0.15 bottom | the `(m)` frequency is a deliberate step below its corner script (`--act-freq-scale`) | design step |
| `\aringx` (ring) | `\aringx{x}[(m)]` | −0.10 | −0.03 | 1.05 → 0.95 top, 0.18 → 0.15 bottom | the `(m)` frequency is a deliberate step below its corner script (`--act-freq-scale`) | design step |

## Reading the remaining numbers

`top` and `bottom` are now the symbol's own ink on both sides: the reference crop is taken on the
baseline the symbol is set on, its neighbours and the table rules are removed, and the browser shot
has no neighbour to remove. The rows that pass the 0.05 em line are in the table just above; what is
left here is under it. The angle's foot and the prefix's stacked corner, which used to be argued in
this section, are now measured against the PDF and fixed.

- **`\Dx`, `\Lx`.** Their glyph widths differ from Palladio's calligraphic letters (`\Lx` 0.11 em
  narrower, `\Dx` 0.10 em wider); the layout — scripts, status, bar — matches, and their tops agree
  to 0.03 em.
- **Widths** are not compared as deltas: the reference is Palladio Italic and the browser is
  whatever sans the page uses. Two width defects were fixed and read in the sheet: `\twoletsymb`'s
  two bars no longer merge into one rule, and `\group`'s roof no longer overhangs its letters. After
  the trim that row is 2.56 em wide against the PDF's 2.71 (Δw −0.15, from −0.04); what remains is
  the sans `x` and `y`, which are wider than Palladio's italic.
- **`\nthbottom`.** Its row in the manual is a two-line display whose sample sits below both code
  lines rather than beside the first, so it does not sit on the code text's baseline either:
  `extract.py` takes the principal-size baseline nearest the code's when no principal glyph stands
  on it. Measured, the lower indices reach 1.04 em below that baseline where `top: 100%` left them
  at 0.68, and the 0.36 host em between those two is what the manual's rule carries, derived as
  0.70 em of the index's own font (0.51 of the principal's). The row's own `bottom` and `foreign`
  (1.35, 1.3) keep them inside the crop and in the window the browser is measured over. With the tuck
  the row read Δtop −0.02, Δbottom 0.00 (it was 0.00 while the pair was staggered), −0.07 once the run
  was set level, and −0.15 after the 0.15 em step. The manual sets the two
  of them 0.206 em apart because `y`
  descends and `z` does not, so the tuck is 0.70 em of the index's font under a descender and
  0.32 em under a flat letter (0.55 and 0.17 here, after the step), chosen from the status the element
  measures — but only for a lone
  number: this row has two, and a run of two or more bottoms is set level at the starred tuck
  (0.89 em) so it reads as a row of indices rather than a stagger. The starred example on
  the same page starts with the same code line, so its row keys on the second one
  (`\nthbottom*{1}{y}\nthbottom*{2}{z}}`); the row under `\angl{n}` is a typeset witness, because the
  manual never hangs a lower index under anything but `y` and `z`.
- **`\nthtop*`.** The star is a skip, not a placement: it leaves `\nthtopskip` (0.64 em, p33) instead
  of `\nthtopsep`, so numbers stay level over a status that carries a horizontal rule. The browser's
  top number already hangs from the wrap's own top edge — `bottom: calc(100% - 0.01em)`, one constant
  for every status — and that edge is the status's real box top, rule and all, so the starred form
  emits the plain markup and lands in the same place. Nothing is measured for either form, and the
  0.28 em lift over an angle belongs to the wrap's box, not to the star. It has no row, and needs
  none.

## Reproducing

The pipeline lives in [`tools/pdf-deltas/`](../tools/pdf-deltas/), outside the package and out of CI:
Playwright is not a dependency, and the script needs `mutool`, `pdftoppm`, Pillow and numpy. Point
`PDF_DELTAS_DIR` at any writable directory and `PLAYWRIGHT_MODULE` at an installed copy of
Playwright:

```bash
export PDF_DELTAS_DIR=/tmp/pdf-deltas && mkdir -p "$PDF_DELTAS_DIR"
mutool draw -F stext -o "$PDF_DELTAS_DIR/f%d.xml" refs/actuarialsymbol.pdf 1-37
cp tools/pdf-deltas/spec.json "$PDF_DELTAS_DIR/"   # extract.py and capture.mjs read it there
python3 tools/pdf-deltas/extract.py    # crop each construct on its own baseline
python3 tools/pdf-deltas/make-ref.py --check   # typeset crops agree with the manual where both exist
python3 tools/pdf-deltas/make-ref.py           # crops for the rows the manual has no page for
npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
node tools/pdf-deltas/capture.mjs      # browser render at 200px em, same constructs
python3 tools/pdf-deltas/analyze.py    # metrics.json + compare.png
                                      # committed as pdf-deltas.png, scaled to 0.62
```

The angle's tail for cases the manual does not set (an ascender, a script-style angle) comes from
a local typeset instead of a crop: `python3 tools/pdf-deltas/measure-angle.py` compiles
[`tools/pdf-deltas/angle-tail.tex`](../tools/pdf-deltas/angle-tail.tex) with the same packages and
prints the tail next to the manual's two angle displays, which it must reproduce before the number
is used.
