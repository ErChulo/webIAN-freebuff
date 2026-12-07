/* The lower-index tuck as arithmetic: how far a precedence number hangs below
   the wrap, in em of the index's own font.

   The manual sets the number a constant \nthbottomsep (0.18 em, p33) below the
   status's box, so a letter with a descender carries its number lower: p7's
   two-number display puts its y and z 0.206 em apart, which is the italic y's
   own ink depth (0.207). The two offsets below are those measured constants,
   not the browser face's depth; the face only decides which of the two applies,
   and the stylesheet keeps 0.70em until an element measures.

   \nthbottom* is the manual's other half: it leaves one \nthbottomskip so the
   numbers bottom-align, so a starred wrap keeps the one tuck the stylesheet
   states and is never measured. Asking here returns null, which is the signal
   to write nothing and let the .aligned rule stand. A plain run of two or more
   lower numbers takes that same answer (alignRuns below), so a row of indices
   stays level instead of staggering by the descender of the letter above it.

   An angle's box is as deep as its stroke, and the canvas probe only sees the
   enclosed letter, so the tail is added where it reaches past the letters' own
   depth; an enclosure already deeper than the tail gains nothing. The tail
   arrives in em of the angle's own (script) font, `size` is that font in px and
   `numSize` the index's, which is what turns the sum back into the index's em.

   Kept out of the element so a test can reach it without a DOM: the element
   measures, this decides. */

export const LOWER_TUCK = 0.32;
export const LOWER_TUCK_DESCENDING = 0.7;
export const DESCENDER_FLOOR = 0.1;

/* A status run that carries more than one lower number reads as a row of
   indices, and \nthbottom would set each one a further \nthbottomsep below its
   own status: on p7's y and z that is the 0.206 em stagger, which at display
   sizes reads as numbers sitting under the wrong letters. \nthbottom* is the
   manual's own answer to the same letters - one \nthbottomskip for all of them -
   and the library takes it for the plain form too once there are two numbers to
   read as a row. Wraps are grouped by the run they sit in, so a number
   elsewhere on the symbol keeps its status's own depth, and a top number is
   never part of a lower run. */
export function alignRuns(entries = []) {
  const runs = new Map();
  for (const entry of entries) {
    if (!entry || !entry.bottom || !entry.run) continue;
    const run = runs.get(entry.run);
    if (run) run.push(entry);
    else runs.set(entry.run, [entry]);
  }
  const aligned = [];
  for (const run of runs.values()) if (run.length > 1) aligned.push(...run);
  return aligned;
}

export function lowerTuck({ aligned = false, descent, tail = null, size, numSize } = {}) {
  if (aligned) return null;
  if (!Number.isFinite(descent) || descent < 0) return null;
  let tuck = descent > DESCENDER_FLOOR ? LOWER_TUCK_DESCENDING : LOWER_TUCK;
  if (
    Number.isFinite(tail) &&
    tail > 0 &&
    Number.isFinite(size) &&
    Number.isFinite(numSize) &&
    numSize > 0
  ) {
    const extra = ((tail - descent) * size) / numSize;
    if (Number.isFinite(extra) && extra > 0) tuck += extra;
  }
  return tuck;
}
