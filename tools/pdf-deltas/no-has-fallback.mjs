// Does a run really fall back to the per-status stagger where :has() is absent,
// and does the starred form still stay level?
//
// src/styles.js keeps the starred tuck and the run in two rules on purpose: a
// selector list parses as one unit, so an engine without :has() drops every
// selector in the rule that contains it. The starred rule would go down with
// the run if the two shared a rule. That claim is in the docs and in README2,
// and reading the source cannot show it: this probe takes the run rule out of
// the page and measures what is left.
//
// None of the engines Playwright drives is old enough to lack :has(), so the
// probe cannot ask a browser to forget it. It does the next closest thing: finds
// the run rule in the stylesheet the element adopts and deletes it from that
// sheet with deleteRule, which is the cascade an engine without :has() produces
// once the rule is gone, then puts the same text back with insertRule at the
// same index. The rule is told apart from the other :has() rule (the index over
// an angle) by the property it sets. Every engine is measured the same way, so
// the starred rule and the run can be compared across parsers rather than only
// argued from one.
//
// Measured: a number's box sits one tuck below its wrap's bottom edge, so the
// distance between the boxes is the tuck in pixels. A plain run of `y` then `z`
// must stagger by the descender - 0.55em under y, 0.17em under z - and a
// starred run must sit at the one 0.41em both with the rule in the sheet and
// after it is deleted.
//
// Playwright is not a dependency of the package: point PLAYWRIGHT_MODULE at an
// installed copy, as capture.mjs does, and serve the repository:
//
//     npm run build && python3 -m http.server 5599 --bind 127.0.0.1 &
//     PLAYWRIGHT_MODULE=/path/to/playwright/index.mjs node tools/pdf-deltas/no-has-fallback.mjs
//
// DELTAS_URL moves the harness off 127.0.0.1:5599. Each case builds a fresh
// symbol, because the element measures its tuck when it renders.
// PLAYWRIGHT_BROWSER=firefox|webkit runs the same measurement in another engine.
import process from 'node:process';

const playwright = await import(process.env.PLAYWRIGHT_MODULE || 'playwright');
const engineName = process.env.PLAYWRIGHT_BROWSER || 'chromium';
const engine = playwright[engineName];
if (!engine) throw new Error(`unknown PLAYWRIGHT_BROWSER: ${engineName}`);

const HARNESS =
  process.env.DELTAS_URL || 'http://127.0.0.1:5599/test/visual/harness.html';
const EM = 200;
// The manual's p7 pair: two lower numbers on one status, one under a descender.
const PLAIN = '\\actsymb{A}{\\nthtop{3}{x}\\nthbottom{1}{y}\\nthbottom{2}{z}}';
const STARRED = '\\actsymb{A}{\\nthbottom*{1}{y}\\nthbottom*{2}{z}}';
const ALIGNED = 0.41;
const DESCENDING = 0.55;
const FLAT = 0.17;
const TOLERANCE = 0.6;

const browser = await engine.launch();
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
}, EM);

const frames = () =>
  page.evaluate(
    () => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(done)))
  );

const supportsHas = await page.evaluate(() =>
  CSS.supports('selector(:has(*))')
);

// One fresh symbol in the rack.
async function build(tex) {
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
  await frames();
}

// Put the run rule in the adopted sheet or take it out, the way an engine with
// no :has() would leave it. The element's own measurement is untouched: the
// rule only positions the number, and the tuck is written inline either way.
async function setRunRule(present) {
  return page.evaluate((present) => {
    const root = document.querySelector('act-math')?.shadowRoot;
    const sheet = root && root.adoptedStyleSheets && root.adoptedStyleSheets[0];
    if (!sheet) return { error: 'the symbol adopts no stylesheet' };
    const rules = [...sheet.cssRules];
    const index = rules.findIndex(
      (rule) =>
        rule.selectorText &&
        rule.selectorText.includes(':has(') &&
        (rule.style.top || '').includes('--act-lower-tuck-aligned')
    );
    const saved = window.__runRule;
    if (present) {
      if (index >= 0) {
        return {
          ok: true,
          already: true,
          present: rules[index].selectorText,
          count: sheet.cssRules.length,
        };
      }
      if (!saved) return { error: 'no recorded run rule to put back' };
      sheet.insertRule(saved.text, saved.index);
      const back = sheet.cssRules[saved.index];
      return {
        ok: back && back.selectorText === saved.selector,
        restored: saved.selector,
        count: sheet.cssRules.length,
      };
    }
    if (index < 0) return { ok: true, already: true, count: sheet.cssRules.length };
    const rule = rules[index];
    window.__runRule = { text: rule.cssText, index, selector: rule.selectorText };
    sheet.deleteRule(index);
    return {
      ok: true,
      deleted: rule.selectorText,
      at: index,
      count: sheet.cssRules.length,
    };
  }, present);
}

// Every wrap that carries a lower number: its number is the wrap's last child.
async function read() {
  return page.evaluate(() => {
    const root = document.querySelector('act-math').shadowRoot;
    const wraps = [...root.querySelectorAll('.preced-wrap')]
      .map((wrap) => ({
        wrap,
        num: wrap.querySelector(':scope > .preced-num:last-child'),
      }))
      .filter(({ num }) => num);
    return wraps.map(({ wrap, num }) => {
      const status = [...wrap.children].find((node) => node !== num);
      const wrapBox = wrap.getBoundingClientRect();
      const numBox = num.getBoundingClientRect();
      return {
        status: ((status && status.textContent) || '').trim(),
        num: num.textContent.trim(),
        aligned: wrap.classList.contains('aligned'),
        inline: num.style.getPropertyValue('--act-lower-tuck').trim(),
        computed: getComputedStyle(num).getPropertyValue('--act-lower-tuck').trim(),
        numSize: parseFloat(getComputedStyle(num).fontSize),
        wrapBottom: wrapBox.bottom,
        top: numBox.top,
        gap: numBox.top - wrapBox.bottom,
      };
    });
  });
}

const f = (n, d = 2) => Number(n.toFixed(d));
const inPx = (r, value) => parseFloat(value) * r.numSize;
const spread = (members) =>
  Math.max(...members.map((m) => m.top)) - Math.min(...members.map((m) => m.top));

const CASES = [
  { key: 'plain run, rule in place', tex: PLAIN, rule: true },
  { key: 'plain run, rule deleted', tex: PLAIN, rule: false },
  { key: 'starred run, rule in place', tex: STARRED, rule: true },
  { key: 'starred run, rule deleted', tex: STARRED, rule: false },
];

const rows = [];
for (const { key, tex, rule } of CASES) {
  await build(tex);
  const sheet = await setRunRule(rule);
  await frames();
  rows.push({ key, rule, sheet, members: await read() });
}

console.log(
  'case                         index  aligned  inline    gap px  top spread px'
);
for (const row of rows) {
  row.members.forEach((m, i) => {
    console.log(
      (i === 0 ? row.key : '').padEnd(27),
      m.num.padEnd(6),
      String(m.aligned).padEnd(8),
      (m.inline || '(none)').padEnd(9),
      String(f(m.gap)).padStart(7),
      String(i === 0 ? f(spread(row.members)) : '').padStart(15)
    );
  });
}

let ok = true;
function check(name, pass, detail) {
  if (!pass) ok = false;
  console.log(`${pass ? 'ok  ' : 'FAIL'}  ${name}${detail ? `: ${detail}` : ''}`);
}

console.log(
  `engine   ${engineName} ${browser.version()}, :has() ${supportsHas ? 'supported, so the run rule is deleted from the adopted sheet' : 'unsupported, so the engine has dropped the rule itself'}`
);

// The rule has to be found and taken out for the measurement to mean anything.
const [presentPlain, deletedPlain, presentStarred, deletedStarred] = rows;
check(
  'the run rule is one rule in the adopted sheet',
  Boolean(presentPlain.sheet.present && /:has\(/.test(presentPlain.sheet.present)),
  presentPlain.sheet.present || presentPlain.sheet.error || 'not found'
);
check(
  'deleting it takes exactly one rule out of the sheet',
  deletedPlain.sheet.count === presentPlain.sheet.count - 1,
  `${presentPlain.sheet.count} rules with it, ${deletedPlain.sheet.count} without`
);
check(
  'the rule it deleted is the run, not the starred form',
  /:has\(/.test(deletedPlain.sheet.deleted || '') &&
    !/\.aligned/.test(deletedPlain.sheet.deleted || ''),
  deletedPlain.sheet.deleted
);
check(
  'both lower numbers of the run are in the sample',
  presentPlain.members.length === 2 && presentPlain.members.every((m) => !m.aligned),
  presentPlain.members.map((m) => `${m.num} under ${m.status}`).join(', ')
);

// With the rule: the run is level at the one tuck, which is the behaviour the
// docs credit to the rule.
const base = presentPlain.members;
check(
  'the rule levels the run',
  Math.abs(spread(base)) <= TOLERANCE &&
    base.every((m) => Math.abs(m.gap - inPx(m, `${ALIGNED}em`)) <= TOLERANCE),
  `spread ${f(spread(base))} px, gaps ${base.map((m) => f(m.gap)).join(' / ')} px for ${f(inPx(base[0], `${ALIGNED}em`))} px`
);
check(
  'the run is level where both wrap boxes end together',
  Math.abs(base[0].wrapBottom - base[1].wrapBottom) <= TOLERANCE,
  `wrap bottoms ${f(base[0].wrapBottom)} and ${f(base[1].wrapBottom)}`
);

// Without the rule: the measured per-status tuck, and the stagger it makes.
const drop = deletedPlain.members;
check(
  'the element still measures each status without the rule',
  drop[0].inline !== '' &&
    drop[1].inline !== '' &&
    drop[0].inline !== drop[1].inline,
  `inline ${drop.map((m) => m.inline || '(none)').join(' / ')}`
);
check(
  'each number sits at its own measured tuck',
  drop.every((m) => Math.abs(m.gap - inPx(m, m.inline || '0')) <= TOLERANCE),
  drop
    .map((m) => `${m.status}: ${f(m.gap)} px for ${m.inline} = ${f(inPx(m, m.inline || '0'))} px`)
    .join(', ')
);
check(
  'the descender carries the 0.55em tuck and the flat letter the 0.17em one',
  Math.abs(inPx(drop[0], `${DESCENDING}em`) - inPx(drop[0], drop[0].inline || '0')) <= TOLERANCE &&
    Math.abs(inPx(drop[1], `${FLAT}em`) - inPx(drop[1], drop[1].inline || '0')) <= TOLERANCE,
  `${drop[0].status} ${drop[0].inline || '(none)'}, ${drop[1].status} ${drop[1].inline || '(none)'}`
);
check(
  'the fallback staggers, so the run no longer reads level',
  Math.abs(spread(drop)) > TOLERANCE &&
    Math.abs(spread(drop) - (drop[0].gap - drop[1].gap)) <= TOLERANCE,
  `spread ${f(spread(drop))} px, the two tucks differ by ${f(drop[0].gap - drop[1].gap)} px`
);

// The starred form is the half that has to survive on its own.
const starredGaps = (members) => members.map((m) => f(m.gap));
check(
  'the starred run is level with the rule in place',
  Math.abs(spread(presentStarred.members)) <= TOLERANCE &&
    presentStarred.members.every((m) => Math.abs(m.gap - inPx(m, `${ALIGNED}em`)) <= TOLERANCE),
  `spread ${f(spread(presentStarred.members))} px, gaps ${starredGaps(presentStarred.members).join(' / ')} px`
);
check(
  'the starred wraps ask the element for no measurement',
  presentStarred.members.every((m) => m.aligned && m.inline === ''),
  presentStarred.members.map((m) => `aligned ${m.aligned}, inline ${m.inline || '(none)'}`).join('; ')
);
check(
  'with the rule gone the starred form stays level at the same tuck',
  Math.abs(spread(deletedStarred.members)) <= TOLERANCE &&
    deletedStarred.members.every(
      (m, i) => Math.abs(m.gap - presentStarred.members[i].gap) <= TOLERANCE
    ),
  `spread ${f(spread(deletedStarred.members))} px, gaps ${starredGaps(deletedStarred.members).join(' / ')} px against ${starredGaps(presentStarred.members).join(' / ')} px`
);

// The probe deletes a rule from a live sheet, so put it back and show the run
// is level again: without this the measurement could be of a broken page.
await build(PLAIN);
const restored = await setRunRule(true);
await frames();
const back = await read();
check(
  'the run rule goes back in and levels the run again',
  restored.ok && Math.abs(spread(back)) <= TOLERANCE,
  restored.ok ? `spread ${f(spread(back))} px after restoring ${restored.restored}` : restored.error
);

await browser.close();
console.log(
  ok
    ? 'fallback measured: without :has() a plain run staggers by the measured tuck and the starred form stays level'
    : 'the fallback does not match the docs'
);
process.exit(ok ? 0 : 1);
