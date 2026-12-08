/* A block that scrolls sideways must be reachable from the keyboard: a pointer
   can drag it, but a keyboard reader needs a tab stop and the arrow keys.
   Mark every block that actually overflows and unmark it when it no longer
   does, so a wide window carries no dead tab stops.

   The maths engines insert their output after the page is parsed and the
   diagrams size themselves later again, so the scan repeats on every DOM
   change, on resize, and when the fonts settle. The samples give a focused
   block an outline in :focus-visible, so the reader can see where Tab went. */
(() => {
  const SCROLLING = '.scroller, .display, .mermaid, .mathline, .eq-body, .eq > *, pre';

  const sync = () => {
    for (const el of document.querySelectorAll(SCROLLING)) {
      const scrolls = el.scrollWidth > el.clientWidth + 1;
      if (scrolls && el.getAttribute('tabindex') !== '0') el.tabIndex = 0;
      if (!scrolls && el.getAttribute('tabindex') === '0') el.removeAttribute('tabindex');
    }
  };

  addEventListener('resize', sync);
  addEventListener('load', sync);
  if (document.fonts) document.fonts.ready.then(sync);
  new MutationObserver(sync).observe(document.documentElement, { childList: true, subtree: true });
  sync();
})();
