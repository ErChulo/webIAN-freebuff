// Does the library run under a strict Content Security Policy?
//
// The claims in the README are narrow and testable: no `eval`, no
// `new Function`, no `style` attributes (the spacing macros are stylesheet
// classes), and the only outside resource is the bundled face, a `data:` URI.
// So a policy of `script-src 'self'; style-src 'self'; font-src data:` has to
// draw the notation without a violation. This probe serves a page with exactly
// that header and listens for `securitypolicyviolation`.
//
// It says nothing about Trusted Types: `innerHTML` assignments are used
// throughout and are not Trusted Types compatible. That limit is documented, and
// this probe deliberately does not claim otherwise.
//
// Playwright is not a dependency of the package: point PLAYWRIGHT_MODULE at an
// installed copy, and serve the repository root (the bundle is fetched from it):
//
//     npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
//     PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/pdf-deltas/csp.mjs
//
// DELTAS_URL moves the served origin off 127.0.0.1:5599. PLAYWRIGHT_BROWSER=firefox|webkit
// runs the same check in another engine.
import process from 'node:process';
import { loadPlaywright } from './load-playwright.mjs';

const playwright = await loadPlaywright();
const engineName = process.env.PLAYWRIGHT_BROWSER || 'chromium';
const engine = playwright[engineName];
if (!engine) throw new Error(`unknown PLAYWRIGHT_BROWSER: ${engineName}`);

const ORIGIN = new URL(process.env.DELTAS_URL || 'http://127.0.0.1:5599/test/visual/harness.html').origin;
const PAGE_URL = `${ORIGIN}/test/visual/csp.html`;

const POLICY = [
  "default-src 'none'",
  "script-src 'self'",
  "style-src 'self'",
  'font-src data:',
  "img-src 'self'",
  "connect-src 'self'",
].join('; ');

const BODY = `<!doctype html>
<html lang="en">
  <head><meta charset="utf-8"><title>CSP probe</title></head>
  <body>
    <p id="line"><act-math>\\premium[t]{\\Ax{x}} + \\reserve*[t]{\\ax**{x:\\angln}} + \\sum</act-math></p>
    <p id="spacing">a<act-math>x\\,y\\quad z</act-math>b</p>
    <p id="element"><act-symb principal="A" ll="t" lr="x" prefix="P"></act-symb></p>
    <script type="module" src="/dist/actuarial-symbols.esm.js"></script>
  </body>
</html>`;

const browser = await engine.launch();
const context = await browser.newContext();
const page = await context.newPage();

const violations = [];
const pageErrors = [];
page.on('pageerror', (error) => pageErrors.push(error.message));

await page.addInitScript(() => {
  window.__violations = [];
  document.addEventListener('securitypolicyviolation', (event) => {
    window.__violations.push(`${event.violatedDirective} ${event.blockedURI}`);
  });
});

// The header has to come from the response, not a meta tag: that is the form a
// server sends.
await context.route(PAGE_URL, (route) =>
  route.fulfill({
    status: 200,
    headers: {
      'content-type': 'text/html; charset=utf-8',
      'content-security-policy': POLICY,
    },
    body: BODY,
  })
);

await page.goto(PAGE_URL, { waitUntil: 'load' });
await page.evaluate(() => customElements.whenDefined('act-math'));
await page.evaluate(() => document.fonts.ready);
await page.waitForTimeout(150);

const result = await page.evaluate(() => {
  const text = (selector) => {
    const node = document.querySelector(selector);
    return (node?.shadowRoot?.textContent || '').trim();
  };
  return {
    mathText: text('#line act-math'),
    spacingText: text('#spacing act-math'),
    elementText: text('#element act-symb'),
    errors: document.querySelectorAll('.err').length,
    violations: window.__violations,
  };
});

await browser.close();

const checks = {
  'the macro renders under the policy': result.mathText.length > 0,
  'the spacing macros render': result.spacingText.includes('x') && result.spacingText.includes('z'),
  'the element renders under the policy': result.elementText.includes('A'),
  'no CSP violation reported': result.violations.length === 0,
  'no page error': pageErrors.length === 0,
};

const failed = Object.entries(checks).filter(([, ok]) => !ok);
console.log(`engine ${engineName} under "${POLICY}"`);
console.log(`rendered: macro ${JSON.stringify(result.mathText.slice(0, 40))} spacing ${JSON.stringify(result.spacingText.slice(0, 20))} element ${JSON.stringify(result.elementText.slice(0, 20))}`);
console.log(`violations: ${result.violations.length ? result.violations.join('; ') : 'none'}; page errors: ${pageErrors.length}`);
if (result.errors) violations.push(`${result.errors} error marks rendered`);

if (failed.length) {
  for (const [name] of failed) console.log(`  FAIL ${name}`);
  process.exit(1);
}
console.log('csp: strict policy honoured, no violation');
