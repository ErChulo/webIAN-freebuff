import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { renderTex } from '../src/parser.js';

// Golden tests: one case per macro family documented in README2.md. The
// expected strings are frozen literals, so a change to the emitted markup has
// to be written down here on purpose.
const GRID_OPEN = `<span class="grid" part="grid"><span class="scripts left">`;
const GOLDEN = [
  {
    family: "core",
    label: "four-corner grid with optional arguments",
    input: "\\actsymb[t][2]{A}{x:\\angln}[(m)]",
    expected: `<span class="grid" part="grid"><span class="scripts left stacked"><span class="script ul" part="ul">2</span><span class="script ll" part="ll">t</span></span><span class="principal" part="principal"><span class="accent-wrap">A</span></span><span class="scripts right stacked"><span class="script ur" part="ur"><span class="freq">(m)</span></span><span class="script lr" part="lr">x:<span class="angl">n</span></span></span></span>`,
  },
  {
    family: "angles",
    label: "\\angl and its shorthands",
    input: "\\angl{n} \\angln \\anglr \\anglk",
    expected: `<span class="angl">n</span> <span class="angl">n</span> <span class="angl">r</span> <span class="angl asc">k</span>`,
  },
  {
    family: "accent commands",
    label: "\\bar, \\tilde, \\ddot and \\mathring are math accents, and a capital lifts the angle",
    input: "\\bar{k} \\tilde{A} \\ddot{a} \\mathring{a} \\angl{K}",
    expected: `<span class="accent-wrap"><span class="accent-bar cap"></span>k</span> <span class="accent-wrap"><span class="accent-tilde cap"></span>A</span> <span class="accent-wrap"><span class="accent-due"></span>a</span> <span class="accent-wrap"><span class="accent-ring"></span>a</span> <span class="angl cap">K</span>`,
  },
  {
    family: "joint-life",
    label: "roof and overline statuses",
    input: "\\group{xy} \\joint{xy}",
    expected: `<span class="roof"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span>xy</span> <span class="overline">xy</span>`,
  },
  {
    family: "precedence",
    label: "stacked status numbers",
    input: "\\nthtop[3]{2}{xy} \\firsttop{x}\\secondbottom{y}",
    expected: `<span class="preced-wrap"><span class="preced-num">2</span><span>xy</span></span> <span class="preced-wrap"><span class="preced-num">1</span><span>x</span></span><span class="preced-wrap"><span>y</span><span class="preced-num">2</span></span>`,
  },
  {
    family: "precedence",
    label: "\\nthbottom* marks the wrap that bottom-aligns its numbers",
    input: "\\actsymb{A}{\\nthtop{3}{x}\\nthbottom*{1}{y}}",
    expected: `<span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul"></span><span class="script ll" part="ll"></span></span><span class="principal" part="principal"><span class="accent-wrap">A</span></span><span class="scripts right"><span class="script ur" part="ur"></span><span class="script lr" part="lr"><span class="preced-wrap"><span class="preced-num">3</span><span>x</span></span><span class="preced-wrap aligned"><span>y</span><span class="preced-num">1</span></span></span></span></span>`,
  },
  {
    family: "precedence",
    label: "the plain \\nthbottom keeps its wrap unmarked, so it can follow the status",
    input: "\\actsymb{A}{\\nthtop{3}{x}\\nthbottom{1}{y}}",
    expected: `<span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul"></span><span class="script ll" part="ll"></span></span><span class="principal" part="principal"><span class="accent-wrap">A</span></span><span class="scripts right"><span class="script ur" part="ur"></span><span class="script lr" part="lr"><span class="preced-wrap"><span class="preced-num">3</span><span>x</span></span><span class="preced-wrap"><span>y</span><span class="preced-num">1</span></span></span></span></span>`,
  },
  {
    family: "precedence",
    label: "the bottom shortcuts are \\nthbottom with a fixed number, starred or not",
    input: "\\firstbottom*{y}\\secondbottom*{z}\\thirdbottom{z}",
    expected: `<span class="preced-wrap aligned"><span>y</span><span class="preced-num">1</span></span><span class="preced-wrap aligned"><span>z</span><span class="preced-num">2</span></span><span class="preced-wrap"><span>z</span><span class="preced-num">3</span></span>`,
  },
  {
    family: "precedence",
    label: "the \\let aliases of the bottom shortcuts carry their star",
    input: "\\ibottom*{y}\\iibottom*{z}\\iiibottom{z}",
    expected: `<span class="preced-wrap aligned"><span>y</span><span class="preced-num">1</span></span><span class="preced-wrap aligned"><span>z</span><span class="preced-num">2</span></span><span class="preced-wrap"><span>z</span><span class="preced-num">3</span></span>`,
  },
  {
    family: "precedence",
    label: "a star on a top shortcut is consumed and places the number as the plain form does",
    input: "\\firsttop*{x}\\secondtop{y}",
    expected: `<span class="preced-wrap"><span class="preced-num">1</span><span>x</span></span><span class="preced-wrap"><span class="preced-num">2</span><span>y</span></span>`,
  },
  {
    family: "star variants",
    label: "continuous and due accents",
    input: "\\Ax*{\\endowxn} \\ax**{x:\\angln}",
    expected: `${GRID_OPEN}<span class="script ul" part="ul"></span><span class="script ll" part="ll"></span></span><span class="principal" part="principal"><span class="accent-wrap"><span class="accent-bar cap"></span>A</span></span><span class="scripts right"><span class="script ur" part="ur"></span><span class="script lr" part="lr">x:<span class="angl">n</span></span></span></span> ${GRID_OPEN}<span class="script ul" part="ul"></span><span class="script ll" part="ll"></span></span><span class="principal" part="principal"><span class="accent-wrap"><span class="accent-due"></span>a</span></span><span class="scripts right"><span class="script ur" part="ur"></span><span class="script lr" part="lr">x:<span class="angl">n</span></span></span></span>`,
  },
  {
    family: "increasing/decreasing",
    label: "two-letter symbols",
    input: "\\IA{x:\\angln} \\Ia**{x}",
    expected: `${GRID_OPEN}<span class="script ul" part="ul"></span><span class="script ll" part="ll"></span></span><span class="principal" part="principal"><span class="accent-wrap"><span class="twolet">(I<span class="twolet-second">A</span>)</span></span></span><span class="scripts right"><span class="script ur" part="ur"></span><span class="script lr" part="lr">x:<span class="angl">n</span></span></span></span> ${GRID_OPEN}<span class="script ul" part="ul"></span><span class="script ll" part="ll"></span></span><span class="principal" part="principal"><span class="accent-wrap"><span class="twolet">(I<span class="twolet-second tight"><span class="accent-wrap"><span class="accent-due"></span>a</span></span>)</span></span></span><span class="scripts right"><span class="script ur" part="ur"></span><span class="script lr" part="lr">x</span></span></span>`,
  },
  {
    family: "premium/reserve/paid-up",
    label: "prefixed symbols with and without the star",
    input: "\\premium*[t]{\\Ax{\\endowxn}} \\reserve[t]{\\Ax{x:\\angln}} \\paidup{\\Ax{x}}",
    expected: `<span class="prefix-wrap"><span class="grid prefix-cell"><span class="scripts left"><span class="script ul" part="ul"></span><span class="script ll" part="ll">t</span></span><span class="principal" part="principal"><span class="accent-wrap"><span class="accent-bar cap"></span>P</span></span><span class="scripts right"><span class="script ur" part="ur"></span><span class="script lr" part="lr"></span></span></span>(<span class="grid"><span class="principal" part="principal"><span class="accent-wrap"><span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul"></span><span class="script ll" part="ll"></span></span><span class="principal" part="principal"><span class="accent-wrap">A</span></span><span class="scripts right"><span class="script ur" part="ur"></span><span class="script lr" part="lr">x:<span class="angl">n</span></span></span></span></span></span><span class="scripts right"><span class="script ur" part="ur"></span><span class="script lr" part="lr"></span></span></span>)</span> <span class="prefix-wrap"><span class="grid prefix-cell"><span class="scripts left"><span class="script ul" part="ul"></span><span class="script ll" part="ll">t</span></span><span class="principal" part="principal">V</span><span class="scripts right"><span class="script ur" part="ur"></span><span class="script lr" part="lr"></span></span></span>(<span class="grid"><span class="principal" part="principal"><span class="accent-wrap"><span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul"></span><span class="script ll" part="ll"></span></span><span class="principal" part="principal"><span class="accent-wrap">A</span></span><span class="scripts right"><span class="script ur" part="ur"></span><span class="script lr" part="lr">x:<span class="angl">n</span></span></span></span></span></span><span class="scripts right"><span class="script ur" part="ur"></span><span class="script lr" part="lr"></span></span></span>)</span> <span class="prefix-wrap"><span class="grid prefix-cell"><span class="scripts left"><span class="script ul" part="ul"></span><span class="script ll" part="ll"></span></span><span class="principal" part="principal">W</span><span class="scripts right"><span class="script ur" part="ur"></span><span class="script lr" part="lr"></span></span></span>(<span class="grid"><span class="principal" part="principal"><span class="accent-wrap"><span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul"></span><span class="script ll" part="ll"></span></span><span class="principal" part="principal"><span class="accent-wrap">A</span></span><span class="scripts right"><span class="script ur" part="ur"></span><span class="script lr" part="lr">x</span></span></span></span></span><span class="scripts right"><span class="script ur" part="ur"></span><span class="script lr" part="lr"></span></span></span>)</span>`,
  },
];

for (const { family, label, input, expected } of GOLDEN) {
  test(`golden: ${family} — ${label}`, () => {
    assert.equal(renderTex(input), expected);
  });
}

// The dtx builds every shortcut as \@ifstar{\@varnthtop{n}}{\@nthtop{n}} (or
// the bottom pair), so a starred bottom shortcut is the \nthbottom* command
// with its number fixed: the same markup, and so the same aligned tuck.
test('precedence: a starred bottom shortcut is the \\nthbottom* form', () => {
  for (const [shortcut, num] of [
    ['firstbottom', '1'],
    ['secondbottom', '2'],
    ['thirdbottom', '3'],
    // The \let aliases of the dtx are the same commands, so they must answer
    // the same way, star included.
    ['ibottom', '1'],
    ['iibottom', '2'],
    ['iiibottom', '3'],
  ]) {
    assert.equal(
      renderTex(`\\${shortcut}*{y}`),
      renderTex(`\\nthbottom*{${num}}{y}`),
      `\\${shortcut}* must be \\nthbottom*{${num}}`,
    );
    assert.equal(
      renderTex(`\\${shortcut}{y}`),
      renderTex(`\\nthbottom{${num}}{y}`),
      `\\${shortcut} must be \\nthbottom{${num}}`,
    );
  }
  // The top ones are the skip-only half, so a star changes nothing at all.
  for (const [shortcut, num] of [
    ['firsttop', '1'],
    ['secondtop', '2'],
    ['thirdtop', '3'],
    ['itop', '1'],
    ['iitop', '2'],
    ['iiitop', '3'],
  ]) {
    assert.equal(renderTex(`\\${shortcut}*{x}`), renderTex(`\\${shortcut}{x}`));
    assert.equal(renderTex(`\\${shortcut}*{x}`), renderTex(`\\nthtop{${num}}{x}`));
  }
});

// The star on \nthtop is TeX's skip (\nthtopskip against \nthtopsep), reserving
// room for a horizontal rule in the status, not a placement: the browser's
// number already hangs from the wrap's own top edge, one constant for every
// status, so the starred form emits the plain markup and needs no rule.
test('precedence: \\nthtop* needs no markup or constant of its own', () => {
  for (const body of ['{1}{x}', '[3]{2}{xy}', '{1}{\\angln}']) {
    assert.equal(renderTex(`\\nthtop*${body}`), renderTex(`\\nthtop${body}`));
  }
  assert.equal(renderTex('\\nthtop*{1}{x}').includes('aligned'), false,
    'the top index has no starred tuck to mark');
});

// \paidup*[k][h] puts the upper-left script on the prefix letter, above the
// lower-left one: that corner stacks, so it takes the raised variant. The mark
// belongs to the corner, so a script that stands alone is never lifted.
test('corners: only a corner holding both scripts is stacked', () => {
  const left = renderTex('\\paidup*[k][h]{\\Ax{x}}');
  assert.match(left, /class="scripts left stacked"/,
    'the prefix carries the stacked left corner');
  assert.match(left, /<span class="script ul" part="ul">h<\/span>/,
    'the upper-left script stays on the prefix');
  assert.match(left, /<span class="script ll" part="ll">k<\/span>/,
    'the lower-left script stays on the prefix');
  assert.doesNotMatch(renderTex('\\paidup[t]{x}'), /scripts left stacked/,
    'one left script alone is not stacked');

  const right = renderTex('\\actsymb[t]{A}{x}[(m)]');
  assert.match(right, /class="scripts right stacked"/, 'both right scripts stack');
  // The frequency is marked one step down; a plain upper script is not.
  assert.match(right, /<span class="freq">\(m\)<\/span>/, 'the (m) frequency is marked');
  assert.match(renderTex('\\actsymb{A}{x}[(12)]'), /<span class="freq">\(12\)<\/span>/,
    'any parenthesised frequency is marked');
  assert.doesNotMatch(renderTex('\\actsymb{A}{x}[1]'), /class="freq"/,
    'a bare upper script stays at the corner size');
  assert.doesNotMatch(right, /scripts left stacked/,
    'a lone left script stays at the ordinary rise');
});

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

test('escape: a quote is escaped, so neither content nor an attribute can be opened', () => {
  const html = renderTex('\\Ax{"onerror="}');
  assert.ok(html.includes('&quot;onerror=&quot;'), 'the quote itself has to be escaped');
  assert.equal(html.includes('"onerror="'), false, 'a bare quote would end an attribute value');
  assertOnlySpanTags(html);
});

// Every macro the README documents has to be recognised: the renderer's
// fallback for an unknown command prints it back unchanged, so a documented
// name that survives into the output is a reference the reader cannot use.
const README = readFileSync(new URL('../README2.md', import.meta.url), 'utf8');
const README_MACRO_SECTION = README.slice(
  README.indexOf('## Supported LaTeX Macros'),
  README.indexOf('## Styling & CSS Custom Properties'),
);
const DOCUMENTED_MACROS = [
  ...new Set(
    [...README_MACRO_SECTION.matchAll(/`([^`]+)`/g)].flatMap((span) =>
      [...span[1].matchAll(/\\[A-Za-z]+/g)].map((match) => match[0].slice(1)),
    ),
  ),
];

test('README2: every documented macro is recognised by renderTex', () => {
  assert.ok(
    DOCUMENTED_MACROS.length >= 40,
    `only ${DOCUMENTED_MACROS.length} macros found in README2.md; the macro tables moved?`,
  );
  for (const name of DOCUMENTED_MACROS) {
    const html = renderTex(`\\${name}`);
    assert.equal(
      html.includes(`\\${name}`),
      false,
      `\\${name} is documented but printed back verbatim`,
    );
    assert.ok(html.includes('<span'), `\\${name} rendered no markup: ${html}`);
  }
});

// The annuity-due diaeresis is drawn, not taken from the spacing diaeresis
// glyph: the spacing mark floats at its own height and cannot be centred on
// the letter it belongs to.
test('accent: a due symbol draws its dots instead of the spacing diaeresis', () => {
  for (const input of ['\\ax**{x}', '\\sx**{x}', '\\Ia**{x}', '\\Da**{x:\\angln}', '\\ddot{a}']) {
    const html = renderTex(input);
    assert.equal(html.includes('&uml;'), false, `${input} still uses &uml;`);
    assert.ok(html.includes('<span class="accent-due"></span>'), `${input} draws no dots`);
  }
  assert.equal(renderTex('\\ax*{x}').includes('accent-due'), false, 'the continuous bar is not a due accent');

  // \\ddot and \\mathring are the commands behind the two attributes' marks;
  // over a capital or an ascender the mark rises to the measured cap height.
  assert.ok(renderTex('\\mathring{a}').includes('<span class="accent-ring"></span>a'), '\\mathring draws the ring');
  assert.ok(renderTex('\\ddot{A}').includes('<span class="accent-due cap"></span>A'), '\\ddot over a capital lifts');
  assert.ok(renderTex('\\mathring{A}').includes('<span class="accent-ring cap"></span>A'), '\\mathring over a capital lifts');
  assert.equal(renderTex('\\ddot{a}').includes('&uml;'), false, '\\ddot never falls back to the diaeresis glyph');
});

// One scale, one baseline: x, the colon, n and the angle all sit inside the
// single .script.lr cell, so nothing is resized or shifted on its own.
test('status: the whole lower-right status is one scaling unit', () => {
  const html = renderTex('\\ax**{x:\\angln}');
  const lr = html.match(/<span class="script lr" part="lr">([\s\S]*?)<\/span><\/span>$/);
  assert.ok(lr, 'no lower-right cell in the output');
  assert.ok(lr[1].includes('x:'), 'the status is not in the lower-right cell');
  assert.ok(lr[1].includes('<span class="angl">n</span>'), 'the angle is not inside the status cell');
  assert.equal((html.match(/class="script lr"/g) ?? []).length, 1);
});

test('precedence: 1 stays over x for term insurance and over the duration for pure endowment', () => {
  const term = renderTex('\\Ax{\\termxn}');
  assert.ok(
    term.includes(`<span class="preced-wrap"><span class="preced-num">1</span><span>x</span></span>:`),
    `term insurance must stack 1 over x: ${term}`,
  );

  const pure = renderTex('\\Ax{\\pureendowxn}');
  assert.ok(
    pure.includes(`<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">n</span></span>`),
    `pure endowment must stack 1 over the duration: ${pure}`,
  );
  assert.equal(pure.includes('preced-num">1</span><span>x</span>'), false);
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
  assert.equal((html.match(/part="grid"/g) ?? []).length, 101);
  assert.ok(html.includes('\\Ax{'), 'the remainder is kept as escaped text');
  assert.ok(html.includes('Nesting too deep'), 'the guard explains itself in a tooltip');
  assertOnlySpanTags(html);
});

test('glyphs: the life table uses the script ell and the calligraphic letters', () => {
  const ell = renderTex('\\lx{x}');
  assert.match(ell, /<span class="principal life-script" part="principal">/);
  assert.ok(ell.includes('\u2113'), '\\lx renders the script ell (U+2113)');
  assert.ok(renderTex('\\Lx{x}').includes('\u2112'), '\\Lx renders the script L (U+2112)');
  assert.ok(renderTex('\\Dx{x}').includes('\u{1D49F}'), '\\Dx renders the script D (U+1D49F)');
  const romanD = renderTex('\\dx{x}');
  assert.ok(romanD.includes('>d<'), '\\dx keeps the roman d');
  assert.equal(romanD.includes('life-script'), false, '\\dx is not a script letter');
});
