import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { renderTex } from '../src/parser.js';

const styles = readFileSync(new URL('../src/styles.js', import.meta.url), 'utf8');
const rule = (selector) => {
  const match = styles.match(new RegExp(`${selector.replace('.', '\\.')}\\s*\\{([^}]*)\\}`));
  assert.ok(match, `${selector} is not in the stylesheet`);
  return match[1];
};

/* D5: `\\,` used to come out as a backslash and a comma, with no error mark,
   because only a backslash followed by a letter reached the macro table. */
test('D5: the TeX spacing macros draw a margin instead of printing themselves', () => {
  const cases = [
    ['a\\,b', 'sp-thin'],
    ['a\\:b', 'sp-med'],
    ['a\\;b', 'sp-thick'],
    ['a\\!b', 'sp-neg'],
    ['a\\quad b', 'sp-quad'],
    ['a\\qquad b', 'sp-qquad'],
  ];
  for (const [input, className] of cases) {
    const html = renderTex(input);
    assert.equal(html.includes('\\'), false, `${input} still prints its backslash`);
    assert.ok(html.includes(`<span class="${className}"></span>`), `${input} did not become ${className}`);
  }
});

/* N1: \\ is TeX's control space — an interword space, not an unknown macro. It
   used to reach the error branch and print `.err` with "Unsupported macro". */
test('N1: a backslash and a space is an interword space', () => {
  const html = renderTex('a\\ b');
  assert.equal(html, 'a b', 'the control space has to stay a plain space');
  assert.equal(html.includes('err'), false);
  assert.equal(renderTex('a\\,b').includes('sp-thin'), true, 'the width macros still draw classes');
});

test('D5: the widths are TeX\'s, stated once in the stylesheet', () => {
  const widths = {
    '.sp-thin': '0.1667em',
    '.sp-med': '0.2222em',
    '.sp-thick': '0.2778em',
    '.sp-neg': '-0.1667em',
    '.sp-quad': '1em',
    '.sp-qquad': '2em',
  };
  for (const [selector, width] of Object.entries(widths)) {
    assert.match(rule(selector), new RegExp(`margin-right:\\s*${width.replace('.', '\\.')}`), `${selector} width`);
  }
});

test('D5: a double backslash is dropped, not drawn as a line break', () => {
  // A break inside inline notation would split the grid; the manual's displays
  // are one line here. Documented in README2 and the CHANGELOG.
  assert.equal(renderTex('a\\\\b'), 'ab');
});

test('D5: any other escaped character is an error mark, like an unknown macro', () => {
  const html = renderTex('a\\@b');
  assert.match(html, /<span class="err" title="Unsupported macro \\@">\\@<\/span>/);
  assert.equal(html.includes('a&#39;'), false);
});

test('D5: a lone backslash at the end is marked, not dropped', () => {
  assert.doesNotThrow(() => renderTex('x\\'));
  assert.match(renderTex('x\\'), /class="err"/);
});
