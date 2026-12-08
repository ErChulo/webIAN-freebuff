// Does the angle's one tail really drive both the stroke and the tuck?
//
// src/styles.js states the length once, as --act-angle-tail on the symbol, and
// src/actuarial-symbols.js reads the same property back to tuck a precedence
// number under an angle. Reading the source cannot show that the two move
// together; this probe measures it: it sets the property on the symbol, reads
// the stroke's used height from getComputedStyle(.angl, '::after') and the
// number's box position, and fails when they do not move by the same number of
// pixels. Run it after a change to the tail, the tuck or the angle's box.
//
// The same routes run at a 200 px em and at a 24 px em, because the page most
// authors ship is body text. The tail is stated in em and used in the angle's
// own (script) em, so every movement shrinks with the em; the tolerance shrinks
// with it too (TOLERANCE_EM), because a flat 0.6 px would pass a stroke that
// never moved where the route asked for 3.26 px.
//
// Playwright is not a dependency of the package: point PLAYWRIGHT_MODULE at an
// installed copy, as capture.mjs does, and serve the repository:
//
//     npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
//     PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/pdf-deltas/override-angle-tail.mjs
//
// DELTAS_URL moves the harness off 127.0.0.1:5599. The override has to be in
// place before the symbol is created, because the element measures the tuck
// when it renders; a change applied afterwards is reported, not failed, since
// the next render picks it up. PLAYWRIGHT_BROWSER=firefox|webkit runs the same
// tie check in another engine, so the movement is compared across parsers.
import process from 'node:process';
import { loadPlaywright } from './load-playwright.mjs';

const playwright = await loadPlaywright();
const engineName = process.env.PLAYWRIGHT_BROWSER || 'chromium';
const engine = playwright[engineName];
if (!engine) throw new Error(`unknown PLAYWRIGHT_BROWSER: ${engineName}`);

const HARNESS =
  process.env.DELTAS_URL || 'http://127.0.0.1:5599/test/visual/harness.html';
// A lower index under an angle: the wrap the tail has to reach, and the shape
// the typeset row measures.
const TEX = '\\actsymb{A}{\\nthbottom{1}{\\angl{n}}}';
const EM = [200, 24];
// Pixels of tolerance per pixel of em: 0.6 px at the 200 px em the routes were
// written at, 0.072 px at body text. The smallest movement a route asks for is
// 4.64 px at 200 px and 3.26 px at 24 px, so neither sits inside it.
const TOLERANCE_EM = 0.003;

const browser = await engine.launch();
console.log(`engine  ${engineName} ${browser.version()}`);

const frames = (page) =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  );

// One symbol in the rack, with the override in place first: a page rule on the
// symbol is how a stylesheet reaches it.
async function build(page, route) {
  await page.evaluate(
    ({ tex, route }) => {
      document.getElementById('override')?.remove();
      const rack = document.getElementById('rack');
      rack.innerHTML = '';
      if (route.style) {
        const style = document.createElement('style');
        style.id = 'override';
        style.textContent = `${route.style.selector} { --act-angle-tail: ${route.style.value}; }`;
        document.head.append(style);
      }
      const box = document.createElement('div');
      box.className = 'case';
      const math = document.createElement('act-math');
      math.textContent = tex;
      if (route.inline) math.style.setProperty('--act-angle-tail', route.inline);
      box.append(math);
      rack.append(box);
    },
    { tex: TEX, route }
  );
  await frames(page);
}

async function read(page) {
  return page.evaluate(() => {
    const root = document.querySelector('act-math').shadowRoot;
    const angl = root.querySelector('.angl');
    const num = root.querySelector('.preced-num');
    const rect = angl.getBoundingClientRect();
    return {
      tail: getComputedStyle(angl).getPropertyValue('--act-angle-tail').trim(),
      scriptPx: parseFloat(getComputedStyle(angl).fontSize),
      strokeH: parseFloat(getComputedStyle(angl, '::after').height),
      angleTop: rect.top,
      indexTop: num.getBoundingClientRect().top,
      tuck: num.style.getPropertyValue('--act-lower-tuck').trim(),
    };
  });
}

const f = (n, d = 2) => Number(n.toFixed(d));
const moved = (a, b) => (b.indexTop - b.angleTop) - (a.indexTop - a.angleTop);

const ROUTES = [
  { key: 'stylesheet default', route: {} },
  { key: 'page rule 0.46em', route: { style: { selector: 'act-math', value: '0.46em' } } },
  { key: 'inline on symbol 0.66em', route: { inline: '0.66em' } },
  { key: 'page rule 40px', route: { style: { selector: 'act-math', value: '40px' } } },
  { key: ':root 0.46em', route: { style: { selector: ':root', value: '0.46em' } } },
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
      #rack { display: flex; flex-direction: column; gap: 1em; }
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
  for (const { key, route } of ROUTES) {
    await build(page, route);
    rows.push({ key, ...(await read(page)) });
  }

  // Changed after the symbol rendered: the stroke is pure CSS and moves at
  // once, the tuck was measured at render and waits for the next one.
  await build(page, {});
  const before = await read(page);
  await page.evaluate(() => {
    const style = document.createElement('style');
    style.id = 'override';
    style.textContent = 'act-math { --act-angle-tail: 0.46em; }';
    document.head.append(style);
  });
  await frames(page);
  const stale = await read(page);
  await page.evaluate(() => {
    const math = document.querySelector('act-math');
    math.textContent = math.textContent; // the element's observer renders it again
  });
  await frames(page);
  const fresh = await read(page);

  await page.close();
  return { rows, after: { before, stale, fresh } };
}

let ok = true;

for (const em of EM) {
  const tolerance = TOLERANCE_EM * em;
  const { rows, after } = await measure(em);

  console.log(`\n[em ${em}]  tolerance ${f(tolerance, 3)} px`);
  console.log(
    'case                       tail computed  script px  stroke px  index top rel. angle  inline tuck'
  );
  for (const r of rows) {
    console.log(
      r.key.padEnd(26),
      r.tail.padEnd(13),
      String(f(r.scriptPx)).padStart(9),
      String(f(r.strokeH)).padStart(9),
      String(f(r.indexTop - r.angleTop)).padStart(21),
      ' ',
      r.tuck || '(unset)'
    );
  }

  function check(name, got, want) {
    const pass = Math.abs(got - want) <= tolerance;
    if (!pass) ok = false;
    console.log(
      `${pass ? 'ok  ' : 'FAIL'}  em ${em}: ${name}: moved ${f(got)} px; the tail delta predicts ${f(want)} px`
    );
  }

  const base = rows[0];
  const emRoutes = rows.slice(1, 4);
  const root = rows[4];

  // The baseline is the tail the page reports for the symbol, not a copy of the
  // stylesheet's default: retuning --act-angle-tail must not leave this probe
  // predicting from a number that no longer applies.
  const inPx = (r) =>
    r.tail.endsWith('px') ? parseFloat(r.tail) : parseFloat(r.tail) * r.scriptPx;
  const baseTailPx = inPx(base);
  if (!Number.isFinite(baseTailPx) || !Number.isFinite(base.scriptPx)) {
    ok = false;
    console.log(
      `FAIL  em ${em}: the symbol reports no usable --act-angle-tail (${JSON.stringify(base.tail)})`
    );
    continue;
  }
  console.log(
    `base  em ${em}: tail ${base.tail} = ${f(baseTailPx)} px at a ${f(base.scriptPx)} px script em`
  );

  for (const r of emRoutes) {
    const want = inPx(r) - baseTailPx;
    const stroke = r.strokeH - base.strokeH;
    const index = moved(base, r);
    check(`${r.key} stroke`, stroke, want);
    check(`${r.key} index `, index, want);
    check(`${r.key} same  `, stroke - index, 0);
  }

  if (root.tail === base.tail && (root.strokeH !== base.strokeH || moved(base, root) !== 0)) {
    ok = false;
    console.log(`FAIL  em ${em}: :root must not reach the angle, but the tail read ${root.tail}`);
  } else {
    console.log(
      `note  em ${em}: :root ${root.tail === base.tail ? 'does not reach the angle (tail ' + root.tail + '), so neither the stroke nor the tuck moves' : 'reaches the angle'}`
    );
  }

  const { before, stale, fresh } = after;
  if (stale.strokeH === before.strokeH) {
    ok = false;
    console.log(`FAIL  em ${em}: a change after render must still move the stroke at once`);
  }
  if (fresh.tuck !== stale.tuck) {
    console.log(
      `note  em ${em}: applied after render: stroke ${f(stale.strokeH)} px at once, tuck ${stale.tuck} until the next render (${fresh.tuck})`
    );
  } else if (fresh.tuck === before.tuck) {
    ok = false;
    console.log(`FAIL  em ${em}: the tuck never picked the change up: still ${fresh.tuck}`);
  }
}

await browser.close();
console.log(
  ok
    ? 'tie holds at a 200 px em and at body text: one tail moves the stroke and the tuck together'
    : 'tie broken'
);
process.exit(ok ? 0 : 1);
