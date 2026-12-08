/* The smallest DOM that runs the real element code.

   The library has no DOM dependency to import: `Base` is HTMLElement when there
   is one and an empty class when there is not, the canvas and CSSOM calls sit in
   try/catch, and the sheet is null without CSSStyleSheet. What is missing for a
   test is a place to put attributes, a shadow root to write into, and the
   registries. This stubs exactly those, so the tests exercise the shipped
   element classes rather than a reimplementation of them.

   The stub has to be installed before `src/actuarial-symbols.js` is imported:
   `Base` is read once, at import. */

class FakeClassList {
  constructor(owner) {
    this.owner = owner;
  }
  _list() {
    return (this.owner.getAttribute('class') || '').split(/\s+/).filter(Boolean);
  }
  contains(name) {
    return this._list().includes(name);
  }
  add(...names) {
    this.owner.setAttribute('class', [...new Set([...this._list(), ...names])].join(' '));
  }
  remove(...names) {
    this.owner.setAttribute('class', this._list().filter((n) => !names.includes(n)).join(' '));
  }
}

export class FakeShadowRoot {
  constructor() {
    this.innerHTML = '';
    /** Every selector `querySelectorAll` was asked for, for the tests that pin
     *  a measurement call. */
    this.queried = [];
  }
  querySelectorAll(selector) {
    this.queried.push(selector);
    return [];
  }
  querySelector() {
    return null;
  }
}

export class FakeElement {
  constructor() {
    this._attributes = new Map();
    this._text = '';
    this.shadowRoot = null;
    this.classList = new FakeClassList(this);
    this.style = {
      getPropertyValue: () => '',
      setProperty: () => {},
      removeProperty: () => {},
    };
  }

  attachShadow() {
    this.shadowRoot = new FakeShadowRoot();
    return this.shadowRoot;
  }

  getAttribute(name) {
    return this._attributes.has(name) ? this._attributes.get(name) : null;
  }

  setAttribute(name, value) {
    const next = String(value);
    const old = this.getAttribute(name);
    this._attributes.set(name, next);
    if (old !== next) this._changed(name, old, next);
  }

  removeAttribute(name) {
    const old = this.getAttribute(name);
    if (!this._attributes.delete(name)) return;
    this._changed(name, old, null);
  }

  hasAttribute(name) {
    return this._attributes.has(name);
  }

  toggleAttribute(name, force) {
    const wanted = force === undefined ? !this.hasAttribute(name) : Boolean(force);
    if (wanted) {
      if (!this.hasAttribute(name)) this.setAttribute(name, '');
    } else {
      this.removeAttribute(name);
    }
    return wanted;
  }

  get textContent() {
    return this._text;
  }

  set textContent(value) {
    this._text = String(value ?? '');
  }

  _changed(name, old, next) {
    const watched = this.constructor.observedAttributes;
    if (!watched || !watched.includes(name)) return;
    this.attributeChangedCallback?.(name, old, next);
  }
}

class FakeMutationObserver {
  constructor(callback) {
    this.callback = callback;
    this.observing = false;
    this.disconnected = false;
  }
  observe() {
    this.observing = true;
    this.disconnected = false;
  }
  disconnect() {
    this.observing = false;
    this.disconnected = true;
  }
  /** Deliver a mutation the way a browser would, only while observing. */
  flush() {
    if (this.observing) this.callback([], this);
  }
}

/** Install the globals and return the tag registry plus the warn spy. */
export function installDom() {
  const registry = new Map();
  globalThis.HTMLElement = FakeElement;
  globalThis.MutationObserver = FakeMutationObserver;
  globalThis.customElements = {
    get: (tag) => registry.get(tag),
    define: (tag, ctor) => {
      if (registry.has(tag)) throw new Error(`<${tag}> is already defined`);
      registry.set(tag, ctor);
    },
    whenDefined: async () => {},
  };

  const warnings = [];
  const warn = console.warn;
  console.warn = (...args) => warnings.push(args.join(' '));

  return {
    registry,
    warnings,
    /** Empty the tag registry, for a test of defineActuarialSymbols itself. */
    clearRegistry() {
      registry.clear();
    },
    restore() {
      console.warn = warn;
      delete globalThis.customElements;
      delete globalThis.MutationObserver;
    },
  };
}
