// Does a reconnected <act-math> still render?
//
// `connectedCallback` used to create the MutationObserver only when none
// existed, and `disconnectedCallback` kept the object, so a removed and
// re-inserted element never observed its text again: the shadow root kept
// showing the symbol it had before. The element now restarts the observer on
// every connection and renders once on reconnection, so a change made while it
// was detached is drawn too.
//
// Playwright is not a dependency of the package: point PLAYWRIGHT_MODULE at an
// installed copy, and serve the repository:
//
//     npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
//     PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/pdf-deltas/lifecycle-reconnect.mjs
//
// DELTAS_URL moves the harness off 127.0.0.1:5599. PLAYWRIGHT_BROWSER=firefox|webkit
// runs the same checks in another engine.
import process from 'node:process';
import { loadPlaywright } from './load-playwright.mjs';

const playwright = await loadPlaywright();
const engineName = process.env.PLAYWRIGHT_BROWSER || 'chromium';
const engine = playwright[engineName];
if (!engine) throw new Error(`unknown PLAYWRIGHT_BROWSER: ${engineName}`);

const HARNESS =
  process.env.DELTAS_URL || 'http://127.0.0.1:5599/test/visual/harness.html';

const browser = await engine.launch();
const page = await browser.newPage({ viewport: { width: 900, height: 600 } });
const failures = [];
page.on('pageerror', (error) => failures.push(`page error: ${error.message}`));

await page.goto(HARNESS, { waitUntil: 'load' });
await page.evaluate(() => customElements.whenDefined('act-math'));
await page.evaluate(() => document.fonts.ready);
await page.evaluate(() => {
  document.documentElement.innerHTML = `
    <style>
      body { margin: 0; padding: 24px; background: #fff; color: #000; }
      #rack { display: flex; flex-direction: column; gap: 1.4em; }
      .case { font-family: system-ui, "DejaVu Sans", Arial, sans-serif; font-size: 24px; }
    </style>
    <div id="rack"></div>`;
});

const frames = (target, times = 2) =>
  target.evaluate(
    (count) =>
      new Promise((done) => {
        const step = (left) =>
          left <= 0 ? done() : requestAnimationFrame(() => step(left - 1));
        step(count);
      }),
    times
  );

const shadowText = (target) =>
  target.evaluate(() => {
    const math = document.querySelector('act-math');
    return (math.shadowRoot?.textContent || '').trim();
  });

// 1. A live element follows its text.
await page.evaluate(() => {
  const rack = document.getElementById('rack');
  rack.innerHTML = '';
  const row = document.createElement('div');
  row.className = 'case';
  const math = document.createElement('act-math');
  math.id = 'target';
  math.textContent = '\\ax{x}';
  row.append(math);
  rack.append(row);
});
await frames(page);
const first = await shadowText(page);
if (!first.includes('x')) failures.push(`the first render shows ${JSON.stringify(first)}`);

// 2. Detached, edited, re-attached: the edit has to be drawn on reconnection.
await page.evaluate(() => {
  const math = document.getElementById('target');
  math.remove();
  math.textContent = '\\ax{y}';
  document.querySelector('.case').append(math);
});
await frames(page);
const reconnected = await shadowText(page);
if (!reconnected.includes('y')) {
  failures.push(`a reconnected element still shows ${JSON.stringify(reconnected)}`);
}

// 3. And it observes again: an edit after reconnection renders without a remount.
await page.evaluate(() => {
  document.getElementById('target').textContent = '\\ax{z}';
});
await frames(page);
const observed = await shadowText(page);
if (!observed.includes('z')) {
  failures.push(`a reconnected element stopped observing: ${JSON.stringify(observed)}`);
}

// 4. 1000 mount/unmount cycles: measure what the page can see. The memory
//    figure is Chromium's own estimate and is reported, not asserted.
const cycles = await page.evaluate(async () => {
  const rack = document.getElementById('rack');
  const holder = document.createElement('div');
  rack.append(holder);
  const started = performance.now();
  for (let i = 0; i < 1000; i += 1) {
    const math = document.createElement('act-math');
    math.textContent = '\\ax{x}';
    holder.append(math);
    holder.removeChild(math);
  }
  return {
    elapsed: performance.now() - started,
    heap: performance.memory ? Math.round(performance.memory.usedJSHeapSize / 1024) : null,
  };
});

await browser.close();

console.log(`engine ${engineName}: first ${JSON.stringify(first)}, reconnected ${JSON.stringify(reconnected)}, observed ${JSON.stringify(observed)}`);
console.log(`1000 mount/unmount cycles: ${cycles.elapsed.toFixed(1)} ms${cycles.heap ? `, heap ${cycles.heap} KiB` : ''}`);

if (failures.length) {
  for (const failure of failures) console.log(`  - ${failure}`);
  console.log(`lifecycle: ${failures.length} failures`);
  process.exit(1);
}
console.log('lifecycle: a reconnected element renders and observes again');
