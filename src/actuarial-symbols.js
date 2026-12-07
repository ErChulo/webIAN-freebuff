import { sheet } from './styles.js';
import { escapeHtml, renderTex } from './parser.js';
import { alignRuns, lowerTuck } from './lower-tuck.js';
import { registerLifeScriptFont } from './life-script-font.js';

// The bundled script face (ℓ, ℒ, 𝒟) has to be registered with the document
// here rather than declared in the shadow stylesheet: Chromium ignores an
// @font-face in a shadow root's constructed stylesheet, which left \lx, \Lx and
// \Dx on whatever math face the machine happened to have. A document-less
// import (SSR, a build step) gets null and carries on.
registerLifeScriptFont();

// Text faces disagree about what 1ex means: some report the x-height, others a
// fraction of the em taken from a substituted fallback font. The angle rule,
// the roof and every accent hang from the ink of the letter actually drawn, so
// each element measures the host face and publishes the three heights as
// --act-xh, --act-cap and --act-asc, in em of its own font size. The stylesheet
// carries 1ex, 0.72em and 0.73em as fallbacks at the rules that read them, not
// on :host, so a value set further up the tree still wins: the element only
// writes a property it wrote itself. The ascender height matters because a rule
// over k, d or b sits above that ink, not above the x-height.
const inkCache = new Map();
const liveElements = new Set();
const INK_PROPS = [
  ['--act-xh', 'xh'],
  ['--act-cap', 'cap'],
  ['--act-asc', 'asc'],
];
let inkCanvas;

function measureInk(font, glyph, fontSize) {
  try {
    inkCanvas ||= document.createElement('canvas');
    const ctx = inkCanvas.getContext('2d');
    if (!ctx) return null;
    ctx.font = font;
    const ascent = ctx.measureText(glyph).actualBoundingBoxAscent;
    if (!Number.isFinite(ascent) || ascent <= 0) return null;
    return ascent / fontSize;
  } catch {
    return null;
  }
}

/* A number under a status sits a constant \\nthbottomsep below the status's box
   in the manual, so a letter with a descender carries its number lower: p7's
   two-number display puts them 0.206 em apart, the italic y's ink depth. The
   offsets are those measured constants, not the browser face's own depth, which
   would move the layout away from the manual; the face only decides which of
   the two applies. \\nthbottom* is the manual's other half: it leaves one
   \\nthbottomskip so the numbers bottom-align, so a starred wrap keeps the one
   tuck the stylesheet states and is never measured. The stylesheet keeps
   0.70em until an element measures. */
/* The values and the arithmetic are in lower-tuck.js, so the split, the starred
   skip and the angle's tail are tested without a DOM; this element measures and
   hands them over. */
/* The angle's right stroke is a vrule in the status's own (script) em, 0.26 em
   of it below the enclosed letter's baseline, and the manual's status box is as
   deep as that tail: a number under \\angl{n} hangs from the tail's foot, 0.19
   em lower than one under a bare n (measured on the local typeset, where the
   number reads 1.03 em against the bare letter's 0.84). The canvas probe only
   sees the text, so the tail is added where it reaches past the letters' own
   depth - an \\angl{y} is as deep as its y and gains nothing.

   The length is stated once, in the stylesheet, as --act-angle-tail on the
   symbol: that is what the stroke is drawn from, and this reads the same
   property back, so the foot on the page and the tuck computed for the number
   cannot drift apart. A page rule on the symbol wins over that declaration and
   moves both; the tuck is measured here, at render, so a change made after the
   symbol rendered lands on the next render. */
const ANGLE_TAIL_PROP = '--act-angle-tail';

function angleTail(angle) {
  try {
    const cs = getComputedStyle(angle);
    const raw = (cs.getPropertyValue(ANGLE_TAIL_PROP) || '').trim();
    const match = /^(-?[\d.]+)(px|em)$/.exec(raw);
    if (!match) return null;
    const value = parseFloat(match[1]);
    if (!Number.isFinite(value) || value <= 0) return null;
    if (match[2] === 'em') return value;
    // The tuck is computed in em of the angle's own font, so a px tail is
    // converted against the box it is drawn in.
    const size = parseFloat(cs.fontSize);
    return Number.isFinite(size) && size > 0 ? value / size : null;
  } catch {
    return null;
  }
}

function measureDescent(font, text, fontSize) {
  try {
    inkCanvas ||= document.createElement('canvas');
    const ctx = inkCanvas.getContext('2d');
    if (!ctx) return null;
    ctx.font = font;
    const descent = ctx.measureText(text).actualBoundingBoxDescent;
    if (!Number.isFinite(descent)) return null;
    return descent / fontSize;
  } catch {
    return null;
  }
}

// Wraps this element gave the run-aligned class to, so a run that shrinks back
// to one number returns that wrap to its status's own tuck. A starred wrap's
// class comes from the parser and is never in here.
const runAligned = new WeakSet();

function publishLowerTuck(root, fallbackText = '') {
  try {
    const wraps = [...root.querySelectorAll('.preced-wrap')];
    const bottoms = [];
    for (const wrap of wraps) {
      const num = wrap.querySelector(':scope > .preced-num:last-child');
      if (num) bottoms.push({ wrap, num, run: wrap.parentNode, bottom: true });
    }
    // Two or more lower numbers on one run bottom-align at the starred tuck, so
    // they read as a row of indices instead of staggering by the descender of
    // the letter above; a lone number keeps its status's own depth.
    const ran = new Set(alignRuns(bottoms).map((entry) => entry.wrap));
    for (const wrap of wraps) {
      if (ran.has(wrap)) {
        wrap.classList.add('aligned');
        runAligned.add(wrap);
      } else if (runAligned.has(wrap)) {
        wrap.classList.remove('aligned');
        runAligned.delete(wrap);
      }
    }
    for (const { wrap, num } of bottoms) {
      const aligned = wrap.classList.contains('aligned');
      const status = [...wrap.children].find((node) => node !== num);
      const text = ((status && status.textContent) || fallbackText).trim();
      if (!text) continue;
      const cs = getComputedStyle(status || wrap);
      const size = parseFloat(cs.fontSize);
      if (!Number.isFinite(size) || size <= 0) continue;
      const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const angle = status && status.querySelector('.angl');
      // A starred or run-aligned wrap is never measured: lowerTuck answers null
      // for it, and the stylesheet's .aligned rule carries its one tuck.
      const tail = aligned || !angle ? null : angleTail(angle);
      const descent = aligned ? null : measureDescent(font, text, size);
      const numSize = tail == null ? null : parseFloat(getComputedStyle(num).fontSize);
      const tuck = lowerTuck({ aligned, descent, tail, size, numSize });
      if (tuck != null) num.style.setProperty('--act-lower-tuck', `${tuck}em`);
    }
  } catch {
    /* no canvas or no CSSOM: the rule keeps its 0.70em */
  }
}

function inkMetrics(font, size) {
  let metrics = inkCache.get(font);
  if (!metrics) {
    metrics = {
      xh: measureInk(font, 'x', size),
      cap: measureInk(font, 'H', size),
      asc: measureInk(font, 'k', size),
    };
    inkCache.set(font, metrics);
  }
  return metrics;
}

/* Publish the measured ink heights, unless the author has already set one.
   The element writes them inline, and an inline property shadows a rule on
   :root or on an ancestor for good, so it has to take its own write back out
   before it can see whether the cascade supplies a value. An inline value it
   did not write is left alone, and so is any inherited one. */
function publishInkMetrics(el) {
  try {
    const cs = getComputedStyle(el);
    const size = parseFloat(cs.fontSize);
    if (!Number.isFinite(size) || size <= 0) return;
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    const state = el._actInk || (el._actInk = { values: {} });

    for (const [prop] of INK_PROPS) {
      const inline = el.style.getPropertyValue(prop).trim();
      if (inline && inline !== state.values[prop]) continue;
      if (inline) el.style.removeProperty(prop);
    }

    const metrics = inkMetrics(font, size);
    state.values = {};
    for (const [prop, glyph] of INK_PROPS) {
      const value = metrics[glyph];
      if (!value) continue;
      if (getComputedStyle(el).getPropertyValue(prop).trim()) continue;
      const text = `${value.toFixed(4)}em`;
      el.style.setProperty(prop, text);
      state.values[prop] = text;
    }
  } catch {
    /* no canvas or no CSSOM: the rules fall back to 1ex, 0.72em and 0.73em */
  }
}

// A webfont arrives after the first render, and a face can be swapped while the
// page is open: both change the ink. Drop the cached metrics and measure every
// element again; a face swap that leaves the symbol's box alone is caught by
// each element's ResizeObserver, not here.
function refreshInkMetrics() {
  inkCache.clear();
  for (const el of liveElements) {
    publishInkMetrics(el);
    if (el.shadowRoot) publishLowerTuck(el.shadowRoot, el.textContent || '');
  }
}

if (typeof document !== 'undefined' && document.fonts) {
  document.fonts.ready?.then(refreshInkMetrics);
  document.fonts.addEventListener?.('loadingdone', refreshInkMetrics);
}

// One observer for every element: the callback only runs after a relayout that
// changed the box, and re-publishing the same values does not move the box, so
// it cannot feed back into another layout.
const inkObserver =
  typeof ResizeObserver === 'function'
    ? new ResizeObserver((entries) => {
        for (const entry of entries) publishInkMetrics(entry.target);
      })
    : null;

/* Import-safe on Node/SSR: outside a browser there is no HTMLElement, no
   customElements and no document, and renderTex() must still work. */
const Base = typeof HTMLElement === 'undefined' ? class {} : HTMLElement;

class BaseActuarialElement extends Base {
  constructor() {
    super();
    if (typeof this.attachShadow === 'function') {
      const root = this.attachShadow({ mode: 'open' });
      if (sheet) root.adoptedStyleSheets = [sheet];
    }
  }
  connectedCallback() {
    liveElements.add(this);
    publishInkMetrics(this);
    this.render();
    inkObserver?.observe(this);
  }
  disconnectedCallback() {
    liveElements.delete(this);
    inkObserver?.unobserve(this);
  }
  attributeChangedCallback() {
    this.render();
    publishInkMetrics(this);
  }
}

export class ActAngl extends BaseActuarialElement {
  render() {
    this.shadowRoot.innerHTML = `<span class="angl"><slot></slot></span>`;
  }
}

export class ActRoof extends BaseActuarialElement {
  render() {
    this.shadowRoot.innerHTML = `<span class="roof"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span><slot></slot></span>`;
  }
}

export class ActPreced extends BaseActuarialElement {
  static get observedAttributes() { return ['pos', 'num']; }
  render() {
    const pos = this.getAttribute('pos') || 'top';
    const num = escapeHtml(this.getAttribute('num') || '');
    const numEl = `<span class="preced-num">${num}</span>`;
    this.shadowRoot.innerHTML = pos === 'bottom'
      ? `<span class="preced-wrap"><slot></slot>${numEl}</span>`
      : `<span class="preced-wrap">${numEl}<slot></slot></span>`;
    publishLowerTuck(this.shadowRoot, this.textContent || '');
  }
}

export class ActTwoLet extends BaseActuarialElement {
  static get observedAttributes() { return ['first', 'second', 'accent']; }
  render() {
    const first = escapeHtml(this.getAttribute('first') || 'I');
    const second = escapeHtml(this.getAttribute('second') || 'A');
    const accent = this.getAttribute('accent') || '';
    let secondHtml = second;
    if (accent === 'bar') secondHtml = `<span class="accent-wrap"><span class="accent-bar${barClass(second)}"></span>${second}</span>`;
    if (accent === 'due') secondHtml = `<span class="accent-wrap"><span class="accent-due"></span>${second}</span>`;
    this.shadowRoot.innerHTML = `<span class="twolet">(${first}<span class="twolet-second">${secondHtml}</span>)</span>`;
  }
}

// U+2113 / U+2112 / U+1D49F (see parser.js): the principal cell takes a math
// face for the script and calligraphic life-table letters.
const SCRIPT_LETTERS = ['\u2113', '\u2112', '\u{1D49F}'];
const scriptClass = (principal) =>
  (SCRIPT_LETTERS.includes(principal) ? ' life-script' : '');

// A \\bar over a capital clears the cap height, not the x-height.
const barClass = (glyph) => (/^[A-Z]$/.test(glyph) ? ' cap' : '');

export class ActSymb extends BaseActuarialElement {
  static get observedAttributes() {
    return ['principal', 'ul', 'll', 'ur', 'lr', 'accent', 'prefix'];
  }
  getConfig() {
    return {
      principal: this.getAttribute('principal') || '',
      ul: this.getAttribute('ul') || '',
      ll: this.getAttribute('ll') || '',
      ur: this.getAttribute('ur') || '',
      lr: this.getAttribute('lr') || '',
      accent: this.getAttribute('accent') || '',
      prefix: this.getAttribute('prefix') || ''
    };
  }
  render() {
    const { principal, ul, ll, ur, lr, accent, prefix } = this.getConfig();
    let accentHtml = '';
    if (accent === 'due') accentHtml = `<span class="accent-due"></span>`;
    else if (accent === 'bar') {
      accentHtml = `<span class="accent-bar${barClass(prefix || principal)}"></span>`;
    }
    else if (accent === 'tilde') {
      accentHtml = `<span class="accent-tilde${barClass(prefix || principal)}"></span>`;
    }
    else if (accent === 'ring') accentHtml = `<span class="accent-ring"></span>`;

    const core = `<span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul">${renderTex(ul)}</span><span class="script ll" part="ll">${renderTex(ll)}</span></span><span class="principal${scriptClass(principal)}" part="principal"><span class="accent-wrap">${prefix ? '' : accentHtml}${renderTex(principal)}</span></span><span class="scripts right"><span class="script ur" part="ur">${renderTex(ur)}</span><span class="script lr" part="lr">${renderTex(lr)}</span></span></span>`;

    // A star on a prefixed symbol accents the prefix letter, not the benefit.
    const prefixChar = accent
      ? `<span class="accent-wrap">${accentHtml}${renderTex(prefix)}</span>`
      : renderTex(prefix);
    this.shadowRoot.innerHTML = prefix
      ? `<span class="prefix-wrap"><span class="prefix-cell">${prefixChar}</span>(${core})</span>`
      : core;
  }
}

/* The documented export (README2, index.d.ts): one class for the <act-ax>,
   <act-annuity>, <act-sx>… shorthands, each tag subclassing it with its own
   principal letter. */
export class ActShorthand extends ActSymb {
  static get observedAttributes() {
    return ['x', 'n', 't', 'm', 'top', 'ur', 'due', 'continuous', 'paidup', 'ring', 'prefix'];
  }
  getConfig() {
    const principalChar = this.constructor.symbol || '';
    const defaultAccent = this.constructor.accent || '';
    const x = this.getAttribute('x') || '';
      const n = this.getAttribute('n') || '';
      const t = this.getAttribute('t') || '';
      const m = this.getAttribute('m') || '';
      const top = this.getAttribute('top') || '';
      const ur = this.getAttribute('ur') || '';
      const prefix = this.getAttribute('prefix') || '';

      let accent = defaultAccent;
      if (this.hasAttribute('due')) accent = 'due';
      if (this.hasAttribute('continuous')) accent = 'bar';
      if (this.hasAttribute('paidup')) accent = 'tilde';
      if (this.hasAttribute('ring')) accent = 'ring';

      const anglePart = n ? `${x ? ':' : ''}\\angl{${n}}` : '';
      return {
        principal: principalChar,
        ul: top,
        ll: t || m,
        ur,
        lr: `${x}${anglePart}`,
        accent,
        prefix
      };
  }
}

function createShorthand(principalChar, defaultAccent = '') {
  const Shorthand = class extends ActShorthand {};
  Shorthand.symbol = principalChar;
  Shorthand.accent = defaultAccent;
  return Shorthand;
}

export class ActMath extends BaseActuarialElement {
  connectedCallback() {
    super.connectedCallback();
    if (!this._observer) {
      this._observer = new MutationObserver(() => this.render());
      this._observer.observe(this, { childList: true, characterData: true, subtree: true });
    }
  }
  disconnectedCallback() {
    super.disconnectedCallback();
    this._observer?.disconnect();
  }
  render() {
    this.shadowRoot.innerHTML = renderTex(this.textContent.trim());
    publishLowerTuck(this.shadowRoot, this.textContent || '');
  }
}

const registry = {
  'act-angl': ActAngl,
  'act-roof': ActRoof,
  'act-preced': ActPreced,
  'act-twolet': ActTwoLet,
  'act-symb': ActSymb,
  'act-ax': createShorthand('A'),
  'act-annuity': createShorthand('a'),
  'act-sx': createShorthand('s'),
  'act-ex': createShorthand('E'),
  'act-px': createShorthand('p'),
  'act-qx': createShorthand('q'),
  'act-lx': createShorthand('\u2113'),
  'act-dx': createShorthand('d'),
  'act-vx': createShorthand('V'),
  'act-wx': createShorthand('W'),
  'act-math': ActMath
};

if (typeof customElements !== 'undefined') {
  for (const [tag, ctor] of Object.entries(registry)) {
    if (!customElements.get(tag)) {
      customElements.define(tag, ctor);
    }
  }
}

export { renderTex };
