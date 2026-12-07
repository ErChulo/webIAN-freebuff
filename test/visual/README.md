# Visual harness

`harness.html` renders the five reference cases (`\ax{x:\angln}`, `\ax**{x:\angln}`,
`\ax**{\endowxn}`, `\Ax{\termxn}`, `\Ax{\pureendowxn}`), the public component API and 4x
probes, all from the built bundle so the page exercises what a CDN user loads.

```bash
npm run build
python3 -m http.server 5599 --bind 127.0.0.1   # from the repository root
# then open http://127.0.0.1:5599/test/visual/harness.html
```

The dotted rules in the screenshots are zero-height inline blocks, which sit exactly on the
text baseline: every symbol in a row has to share one.

`no-math-font.html` is the case for systems without a math face. It declares every family the script
stack names with a `local()` that does not exist — measured, that does **not** hide an installed
family of the same name, so it is a best-effort strip and not what the check rests on. What it rests
on is the subset's own advance widths (ℓ, ℒ and 𝒟 are 0.417, 0.770 and 0.871 em in the bundled
face): the probe reads them through the rendered symbol and fails when a measured advance is not the
subset's. Its button points `--act-life-script-font` at `monospace`, a control whose fixed advance
cannot pass for the subset's.

```bash
npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
# then open http://127.0.0.1:5599/test/visual/no-math-font.html
node tools/pdf-deltas/life-script-subset.mjs   # the same check, as a pass/fail probe
```

`.github/workflows/life-script-subset.yml` runs that probe on every push and pull request, so a
subset that stops drawing the three letters fails a check instead of quietly returning to tofu.
`PLAYWRIGHT_BROWSER=firefox` (or `webkit`) runs it in another engine; all three were measured and
pass — see [`../../tools/pdf-deltas/README.md`](../../tools/pdf-deltas/README.md).

`screenshots/` holds the sheets captured in Chromium 159 and WebKit 27.2 next to the same notation
typeset by the CTAN `actuarialsymbol` and `actuarialangle` packages, so a reader can check a
rendering against the manual rather than against a description of it.

Four-column sheets put the typeset form first, then the build **before** the fix, then the deployed
build in Chromium and in WebKit, all seated on one baseline:

- `bar-accents.png` — the bar and tilde accents and the prefixed symbols, at a shared 90.9 px em
  (the PDF's own em, so the LaTeX column is not resampled);
- `angle-tail-roof-corner.png` — the angle's right leg and the roof's corner, at 150 px, with the
  typeset column at 2x (182 px) so the stroke ends can be compared;
- `status-baseline.png` — the lower-right status, the due dots and the precedence number, with the
  baseline drawn across the row (90.9 px em);
- `harness-page-before-after.png` — the harness's five reference cases in sans-serif and in
  monospace, so both faces are checked (72 px em);
- `angle-bracket.png` — bracket height, the leg's overshoot and an index over the bracket;
- `due-dots-before-after.png` — the due dots in sans and in monospace;
- `roof-overline.png` — the joint-status roof against a rule over a whole symbol;
- `life-table-glyphs.png` — `\lx`, `\Lx`, `\Dx` and `\dx`, where the typeface shows most;
- `pdf-deltas.png` — every definition in the package, browser beside PDF crop, baseline across both
  (two rows the manual does not set are measured against a local typeset instead);
  [`refs/render-deltas.md`](../../refs/render-deltas.md) records the measured deltas.

Playwright is deliberately not a dependency of this package, so the capture scripts live in
`../../tools/pdf-deltas/` and are run by hand: its README lists the steps, and
[`../../refs/render-deltas.md`](../../refs/render-deltas.md) records what the numbers mean.
