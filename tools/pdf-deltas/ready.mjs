// What a page probe needs before it measures: the maths engines answered and
// the components upgraded. The coexistence page draws KaTeX and MathJax from a
// CDN, and raw TeX wraps instead of overflowing; a tree without `dist/` leaves
// every macro as text. Both `mobile-width.mjs` and `scroll-focus.mjs` import
// this, so the two gates cannot disagree about what "ready" means.

const ENGINES = {
  'katex-mathjax.html': [
    { selector: '.katex-display', atLeast: 3, name: 'KaTeX' },
    { selector: 'mjx-container', atLeast: 2, name: 'MathJax' },
  ],
};

/**
 * Waits for the page's engines, then counts the components that drew.
 * Returns the problems it found, each a sentence a probe can print.
 */
export async function awaitDrawn(page, file, { timeout = 20000 } = {}) {
  const problems = [];

  for (const check of ENGINES[file] ?? []) {
    const ok = await page
      .waitForFunction(
        ({ selector, atLeast }) => document.querySelectorAll(selector).length >= atLeast,
        check,
        { timeout }
      )
      .then(() => true)
      .catch(() => false);
    if (!ok) {
      const count = await page.evaluate(
        ({ selector }) => document.querySelectorAll(selector).length,
        check
      );
      problems.push(`${check.name} rendered ${count} of ${check.atLeast} equations`);
    }
  }

  const drawn = await page.evaluate(
    () =>
      [...document.querySelectorAll('act-math')].filter(
        (el) => el.shadowRoot && el.shadowRoot.childNodes.length > 0
      ).length
  );
  if (drawn === 0) problems.push('the notation did not render (0 components)');

  return problems;
}
