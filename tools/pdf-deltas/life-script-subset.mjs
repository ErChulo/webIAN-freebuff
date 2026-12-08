// Does the bundled subset — not the host's fallback — draw ℓ, ℒ and 𝒟?
//
// The check is the subset's own advance widths, read off the glyphs as the page
// renders them (a Range inside the shadow tree: the @font-face lives in the
// shadow stylesheet, so document.fonts does not list it and a canvas measures a
// fallback instead). In the bundled face ℓ, ℒ and 𝒟 advance 417, 770 and 871
// units at 1000 upem, so at a 96 px em they measure 40.03, 73.92 and 83.62 px;
// no fallback is going to match all three. That is what makes the check
// independent of the fonts the runner happens to have.
//
// Hiding the named math faces was tried first and does not work: an @font-face
// with an unresolvable local() does not shadow an installed family of the same
// name. With every family on the stack declared that way, Chromium still fell
// back to the installed Latin Modern Math here and to DejaVu Math TeX Gyre on a
// runner without one, and the subset's absence went unnoticed. The page keeps
// the declarations as a best-effort strip, and this probe compares against the
// advances instead. test/visual/no-math-font.html's control state is monospace,
// a face whose fixed advance rules it out as the subset.
//
// This fails when the data URI stops loading (a broken base64 blob, a stale
// dist), when the subset stops leading the stack in src/styles.js, or when it
// loses one of the three glyphs. Playwright is not a dependency of the package:
// point PLAYWRIGHT_MODULE at an installed copy, as the other probes do.
//
//     npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
//     PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs \
//       node tools/pdf-deltas/life-script-subset.mjs
//
// DELTAS_URL moves the page off 127.0.0.1:5599.
import process from 'node:process';
import { loadPlaywright } from './load-playwright.mjs';

const playwright = await loadPlaywright();
// PLAYWRIGHT_BROWSER=firefox|webkit runs the same check in another engine.
const engineName = process.env.PLAYWRIGHT_BROWSER || 'chromium';
const engine = playwright[engineName];
if (!engine) throw new Error(`unknown PLAYWRIGHT_BROWSER: ${process.env.PLAYWRIGHT_BROWSER}`);

const PAGE =
  process.env.DELTAS_URL ||
  'http://127.0.0.1:5599/test/visual/no-math-font.html';
const SUBSET = 'Act Life Script';
// The subset's advances in em, read off the font itself: 417, 770 and 871 units
// at 1000 upem. Changing the bundle changes these numbers, and a probe that kept
// the old ones fails until they move with it — which is the point.
const CHARS = [
  ['\u2113', 'ell', 0.417],
  ['\u2112', 'script L', 0.77],
  ['\u{1D49F}', 'script D', 0.871],
];
// Sub-pixel: the advance is exact in units, so only rounding and hinting are
// left between the reading and the face.
const TOLERANCE = 0.6;

const problems = [];
const fail = (message) => problems.push(message);
const round = (n) => Number(n.toFixed(2));
const shape = (g) => `${round(g.width)}x${round(g.height)}`;

const browser = await engine.launch();
const page = await browser.newPage({
  viewport: { width: 1200, height: 900 },
  deviceScaleFactor: 1,
});
await page.goto(PAGE);
await page.waitForFunction(() => customElements.get('act-math'));
await page.evaluate(() => document.fonts.ready);


const on = await page.evaluate(() => window.measureLifeScript());
await page.click('#toggle');
const off = await page.evaluate(() => window.measureLifeScript());
const version = browser.version();
await browser.close();

console.log(`engine  ${engineName} ${version}`);
console.log(`subset on  family: ${on.family.replace(/\s+/g, ' ')}`);
console.log(`subset off family: ${off.family.replace(/\s+/g, ' ')}`);
console.log(`font size: ${on.fontSize} / ${off.fontSize}`);
console.log(
  'glyph       subset on (w x h)              expected w   control (w x h)  state'
);

if (!on.family.replace(/"/g, '').trim().startsWith(SUBSET)) {
  fail(
    `the .life-script stack does not lead with "${SUBSET}": ${on.family}`
  );
}

const seen = new Map();
CHARS.forEach(([, name, em], index) => {
  const a = on.glyphs[index];
  const b = off.glyphs[index];
  const withSubset = shape(a);
  const other = shape(b);
  const expected = (em * parseFloat(on.fontSize)).toFixed(2);
  if (a.ch !== CHARS[index][0]) fail(`${name}: the page rendered ${JSON.stringify(a.ch)} instead`);
  if (Math.abs(a.width - em * parseFloat(on.fontSize)) > TOLERANCE) {
    fail(`${name}: ${round(a.width)} px wide, but the bundled advance is ${expected} px — the subset is not drawing it`);
  }
  if (withSubset === other) {
    fail(`${name}: the control state measures the same (${other}) — nothing changed, so the subset is not what draws it`);
  }
  if (seen.has(withSubset)) fail(`${name} and ${seen.get(withSubset)} share a shape (${withSubset}) — one .notdef, not two glyphs`);
  seen.set(withSubset, name);
  console.log(
    `${name.padEnd(10)}  ${withSubset.padEnd(30)}  ${expected.padEnd(11)}  ${other.padEnd(14)}  ${withSubset === other ? 'FAIL' : 'subset'}`
  );
});

if (problems.length) {
  for (const problem of problems) console.error(`::error::${problem}`);
  console.error(`${problems.length} problem(s): the bundled subset is not drawing the script letters`);
  process.exit(1);
}
console.log('ok: three distinct glyphs from the bundled subset, each gone when it is switched off');
