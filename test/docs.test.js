import test from 'node:test';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';

import { renderTex } from '../src/parser.js';
import { TAGS } from '../src/tags.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

const README = read('README.md');
const README2 = read('README2.md');

/* Every <act-…> tag a README example mentions has to be one the library
   defines: a documented tag that no registry entry backs is a broken example. */
test('docs: every element named in a README is defined by the library', () => {
  for (const [name, text] of [['README.md', README], ['README2.md', README2]]) {
    const tags = new Set([...text.matchAll(/<([a-z]+-[a-z]+)[\s>]/g)].map((match) => match[1]));
    for (const tag of tags) {
      assert.ok(
        TAGS.includes(tag.replace('act-', '')),
        `${name} names <${tag}>, which is not in the tag list`,
      );
    }
  }
});

/* The macro strings the READMEs show inside <act-math> have to render without
   an error mark; the same promise the macro table test makes, applied to the
   prose examples. */
test('docs: every <act-math> example renders without an error mark', () => {
  for (const [name, text] of [['README.md', README], ['README2.md', README2]]) {
    const examples = [...text.matchAll(/<act-math>([^<]*)<\/act-math>/g)].map((match) => match[1]);
    assert.ok(examples.length > 0, `${name} shows no <act-math> example`);
    for (const source of examples) {
      const html = renderTex(source.trim());
      assert.equal(
        html.includes('class="err"'),
        false,
        `${name}: ${source.trim()} renders an error mark`,
      );
    }
  }
});

/* The JavaScript snippets are the ones a reader copies. Each has an equivalent
   in an executed test; this pins the pair so a README edit cannot drift away
   from what the suite runs. */
const SNIPPETS = [
  // This file imports src/parser.js, which is what the subpath bundles.
  { readme: "import { renderTex } from 'actuarial-symbols/parser'", test: 'test/docs.test.js' },
  { readme: 'defineActuarialSymbols({ prefix:', test: 'test/elements.test.js', evidence: "defineActuarialSymbols({ prefix: 'ian-'" },
  { readme: 'ax.due = true', test: 'test/elements.test.js', evidence: "['due', 'continuous', 'paidup', 'ring']" },
  { readme: "symb.prefix = ''", test: 'test/elements.test.js', evidence: 'symb[name] = null' },
];

test('docs: every JavaScript snippet has an executed test beside it', () => {
  for (const snippet of SNIPPETS) {
    const inReadme = README.includes(snippet.readme) || README2.includes(snippet.readme);
    assert.ok(inReadme, `the READMEs no longer show ${snippet.readme}`);
    if (snippet.test === 'test/docs.test.js') continue; // this file is the execution
    const executed = read(snippet.test);
    assert.ok(
      executed.includes(snippet.evidence),
      `${snippet.test} does not run ${snippet.evidence}`,
    );
  }
});

test('docs: the install section no longer says the package is unpublished', () => {
  assert.equal(/not on the npm registry/i.test(README), false);
  assert.equal(/has not been published to the npm registry/i.test(README2), false);
  assert.match(README, /@v1\.2\.0/);
  assert.match(README, /npm install actuarial-symbols/);
});

test('docs: both READMEs state what the engine is not', () => {
  for (const [name, text] of [['README.md', README], ['README2.md', README2]]) {
    assert.match(text, /Not a LaTeX engine/, `${name} has no "Not a LaTeX engine" section`);
    assert.match(text, /KaTeX or MathJax/, `${name} does not say where general math goes`);
    assert.match(text, /\\sum/, `${name} does not name the macros that do not render`);
  }
});

/* The layout tree is how a reader finds the workflow that does a thing. A
   workflow no line names is a file the README does not describe, and a name no
   file backs sends the reader to nothing. */
test('docs: the repository layout lists every workflow', () => {
  const layout = README.match(/## Repository layout\n([\s\S]*?)\n## /);
  assert.ok(layout, 'README.md has no repository layout block');
  const files = readdirSync(new URL('.github/workflows/', root))
    .filter((name) => name.endsWith('.yml'))
    .sort();
  const named = [...layout[1].matchAll(/([a-z-]+\.yml)/g)].map((match) => match[1]).sort();
  assert.deepEqual(
    named,
    files,
    `the layout lists ${named.join(', ')} but the repository has ${files.join(', ')}`,
  );
});
