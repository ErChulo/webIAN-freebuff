# actuarial-symbols

[![CI](https://github.com/ErChulo/webIAN-freebuff/actions/workflows/ci.yml/badge.svg?branch=main)](https://github.com/ErChulo/webIAN-freebuff/actions/workflows/ci.yml)
[![Pages](https://github.com/ErChulo/webIAN-freebuff/actions/workflows/pages.yml/badge.svg?branch=main)](https://erchulo.github.io/webIAN-freebuff/)
[![Browser probes](https://github.com/ErChulo/webIAN-freebuff/actions/workflows/browser-probes.yml/badge.svg?branch=main)](https://github.com/ErChulo/webIAN-freebuff/actions/workflows/browser-probes.yml)
[![Life-script subset](https://github.com/ErChulo/webIAN-freebuff/actions/workflows/life-script-subset.yml/badge.svg?branch=main)](https://github.com/ErChulo/webIAN-freebuff/actions/workflows/life-script-subset.yml)
[![jsDelivr](https://data.jsdelivr.com/v1/package/gh/ErChulo/webIAN-freebuff/badge)](https://www.jsdelivr.com/package/gh/ErChulo/webIAN-freebuff)
[![runtime dependencies](https://img.shields.io/badge/runtime%20dependencies-0-brightgreen)](package.json)
[![license](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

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

Two sample compositions are published beside it, so a reviewer can open them without a build:

- **<https://erchulo.github.io/webIAN-freebuff/examples/actuarial-paper.html>** — a paper layout: a
  justified measure, five numbered equations, an aligned derivation, a gallery of the harder notation
  (joint statuses, precedence above and below, two-letter symbols, multiple decrement, m-thly), tables
  that set the same quantities in KaTeX and in the page's own notation, and a d3 figure whose shaded
  area is a continuous temporary annuity.
- **<https://erchulo.github.io/webIAN-freebuff/examples/katex-mathjax.html>** — KaTeX, MathJax and the
  notation on one page, each engine drawing its own glyphs.

`.github/workflows/pages.yml` runs `npm run build:demo`, then publishes the demo with `dist/` and
`examples/` copied beside it, so the samples import the bundle from the same commit. `vercel.json` is kept
as a zero-config alternative: importing the repository at <https://vercel.com/new> and pressing **Deploy**
works the same way (it builds the demo only).

## Install

### From jsDelivr (available today)

`dist/` is committed, so the CDN serves the bundles from the repository and needs no registry publish. `@main`
tracks every merged fix; swap it for a tag such as `@v1.1.2` to freeze a release:

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/ErChulo/webIAN-freebuff@main/dist/actuarial-symbols.esm.js"></script>
```

```html
<script src="https://cdn.jsdelivr.net/gh/ErChulo/webIAN-freebuff@main/dist/actuarial-symbols.min.js"></script>
```

### From npm (after the first publish)

`actuarial-symbols` is **not on the npm registry yet**: `npm install actuarial-symbols` works only after the first publish from a release tag. Until that happens, use a CDN bundle above, or clone the repository and import `src/actuarial-symbols.js` directly.

```bash
npm install actuarial-symbols   # works once the package is published
```

```javascript
import 'actuarial-symbols';
```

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

Both forms compile to the same four-corner grid. Use the macro form for notation authored by hand, and the element form when the notation is data-driven, because changing an attribute re-renders the symbol.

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
├─ examples/katex-mathjax.html  the notation beside KaTeX and MathJax, with equations
├─ examples/actuarial-paper.html  a paper layout: KaTeX equations and inline symbols
├─ test/                       node:test suite for the parser
├─ build.mjs                   esbuild bundling for the library
├─ index.d.ts                  TypeScript declarations
├─ vite.config.js              demo dev server and static build
├─ vercel.json                 zero-config Vercel project (alternative host)
└─ .github/workflows/
   ├─ ci.yml                   tests, library build, dist/ freshness, demo build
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

To release, push a `v*.*.*` tag. `.github/workflows/release.yml` installs with `npm ci`, fails if the tag and `package.json` disagree, runs the tests, builds both bundles and attaches them to a GitHub release. It publishes to npm only when an `NPM_TOKEN` secret is configured; a tag containing a hyphen (`v1.1.1-rc.2`) becomes a GitHub pre-release and goes to the npm `next` tag instead of `latest`.

## Credits

- Symbols and macro semantics: `actuarialsymbol.dtx` and `actuarialangle.sty`.
- Baseline stylesheet: [Sumi.css](https://github.com/vladocar/Sumi.css) v1.0.0, MIT, vendored at `demo/vendor/sumi.min.css`.

## License

MIT for the code. See [LICENSE](LICENSE).

The bundled script-letter face in `src/life-script-font.js` is a renamed subset of Latin Modern Math,
distributed under the GUST Font License ([GUST-FONT-LICENSE.txt](licenses/GUST-FONT-LICENSE.txt)),
an instance of the LaTeX Project Public License 1.3c ([LPPL-1.3c.txt](licenses/LPPL-1.3c.txt)).
[`licenses/LIFE-SCRIPT-SUBSET.md`](licenses/LIFE-SCRIPT-SUBSET.md) logs the changes and says where to
get the unmodified font.
