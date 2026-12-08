<p align="center">
  <img src="assets/logo.png" width="112" height="112" alt="actuarial-symbols mark" />
</p>

# actuarial-symbols

A zero-dependency, pixel-perfect Web Components library implementing the complete **`actuarialsymbol.dtx`** and **`actuarialangle.sty`** LaTeX specification for sans-serif and monospace web fonts.

Designed for direct CDN delivery via ESM or `<script>` tags—no server calls, no MathJax/KaTeX overhead, and native font inheritance.

---

## Table of Contents

- [Installation & CDN Usage](#installation--cdn-usage)
- [Use the Web Components](#use-the-web-components)
- [Quick Start](#quick-start)
- [Custom Elements & Attributes](#custom-elements--attributes)
  - [`<act-math>`](#act-math)
  - [`<act-symb>`](#act-symb)
  - [Shorthand Elements (`<act-ax>`, `<act-annuity>`, etc.)](#shorthand-elements)
  - [`<act-angl>`](#act-angl)
  - [`<act-roof>`](#act-roof)
  - [`<act-preced>`](#act-preced)
  - [`<act-twolet>`](#act-twolet)
- [Supported LaTeX Macros](#supported-latex-macros)
  - [Core Commands & Angles](#core-commands--angles)
  - [Joint-Life Status & Precedence](#joint-life-status--precedence)
  - [Standard Life Contingencies & Star (`*`) Variants](#standard-life-contingencies--star--variants)
  - [Two-Letter Increasing & Decreasing Shortcuts](#two-letter-increasing--decreasing-shortcuts)
  - [Premium, Reserve & Paid-Up Shortcuts](#premium-reserve--paid-up-shortcuts)
- [Styling & CSS Custom Properties](#styling--css-custom-properties)
- [JavaScript API & TypeScript Support](#javascript-api--typescript-support)
- [License](#license)

---

## Installation & CDN Usage

### jsDelivr CDN — ES module

```html
<script type="module"
  src="https://cdn.jsdelivr.net/gh/ErChulo/webIAN-freebuff@main/dist/actuarial-symbols.esm.js"></script>
```

### jsDelivr CDN — classic script

```html
<script src="https://cdn.jsdelivr.net/gh/ErChulo/webIAN-freebuff@main/dist/actuarial-symbols.min.js"></script>
```

Both URLs serve the `dist/` committed to `main`, so they pick up every merged fix as soon as it lands. To
freeze a version, swap `@main` for a tag — `@v1.2.0`, for example. A tag only carries the fixes cut into
that release, so it can lag `main`.

This `gh/` route needs no publish: it reads the git tree. The npm route below needs `1.2.0` on the
registry first, and until that hand publish both `npm install` and the `cdn.jsdelivr.net/npm/…` URL
answer 404.

### npm (after the first publish)

```bash
npm install actuarial-symbols
```

```javascript
import 'actuarial-symbols';
```

The package is ESM only. The root entry is `dist/actuarial-symbols.esm.js`, so `import 'actuarial-symbols'` loads the
ESM bundle: `require()` can no longer resolve the IIFE and return an empty object (Node 22.12 and later,
and 20.19 and later, load the ESM entry; older lines throw `ERR_REQUIRE_ESM`). The IIFE is the
`actuarial-symbols/cdn` subpath.

| Entry | What it gives you |
| :-- | :-- |
| `actuarial-symbols` | the elements, and all 16 `act-` tags defined on import |
| `actuarial-symbols/define` | the classes plus `defineActuarialSymbols({ prefix })`, no automatic tags |
| `actuarial-symbols/parser` | `renderTex`, `renderSymbol`, `renderTwoLet`, `escapeHtml` — no DOM, no side effects |
| `actuarial-symbols/cdn` | the IIFE bundle, for a classic `<script>` |

### Live demo

The playground and the documentation are published straight from this repository with GitHub Pages:
<https://erchulo.github.io/webIAN-freebuff/>.

---

## Not a LaTeX engine

`<act-math>` renders the `actuarialsymbol.dtx` and `actuarialangle.sty` macro set, plus `\infty` and the TeX
spacing commands listed below (and `\\`, which is dropped). It is not a mathematics typesetter: `\sum`,
`\frac`, `^`, `_`, `\delta`, `\tau` and the rest of general math do not render. For those, set the mathematics in native MathML and keep each symbol in its own
`<mtext>` (see the next section), or load KaTeX or MathJax beside the page for general mathematics only; a
custom element cannot sit inside a KaTeX fraction, sum or exponent.

---

## MathML, KaTeX and MathJax

An actuarial symbol is an element, not a formula: the angle is drawn from one declared stroke and length,
the joint roof splays its legs, the four-corner grid keeps every prescript in place. A maths engine's token
nodes take text, so none of them can host that element and none should be asked to imitate it: KaTeX's
`\ddot{a}` and `\overline{n}|` are approximations in another face, and MathJax 4 accepts HTML inside a token
node only with `allowHtmlInTokenNodes` enabled, which is off by default.

Native MathML can host it. `<mtext>` is a token element and its content model allows HTML phrasing content,
so the component inside it is laid out as one atom, and it sits in a fraction, a sum or an integrand without
being redrawn:

```html
<math display="block">
  <mrow>
    <mtext><act-math>\Vx[t]{x:\angln}</act-math></mtext>
    <mo>=</mo>
    <mtext><act-math>\Ax{x+t:\angl{n-t}}</act-math></mtext>
    <mo>−</mo>
    <mtext><act-math>\Px{x:\angln}</act-math></mtext>
    <mspace width="0.12em"></mspace>
    <mtext><act-math>\ax**{x+t:\angl{n-t}}</act-math></mtext>
  </mrow>
</math>
```

Two rules keep the drawn symbol intact:

- `<mtext>` must keep the page's face (`mtext { font-family: var(--serif) }`) while `math` stays on the math face
  (`math { font-family: math }`), so fraction gaps, script sizes and operator spacing keep MathML's own constants.
  A stretchy operator stays on the math face too (`mo[stretchy] { font-family: math }`): a text face has no size
  variants, and Chromium then leaves a brace at its single-glyph size. Measured on the showcase's Georgia: 16 px in
  a 104 px box, against 104 px on the math face; a four-row test brace in the paper's Charter face collapses the
  same way, to 16 px in an 82 px box. Left alone, MathML sets token content in its `math` family and the notation
  stops matching the text around it. `examples/actuarial-paper.html` and `examples/showcase.html` set this one
  block, and `test/examples-math.test.js` fails if the two ever differ.
- An `<act-math>` inside `<mtext>` is the atom; it must not be the base of `<msub>`/`<msup>`. Firefox does not
  apply math-depth scaling to HTML children — measured 18 px against 12.78 px in Chromium and WebKit 27.2 —
  so a script written that way grows instead of shrinking. Write the prescript with the macro
  (`\px[t]{x}` for ₜp_x, `\Vx[t]{x:\angln}` for ₜV_x) and let the component place it.

KaTeX and MathJax remain for general mathematics. `examples/katex-mathjax.html` puts them on fractions,
sums, integrals and matrices and states the boundary; `examples/actuarial-paper.html` and
`examples/showcase.html` set their mathematics in MathML and every actuarial symbol with the component.

---

## Use the Web Components

Either bundle registers `<act-math>`, `<act-symb>`, the shorthand elements (`<act-ax>`, `<act-annuity>`,
…), `<act-angl>`, `<act-roof>`, `<act-preced>` and `<act-twolet>`. Notation is written as macro strings with
`<act-math>`, or as elements whose attributes you set.

### 1. Macro strings

`<act-math>` compiles the macros you would have typed in LaTeX, and recompiles whenever its text changes:

```html
<script type="module"
  src="https://cdn.jsdelivr.net/gh/ErChulo/webIAN-freebuff@main/dist/actuarial-symbols.esm.js"></script>

<p>Reserve: <act-math>\reserve*[t]{\Ax{x:\angln}}</act-math></p>
<p>Endowment identity: <act-math>\Ax{\termxn} + \Ax{\pureendowxn} = \Ax{\endowxn}</act-math></p>
```

### 2. Elements and attributes

Every attribute is observed, so notation that comes from data re-renders in place:

```html
<act-ax x="x" n="n" continuous></act-ax>
<act-annuity x="xy" n="n" due ur="(12)"></act-annuity>
<act-symb principal="A" ll="t" lr="x:\angln" ur="(m)" accent="bar"></act-symb>
```

```javascript
const ax = document.createElement('act-ax');
ax.setAttribute('x', 'x');
ax.setAttribute('n', 'n'); // rendered by the time the next frame paints
document.querySelector('#notation').append(ax);
```

The shorthand tags map `x`, `n`, `t`, `m`, `top`, `ur` and `prefix` into the four-corner grid, with `due`,
`continuous`, `paidup` and `ring` as booleans. `<act-symb>` exposes the grid directly through `principal`,
`ul`, `ll`, `ur`, `lr`, `accent` and `prefix`.

### 3. Theming with CSS variables

Nothing is positioned in absolute units, so the metrics that differ between typefaces are plain custom
properties you can set on `:root` or on a single paragraph:

```css
:root {
  --act-script-scale: 0.72;   /* corner script size */
  --act-row-offset: 0.4em;    /* clearance above and below */
  --act-stroke: max(1px, 0.065em); /* angle, roof and bar thickness */
  /* The three ink heights are measured from the host face unless you set them. */
  --act-xh: 1ex;      /* x-height */
  --act-cap: 0.72em;  /* cap height */
  --act-asc: 0.73em;  /* ascender height */
}

aside.summary act-math {
  --act-script-scale: 0.8;    /* one section only */
}
```

```html
<act-math style="--act-stroke: 2px">\ax{x:\angln}</act-math>
```

`--act-xh`, `--act-cap`, `--act-asc` and `--act-lower-tuck` are the variables the element fills in itself: it measures
the face actually used and writes them on the element, so the values above are the fallbacks for a
browser without canvas metrics. Set one yourself — on `:root`, on a container, or on a single symbol —
and your value stands, because the element never overwrites a value it did not write. The measurement
follows the face: a webfont that finishes loading, or a rule that swaps `font-family` while the page is
open, is measured again. A swap that changes neither the font's metrics nor the symbol's own box cannot
be observed; re-assign an attribute of the element if you need that one.

Colours are inherited: every stroke is drawn with `currentColor`, so a dark theme needs no second stylesheet.

---

## Quick Start

Use `<act-math>` to write inline LaTeX macros directly from `actuarialsymbol.dtx`, or use semantic HTML custom elements for reactive data binding:

```html
<p>
  Endowment identity:
  <act-math>\Ax{\termxn} + \Ax{\pureendowxn} = \Ax{\endowxn}</act-math>
</p>

<p>
  Continuous joint annuity:
  <act-annuity x="xy" n="n" continuous></act-annuity>
</p>

<p>
  Reserve notation:
  <act-math>\reserve*[t]{\Ax{x:\angln}}</act-math>
</p>
```

---

## Custom Elements & Attributes

### `<act-math>`

Compiles any `actuarialsymbol` or `actuarialangle` LaTeX macro string on the client side. Automatically re-renders via `MutationObserver` when its text content changes dynamically.

```html
<act-math>\actsymb[1][t]{q}{\firsttop{x}\secondbottom{y}}</act-math>
```

---

### `<act-symb>`

The core 4-corner script grid component mirroring `\actsymb`.

| Attribute | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `principal` | `string` | `""` | Core actuarial symbol (e.g., `A`, `a`, `P`, `V`). Supports nested TeX macros. |
| `ul` | `string` | `""` | Upper-left script (e.g., deferral period or precedence). |
| `ll` | `string` | `""` | Lower-left script (e.g., duration `t` or deferral `m`). |
| `ur` | `string` | `""` | Upper-right script (e.g., payment frequency `(m)` or `1`). |
| `lr` | `string` | `""` | Lower-right script (e.g., status `x:\angln`). Supports nested TeX macros. |
| `accent` | `'due' \| 'bar' \| 'tilde' \| 'ring' \| ''` | `""` | Top diacritic mark (`¨`, `¯`, `~`, or `°`). |
| `prefix` | `string` | `""` | Optional prefix symbol wrapped around the core grid (e.g., `P`, `V`, `W`). |

**Example:**

```html
<act-symb principal="A" ll="t" lr="x:\angln" ur="(m)" accent="bar"></act-symb>
```

---

### Shorthand Elements

All shorthand components render the same 4-corner grid as `<act-symb>` and pre-populate the `principal` character while mapping semantic attributes (`x`, `n`, `t`, etc.) into it. They are not `<act-symb>` and do not carry its `principal`, `ul`, `ll`, `lr` or `accent` members: a shorthand's letter comes from the tag, and those five are only on `<act-symb>`, where they are read.

| Tag Name | Principal | Default Meaning |
| :--- | :---: | :--- |
| `<act-ax>` | `A` | Life insurance / present value of benefit |
| `<act-annuity>` | `a` | Life annuity present value |
| `<act-sx>` | `s` | Accumulated value of annuity |
| `<act-ex>` | `E` | Pure endowment factor |
| `<act-px>` | `p` | Survival probability |
| `<act-qx>` | `q` | Mortality / failure probability |
| `<act-lx>` | `l` | Number of lives surviving to age `x` |
| `<act-dx>` | `d` | Number of deaths between age `x` and `x + 1` |
| `<act-vx>` | `V` | Benefit reserve |
| `<act-wx>` | `W` | Paid-up insurance benefit |

#### Shorthand Attributes

| Attribute | Type | Description |
| :--- | :--- | :--- |
| `x` | `string` | Age or life status placed in lower-right (`lr`). |
| `n` | `string` | Term duration wrapped in an actuarial angle (`\angl{n}`) in lower-right (`lr`). |
| `t` | `string` | Duration / time parameter placed in lower-left (`ll`). |
| `m` | `string` | Deferral period placed in lower-left (`ll`) when `t` is omitted. |
| `top` | `string` | Upper-left (`ul`) script. |
| `ur` | `string` | Upper-right (`ur`) script. |
| `prefix` | `string` | Optional outer prefix (e.g., `P`, `V`, `W`). |
| `due` | `boolean` | Adds diaeresis (`¨`) above the principal symbol (annuity-due). |
| `continuous` | `boolean` | Adds overbar (`¯`) above the principal symbol (continuous payment/benefit). |
| `paidup` | `boolean` | Adds tilde (`~`) above the principal symbol. |
| `ring` | `boolean` | Adds ring (`°`) above the principal symbol (complete expectation). |

**Example:**

```html
<act-annuity x="x" n="n" due ur="(12)"></act-annuity>
<act-qx x="x" t="t"></act-qx>
```

---

### `<act-angl>`

Renders an actuarial angle (`actuarialangle.sty`) around its inner content: a pixel-snapped rule one `\overbarkern` above the enclosed x-height, with a right stroke that runs past the enclosed baseline the way `actuarialangle`'s vrule does.

```html
<act-angl>n</act-angl>
```

---

### `<act-roof>`

Renders the `\overanglebracket` / `\group` roof over joint-life statuses: a rule hanging just above the lives, with legs that splay outwards the way `actuarialangle` draws them.

```html
<act-roof>xy</act-roof>
```

---

### `<act-preced>`

Stacks a precedence number directly above or below a life status (`\nthtop` / `\nthbottom`).

| Attribute | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `pos` | `'top' \| 'bottom'` | `'top'` | Places the precedence number above (`top`) or below (`bottom`) the status. |
| `num` | `string` | `""` | Precedence number (e.g., `1`, `2`, `3`). |

```html
<act-preced pos="top" num="1">x</act-preced><act-preced pos="bottom" num="2">y</act-preced>
```

---

### `<act-twolet>`

Renders parenthesized two-letter symbols (`\twoletsymb`) with optical kerning between letters.

| Attribute | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `first` | `string` | `'I'` | First letter (e.g., `I` for increasing, `D` for decreasing). |
| `second` | `string` | `'A'` | Second letter (e.g., `A`, `a`, `s`). |
| `accent` | `'' \| 'bar' \| 'due'` | `""` | Optional accent (`¯` or `¨`) applied to the second letter. |

```html
<act-twolet first="I" second="a" accent="due"></act-twolet>
```

---

## Supported LaTeX Macros

All macros below can be used inside `<act-math>...</act-math>` or passed to `renderTex()`.

### Core Commands & Angles

| LaTeX Macro | Syntax | Description |
| :--- | :--- | :--- |
| `\actsymb` | `\actsymb[ll][ul][prefix]{sym}{lr}[ur]` | General 4-corner actuarial symbol with optional outer prefix. |
| `\twoletsymb` | `\twoletsymb[kern]{sym1}{sym2}` | Parenthesized two-letter symbol with tightened kerning. |
| `\angl` | `\angl{dur}` | Actuarial angle around `dur`. |
| `\actuarialangle` | `\actuarialangle{dur}` | Alias for `\angl{dur}`. |
| `\angln` | `\angln` | Shorthand for `\angl{n}`. |
| `\anglr` | `\anglr` | Shorthand for `\angl{r}`. |
| `\anglk` | `\anglk` | Shorthand for `\angl{k}`. |

---

### Spacing

TeX's spacing commands, drawn as a margin. Any other backslash plus a non-letter is marked as an unknown
macro rather than printed.

| LaTeX Macro | Width | Description |
| :--- | :--- | :--- |
| `\,` | 3/18 em | Thin space. |
| `\:` | 4/18 em | Medium space. |
| `\;` | 5/18 em | Thick space. |
| `\!` | −3/18 em | Negative thin space. |
| `\quad` | 1 em | Quad. |
| `\qquad` | 2 em | Double quad. |
| `\ ` | the font's space | TeX's control space: an interword space. It stays a literal space, so a line may break there and the face's own width applies; HTML collapses it at the very edge of a symbol, as it does any space. |
| `\\` | — | Dropped: a line break inside inline notation would split a grid. |

---

### Joint-Life Status & Precedence

| LaTeX Macro | Syntax | Description |
| :--- | :--- | :--- |
| `\overanglebracket` | `\overanglebracket{status}` | Draws a rule with splayed legs over `status`. |
| `\group` | `\group{status}` | Alias for `\overanglebracket{status}`. |
| `\joint` | `\joint{status}` | Draws a top overline bar over `status`. |
| `\nthtop` | `\nthtop[len]{num}{status}` | Places `num` directly above `status`. |
| `\nthtop*` | `\nthtop*[len]{num}{status}` | Places `num` directly above `status`. The starred form reserves a constant skip in TeX so numbers stay level over a status holding a horizontal rule; here the number already hangs from the wrap's own top edge, one constant for every status, so it renders exactly like the plain form. |
| `\nthbottom` | `\nthbottom[len]{num}{status}` | Places `num` directly below `status`, each number a constant gap below its status's box, so a status with a descender carries its number lower. Two or more lower numbers on one status bottom-align at `\nthbottom*`'s tuck instead, so a row of indices stays level. |
| `\nthbottom*` | `\nthbottom*[len]{num}{status}` | Places `num` below `status` with one skip for every number, so stacked numbers bottom-align whatever the status above them descends. |
| `\firsttop` | `\firsttop{status}` | Places `1` above `status`. |
| `\secondtop` | `\secondtop{status}` | Places `2` above `status`. |
| `\thirdtop` | `\thirdtop{status}` | Places `3` above `status`. |
| `\firstbottom` | `\firstbottom{status}` | Places `1` below `status`. The starred form (`\firstbottom*`) is the `\nthbottom*` form with the number fixed, so it bottom-aligns. |
| `\secondbottom` | `\secondbottom{status}` | Places `2` below `status`. The starred form (`\secondbottom*`) is the `\nthbottom*` form with the number fixed, so it bottom-aligns. |
| `\thirdbottom` | `\thirdbottom{status}` | Places `3` below `status`. The starred form (`\thirdbottom*`) is the `\nthbottom*` form with the number fixed, so it bottom-aligns. |
| `\ibottom` | `\ibottom{status}` | The manual's short spelling of `\firstbottom`, an alias the dtx makes with \let; the starred form bottom-aligns like `\nthbottom*`. |
| `\iibottom` | `\iibottom{status}` | The manual's short spelling of `\secondbottom`, an alias the dtx makes with \let; the starred form bottom-aligns like `\nthbottom*`. |
| `\iiibottom` | `\iiibottom{status}` | The manual's short spelling of `\thirdbottom`, an alias the dtx makes with \let; the starred form bottom-aligns like `\nthbottom*`. |
| `\term` | `\term{x}{n}` | Formats term status (`1` over `x` followed by `:\angl{n}`). |
| `\termxn` | `\termxn` | Shorthand for `\term{x}{n}`. |
| `\pureendow` | `\pureendow{x}{n}` | Formats pure endowment status (`x:` followed by `1` over `\angl{n}`). |
| `\pureendowxn` | `\pureendowxn` | Shorthand for `\pureendow{x}{n}`. |
| `\endow` | `\endow{x}{n}` | Formats endowment status `x:\angl{n}`. |
| `\endowxn` | `\endowxn` | Shorthand for `\endow{x}{n}`. |

---

### Standard Life Contingencies & Star (`*`) Variants

All standard shortcuts accept `[ll][ul]{lr}[ur]`.

| LaTeX Macro | Star Variants | Description |
| :--- | :--- | :--- |
| `\lx`, `\Lx` | — | Life table survivorship functions: ℓ (script ell, U+2113) and the calligraphic L (U+2112). Both come from a WOFF2 subset bundled with the package, so they render where no math face is installed. |
| `\dx`, `\Dx` | — | Life table decrement d and the calligraphic commutation D (U+1D49F), drawn from the same bundled subset. |
| `\px`, `\qx` | — | Survival probability `p` and mortality probability `q`. |
| `\Ax` | `\Ax*` (`Ā`) | Life insurance present value (`*` = continuous). |
| `\Ex` | `\Ex*` (`Ē`) | Pure endowment factor (`*` = continuous). |
| `\ax` | `\ax*` (`ā`), `\ax**` (`ä`) | Life annuity present value (`*` = continuous, `**` = due). |
| `\sx` | `\sx*` (`s̄`), `\sx**` (`s̈`) | Accumulated annuity value (`*` = continuous, `**` = due). |
| `\aringx` | — | Complete annuity (`å`). |
| `\eringx` | — | Complete expectation of life (`e̊`). |
| `\Px`, `\Vx`, `\Wx` | — | Direct single-letter `P`, `V`, and `W` grid shortcuts. |

---

### Two-Letter Increasing & Decreasing Shortcuts

All two-letter shortcuts accept `[ll][ul]{lr}[ur]`.

| LaTeX Macro | Star Variants | Output | Description |
| :--- | :--- | :--- | :--- |
| `\IA` | `\IA*` | `(IA)`, `(IĀ)` | Increasing life insurance. |
| `\DA` | `\DA*` | `(DA)`, `(DĀ)` | Decreasing life insurance. |
| `\Ia` | `\Ia*`, `\Ia**` | `(Ia)`, `(Iā)`, `(Iä)` | Increasing life annuity. |
| `\Is` | `\Is*`, `\Is**` | `(Is)`, `(Is̄)`, `(Is̈)` | Increasing accumulated annuity. |
| `\Da` | `\Da*`, `\Da**` | `(Da)`, `(Dā)`, `(Dä)` | Decreasing life annuity. |
| `\Ds` | `\Ds*`, `\Ds**` | `(Ds)`, `(Ds̄)`, `(Ds̈)` | Decreasing accumulated annuity. |

---

### Premium, Reserve & Paid-Up Shortcuts

Accept `[ll][ul]{benefit}[ur]`.

| LaTeX Macro | Star Variant | Prefix | Description |
| :--- | :--- | :---: | :--- |
| `\premium` | `\premium*` (`P̄`) | `P` | Net/gross premium for a given benefit symbol. |
| `\reserve` | `\reserve*` (`V̄`) | `V` | Benefit reserve for a given benefit symbol. |
| `\paidup` | `\paidup*` (`W̄`) | `W` | Paid-up insurance benefit for a given benefit symbol. |

---

## Styling & CSS Custom Properties

All components inherit `font-family`, `font-size`, and `color` from their surrounding DOM context. Override the CSS custom properties below on `:root` or on individual tags to fine-tune optical spacing for specific sans-serif or monospace typefaces:

| CSS Variable | Fallback | Description |
| :--- | :--- | :--- |
| `--act-script-scale` | `0.68` | Font size multiplier for corner scripts (`ul`, `ll`, `ur`, `lr`). The lower-right status is scaled once, as a unit: its letters, colon and actuarial angle share the size. |
| `--act-freq-scale` | `0.85` | Font size multiplier for the payment-frequency mark `(m)`, relative to the upper script that holds it. |
| `--act-preced-scale` | `0.75` | Font size multiplier for a precedence number (`\nthtop`, `\nthbottom`, `\firsttop`…), relative to the status it sits on. |
| `--act-script-gap` | `0.04em` | Horizontal padding between the principal symbol and corner scripts. |
| `--act-script-rise` | `0.36` | Baseline of the upper scripts, in em above the principal's baseline. |
| `--act-status-drop` | `0.15` | Baseline of the lower scripts, in em below the principal's baseline. |
| `--act-lower-tuck` | `0.55em` | How far a precedence number under a status is tucked below the wrap, in the index's own font size. The element measures the status and sets `0.17em` for a letter without a descender and `0.55em` for one with, which is the difference the manual sets between `y` and `z`; both sit 0.15em above the manual's 0.32 and 0.70 because at display sizes a lone index read too far from the status it marks. Under an angle it adds the stroke's tail where that reaches below the letters, because the manual hangs the number from the angle's box and the canvas probe only sees the text. |
| `--act-lower-tuck-aligned` | `0.41em` | How far a number under a status is tucked below the wrap in `\nthbottom*` and in a run of two or more lower numbers, in the index's own font size. Both bottom-align their numbers whatever the status above descends, so this one constant serves every status; the manual's p7 starred display puts their ink at 0.965 em, and this carries the same 0.15em step as the plain tucks, for 0.89em. The starred form is marked with a class and needs no `:has()`, so it levels anywhere; a plain run is found with `:has()`, so a browser without it drops that rule and the run falls back to `--act-lower-tuck`'s per-status stagger. |
| `--act-row-offset` | `0.36em` | Vertical clearance kept above and below the symbol so the corner scripts never collide with surrounding lines. |
| `--act-stroke` | `max(1px, 0.065em)` | Line thickness for actuarial angles, roofs, overlines, and continuous bars. |
| `--act-angle-tail` | `0.26em` | How far the angle's right stroke hangs below the enclosed baseline, in the angle's own (script) font size. It is declared once, on the symbol, and the rules that draw the stroke and the element both read it: the element adds it to the tuck of a precedence number under an angle, so the drawn foot and the tuck cannot disagree. Override it with a rule on the symbol (`act-math { --act-angle-tail: 0.46em }`) and the stroke and the tuck move together; as with the other variables declared on the symbol, a value set on `:root` does not reach it, and the tuck is measured at render, so a change made after the symbol has rendered takes effect on the next render. |
| `--act-roof-reserve` | `calc(0.34ex + 0.5 * var(--act-stroke))` | How far a joint-status roof's rule and legs are drawn inside its own box. A roof leg is a stroke rotated 20.6° about its top centre, so its foot lands outside its anchor by about `h·sin 20.6° + half a stroke`; the roof adds this reserve as padding on both sides and insets the rule and the legs by it, so the bar keeps the margins measured on the PDF and the splayed foot stays inside the box instead of pushing a printed page sideways. It follows the symbol's font size and stroke, so set it only to change the geometry deliberately. |
| `--act-xh` | `1ex` | x-height of the host face. The element measures it from the font actually used unless you set it, so angle rules, roofs, tildes, bars and annuity dots clear the letters in any typeface. |
| `--act-cap` | `0.72em` | Cap height of the host face, measured the same way and overridable the same way, for bars and roofs over a capital. |
| `--act-asc` | `0.73em` | Ascender height of the host face (`k`, `d`, `b`), measured the same way: an angle, roof or overline over an ascender clears its ink instead of cutting through it. |
| `--act-twolet-kern` | `-0.07em` | Horizontal kerning between letters inside `\twoletsymb` (e.g., `(IA)`). |
| `--act-life-script-font` | `"Act Life Script", "Latin Modern Math", "STIX Two Math", …` | The font stack for the life-table script letters (ℓ, ℒ, 𝒟). Its first entry is the bundled WOFF2 subset, a three-glyph subset of Latin Modern Math (U+2113, U+2112, U+1D49F) registered with the document from [`src/life-script-font.js`](https://github.com/ErChulo/webIAN-freebuff/blob/main/src/life-script-font.js) under a unicode-range for those three, so they render with no math face installed; it is renamed as GUST Font License clause 1 and the font's manifest ask, and carries the upstream copyright plus a notice of its changes, which is what LPPL 1.3c expects; [`licenses/GUST-FONT-LICENSE.txt`](licenses/GUST-FONT-LICENSE.txt), [`licenses/LPPL-1.3c.txt`](licenses/LPPL-1.3c.txt) and [the log of the changes](licenses/LIFE-SCRIPT-SUBSET.md) ship with it. Set the whole value on a symbol to choose your own face. |

Corner scripts sit inside the symbol's own box, so a symbol is taller than a line of text: with
the default clearance the box is about `1.85em`, against roughly `1.38em` for a plain text line,
and a line that contains a symbol is spaced accordingly. `--act-row-offset` is that clearance —
set it to `0em` to give the symbol only the height of its scripts.

### Shadow Parts

`<act-symb>` and all shorthand elements expose CSS `::part()` selectors for direct styling:

- `::part(grid)` — The container that holds the principal symbol and its corner scripts
- `::part(principal)` — The central principal symbol cell
- `::part(ul)` — Upper-left script cell
- `::part(ll)` — Lower-left script cell
- `::part(ur)` — Upper-right script cell
- `::part(lr)` — Lower-right script cell

---

## JavaScript API & TypeScript Support

The package exports `renderTex(input: string): string` alongside all custom element classes (`ActSymb`, `ActMath`, `ActAngl`, `ActRoof`, `ActPreced`, `ActTwoLet`, and `ActShorthand`), with full `HTMLElementTagNameMap` declarations included in `index.d.ts`.

```javascript
import { renderTex } from 'actuarial-symbols';

const htmlString = renderTex('\\Ax*{\\endowxn}');
```

In Node, or anywhere without a DOM, take the parser subpath — it has no side effects and registers nothing:

```javascript
import { renderTex } from 'actuarial-symbols/parser';
```

### Properties

Every member `index.d.ts` declares is a reflected property as well as an observed attribute: a string
writes its attribute, `null` or `''` removes it, and a boolean uses `hasAttribute`/`toggleAttribute`. A value
assigned before the element upgraded is moved onto its attribute when it connects.

```javascript
const symb = document.createElement('act-symb');
symb.principal = 'A';
symb.ll = 't';
symb.lr = 'x:\\angln';
symb.accent = 'bar';
symb.prefix = ''; // an empty string removes the attribute (null works too)
```

When more than one accent attribute is present, the last in this order wins:
`due` < `continuous` < `paidup` < `ring`.

### Defining the tags yourself

`actuarial-symbols/define` exports the classes and `defineActuarialSymbols({ prefix })` without defining the
16 default tags, so a page can choose its own prefix or its own timing. It returns the tags it defined, and
a tag another copy already defined is left alone with one `console.warn` naming both versions.

```javascript
import { defineActuarialSymbols } from 'actuarial-symbols/define';

const defined = defineActuarialSymbols({ prefix: 'ian-' }); // ['ian-angl', …]
```

### Content Security Policy

No `eval` and no `new Function`; the spacing commands are stylesheet classes rather than `style`
attributes, so a strict policy needs nothing for them. The bundled script-letter face is a `data:` URI, so
a strict policy needs `font-src data:`. `innerHTML` assignments are not Trusted Types compatible — that is
a limit of the current renderer, not something this release works around.

### Browsers

Chromium, Firefox and WebKit are tested by `tools/pdf-deltas/` on every push: the angle tail, the lower
tuck, the roof's containment, the KaTeX and MathJax coexistence probes and the engine parity and lifecycle
probes. Edge uses the same engine as Chromium. Safari itself is not available on the machine the probes run
on; WebKit is the stand-in, and the probes say so rather than claiming Safari was opened.

---

## License

MIT for the code; the bundled font subset is under LPPL 1.3c, so `package.json` states
`"license": "MIT AND LPPL-1.3c"`. See `LICENSE`, `licenses/GUST-FONT-LICENSE.txt`,
`licenses/LPPL-1.3c.txt` and `licenses/LIFE-SCRIPT-SUBSET.md`.
