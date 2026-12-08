// Is any published sample wider than a phone screen?
//
// A numbered equation and a comparison table were each wider than a 320 px
// text column. A block with no scroll box of its own does not scroll: it widens
// the document, so the reader pans the whole page sideways to read between the
// margins. The fix is to let the wide block scroll inside the column, and this
// probe holds that fix in place: for each sample and width the document's
// scrollWidth must equal its clientWidth, and any block that sticks out of the
// column has to be inside a scroll box.
//
//     npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
//     PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/pdf-deltas/mobile-width.mjs
//
// PLAYWRIGHT_BROWSER=firefox|webkit runs the same measurement in another engine.
import process from 'node:process';
import { loadPlaywright } from './load-playwright.mjs';

const playwright = await loadPlaywright({ harness: false });
const engineName = process.env.PLAYWRIGHT_BROWSER || 'chromium';
const engine = playwright[engineName];
if (!engine) throw new Error(`unknown PLAYWRIGHT_BROWSER: ${engineName}`);

const BASE = process.env.MOBILE_URL || 'http://127.0.0.1:5599';
const PAGES = ['showcase.html', 'actuarial-paper.html', 'katex-mathjax.html'];
const WIDTHS = [320, 360];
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
const rows = [];
const failures = [];
const errors = [];

// Runs in the page: the document's width and every box that reaches past the
// viewport without a scroll box between it and the page.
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
  const out = [];
  const text = [];
  for (const el of document.querySelectorAll('body *')) {
    if (clipped(el)) continue;
    const box = el.getBoundingClientRect();
    if (box.width > 0 && box.right > doc.clientWidth + 1) {
      out.push({ block: name(el), right: +box.right.toFixed(1) });
    }
    // A block whose box fits but whose content does not (an unrendered
    // diagram, a long word) widens the page without moving its own box.
    const over = el.scrollWidth - el.clientWidth;
    const display = getComputedStyle(el).display;
    if (over > 1 && getComputedStyle(el).overflowX === 'visible' && ['block', 'flow-root', 'list-item', 'table', 'inline-block'].includes(display)) {
      text.push({ block: name(el), over });
    }
  }
  out.sort((a, b) => b.right - a.right);
  text.sort((a, b) => b.over - a.over);
  return { page: doc.scrollWidth, viewport: doc.clientWidth, stickingOut: out.slice(0, 5), overflowing: text.slice(0, 5) };
};

for (const file of PAGES) {
  for (const width of WIDTHS) {
    const page = await browser.newPage({ viewport: { width, height: 800 } });
    page.on('pageerror', (error) => errors.push(`${file} @${width}: ${error.message}`));
    await page.goto(`${BASE}/examples/${file}`, { waitUntil: 'load' });
    await page.evaluate(() => document.fonts.ready);

    let unrendered = null;
    for (const check of ENGINES[file] ?? []) {
      const count = await page
        .waitForFunction(
          ({ selector, atLeast }) => document.querySelectorAll(selector).length >= atLeast,
          check,
          { timeout: 20000 }
        )
        .then(() => page.evaluate(({ selector }) => document.querySelectorAll(selector).length, check))
        .catch(() => 0);
      if (count < check.atLeast) unrendered = `${check.name} rendered ${count} of ${check.atLeast} equations`;
    }
    // The diagrams size themselves after the page loads (Mermaid draws an SVG
    // and then fits it to the column), so measure the width once two samples
    // 250 ms apart agree instead of one fixed delay.
    let last = null;
    for (let attempt = 0; attempt < 24; attempt += 1) {
      const now = await page.evaluate(() => document.documentElement.scrollWidth);
      if (now === last) break;
      last = now;
      await page.waitForTimeout(250);
    }

    const result = await page.evaluate(measure);
    await page.close();

    const wide = result.page > result.viewport + SLACK;
    rows.push({ file, width, page: result.page, viewport: result.viewport, stickingOut: result.stickingOut, overflowing: result.overflowing, unrendered });

    console.log(
      `${wide || unrendered ? 'FAIL' : 'PASS'}  ${file} @${width}px: ${result.page} px wide, viewport ${result.viewport}`
    );
    if (wide) {
      for (const block of result.stickingOut) {
        console.log(`      sticks out: ${block.block} to ${block.right} px, with no scroll box above it`);
      }
      for (const block of result.overflowing) {
        console.log(`      content wider than its box: ${block.block} by ${block.over} px`);
      }
    }
    if (unrendered) console.log(`      ${unrendered}`);
    if (wide || unrendered) failures.push(`${file} @${width}px`);
  }
}

await browser.close();

for (const error of errors) console.error(`page error: ${error}`);
console.error(
  `mobile-width ${engineName}: ${rows.length} page widths, ${failures.length} wide`
);
if (failures.length || errors.length) process.exitCode = 1;
