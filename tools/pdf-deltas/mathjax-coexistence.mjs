// Does the bundle's document-wide @font-face leave MathJax's math alone?
//
// The same question `katex-coexistence.mjs` asks of KaTeX, put to the other
// typesetter a report is likely to already use. src/life-script-font.js
// registers the bundled face with document.fonts, so it is visible to every
// element on the page; `unicode-range` limits it to ℓ, ℒ and 𝒟. This probe
// typesets ℓ and an aligned array with MathJax 3, reads the container boxes and
// the family of the glyphs, then adds an <act-math> carrying ℓ and fails if
// MathJax's boxes move or the two stop drawing from different faces.
//
// MathJax is loaded from the served tree rather than a CDN, so the measurement
// is against a pinned copy (`npm install --no-save mathjax@3.2.2`, which is what
// the workflow does). It fetches its MJX faces lazily, so every reading is taken
// only once three in a row agree.
//
// Playwright is not a dependency of the package: point PLAYWRIGHT_MODULE at an
// installed copy, as capture.mjs does, and serve the repository from its root:
//
//     npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
//     PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/pdf-deltas/mathjax-coexistence.mjs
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
// MathJax must not move when the other font arrives; a tenth of a pixel is room
// for the layout rounding that cannot be avoided, not for a font swap.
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

const loaded = await page.evaluate(async (em) => {
  document.documentElement.style.cssText = 'margin:0;background:#fff;color:#000';
  document.documentElement.innerHTML = `
    <head>
      <style>
        #line { display: flex; align-items: baseline; gap: 1em; font-size: ${em}px; }
        mjx-container { font-size: 1.2em; }
      </style>
    </head>
    <body>
      <div id="line">
        <span id="mjx-a">$\\ell_x$</span>
        <span id="mjx-b">$$\\begin{aligned} A &= B \\\\ C &= D \\end{aligned}$$</span>
      </div>
    </body>`;

  // Startup typesets nothing: this page has exactly two things to typeset, and
  // the probe asks for them so it knows when they are there.
  window.MathJax = {
    tex: { inlineMath: [['$', '$']], displayMath: [['$$', '$$']] },
    startup: { typeset: false },
    options: { enableMenu: false },
  };

  const script = document.createElement('script');
  script.src = '/node_modules/mathjax/es5/tex-chtml.js';
  const ready = new Promise((resolve, reject) => {
    script.addEventListener('load', resolve, { once: true });
    script.addEventListener('error', () => reject(new Error('tex-chtml.js did not load')), {
      once: true,
    });
  });
  document.head.append(script);

  try {
    await ready;
    const mathjax = window.MathJax;
    await mathjax.startup.promise;
    await mathjax.typesetPromise([
      document.getElementById('mjx-a'),
      document.getElementById('mjx-b'),
    ]);
    return { version: mathjax.version || 'unknown' };
  } catch (error) {
    return { error: String(error) };
  }
}, EM);

const frames = () =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  );

async function read() {
  return page.evaluate(() => {
    const box = (node) => {
      if (!node) return null;
      const rect = node.getBoundingClientRect();
      return { w: rect.width, h: rect.height, top: rect.top, left: rect.left };
    };
    const host = (id) => {
      const root = document.getElementById(id);
      const container = root.querySelector('mjx-container');
      const math = root.querySelector('mjx-math');
      const glyph = root.querySelector('mjx-c');
      return {
        container: box(container),
        math: box(math),
        family: glyph ? getComputedStyle(glyph).fontFamily : '(no mjx-c)',
        rendered: Boolean(container),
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
      a: host('mjx-a'),
      b: host('mjx-b'),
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
  });
}

// MathJax loads its MJX faces lazily, so a reading taken on the first frame can
// still describe the fallback face. Wait until nothing has moved for three
// readings in a row, then measure.
async function settled() {
  let previous = null;
  let stable = 0;
  for (let attempt = 0; attempt < 120; attempt += 1) {
    const now = await read();
    const key = JSON.stringify([
      now.a.container && now.a.container.w,
      now.a.container && now.a.container.h,
      now.b.container && now.b.container.w,
      now.b.container && now.b.container.h,
      now.symbol && now.symbol.advance,
      now.a.family,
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
  console.log(`FAIL  MathJax did not load from node_modules: ${loaded.error}`);
  process.exit(1);
}
console.log(`mathjax ${loaded.version}, at a ${EM} px line`);
console.log('state               container         aligned array     glyph family');
for (const [state, s] of [
  ['before the symbol', before],
  ['after the symbol ', after],
]) {
  console.log(
    state.padEnd(19),
    (s.a.container ? `${f(s.a.container.w)}x${f(s.a.container.h)}` : '(none)').padEnd(17),
    (s.b.container ? `${f(s.b.container.w)}x${f(s.b.container.h)}` : '(none)').padEnd(17),
    s.a.family
  );
}
if (after.symbol) {
  console.log(
    `symbol              ${f(after.symbol.w)}x${f(after.symbol.h)} at top ${f(after.symbol.top)}, mathjax at top ${f(after.a.container.top)}`
  );
}

check(
  'MathJax typeset both expressions with its own faces',
  before.a.rendered &&
    before.b.rendered &&
    /MJX/.test(before.a.family) &&
    !/Act Life Script/.test(before.a.family),
  `${before.a.family}; container ${before.a.container ? `${f(before.a.container.w)}x${f(before.a.container.h)}` : 'missing'}`
);
check(
  'the array of equations is an mjx-container of its own',
  Boolean(before.b.math) && before.b.math.h > 0 && before.b.math.w > 0,
  before.b.math ? `mjx-math ${f(before.b.math.w)}x${f(before.b.math.h)}` : 'no mjx-math'
);
check(
  'the symbol is drawn by the bundled subset',
  Boolean(after.symbol) &&
    Math.abs(after.symbol.advance - SUBSET_ADVANCE * after.symbol.fontSize) <= FACE,
  after.symbol
    ? `the glyph advances ${f(after.symbol.advance)} px for 0.417 em at ${f(after.symbol.fontSize)} px = ${f(SUBSET_ADVANCE * after.symbol.fontSize)} px`
    : 'no .life-script in the shadow tree'
);
check(
  'MathJax does not move when the symbol and its face arrive',
  Boolean(before.a.container && after.a.container && before.b.container && after.b.container) &&
    Math.abs(after.a.container.w - before.a.container.w) <= STILL &&
    Math.abs(after.a.container.h - before.a.container.h) <= STILL &&
    Math.abs(after.b.container.w - before.b.container.w) <= STILL &&
    Math.abs(after.b.container.h - before.b.container.h) <= STILL,
  `\\ell_x ${f(before.a.container.w)} -> ${f(after.a.container.w)} px, the array ${f(before.b.container.w)} -> ${f(after.b.container.w)} px, heights ${f(before.a.container.h)} -> ${f(after.a.container.h)} px`
);
check(
  'the two faces stay distinct: each keeps its own family',
  Boolean(after.symbol) &&
    /Act Life Script/.test(after.symbol.family) &&
    /MJX/.test(after.a.family),
  after.symbol
    ? `symbol ${after.symbol.family} (${f(after.symbol.w)} px), mathjax ${after.a.family}`
    : 'no symbol to compare'
);
check(
  'both sit in the one line without either collapsing',
  Boolean(after.symbol) &&
    after.line.h >= Math.max(after.symbol.h, after.a.container.h) - STILL &&
    after.symbol.top >= after.line.top - STILL &&
    after.symbol.top + after.symbol.h <= after.line.top + after.line.h + STILL,
  after.symbol
    ? `line ${f(after.line.w)}x${f(after.line.h)} with the symbol inside it`
    : 'no symbol'
);

console.log(
  ok
    ? 'coexistence measured: MathJax keeps its own rendering with the bundle loaded next to it'
    : 'the bundle reaches MathJax'
);
process.exit(ok ? 0 : 1);
