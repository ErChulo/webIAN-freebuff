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

`screenshots/` holds the sheets captured in Chromium 159 and WebKit 27.2 at 16 px, 24 px and 48 px in
sans-serif and monospace, next to the same notation typeset by the CTAN `actuarialsymbol` and
`actuarialangle` packages. `pdf-deltas.png` covers every definition in the package: each construct's
browser render beside its crop from `refs/actuarialsymbol.pdf` at the same em, with the baseline
across both; [`refs/render-deltas.md`](../../refs/render-deltas.md) records the measured deltas. `angle-tail-roof-corner.png` zooms the two details that are decided by a
fraction of a pixel: the angle's right leg and the roof's corner. Playwright is deliberately not a dependency of this package, so the
capture scripts stay out of the repository.
