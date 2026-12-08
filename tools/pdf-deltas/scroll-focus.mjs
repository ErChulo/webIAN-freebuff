// Can a keyboard reach the blocks that scroll sideways, and scroll them?
//
// A block with `overflow-x: auto` scrolls with a drag or a trackpad, but a
// keyboard reader can only reach it if it is a tab stop, and only move it if
// the arrow keys scroll it while it has focus. examples/scroll-focus.js marks
// every block that overflows with tabindex="0" and the samples draw a
// :focus-visible outline. This probe walks the real tab order, checks every
// scrolling block is reached, then presses ArrowRight until the block stops
// moving and requires the far end to be in view.
//
//     npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
//     PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/pdf-deltas/scroll-focus.mjs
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
// 240 px makes the paper's and the report's tables overflow; 320 px leaves the
// coexistence page's equations overflowing.
const WIDTHS = [240, 320];
const TAB_LIMIT = 150;
const ARROW_LIMIT = 160;

// The coexistence page draws from a CDN; a page whose engines did not answer
// has no scroll box to reach, and would pass this probe without measuring it.
const ENGINES = {
  'katex-mathjax.html': [
    { selector: '.katex-display', atLeast: 3, name: 'KaTeX' },
    { selector: 'mjx-container', atLeast: 2, name: 'MathJax' },
  ],
};

const browser = await engine.launch();
const failures = [];
const errors = [];

// Runs in the page: tag every block that really scrolls sideways.
const mark = () => {
  const boxes = [];
  for (const el of document.querySelectorAll('body *')) {
    const style = getComputedStyle(el);
    if (style.overflowX !== 'auto' && style.overflowX !== 'scroll') continue;
    if (el.scrollWidth <= el.clientWidth + 1) continue;
    const index = boxes.length;
    el.dataset.scrollProbe = String(index);
    const name = (el.getAttribute('aria-label') || '').trim();
    const role = el.getAttribute('role') || '';
    boxes.push({
      index,
      block: `${el.tagName.toLowerCase()}${el.className ? '.' + String(el.className).split(' ')[0] : ''}`,
      tabbable: el.tabIndex >= 0,
      named: name.length > 0 && (role === 'group' || role === 'region'),
      name,
    });
  }
  return boxes;
};

// Runs in the page: the focused scroll box, if the focus is on one.
const focused = () => {
  const el = document.activeElement;
  if (!el || !el.dataset || el.dataset.scrollProbe === undefined) return null;
  const style = getComputedStyle(el);
  return {
    index: Number(el.dataset.scrollProbe),
    focusVisible: el.matches(':focus-visible'),
    outline: parseFloat(style.outlineWidth) || 0,
    scrollLeft: el.scrollLeft,
    max: el.scrollWidth - el.clientWidth,
  };
};

// Chromium animates keyboard scrolling and starts the animation a frame or two
// after the keydown; read the position only after it has held still for 100 ms.
const settle = async (page) => {
  let last = await page.evaluate(() => document.activeElement.scrollLeft);
  let stable = 0;
  for (let tick = 0; tick < 60; tick += 1) {
    await page.waitForTimeout(25);
    const now = await page.evaluate(() => document.activeElement.scrollLeft);
    stable = now === last ? stable + 1 : 0;
    last = now;
    if (stable >= 4) break;
  }
  return last;
};

for (const file of PAGES) {
  for (const width of WIDTHS) {
    const page = await browser.newPage({ viewport: { width, height: 900 } });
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

    // Nothing drawn means nothing measured: with the bundle missing the raw
    // macros can still scroll and tab, so the probe would bless a broken page.
    const drawn = await page.evaluate(
      () =>
        [...document.querySelectorAll('act-math')].filter(
          (el) => el.shadowRoot && el.shadowRoot.childNodes.length > 0
        ).length
    );
    if (drawn === 0) problems.push('the notation did not render (0 components)');

    // The helper marks after the engines and the diagrams have drawn; wait for
    // the number of boxes to hold still instead of one fixed delay.
    let boxes = [];
    let previous = -1;
    for (let attempt = 0; attempt < 16; attempt += 1) {
      boxes = await page.evaluate(mark);
      if (boxes.length === previous) break;
      previous = boxes.length;
      await page.waitForTimeout(250);
    }

    const unreachable = boxes.filter((box) => !box.tabbable);
    if (unreachable.length) {
      problems.push(`missing tabindex: ${unreachable.map((box) => box.block).join(', ')}`);
    }
    const unnamed = boxes.filter((box) => !box.named);
    if (unnamed.length) {
      problems.push(`no group or label: ${unnamed.map((box) => box.block).join(', ')}`);
    }

    // Walk the tab order and scroll every box it reaches.
    const reached = new Map();
    for (let press = 0; press < TAB_LIMIT && reached.size < boxes.length; press += 1) {
      await page.keyboard.press('Tab');
      const state = await page.evaluate(focused);
      if (!state) continue;
      const seen = reached.get(state.index) ?? { focusVisible: false, outline: 0, from: state.scrollLeft, to: state.scrollLeft, max: state.max };
      seen.focusVisible ||= state.focusVisible;
      seen.outline = Math.max(seen.outline, state.outline);
      // A browser can drop the first arrow key after a new element takes focus
      // (WebKit does); give the focus a beat and allow one stalled press.
      if (!reached.has(state.index)) await page.waitForTimeout(120);
      let current = state.scrollLeft;
      let stalls = 0;
      for (let attempt = 0; attempt < ARROW_LIMIT && current < seen.max; attempt += 1) {
        await page.keyboard.press('ArrowRight');
        const next = await settle(page);
        if (next === current) {
          stalls += 1;
          if (stalls >= 2) break;
          await page.waitForTimeout(200);
          continue;
        }
        stalls = 0;
        current = next;
      }
      seen.to = Math.max(seen.to, current);
      seen.max = state.max;
      if (!reached.has(state.index)) reached.set(state.index, seen);
    }

    // A box that stopped overflowing after the snapshot is not a failure: Tab
    // cannot reach it because there is nothing to reach.
    const missed = boxes.filter((box) => !reached.has(box.index));
    const stillScroll = missed.length
      ? await page.evaluate(
          (indexes) =>
            indexes.map((index) => {
              const el = document.querySelector(`[data-scroll-probe="${index}"]`);
              return el ? el.scrollWidth > el.clientWidth + 1 : false;
            }),
          missed.map((box) => box.index)
        )
      : [];
    const gone = missed.filter((box, position) => !stillScroll[position]);
    const unreached = missed.filter((box, position) => stillScroll[position]);
    if (unreached.length) {
      problems.push(`Tab never reached: ${unreached.map((box) => box.block).join(', ')}`);
    }
    if (gone.length > 0) console.log(`      ${gone.length} box(es) stopped overflowing while the page settled`);
    const stuck = [...reached.entries()].filter(([, seen]) => seen.to < seen.max - 1);
    if (stuck.length) {
      problems.push(
        `ArrowRight did not reach the end: ${stuck
          .map(([index, seen]) => `${boxes[index].block} (${Math.round(seen.to)} of ${seen.max} px)`)
          .join(', ')}`
      );
    }
    const unlit = [...reached.entries()].filter(([, seen]) => !seen.focusVisible || seen.outline < 2);
    if (unlit.length) {
      problems.push(
        `no focus ring: ${unlit.map(([index]) => boxes[index].block).join(', ')}`
      );
    }

    await page.close();
    const failed = problems.length > 0;
    console.log(
      `${failed ? 'FAIL' : 'PASS'}  ${file} @${width}px: ${boxes.length} scroll boxes, ` +
        `${reached.size} reached by Tab, ${reached.size - stuck.length} scrolled to the end`
    );
    for (const problem of problems) console.log(`      ${problem}`);
    if (failed) failures.push(`${file} @${width}px`);
  }
}

await browser.close();

for (const error of errors) console.error(`page error: ${error}`);
console.error(`scroll-focus ${engineName}: ${PAGES.length * WIDTHS.length} page-width cases, ${failures.length} failed`);
if (failures.length || errors.length) process.exitCode = 1;
