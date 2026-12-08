// Playwright is deliberately not a dependency of this package: point
// PLAYWRIGHT_MODULE at an installed copy, e.g.
// PLAYWRIGHT_MODULE=/path/to/node_modules/playwright/index.mjs.
//
// Chromium is deliberate, not incidental: this capture is the browser half of
// refs/render-deltas.md, and that table is one set of numbers measured against
// one renderer. "Why the capture is Chromium-only" in this directory's README
// has the three-engine measurements behind the choice.
import fs from 'node:fs';

const { chromium } = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');

const BASE = process.env.PDF_DELTAS_DIR || '/tmp/pdf-deltas';
const specs = JSON.parse(fs.readFileSync(`${BASE}/spec.json`, 'utf8')).filter(
  (s) => s.slug !== 'joint3' && !s.skip
);
const OUT = `${BASE}/web`;
fs.mkdirSync(OUT, { recursive: true });

const EM = 200;

const browser = await chromium.launch();
const page = await browser.newPage({
  viewport: { width: 1400, height: 900 },
  deviceScaleFactor: 1
});
// run-deltas.py passes DELTAS_URL so a run can use a port of its own.
await page.goto(
  process.env.DELTAS_URL || 'http://127.0.0.1:5599/test/visual/harness.html'
);
await page.waitForFunction(() => customElements.get('act-math'));
await page.evaluate(() => document.fonts.ready);

await page.evaluate((em) => {
  document.documentElement.innerHTML = `
    <style>
      body { margin: 0; background: #fff; color: #000; }
      #rack { display: block; }
      .case {
        display: inline-block;
        font-family: system-ui, "DejaVu Sans", Arial, sans-serif;
        font-size: ${em}px;
        line-height: 1;
        padding: 0.5em 0.45em;
        white-space: nowrap;
      }
      act-math { display: inline-block; }
      .zero { display: inline-block; width: 0; height: 0; vertical-align: baseline; }
    </style>
    <div id="rack"></div>`;
}, EM);

const results = [];
for (const spec of specs) {
  const info = await page.evaluate(
    ({ tex, slug, em }) => {
      const rack = document.getElementById('rack');
      rack.innerHTML = '';
      const box = document.createElement('div');
      box.className = 'case';
      box.dataset.slug = slug;
      const math = document.createElement('act-math');
      math.textContent = tex;
      const zero = document.createElement('span');
      zero.className = 'zero';
      box.append(math, zero);
      rack.append(box);
      return new Promise((resolve) =>
        requestAnimationFrame(() =>
          requestAnimationFrame(() => {
            const base = zero.getBoundingClientRect().bottom;
            const boxRect = box.getBoundingClientRect();
            const root = math.shadowRoot;
            const pick = (sel) =>
              [...root.querySelectorAll(sel)].map((n) => {
                const r = n.getBoundingClientRect();
                return {
                  l: r.left - boxRect.left,
                  t: r.top - boxRect.top,
                  w: r.width,
                  h: r.height,
                  b: r.bottom - boxRect.top
                };
              });
            const cs = getComputedStyle(math);
            resolve({
              slug,
              em,
              baseline: base - boxRect.top,
              box: { w: boxRect.width, h: boxRect.height },
              xh: cs.getPropertyValue('--act-xh').trim(),
              cap: cs.getPropertyValue('--act-cap').trim(),
              font: cs.fontFamily,
              rects: {
                grid: pick('.grid'),
                principal: pick('.principal'),
                scripts: pick('.scripts'),
                script: pick('.script'),
                angl: pick('.angl'),
                roof: pick('.roof'),
                overline: pick('.overline'),
                bar: pick('.accent-bar'),
                tilde: pick('.accent-tilde'),
                due: pick('.accent-due'),
                ring: pick('.accent-ring'),
                preced: pick('.preced-num'),
                wrap: pick('.preced-wrap'),
                prefix: pick('.prefix-wrap'),
                twolet: pick('.twolet'),
                err: pick('.err')
              }
            });
          })
        )
      );
    },
    { tex: spec.web || spec.tex, slug: spec.slug, em: EM }
  );

  const shot = `${OUT}/${spec.slug}.png`;
  await page.locator(`.case[data-slug="${spec.slug}"]`).screenshot({ path: shot });
  results.push({ ...info, tex: spec.tex, macro: spec.macro, shot });
}

fs.writeFileSync(`${OUT}/index.json`, JSON.stringify(results, null, 1));
await browser.close();
console.log(`${results.length} cases`);
