# Changelog

All notable changes to `actuarial-symbols`. Versions follow [SemVer](https://semver.org/).

## 1.2.0 — 2026-12-08

The stable cut of `1.2.0-rc.4`, the audited tree. It carries the `1.1.2`
rendering fixes, the entry points, reflected properties and spacing macros of
`1.2.0-rc.1`, the release pipeline of `1.2.0-rc.3`, and the corrections in
`1.2.0-rc.4`. No candidate exposed a defect after those fixes.

### Fixed

- **The sample pages drew actuarial notation with KaTeX.** The paper's equation (5),
  `{}_{t}V_{x:\overline{n}|} = A_{x+t:\overline{n-t}|} - P_{x:\overline{n}|}\,\ddot{a}_{x+t:\overline{n-t}|}`,
  was three approximations in a maths engine's face: `\ddot{a}` has no declared angle, `\overline{n-t}|`
  is another face's rule, and `{}_{t}V` is not the V grid. Every sample now sets its mathematics in native
  MathML and every actuarial symbol with the component inside `<mtext>`, so the angle, the roof and the
  corners are the component's own. KaTeX remains only on `examples/katex-mathjax.html`, for general
  mathematics, with the boundary stated; `test/examples-math.test.js` fails if an actuarial token returns
  to a maths delimiter or a component appears inside MathML outside `<mtext>`.
- **The samples' sideways blocks could not be reached with the keyboard.** A block wider than the text
  column scrolled by drag or trackpad only. Every block that overflows now takes a tab stop, announces
  itself as a named group (the table's caption, the equation's number, or what kind of block it is),
  scrolls with the arrow keys, and lights a focus ring; `tools/pdf-deltas/scroll-focus.mjs` walks the
  tab order in Chromium, Firefox and WebKit on every push and scrolls each block to its far end.
- **Numbered equations on the coexistence page ran off a phone screen.** At 320-390 px the page was
  406 px wide, because the display maths in `examples/katex-mathjax.html` was wider than its box and
  painted under the "(n)" label and past the edge. The number is a grid column and the maths scrolls in
  its own box now; below 34rem the number drops under the equation, as the paper sets it. The same
  browser check found the specimen spread 367 px wide at 320 px, from a 343 px comparison table, and
  419 px while a Mermaid diagram's source was wider than its box. The table and the diagrams scroll
  inside the text column now, and `tools/pdf-deltas/mobile-width.mjs` measures all five samples at 280,
  320 and 360 px in Chromium, Firefox and WebKit on every push, refusing a page that answers 404 or draws
  no component.

### Documentation

- The install section says which jsDelivr route works today (the repository
  `gh/` route, which needs no publish) and which one waits for the first
  `npm publish`; before that, both `npm install` and the `cdn.jsdelivr.net/npm/`
  URL answer 404.
- The repository layout lists all five workflows, and `test/docs.test.js` now
  fails when a workflow file and that list disagree.
- The playground has a **Gallery** tab: the five sample compositions as cards with a thumbnail
  each, linking to the published pages. The README lists the same five with thumbnails instead of a
  bullet per sample, so the repository page shows them too.
- `examples/showcase.html` is a specimen spread published with the samples: the harder notation
  in running prose, MathML display arrays, a canvas survivorship plot, generated figures, two
  Mermaid diagrams and a short H.264 clip, with its media in `examples/media/`.
- `RELEASE_AUDIT.md` records `v1.2.0-rc.4`'s annotated tag object
  (`15d334d`) separately from the commit it points at (`aed10c3`).

## 1.2.0-rc.4 — 2026-12-08

A candidate cut from the audited `main`; `v1.2.0-rc.3` stays where it is. Its
value is a rendering correction for the three prefix macros and a type/runtime
agreement for the shorthands.

### Fixed

- **`\premium`, `\reserve` and `\paidup` no longer open the line spacing.** The
  benefit was nested as its own grid inside the parentheses, and that grid
  carried `padding: var(--act-row-offset) 0` a second time: at 40 px the box
  measured 101.77 px against the flat form's 72.98, and a paragraph line grew by
  14.4 px more than the line with `\actsymb[t][][P]{A}{x}`. The nested block
  padding is now zero (`.prefix-wrap .principal .grid`); the box, the paragraph
  delta and every cell match the flat form at 0.000 px in Chromium, Firefox and
  WebKit at 16 and 40 px, and the script cells — which had sat 0.36 em low —
  now sit where the flat form draws them.
- **The shorthands no longer accept typed properties that do nothing.**
  `ActShorthand` inherited `principal`, `ul`, `ll`, `lr` and `accent` from
  `ActSymb`, and the accessors wrote attributes the shorthand never read. Both
  classes now share a `SymbolBase` that owns the rendering, and the shorthand
  type declares only its own members — breaking for TypeScript, where
  `ActShorthand` no longer extends `ActSymb`. A test reads `index.d.ts`, sets a
  probe value for every declared member of all 16 tags and requires the shadow
  root to change, so a typed member with no effect fails the suite;
  `npm run test:types` compiles a strict consumer whose `@ts-expect-error`
  lines fail if any of the five members comes back.
- **`\ ` is an interword space.** The control space reached the error branch and
  printed `.err`; it now emits a plain space. The width macros are unchanged.
- **The parser bundle stops exporting `barClass`**, which `parser.d.ts` never
  declared; the renderers still call it internally.

### Packaging

- `src/` no longer ships: no `exports` entry reached it, and the bundles carry
  the same code. The tarball is 13 paths and 81.4 kB packed.
- Every bundle opens with a notice naming the embedded Latin Modern Math subset,
  its copyright, the GUST Font License and the licence files that ship with it,
  so a CDN user has the notice inside the one file they load.

## 1.2.0-rc.3 — 2026-12-08

A candidate whose value is in the pipeline rather than the page. A tag now runs
the Node 18/20/22/24 import and require checks through the reusable CI workflow
and dry-runs `npm publish`, and a test pins the tarball's exact 22 paths, so a
stray screenshot, source map or `.env` fails the suite instead of riding along.
`dist/` is byte-identical to `1.2.0-rc.2`: no rendering, API or packaging change.

## 1.2.0-rc.2 — 2026-12-08

A candidate cut from the audited `main`, with no rendering or packaging change
for a page. Against the `v1.2.0-rc.1` tag it removes one export the renderer
unification left behind — `barClass`, which `src/actuarial-symbols.js` imported
only to re-export, 41 bytes across three bundles — and it adds the CI
`node-lines` job that executes `import` and `require()` on Node 18, 20, 22 and
24, plus the audit check that fails the suite when `dist/` or the tarball no
longer matches the sizes in `RELEASE_AUDIT.md`. Nothing was published: this tag
exercises the release workflow, and the npm step leaves npm alone.

## 1.2.0-rc.1 — 2026-12-08

A minor release: it adds entry points (`./parser`, `./define`, `./cdn`),
reflected properties and the spacing macros, and it repairs the module
contract. There are no runtime dependencies and no rendering change that a
reference row in `refs/render-deltas.md` contradicts.

### Breaking

- **ESM only.** `main`, `module` and `exports["."].default` are the ESM bundle.
  `require('actuarial-symbols')` no longer resolves to the IIFE and can no
  longer return an empty object: on Node 22.12 and later it loads the ESM entry
  and hands back its namespace, below that it throws `ERR_REQUIRE_ESM`. A
  classic `<script>` uses `actuarial-symbols/cdn`, and Node code that only needs
  the renderer uses `actuarial-symbols/parser`.

### Fixed

- **One renderer.** `<act-symb>`, the shorthands and `<act-twolet>` re-implemented
  the grid, and drifted: the prefix carried no corners, so `\premium[t]{\Ax{x}}`
  and `<act-symb prefix="P" ll="t" principal="A" lr="x">` disagreed about which
  symbol the left script belongs to; the element path never added `.freq` or
  `.stacked`, and its `barClass` tested capitals only, so a bar over `k`, `b`,
  `d`, `f`, `h`, `l` or `t` sat on the x-height. Both paths now call
  `renderSymbol()`, `<act-twolet>` calls `renderTwoLet()`, and the element owns
  no markup. A structural parity test pins seven macro/element pairs to the
  character, and a page probe compares their boxes in three engines.
- **Properties exist at runtime.** Every member `index.d.ts` declares is now a
  reflected accessor: strings read and write their attribute, `null` and `''`
  remove it, booleans use `hasAttribute`/`toggleAttribute`. A value assigned
  before the element upgraded is moved onto its attribute. The accent conflict
  order is documented and tested: `due` < `continuous` < `paidup` < `ring`.
- **`<act-math>` listens again after a reconnection.** `connectedCallback` only
  created the `MutationObserver` when none existed, and `disconnectedCallback`
  kept the object, so a removed and re-inserted element never rendered an edit
  again. The observer is restarted on every connection, and an attribute change
  while detached no longer renders into a shadow root nobody sees.
- **The TeX spacing macros.** `\,` `\:` `\;` `\!` printed as a backslash and a
  character, with no error mark. They now draw TeX's widths (3/18, 4/18, 5/18
  and −3/18 em) and `\quad`/`\qquad` draw 1 em and 2 em; `\\` is dropped, because
  a break inside inline notation splits a grid. Any other backslash plus a
  non-letter is marked like an unknown macro instead of passing through.
- **The licence field.** `"license": "MIT"` became `"MIT AND LPPL-1.3c"`: the
  bundled face is a Latin Modern Math subset, and `licenses/LIFE-SCRIPT-SUBSET.md`
  records the GUST Font License as an instance of LPPL 1.3c. `README2.md` now
  ships in the tarball, so the README's link to it resolves on npmjs.com.
- **A release workflow that can publish without a token.** Node 24, npm ≥ 11.5.1,
  job-level `contents: write` and `id-token: write`, no `NPM_TOKEN` conditions
  and no `NODE_AUTH_TOKEN`. A pre-release tag publishes with `--tag next` only
  when the package already exists, an already-published version skips npm and
  still creates the GitHub release, and the publish job needs the verify and
  browser jobs of the same workflow.

### Added

- `actuarial-symbols/parser`: `renderTex`, `renderSymbol`, `renderTwoLet` and
  `escapeHtml` as a DOM-free module with its own `parser.d.ts`.
- `actuarial-symbols/define`: the classes and `defineActuarialSymbols({ prefix })`
  without the automatic registration the package root performs. The function
  returns the tags it defined.
- `actuarial-symbols/cdn`: the IIFE bundle, for a classic `<script>`.

### Hardening

- `escapeHtml` escapes `"` and `'` as well as `&`, `<` and `>`.
- The ink metrics cache is a 64-entry LRU (`src/ink-cache.js`) instead of an
  unbounded `Map`; a page that sets many sizes on many faces no longer grows it
  for the life of the document.
- A tag another copy already defined is left alone with one `console.warn`
  naming both versions, instead of being skipped silently.
- No `eval`, no `new Function`, and the spacing macros are stylesheet classes
  rather than `style` attributes, so a strict CSP needs `font-src data:` for the
  bundled face and nothing for the renderer. `innerHTML` assignments are not
  Trusted Types compatible; that limit is documented, not worked around.
## 1.1.2 — 2026-12-08

### Fixed

- A joint-status roof reserves the reach of its splayed legs inside its own box. The legs rotate
  about their top centre, so their feet sat outside the element by `h·sin 20.6° + half a stroke`
  (about 0.16em): at the end of a line that ink belonged to nothing, and a printed page grew a 3px
  horizontal scroll in Firefox (measured on `examples/actuarial-paper.html` at a 390px page box).
  `.roof` now carries `--act-roof-reserve` as padding on both sides and insets the rule and the legs
  by it, so the drawn geometry is unchanged and the feet are inside the box. `\overline` has no
  legs and is untouched.

### Added

- `tools/pdf-deltas/roof-containment.mjs`: a page probe that measures every roof leg against
  the roof's own box at body size and inside a status, at a 16px and a 200px em and at device
  pixel ratio 1 and 2, in Chromium, Firefox and WebKit — the check that would have caught the
  printed 3px. `test/probe-coverage.test.js` pins it, and `.github/workflows/browser-probes.yml`
  runs it once per engine.
- `--act-roof-reserve` is documented in `README2.md` and in the demo's controls table, where
  the docs audit requires every custom property the stylesheet uses to appear.

## 1.1.1 — 2026-12-08

Stable release. The published files are identical to `1.1.1-rc.2` apart from the version: `dist/`,
`src/`, `licenses/` and `index.d.ts` did not change between the two tags, so this release is a
statement about the candidate rather than a change to the library.

### Documentation

- The two sample compositions are published with the demo, so they open by URL instead of needing a
  clone: `examples/actuarial-paper.html` (a paper layout with numbered equations, an aligned
  derivation, and a table of the same quantities in KaTeX and in the page's notation) and
  `examples/katex-mathjax.html` (the notation beside both renderers). `pages.yml` uploads the demo,
  `dist/` and `examples/` as one site, so the samples import the bundle from the same commit.
- `README.md` lists both sample URLs and pins its CDN example at `@v1.1.1`.

### Release

- First stable tag since `1.1.0`: no hyphen, so `release.yml` copies both bundles, `index.d.ts` and
  the README onto a GitHub release that is not a pre-release, and publishes to npm `latest` when the
  `NPM_TOKEN` secret is set.

## 1.1.1-rc.2 — 2026-12-08

Second release candidate: everything cut for `1.1.1-rc.1` plus the browser probe suite, the bundled
script-letter face and the rendering fixes that followed it. `1.1.1` final is this tree unchanged
unless a probe finds something first.

### Added

- `tools/pdf-deltas/`: browser probes, run once per engine — Chromium, Firefox and WebKit — by
  `.github/workflows/browser-probes.yml` and `.github/workflows/life-script-subset.yml`:
  - the angle tail's tie: one `--act-angle-tail` moves the stroke and the tuck by the same number of
    pixels, at a 200 px em and at 24 px, from a page rule, an inline value and an absolute length;
  - the lower tuck's cascade: an authored `--act-lower-tuck` on the symbol or on `:root` reaches the
    number and is not overwritten by the element's own measurement;
  - the `:has()`-less fallback: with the run rule deleted from the stylesheet, a plain run staggers by
    the measured tuck and the starred form stays level, at 200 px and 24 px, at DPR 1 and 2;
  - the script subset: ℓ, ℒ and 𝒟 advance by the bundled face's own widths, and each is gone when the
    subset is switched off;
  - KaTeX coexistence: a KaTeX formula beside the component keeps its own families, widths and
    positions with the bundle's document-wide `@font-face` loaded.
- `test/probe-coverage.test.js` under `npm test`: every probe has a workflow, every workflow runs it
  in all three engines, and each installs the engines and the packages the probe loads.
- `tools/pdf-deltas/load-playwright.mjs`: a probe that cannot import Playwright stops with the
  `PLAYWRIGHT_MODULE` command to run, instead of a module-not-found stack.
- The three script letters bundled: `src/life-script-font.js` carries a renamed subset of Latin
  Modern Math for ℓ, ℒ and 𝒟 and registers it with the document, so the life table needs no math face
  on the host. `licenses/` carries the GUST Font License, LPPL 1.3c and the subset's change log.
- `tools/pdf-deltas/run-deltas.py`, one ordered command for the PDF comparison; `regen-tables.py` and
  `audit-table.py`, the writer and the checker for the tables in `refs/render-deltas.md`.

### Changed

- The angle's tail is one declaration, `--act-angle-tail` on the symbol, read by both the stroke and
  the tuck, so a page that retunes it moves the two together.
- The lower precedence index sits on a measured row, 0.15 em above its status, and a run of lower
  indices aligns at the starred tuck. The starred tuck is no longer in a rule with `:has()`, so an
  engine without `:has()` keeps the starred form level.
- `--act-lower-tuck` set by the page wins over the element's measurement, which now takes its own
  inline write back out before asking the cascade.

### Fixed

- Roof legs, overline and bar accents hang off their symbols, and a joint rule drops onto the grid.
- Prefixed scripts are set outside the parentheses, and the PDF's accents are matched.
- A two-letter `(m)` keeps its superscript baseline; `\ddot` and `\mathring` are recognised.
- The angle clears an ascender, keeps an index off its new top rule and hangs off the x-height; the
  roof is trimmed. The demo header and footer fit a 320 px column.

### Documentation

- `refs/render-deltas.md` regenerated from the pipeline: every row measured on its own baseline, the
  over-0.05 rows recorded with cause and status, and the tables audited cell by cell.
- The docs' controls table lists every custom property and is tested against the stylesheet, and the
  no-`:has()` fallback is named where the level claim is made.
- `tools/pdf-deltas/README.md` documents each probe and why `capture.mjs` captures in Chromium only,
  with the three-engine measurements behind that choice.

### Release workflow

- The demo is deployed from its own job, so the Pages artifact lookup cannot race the upload.

## 1.1.1-rc.1 — 2026-12-06

First release candidate. `v1.1.0` stays as it was; this tag adds the test suite,
the parser hardening and the repository cleanup.

### Added

- `npm test`, a `node:test` suite with no dependencies beyond Node itself:
  - a golden case per macro family documented in `README2.md` (core grid, angles,
    joint-life, precedence, star variants, increasing/decreasing, premium/reserve/paid-up),
    asserting the exact HTML `renderTex` produces;
  - escape cases: `<script>`, `<img onerror>` and quote-bearing input must stay text,
    with every emitted tag checked against the `<span>` whitelist;
  - robustness cases: `\Ax{`, `}}}{{{`, `\`, `\unknown{a}`, an empty string and `\Ax[`
    must not throw, and 20 000 repeated macros must render in under two seconds;
  - a depth case: 3000 nested macros must not raise `RangeError`.
- `.github/workflows/ci.yml`: on every push and pull request to `main`, install with
  `npm ci`, run the tests, build the library, fail if the committed `dist/` is stale,
  and build the demo.

### Changed

- `renderTex` now carries a nesting depth and stops at 200 levels, emitting the
  remaining input as escaped text. Deeply nested macros used to overflow the call
  stack; rendering is unchanged for realistic input, which the golden tests pin down.
- `vite` 6.4 and `esbuild` 0.25 replace vite 5.4 and esbuild 0.24. `npm audit`
  reports no vulnerabilities (esbuild 0.24.2 carried GHSA-67mh-4wv8-2f99), and the
  committed bundles are rebuilt with the new minifier.

### Documentation

- Removed the stale `docs/` archive of the `v1.1.0` tree and the drifted copy of the
  release workflow; the repository layout in `README.md` no longer lists them.
- `README2.md` links the real repository instead of `<your-username>/actuarial-symbols`,
  and every CDN example points at `v1.1.1-rc.1`.
- The install section of `README.md` leads with the jsDelivr bundles, which work today,
  and states that `npm install actuarial-symbols` only works after the first publish
  to the registry.
- The demo header and its documentation view show the current version.

### Release workflow

- Runs the test suite before building.
- Fails when `package.json` disagrees with the pushed tag.
- Marks tags containing a hyphen as GitHub pre-releases and publishes them to the npm
  `next` tag instead of `latest`.

## 1.1.0

Initial release: Web Components implementing the `actuarialsymbol.dtx` and
`actuarialangle.sty` macro set, a playground and documentation SPA in `demo/`, and
jsDelivr-served bundles in `dist/`.
