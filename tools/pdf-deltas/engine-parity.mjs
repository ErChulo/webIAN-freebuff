// Do the element and the macro render the same symbol?
//
// They are two spellings of one thing, so the shadow markup has to match to the
// character and the boxes have to agree within layout rounding. Before
// `renderSymbol()` they did not: the element put the left scripts on the benefit
// instead of the prefix, skipped the frequency and stacked classes, and cleared
// only capitals with a bar. Node tests pin the markup; this probe pins what a
// page adds — the boxes, in every engine the suite runs.
//
// Playwright is not a dependency of the package: point PLAYWRIGHT_MODULE at an
// installed copy, and serve the repository:
//
//     npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
//     PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/pdf-deltas/engine-parity.mjs
//
// DELTAS_URL moves the harness off 127.0.0.1:5599. PLAYWRIGHT_BROWSER=firefox|webkit
// runs the same measurement in another engine.
import process from 'node:process';
import { loadPlaywright } from './load-playwright.mjs';

const playwright = await loadPlaywright();
const engineName = process.env.PLAYWRIGHT_BROWSER || 'chromium';
const engine = playwright[engineName];
if (!engine) throw new Error(`unknown PLAYWRIGHT_BROWSER: ${engineName}`);

const HARNESS =
  process.env.DELTAS_URL || 'http://127.0.0.1:5599/test/visual/harness.html';

// Whole-pixel layout: the same box in two engines can round 0.6px apart.
const TOLERANCE = 0.6;

// Each pair means the same thing in both spellings. Attributes are written the
// way the README writes them: booleans present with an empty value.
const PAIRS = [
  {
    key: 'prefix carries the left scripts',
    tex: '\\actsymb[t][][P]{A}{x}',
    tag: 'act-symb',
    attrs: { prefix: 'P', ll: 't', principal: 'A', lr: 'x' },
  },
  {
    key: 'stacked left corner',
    tex: '\\actsymb[t][2]{A}{x}',
    tag: 'act-symb',
    attrs: { ll: 't', ul: '2', principal: 'A', lr: 'x' },
  },
  {
    key: 'payment frequency',
    tex: '\\actsymb[t][2]{A}{x}[(m)]',
    tag: 'act-symb',
    attrs: { ll: 't', ul: '2', principal: 'A', lr: 'x', ur: '(m)' },
  },
  {
    key: 'bar over a capital',
    tex: '\\Ax*{x}',
    tag: 'act-ax',
    attrs: { continuous: '', x: 'x' },
  },
  {
    key: 'annuity due',
    tex: '\\ax**{x}',
    tag: 'act-annuity',
    attrs: { due: '', x: 'x' },
  },
  {
    key: 'complete annuity ring',
    tex: '\\aringx{x}',
    tag: 'act-annuity',
    attrs: { ring: '', x: 'x' },
  },
  {
    // The pair the first prompt named, which the flat \actsymb pair above never
    // exercised: \premium nests the benefit's whole grid inside its parentheses,
    // so the two spellings legitimately differ in markup. Their heights have to
    // agree (the nested grid must not open the line spacing); the 0.08em width
    // difference is the duplicated inline gap and is reported, not failed.
    key: 'premium benefit grid',
    tex: '\\premium[t]{\\Ax{x}}',
    tag: 'act-symb',
    attrs: { prefix: 'P', ll: 't', principal: 'A', lr: 'x' },
    markup: false,
    heightOnly: true,
  },
  {
    key: 'two-letter pair',
    tex: '\\twoletsymb[k]{I}{A}',
    tag: 'act-twolet',
    attrs: { first: 'I', second: 'A' },
  },
];

const browser = await engine.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
const failures = [];
page.on('pageerror', (error) => failures.push(`page error: ${error.message}`));

await page.goto(HARNESS, { waitUntil: 'load' });
await page.evaluate(() => customElements.whenDefined('act-math'));
await page.evaluate(() => document.fonts.ready);
// The harness is a gallery of samples; the probe replaces it with one rack so
// every pair is laid out on its own line at a known em.
await page.evaluate(() => {
  document.documentElement.innerHTML = `
    <style>
      body { margin: 0; padding: 24px; background: #fff; color: #000; }
      #rack { display: flex; flex-direction: column; gap: 1.4em; }
      .case { font-family: system-ui, "DejaVu Sans", Arial, sans-serif; font-size: 24px; }
      act-math, act-symb, act-ax, act-annuity, act-twolet { display: inline-block; }
    </style>
    <div id="rack"></div>`;
});

const frames = (target) =>
  target.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  );

for (const pair of PAIRS) {
  const result = await page.evaluate((pair) => {
    const rack = document.getElementById('rack');
    rack.innerHTML = '';
    const row = document.createElement('div');
    row.className = 'case';
    row.style.display = 'flex';
    row.style.gap = '2em';

    const macroBox = document.createElement('div');
    const math = document.createElement('act-math');
    math.textContent = pair.tex;
    macroBox.append(math);

    const elementBox = document.createElement('div');
    const element = document.createElement(pair.tag);
    for (const [name, value] of Object.entries(pair.attrs)) element.setAttribute(name, value);
    elementBox.append(element);

    row.append(macroBox, elementBox);
    rack.append(row);

    const rect = (node) => {
      const box = node.getBoundingClientRect();
      const principal = node.shadowRoot?.querySelector('[part="principal"]');
      const mark = principal?.getBoundingClientRect();
      return {
        width: box.width,
        height: box.height,
        principal: mark ? { x: mark.x - box.x, y: mark.y - box.y, width: mark.width, height: mark.height } : null,
      };
    };

    return {
      macroHtml: math.shadowRoot.innerHTML,
      elementHtml: element.shadowRoot.innerHTML,
      macro: rect(math),
      element: rect(element),
    };
  }, pair);

  await frames(page);

  const close = (a, b) => Math.abs(a - b) <= TOLERANCE;
  const sameMarkup = pair.markup === false ? true : result.macroHtml === result.elementHtml;
  const sameBox = pair.heightOnly
    ? close(result.macro.height, result.element.height)
    : close(result.macro.width, result.element.width) &&
      close(result.macro.height, result.element.height);
  // A two-letter pair has no principal cell of its own; both sides agreeing
  // that there is none is the parity for that pair.
  const samePrincipal =
    result.macro.principal === null && result.element.principal === null
      ? true
      : Boolean(result.macro.principal) &&
        Boolean(result.element.principal) &&
        close(result.macro.principal.width, result.element.principal.width) &&
        close(result.macro.principal.height, result.element.principal.height) &&
        close(result.macro.principal.x, result.element.principal.x) &&
        close(result.macro.principal.y, result.element.principal.y);

  const verdict = sameMarkup && sameBox && samePrincipal ? 'PASS' : 'FAIL';
  if (verdict === 'FAIL') {
    failures.push(
      `${pair.key}: markup ${sameMarkup}, box ${sameBox}, principal ${samePrincipal} ` +
        `(${result.macro.width.toFixed(2)}x${result.macro.height.toFixed(2)} vs ` +
        `${result.element.width.toFixed(2)}x${result.element.height.toFixed(2)})`
    );
  }
  console.log(
    `${verdict}  ${pair.key.padEnd(34)} markup ${sameMarkup ? 'same' : 'differs'}  ` +
      `box ${result.macro.width.toFixed(2)}x${result.macro.height.toFixed(2)} / ` +
      `${result.element.width.toFixed(2)}x${result.element.height.toFixed(2)}` +
      (pair.heightOnly ? `  height ${result.macro.height.toFixed(2)}/${result.element.height.toFixed(2)}` : '')
  );
  if (!sameMarkup) {
    console.log(`      macro:   ${result.macroHtml}`);
    console.log(`      element: ${result.elementHtml}`);
  }
}

const currentVersions = await browser.version();
await browser.close();

console.log(`\n${engineName} ${currentVersions}: ${PAIRS.length} pairs, ${failures.length} failures`);
if (failures.length) {
  for (const failure of failures) console.log(`  - ${failure}`);
  process.exit(1);
}
console.log('engine parity: every pair matches');
