import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { relative } from 'node:path';
import { fileURLToPath } from 'node:url';

/* The manual's notation is the component, drawn from its own grid; a maths
   engine can only approximate it (`\ddot{a}`, `\overline{n}|`, `{}_{t}V`), so
   no actuarial token may sit inside a maths delimiter, and every component
   inside native MathML must be an atom in `<mtext>`. The rule covers the sample
   pages and the demo sources, and the sample pages that carry MathML have to
   set the same font rules, so neither the pages nor the app can drift. Each
   source also has to keep its components, so no check can pass by deleting the
   notation. */

const root = new URL('../', import.meta.url);
const rootPath = fileURLToPath(root);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const examples = readdirSync(new URL('examples/', root)).filter((name) => name.endsWith('.html'));
const samples = examples.map((name) => [`examples/${name}`, read(`examples/${name}`)]);

/* The demo is built from source: `dist` (generated bundles), `public` (assets)
   and `vendor` (third-party CSS) are not authored here. */
const collect = (dir, accept) => {
  const found = [];
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'dist' || entry.name === 'public' || entry.name === 'vendor') continue;
    const path = `${dir}/${entry.name}`;
    if (entry.isDirectory()) found.push(...collect(path, accept));
    else if (accept(entry.name)) found.push(path);
  }
  return found;
};
const demo = collect(fileURLToPath(new URL('../demo', import.meta.url)), (name) => /\.(js|html|css)$/.test(name))
  .sort()
  .map((path) => [relative(rootPath, path), readFileSync(path, 'utf8')]);

const SOURCES = [
  ['examples', samples],
  ['demo', demo],
];

const DELIMITERS = [/\\\(([\s\S]*?)\\\)/g, /\$\$([\s\S]*?)\$\$/g, /\\\[([\s\S]*?)\\\]/g];

const ACTUARIAL = [
  [/\\ddot/, '\\ddot{a} (the double-dot annuity)'],
  [/\\bar\s*\{?\s*[AaI]/, '\\bar{A} or \\bar{I} (a two-letter bar)'],
  [/\\overline\s*\{[^}]*\}\s*\|/, '\\overline{…}| (a term rule)'],
  [/_\{?\s*t\s*\}?\s*V|_t\s*V/, '{}_{t}V (a reserve)'],
  [/P\s*_\s*\{\s*x/, 'P_{x…} (a premium)'],
  [/\\overline\s*\{\s*xy/, '\\overline{xy} (a joint bar)'],
];

const MATH_BLOCK = /<math\b[^>]*>[\s\S]*?<\/math>/g;
const MtextAtom = /<mtext>\s*<act-math[^>]*>[\s\S]*?<\/act-math>\s*<\/mtext>/g;

test('no actuarial token inside a maths delimiter', () => {
  for (const [, sources] of SOURCES) {
    for (const [path, text] of sources) {
      for (const delimiter of DELIMITERS) {
        for (const match of text.matchAll(delimiter)) {
          const body = match[1];
          for (const [pattern, name] of ACTUARIAL) {
            assert.equal(
              pattern.test(body),
              false,
              `${path}: ${name} is set by a maths engine, not by the component: ${body.trim().slice(0, 80)}`,
            );
          }
        }
      }
    }
  }
});

test('every component inside MathML is an atom in <mtext>', () => {
  for (const [group, sources] of SOURCES) {
    let atoms = 0;
    for (const [path, text] of sources) {
      for (const match of text.matchAll(MATH_BLOCK)) {
        const block = match[0];
        if (!block.includes('<act-math')) continue;
        const loose = block.replace(MtextAtom, '');
        assert.equal(
          /<act-math/.test(loose),
          false,
          `${path}: a component inside MathML is not wrapped in <mtext>: ${block.trim().slice(0, 120)}`,
        );
        atoms += (block.match(MtextAtom) || []).length;
      }
    }
    if (group === 'examples') assert.ok(atoms >= 20, `only ${atoms} components were found inside MathML`);
  }
});

test('every source keeps its components and asks no engine to draw notation', () => {
  const count = (text) => (text.match(/<act-math[ >]/g) || []).length;
  const counts = Object.fromEntries(SOURCES.flatMap(([, sources]) => sources.map(([path, text]) => [path, count(text)])));

  assert.ok(counts['examples/actuarial-paper.html'] >= 40, `paper has ${counts['examples/actuarial-paper.html']} components`);
  assert.ok(counts['examples/showcase.html'] >= 15, `showcase has ${counts['examples/showcase.html']} components`);
  assert.ok(counts['examples/katex-mathjax.html'] >= 5, `coexistence page has ${counts['examples/katex-mathjax.html']} components`);

  const demoTotal = demo.reduce((sum, [, text]) => sum + count(text), 0);
  assert.ok(demoTotal >= 8, `the demo sources hold ${demoTotal} components`);

  for (const path of ['examples/actuarial-paper.html', 'examples/showcase.html']) {
    const html = read(path);
    assert.ok((html.match(/<math\b/g) || []).length > 0, `${path} carries no MathML`);
    assert.equal(
      /<script[^>]+katex|<link[^>]+katex|renderMathInElement/i.test(html),
      false,
      `${path} still loads KaTeX to draw notation`,
    );
  }

  for (const [path, text] of demo) {
    assert.equal(
      /<script[^>]+katex|<link[^>]+katex|renderMathInElement/i.test(text),
      false,
      `${path} loads KaTeX to draw notation`,
    );
  }
});

/* The two composition samples set one block: the mathematics takes the math
   face, an `<mtext>` atom takes the page's own face, and a stretchy operator
   stays on the math face. Compared declaration by declaration, so one page
   cannot change a rule and leave the other behind. `katex-mathjax.html` is not
   one of them: its mathematics is general mathematics beside KaTeX and keeps
   its own metrics. */
const COMPOSITION_SAMPLES = ['examples/actuarial-paper.html', 'examples/showcase.html'];
const FONT_RULE = /(?:^|\n)[ \t]*(math|mtext|mo\[stretchy\])\s*\{([^}]*)\}/g;

const fontRules = (html) => {
  const rules = new Map();
  for (const [, selector, body] of html.matchAll(FONT_RULE)) {
    if (!rules.has(selector)) rules.set(selector, body.replace(/\s+/g, ' ').trim());
  }
  return rules;
};

test('the composition samples set one shared MathML font rule', () => {
  const pages = COMPOSITION_SAMPLES.map((path) => [path, read(path)]);
  for (const [path, html] of pages) assert.match(html, /<math\b/, `${path} carries no MathML`);

  const [[firstPath, firstHtml], ...rest] = pages;
  const expected = fontRules(firstHtml);
  for (const selector of ['math', 'mtext', 'mo[stretchy]']) {
    assert.ok(expected.has(selector), `${firstPath} sets no ${selector} rule`);
  }
  assert.equal(expected.get('math'), 'font-family: math; font-style: normal;', `${firstPath}: math is not on the math face`);
  assert.match(expected.get('mtext'), /^font-family: var\(--serif\);$/, `${firstPath}: mtext does not take the page face`);
  assert.equal(expected.get('mo[stretchy]'), 'font-family: math;', `${firstPath}: a stretchy operator is not on the math face`);

  for (const [path, html] of rest) {
    assert.deepEqual(
      Object.fromEntries(fontRules(html)),
      Object.fromEntries(expected),
      `${path} sets different MathML font rules from ${firstPath}`,
    );
  }
});
