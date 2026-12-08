# RELEASE_AUDIT — `actuarial-symbols` 1.2.0

Every line below is a command that ran on this machine or a workflow run cited by
URL. Where a check was not run, it says `NOT EXECUTED` and why. A skipped check
is not a pass.

## Identity

| Item | Value |
| :-- | :-- |
| Version | `1.2.0` |
| `package.json`, `package-lock.json`, `src/version.js`, CHANGELOG | all `1.2.0` (`test/version.test.js`) |
| Version commit (`main` when 1.2.0 was set) | `70d3b5128280fb1a4a8f4c93bfb46ec05f206b69` |
| Its tree | `1fac525fb68827f1668dcbacd9ea0bb2318ef66c` |
| Commits after it | `ecac761` (the `node-lines` job; the leftover `barClass` re-export removed), `2a3ef0f` (audit corrections), then the visual-gate correction, the `audit-numbers` test and the candidate notes. Every size below is measured on `2a3ef0f`'s `dist/`, which `test/audit-numbers.test.js` enforces has not moved |
| Last tag | `v1.2.0-rc.3` (on `6f763b7`), pre-release with 8 assets; `v1.2.0-rc.2` stays on `d7d3802` |
| npm | `npm view actuarial-symbols version` → `E404`, the name is still free |
| Node / npm used locally | `v22.23.4` / `9.2.0` (npm 9 only runs build/test; the release job installs its own) |

This file is committed as the release commit. Its SHA and tree are read from it
(`git rev-parse v1.2.0^{commit}` / `^{tree}`) once the tag exists, which is why
they are not hard-coded here: a file cannot contain the SHA of the commit that
adds it.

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

## Gates

| Gate | Command | Exit | Result |
| :-- | :-- | :-- | :-- |
| G01 | `npm ci` | 0 | clean install, 0 vulnerabilities |
| G02 | `npm test` | 0 | 124 pass, 0 fail, 0 skipped |
| G03 | new tests run against the pre-fix tree (`git worktree add /tmp/oldtree 73f9ef3^`) | 1 | 0 pass / 7 fail on `b941355`: the new files cannot import modules that did not exist, and the manifest tests fail. Caveat: the tests were authored alongside each fix, not captured red before it; the pre-fix run is the reconstruc­tion |
| G04 | `node /tmp/g04-inventory.mjs` on `dist/parser.esm.js` | 0 | 39 of 39 implemented macros, no error mark |
| G05 | `test/elements.test.js` (structure) + `tools/pdf-deltas/engine-parity.mjs` (boxes) | 0 | 7 pairs, markup identical, boxes equal, three engines |
| G06 | Browser probes workflow on `70d3b51` | 0 | 9 probes × 3 engines on GitHub runners, plus the local three-engine runs of the new probes |
| G07 | `/tmp/shots12.mjs` | 0 | 12 captures in `test/visual/screenshots/1.2.0/` (3 families × 16/40 px × light/dark), and I looked at all twelve. In every one: the roof clears the primary, the upper and lower corners sit in their cells, the prefix carries its own corners, τ is a real glyph in the double decrement, ℓ and 𝒟 use the script face, no red error mark, and the dark captures paint a dark canvas with light ink. The monospace captures space parentheses and the prefix wider than the other two families — the face's cell advance, noted under the limits |
| G08 | `npx tsc --noEmit --strict … consumer.ts` against the installed tarball | 0 | 16 tags in `HTMLElementTagNameMap`, properties compile |
| G09 | outside-repo consumers in `/tmp/consumers/app`, re-run against the 1.2.0 tarball | 0 | (a) ESM import; (b) IIFE in a page, `window.ActuarialSymbols`, 0 page errors; (c) `vite build` 50.59 kB / 18.70 kB gzip; (d) `actuarial-symbols/parser` in Node; (e) `require` → 12 names, no empty object; `tsc --noEmit --strict` exit 0 |
| G10 | lifecycle probe + `test/elements.test.js` | 0 | 1000 mount/unmount cycles: 127.4 ms Chromium / 318.0 ms Firefox / 386.0 ms WebKit; no registration growth |
| G11 | `node /tmp/g11-g18.mjs` | 0 | injection 36 cases, 10 malformed, 5000-level nesting (101 grids, guard), 500 KB (662 ms), 8 Unicode cases |
| G12 | `npm pack --dry-run --json` | 0 | 22 files, 103 162 bytes packed, 310 799 bytes unpacked; `dist/*`, both `.d.ts`, `licenses/*`, `LICENSE`, both READMEs, the `src` the exports need; no `refs/`, `tools/`, `test/`, `demo/` or screenshots; 0 runtime dependencies. The exact 22-path list is pinned by `test/package-contents.test.js`, which fails on any addition or removal — a `.map`, a screenshot or a `.env` would be an addition |
| G13 | `npm run build` twice + `diff -r` + `git diff --exit-code dist` | 0 / 0 | byte-identical |
| G14 | `npm run build:demo` | 0 | 105.71 kB JS / 42.54 kB CSS |
| G15 | coexistence probes (KaTeX, MathJax) in the probes workflow | 0 | three engines, GitHub runners |
| G16 | `test/version.test.js` | 0 | manifest, lock, `src/version.js`, CHANGELOG agree; the tag check is the release workflow's |
| G17 | `npm publish --dry-run` | 0 | `actuarial-symbols@1.2.0`, 22 files, 103.2 kB packed / 310.8 kB unpacked. The release `verify` job now runs this on every tag |
| G18 | `/tmp/g11-g18.mjs` + lifecycle probe (not blocking) | 0 | render 100 symbols 1.8 ms, 1000 symbols 26.1 ms; heap 9 766 KiB after 1000 cycles (Chromium only) |
| G20 | `npm test` → `test/audit-numbers.test.js` | 0 | re-measures the four bundles (raw and `gzip -9 -c`), `npm pack`'s file count, packed and unpacked bytes and the rounded kB the publish step prints, failing on any difference; also fails when `git diff <sha> HEAD -- dist` shows the attributed commit's `dist/` has moved. CI and the release checkout use `fetch-depth: 0` so that guard has the history; in a depth-1 clone the size checks still run and the attribution guard reports itself skipped |
| G19 | `node tools/node-lines.mjs` in CI, matrix 18/20/22/24 | 0 ×4 | Node 18.20.8: `import` and the parser subpath work, `require()` and `require()` of the subpath throw `ERR_REQUIRE_ESM`. Node 20.20.2, 22.23.5, 24.22.3: `import`, the subpath and `require()` all return the names, and `require()` never answers `{}` |

Bundle sizes (raw / `gzip -9 -c`, GNU gzip 1.12), `dist/` as of `2a3ef0f`:
ESM 49 240 / 17 965; IIFE 49 732 / 18 163; define 49 235 / 17 950; parser
9 707 / 2 816. Node's zlib at level 9 is a different compressor and gives more
(18 155 for the ESM bundle), so the test runs the gzip command the numbers name. The four
files lost 41 bytes between them when the `barClass` re-export went, and the
rebuild is byte-identical on a second run with a clean `git diff dist`. Every
number in this paragraph and in G12/G17 is re-measured by
`test/audit-numbers.test.js` (G20), so a later commit that moves `dist/` fails
the suite until the audit is updated.

## Runs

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
  so the `v1.2.0` tag will be its first run.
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
- **npm publishing itself:** not run, by instruction. The Trusted Publishing
  exchange cannot be exercised until the package exists.

## Decision

All blocking gates pass: G01, G02, G04–G17, with G03 passing on the pre-fix tree
and carrying the authorship-order caveat above. Source, `dist/` and the tarball
agree (G13, G12), and no blocker remains.

**HABEMUS CANDIDATUM — READY FOR NPM PUBLICATION (author steps pending).**

## Author steps (not done here)

1. On npmjs.com, make an account and turn on 2FA. Then run `npm login`.
2. Make a clean checkout of the `1.2.0` commit. Run:

   ```
   npm ci && npm test && npm run build && git diff --exit-code dist && npm publish --access public
   ```

   This first publish must be done by hand, because Trusted Publishing needs the
   package to exist.
3. On npmjs.com, open `actuarial-symbols`, then Settings, then Trusted Publisher,
   then GitHub Actions. Enter owner `ErChulo`, repository `webIAN-freebuff`,
   workflow `release.yml`.
4. Push the tag: `git tag v1.2.0 <sha> && git push origin v1.2.0`. The workflow
   creates the GitHub release. It skips npm because 1.2.0 already exists.
5. In the package settings, set publishing access to "Require two-factor
   authentication and disallow tokens".
6. Check the result: `npm view actuarial-symbols dist-tags` must show
   `latest: 1.2.0`.
