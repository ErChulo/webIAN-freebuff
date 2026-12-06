import test from 'node:test';
import assert from 'node:assert/strict';

import { renderTex } from '../src/parser.js';

// Golden tests: one case per macro family documented in README2.md. The
// expected strings are frozen literals, so a change to the emitted markup has
// to be written down here on purpose.
const GOLDEN = [
  {
    family: "core",
    label: "four-corner grid with optional arguments",
    input: "\\actsymb[t][2]{A}{x:\\angln}[(m)]",
    expected: "\n    <span class=\"grid\" part=\"grid\">\n      <span class=\"script ul\" part=\"ul\">2</span>\n      <span class=\"script ll\" part=\"ll\">t</span>\n      <span class=\"principal\" part=\"principal\">\n        <span class=\"accent-wrap\">A</span>\n      </span>\n      <span class=\"script ur\" part=\"ur\">(m)</span>\n      <span class=\"script lr\" part=\"lr\">x:<span class=\"angl\">n</span></span>\n    </span>\n  ",
  },
  {
    family: "angles",
    label: "\\angl and its shorthands",
    input: "\\angl{n} \\angln \\anglr \\anglk",
    expected: "<span class=\"angl\">n</span> <span class=\"angl\">n</span> <span class=\"angl\">r</span> <span class=\"angl\">k</span>",
  },
  {
    family: "joint-life",
    label: "roof and overline statuses",
    input: "\\group{xy} \\joint{xy}",
    expected: "<span class=\"roof\">xy</span> <span class=\"overline\">xy</span>",
  },
  {
    family: "precedence",
    label: "stacked status numbers",
    input: "\\nthtop[3]{2}{xy} \\firsttop{x}\\secondbottom{y}",
    expected: "<span class=\"preced-wrap\"><span class=\"preced-num\">2</span><span>xy</span></span> <span class=\"preced-wrap\"><span class=\"preced-num\">1</span><span>x</span></span><span class=\"preced-wrap\"><span>y</span><span class=\"preced-num\">2</span></span>",
  },
  {
    family: "star variants",
    label: "continuous and due accents",
    input: "\\Ax*{\\endowxn} \\ax**{x:\\angln}",
    expected: "\n    <span class=\"grid\" part=\"grid\">\n      <span class=\"script ul\" part=\"ul\"></span>\n      <span class=\"script ll\" part=\"ll\"></span>\n      <span class=\"principal\" part=\"principal\">\n        <span class=\"accent-wrap\"><span class=\"accent-bar\"></span>A</span>\n      </span>\n      <span class=\"script ur\" part=\"ur\"></span>\n      <span class=\"script lr\" part=\"lr\">x:<span class=\"angl\">n</span></span>\n    </span>\n   \n    <span class=\"grid\" part=\"grid\">\n      <span class=\"script ul\" part=\"ul\"></span>\n      <span class=\"script ll\" part=\"ll\"></span>\n      <span class=\"principal\" part=\"principal\">\n        <span class=\"accent-wrap\"><span class=\"accent-mark\">&uml;</span>a</span>\n      </span>\n      <span class=\"script ur\" part=\"ur\"></span>\n      <span class=\"script lr\" part=\"lr\">x:<span class=\"angl\">n</span></span>\n    </span>\n  ",
  },
  {
    family: "increasing/decreasing",
    label: "two-letter symbols",
    input: "\\IA{x:\\angln} \\Ia**{x}",
    expected: "\n    <span class=\"grid\" part=\"grid\">\n      <span class=\"script ul\" part=\"ul\"></span>\n      <span class=\"script ll\" part=\"ll\"></span>\n      <span class=\"principal\" part=\"principal\">\n        <span class=\"accent-wrap\"><span class=\"twolet\">(I<span class=\"twolet-second\">A</span>)</span></span>\n      </span>\n      <span class=\"script ur\" part=\"ur\"></span>\n      <span class=\"script lr\" part=\"lr\">x:<span class=\"angl\">n</span></span>\n    </span>\n   \n    <span class=\"grid\" part=\"grid\">\n      <span class=\"script ul\" part=\"ul\"></span>\n      <span class=\"script ll\" part=\"ll\"></span>\n      <span class=\"principal\" part=\"principal\">\n        <span class=\"accent-wrap\"><span class=\"twolet\">(I<span class=\"twolet-second\"><span class=\"accent-wrap\"><span class=\"accent-mark\">&uml;</span>a</span></span>)</span></span>\n      </span>\n      <span class=\"script ur\" part=\"ur\"></span>\n      <span class=\"script lr\" part=\"lr\">x</span>\n    </span>\n  ",
  },
  {
    family: "premium/reserve/paid-up",
    label: "prefixed symbols with and without the star",
    input: "\\premium*[t]{\\Ax{\\endowxn}} \\reserve[t]{\\Ax{x:\\angln}} \\paidup{\\Ax{x}}",
    expected: "<span class=\"prefix-wrap\"><span class=\"prefix-char\">P</span>(\n    <span class=\"grid\" part=\"grid\">\n      <span class=\"script ul\" part=\"ul\"></span>\n      <span class=\"script ll\" part=\"ll\">t</span>\n      <span class=\"principal\" part=\"principal\">\n        <span class=\"accent-wrap\"><span class=\"accent-bar\"></span>\n    <span class=\"grid\" part=\"grid\">\n      <span class=\"script ul\" part=\"ul\"></span>\n      <span class=\"script ll\" part=\"ll\"></span>\n      <span class=\"principal\" part=\"principal\">\n        <span class=\"accent-wrap\">A</span>\n      </span>\n      <span class=\"script ur\" part=\"ur\"></span>\n      <span class=\"script lr\" part=\"lr\">x:<span class=\"angl\">n</span></span>\n    </span>\n  </span>\n      </span>\n      <span class=\"script ur\" part=\"ur\"></span>\n      <span class=\"script lr\" part=\"lr\"></span>\n    </span>\n  )</span> <span class=\"prefix-wrap\"><span class=\"prefix-char\">V</span>(\n    <span class=\"grid\" part=\"grid\">\n      <span class=\"script ul\" part=\"ul\"></span>\n      <span class=\"script ll\" part=\"ll\">t</span>\n      <span class=\"principal\" part=\"principal\">\n        <span class=\"accent-wrap\">\n    <span class=\"grid\" part=\"grid\">\n      <span class=\"script ul\" part=\"ul\"></span>\n      <span class=\"script ll\" part=\"ll\"></span>\n      <span class=\"principal\" part=\"principal\">\n        <span class=\"accent-wrap\">A</span>\n      </span>\n      <span class=\"script ur\" part=\"ur\"></span>\n      <span class=\"script lr\" part=\"lr\">x:<span class=\"angl\">n</span></span>\n    </span>\n  </span>\n      </span>\n      <span class=\"script ur\" part=\"ur\"></span>\n      <span class=\"script lr\" part=\"lr\"></span>\n    </span>\n  )</span> <span class=\"prefix-wrap\"><span class=\"prefix-char\">W</span>(\n    <span class=\"grid\" part=\"grid\">\n      <span class=\"script ul\" part=\"ul\"></span>\n      <span class=\"script ll\" part=\"ll\"></span>\n      <span class=\"principal\" part=\"principal\">\n        <span class=\"accent-wrap\">\n    <span class=\"grid\" part=\"grid\">\n      <span class=\"script ul\" part=\"ul\"></span>\n      <span class=\"script ll\" part=\"ll\"></span>\n      <span class=\"principal\" part=\"principal\">\n        <span class=\"accent-wrap\">A</span>\n      </span>\n      <span class=\"script ur\" part=\"ur\"></span>\n      <span class=\"script lr\" part=\"lr\">x</span>\n    </span>\n  </span>\n      </span>\n      <span class=\"script ur\" part=\"ur\"></span>\n      <span class=\"script lr\" part=\"lr\"></span>\n    </span>\n  )</span>",
  },
];

for (const { family, label, input, expected } of GOLDEN) {
  test(`golden: ${family} — ${label}`, () => {
    assert.equal(renderTex(input), expected);
  });
}

// The only tags the parser may emit. Anything else means user input produced
// markup, which is the injection bug these tests exist to catch.
function assertOnlySpanTags(html) {
  for (const tag of html.match(/<\/?[a-zA-Z][^>]*>/g) ?? []) {
    assert.match(tag, /^<\/?span(\s|>)/, `unexpected tag in output: ${tag}`);
  }
}

test('escape: a script tag in the input stays text', () => {
  const html = renderTex('\\Ax{<script>alert(1)</script>}');
  assert.equal(html.includes('<script'), false);
  assert.ok(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;'));
  assertOnlySpanTags(html);
});

test('escape: an img with an onerror handler stays text', () => {
  const html = renderTex('<img src=x onerror=alert(1)>');
  assert.equal(html.includes('<img'), false);
  assert.ok(html.includes('&lt;img src=x onerror=alert(1)&gt;'));
  assertOnlySpanTags(html);
});

test('escape: quotes cannot open a tag', () => {
  const html = renderTex('\\Ax{"onerror="}');
  assert.ok(html.includes('"onerror="'));
  assertOnlySpanTags(html);
});

const MALFORMED = ['\\Ax{', '}}}{{{', '\\', '\\unknown{a}', '', '\\Ax['];

test('robustness: malformed input never throws', () => {
  for (const input of MALFORMED) {
    assert.doesNotThrow(() => renderTex(input), `threw for ${JSON.stringify(input)}`);
  }
});

test('robustness: 20 000 repeated macros finish in under two seconds', () => {
  const input = '\\Ax{x}'.repeat(20000);
  const start = performance.now();
  const html = renderTex(input);
  const elapsed = performance.now() - start;
  assert.equal((html.match(/part="grid"/g) ?? []).length, 20000);
  assert.ok(elapsed < 2000, `took ${elapsed.toFixed(0)}ms`);
});

test('depth: 3000 nested levels stop at the guard instead of overflowing', () => {
  let html = '';
  assert.doesNotThrow(() => {
    html = renderTex('\\Ax{'.repeat(3000));
  });
  assert.equal((html.match(/part="grid"/g) ?? []).length, 201);
  assert.ok(html.includes('\\Ax{'), 'the remainder is kept as escaped text');
  assertOnlySpanTags(html);
});
