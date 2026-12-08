import { sheet } from './styles.js';
import { escapeHtml, renderSymbol, renderTex, renderTwoLet } from './parser.js';
import { lowerTuck } from './lower-tuck.js';
import { createBoundedCache } from './ink-cache.js';
import { TAGS } from './tags.js';
import { registerLifeScriptFont } from './life-script-font.js';
import { VERSION } from './version.js';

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
const inkCache = createBoundedCache();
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
   tuck the stylesheet states and is never measured. Both tucks sit 0.15 em above
   the manual's on the author's request, so an unmeasured page keeps 0.55em. */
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

function publishLowerTuck(root, fallbackText = '') {
  try {
    for (const wrap of root.querySelectorAll('.preced-wrap')) {
      const num = wrap.querySelector(':scope > .preced-num:last-child');
      if (!num) continue;
      // An inline --act-lower-tuck shadows a rule the author set on :root, on
      // the symbol or on the number itself for good, so take this element's own
      // write back out before asking the cascade, as publishInkMetrics does, and
      // stop when it supplies a value. Nothing paints between this removal and
      // the write below, so the number never shows without its tuck.
      num.style.removeProperty('--act-lower-tuck');
      if (getComputedStyle(num).getPropertyValue('--act-lower-tuck').trim()) continue;
      // The class on a starred wrap comes from the parser. A plain run of two
      // or more lower numbers takes the same tuck from the stylesheet's own
      // sibling rule, which needs no measurement and is right on first paint,
      // so this element neither marks it nor measures it for that rule.
      const aligned = wrap.classList.contains('aligned');
      const status = [...wrap.children].find((node) => node !== num);
      const text = ((status && status.textContent) || fallbackText).trim();
      if (!text) continue;
      const cs = getComputedStyle(status || wrap);
      const size = parseFloat(cs.fontSize);
      if (!Number.isFinite(size) || size <= 0) continue;
      const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      const angle = status && status.querySelector('.angl');
      // A starred wrap is never measured: lowerTuck answers null for it, and
      // the stylesheet's .aligned rule carries its one tuck.
      const tail = aligned || !angle ? null : angleTail(angle);
      const descent = aligned ? null : measureDescent(font, text, size);
      const numSize = tail == null ? null : parseFloat(getComputedStyle(num).fontSize);
      const tuck = lowerTuck({ aligned, descent, tail, size, numSize });
      if (tuck != null) num.style.setProperty('--act-lower-tuck', `${tuck}em`);
    }
  } catch {
    /* no canvas or no CSSOM: the rule keeps its 0.55em */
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

/* Reflected properties: every member index.d.ts declares is an attribute with
   a getter and a setter. A string setter writes the attribute and a null or
   empty value removes it, so `el.prefix = ''` clears what it set; a boolean
   reflects hasAttribute/toggleAttribute. The attribute is the state, so a
   property written before the element upgraded (or by another script) is the
   same thing as markup. */
function reflectString(ctor, name) {
  Object.defineProperty(ctor.prototype, name, {
    configurable: true,
    enumerable: false,
    get() {
      return this.getAttribute(name) ?? '';
    },
    set(value) {
      if (value === null || value === undefined || value === '') this.removeAttribute(name);
      else this.setAttribute(name, String(value));
    },
  });
}

function reflectBoolean(ctor, name) {
  Object.defineProperty(ctor.prototype, name, {
    configurable: true,
    enumerable: false,
    get() {
      return this.hasAttribute(name);
    },
    set(value) {
      this.toggleAttribute(name, Boolean(value));
    },
  });
}

/* The standard upgrade case: a property assigned on an element created before
   its definition sits on the instance and shadows the accessor for good. Take
   it off the instance and write it through the accessor again. */
function upgradeProperties(el) {
  for (let proto = Object.getPrototypeOf(el); proto; proto = Object.getPrototypeOf(proto)) {
    const names = proto.constructor && proto.constructor.reflected;
    if (!names) continue;
    for (const name of names) {
      if (!Object.hasOwn(el, name)) continue;
      const value = el[name];
      delete el[name];
      el[name] = value;
    }
  }
}

class BaseActuarialElement extends Base {
  constructor() {
    super();
    if (typeof this.attachShadow === 'function') {
      const root = this.attachShadow({ mode: 'open' });
      if (sheet) root.adoptedStyleSheets = [sheet];
    }
  }
  connectedCallback() {
    this._connected = true;
    upgradeProperties(this);
    liveElements.add(this);
    publishInkMetrics(this);
    this.render();
    inkObserver?.observe(this);
  }
  disconnectedCallback() {
    this._connected = false;
    liveElements.delete(this);
    inkObserver?.unobserve(this);
  }
  attributeChangedCallback() {
    // A parser-driven attribute change lands while the element is detached as
    // often as not; rendering there paints into a shadow root nobody can see
    // and connectedCallback renders again anyway.
    if (!this._connected) return;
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
  static reflected = ['pos', 'num'];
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
  static reflected = ['first', 'second', 'accent'];
  render() {
    const first = this.getAttribute('first') || 'I';
    const second = this.getAttribute('second') || 'A';
    const accent = this.getAttribute('accent') || '';
    this.shadowRoot.innerHTML = renderTwoLet({
      first: renderTex(first),
      second: renderTex(second),
      firstGlyph: first,
      secondGlyph: second,
      secondAccent: accent,
    });
    publishLowerTuck(this.shadowRoot, this.textContent || '');
  }
}

/* The render both symbol classes share. It lives above them because a shorthand
   is not a <act-symb>: it maps its own attributes onto the same grid and does
   not carry the principal-cell members, which it would otherwise inherit and
   silently ignore (C2). */
class SymbolBase extends BaseActuarialElement {
  render() {
    const { principal, ul, ll, ur, lr, accent, prefix } = this.getConfig();
    // The element only maps attributes to the model: the grid, the frequency
    // class, the stacked corners, the mark's height and the prefix's own
    // corners all come from the one renderer the macros use, so the two engines
    // cannot drift apart again.
    this.shadowRoot.innerHTML = renderSymbol({
      prefix,
      ul,
      ll,
      ur,
      lr,
      accent,
      principal: renderTex(principal),
      principalGlyph: principal,
      capGlyph: prefix || principal,
    });
    publishLowerTuck(this.shadowRoot, this.textContent || '');
  }
}

export class ActSymb extends SymbolBase {
  static get observedAttributes() {
    return ['principal', 'ul', 'll', 'ur', 'lr', 'accent', 'prefix'];
  }
  static reflected = ['principal', 'ul', 'll', 'ur', 'lr', 'accent', 'prefix'];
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
}

/* The documented export (README2, index.d.ts): one class for the <act-ax>,
   <act-annuity>, <act-sx>… shorthands, each tag subclassing it with its own
   principal letter. It shares SymbolBase rather than ActSymb, so the five
   principal-cell members it never reads are not on it at all. */
export class ActShorthand extends SymbolBase {
  static get observedAttributes() {
    return ['x', 'n', 't', 'm', 'top', 'ur', 'due', 'continuous', 'paidup', 'ring', 'prefix'];
  }
  static reflected = ['x', 'n', 't', 'm', 'top', 'ur', 'prefix', 'due', 'continuous', 'paidup', 'ring'];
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
    // The observer outlives a disconnection on purpose (it is the same object
    // every time), so it has to be started again here: `if (!this._observer)`
    // left a reconnected <act-math> deaf to later edits.
    if (typeof MutationObserver === 'function') {
      this._observer ||= new MutationObserver(() => this.render());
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

/* One class per tag, built once per base name so a second define call with the
   same prefix compares against the same constructor instead of warning about
   its own previous call. */
const shorthandCache = new Map();
const shorthandFor = (glyph) => {
  if (!shorthandCache.has(glyph)) shorthandCache.set(glyph, createShorthand(glyph));
  return shorthandCache.get(glyph);
};

const FIXED_TAGS = {
  angl: ActAngl,
  roof: ActRoof,
  preced: ActPreced,
  twolet: ActTwoLet,
  symb: ActSymb,
  math: ActMath,
};

const SHORTHAND_TAGS = {
  ax: 'A',
  annuity: 'a',
  sx: 's',
  ex: 'E',
  px: 'p',
  qx: 'q',
  lx: '\u2113',
  dx: 'd',
  vx: 'V',
  wx: 'W',
};

export { TAGS };

/* Define the 16 default tags (or the same names under another prefix). The
   default import calls this once with `act-`; `actuarial-symbols/define` exports
   it for a page that wants its own prefix or its own timing. */
export function defineActuarialSymbols({ prefix = 'act-' } = {}) {
  if (typeof customElements === 'undefined') return [];
  const defined = [];
  for (const base of TAGS) {
    const ctor = base in FIXED_TAGS ? FIXED_TAGS[base] : shorthandFor(SHORTHAND_TAGS[base]);
    const tag = `${prefix}${base}`;
    if (customElements.get(tag)) {
      const existing = customElements.get(tag);
      const other = existing.version ? `version ${existing.version}` : 'a build with no version';
      console.warn(
        `actuarial-symbols ${VERSION}: <${tag}> is already defined by ${other}; this copy leaves it alone.`
      );
      continue;
    }
    ctor.version = VERSION;
    customElements.define(tag, ctor);
    defined.push(tag);
  }
  return defined;
}

for (const ctor of [ActAngl, ActPreced, ActTwoLet, ActSymb]) {
  for (const prop of ctor.reflected ?? []) reflectString(ctor, prop);
}
// `pos` is the one property with a documented default: a <act-preced> with no
// attribute is a top mark, which is what the renderer does anyway.
Object.defineProperty(ActPreced.prototype, 'pos', {
  configurable: true,
  enumerable: false,
  get() {
    return this.getAttribute('pos') || 'top';
  },
  set(value) {
    if (value === null || value === undefined || value === '') this.removeAttribute('pos');
    else this.setAttribute('pos', String(value));
  },
});
for (const prop of ['x', 'n', 't', 'm', 'top', 'ur', 'prefix']) reflectString(ActShorthand, prop);
for (const prop of ['due', 'continuous', 'paidup', 'ring']) reflectBoolean(ActShorthand, prop);

/* How many elements are currently connected. The reader exists so a test can
   show that mounting and unmounting does not accumulate registrations; it is
   diagnostic, not part of the layout contract. */
export const liveElementCount = () => liveElements.size;

// barClass stays in parser.js, where the renderers call it; the element module
// had no use for it after the two engines were unified and only re-exported it.
export { renderTex, VERSION };
