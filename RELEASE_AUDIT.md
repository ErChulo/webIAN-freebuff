# RELEASE_AUDIT — `actuarial-symbols` 1.2.0

Every line below is a command that ran on this machine or a workflow run cited by
URL. Where a check was not run, it says `NOT EXECUTED` and why. A skipped check
is not a pass.

Status: **FINAL** — `1.2.0` is published, the user revoked the publish token, and
the release is closed.

## Identity

| Item | Value |
| :-- | :-- |
| Version | `1.2.0` |
| `package.json`, `package-lock.json`, `src/version.js`, CHANGELOG | all `1.2.0` (`test/version.test.js`) |
| Version commit (`main` when 1.2.0 was set) | `70d3b5128280fb1a4a8f4c93bfb46ec05f206b69` |
| Its tree | `1fac525fb68827f1668dcbacd9ea0bb2318ef66c` |
| Commits after it | `ecac761` (the `node-lines` job; the leftover `barClass` re-export removed), `2a3ef0f` (audit corrections), then the visual-gate correction, the `audit-numbers` test, the candidate notes, the `v1.2.0-rc.3` tag, and this round (C1, C2, N1–N4) at `4f8704f`, with `aed10c3` fixing the Node-lines check that still expected five parser exports, then the install docs for the published package at `6ab5f3c` and the consumer re-measure at `b4cd6e4`, the publish dry-run skip at `a0fd929`, and the close-out at `cc25d5e` (this file only). Every size below is measured on that `dist/`, whose digest `test/audit-numbers.test.js` pins |
| Last tag | `v1.2.0`, annotated (`git cat-file -t` → `tag`): the tag object is `2bf979618cfbe49176195df6f68693f9b584f072` (`git rev-parse v1.2.0`) and the commit it points at is `a0fd92908b2e72589d8281a92b4a821cd0584c4d` (`git rev-parse 'v1.2.0^{commit}'`), tree `b0c8c91c0e3240a964c4643f99b299235b0adc7a`. Normal release with 8 assets. The tag was moved once: its first object `6d79b26` pointed at `0cd5a75` and its run failed in `verify` because `npm publish --dry-run` refuses an existing version; `a0fd929` changes only `.github/workflows/release.yml` (not in the tarball), so the published bytes are the same. `v1.2.0-rc.4` stays on `15d334d`/`aed10c3`, the earlier candidates unmoved |
| npm | `npm view actuarial-symbols version` → `1.2.0`, `dist-tags.latest` → `1.2.0` (`npm view actuarial-symbols@1.2.0` was `E404` before the publish). The registry keeps a `0.0.0-stage` placeholder from the staged first publish; it is not `latest`. The published tarball is 83 650 bytes, `sha256 8c45ab118d7ec5a153c4a5cc742ac40fb5d8a6b7bfb007eaa928df217ab4b03b` — the same bytes measured below |
| Node / npm used locally | `v22.23.4` / `10.9.9` (the release job installs its own npm) |

This file was the release commit's text. The tag `v1.2.0` points at `a0fd929`,
which added it; the close-out commit `cc25d5e` changes only this file, so the
tagged tree, `dist/` and the published tarball are the same. A file cannot
contain the SHA of the commit that adds it, so the `dist/` digest below is what
pins the measured bytes.

## Defects and hardening

| Id | Status | Files | Proof |
| :-- | :-- | :-- | :-- |
| D1 ESM entry | fixed | `package.json`, `build.mjs`, `src/auto.js`, `test/version.test.js` | manifest assertions; outside-repo consumers: `import` and `require` (12 names, never `{}`); the `node-lines` job repeats it on 18, 20, 22 and 24; IIFE in a classic `<script>` |
| D2 two engines | fixed | `src/parser.js` (`renderSymbol`, `renderTwoLet`), `src/actuarial-symbols.js`, `test/elements.test.js`, `tools/pdf-deltas/engine-parity.mjs` | 7 macro/element pairs identical to the character in Node, and equal boxes in Chromium 159.0.8154.6, Firefox 159, WebKit 27.2 |
| D3 typed properties | fixed | `index.d.ts`, `src/actuarial-symbols.js`, `test/elements.test.js`, `/tmp/consumers/consumer.ts` | every declared member reflects; `tsc --noEmit --strict` consumer exit 0 |
| D4 reconnection | fixed | `src/actuarial-symbols.js`, `test/elements.test.js`, `tools/pdf-deltas/lifecycle-reconnect.mjs` | reattach+edit renders; 1000 cycles add no registration; probe passes in three engines |
| D5 spacing macros | fixed | `src/parser.js`, `src/styles.js`, `test/spacing.test.js` | `\,` `\:` `\;` `\!` `\quad` `\qquad` draw widths, `\\` dropped, other escapes marked |
| D6 licence field | fixed | `package.json`, `test/licenses.test.js`, `test/version.test.js`, `README.md` | field `MIT AND LPPL-1.3c`, both texts ship, `licenses/LIFE-SCRIPT-SUBSET.md` quoted |
| D7 release workflow | fixed | `.github/workflows/release.yml`, `.github/workflows/browser-probes.yml` | Node 24, npm ≥ 11.5.1 check, no token conditions, `needs: [verify, browsers]`; a candidate tag (`v1.2.0-rc.2`) may name the version it is a candidate of, and the publish step skips npm for it by name rather than by the package's absence; `release` needs `[verify, browsers, ci]`, so a tag also runs the import/require matrix through the reusable CI workflow |
| H1 escaping | fixed | `src/parser.js`, `test/parser.test.js`, `test/spacing.test.js` | quotes escaped; 6 payloads × 6 positions leave no live markup |
| H2 ink cache | fixed | `src/ink-cache.js`, `src/actuarial-symbols.js`, `test/ink-cache.test.js` | 64-entry LRU, eviction and recency tested |
| H3 define entry | added | `src/actuarial-symbols.js` → `dist/define.esm.js`, `index.d.ts`, `test/elements.test.js` | prefix define returns 16 tags, default names untouched |
| H4 duplicate tag | added | `src/actuarial-symbols.js`, `test/elements.test.js` | one warning naming both versions; the other copy keeps the tag |
| H5 pure parser | verified | `dist/parser.esm.js`, `parser.d.ts` | imported in Node with no DOM: `renderTex`, `renderSymbol`, `renderTwoLet`, `escapeHtml` |
| H6 CSP | verified, limited | `tools/pdf-deltas/csp.mjs`, `README.md`, `README2.md` | strict header, zero violations in three engines; Trusted Types documented as a limit, not claimed |

## Review round: C1, C2, C3 and N1–N4

| Id | Status | Files | Proof |
| :-- | :-- | :-- | :-- |
| C1 nested benefit grid | fixed | `src/styles.js` (`.prefix-wrap .principal .grid { padding-block: 0 }`), `tools/pdf-deltas/prefix-height.mjs`, `tools/pdf-deltas/engine-parity.mjs`, `.github/workflows/browser-probes.yml`, `test/elements.test.js` | measured on the rebuild without the rule and with it, in Chromium 159.0.8154.6, Firefox 159 and WebKit 27.2: box height at 40 px 101.77 / 101.70 / 102.16 → 72.98 / 72.90 / 73.38, equal to `\actsymb[t][][P]{A}{x}` at +0.000 px (acceptance 1); at 16 px 40.27 / 41.40 / 40.33 → 28.77 / 29.87 / 28.83, also +0.000; paragraph Δ of each prefix equals the flat form's at ±0.000 px (acceptance 2); every cell, measured against a text span on the same line, matches the flat form to 0.000 px, and the one cell of the box that did not move on the page (the benefit, 29.75 px before and after) stayed put while the script cells rose by the 0.36 em they had sat low (acceptance 3, see the note below). The `premium benefit grid` pair in `engine-parity.mjs` passes in the same three engines with equal heights (44.16 / 43.52 / 44.50) and a width 1.91 px wider, which the pair reports instead of comparing |
| C2 silent shorthand properties | fixed, breaking for types | `src/actuarial-symbols.js` (`SymbolBase`), `index.d.ts`, `test/properties.test.js`, `types/consumer.ts`, `types/tsconfig.json`, `package.json`, `README2.md`, `.github/workflows/ci.yml`, `.github/workflows/release.yml` | `test/properties.test.js` parses `index.d.ts` per class, maps the 16 tags through `HTMLElementTagNameMap`, sets a probe value for every declared member and requires the shadow root to change; a declared member with no probe fails, so a new typed member cannot be added silently. It also asserts that no accessor for `principal`, `ul`, `ll`, `lr` or `accent` exists on the shorthand prototype. `npm run test:types` compiles `types/consumer.ts` with `--strict`; its three `@ts-expect-error` lines make `tsc` fail if any of those members comes back. `README2.md` no longer promises them |
| C3 pipeline never ran on a tag | fixed at `v1.2.0-rc.3`, extended here | `.github/workflows/release.yml`, `.github/workflows/browser-probes.yml`, `CHANGELOG.md` | `v1.2.0-rc.3` ran `verify`, `browsers`, `ci` and `release` green (run 48005176901, below). `v1.2.0-rc.4` is the first tag that also runs the current workflow: `actions/checkout@v7`, `actions/setup-node@v7` and `package-manager-cache: false` on both release setups, so v5+ cannot start caching the publish path. Its run is recorded under Runs |
| C4 KaTeX-drawn notation in the samples | fixed | `examples/actuarial-paper.html`, `examples/showcase.html`, `examples/katex-mathjax.html`, `test/examples-math.test.js`, `README.md`, `README2.md`, `CHANGELOG.md`, `demo/views/gallery.js` | the samples no longer ask a maths engine to draw a symbol: the mathematics is native MathML and each actuarial atom is `<act-math>` inside `<mtext>`. Measured in a three-engine spike before adoption (Chromium 159.0.8154.6, Firefox 159, WebKit 27.2): all 13 atoms parsed and upgraded to `.grid`, 0 `.err`; identity baseline against the neighbouring `<mo>` 0.00 / 0.00 / 0.01 px; fraction axis 0 / 0 / 0.7 px with the numerator above the denominator; `display="block"` centred at a 0.00 px offset; the `<mtext>` stayed in the page face. One construct was rejected by measurement: a component inside `<msub>` renders 12.78 / 18 / 12.78 px, because Firefox does not apply math-depth scaling to HTML children, so no page puts one there. On the shipped pages, 69/69 components (paper) and 29/29 (showcase) upgraded with 0 `.err` in all three engines, with 10 `<math>` elements and 17 atoms on the paper; the fraction's fixed 4.97 px rule gap left the numerator's subscript on the rule, so the page's CSS adds `padding-bottom` to a fraction token (measured 3 px of clearance; the component itself is unchanged). The drawn rule was then located in each element's own pixels and compared with the `=` operator's centre: 1.44 px Chromium, 1.03 Firefox, 0.42 WebKit — the rule is one device pixel, so its centre quantises to half a pixel. No TeX parity is claimed |
| C5 numbered equations on phones | fixed | `examples/katex-mathjax.html`, `demo/public/gallery/katex.jpg` | measured in Chromium at 320, 360 and 390 px before the fix: the document's `scrollWidth` was 406 px at every one of those widths, because equation (4) held 344 px of display maths in a 197-267 px box and painted to x = 405.6 — past the viewport edge and under the "(4)" label, which was pinned to the right edge of `.eq`. The label is a grid column and the maths is a scroll box now: at 240, 280 and 320 px `scrollWidth` equals the viewport, each `.eq`'s `scrollWidth` equals its `clientWidth`, and the maths scrolls inside its column (the KaTeX wrapper 247 px in 200 px at a 240 px viewport, the MathJax container 344 px in 200 px); below 34rem the number drops under the equation, as the paper sets it. At 1000 px the maths column ends 31 px before the label. The regenerated `katex.jpg` differs from the previous image in 1.81% of its pixels, which is the layout above the fold; a write run left the other four thumbnails byte-identical |
| C7 sideways blocks reached by pointer only | fixed | `examples/scroll-focus.js`, `examples/showcase.html`, `examples/actuarial-paper.html`, `examples/katex-mathjax.html`, `examples/report.html`, `tools/pdf-deltas/scroll-focus.mjs`, `demo/views/gallery.js`, `.github/workflows/browser-probes.yml`, `test/probe-coverage.test.js`, `CHANGELOG.md` | measured in Chromium, Firefox and WebKit at 240 and 320 px: the blocks that scrolled sideways had no tab stop, so a keyboard reader could not move them. `examples/scroll-focus.js` uses the same computed test as the probe — a block whose `overflow-x` is auto or scroll and whose content is wider than its box — sets `tabindex="0"` and a `role="group"` with an `aria-label` taken from the context (the equation's `data-label` or `.eq-num` as "Equation (4)", "Table, scrollable" for a table wrapper whose own caption follows so it is read once, "Code sample" for a `pre`), adds the missing caption to the specimen spread's comparison table as visually hidden text, and removes only the attributes it added, so MathJax's own `tabindex="0"` survives. The four pages draw a `:focus-visible` outline 2 px wide. `scroll-focus.mjs` walks the real tab order, requires every box to be named, then presses ArrowRight until the block holds still for 100 ms: 30 page and width cases, every scroll box reached by Tab, every one scrolled to its far end, every one showing the outline. It also refuses a page whose notation did not draw (0 `act-math` components), like `mobile-width.mjs`. The number of overflowing boxes depends on the engine's fonts — the specimen spread has 4 in Chromium and 3 in Firefox and WebKit at the same width |
| C6 samples wider than a phone screen | fixed | `examples/showcase.html`, `examples/actuarial-paper.html`, `tools/pdf-deltas/mobile-width.mjs`, `.github/workflows/browser-probes.yml`, `test/probe-coverage.test.js`, `CHANGELOG.md` | measured in Chromium: at 320 and 360 px the specimen spread's document was 367 px wide, because `table.pair`'s min-content width is 343 px and it had no scroll box; the table now sits in a `.scroller` and the page's `scrollWidth` equals the viewport. The same pass found the page at 419 px in Firefox and WebKit while a Mermaid diagram's source was 394 px in a 272 px `<pre>` with visible overflow, so `.mermaid` is a scroll box too; the card and figure grids kept 240 px and 256 px tracks in a 192 px column at 240 px, the paper's tables are 246 px wide in that column, the report's table reached 283 px in CI's Chromium at 280 px (it fit at 280 px locally, so the runner's font stack drew it 3 px wider), and one prose identity is 293 px wide in a 232 px column at 280 px. The grids use `minmax(min(Nrem, 100%), 1fr)`, the paper's tables sit in `.scroller`s, and the identity's paragraph scrolls its own line (`.mathline`) at that width. `mobile-width.mjs` then measured all five samples at 280, 320 and 360 px in Chromium, Firefox and WebKit: 45 page widths, every one equal to its viewport, with no block reaching past the column outside a scroll box. It refuses a page that answers 404 or draws no `act-math` component, so a moved sample or a missing `dist` cannot pass; it joins the other ten probes in `browser-probes.yml`, once per engine, and `test/probe-coverage.test.js` lists it |
| N1 `\ ` control space | fixed | `src/parser.js`, `test/spacing.test.js`, `README2.md` | the single-character escape emits a literal space; `renderTex('a\\ b')` is `'a b'`, no `.err`, and the width macros still draw their classes. README2's spacing table names it and the HTML-collapses-at-the-edge caveat |
| N2 `barClass` export | fixed | `src/parser.js`, `test/version.test.js`, `CHANGELOG.md` | `barClass` is module-local; `dist/parser.esm.js` exports four names, matching `parser.d.ts`. The size paragraph below records the change |
| N3 action versions | fixed | all five workflows | `actions/checkout@v7` and `actions/setup-node@v7` everywhere; explicit `cache: npm` kept where it existed; `package-manager-cache: false` added to both `release.yml` setups. Confirmed by the runs below |
| N4 `src/` in the tarball | fixed | `package.json`, `build.mjs`, `test/package-contents.test.js`, `test/bundle-banner.test.js`, `README.md`, `README2.md`, `licenses/LIFE-SCRIPT-SUBSET.md`, `demo/components/info.js` | `files` no longer lists `src` and `sideEffects` names only the two bundles; the tarball is 13 paths (was 22) and the 13-path list is pinned. Every bundle starts with the licence notice (`/*! actuarial-symbols …`), asserted by `test/bundle-banner.test.js` and `head -1` on each file. The two docs and the subset note point at the repository URL for the font source |

**C1 note on acceptance 3 (measurement-backed).** The nested grid's clearance is
what put the script row 0.36 em below where the flat form draws it; removing it
has to move that row, and the flattening route moved all five cells 3.19 px
horizontally instead. A page coordinate alone cannot separate "the glyph moved"
from "the line box shrank": the reference text on the same line moves with it
(5.75 px at 16 px, 14.39 px at 40 px, exactly the removed padding). Measured in
the frame that matters — each cell against the text span beside it — the result
matches `\actsymb` to 0.000 px in every engine, and the benefit's own cell stays
at 29.75 px on the page before and after. Keeping the script row exactly where
it was and matching the flat form's height cannot both hold, because the row's
offset *is* the reported defect; this audit chooses the flat form and records
the 0.36 em script shift rather than hiding it.

**C4 note on what the measurements changed.** Three composition choices are
recorded because they came out of numbers, not preference. (1) `math { font-family:
math }` with an explicit page stack on `<mtext>` keeps MathML's own layout constants
(4.97 px fraction gap, script sizes) while the symbol stays in Charter; setting the
whole `<math>` to `font-family: inherit` gave a 6.22 px gap but a cramped ∑ and a
denominator 0.43 px above the rule in Firefox. (2) The aligned array's sum is
`<msubsup>`, not `<munderover>`: in MathML Core the array cell is compact style, and
the display limits overlapped the operator by 4.45 px above and 5.44 px below when
measured, so the limits are side-set. (3) Padding an `mspace` inside the fraction had
no effect on the gap (4.97 px before and after); padding the token moved the content
3 px clear, which is why the rule lives in the page's CSS and not in the component.
The spike page and its measurement script were deleted after the numbers above were
taken.

## Gates

| Gate | Command | Exit | Result |
| :-- | :-- | :-- | :-- |
| G01 | `npm ci` | 0 | clean install, 0 vulnerabilities |
| G02 | `npm test` | 0 | 150 pass, 0 fail, 0 skipped |
| G03 | new tests run against the pre-fix tree (`git worktree add /tmp/oldtree 73f9ef3^`) | 1 | 0 pass / 7 fail on `b941355`: the new files cannot import modules that did not exist, and the manifest tests fail. Caveat: the tests were authored alongside each fix, not captured red before it; the pre-fix run is the reconstruc­tion |
| G04 | `node /tmp/g04-inventory.mjs` on `dist/parser.esm.js` | 0 | 39 of 39 implemented macros, no error mark |
| G05 | `test/elements.test.js` (structure) + `tools/pdf-deltas/engine-parity.mjs` (boxes) | 0 | 8 pairs, 0 failures in Chromium 159.0.8154.6, Firefox 159 and WebKit 27.2. The eighth is the `premium` pair: markup equal, boxes equal in height (44.16 / 43.52 / 44.50) and the width difference of 1.91 px reported rather than asserted |
| G06 | Browser probes workflow | 0 | 11 probes × 3 engines on GitHub runners, including `prefix-height.mjs`; the newest runs are cited under Runs |
| G07 | `/tmp/shots12.mjs` | 0 | 12 captures in `test/visual/screenshots/1.2.0/` (3 families × 16/40 px × light/dark), and I looked at all twelve. In every one: the roof clears the primary, the upper and lower corners sit in their cells, the prefix carries its own corners, τ is a real glyph in the double decrement, ℓ and 𝒟 use the script face, no red error mark, and the dark captures paint a dark canvas with light ink. The monospace captures space parentheses and the prefix wider than the other two families — the face's cell advance, noted under the limits |
| G08 | `npx tsc --noEmit --strict … consumer.ts` against the installed tarball, and `npm run test:types` in the repository | 0 | 16 tags in `HTMLElementTagNameMap`, properties compile; the repository consumer (`types/consumer.ts`) is the C2 gate and runs in CI and in the release `verify` job |
| G09 | outside-repo consumers, re-run on the final 1.2.0 tarball after the install docs changed: `npm pack` from the clean tree → `/tmp/pack-final/actuarial-symbols-1.2.0.tgz`, 83 650 bytes, `sha256 8c45ab118d7ec5a153c4a5cc742ac40fb5d8a6b7bfb007eaa928df217ab4b03b`, installed into a fresh `/tmp/consumers/app-final` | 0 | (a) ESM `import * as pkg from 'actuarial-symbols'` → 12 names, `VERSION` `1.2.0`, `renderTex` a function, namespace not empty, on Node 22.23.4 and 24.18.0; (b) `require('actuarial-symbols')` → the same 12 names, never `{}`, on 22.23.4 and 24.18.0; the 18 line's `ERR_REQUIRE_ESM` is the CI `node-lines` job's (G19), and the earlier local run measured it on 18.19.1; (c) `actuarial-symbols/parser` in Node with `typeof document === 'undefined'` → four functions, `\premium[t]{\Ax{x}}` and `\actsymb[t][][P]{A}{x}` both emit `.grid` with no `.err`, `escapeHtml` escapes the payload; (d) the IIFE in a Chromium `file://` page → `window.ActuarialSymbols` with 12 keys and `VERSION` `1.2.0`, `<act-math>` and `<act-annuity>` both upgraded to a `.grid`, no `.err`, 28.77 px tall, 0 page errors and 0 console errors; (e) `tsc --strict` with `skipLibCheck: false` → exit 0 against the installed `index.d.ts`, the three `@ts-expect-error` lines holding, and a control without the suppression failing `TS2339: Property 'principal' does not exist on type 'ActShorthand'`, so the suppressions are load-bearing. The earlier `vite build` figure (50.59 kB / 18.70 kB gzip) was not repeated in this run |
| G10 | lifecycle probe + `test/elements.test.js` | 0 | 1000 mount/unmount cycles: 127.4 ms Chromium / 318.0 ms Firefox / 386.0 ms WebKit; no registration growth |
| G11 | `node /tmp/g11-g18.mjs` | 0 | injection 36 cases, 10 malformed, 5000-level nesting (101 grids, guard), 500 KB (662 ms), 8 Unicode cases |
| G12 | `npm pack --dry-run --json` | 0 | 13 files, 83 650 bytes packed, 239 669 bytes unpacked; `dist/*`, both `.d.ts`, `licenses/*`, `LICENSE`, both READMEs; no `src/`, `refs/`, `tools/`, `test/`, `demo/` or screenshots; 0 runtime dependencies. The exact 13-path list is pinned by `test/package-contents.test.js`, which fails on any addition or removal — a `.map`, a screenshot or a `.env` would be an addition |
| G13 | `npm run build` twice + `diff -r` + `git diff --exit-code dist` | 0 / 0 | byte-identical |
| G14 | `npm run build:demo` | 0 | 105.71 kB JS / 42.54 kB CSS |
| G15 | coexistence probes (KaTeX, MathJax) in the probes workflow | 0 | three engines, GitHub runners |
| G16 | `test/version.test.js` | 0 | manifest, lock, `src/version.js`, CHANGELOG agree; the tag check is the release workflow's |
| G17 | `npm publish --dry-run` | 0 | `actuarial-symbols@1.2.0`, 13 files, 83.7 kB packed / 239.7 kB unpacked (`total files: 13`, `+ actuarial-symbols@1.2.0`, and only the login warning that a dry run always gives). The release `verify` job runs this on every tag; since `a0fd929` it skips with a notice when the version is already on the registry, because npm refuses a second publish of it, exactly as the release job skips the publish |
| G18 | `/tmp/g11-g18.mjs` + lifecycle probe (not blocking) | 0 | render 100 symbols 1.8 ms, 1000 symbols 26.1 ms; heap 9 766 KiB after 1000 cycles (Chromium only) |
| G20 | `npm test` → `test/audit-numbers.test.js` | 0 | re-measures the four bundles (raw and `gzip -9 -c`), `npm pack`'s file count, packed and unpacked bytes and the rounded kB the publish step prints, failing on any difference; it also recomputes the digest of the four bundles and compares it with the one the size paragraph quotes. The digest replaced the commit SHA the paragraph used to name, because a file cannot contain the hash of the commit that adds it; the digest pins the exact bytes and survives a rebase |
| G19 | `node tools/node-lines.mjs` in CI, matrix 18/20/22/24 | 0 ×4 | Node 18.20.8: `import` and the parser subpath work, `require()` and `require()` of the subpath throw `ERR_REQUIRE_ESM`. Node 20.20.2, 22.23.5, 24.22.3: `import`, the subpath and `require()` all return the names, and `require()` never answers `{}` |
| G21 | `tools/pdf-deltas/prefix-height.mjs`, before and after the C1 rule, three engines | 0 | acceptance 1–3, numbers in the C1 row above: heights equal at 16 and 40 px, paragraph Δ equal, cells equal to the flat form in the text frame. The probe reports the box, the paragraph and every cell, so a future regression in any of the three fails the workflow |
| G22 | `test/properties.test.js` (G22a) and `npm run test:types` (G22b) | 0 | every typed member of all 16 tags changes the rendering; a member without a probe value fails; the strict consumer compiles with its three `@ts-expect-error` lines |
| G23 | `v1.2.0-rc.3` release run | 0 | every job green (run 48005176901): `verify`, `ci / build`, `ci / Node 18`, `20`, `22`, `24`, `browsers / tie`, `release`. `v1.2.0-rc.4` repeats it on the current workflow; its URL is under Runs |
| G24 | `test/docs.test.js` (repository-layout gate) | 0 | every `.github/workflows/*.yml` is named in the README layout tree and no name there lacks a file: 5 listed, 5 present. Red-checked by copying `ci.yml` to `zz-temp.yml` and running `node --test test/docs.test.js`, which failed with `the repository has …, zz-temp.yml` (5 pass / 1 fail); the copy was removed and the suite was back to green |
| G26 | `npm run thumbs:check` + `test/gallery-thumbs.test.js` | 0, then 1, then 0 | 5 of 5 thumbnails match a fresh Chromium render (0.50-1.81 mean of 255, at most 0.13% of pixels over 24; a one-pixel shift measures 8.28 and fails, the one-glyph edit that moved 0.51% failed, a blank 2.2 kB render 13.64 and fails, a 1280×800 file is rejected by its frame size, and a page that does not answer 200 or whose components did not render is never captured). The browser-free test pins every shot in `demo/lib/samples.js` — the module the view, the script and the test import — to a 640×400 JPEG of at least 6 000 bytes; a blank thumbnail and an orphan `.jpg` each failed it under test. Red checks: removing `dist/actuarial-symbols.esm.js` made all five captures fail and touched no file; restoring it returned 5 of 5 |
| G25 | `node --test test/examples-math.test.js` | 0, then 1, then 0 | 4 pass on the tree. Red check: the paper's equation (5) was re-inserted as `\( \ddot{a}_{x:\overline{n}|} \)`, the suite failed with `examples/actuarial-paper.html: \ddot{a} … is set by a maths engine, not by the component`, and the file was restored to 4 pass. The guard also requires every component inside MathML to be an atom in `<mtext>` and every sample to keep its components, so it cannot pass by deleting the notation. It also scans the demo sources for the same three rules, and compares the two composition samples' MathML font rules declaration by declaration, so the paper and the showcase cannot drift (red check: `mtext { font-family: inherit }` in the showcase failed with both rule sets printed, then passed again on restore) |
| G27 | published package: `npm pack actuarial-symbols@1.2.0` → `/tmp/pack-published/actuarial-symbols-1.2.0.tgz`, 83 650 bytes, `sha256 8c45ab118d7ec5a153c4a5cc742ac40fb5d8a6b7bfb007eaa928df217ab4b03b`, installed into a fresh `/tmp/consumers/app-published` | 0 | (a) ESM `import` → 12 names, `VERSION` `1.2.0`, `renderTex` a function; (b) `require` → the same 12 names; (c) the parser with no `document` → four functions, the macro emits `.grid` with no `.err`; (d) the IIFE in a Chromium `file://` page → 12 keys, both elements `.grid`, 0 `.err`, 28.77 px, no page or console errors; (e) `tsc --strict` with `skipLibCheck: false` → exit 0 and the control fails `TS2339`; (f) `https://cdn.jsdelivr.net/npm/actuarial-symbols@1.2.0/dist/actuarial-symbols.min.js` → 200. The registry's `dist.integrity` (`sha512-Q9WjcUI8…`) equals the local tarball's sha512, so the published bytes are the tested bytes |

Bundle sizes (raw / `gzip -9 -c`, GNU gzip 1.12), `dist/` digest `e02779196d7d`:
ESM 50 408 / 18 447; IIFE 50 901 / 18 646; define 50 403 / 18 434; parser
10 157 / 3 110. Node's zlib at level 9 is a different compressor and gives more
(18 155 for the ESM bundle before the banner), so the test runs the gzip command
the numbers name. The four files grew by 1 168, 1 169, 1 168 and 450 bytes: the
358-byte licence banner in each, the `\ ` control-space branch and the C1 rule
in the three bundles that carry the renderer, and the `SymbolBase` split. The
rebuild is byte-identical on a second run with a clean `git diff dist`. Every
number in this paragraph and in G12/G17 is re-measured by
`test/audit-numbers.test.js` (G20), together with the digest, so a later commit
that moves `dist/` fails the suite until the audit is updated.

## Runs

- `v1.2.0` at `a0fd929`: Build & Publish Release
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48202161921> — every job
  succeeded: `verify` (tag matches, tests, build, dist clean, dry run skipped with
  "already on npm"), `ci / build` and the four Node lines, `browsers / tie`, and
  `release` (8-asset normal release; the publish step logged "already on npm; skipping
  the publish"). `main` at `a0fd929` is green too: CI 48202154029, Pages 48202154079,
  Browser probes 48202154053, Life script 48202154033. The first tag run, 48201324547,
  failed in `verify` on the dry run and made no release; the tag was moved to the fix.
- `main` at `b4cd6e4` (the release docs and the consumer re-measure): CI
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48197728567>, Pages
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48197728551>, Browser probes
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48197728449> and Life-script subset
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48197728542> — all four succeeded.
  `6ab5f3c` (the install docs) had the same four green: CI 48196756839, Pages 48196756969,
  Browser probes 48196756846, Life script 48196756989.
- `main` at `aea77bc` (the thumbnails pipeline): CI
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48153342065>, Pages
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48153341892>, Browser probes
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48153342127> and Life-script subset
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48153342171> — all four succeeded on the
  commit that added the script and the regenerated images.
- `main` at `3f51ff3` (C4): CI
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48130916346>, Pages
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48130916541>, Browser probes
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48130916834> and Life-script subset
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48130917322> — all four succeeded. The
  published paper answers with 10 `<math>`, 17 `<mtext>` atoms and no `katex` string.
- `v1.2.0-rc.4` at `aed10c3`: Build & Publish Release
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48013411295> — every job
  succeeded: `verify` (tag named as a candidate of 1.2.0, `npm publish --dry-run`
  at 13 files), `ci / build`, `ci / Node 18`, `20`, `22` and `24 import and
  require`, `browsers / tie` and `release`. GitHub pre-release with 8 assets; the
  log shows `tag v1.2.0-rc.4 is a candidate of package.json 1.2.0` and
  `candidate tag v1.2.0-rc.4 skipped`, and `npm view actuarial-symbols` is still
  `E404`. This is the first tag to run `actions/checkout@v7`,
  `actions/setup-node@v7` and `package-manager-cache: false` on the publish path.
- `main` at `aed10c3`, before the tag: CI
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48013029511>,
  Browser probes <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48013029453>
  (11 probes × 3 engines, including `prefix-height.mjs`), Life script subset
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48013029538> and Pages
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48013029413>, all green.
  The first push of the round (`4f8704f`) had CI red on all four Node lines: the
  `node-lines` probe still demanded five parser exports after N2 made
  `barClass` module-local; `aed10c3` fixed the probe, not the test that pinned
  four.
- `main` at `70d3b51`: CI <https://github.com/ErChulo/webIAN-freebuff/actions/runs/47993709300>,
  Browser probes <https://github.com/ErChulo/webIAN-freebuff/actions/runs/47993709311>,
  Life script subset <https://github.com/ErChulo/webIAN-freebuff/actions/runs/47993709219>,
  Pages <https://github.com/ErChulo/webIAN-freebuff/actions/runs/47993709335>.
- The two later commits, `ecac761` (G19's matrix run is its CI,
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/47997670519>) and
  `a2b5abe` (<https://github.com/ErChulo/webIAN-freebuff/actions/runs/47998784385>),
  had CI, Browser probes, Life script subset and Pages green. G06's probes and
  the visual captures therefore cover the tree the sizes above describe.
- `v1.2.0-rc.3` at `6f763b7`: Build & Publish Release
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48005176901> — every job
  succeeded: `verify` (129 tests, tag named as a candidate, `npm publish
  --dry-run`), `ci / build`, `ci / Node 18`, `20`, `22` and `24 import and
  require`, `browsers / tie` and `release`. GitHub pre-release with 8 assets;
  `candidate tag v1.2.0-rc.3 skipped` again, so npm is untouched. The dry-run
  also showed setup-node writing an `.npmrc` with `NODE_AUTH_TOKEN` (its own
  input defaults to the GitHub token) and `always-auth`, so both release
  checkouts dropped `registry-url`; the publish now relies on the `id-token`
  permission and the default registry. That change is committed after this tag,
  so the `v1.2.0-rc.4` tag is its first run: it also carries
  `actions/checkout@v7`, `actions/setup-node@v7` and `package-manager-cache:
  false` on both setups, which no earlier tag exercised.
- `v1.2.0-rc.2` at `d7d3802`: Build & Publish Release
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/48002969059> — verify
  (127 tests, tag named as a candidate of 1.2.0), browsers (nine probes × three
  engines) and release all succeeded. GitHub pre-release with 8 assets; the
  publish step logged `candidate tag v1.2.0-rc.2 skipped`, and
  `npm view actuarial-symbols` is still `E404`. The first attempt at this tag
  failed inside the new audit check because npm 12 prints `pack --json` as an
  object keyed by package name where npm 9 and 10 print an array; the test now
  accepts both, and the tag was moved to that fix.
- `v1.2.0-rc.1` at `d0206fe`: Build & Publish Release
  <https://github.com/ErChulo/webIAN-freebuff/actions/runs/47993328472> — success,
  GitHub pre-release `v1.2.0-rc.1` with 8 assets, npm step skipped because the
  package does not exist yet.

## Blockers and limits

- **Process caveat (G03):** the failing-first order the plan asked for was not
  captured for D1–D5, H1, H2 and H4; the new tests were written with each fix and
  then run against the pre-fix tree, where seven files fail. Every defect has a
  test that fails without the fix.
- **Monospace cell advance:** in the mono captures the parentheses and the prefix read wider than in sans and serif, because a monospace face gives every glyph the same cell; the markup and classes are identical across the three families. This is an observation, not a check against a monospaced typeset of the manual, which I did not have.
- **Safari / Edge:** not run. Safari is unavailable on this machine, so WebKit
  27.2 stands in; Edge shares Chromium, which ran as Chromium 159.0.8154.6 and
  Edge 158 during the 1.1.2 checks.
- **Node lines:** executed by the `node-lines` CI job (G19) on Node 18.20.8,
  20.20.2, 22.23.5 and 24.22.3, so both branches of the README's claim are
  measured: the namespace from 20.19 on, `ERR_REQUIRE_ESM` below it. Locally
  only 22.23.4 and 24.18.0 were installed.
- **npm publishing itself:** published `1.2.0` from the 83 650-byte tarball; the registry's integrity matches the local tarball (G27). The first publish went through staged publishing because the token had "Read and write (stage only)", and was approved with 2FA; the registry keeps the `0.0.0-stage` placeholder. Trusted Publishing is not configured yet; the release steps below record the next-release procedure.

## Decision

All blocking gates pass: G01, G02, G04–G18, G20–G23 and G27, with G03 passing on the
pre-fix tree and carrying the authorship-order caveat above. Source, `dist/` and
the tarball agree (G13, G12), the review round's C1, C2, C3 and C4 are fixed with
measurements recorded, and no blocker remains. The one place this round
disagrees with the review's wording — "do not change the position of any glyph"
— is measured and argued in the C1 note above.

**FINAL — `actuarial-symbols@1.2.0` is on npm as `latest`, tagged `v1.2.0`, and the GitHub release has 8 assets (a normal release, not a draft or a pre-release). The user revoked the publish token on npmjs.com, and the local copy is gone (`npm logout`; `~/.npmrc` no longer exists). No step remains.**

The next release starts with the Trusted Publisher setup in the steps below.

## Release steps (done)

1. The npm account verified its email and enabled 2FA.
2. The first granular token had **Read and write (stage only)**, so
   `npm publish --access public` staged `1.2.0` and npm created the `0.0.0-stage`
   placeholder. The staged version was approved with 2FA on npmjs.com; the registry
   then served `1.2.0` as `latest`.
3. The published tarball was downloaded and checked (G27), and the jsDelivr npm URL
   answered 200.
4. The tag `v1.2.0` was pushed; its run created the GitHub release and skipped npm.
5. Not done, for the next release: Trusted Publisher. Open the package's Settings →
   Trusted Publisher → GitHub Actions, enter owner `ErChulo`, repository
   `webIAN-freebuff`, workflow `release.yml`, and tick **npm publish** under Allowed
   actions (a configuration created after 2026-09-03 allows only `npm stage publish`
   by default). Push that version's tag within 2 days so the configuration is
   validated, then set publishing access to "Require two-factor authentication and
   disallow tokens".
6. The user revoked the publish token on npmjs.com (Access Tokens). The local copy
   is gone: `npm logout` removed it, `~/.npmrc` no longer exists, and `npm whoami`
   fails with `ENEEDAUTH`. This revocation is the user's report; npmjs.com blocks
   automated requests, so no command read the token list.
