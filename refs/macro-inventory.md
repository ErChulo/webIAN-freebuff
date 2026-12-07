# macro-inventory — `actuarialsymbol.dtx` vs the parser

Sources: `refs/actuarialsymbol.dtx` (CTAN, 2021/06/16) and `refs/actuarialsymbol.txt`
(text extracted from `refs/actuarialsymbol.pdf`). Every user-level definition the
package makes is listed below, with the definition it is given and whether
`src/parser.js` renders it.

## How a definition maps to HTML

| TeX | HTML |
| --- | --- |
| `\actsymb[ll][ul][prefix]{sym}{lr}[ur]` | `.grid` > `.scripts.left` (ul, ll) + `.principal` + `.scripts.right` (ur, lr) |
| `\itop{x}`, `\firsttop{x}` … | `.preced-wrap` > `.preced-num` + the status |
| `\angl`, `\angln`, `\anglk`, `\anglr` | `.angl` (rule + right stroke) |
| `\overanglebracket`, `\group` | `.roof` + two `.roof-leg` |
| `\joint` (= `\overline`) | `.overline` |
| `\bar{…}`, `\tilde{…}` | `.accent-bar`, `.accent-tilde` — math accents, centred on the nucleus; only `\joint`/`\overline` span their argument |
| `\bar` (star variants), `\ddot`, `\mathring` | `.accent-bar`, `.accent-due`, `.accent-ring` |
| `\pkg{…}` | `.pkg` (sans face) |
| `\ell`, `\mathcal{L}`, `\mathcal{D}` | U+2113, U+2112, U+1D49F in a `.life-script` cell |

## Geometry, measured against the PDF

The package's rules hang one `\overbarkern` above the enclosed ink and the angle's
`vrule` runs past the enclosed baseline. The browser matches that by measuring the host
face's x-height, cap height and ascender ink (`--act-xh`, `--act-cap`, `--act-asc`)
instead of trusting the CSS `ex` unit, which several text faces report from a fallback. All values below were measured on
the PDF at equal em (see [`render-deltas.md`](render-deltas.md)):

- angle rule clearance: 0.123 em (reference 0.12); stroke foot 0.34 em below the baseline;
  the rule follows the enclosed box, so a capital takes the `cap` variant;
- roof rule: 0.104 em above the enclosed ink, legs mitered under the rule ends;
- `\bar`: 0.115 em above the x-height, 0.055 em above a capital or an ascender letter;
- `\tilde`: 0.145 em above the x-height, 0.075 em above a capital;
- corner scripts: scale 0.68 (TeX 0.7), subscript baseline 0.15 em below the principal's,
  superscript 0.36 em above it, and **0.54 em** when a superscript is stacked over a
  subscript (TeXbook appendix G, rule 18) — on the principal, and on the prefix letter
  when `\premium`/`\reserve`/`\paidup` put both left scripts there (`\paidup*[k][h]`);
- precedence number: same `\scriptstyle` as its status, baseline 0.39 em above the
  principal's.

## Definitions

| macro | args | `actuarialsymbol.dtx` definition | status |
| --- | --- | --- | --- |
| `\aringx` | 0 | `\@actothersc{\mathring{a}}` | implemented |
| `\Ax` | 0 | `\@actinssc{A}` | implemented |
| `\ax` | 0 | `\@actannsc{a}` | implemented |
| `\Bx` | 0 | `\@actinssc{B}` | implemented |
| `\DA` | 0 | `\@twoletinssc DA` | implemented |
| `\Da` | 0 | `\@twoletannsc[0.5\twoletkern]Da` | implemented |
| `\DbA` | 0 | `\@twoletinssc{\bar{D}}A` | implemented |
| `\DmA` | 0 | `\@twoletinssc{D^{(m)}}A` | implemented |
| `\Ds` | 0 | `\@twoletannsc[0.5\twoletkern]Ds` | implemented |
| `\dx` | 0 | `\@actothersc d` | implemented |
| `\Dx` | 0 | `\@actothersc{\mathcal{D}}` | implemented |
| `\endow` | 2 | `#1{:}\angl{#2}` | implemented |
| `\endowxn` | 0 | `{x{:}\angln}` | implemented |
| `\eringx` | 0 | `\@actothersc{\mathring{e}}` | implemented |
| `\Ex` | 0 | `\@actinssc E` | implemented |
| `\IA` | 0 | `\@twoletinssc IA` | implemented |
| `\Ia` | 0 | `\@twoletannsc[0.5\twoletkern]Ia` | implemented |
| `\IbA` | 0 | `\@twoletinssc{\bar{I}}A` | implemented |
| `\ImA` | 0 | `\@twoletinssc{I^{(m)}}A` | implemented |
| `\Is` | 0 | `\@twoletannsc[0.5\twoletkern]Is` | implemented |
| `\lx` | 0 | `\@actothersc\ell` | implemented |
| `\Lx` | 0 | `\@actothersc{\mathcal{L}}` | implemented |
| `\nthbottom` | 0 | `\@ifstar\@varnthbottom\@nthbottom` | implemented |
| `\nthtop` | 0 | `\@ifstar\@varnthtop\@nthtop` | implemented |
| `\paidup` | 0 | `\@actpremres W` | implemented |
| `\pkg` | 1 | `\textsf{#1}` | implemented |
| `\premium` | 0 | `\@actpremres{P}` | implemented |
| `\pureendow` | 2 | `#1{:}\itop{\angl{#2}}` | implemented |
| `\pureendowxn` | 0 | `{x{:}\itop{\angln}}` | implemented |
| `\px` | 0 | `\@actothersc{p}` | implemented |
| `\Px` | 0 | `\@actothersc P` | implemented |
| `\qx` | 0 | `\@actothersc q` | implemented |
| `\reserve` | 0 | `\@actpremres V` | implemented |
| `\sx` | 0 | `\@actannsc s` | implemented |
| `\term` | 2 | `\itop{#1}{:}\angl{#2}` | implemented |
| `\termxn` | 0 | `{\itop{x}{:}\angln}` | implemented |
| `\twoletsymb` | 3 | `(#2\kern-#1#3)` | implemented |
| `\Vx` | 0 | `\@actothersc V` | implemented |
| `\Wx` | 0 | `\@actothersc W` | implemented |

## Notes and known deltas

Every definition above was also compared against its typeset form in `actuarialsymbol.pdf` at
equal em; the measured deltas and the defects they exposed are recorded in
[`render-deltas.md`](render-deltas.md).

- `\term`, `\pureendow` and `\endow` are *status* composers: they take the age and the
  duration and produce `x:n`-style status text with a precedence number. The principal
  symbol belongs outside them (`\Ax{{\term{{x}}{{n}}}}`), exactly as the manual's showcase
  lines 801-806 write it; rendering them alone is correct TeX and shows no `A`.
- `\nthtop*` differs from `\nthtop` only in TeX's vertical skip (`\nthtopsep` vs `\nthtopskip`):
  the browser's top number already hangs from the wrap's own top edge, one constant for every
  status, so the two render alike and the star needs no markup. `\nthbottom*` is the exception —
  it bottom-aligns its numbers, so it carries the `aligned` class and one tuck of its own; a plain
  run of two or more lower numbers takes the same tuck from that rule, which the stylesheet picks
  from where the wrappers sit rather than from a class, so a row of indices is already level on a
  server-rendered page. The
  shortcuts are the same commands: the dtx defines `\firstbottom` as
  `\@ifstar{\@varnthbottom{1}}{\@nthbottom{1}}` (and so on for the second and third), so
  `\firstbottom*`, `\secondbottom*` and `\thirdbottom*` carry that class too, and so do their
  `\let` aliases `\ibottom*`, `\iibottom*` and `\iiibottom*`; the top shortcuts and the `\itop`
  family are skip-only and render alike. The star is read before the status on every one of them, so
  `\firsttop*{x}` no longer leaves a literal `*` in the output.
- `\actsymb`'s third optional argument is the prefix symbol (`P`, `V`, `W`, `h`); the
  prefix is set outside the parenthesis as the manual does.
