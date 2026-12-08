import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

/* The sample pages show the manual's notation. An actuarial symbol is the
   component, drawn from its own grid; a maths engine can only approximate it
   (`\ddot{a}`, `\overline{n}|`, `{}_{t}V`), so no actuarial token may sit inside
   a maths delimiter, and every component inside native MathML must be an atom
   in `<mtext>`. Each sample also has to keep its components, so neither check
   can pass by deleting the notation. */

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const examples = readdirSync(new URL('examples/', root)).filter((name) => name.endsWith('.html'));
const samples = examples.map((name) => [`examples/${name}`, read(`examples/${name}`)]);

const DELIMITERS = [/\\\(([\s\S]*?)\\\)/g, /\$\$([\s\S]*?)\$\$/g, /\\\[([\s\S]*?)\\\]/g];

const ACTUARIAL = [
  [/\\ddot/, '\\ddot{a} (the double-dot annuity)'],
  [/\\bar\s*\{?\s*[AaI]/, '\\bar{A} or \\bar{I} (a two-letter bar)'],
  [/\\overline\s*\{[^}]*\}\s*\|/, '\\overline{…}| (a term rule)'],
  [/_\{\s*t\s*\}\s*V|_t\s*V/, '{}_{t}V (a reserve)'],
  [/P\s*_\s*\{\s*x/, 'P_{x…} (a premium)'],
  [/\\overline\s*\{\s*xy/, '\\overline{xy} (a joint bar)'],
];

const MATH_BLOCK = /<math\b[^>]*>[\s\S]*?<\/math>/g;
const MtextAtom = /<mtext>\s*<act-math[^>]*>[\s\S]*?<\/act-math>\s*<\/mtext>/g;

test('examples: no actuarial token inside a maths delimiter', () => {
  for (const [path, html] of samples) {
    for (const delimiter of DELIMITERS) {
      for (const match of html.matchAll(delimiter)) {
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
});

test('examples: every component inside MathML is an atom in <mtext>', () => {
  let atoms = 0;
  for (const [path, html] of samples) {
    for (const match of html.matchAll(MATH_BLOCK)) {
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
  assert.ok(atoms >= 20, `only ${atoms} components were found inside MathML`);
});

test('examples: the samples keep their components and load no maths engine for notation', () => {
  const counts = Object.fromEntries(
    samples.map(([path, html]) => [path, (html.match(/<act-math[ >]/g) || []).length]),
  );
  assert.ok(counts['examples/actuarial-paper.html'] >= 40, `paper has ${counts['examples/actuarial-paper.html']} components`);
  assert.ok(counts['examples/showcase.html'] >= 15, `showcase has ${counts['examples/showcase.html']} components`);
  assert.ok(counts['examples/katex-mathjax.html'] >= 5, `coexistence page has ${counts['examples/katex-mathjax.html']} components`);

  for (const path of ['examples/actuarial-paper.html', 'examples/showcase.html']) {
    const html = read(path);
    assert.ok((html.match(/<math\b/g) || []).length > 0, `${path} carries no MathML`);
    assert.equal(
      /<script[^>]+katex|<link[^>]+katex|renderMathInElement/i.test(html),
      false,
      `${path} still loads KaTeX to draw notation`,
    );
  }
});
