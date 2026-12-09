import {
  coreElements,
  cssVariables,
  macroGroups,
  shadowParts,
  shorthandAttrs,
  shorthandTags,
} from '../lib/macros.js';
import { navigate } from '../lib/router.js';
import { openInPlayground } from '../lib/store.js';

const raw = String.raw;

const esc = (value) =>
  String(value ?? '').replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);

const SECTIONS = [
  { id: 'overview', label: 'Overview' },
  { id: 'install', label: 'Install' },
  { id: 'usage', label: 'Using the components' },
  { id: 'quick-start', label: 'Quick start' },
  { id: 'authoring', label: 'Authoring guide' },
  { id: 'elements', label: 'Elements' },
  { id: 'macros', label: 'LaTeX' },
  { id: 'styling', label: 'Styling' },
  { id: 'javascript', label: 'JavaScript API' },
  { id: 'accessibility', label: 'Accessibility' },
  { id: 'troubleshooting', label: 'Troubleshooting' },
];

const snippets = [];

function register(code) {
  snippets.push(code);
  return snippets.length - 1;
}

function codeBlock(code, { open = false } = {}) {
  const index = register(code);
  return `
    <div class="ds-code">
      <pre><code>${esc(code)}</code></pre>
      <div class="ds-code-actions">
        ${open ? `<button type="button" class="small outline" data-open="${index}" title="Open this snippet in the playground">Open in playground</button>` : ''}
        <button type="button" class="small outline" data-copy="${index}" title="Copy this snippet">Copy</button>
      </div>
    </div>
  `;
}

function table(headers, rows, className = '') {
  return `
    <div class="ds-table-wrap">
      <table class="${className}">
        <thead><tr>${headers.map((header) => `<th>${header}</th>`).join('')}</tr></thead>
        <tbody>${rows.join('')}</tbody>
      </table>
    </div>
  `;
}

/* ------------------------------------------------------------------ sections */

function overview() {
  return raw`
    <section id="overview" class="ds-section">
      <h1>web IAN</h1>
      <p class="ds-lead">
        Actuarial notation for the web, written with the macros actuaries already know from LaTeX.
        <act-math>\Ax{\endowxn}</act-math>, <act-math>\ax**{x:\angln}</act-math> and
        <act-math>\premium[t]{\Ax{\endowxn}}</act-math> are compiled to HTML and CSS in the browser and
        inherit the font, size and colour of the page they sit in.
      </p>
      <p>
        This page is the library's playground and reference. The <b>Playground</b> holds a code pane and a
        live preview; this <b>Documentation</b> lists every element, every macro and every styling hook.
      </p>

      <h2>Why it exists</h2>
      <ul class="ds-list">
        <li><b>No math engine.</b> The notation is HTML and CSS, so nothing is fetched, parsed or typeset at run time. No MathJax, no KaTeX, no MathML pipeline.</li>
        <li><b>Font parity.</b> Sans-serif reports and monospaced model output render identically because every component inherits font, size and colour.</li>
        <li><b>Complete specification.</b> <code>actuarialsymbol.dtx</code> and <code>actuarialangle.sty</code> are implemented, including star variants, precedence numbers and joint-status roofs.</li>
        <li><b>Zero dependencies.</b> Three source modules and no runtime packages.</li>
      </ul>

      <h2>Two ways to write the same symbol</h2>
      <p>
        Macro strings cover authoring once, by hand: <code>&lt;act-math&gt;\Ax{\termxn}&lt;/act-math&gt;</code>.
        Custom elements cover notation that comes from data, because changing an attribute re-renders the symbol:
        <code>&lt;act-ax x="x" n="n"&gt;&lt;/act-ax&gt;</code>.
      </p>
      <p>
        Read <a href="#/docs/authoring">the authoring guide</a> for the four-corner grid, or
        <a href="#/playground">open the playground</a> and paste a line you already know.
      </p>
    </section>
  `;
}

const CDN = 'https://cdn.jsdelivr.net/gh/ErChulo/webIAN-freebuff@main/dist';

function install() {
  return raw`
    <section id="install" class="ds-section">
      <h2>Install</h2>
      <p>Three ways in. All of them register the same custom elements; pick whichever matches your build.</p>

      <h3>ES module from a CDN</h3>
      ${codeBlock(`<script type="module"\n  src="${CDN}/actuarial-symbols.esm.js"></script>`)}
      <p class="ds-muted">
        <code>@main</code> serves the <code>dist/</code> committed to the repository, so the link carries every
        merged fix. Pin a release instead by swapping <code>@main</code> for a tag such as
        <code>@v1.2.0</code>; a tag only carries the fixes cut into that release. The workflow in
        <code>.github/workflows/release.yml</code> rebuilds <code>dist/</code> on every <code>v*</code> tag and
        attaches both bundles to the GitHub release.
      </p>

      <h3>Classic script</h3>
      ${codeBlock(`<script src="${CDN}/actuarial-symbols.min.js"></script>`)}
      <p>
        Both bundles expose the same elements. The classic build also publishes
        <code>window.ActuarialSymbols</code> with <code>renderTex()</code>.
      </p>

      <h3>npm</h3>
      ${codeBlock('npm install actuarial-symbols')}
      ${codeBlock("import 'actuarial-symbols';")}
      <p class="ds-muted">
        <code>npm install actuarial-symbols</code> installs <code>1.2.0</code> from the registry, and
        jsDelivr serves the same files at <code>cdn.jsdelivr.net/npm/actuarial-symbols@1.2.0/</code>.
      </p>

      <h3>This site</h3>
      <p>
        The playground and this documentation are published straight from the repository with GitHub Pages:
        <a href="https://erchulo.github.io/webIAN-freebuff/">erchulo.github.io/webIAN-freebuff</a>.
      </p>
    </section>
  `;
}

function usage() {
  const reserve = raw`\reserve*[t]{\Ax{x:\angln}}`;
  const elementMarkup = raw`<act-ax x="x" n="n" continuous></act-ax>
<act-annuity x="xy" n="n" due ur="(12)"></act-annuity>
<act-symb principal="A" ll="t" lr="x:\angln" ur="(m)" accent="bar"></act-symb>`;

  return raw`
    <section id="usage" class="ds-section">
      <h2>Using the components</h2>
      <p class="ds-lead">
        One script tag registers every element. After that, notation is either a macro string or an element
        whose attributes you set.
      </p>

      <h3>1. Macro strings with &lt;act-math&gt;</h3>
      ${codeBlock(`<act-math>${reserve}</act-math>`, { open: true })}
      <div class="ds-live"><act-math>${reserve}</act-math></div>
      <p>
        The element compiles its text content, and recompiles it through a <code>MutationObserver</code>, so a
        string that comes from a template or from data needs no extra call.
      </p>

      <h3>2. Elements and attributes</h3>
      ${codeBlock(elementMarkup)}
      <div class="ds-live">
        <act-ax x="x" n="n" continuous></act-ax>
        <act-annuity x="xy" n="n" due ur="(12)"></act-annuity>
        <act-symb principal="A" ll="t" lr="x:\angln" ur="(m)" accent="bar"></act-symb>
      </div>
      <p>
        Shorthand elements map semantic attributes into the four-corner grid, and every attribute is observed:
        set <code>x</code>, <code>n</code>, <code>t</code> or a boolean such as <code>due</code> and the symbol
        re-renders in place. <code>&lt;act-symb&gt;</code> is the same grid without the shorthand, with
        <code>principal</code>, <code>ul</code>, <code>ll</code>, <code>ur</code>, <code>lr</code>,
        <code>accent</code> and <code>prefix</code>.
      </p>

      <h3>3. Theme it with CSS variables</h3>
      ${codeBlock(':root {\n  --act-script-scale: 0.72;\n  --act-row-offset: 0.4em;\n  --act-stroke: max(1px, 0.07em);\n}')}
      <div class="ds-live">
        <act-math style="--act-script-scale: 0.8">\ax**{x:\angln}</act-math>
        <act-math style="--act-stroke: 2px">\ax{x:\angln}</act-math>
        <act-math style="--act-status-drop: 0.3">\Ax{\termxn}</act-math>
      </div>
      <p class="ds-muted">
        The three symbols above set the variables on themselves; a rule on <code>:root</code> or on a container
        applies to every symbol inside it. The <a href="#/docs/styling">styling section</a> lists all of them.
      </p>
    </section>
  `;
}

function quickStart() {
  const identity = raw`\Ax{\termxn} + \Ax{\pureendowxn} = \Ax{\endowxn}`;
  return raw`
    <section id="quick-start" class="ds-section">
      <h2>Quick start</h2>

      <h3>Macro form</h3>
      ${codeBlock(`<act-math>${identity}</act-math>`, { open: true })}
      <div class="ds-live"><act-math>${identity}</act-math></div>

      <h3>Element form</h3>
      ${codeBlock('<act-ax x="x" n="n"></act-ax>\n<act-annuity x="x" n="n" due ur="(12)"></act-annuity>')}
      <div class="ds-live">
        <act-ax x="x" n="n"></act-ax>
        <act-annuity x="x" n="n" due ur="(12)"></act-annuity>
      </div>

      <p>
        Use the macro form when the notation is authored once and stays fixed; use the element form when the
        notation is data-driven, because it re-renders whenever an attribute changes.
      </p>
    </section>
  `;
}

function authoring() {
  const expansion = table(
    ['You write', 'The library draws', 'Result'],
    [
      raw`<tr><td><code>\termxn</code></td><td>1 over x, a colon, then the angle of n</td><td class="ds-render"><act-math>\termxn</act-math></td></tr>`,
      raw`<tr><td><code>\ax**{x:\angln}</code></td><td>a with a diaeresis, lower right x : angle n</td><td class="ds-render"><act-math>\ax**{x:\angln}</act-math></td></tr>`,
      raw`<tr><td><code>\premium[t]{\Ax{\endowxn}}</code></td><td>P wrapped around the grid of the benefit, t in the lower left</td><td class="ds-render"><act-math>\premium[t]{\Ax{\endowxn}}</act-math></td></tr>`,
    ],
    'ds-authoring-table',
  );

  return raw`
    <section id="authoring" class="ds-section">
      <h2>Authoring guide</h2>
      <p class="ds-lead">
        Every symbol is one grid: a principal character in the middle with up to four script cells around it.
        Once you can see that picture, the shortcuts stop needing memorising.
      </p>

      <h3>The four-corner grid</h3>
      <div class="ds-grid-demo">
        <table class="ds-grid-table" aria-label="Four-corner slot layout">
          <tbody>
            <tr><td>ul</td><td class="ds-grid-sym">sym</td><td>ur</td></tr>
            <tr><td>ll</td><td class="ds-grid-sym">prefix</td><td>lr</td></tr>
          </tbody>
        </table>
        <ul class="ds-list">
          <li><b>sym</b> is what the symbol <i>is</i>: A, a, s, q, p.</li>
          <li><b>lr</b> is the status: the age, the joint status, or the term inside an angle.</li>
          <li><b>ll</b> is duration or deferment, <b>ul</b> is precedence or frequency.</li>
          <li><b>ur</b> is the trailing bracket, most often the payment frequency <code>(m)</code>.</li>
          <li><b>prefix</b> wraps the whole grid, as P and V do around a benefit.</li>
        </ul>
      </div>

      <h3>How a shortcut expands</h3>
      <p>
        Shortcuts such as <code>\ax</code> or <code>\premium</code> are not special cases in the renderer: they
        fill in the same grid. This is what makes the notation composable, especially when one symbol nests
        inside another.
      </p>
      ${expansion}

      <h3>Argument order</h3>
      <p>
        The raw command is <code>\actsymb[ll][ul][prefix]{sym}{lr}[ur]</code>. The three bracketed arguments come
        first, in that order; then the principal symbol, the lower-right argument, and the trailing bracket.
        Shortcuts take the same slots in a shorter form: <code>\ax[ll][ul]{lr}[ur]</code>.
      </p>

      <h3>Where authors usually trip</h3>
      <ul class="ds-list">
        <li><b>Stars go before the arguments</b>: <code>\Ax*{x}</code>, never <code>\Ax{*x}</code>. A single star adds the continuous bar; for annuities a double star makes them due.</li>
        <li><b>Angles need a duration</b>: <code>\angln</code> is a fixed shorthand, so inside a status write <code>x:\angln</code> or <code>x:\angl{n}</code>.</li>
        <li><b>Joint statuses are arguments</b>: <code>\ax{\group{xy}:\angln}</code> puts the roof in the lower right, where it belongs.</li>
        <li><b>Balance braces</b>: an unclosed brace is read to the end of the string, so a missing <code>}</code> usually shows up as the rest of the line inside one symbol.</li>
      </ul>
    </section>
  `;
}

function elementCard(element) {
  const markup = element.demoKind === 'macro' ? `<act-math>${element.demo}</act-math>` : element.demo;
  const index = register(markup);
  const demo = element.demoKind === 'macro' ? markup : element.demo;

  const attributes = element.attributes.length
    ? table(
        ['Attribute', 'Type', 'Default', 'Description'],
        element.attributes.map(
          (attribute) => `
            <tr>
              <td><code>${esc(attribute.name)}</code></td>
              <td><code>${esc(attribute.type)}</code></td>
              <td><code>${esc(attribute.fallback)}</code></td>
              <td>${esc(attribute.description)}</td>
            </tr>`,
        ),
      )
    : '<p class="ds-muted">No attributes: the element content is the symbol.</p>';

  return `
    <div class="ds-card">
      <h3><code>&lt;${element.tag}&gt;</code></h3>
      <p>${element.summary}</p>
      <div class="ds-live">${demo}</div>
      <div class="ds-code">
        <pre><code>${esc(markup)}</code></pre>
        <div class="ds-code-actions">
          <button type="button" class="small outline" data-copy="${index}" title="Copy this snippet">Copy</button>
        </div>
      </div>
      ${attributes}
    </div>
  `;
}

function elements() {
  const shorthandRows = shorthandTags.map(
    (entry) => `
      <tr>
        <td><code>&lt;${entry.tag}&gt;</code></td>
        <td><code>${entry.principal}</code></td>
        <td>${esc(entry.meaning)}</td>
        <td class="ds-render">${entry.demo}</td>
      </tr>`,
  );

  return raw`
    <section id="elements" class="ds-section">
      <h2>Elements</h2>
      <p>
        Six core elements plus ten shorthand tags. All of them render inside a shadow root with a shared
        stylesheet, so they cannot leak styles into your page or inherit accidental ones.
      </p>
      ${coreElements.map(elementCard).join('')}

      <h3>Shorthand elements</h3>
      <p>
        Each shorthand pre-fills the principal character and maps its attributes onto the four-corner grid,
        which makes data-driven notation readable.
      </p>
      ${table(['Tag', 'Principal', 'Meaning', 'Example'], shorthandRows, 'ds-shorthand-table')}

      <h3>Shorthand attributes</h3>
      ${table(
        ['Attribute', 'Type', 'Description'],
        shorthandAttrs.map(
          (attribute) => `
            <tr>
              <td><code>${esc(attribute.name)}</code></td>
              <td><code>${esc(attribute.type)}</code></td>
              <td>${esc(attribute.description)}</td>
            </tr>`,
        ),
      )}
      <p class="ds-muted">
        <code>t</code> wins over <code>m</code> when both are present, and the accent booleans stack in the
        order <code>due</code>, <code>continuous</code>, <code>paidup</code>, <code>ring</code>: the first one
        set wins.
      </p>
    </section>
  `;
}

function macros() {
  const groups = macroGroups
    .map((group) => {
      const rows = group.rows.map((row) => {
        const index = register(row.sample);
        return `
          <tr>
            <td><code>${esc(row.name)}</code></td>
            <td><code class="ds-syntax">${esc(row.syntax)}</code></td>
            <td>
              <button type="button" class="ds-try" data-open="${index}" title="Open in playground"
                aria-label="Open ${esc(row.name)} in the playground"><act-math>${esc(row.sample)}</act-math></button>
            </td>
            <td>${esc(row.description)}</td>
          </tr>`;
      });

      return `
        <h3 id="macros-${group.id}">${group.title}</h3>
        <p class="ds-muted">${group.blurb}</p>
        ${table(['Macro', 'Syntax', 'Rendered', 'What it draws'], rows, 'ds-macro-table')}
      `;
    })
    .join('');

  return raw`
    <section id="macros" class="ds-section">
      <h2>Macro reference</h2>
      <p>
        Every macro below is supported inside <code>&lt;act-math&gt;</code> and by
        <code>renderTex()</code>. Click a rendered symbol to load it into the playground.
      </p>

      <h3>Which macro do I need?</h3>
      <ul class="ds-list">
        <li>An insurance benefit: <code>\Ax</code>, with <code>*</code> for continuous.</li>
        <li>An annuity: <code>\ax</code>, <code>*</code> for continuous, <code>**</code> for due.</li>
        <li>A premium, reserve or paid-up benefit: <code>\premium</code>, <code>\reserve</code>, <code>\paidup</code>.</li>
        <li>Probabilities: <code>\px</code> and <code>\qx</code>; life-table counts: <code>\lx</code>, <code>\dx</code>.</li>
        <li>Increasing or decreasing: <code>\IA</code>, <code>\DA</code>, <code>\Ia</code>, <code>\Da</code>.</li>
        <li>Two lives: wrap the status in <code>\group</code> for a roof or <code>\joint</code> for a bar.</li>
      </ul>

      ${groups}
    </section>
  `;
}

function styling() {
  return raw`
    <section id="styling" class="ds-section">
      <h2>Styling</h2>
      <p>
        The metrics that differ between typefaces are exposed as CSS custom properties, so one rule on
        <code>:root</code> retunes every symbol on the page. Set them on a single element to tune only one
        paragraph. The three ink heights — <code>--act-xh</code>, <code>--act-cap</code> and
        <code>--act-asc</code> — are measured from the face actually used; a value you set stands instead of
        the measurement.
      </p>
      ${table(
        ['Variable', 'Fallback', 'Description'],
        cssVariables.map(
          (variable) => `
            <tr>
              <td><code>${esc(variable.name)}</code></td>
              <td><code>${esc(variable.fallback)}</code></td>
              <td>${esc(variable.description)}</td>
            </tr>`,
        ),
      )}

      <p>
        <b>A deliberate step.</b> The manual hangs a lower index <code>0.32em</code> below a flat
        status and <code>0.70em</code> below one with a descender; these two properties carry
        <code>0.17em</code> and <code>0.55em</code>, 0.15em higher, because at display sizes the
        number read too far from the letter it marks. The starred and level tuck, <code>0.41em</code>,
        takes the same step so a row of indices stays level. The starred form keeps that tuck
        anywhere, because the parser marks it with a class; a plain run is found with
        <code>:has()</code>, so in a browser without it the run falls back to the per-status tuck
        and its numbers stagger as the manual's do.
      </p>

      ${codeBlock(':root {\n  --act-script-scale: 0.72;\n  --act-row-offset: 0.4em;\n}')}

      <h3>Shadow parts</h3>
      <p>
        Each grid cell is addressable from outside the shadow root with <code>::part()</code>, for example to
        force tabular figures or a different weight on the principal symbol.
      </p>
      ${table(
        ['Part', 'Description'],
        shadowParts.map(
          (part) => `
            <tr>
              <td><code>::part(${esc(part.name)})</code></td>
              <td>${esc(part.description)}</td>
            </tr>`,
        ),
      )}

      <h3>Light and dark</h3>
      <p>
        Angles, roofs, overlines and bars are drawn with <code>currentColor</code>, and every glyph inherits
        the surrounding text colour, so a dark theme needs no second stylesheet. The theme button on this site
        only flips <code>data-theme</code> on <code>&lt;html&gt;</code>.
      </p>

      <h3>Sans and mono</h3>
      <p>
        Both families work because nothing is positioned in absolute units: the script rows are measured in
        <code>em</code> and the strokes keep a one-pixel floor through
        <code>max(1px, 0.065em)</code>. Use the preview's type control in the playground to check a symbol in
        the font your report actually uses.
      </p>
    </section>
  `;
}

function javascript() {
  return raw`
    <section id="javascript" class="ds-section">
      <h2>JavaScript API</h2>
      <p>
        <code>renderTex(input)</code> compiles a macro string to an HTML string. It is pure and has no DOM
        dependency, so it also works when pre-rendering markup on a server or in a worker.
      </p>
      ${codeBlock(raw`import { renderTex } from 'actuarial-symbols';

const html = renderTex('\\Ax{\\termxn}');
document.querySelector('#notation').innerHTML = html;`)}

      <p>The package also exports the element classes, together with the TypeScript declarations in <code>index.d.ts</code>:</p>
      <ul class="ds-list">
        <li><code>ActMath</code>, <code>ActSymb</code>, <code>ActAngl</code>, <code>ActRoof</code>, <code>ActPreced</code>, <code>ActTwoLet</code>, <code>ActShorthand</code></li>
        <li><code>HTMLElementTagNameMap</code> entries for every tag, so <code>document.createElement('act-ax')</code> is typed.</li>
      </ul>
      <p class="ds-muted">
        Importing the package registers the elements as a side effect. If a page defines them itself, the
        registry guard means a second definition is skipped instead of throwing.
      </p>
    </section>
  `;
}

function accessibility() {
  return raw`
    <section id="accessibility" class="ds-section">
      <h2>Accessibility</h2>
      <ul class="ds-list">
        <li><b>Real text, not an image.</b> Every glyph is text, so it scales with the browser font size, survives translation and can be selected and copied.</li>
        <li><b>Colour follows the page.</b> Nothing hard-codes a colour, so contrast is whatever your page already guarantees for body text.</li>
        <li><b>Spoken form.</b> A composed symbol is read as its parts. Where a symbol carries a key result, give the host an accessible name:
          <code>&lt;act-math aria-label="A of x colon angle n"&gt;\Ax{\endowxn}&lt;/act-math&gt;</code>.</li>
        <li><b>No motion inside the components.</b> Nothing animates, so no reduced-motion handling is needed for the symbols themselves.</li>
        <li><b>Font size.</b> Sizes are relative to the surrounding text, so browser zoom and user font settings are respected.</li>
      </ul>
    </section>
  `;
}

function troubleshooting() {
  return raw`
    <section id="troubleshooting" class="ds-section">
      <h2>Troubleshooting</h2>
      <h3>The tags render as plain text</h3>
      <p>
        The module was not loaded, or it was loaded as a classic script where an ES module is required. Check
        that the script tag has <code>type="module"</code>, and that the path resolves to a built bundle or
        to <code>src/actuarial-symbols.js</code>.
      </p>

      <h3>A macro prints literally</h3>
      <p>
        Unknown commands are passed through unchanged so you can see what you typed. Compare against the
        <a href="#/docs/macros">macro reference</a>; the playground's cheat sheet lists exactly what is
        supported.
      </p>

      <h3>Accents collide with the glyph</h3>
      <p>
        The annuity-due dots, the continuous bar and the paid-up tilde are anchored to the font's
        x-height (or cap height) instead of the line box, so their clearance survives a size or font change.
        The ring of <code>\aringx</code> and <code>\eringx</code> is a raised glyph with a font-tuned offset,
        so it can sit a little high in an unusual face. Nudge <code>--act-row-offset</code> first, then
        <code>--act-script-gap</code> if the corners crowd the principal symbol.
      </p>

      <h3>Angles look heavy or hairline</h3>
      <p>
        <code>--act-stroke</code> defaults to <code>max(1px, 0.065em)</code>, which stays crisp on high-density
        screens. Set an explicit length if your font is unusually large or small.
      </p>

      <h3>Do I need MathML?</h3>
      <p>
        No. This library deliberately produces HTML and CSS, which is what lets it inherit the page font
        without a math font. If a downstream pipeline requires MathML, keep the macro source and convert it
        separately; <code>renderTex()</code> output is presentation markup, not content MathML.
      </p>
    </section>
  `;
}

/* --------------------------------------------------------------------- mount */

export function mountDocs(root) {
  root.innerHTML = `
    <div class="docs">
      <aside class="docs-toc" aria-label="Documentation sections">
        <p class="docs-toc-title">Documentation</p>
        <ol>
          ${SECTIONS.map((section) => `<li><a href="#/docs/${section.id}">${section.label}</a></li>`).join('')}
        </ol>
      </aside>
      <article class="docs-body">
        ${overview()}
        ${install()}
        ${usage()}
        ${quickStart()}
        ${authoring()}
        ${elements()}
        ${macros()}
        ${styling()}
        ${javascript()}
        ${accessibility()}
        ${troubleshooting()}
      </article>
    </div>
  `;

  root.addEventListener('click', async (event) => {
    const open = event.target.closest('[data-open]');
    if (open) {
      openInPlayground(snippets[Number(open.dataset.open)] ?? '');
      navigate('#/playground');
      return;
    }

    const copy = event.target.closest('[data-copy]');
    if (!copy) return;
    const label = copy.textContent;
    try {
      await navigator.clipboard.writeText(snippets[Number(copy.dataset.copy)] ?? '');
      copy.textContent = 'Copied';
    } catch {
      copy.textContent = 'Copy failed';
    }
    setTimeout(() => {
      copy.textContent = label;
    }, 1400);
  });

  return {
    show(section) {
      if (!section) {
        window.scrollTo(0, 0);
        return;
      }
      const target = root.querySelector(`#${CSS.escape(section)}`);
      target?.scrollIntoView({ block: 'start' });
    },
  };
}
