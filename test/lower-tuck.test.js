import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  lowerTuck,
  LOWER_TUCK,
  LOWER_TUCK_DESCENDING,
  DESCENDER_FLOOR,
} from '../src/lower-tuck.js';

const close = (a, b, message) =>
  assert.ok(Math.abs(a - b) < 1e-9, `${message}: ${a} != ${b}`);

// p7's display is the manual's own evidence for both halves of the split: z is
// flat and y descends by its 0.207 em of ink.
test('tuck: a flat status takes one constant, a descending one the deeper', () => {
  assert.equal(LOWER_TUCK, 0.17);
  assert.equal(LOWER_TUCK_DESCENDING, 0.55);
  assert.equal(lowerTuck({ descent: 0, size: 136, numSize: 102 }), LOWER_TUCK);
  assert.equal(lowerTuck({ descent: 0.207, size: 136, numSize: 102 }), LOWER_TUCK_DESCENDING);
});

test('tuck: the floor is the split, and the comparison is strict', () => {
  assert.equal(DESCENDER_FLOOR, 0.1);
  assert.equal(lowerTuck({ descent: DESCENDER_FLOOR, size: 136, numSize: 102 }), LOWER_TUCK,
    'a status at the floor is still treated as flat');
  assert.equal(
    lowerTuck({ descent: DESCENDER_FLOOR + 1e-6, size: 136, numSize: 102 }),
    LOWER_TUCK_DESCENDING,
  );
});

test('tuck: a starred wrap takes no measured tuck at all', () => {
  assert.equal(lowerTuck({ aligned: true, descent: 0.207, size: 136, numSize: 102 }), null,
    'the aligned rule carries the starred tuck, so nothing is written');
  assert.equal(lowerTuck({ aligned: true, descent: 0, tail: 0.26, size: 136, numSize: 102 }), null,
    'not even an angle makes a starred wrap measured');
  assert.equal(lowerTuck({ aligned: true }), null);
  assert.equal(
    lowerTuck({ aligned: true, descent: 0.207 }),
    null,
    'the skip is decided before the descent is looked at, so a starred wrap may go unmeasured',
  );
});

test('tuck: an angle adds its tail only where the stroke reaches past the ink', () => {
  // 0.26 em of a 136 px script em, converted into the 102 px index's em.
  const tail = 0.26;
  const px = (em) => (em * 136) / 102;
  close(lowerTuck({ descent: 0, tail, size: 136, numSize: 102 }), LOWER_TUCK + px(tail), 'flat n');
  close(
    lowerTuck({ descent: 0.05, tail, size: 136, numSize: 102 }),
    LOWER_TUCK + px(tail - 0.05),
    'a slightly deep enclosure',
  );
  close(
    lowerTuck({ descent: 0.207, tail, size: 136, numSize: 102 }),
    LOWER_TUCK_DESCENDING + px(tail - 0.207),
    'y under an angle gains only the part of the tail past its own foot',
  );
  assert.equal(
    lowerTuck({ descent: 0.3, tail, size: 136, numSize: 102 }),
    LOWER_TUCK_DESCENDING,
    'an enclosure deeper than the stroke gains nothing',
  );
});

test('tuck: nothing measured means no write, and no made-up conversion', () => {
  for (const descent of [null, undefined, NaN, -0.1]) {
    assert.equal(lowerTuck({ descent, size: 136, numSize: 102 }), null);
  }
  assert.equal(lowerTuck(), null, 'no arguments is no measurement');
  // A tail that cannot be converted into the index's em is dropped, not guessed.
  assert.equal(lowerTuck({ descent: 0, tail: 0.26, size: 136, numSize: 0 }), LOWER_TUCK);
  assert.equal(lowerTuck({ descent: 0, tail: 0.26, size: 136 }), LOWER_TUCK);
  assert.equal(lowerTuck({ descent: 0, tail: 0.26, size: NaN, numSize: 102 }), LOWER_TUCK);
  assert.equal(lowerTuck({ descent: 0, tail: 0, size: 136, numSize: 102 }), LOWER_TUCK);
  assert.equal(lowerTuck({ descent: 0, tail: null, size: 136, numSize: 102 }), LOWER_TUCK);
});

// The two sides of the same rule: a page with no element to measure keeps the
// stylesheet's fallback, which the documentation says is what p7 measures.
test('tuck: the stylesheet fallback is the descending constant', () => {
  const css = readFileSync(new URL('../src/styles.js', import.meta.url), 'utf8');
  const fallback = css.match(/var\(--act-lower-tuck, ([\d.]+)em\)/);
  assert.ok(fallback, 'the stacked-below rule no longer states a fallback tuck');
  assert.equal(
    Number(fallback[1]),
    LOWER_TUCK_DESCENDING,
    'a page without the element would keep a different tuck than the manual shows',
  );
});

// An inline --act-lower-tuck on the number shadows a rule on :root or on the
// symbol for good, which is what used to make the property unsettable: the
// element wrote its measurement over whatever the author set. It now takes its
// own write back out and asks the cascade first, so a value set on the symbol
// wins. The page-level proof is tools/pdf-deltas/override-lower-tuck.mjs, which
// measures the number's box in a browser; this pins the two steps it relies on.
test('tuck: a value set on the symbol wins over the measured one', () => {
  const element = readFileSync(new URL('../src/actuarial-symbols.js', import.meta.url), 'utf8');
  const fn = element.match(/function publishLowerTuck[\s\S]*?\n\}/);
  assert.ok(fn, 'publishLowerTuck is gone');
  assert.match(
    fn[0],
    /removeProperty\('--act-lower-tuck'\)/,
    'the element has to take its own write back out before it can see an authored value',
  );
  assert.match(
    fn[0],
    /getComputedStyle\(num\)\.getPropertyValue\('--act-lower-tuck'\)[\s\S]{0,40}continue/,
    'an authored value has to stop the element from writing over it',
  );
});
