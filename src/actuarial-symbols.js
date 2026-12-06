import { sheet } from './styles.js';
import { escapeHtml, renderTex } from './parser.js';

// Text faces disagree about what 1ex means: some report the x-height, others a
// fraction of the em taken from a substituted fallback font. The angle rule,
// the roof and every accent hang from the ink of the letter actually drawn, so
// each element measures the host face once and publishes the three heights as
// --act-xh, --act-cap and --act-asc, in em of its own font size. The stylesheet
// keeps 1ex, 0.72em and 0.73em as fallbacks for when canvas metrics are
// unavailable. The ascender height matters because a rule over k, d or b sits
// above that ink, not above the x-height.
const inkCache = new Map();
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

function publishInkMetrics(el) {
  try {
    const cs = getComputedStyle(el);
    const size = parseFloat(cs.fontSize);
    if (!Number.isFinite(size) || size <= 0) return;
    const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
    let metrics = inkCache.get(font);
    if (!metrics) {
      metrics = {
        xh: measureInk(font, 'x', size),
        cap: measureInk(font, 'H', size),
        asc: measureInk(font, 'k', size),
      };
      inkCache.set(font, metrics);
    }
    if (metrics.xh) el.style.setProperty('--act-xh', `${metrics.xh.toFixed(4)}em`);
    if (metrics.cap) el.style.setProperty('--act-cap', `${metrics.cap.toFixed(4)}em`);
    if (metrics.asc) el.style.setProperty('--act-asc', `${metrics.asc.toFixed(4)}em`);
  } catch {
    /* no canvas: the stylesheet falls back to 1ex and 0.72em */
  }
}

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
    publishInkMetrics(this);
    this.render();
    // A webfont arrives after the first render; measure again once it is in.
    globalThis.document?.fonts?.ready?.then(() => {
      inkCache.clear();
      publishInkMetrics(this);
    });
  }
  attributeChangedCallback() { this.render(); }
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
    publishInkMetrics(this);
    document.fonts?.ready?.then(() => {
      inkCache.clear();
      publishInkMetrics(this);
    });
    this.render();
    if (!this._observer) {
      this._observer = new MutationObserver(() => this.render());
      this._observer.observe(this, { childList: true, characterData: true, subtree: true });
    }
  }
  disconnectedCallback() {
    this._observer?.disconnect();
  }
  render() {
    this.shadowRoot.innerHTML = renderTex(this.textContent.trim());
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
