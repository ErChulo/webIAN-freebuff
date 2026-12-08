// The header's info button: what this is, what a browser has to support, and
// where the numbers in it come from. Metadata only; nothing here is measured at
// runtime, and the engine list is the one the probe workflows run.

// First version of each engine that clears the one hard requirement — the
// shadow root adopts a constructed stylesheet — and then :has(), which the
// starred run and the index over an angle use where it exists.
const SUPPORT = [
  ['Chrome, Edge', '105', 'Every construct.'],
  ['Firefox', '121', 'Every construct.'],
  ['Safari, iOS', '16.4', 'Every construct: :has() shipped in 15.4, before the stylesheet API.'],
  [
    'Chrome 73–104, Firefox 101–120',
    '73 / 101',
    'Draws every construct; the starred run falls back to the per-status stagger.',
  ],
  [
    'Older than that',
    '—',
    'Not supported: without constructable stylesheets the shadow root has no styles, so the notation shows as plain text.',
  ],
];

let dialog = null;

function build() {
  const element = document.createElement('dialog');
  element.className = 'info-sheet';
  element.setAttribute('aria-labelledby', 'info-title');
  element.innerHTML = `
    <article>
      <header class="info-head">
        <h2 id="info-title">About web IAN</h2>
        <button type="button" class="small outline" data-close title="Close">Close</button>
      </header>

      <p class="info-lead">
        <b>actuarial-symbols</b> <span data-version></span> — zero-dependency Web Components that
        compile the <code>actuarialsymbol.dtx</code> and <code>actuarialangle.sty</code> macros to the
        page's own HTML. No MathML, no MathJax, no KaTeX: the notation inherits the page's font, size
        and colour, and nothing is loaded at runtime.
      </p>

      <dl>
        <dt>Version</dt><dd><span data-version></span></dd>
        <dt>Bundle</dt><dd>16.5 KiB gzip (minified), 16.3 KiB gzip (ESM)</dd>
        <dt>Runtime dependencies</dt><dd>none</dd>
        <dt>Licence</dt><dd>MIT; the bundled script-letter face under the GUST Font License and LPPL 1.3c</dd>
        <dt>Notation</dt><dd><code>actuarialsymbol</code> by Beauchemin and Goulet, <code>actuarialangle</code> by Goulet</dd>
        <dt>Measured in</dt><dd>Chromium, Firefox and WebKit on every push, by the probe workflows</dd>
        <dt>Install</dt><dd>jsDelivr from this repository's tag, or <code>src/</code>; npm after the first publish</dd>
      </dl>

      <h3>Browser support</h3>
      <table class="info-table">
        <thead>
          <tr><th scope="col">Browser</th><th scope="col">From</th><th scope="col">What you get</th></tr>
        </thead>
        <tbody>
          ${SUPPORT.map(
            ([name, from, note]) =>
              `<tr><th scope="row">${name}</th><td>${from}</td><td>${note}</td></tr>`
          ).join('')}
        </tbody>
      </table>
      <p class="info-note">
        The hard requirement is a constructed stylesheet the shadow root can adopt
        (<code>adoptedStyleSheets</code>): the whole component stylesheet lives in one. <code>:has()</code>
        is the softer one — where it is missing, the starred run and the index over an angle take the
        per-status stagger instead, which the no-<code>:has()</code> fallback probe measures.
      </p>

      <footer class="info-links">
        <a href="https://github.com/ErChulo/webIAN-freebuff" rel="noreferrer">Repository</a>
        <a href="https://www.jsdelivr.com/package/gh/ErChulo/webIAN-freebuff" rel="noreferrer">jsDelivr</a>
        <a href="#/docs">Documentation</a>
      </footer>
    </article>
  `;

  const version = document.querySelector('.brand-version')?.textContent?.trim();
  for (const node of element.querySelectorAll('[data-version]')) {
    node.textContent = version || 'v1.1.1-rc.2';
  }

  element.querySelector('[data-close]').addEventListener('click', () => element.close());
  element.addEventListener('click', (event) => {
    if (event.target === element) element.close();
  });

  document.body.append(element);
  return element;
}

export function openInfo() {
  if (!dialog) dialog = build();
  dialog.showModal();
  dialog.querySelector('[data-close]')?.focus();
}
