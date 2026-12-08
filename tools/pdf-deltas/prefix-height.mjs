// Do \premium, \reserve and \paidup keep the flat form's box height, and do
// their glyphs stay where they were?
//
// The prefix macros nest the benefit's whole grid inside the parentheses, so
// that grid brought `padding: var(--act-row-offset) 0` a second time and a
// symbol in running text opened the line by 0.72em. `src/styles.js` zeroes the
// nested block padding.
//
// Measurement frame: each case sits on one line after a text span, and every
// cell is reported both on the page and relative to that span's top. A taller
// line box lifts the whole line, text included, so the page coordinate alone
// says nothing about whether the glyph moved relative to its text; the
// `fromText` figure is the one acceptance 3 is about.
//
// Run it on the build before and after the stylesheet change and compare: the
// heights have to agree with the flat form, and `fromText` has to stay put.
//
//     npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
//     PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/pdf-deltas/prefix-height.mjs
//
// PLAYWRIGHT_BROWSER=firefox|webkit runs the same measurement in another engine.
import process from 'node:process';
import { loadPlaywright } from './load-playwright.mjs';

const playwright = await loadPlaywright();
const engineName = process.env.PLAYWRIGHT_BROWSER || 'chromium';
const engine = playwright[engineName];
if (!engine) throw new Error(`unknown PLAYWRIGHT_BROWSER: ${engineName}`);

const HARNESS =
  process.env.DELTAS_URL || 'http://127.0.0.1:5599/test/visual/harness.html';

const PREFIXES = ['\\premium[t]{\\Ax{x}}', '\\reserve[t]{\\Ax{x}}', '\\paidup[t]{\\Ax{x}}'];
const FLAT = '\\actsymb[t][][P]{A}{x}';
const CASES = [...PREFIXES.map((tex, index) => [tex, ['P', 'V', 'W'][index]]), [FLAT, 'P']];

const browser = await engine.launch();
const page = await browser.newPage({ viewport: { width: 1200, height: 900 } });
const errors = [];
page.on('pageerror', (error) => errors.push(`page error: ${error.message}`));

await page.goto(HARNESS, { waitUntil: 'load' });
await page.evaluate(() => customElements.whenDefined('act-math'));
await page.evaluate(() => document.fonts.ready);

await page.evaluate(() => {
  document.documentElement.innerHTML = `
    <style>
      body { margin: 0; padding: 24px; background: #fff; color: #000; }
      #rack { display: flex; flex-direction: column; gap: 28px; }
      .case { font-family: serif; white-space: nowrap; }
      act-math, act-symb { display: inline-block; }
      #para { width: 300px; font: 20px/1.5 serif; }
    </style>
    <div id="rack"></div>
    <div id="para"></div>`;
});

const rows = [];
for (const em of [16, 40]) {
  for (const [tex, prefix] of CASES) {
    const result = await page.evaluate(
      ({ tex, prefix, em }) => {
        const rack = document.getElementById('rack');
        rack.innerHTML = '';
        const measured = {};
        for (const [side, build] of [
          ['macro', (row) => {
            const node = document.createElement('act-math');
            node.textContent = tex;
            row.append(node);
            return node;
          }],
          ['element', (row) => {
            const node = document.createElement('act-symb');
            for (const [name, value] of Object.entries({ prefix, ll: 't', principal: 'A', lr: 'x' })) {
              node.setAttribute(name, value);
            }
            row.append(node);
            return node;
          }],
        ]) {
          const row = document.createElement('div');
          row.className = 'case';
          row.style.fontSize = `${em}px`;
          const ref = document.createElement('span');
          ref.textContent = 'Hg';
          row.append(ref);
          const node = build(row);
          rack.append(row);
          const box = node.getBoundingClientRect();
          const refTop = ref.getBoundingClientRect().top;
          measured[side] = {
            box: { width: +box.width.toFixed(3), height: +box.height.toFixed(3) },
            refTop: +refTop.toFixed(3),
            cells: [...node.shadowRoot.querySelectorAll('.principal, .script')].map((cell) => {
              const r = cell.getBoundingClientRect();
              return {
                part: cell.getAttribute('part') || cell.className,
                pageX: +r.x.toFixed(3),
                pageY: +r.y.toFixed(3),
                // Acceptance 3: the glyph's place in the line, not on the page.
                fromText: +(r.top - refTop).toFixed(3),
                x: +(r.x - box.x).toFixed(3),
                y: +(r.y - box.y).toFixed(3),
              };
            }),
          };
        }
        return measured;
      },
      { tex, prefix, em }
    );
    rows.push({ size: em, kind: tex, ...result });
  }
}

// The paragraph table: the symbol on the middle line at 20px/1.5.
const paragraph = await page.evaluate(async (texts) => {
  const container = document.getElementById('para');
  const measure = (middle) => {
    container.innerHTML = ['The gross premium reserve for the closed block is', middle, 'collected over the deferral period.']
      .map((text) => `<div>${text}</div>`)
      .join('');
    return +container.getBoundingClientRect().height.toFixed(3);
  };
  const out = { plain: measure('plain text'), ['\\Ax{x}']: measure('<act-math>\\Ax{x}</act-math>') };
  for (const tex of texts) out[tex] = measure(`<act-math>${tex}</act-math>`);
  return out;
}, [...PREFIXES, FLAT]);

await browser.close();

console.log(JSON.stringify({ engine: engineName, rows, paragraph, errors }, null, 1));
console.error(`prefix-height ${engineName}: ${rows.length} boxes, ${Object.keys(paragraph).length} paragraph cases`);
if (errors.length) process.exitCode = 1;
