// Does an author's --act-lower-tuck really reach the number?
//
// The element measures the status and writes the answer inline on the number,
// and an inline custom property shadows a rule on :root or on the symbol for
// good. It now takes its own write back out before asking the cascade, the way
// publishInkMetrics does, and leaves an authored value alone. Reading the source
// cannot show that the cascade works; this measures it: the number is positioned
// at the wrap's bottom edge plus the tuck, so the distance between the two boxes
// is the tuck in pixels, and a value set on the symbol or on :root has to move
// it. (A rule cannot reach the wrap itself: it lives in the shadow tree.)
//
// The same cases run at a 200 px em and at a 24 px em, because the page most
// authors ship is body text, where 0.30 em is under 4 px and a tuck that only
// survives whole-pixel layout at display size would be a false pass.
//
// Playwright is not a dependency of the package: point PLAYWRIGHT_MODULE at an
// installed copy, as capture.mjs does, and serve the repository:
//
//     npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
//     PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/pdf-deltas/override-lower-tuck.mjs
//
// DELTAS_URL moves the harness off 127.0.0.1:5599. Every case builds a fresh
// symbol, because the element measures its tuck when it renders.
// PLAYWRIGHT_BROWSER=firefox|webkit runs the same measurement in another engine,
// so the cascade is checked by more than the parser it was written in.
import process from 'node:process';
import { loadPlaywright } from './load-playwright.mjs';

const playwright = await loadPlaywright();
const engineName = process.env.PLAYWRIGHT_BROWSER || 'chromium';
const engine = playwright[engineName];
if (!engine) throw new Error(`unknown PLAYWRIGHT_BROWSER: ${engineName}`);

const HARNESS =
  process.env.DELTAS_URL || 'http://127.0.0.1:5599/test/visual/harness.html';
// y has a descender, so the element measures the 0.55em half of the split.
const TEX = '\\actsymb{A}{\\nthbottom{1}{y}}';
const AUTHORED = '0.30em';
const EM = [200, 24];
const TOLERANCE = 0.6;

const browser = await engine.launch();

const frames = (page) =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  );

// One symbol in the rack, with the authored value in place before it renders.
async function build(page, selector) {
  await page.evaluate(
    ({ tex, selector, value }) => {
      document.getElementById('override')?.remove();
      const rack = document.getElementById('rack');
      rack.innerHTML = '';
      if (selector) {
        const style = document.createElement('style');
        style.id = 'override';
        style.textContent = `${selector} { --act-lower-tuck: ${value}; }`;
        document.head.append(style);
      }
      const box = document.createElement('div');
      box.className = 'case';
      const math = document.createElement('act-math');
      math.textContent = tex;
      box.append(math);
      rack.append(box);
    },
    { tex: TEX, selector, value: AUTHORED }
  );
  await frames(page);
}

async function read(page) {
  return page.evaluate(() => {
    const root = document.querySelector('act-math').shadowRoot;
    const wrap = root.querySelector('.preced-wrap');
    const num = wrap.querySelector(':scope > .preced-num:last-child');
    const wrapBox = wrap.getBoundingClientRect();
    const numBox = num.getBoundingClientRect();
    return {
      computed: getComputedStyle(num).getPropertyValue('--act-lower-tuck').trim(),
      inline: num.style.getPropertyValue('--act-lower-tuck').trim(),
      numSize: parseFloat(getComputedStyle(num).fontSize),
      gap: numBox.top - wrapBox.bottom,
    };
  });
}

const f = (n, d = 2) => Number(n.toFixed(d));
const inPx = (r, em) => parseFloat(em) * r.numSize;

const CASES = [
  { key: 'stylesheet default', selector: null },
  { key: 'rule on the symbol', selector: 'act-math' },
  { key: 'rule on :root', selector: ':root' },
];

async function measure(em) {
  const page = await browser.newPage({
    viewport: { width: 1200, height: 800 },
    deviceScaleFactor: 1,
  });
  await page.goto(HARNESS);
  await page.waitForFunction(() => customElements.get('act-math'));
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate((em) => {
    document.documentElement.innerHTML = `
      <style>
        body { margin: 0; background: #fff; color: #000; }
        .case {
          display: inline-block;
          font-family: system-ui, "DejaVu Sans", Arial, sans-serif;
          font-size: ${em}px;
          line-height: 1;
          padding: 0.5em 0.45em;
          white-space: nowrap;
        }
        act-math { display: inline-block; }
      </style>
      <div id="rack"></div>`;
  }, em);

  const rows = [];
  for (const { key, selector } of CASES) {
    await build(page, selector);
    rows.push({ key, selector, ...(await read(page)) });
  }
  await page.close();
  return rows;
}

let ok = true;
function check(name, pass, detail) {
  if (!pass) ok = false;
  console.log(`${pass ? 'ok  ' : 'FAIL'}  ${name}${detail ? `: ${detail}` : ''}`);
}

for (const em of EM) {
  const rows = await measure(em);
  console.log(`\n[em ${em}]`);
  console.log('case                      computed  inline    index px  gap px  tuck in px');
  for (const r of rows) {
    const tuck = r.selector === null ? r.inline : AUTHORED;
    console.log(
      r.key.padEnd(25),
      (r.computed || '(unset)').padEnd(9),
      (r.inline || '(none)').padEnd(9),
      String(f(r.numSize)).padStart(8),
      String(f(r.gap)).padStart(7),
      String(f(inPx(r, tuck))).padStart(12)
    );
  }

  const base = rows[0];
  check(
    `em ${em}: the element still writes its measurement`,
    base.inline !== '' && base.computed === base.inline,
    `inline ${base.inline || '(none)'}, computed ${base.computed || '(unset)'}`
  );
  check(
    `em ${em}: the default tuck is the measured one`,
    Math.abs(base.gap - inPx(base, base.inline)) <= TOLERANCE,
    `gap ${f(base.gap)} px, measured ${base.inline} = ${f(inPx(base, base.inline))} px`
  );

  // A rule on an ancestor inherits into the shadow tree and must win over the
  // measurement, wherever it is set.
  for (const r of rows.slice(1)) {
    check(
      `em ${em}: ${r.key} reaches the number`,
      r.computed === AUTHORED,
      `computed --act-lower-tuck ${r.computed || '(unset)'}`
    );
    check(
      `em ${em}: ${r.key} is not overwritten`,
      r.inline === '',
      r.inline === '' ? 'the element left it alone' : `the element wrote ${r.inline} inline`
    );
    check(
      `em ${em}: ${r.key} sets the tuck`,
      Math.abs(r.gap - inPx(r, AUTHORED)) <= TOLERANCE,
      `gap ${f(r.gap)} px, authored ${AUTHORED} = ${f(inPx(r, AUTHORED))} px`
    );
    check(
      `em ${em}: ${r.key} moves the number off the measurement`,
      Math.abs(r.gap - base.gap) > TOLERANCE,
      `gap ${f(r.gap)} px against ${f(base.gap)} px measured`
    );
  }
}

await browser.close();
console.log(`\nengine  ${engineName} ${browser.version()}`);
console.log(
  ok
    ? 'the authored tuck wins over the measured one, at 200 px and at body text'
    : 'the authored tuck is ignored'
);
process.exit(ok ? 0 : 1);
