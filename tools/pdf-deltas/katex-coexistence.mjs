// Does the bundle's document-wide @font-face leave KaTeX's math alone?
//
// src/life-script-font.js registers the bundled face with document.fonts, so it
// is visible to every element on the page, not only to the symbol that asked for
// it. `unicode-range` limits it to ℓ, ℒ and 𝒟, and the life-script probe shows
// it draws those three. What it does not show is that a real math typesetter on
// the same page keeps its own glyphs: this probe renders KaTeX next to the
// component, measures KaTeX's boxes before and after the symbol (and its face)
// appear, and fails if anything about KaTeX moves.
//
// The comparison is not vacuous: the symbol's ℓ has to measure the bundle's
// 0.417 em while KaTeX's \ell keeps its own family and width, so the face is
// live and the two are drawing different fonts.
//
// Playwright is not a dependency of the package: point PLAYWRIGHT_MODULE at an
// installed copy, as capture.mjs does. KaTeX is loaded from the served tree, so
// it has to be installed too (`npm install --no-save katex@0.16.25`, which is
// what the workflow does), and the repository has to be served from its root:
//
//     npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
//     PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/pdf-deltas/katex-coexistence.mjs
//
// DELTAS_URL moves the harness off 127.0.0.1:5599. PLAYWRIGHT_BROWSER=firefox or
// webkit runs the same measurement in another engine.
import process from 'node:process';
import { loadPlaywright } from './load-playwright.mjs';

const playwright = await loadPlaywright();
const engineName = process.env.PLAYWRIGHT_BROWSER || 'chromium';
const engine = playwright[engineName];
if (!engine) throw new Error(`unknown PLAYWRIGHT_BROWSER: ${engineName}`);

const HARNESS =
  process.env.DELTAS_URL || 'http://127.0.0.1:5599/test/visual/harness.html';
// Body text, where the two are most likely to share a line.
const EM = 24;
const SUBSET_ADVANCE = 0.417;
// KaTeX must not move at all when the other font arrives; a tenth of a pixel is
// room for the layout rounding that cannot be avoided, not for a font swap.
const STILL = 0.1;
// The component's own advance is read against the face's, as the subset probe
// does, which is a looser check because it goes through the glyph's box.
const FACE = 0.6;

const browser = await engine.launch();
const page = await browser.newPage({
  viewport: { width: 1200, height: 800 },
  deviceScaleFactor: 1,
});
await page.goto(HARNESS);
await page.waitForFunction(() => customElements.get('act-math'));
await page.evaluate(() => document.fonts.ready);

// KaTeX from the served tree, so the probe runs against a pinned install rather
// than whatever a CDN serves today. The stylesheet is waited for explicitly:
// `document.fonts.ready` does not wait for a <link> to apply, and in WebKit the
// first measurement was taken before KaTeX's CSS had landed.
const loaded = await page.evaluate(async (em) => {
  document.documentElement.style.cssText = 'margin:0;background:#fff;color:#000';
  document.documentElement.innerHTML = `
    <head>
      <link rel="stylesheet" href="/node_modules/katex/dist/katex.min.css">
      <style>
        #line { display: flex; align-items: baseline; gap: 1em; font-size: ${em}px; }
        .katex { font-size: 1.2em; }
      </style>
    </head>
    <body>
      <div id="line">
        <span id="katex-a"></span>
        <span id="katex-b"></span>
      </div>
    </body>`;

  let katex;
  try {
    const module = await import('/node_modules/katex/dist/katex.mjs');
    katex = module.default || module;
    katex.render('\\ell', document.getElementById('katex-a'), {
      throwOnError: true,
    });
    katex.render('A_{x}^{(m)}', document.getElementById('katex-b'), {
      throwOnError: true,
    });
  } catch (error) {
    return { error: String(error) };
  }

  // The KaTeX sheet has to be in the document and parsed before anything here
  // is measured, or the numbers describe the unstyled markup.
  const sheetIn = () =>
    [...document.styleSheets].some(
      (sheet) => (sheet.href || '').includes('katex.min.css') && sheet.cssRules.length > 0
    );
  for (let attempt = 0; attempt < 120 && !sheetIn(); attempt += 1) {
    await new Promise((done) => requestAnimationFrame(done));
  }
  await document.fonts.ready;
  return { version: katex.version || 'unknown', styled: sheetIn() };
}, EM);

const frames = () =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  );

async function read() {
  return page.evaluate(
    ({ katexA, katexB }) => {
      const box = (node) => {
        const rect = node.getBoundingClientRect();
        return { w: rect.width, h: rect.height, top: rect.top, left: rect.left };
      };
      const glyph = (host) => {
        const root = host.querySelector('.katex');
        const mord = host.querySelector('.mord');
        return {
          katex: box(root),
          glyph: mord ? box(mord) : null,
          family: mord ? getComputedStyle(mord).fontFamily : '(no .mord)',
        };
      };
      const math = document.querySelector('act-math');
      const life = math ? math.shadowRoot.querySelector('.life-script') : null;
      // The glyph's advance, not the span's box: the box carries whatever the
      // element adds around it, and the face's advance is what identifies it.
      let advance = null;
      if (life) {
        const range = document.createRange();
        range.selectNodeContents(life);
        advance = range.getBoundingClientRect().width;
      }
      return {
        a: glyph(document.getElementById(katexA)),
        b: glyph(document.getElementById(katexB)),
        symbol: life
          ? {
              ...box(life),
              family: getComputedStyle(life).fontFamily,
              fontSize: parseFloat(getComputedStyle(life).fontSize),
              advance,
            }
          : null,
        line: box(document.getElementById('line')),
      };
    },
    { katexA: 'katex-a', katexB: 'katex-b' }
  );
}

// KaTeX loads its faces lazily, and one engine had not swapped its glyphs in
// yet when the first reading was taken. Wait until nothing has moved for three
// readings in a row, then measure.
async function settled() {
  let previous = null;
  let stable = 0;
  for (let attempt = 0; attempt < 120; attempt += 1) {
    const now = await read();
    const key = JSON.stringify([
      now.a.katex.w,
      now.a.katex.h,
      now.a.glyph && now.a.glyph.w,
      now.b.katex.w,
      now.symbol && now.symbol.advance,
    ]);
    stable = key === previous ? stable + 1 : 0;
    previous = key;
    if (stable >= 2) return now;
    await frames();
  }
  return read();
}

const before = await settled();

// Now the component, carrying ℓ so the bundled face has to be live.
await page.evaluate(() => {
  const math = document.createElement('act-math');
  math.id = 'symbol';
  math.textContent = '\\lx';
  document.getElementById('line').append(math);
});
await page.evaluate(() => document.fonts.ready);
const after = await settled();
await browser.close();

const f = (n, d = 2) => Number(n.toFixed(d));
let ok = true;
function check(name, pass, detail) {
  if (!pass) ok = false;
  console.log(`${pass ? 'ok  ' : 'FAIL'}  ${name}${detail ? `: ${detail}` : ''}`);
}

console.log(`engine  ${engineName} ${browser.version()}`);
if (loaded.error) {
  console.log(`FAIL  KaTeX did not load from node_modules: ${loaded.error}`);
  process.exit(1);
}
console.log(`katex   ${loaded.version}, at a ${EM} px line, stylesheet ${loaded.styled ? 'applied' : 'NOT applied'}`);
console.log('state              katex box        \\ell glyph        family');
for (const [state, s] of [
  ['before the symbol', before],
  ['after the symbol ', after],
]) {
  console.log(
    state.padEnd(18),
    `${f(s.a.katex.w)}x${f(s.a.katex.h)}`.padEnd(16),
    (s.a.glyph ? `${f(s.a.glyph.w)}x${f(s.a.glyph.h)}` : '(none)').padEnd(17),
    s.a.family
  );
}
if (after.symbol) {
  console.log(
    `symbol             ${f(after.symbol.w)}x${f(after.symbol.h)} at top ${f(after.symbol.top)}, katex at top ${f(after.a.katex.top)}`
  );
}

check(
  'KaTeX rendered both expressions with its own stylesheet and font',
  loaded.styled &&
    Boolean(before.a.glyph && before.b.glyph) &&
    /KaTeX/.test(before.a.family) &&
    !/Act Life Script/.test(before.a.family),
  `${before.a.family}, ${before.b.family}; stylesheet ${loaded.styled ? 'applied' : 'not applied'}`
);
// The component sets its own size on the glyph, so the advance is read against
// that size rather than the line's, the way the subset probe reads the face.
check(
  'the symbol is drawn by the bundled subset',
  Boolean(after.symbol) &&
    Math.abs(after.symbol.advance - SUBSET_ADVANCE * after.symbol.fontSize) <= FACE,
  after.symbol
    ? `the glyph advances ${f(after.symbol.advance)} px for 0.417 em at ${f(after.symbol.fontSize)} px = ${f(SUBSET_ADVANCE * after.symbol.fontSize)} px`
    : 'no .life-script in the shadow tree'
);
check(
  'KaTeX does not move when the symbol and its face arrive',
  Math.abs(after.a.katex.w - before.a.katex.w) <= STILL &&
    Math.abs(after.a.katex.h - before.a.katex.h) <= STILL &&
    Math.abs(after.b.katex.w - before.b.katex.w) <= STILL &&
    Math.abs(after.a.glyph.w - before.a.glyph.w) <= STILL &&
    Math.abs(after.b.glyph.w - before.b.glyph.w) <= STILL,
  `\\ell ${f(before.a.glyph.w)} -> ${f(after.a.glyph.w)} px, A_{x}^{(m)} ${f(before.b.katex.w)} -> ${f(after.b.katex.w)} px, box heights ${f(before.a.katex.h)} -> ${f(after.a.katex.h)} px`
);
// Widths alone cannot tell the faces apart at 24 px: KaTeX's \ell and the
// subset's ℓ land about a tenth of a pixel apart. The families can, and that is
// the claim — the component draws from its bundled face, KaTeX from its own.
check(
  'the two faces stay distinct: each keeps its own family',
  Boolean(after.symbol) &&
    /Act Life Script/.test(after.symbol.family) &&
    /KaTeX/.test(after.a.family),
  after.symbol
    ? `symbol ${after.symbol.family} (${f(after.symbol.w)} px), katex ${after.a.family} (${f(after.a.glyph.w)} px)`
    : 'no symbol to compare'
);
check(
  'both sit in the one line without either collapsing',
  after.line.h >= Math.max(after.symbol ? after.symbol.h : 0, after.a.glyph.h) - STILL &&
    after.symbol.top >= after.line.top - STILL &&
    after.symbol.top + after.symbol.h <= after.line.top + after.line.h + STILL,
  after.symbol
    ? `line ${f(after.line.w)}x${f(after.line.h)} with the symbol inside it`
    : 'no symbol'
);

console.log(
  ok
    ? 'coexistence measured: KaTeX keeps its own rendering with the bundle loaded next to it'
    : 'the bundle reaches KaTeX'
);
process.exit(ok ? 0 : 1);
