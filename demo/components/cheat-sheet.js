import { macroGroups } from '../lib/macros.js';

const esc = (value) =>
  String(value ?? '').replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);

const samples = macroIndexSamples();
let dialog = null;
let insertHandler = () => {};

function macroIndexSamples() {
  const list = [];
  for (const group of macroGroups) {
    for (const row of group.rows) {
      list.push({ group: group.title, ...row });
    }
  }
  return list;
}

function rowMarkup(row, index) {
  return `
    <button type="button" class="cs-row" data-insert="${index}" title="Insert ${esc(row.name)} at the cursor">
      <span class="cs-name"><code>${esc(row.name)}</code></span>
      <span class="cs-syntax"><code>${esc(row.syntax)}</code></span>
      <span class="cs-desc">${esc(row.description)}</span>
      <span class="cs-sample"><act-math>${esc(row.sample)}</act-math></span>
    </button>
  `;
}

function build() {
  const element = document.createElement('dialog');
  element.className = 'cheat-sheet';
  element.setAttribute('aria-labelledby', 'cs-title');
  element.innerHTML = `
    <article>
      <header class="cs-head">
        <h2 id="cs-title">LaTeX cheat sheet</h2>
        <button type="button" class="small outline" data-close title="Close the cheat sheet">Close</button>
      </header>

      <p class="cs-intro">
        Every macro below is compiled to HTML and CSS in the browser by <code>renderTex()</code>.
        No MathML, no MathJax, no external math fonts: the notation inherits the page font and colour.
      </p>

      <details class="cs-slots" open>
        <summary class="cs-slots-title">Reading the slots</summary>
        <code class="cs-slots-code">\\actsymb[ll][ul][prefix]{sym}{lr}[ur]</code>
        <ul>
          <li><b>ll</b> lower left: deferred period or duration</li>
          <li><b>ul</b> upper left: precedence or frequency</li>
          <li><b>prefix</b> wrapped around the grid: P, V or W</li>
          <li><b>sym</b> the principal symbol</li>
          <li><b>lr</b> the braced argument: age, term or joint status</li>
          <li><b>ur</b> trailing bracket, for example <code>(m)</code></li>
        </ul>
        <p class="cs-tip">Square brackets are optional and always come before the braced argument they belong to.</p>
      </details>

      <label class="cs-search">
        <span class="sr-only">Search macros</span>
        <input id="cs-search" type="search" placeholder="Search: annuity, reserve, angle, precedence…" autocomplete="off" />
      </label>

      <p class="cs-empty" id="cs-empty" hidden>No macro matches that search.</p>
      <div class="cs-list" id="cs-list">
        ${samples.map((row, index) => rowMarkup(row, index)).join('')}
      </div>

      <p class="cs-foot">Click a row to insert it at the cursor in the code pane.</p>
    </article>
  `;

  element.querySelector('[data-close]').addEventListener('click', () => element.close());

  // Clicking the backdrop (the dialog element itself) closes the sheet.
  element.addEventListener('click', (event) => {
    if (event.target === element) element.close();
  });

  const list = element.querySelector('#cs-list');
  const empty = element.querySelector('#cs-empty');
  const search = element.querySelector('#cs-search');

  search.addEventListener('input', () => {
    const query = search.value.trim().toLowerCase();
    let visible = 0;
    for (const row of list.querySelectorAll('.cs-row')) {
      const haystack = row.textContent.toLowerCase();
      const match = !query || haystack.includes(query);
      row.hidden = !match;
      if (match) visible += 1;
    }
    empty.hidden = visible !== 0;
  });

  list.addEventListener('click', (event) => {
    const button = event.target.closest('[data-insert]');
    if (!button) return;
    const row = samples[Number(button.dataset.insert)];
    insertHandler(row.sample);
    element.close();
  });

  document.body.append(element);
  return element;
}

export function openCheatSheet({ insert }) {
  insertHandler = insert ?? (() => {});
  if (!dialog) dialog = build();
  // On narrow screens the legend starts folded so the macro list gets the room.
  const slots = dialog.querySelector('.cs-slots');
  if (slots) slots.open = !window.matchMedia('(max-width: 900px)').matches;
  dialog.querySelector('#cs-search').value = '';
  for (const row of dialog.querySelectorAll('.cs-row')) row.hidden = false;
  dialog.querySelector('#cs-empty').hidden = true;
  dialog.showModal();
  dialog.querySelector('#cs-search').focus();
}
