// Does the bundled subset — not the host's fallback — draw ℓ, ℒ and 𝒟?
//
// test/visual/no-math-font.html declares every family the .life-script stack
// names with a local() that does not exist, so the three characters have no
// named face to fall back to. With the subset in place they must come from
// "Act Life Script" and be three distinct shapes; with the subset switched off
// the page asks for a family that does not exist, so whatever draws them is the
// system's last-resort font. That comparison is what makes the check
// independent of the fonts the runner happens to have: a fallback can supply a
// glyph, but it cannot supply the subset's shapes.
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

const { chromium } = await import(
  process.env.PLAYWRIGHT_MODULE || 'playwright'
);

const PAGE =
  process.env.DELTAS_URL ||
  'http://127.0.0.1:5599/test/visual/no-math-font.html';
const SUBSET = 'Act Life Script';
const CHARS = [
  ['\u2113', 'ell'],
  ['\u2112', 'script L'],
  ['\u{1D49F}', 'script D'],
];
// The measurements are float px at a 96 px em; two shapes this close would be
// the same glyph drawn twice, which is exactly what a shared .notdef looks like.
const TOLERANCE = 0.05;

const problems = [];
const fail = (message) => problems.push(message);
const round = (n) => Number(n.toFixed(2));
const shape = (g) =>
  [g.width, g.ascent, g.descent, g.left, g.right].map(round).join('/');

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1200, height: 900 },
  deviceScaleFactor: 1,
});
await page.goto(PAGE);
await page.waitForFunction(() => customElements.get('act-math'));
await page.evaluate(() => document.fonts.ready);

const loaded = await page.evaluate(
  ([subset, chars]) =>
    chars.map(([ch]) => document.fonts.check(`96px "${subset}"`, ch)),
  [SUBSET, CHARS]
);

const on = await page.evaluate(() => window.measureLifeScript());
await page.click('#toggle');
const off = await page.evaluate(() => window.measureLifeScript());
await browser.close();

console.log(`subset on  family: ${on.family.replace(/\s+/g, ' ')}`);
console.log(`subset off family: ${off.family.replace(/\s+/g, ' ')}`);
console.log(
  'glyph       subset on (w/asc/desc/l/r)     subset off                    state'
);

if (!on.family.replace(/"/g, '').trim().startsWith(SUBSET)) {
  fail(
    `the .life-script stack does not lead with "${SUBSET}": ${on.family}`
  );
}

const seen = new Map();
CHARS.forEach(([, name], index) => {
  const a = on.glyphs[index];
  const b = off.glyphs[index];
  const withSubset = shape(a);
  const without = shape(b);
  const same = withSubset === without;
  if (!loaded[index]) fail(`${name}: the browser does not have the subset face for it`);
  if (same) fail(`${name}: renders the same with the subset off (${withSubset}) — the subset is not drawing it`);
  if (withSubset !== without && Math.abs(a.width - b.width) < TOLERANCE && a.ascent === b.ascent) {
    fail(`${name}: the two states differ by less than ${TOLERANCE} px`);
  }
  if (seen.has(withSubset)) fail(`${name} and ${seen.get(withSubset)} share a shape (${withSubset}) — one .notdef, not two glyphs`);
  seen.set(withSubset, name);
  console.log(
    `${name.padEnd(10)}  ${withSubset.padEnd(30)}  ${without.padEnd(30)}  ${same ? 'FAIL' : 'subset'}` +
      (loaded[index] ? '' : ' (face missing)')
  );
});

if (problems.length) {
  for (const problem of problems) console.error(`::error::${problem}`);
  console.error(`${problems.length} problem(s): the bundled subset is not drawing the script letters`);
  process.exit(1);
}
console.log('ok: three distinct glyphs from the bundled subset, each gone when it is switched off');
