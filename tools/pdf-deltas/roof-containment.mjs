// Does a \group roof's splayed leg stay inside the element's own box?
//
// The legs are strokes rotated 20.6deg about their top centre, so each foot
// lands outside its anchor by h*sin 20.6deg plus half a stroke, around 0.16em.
// Ink that belongs to nothing is not visible until the roof sits at the end of
// a line: printed at a 390px page box on examples/actuarial-paper.html it gave
// Firefox a 3px horizontal scroll. src/styles.js reserves the reach as padding
// (--act-roof-reserve) and insets the rule and the legs by the same amount, so
// the drawn bar keeps the margin measured on the PDF and the feet sit inside the
// box. This probe measures that in every engine the suite runs, because a box
// that contains its ink is a claim about layout, and each engine rounds layout
// its own way.
//
// Two sizes matter, because the roof's own arithmetic changes with the scale it
// is drawn at: a bare \group{xy} at body size, and the same roof inside a status
// (\ax**{\group{xy}:\angln}), where it inherits --act-script-scale. Each is
// measured at a 16px em and at a 200px em, and at devicePixelRatio 1 and 2.
//
// For every roof the probe reads the box, the two leg boxes, the padding the
// reserve added, the ::after rule's inset, and the distance from the rule's left
// end to the enclosed letters. What has to hold: the reserve is positive and the
// padding is the 0.1em margin plus it; both feet are inside the box; the rule is
// inset by exactly the reserve, so the drawn bar is where it was and ends where
// the legs begin; and the letters are still 0.1em from the rule, the margin
// measured on the PDF.
//
// Playwright is not a dependency of the package: point PLAYWRIGHT_MODULE at an
// installed copy, as capture.mjs does, and serve the repository:
//
//     npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
//     PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/pdf-deltas/roof-containment.mjs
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

// The two scales: the roof on its own, and the roof as a status of a symbol.
const CASES = [
  { key: 'roof at body size', tex: '\\group{xy}' },
  { key: 'roof inside a status', tex: '\\ax**{\\group{xy}:\\angln}' },
];
// Whole-pixel layout has to stay inside this: 0.6px is the rounding two engines
// can disagree by, not room for an overhang to hide in.
const TOLERANCE = 0.6;
// The rule's margin from the letters, measured on the PDF and reproduced with
// .roof's 0.1em padding.
const MARGIN = 0.1;

const CONFIGS = [
  { em: 16, dpr: 1 },
  { em: 16, dpr: 2 },
  { em: 200, dpr: 1 },
];

const browser = await engine.launch();

const frames = (page) =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  );

// One fresh symbol in the rack, at the page's em.
async function build(page, tex) {
  await page.evaluate((tex) => {
    const rack = document.getElementById('rack');
    rack.innerHTML = '';
    const box = document.createElement('div');
    box.className = 'case';
    const math = document.createElement('act-math');
    math.textContent = tex;
    box.append(math);
    rack.append(box);
  }, tex);
  await frames(page);
}

// Every roof in the symbol, with the boxes and rules it was drawn with.
async function read(page) {
  return page.evaluate(() => {
    const root = document.querySelector('act-math').shadowRoot;
    if (!root) return [];
    return [...root.querySelectorAll('.roof')].map((roof) => {
      const style = getComputedStyle(roof);
      const fontSize = parseFloat(style.fontSize);
      const padding = parseFloat(style.paddingLeft);
      // The reserve is what the padding carries beyond the PDF's margin.
      const reserve = padding - 0.1 * fontSize;
      const box = roof.getBoundingClientRect();
      const rule = getComputedStyle(roof, '::after');
      const textNode = [...roof.childNodes].find(
        (node) => node.nodeType === 3 && node.textContent.trim()
      );
      let inkLeft = null;
      if (textNode) {
        const range = document.createRange();
        range.selectNodeContents(textNode);
        inkLeft = range.getBoundingClientRect().left;
      }
      return {
        fontSize,
        padding,
        reserve,
        box: { left: box.left, right: box.right },
        ruleLeft: parseFloat(rule.left),
        ruleRight: parseFloat(rule.right),
        ruleValues: `${rule.left} / ${rule.right}`,
        inkLeft,
        legs: [...roof.querySelectorAll('.roof-leg')].map((leg) => {
          const r = leg.getBoundingClientRect();
          return {
            // How far the rotated foot reaches past the box, in pixels.
            over: Math.max(box.left - r.left, r.right - box.right),
          };
        }),
      };
    });
  });
}

const f = (n, d = 2) => Number(n.toFixed(d));

let ok = true;
function check(name, pass, detail) {
  if (!pass) ok = false;
  console.log(`${pass ? 'ok  ' : 'FAIL'}  ${name}${detail ? `: ${detail}` : ''}`);
}

for (const config of CONFIGS) {
  const { em, dpr } = config;
  const label = `em ${em} dpr ${dpr}`;
  const page = await browser.newPage({
    viewport: { width: 1200, height: 800 },
    deviceScaleFactor: dpr,
  });
  await page.goto(HARNESS);
  await page.waitForFunction(() => customElements.get('act-math'));
  await page.evaluate(() => document.fonts.ready);
  await page.evaluate((em) => {
    document.documentElement.innerHTML = `
      <style>
        body { margin: 0; background: #fff; color: #000; }
        #rack { display: flex; flex-direction: column; gap: 1em; }
        .case {
          display: inline-block;
          font-family: system-ui, "DejaVu Sans", Arial, sans-serif;
          font-size: ${em}px;
          line-height: 1.4;
          padding: 1em;
          white-space: nowrap;
        }
        act-math { display: inline-block; }
      </style>
      <div id="rack"></div>`;
  }, em);

  console.log(`\n[${label}]`);
  console.log(
    'case                    size px  padding px  reserve px  leg overhang px  rule inset px  ink gap / 0.1em px'
  );

  for (const { key, tex } of CASES) {
    await build(page, tex);
    const roofs = await read(page);

    if (roofs.length !== 1) {
      check(`${label} ${key}: one roof in the sample`, false, `${roofs.length} found`);
      continue;
    }
    const roof = roofs[0];
    const overhang = roof.legs.map((leg) => f(leg.over));
    const inkGap = roof.inkLeft === null ? NaN : roof.inkLeft - (roof.box.left + roof.reserve);

    console.log(
      key.padEnd(23),
      String(f(roof.fontSize)).padStart(7),
      String(f(roof.padding)).padStart(11),
      String(f(roof.reserve)).padStart(11),
      overhang.join(' / ').padStart(16),
      roof.ruleValues.padStart(14),
      `${f(inkGap)} / ${f(MARGIN * roof.fontSize)}`.padStart(16)
    );

    check(
      `${label} ${key}: the roof draws two legs`,
      roof.legs.length === 2,
      `${roof.legs.length} legs`
    );
    check(
      `${label} ${key}: the reserve is positive and the padding carries it`,
      roof.reserve > 0 && Math.abs(roof.padding - (MARGIN * roof.fontSize + roof.reserve)) <= TOLERANCE,
      `${f(roof.padding)} px = ${f(MARGIN * roof.fontSize)} + ${f(roof.reserve)} px`
    );
    check(
      `${label} ${key}: both feet stay inside the box`,
      roof.legs.length === 2 && roof.legs.every((leg) => leg.over <= TOLERANCE),
      `overhang ${overhang.join(' / ')} px, reserve ${f(roof.reserve)} px`
    );
    check(
      `${label} ${key}: the rule is inset by the reserve, so the bar is where it was`,
      Math.abs(roof.ruleLeft - roof.reserve) <= TOLERANCE &&
        Math.abs(roof.ruleRight - roof.reserve) <= TOLERANCE,
      `${roof.ruleValues} px against a ${f(roof.reserve)} px reserve`
    );
    check(
      `${label} ${key}: the letters keep the 0.1em margin from the rule`,
      Number.isFinite(inkGap) && Math.abs(inkGap - MARGIN * roof.fontSize) <= TOLERANCE,
      `${f(inkGap)} px against ${f(MARGIN * roof.fontSize)} px`
    );
  }

  await page.close();
}

await browser.close();
console.log(
  `\nengine   ${engineName} ${browser.version()}, ${CASES.length} scales at ${CONFIGS.map(
    (c) => `${c.em}px/dpr ${c.dpr}`
  ).join(', ')}`
);
console.log(
  ok
    ? 'containment measured: both legs of a roof stay inside its box at body size and inside a status, and the rule keeps the PDF margin it was drawn with'
    : 'the roof does not contain its own ink'
);
process.exit(ok ? 0 : 1);
