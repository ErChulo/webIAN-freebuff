import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import {
  alignRuns,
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
  assert.equal(LOWER_TUCK, 0.32);
  assert.equal(LOWER_TUCK_DESCENDING, 0.7);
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

test('run: two lower numbers on one status bottom-align, a lone one does not', () => {
  const run = {};
  const first = { bottom: true, run };
  const second = { bottom: true, run };
  assert.deepEqual(alignRuns([first, second]), [first, second]);

  const lone = { bottom: true, run: {} };
  assert.deepEqual(
    alignRuns([lone]),
    [],
    'one lower number keeps the tuck of the status above it',
  );
  assert.deepEqual(alignRuns([first, lone]), [],
    'a number in another run does not pair with this one');
});

test('run: the grouping is by run, not by how many numbers are on the symbol', () => {
  const one = {};
  const other = {};
  const a = { bottom: true, run: one };
  const b = { bottom: true, run: one };
  const c = { bottom: true, run: other };
  assert.deepEqual(alignRuns([a, b, c]), [a, b], 'only the pair shares a run');
  assert.deepEqual(alignRuns([a, c]), []);
  const d = { bottom: true, run: other };
  assert.deepEqual(alignRuns([a, b, c, d]), [a, b, c, d], 'a second pair aligns on its own');
});

test('run: a top number never joins a lower run', () => {
  const run = {};
  const top = { bottom: false, run };
  const low = { bottom: true, run };
  assert.deepEqual(alignRuns([top, low]), [], 'the top number leaves the lower one alone');
  const lower = { bottom: true, run };
  assert.deepEqual(alignRuns([top, low, lower]), [low, lower]);
});

test('run: nothing to group is nothing to align', () => {
  assert.deepEqual(alignRuns(), []);
  assert.deepEqual(alignRuns([]), []);
  assert.deepEqual(alignRuns([null, { bottom: true }]), [], 'a wrap with no run cannot pair');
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
