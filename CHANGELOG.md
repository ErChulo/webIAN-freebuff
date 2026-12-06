# Changelog

All notable changes to `actuarial-symbols`. Versions follow [SemVer](https://semver.org/).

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
