/* A block that scrolls sideways must be reachable from the keyboard: a pointer
   can drag it, but a keyboard reader needs a tab stop, the arrow keys, and a
   name to announce. Mark every block that actually overflows with a tab stop,
   a group role and a label from its context, and unmark it when it fits again,
   so a wide window carries no dead stops.

   The check is the same computed one the probe uses — a block whose content is
   wider than its box and whose overflow is auto or scroll — so a container a
   page author adds later is covered without editing a selector here.

   The maths engines insert their output after the page is parsed and the
   diagrams size themselves later again, so the scan repeats on DOM changes
   (debounced), on resize, and when the fonts settle. */
(() => {
  const label = (el) => {
    const equation = el.closest('.eq');
    if (equation) {
      const number = (
        equation.getAttribute('data-label') ||
        equation.querySelector('.eq-num')?.textContent ||
        ''
      ).trim();
      return number ? `Equation ${number}` : 'Equation';
    }
    // The table's own caption follows right after the group, so the group's
    // name says what the stop is, not which table it is: reading the caption
    // twice helps nobody.
    if (el.matches('.scroller')) {
      return el.querySelector('table') ? 'Table, scrollable' : 'Scrollable block';
    }
    if (el.querySelector('caption')) {
      const text = el.querySelector('caption').textContent.trim().replace(/\s+/g, ' ');
      return text || 'Table, scrollable';
    }
    if (el.matches('.display')) return 'Displayed mathematics';
    if (el.matches('.mermaid')) return 'Diagram';
    if (el.matches('.mathline')) return 'Equation line';
    if (el.matches('.eq-body')) return 'Equation';
    if (el.matches('pre')) return 'Code sample';
    return 'Scrollable block';
  };

  // The attributes this script adds, so removing a tab stop does not strip
  // attributes the page or a maths engine set itself (MathJax puts
  // `tabindex="0"` on every mjx-container for its own menu).
  const OWN = 'data-scroll-focus';
  const claim = (el, attribute) => {
    const own = (el.getAttribute(OWN) || '').split(/\s+/).filter(Boolean);
    if (!own.includes(attribute)) el.setAttribute(OWN, [...own, attribute].join(' '));
  };

  const sync = () => {
    for (const el of document.querySelectorAll('body *')) {
      const style = getComputedStyle(el);
      if (style.overflowX !== 'auto' && style.overflowX !== 'scroll') continue;
      const scrolls = el.scrollWidth > el.clientWidth + 1;
      if (scrolls) {
        if (el.getAttribute('tabindex') !== '0') {
          el.tabIndex = 0;
          claim(el, 'tabindex');
        }
        if (!el.hasAttribute('role')) {
          el.setAttribute('role', 'group');
          claim(el, 'role');
        }
        if (!(el.getAttribute('aria-label') || '').trim()) {
          el.setAttribute('aria-label', label(el));
          claim(el, 'label');
        }
      } else if (el.hasAttribute(OWN)) {
        const own = el.getAttribute(OWN).split(/\s+/).filter(Boolean);
        if (own.includes('tabindex')) el.removeAttribute('tabindex');
        if (own.includes('role')) el.removeAttribute('role');
        if (own.includes('label')) el.removeAttribute('aria-label');
        el.removeAttribute(OWN);
      }
    }
  };

  let timer = 0;
  const queue = () => {
    clearTimeout(timer);
    timer = setTimeout(sync, 120);
  };

  addEventListener('resize', queue);
  addEventListener('load', queue);
  if (document.fonts) document.fonts.ready.then(queue);
  new MutationObserver(queue).observe(document.documentElement, { childList: true, subtree: true });
  sync();
})();
