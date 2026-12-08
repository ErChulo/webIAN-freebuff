// Is any published sample wider than a phone screen?
//
// A numbered equation, a comparison table and a card grid were each wider than
// a narrow text column. A block with no scroll box of its own does not scroll:
// it widens the document, so the reader pans the whole page sideways to read
// between the margins. The fix is to let the wide block scroll inside the
// column, and this probe holds that fix in place: for each sample and width the
// document's scrollWidth must equal its clientWidth, and any block that sticks
// out of the column has to be inside a scroll box.
//
// A page that answers 404 is a failure, not a narrow page: a server's own error
// page would pass a width test and bless a sample that no longer exists.
//
//     npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
//     PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/pdf-deltas/mobile-width.mjs
//
// PLAYWRIGHT_BROWSER=firefox|webkit runs the same measurement in another engine;
// MOBILE_URL reuses a server that is already running.
import process from 'node:process';
import { loadPlaywright } from './load-playwright.mjs';

const playwright = await loadPlaywright({ harness: false });
const engineName = process.env.PLAYWRIGHT_BROWSER || 'chromium';
const engine = playwright[engineName];
if (!engine) throw new Error(`unknown PLAYWRIGHT_BROWSER: ${engineName}`);

const BASE = process.env.MOBILE_URL || 'http://127.0.0.1:5599';
const PAGES = [
  'showcase.html',
  'actuarial-paper.html',
  'katex-mathjax.html',
  'report.html',
  'kitchen-sink.html',
];
// 280 px is the narrowest screen a phone ships (the Fold's cover display);
// 240 px is below anything current and inline maths cannot wrap there.
const WIDTHS = [280, 320, 360];
const SLACK = 1; // a whole-pixel rounding difference, not a layout

// The coexistence page draws from a CDN, and raw TeX wraps instead of
// overflowing: a page whose engines did not answer would pass this probe
// without measuring the equations at all.
const ENGINES = {
  'katex-mathjax.html': [
    { selector: '.katex-display', atLeast: 3, name: 'KaTeX' },
    { selector: 'mjx-container', atLeast: 2, name: 'MathJax' },
  ],
};

const browser = await engine.launch();
const failures = [];
const errors = [];
let measured = 0;

// Runs in the page: the document's width, the boxes that reach past the
// viewport without a scroll box between them and the page, and the blocks whose
// content is wider than the block itself.
const measure = () => {
  const doc = document.documentElement;
  const clipped = (el) => {
    for (let node = el.parentElement; node; node = node.parentElement) {
      if (getComputedStyle(node).overflowX !== 'visible') return true;
    }
    return false;
  };
  const name = (el) =>
    `${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).split(' ')[0] : ''}`;
  const stickingOut = [];
  const overflowing = [];
  for (const el of document.querySelectorAll('body *')) {
    if (clipped(el)) continue;
    const box = el.getBoundingClientRect();
    if (box.width > 0 && box.right > doc.clientWidth + 1) {
      stickingOut.push({ block: name(el), right: +box.right.toFixed(1) });
    }
    const over = el.scrollWidth - el.clientWidth;
    const display = getComputedStyle(el).display;
    if (
      over > 1 &&
      getComputedStyle(el).overflowX === 'visible' &&
      ['block', 'flow-root', 'list-item', 'table', 'inline-block'].includes(display)
    ) {
      overflowing.push({ block: name(el), over });
    }
  }
  stickingOut.sort((a, b) => b.right - a.right);
  overflowing.sort((a, b) => b.over - a.over);
  return { page: doc.scrollWidth, viewport: doc.clientWidth, stickingOut, overflowing };
};

for (const file of PAGES) {
  for (const width of WIDTHS) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    page.on('pageerror', (error) => errors.push(`${file} @${width}: ${error.message}`));
    const response = await page.goto(`${BASE}/examples/${file}`, { waitUntil: 'load' });
    if (!response || !response.ok()) {
      await page.close();
      console.log(`FAIL  ${file} @${width}px: the page answered ${response ? response.status() : 'nothing'}`);
      failures.push(`${file} @${width}px`);
      continue;
    }
    await page.evaluate(() => document.fonts.ready);

    const problems = [];
    for (const check of ENGINES[file] ?? []) {
      const ok = await page
        .waitForFunction(
          ({ selector, atLeast }) => document.querySelectorAll(selector).length >= atLeast,
          check,
          { timeout: 20000 }
        )
        .then(() => true)
        .catch(() => false);
      if (!ok) {
        const count = await page.evaluate(
          ({ selector }) => document.querySelectorAll(selector).length,
          check
        );
        problems.push(`${check.name} rendered ${count} of ${check.atLeast} equations`);
      }
    }

    // Nothing drawn means nothing measured: with the bundle missing or a
    // component not upgraded, the width belongs to the raw macros.
    const drawn = await page.evaluate(
      () =>
        [...document.querySelectorAll('act-math')].filter(
          (el) => el.shadowRoot && el.shadowRoot.childNodes.length > 0
        ).length
    );
    if (drawn === 0) problems.push('the notation did not render (0 components)');

    // The diagrams size themselves after the page loads (Mermaid draws an SVG
    // and then fits it to the column), so measure once two samples 250 ms apart
    // agree instead of after one fixed delay.
    let last = null;
    for (let attempt = 0; attempt < 24; attempt += 1) {
      const now = await page.evaluate(() => document.documentElement.scrollWidth);
      if (now === last) break;
      last = now;
      await page.waitForTimeout(250);
    }

    const result = await page.evaluate(measure);
    await page.close();
    measured += 1;

    const wide = result.page > result.viewport + SLACK;
    const failed = wide || problems.length > 0;
    console.log(
      `${failed ? 'FAIL' : 'PASS'}  ${file} @${width}px: ${result.page} px wide, viewport ${result.viewport}`
    );
    if (wide) {
      for (const block of result.stickingOut) {
        console.log(`      sticks out: ${block.block} to ${block.right} px, with no scroll box above it`);
      }
      for (const block of result.overflowing) {
        console.log(`      content wider than its box: ${block.block} by ${block.over} px`);
      }
    }
    for (const problem of problems) console.log(`      ${problem}`);
    if (failed) failures.push(`${file} @${width}px`);
  }
}

await browser.close();

for (const error of errors) console.error(`page error: ${error}`);
console.error(`mobile-width ${engineName}: ${measured} page widths, ${failures.length} failed`);
if (failures.length || errors.length) process.exitCode = 1;
