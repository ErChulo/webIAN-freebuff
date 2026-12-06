# actuarial-symbols

Zero-dependency Web Components that render actuarial notation with the page's own font.

Implements the complete **`actuarialsymbol.dtx`** and **`actuarialangle.sty`** macro set as custom elements. The notation inherits `font-family`, `font-size` and `color`, so the same symbols work in a sans-serif report, a monospaced model output and a dark interface — no MathJax, no KaTeX, no MathML pipeline, no runtime dependencies.

- **Playground:** a code pane and a live preview, with the library's own parser rendering every line.
- **Documentation:** install, an authoring guide for the four-corner grid, every element and attribute, every macro, the styling hooks, the JavaScript API, accessibility notes and troubleshooting.
- **Cheat sheet:** a searchable LaTeX widget that inserts any supported macro at the cursor.
- **Themes:** light and dark, chosen by the visitor and remembered between visits.

The exhaustive API reference also lives in [`README2.md`](README2.md).

## Live demo

The demo is a static single-page app in `demo/`, deployed to Vercel from this repository. To publish it once:

1. Open <https://vercel.com/new> and import `ErChulo/webIAN-freebuff`.
2. Press **Deploy**. `vercel.json` already sets the framework (Vite), the build command (`npm run build:demo`) and the output directory (`demo/dist`), so there is nothing to configure.

Every later push to `main` redeploys automatically. The demo lives at the project URL Vercel assigns, for example `https://webian-freebuff.vercel.app`, with the playground on `#/playground` and the documentation on `#/docs`.

## Install

```bash
npm install actuarial-symbols
```

```javascript
import 'actuarial-symbols';
```

Or load a bundle straight from jsDelivr, replacing `v1.1.1-rc.1` with the tag you released (or `@main` while working from the repository):

```html
<script type="module" src="https://cdn.jsdelivr.net/gh/ErChulo/webIAN-freebuff@v1.1.1-rc.1/dist/actuarial-symbols.esm.js"></script>
```

```html
<script src="https://cdn.jsdelivr.net/gh/ErChulo/webIAN-freebuff@v1.1.1-rc.1/dist/actuarial-symbols.min.js"></script>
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
├─ demo/                       the SPA published to Vercel
│  ├─ index.html               shell: header, theme bootstrap, mount point
│  ├─ main.js                  boot: theme, router, the two views
│  ├─ styles/app.css           application layout on top of Sumi.css
│  ├─ vendor/sumi.min.css      vendored baseline stylesheet (MIT)
│  ├─ lib/                     theme, router, persisted state, examples, reference data
│  ├─ views/                   playground (code + preview) and documentation
│  └─ components/              cheat-sheet dialog
├─ examples/kitchen-sink.html  every macro family on one page
├─ test/                       node:test suite for the parser
├─ build.mjs                   esbuild bundling for the library
├─ index.d.ts                  TypeScript declarations
├─ vite.config.js              demo dev server and static build
├─ vercel.json                 zero-config Vercel project
└─ .github/workflows/release.yml   tag → build → GitHub release → npm
```

## Development

```bash
npm install          # also produces the lockfile the release workflow expects
npm run dev          # demo SPA on http://127.0.0.1:5173
npm run build        # library bundles into dist/
npm run build:demo   # static demo into demo/dist/
npm run preview      # serve the built demo
```

The demo imports the library straight from `src/`, so the site always exercises the current source rather than a stale bundle.

`dist/` is committed on purpose: `cdn.jsdelivr.net/gh/…@vX.Y.Z/dist/…` reads the tagged git tree, so run `npm run build` and commit the bundles whenever the library source changes.

## Releasing

Push a `v*.*.*` tag. `.github/workflows/release.yml` runs `npm ci`, builds both bundles, attaches them to a GitHub release and publishes to npm when an `NPM_TOKEN` secret is configured.

## Credits

- Symbols and macro semantics: `actuarialsymbol.dtx` and `actuarialangle.sty`.
- Baseline stylesheet: [Sumi.css](https://github.com/vladocar/Sumi.css) v1.0.0, MIT, vendored at `demo/vendor/sumi.min.css`.

## License

MIT. See [LICENSE](LICENSE).
