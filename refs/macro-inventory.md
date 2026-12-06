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
| `\bar`, `\tilde`, `\ddot`, `\mathring` | `.accent-bar`, `.accent-tilde`, `.accent-due`, `.accent-ring` |
| `\ell`, `\mathcal{L}`, `\mathcal{D}` | U+2113, U+2112, U+1D49F in a `.life-script` cell |

## Geometry, measured against the PDF

The package's rules hang one `\overbarkern` above the enclosed ink and the angle's
`vrule` runs about `0.155em` below the enclosed baseline. The browser matches that by
measuring the host face's x-height and cap height (`--act-xh`, `--act-cap`) instead of
trusting the CSS `ex` unit, which several text faces report from a fallback:

- angle rule clearance: 0.123 em (reference 0.12), stroke tail 0.153 em (reference 0.155);
- roof rule: 0.104 em above the enclosed ink, legs mitered under the rule ends;
- `\bar`: 0.115 em above the x-height (0.095 em above a capital);
- `\tilde`: 0.145 em above the x-height (0.125 em above a capital).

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
| `\pkg` | 1 | `\textsf{#1}` | missing |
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

- `\term`, `\pureendow` and `\endow` are *status* composers: they take the age and the
  duration and produce `x:n`-style status text with a precedence number. The principal
  symbol belongs outside them (`\Ax{{\term{{x}}{{n}}}}`), exactly as the manual's showcase
  lines 801-806 write it; rendering them alone is correct TeX and shows no `A`.
- The starred `\nthtop`/`\nthbottom` and the `\itop`-family starred forms differ from the
  unstarred ones only in TeX's vertical skip (`\nthtopsep` vs `\nthtopskip`); the browser
  derives the gap from the font, so both render alike.
- `\actsymb`'s third optional argument is the prefix symbol (`P`, `V`, `W`, `h`); the
  prefix is set outside the parenthesis as the manual does.
