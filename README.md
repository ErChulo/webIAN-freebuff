# actuarial-symbols

[![CI](https://github.com/ErChulo/webIAN-freebuff/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ErChulo/webIAN-freebuff/actions/workflows/ci.yml)
[![Pages](https://github.com/ErChulo/webIAN-freebuff/actions/workflows/pages.yml/badge.svg?branch=main)](https://erchulo.github.io/webIAN-freebuff/)
[![Browser probes](https://github.com/ErChulo/webIAN-freebuff/actions/workflows/browser-probes.yml/badge.svg?branch=main)](https://github.com/ErChulo/webIAN-freebuff/actions/workflows/browser-probes.yml)
[![Life-script subset](https://github.com/ErChulo/webIAN-freebuff/actions/workflows/life-script-subset.yml/badge.svg?branch=main)](https://github.com/ErChulo/webIAN-freebuff/actions/workflows/life-script-subset.yml)
[![jsDelivr](https://data.jsdelivr.com/v1/package/gh/ErChulo/webIAN-freebuff/badge)](https://www.jsdelivr.com/package/gh/ErChulo/webIAN-freebuff)
[![runtime dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)](package.json)
[![license](https://img.shields.io/badge/license-MIT%20AND%20LPPL--1.3c-blue)](LICENSE)

Zero-dependency Web Components that render actuarial notation with the page's own font.

Implements the complete **`actuarialsymbol.dtx`** and **`actuarialangle.sty`** macro set as custom elements. The notation inherits `font-family`, `font-size` and `color`, so the same symbols work in a sans-serif report, a monospaced model output and a dark interface — no MathJax, no KaTeX, no MathML pipeline, no runtime dependencies.

- **Playground:** a code pane and a live preview, with the library's own parser rendering every line.
- **Documentation:** install, an authoring guide for the four-corner grid, every element and attribute, every macro, the styling hooks, the JavaScript API, accessibility notes and troubleshooting.
- **Cheat sheet:** a searchable LaTeX widget that inserts any supported macro at the cursor.
- **Themes:** light and dark, chosen by the visitor and remembered between visits.

The exhaustive API reference also lives in [`README2.md`](README2.md).

## Live demo

The demo is a static single-page app in `demo/`, built with Vite and published with GitHub Pages on every
push to `main`:

**<https://erchulo.github.io/webIAN-freebuff/>** — playground on `#/playground`, documentation on `#/docs`.

Five sample compositions are published beside it, so a reviewer can open them without a build; the
playground's **Gallery** tab lists the same set.

| Sample | What it shows |
| :-- | :-- |
| [<img src="demo/public/gallery/showcase.jpg" alt="The specimen spread: a title, a lede and a gallery of notation." width="260">](https://erchulo.github.io/webIAN-freebuff/examples/showcase.html) | **A specimen spread** — the harder notation in running prose, MathML display arrays around it, a canvas survivorship plot, generated figures, two Mermaid diagrams and a short clip. |
| [<img src="demo/public/gallery/paper.jpg" alt="A justified paper with numbered equations." width="260">](https://erchulo.github.io/webIAN-freebuff/examples/actuarial-paper.html) | **A paper layout** — a justified measure, five numbered equations in native MathML, an aligned derivation, a gallery of joint statuses, precedence above and below, two-letter symbols, multiple decrement and m-thly, each drawn by the component, and a d3 figure whose shaded area is a continuous temporary annuity. |
| [<img src="demo/public/gallery/katex.jpg" alt="KaTeX, MathJax and the components on one page." width="260">](https://erchulo.github.io/webIAN-freebuff/examples/katex-mathjax.html) | **Two engines and the boundary** — KaTeX and MathJax on general mathematics, and the notation in native MathML beside them; neither engine is asked to draw a symbol. |
| [<img src="demo/public/gallery/report.jpg" alt="A valuation report masthead with inline symbols in the summary." width="260">](https://erchulo.github.io/webIAN-freebuff/examples/report.html) | **A valuation report** — a fictional insurer's report, every construct set as prose, so each symbol has to survive a real sentence. |
| [<img src="demo/public/gallery/kitchen.jpg" alt="One page listing a representative of every macro family." width="260">](https://erchulo.github.io/webIAN-freebuff/examples/kitchen-sink.html) | **The kitchen sink** — one short page with a representative of every macro family, including the monospace parity rows. |

The thumbnails above are rebuilt by `npm run thumbs` and checked by `npm run thumbs:check`. Both use
one fixed pipeline — Chromium at a 1000×625 viewport, two device pixels per CSS pixel, downscaled to
640×400 and encoded at JPEG quality 0.82 — so the images are reproducible instead of guesses at how
the last ones were captured. The script reads the cards in `demo/lib/samples.js` — the module the
gallery view and the test import too — serves the repository itself, and refuses to capture a page
that does not answer 200 or whose components did not render. The check catches a page that moved — a reflow, a swapped image, a one-pixel shift — not
one glyph edited in place, and it only sees the top 625 px of each page, because that is all a
thumbnail is. The pixel check runs in neither `npm test` nor CI: the pixels depend on the fonts
installed, so a comparison on another machine would be of font stacks. `test/gallery-thumbs.test.js`
does run in `npm test`: it checks the files themselves — 640×400, not a blank render, and named by a
card — without a browser.

On a narrow screen a wide block in a sample scrolls sideways. `examples/scroll-focus.js` gives every
such block a tab stop, a name for a screen reader and a focus ring, and
`tools/pdf-deltas/scroll-focus.mjs` checks the tab order, the arrow keys and the ring in Chromium,
Firefox and WebKit on every push.

`.github/workflows/pages.yml` runs `npm run build:demo`, then publishes the demo with `dist/` and
`examples/` copied beside it, so the samples import the bundle from the same commit. `vercel.json` is kept
as a zero-config alternative: importing the repository at <https://vercel.com/new> and pressing **Deploy**
works the same way (it builds the demo only).

## Install

### From jsDelivr, repository route (works today)

`dist/` is committed, so the CDN serves the bundles straight from the repository and no npm publish
is involved. `@main` tracks every merged fix and works now; swap it for a tag such as `@v1.2.0` to
freeze a release once that tag has been pushed.

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/ErChulo/webIAN-freebuff@main/dist/actuarial-symbols.esm.js"></script>
```

```html
<script src="https://cdn.jsdelivr.net/gh/ErChulo/webIAN-freebuff@main/dist/actuarial-symbols.min.js"></script>
```

### From npm (needs the first publish)

`npm install actuarial-symbols` and the jsDelivr npm URL shown below work once `1.2.0` is on the
registry. Until that hand publish happens they answer 404, and the repository URLs above are the
ones to use.

```bash
npm install actuarial-symbols
```

```javascript
import 'actuarial-symbols';                 // the elements, and the 16 `act-` tags defined
import { defineActuarialSymbols } from 'actuarial-symbols/define'; // the classes, no automatic tags
import { renderTex } from 'actuarial-symbols/parser';              // the renderer alone, no DOM
```

```html
<!-- the IIFE, for a classic <script> -->
<script src="https://cdn.jsdelivr.net/npm/actuarial-symbols@1.2.0/dist/actuarial-symbols.min.js"></script>
```

The package is **ESM only**: `import` the entry, or a subpath. `require('actuarial-symbols')` does not
return an empty object any more — on Node 22.12 and later, and on 20.19 and later, it loads the ESM
entry and gives you its namespace; older lines throw `ERR_REQUIRE_ESM`. The CI `node-lines` job runs
this on 18, 20, 22 and 24. In Node, take the parser subpath:

```javascript
import { renderTex } from 'actuarial-symbols/parser'; // no document, no custom elements
```

| Entry | What it gives you |
| :-- | :-- |
| `actuarial-symbols` | the elements, and all 16 `act-` tags defined on import |
| `actuarial-symbols/define` | the same classes plus `defineActuarialSymbols({ prefix })`, with no tag defined for you |
| `actuarial-symbols/parser` | `renderTex`, `renderSymbol`, `renderTwoLet`, `escapeHtml` — no DOM, no side effects |
| `actuarial-symbols/cdn` | the IIFE bundle, for a classic `<script>` |

## Quick start

```html
<p>
  Endowment identity:
  <act-math>\Ax{\termxn} + \Ax{\pureendowxn} = \Ax{\endowxn}</act-math>
</p>

<p>
  Continuous joint annuity:
  <act-annuity x="xy" n="n" continuous></act-annuity>
</p>
```

Both forms compile to the same four-corner grid — one renderer draws them, and a parity test pins the
markup of each macro/element pair to the character. Use the macro form for notation authored by hand, and
the element form when the notation is data-driven, because changing an attribute re-renders the symbol.

Every member the types declare is a reflected property as well as an attribute:

```javascript
const ax = document.createElement('act-ax');
ax.x = 'x';            // same as setAttribute('x', 'x')
ax.n = 'n';
ax.due = true;         // boolean attributes take booleans
ax.prefix = '';        // null or '' removes the attribute
```

When more than one accent attribute is present the last one in this order wins:
`due` < `continuous` < `paidup` < `ring`.

## Not a LaTeX engine

`<act-math>` renders the `actuarialsymbol.dtx` and `actuarialangle.sty` macro set, plus `\infty` and the
TeX spacing commands `\,` `\:` `\;` `\!` `\quad` `\qquad` (and `\\`, which is dropped). It is not a
mathematics typesetter: `\sum`, `\frac`, `^`, `_`, `\delta`, `\tau` and the rest of general math do not render.
For those, set the mathematics in native MathML and keep each symbol in its own `<mtext>`, as
`examples/actuarial-paper.html` does; a page that also loads KaTeX or MathJax for general mathematics keeps
the symbol outside their delimiters, and a custom element cannot sit inside a KaTeX fraction, sum or
exponent.

## Repository layout

```
.
├─ src/                        library source (parser, elements, shared stylesheet)
├─ dist/                       built bundles, committed so jsDelivr can serve a tag
├─ assets/                     logo and favicon used by the READMEs
├─ demo/                       the SPA published to GitHub Pages
│  ├─ index.html               shell: header, theme bootstrap, mount point
│  ├─ main.js                  boot: theme, router, the two views
│  ├─ public/brand/            logo, icon and favicon copied into the build as-is
│  ├─ styles/app.css           application layout on top of Sumi.css
│  ├─ vendor/sumi.min.css      vendored baseline stylesheet (MIT)
│  ├─ lib/                     theme, router, persisted state, examples, reference data
│  ├─ views/                   playground (code + preview) and documentation
│  └─ components/              cheat-sheet dialog
├─ examples/kitchen-sink.html  every macro family on one page
├─ examples/katex-mathjax.html  KaTeX and MathJax on general mathematics, and the boundary
├─ examples/actuarial-paper.html  a paper layout: MathML equations and inline symbols
├─ test/                       node:test suite for the parser
├─ build.mjs                   esbuild bundling for the library
├─ index.d.ts                  TypeScript declarations
├─ vite.config.js              demo dev server and static build
├─ vercel.json                 zero-config Vercel project (alternative host)
└─ .github/workflows/
   ├─ browser-probes.yml       page probes, once per engine (Chromium, Firefox, WebKit)
   ├─ ci.yml                   tests, the four Node lines, dist/ freshness, demo build
   ├─ life-script-subset.yml   ℓ, ℒ and 𝒟 advance from the bundled face
   ├─ pages.yml                demo → GitHub Pages
   └─ release.yml              tag → build → GitHub release → npm
```

## Development

```bash
npm install          # also produces the lockfile the release workflow expects
npm test             # parser suite on node:test, no dependencies
npm run dev          # demo SPA on http://127.0.0.1:5173
npm run build        # library bundles into dist/
npm run build:demo   # static demo into demo/dist/
npm run preview      # serve the built demo
```

The demo imports the library straight from `src/`, so the site always exercises the current source rather than a stale bundle.

`dist/` is committed on purpose: `cdn.jsdelivr.net/gh/…@vX.Y.Z/dist/…` reads the tagged git tree, so run `npm run build` and commit the bundles whenever the library source changes.

## Releasing

Every push and pull request on `main` runs `.github/workflows/ci.yml`: tests, library build, a `dist/` freshness check and the demo build. A push to `main` also deploys the demo through `.github/workflows/pages.yml`.

To release, push a `v*.*.*` tag. `.github/workflows/release.yml` runs on Node 24 with npm ≥ 11.5.1,
fails if the tag and `package.json` disagree, runs the tests, builds the bundles, runs the browser probes
in Chromium, Firefox and WebKit, and only then creates the GitHub release and publishes with
[Trusted Publishing](https://docs.npmjs.com/trusted-publishers/) — no `NPM_TOKEN`, no `NODE_AUTH_TOKEN`,
provenance automatic. A tag with a hyphen (`v1.2.0-rc.1`) becomes a pre-release and goes to the npm `next`
tag, and only when the package already exists; a version that is already on npm skips the publish step and
still creates the GitHub release. The very first publish is done by hand, because Trusted Publishing needs
the package to exist.

## Credits

- Symbols and macro semantics: `actuarialsymbol.dtx` and `actuarialangle.sty`.
- Baseline stylesheet: [Sumi.css](https://github.com/vladocar/Sumi.css) v1.0.0, MIT, vendored at `demo/vendor/sumi.min.css`.

## License

MIT for the code, plus LPPL 1.3c for the bundled font subset, so `package.json` states
`"license": "MIT AND LPPL-1.3c"`. See [LICENSE](LICENSE) and [`licenses/`](licenses).

The bundled script-letter face ([`src/life-script-font.js`](https://github.com/ErChulo/webIAN-freebuff/blob/main/src/life-script-font.js), in this repository; the built bundles embed it) is a renamed subset of Latin Modern Math,
distributed under the GUST Font License ([GUST-FONT-LICENSE.txt](licenses/GUST-FONT-LICENSE.txt)),
an instance of the LaTeX Project Public License 1.3c ([LPPL-1.3c.txt](licenses/LPPL-1.3c.txt)).
[`licenses/LIFE-SCRIPT-SUBSET.md`](licenses/LIFE-SCRIPT-SUBSET.md) logs the changes and says where to
get the unmodified font.
