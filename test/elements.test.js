import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { installDom } from './dom-stub.js';

// Installed before the element module is imported: the classes take HTMLElement
// once, at import.
const dom = installDom();
const elements = await import('../src/auto.js');
const { renderTex } = await import('../src/parser.js');

const source = readFileSync(new URL('../src/actuarial-symbols.js', import.meta.url), 'utf8');

const mount = (ctor, attributes = {}) => {
  const el = new ctor();
  for (const [name, value] of Object.entries(attributes)) el.setAttribute(name, value);
  el.connectedCallback();
  return el;
};

/* D2: the element and the macro have to be one renderer. Each pair below means
   the same thing in both spellings, so the shadow markup has to be identical to
   the character — that is what makes the browser-box comparison a check on the
   renderer rather than on the test. */
const PAIRS = [
  {
    label: 'prefix carrying the left scripts',
    macro: '\\actsymb[t][][P]{A}{x}',
    tag: 'act-symb',
    attributes: { prefix: 'P', ll: 't', principal: 'A', lr: 'x' },
  },
  {
    label: 'a stacked left corner',
    macro: '\\actsymb[t][2]{A}{x}',
    tag: 'act-symb',
    attributes: { ll: 't', ul: '2', principal: 'A', lr: 'x' },
  },
  {
    label: 'the payment frequency',
    macro: '\\actsymb[t][2]{A}{x}[(m)]',
    tag: 'act-symb',
    attributes: { ll: 't', ul: '2', principal: 'A', lr: 'x', ur: '(m)' },
  },
  {
    label: 'a bar over a capital',
    macro: '\\Ax*{x}',
    tag: 'act-ax',
    attributes: { continuous: '', x: 'x' },
  },
  {
    label: 'the annuity-due diaeresis',
    macro: '\\ax**{x}',
    tag: 'act-annuity',
    attributes: { due: '', x: 'x' },
  },
  {
    label: 'the complete-annuity ring',
    macro: '\\aringx{x}',
    tag: 'act-annuity',
    attributes: { ring: '', x: 'x' },
  },
  {
    label: 'the two-letter pair',
    macro: '\\twoletsymb[k]{I}{A}',
    tag: 'act-twolet',
    attributes: { first: 'I', second: 'A' },
  },
];

for (const pair of PAIRS) {
  test(`D2 parity: ${pair.label} renders exactly as its macro does`, () => {
    const ctor = dom.registry.get(pair.tag);
    assert.ok(ctor, `<${pair.tag}> is not defined`);
    const el = mount(ctor, pair.attributes);
    assert.equal(el.shadowRoot.innerHTML, renderTex(pair.macro));
  });
}

test('D2: a bar over an ascender letter clears its ink, as the parser does', () => {
  // The element used to test /^[A-Z]$/, so a bar over k, b, d or t sat on the
  // x-height. The parser's mark has to be the one both paths use.
  const el = mount(dom.registry.get('act-symb'), { principal: 'k', accent: 'bar' });
  assert.match(el.shadowRoot.innerHTML, /<span class="accent-bar cap"><\/span>/);
});

test('D2: the element measures the lower tuck after it renders', () => {
  const el = mount(dom.registry.get('act-symb'), { principal: 'A', lr: 'x' });
  assert.ok(
    el.shadowRoot.queried.includes('.preced-wrap'),
    'ActSymb must run publishLowerTuck, like ActMath and ActPreced do',
  );
});

test('D3: every typed string property is an attribute with a getter and a setter', () => {
  const symb = new (dom.registry.get('act-symb'))();
  for (const name of ['principal', 'ul', 'll', 'ur', 'lr', 'accent', 'prefix']) {
    symb[name] = 'v';
    assert.equal(symb.getAttribute(name), 'v', `${name} did not write its attribute`);
    assert.equal(symb[name], 'v', `${name} did not read its attribute back`);
    symb[name] = null;
    assert.equal(symb.hasAttribute(name), false, `${name} = null must remove the attribute`);
    assert.equal(symb[name], '', `${name} reads as an empty string when unset`);
  }

  const shorthand = new (dom.registry.get('act-ax'))();
  for (const name of ['x', 'n', 't', 'm', 'top', 'ur', 'prefix']) {
    shorthand[name] = 'u';
    assert.equal(shorthand.getAttribute(name), 'u', `${name} did not write its attribute`);
  }

  const preced = new (dom.registry.get('act-preced'))();
  preced.num = '2';
  preced.pos = 'bottom';
  assert.equal(preced.num, '2');
  assert.equal(preced.pos, 'bottom');
  assert.equal(new (dom.registry.get('act-preced'))().pos, 'top', 'pos defaults to top');

  const twolet = new (dom.registry.get('act-twolet'))();
  twolet.first = 'I';
  twolet.second = 'a';
  twolet.accent = 'bar';
  assert.equal(twolet.first, 'I');
  assert.equal(twolet.second, 'a');
  assert.equal(twolet.accent, 'bar');
});

test('D3: every typed boolean property is an attribute', () => {
  const el = new (dom.registry.get('act-ax'))();
  for (const name of ['due', 'continuous', 'paidup', 'ring']) {
    el[name] = true;
    assert.equal(el.hasAttribute(name), true, `${name} = true must set the attribute`);
    assert.equal(el[name], true);
    el[name] = false;
    assert.equal(el.hasAttribute(name), false, `${name} = false must remove it`);
  }
});

test('D3: a property and the attribute give the same markup', () => {
  const byAttribute = mount(dom.registry.get('act-symb'), {
    principal: 'A',
    ll: 't',
    lr: 'x',
    accent: 'bar',
  });
  const byProperty = new (dom.registry.get('act-symb'))();
  byProperty.principal = 'A';
  byProperty.ll = 't';
  byProperty.lr = 'x';
  byProperty.accent = 'bar';
  byProperty.connectedCallback();
  assert.equal(byProperty.shadowRoot.innerHTML, byAttribute.shadowRoot.innerHTML);
});

test('D3: a property set before the element upgraded still lands', () => {
  const el = new (dom.registry.get('act-symb'))();
  // What the browser leaves behind when the attribute accessor did not exist
  // yet: an own property on the instance, shadowing the prototype's accessor.
  Object.defineProperty(el, 'ul', { value: 't', writable: true, configurable: true, enumerable: true });
  el.connectedCallback();
  assert.equal(el.getAttribute('ul'), 't', 'the upgrade has to move the value to the attribute');
  assert.equal(Object.hasOwn(el, 'ul'), false, 'and take the shadowing property away');
  assert.match(el.shadowRoot.innerHTML, /class="script ul" part="ul">t</);
});

test('D3: the accent precedence is due < continuous < paidup < ring', () => {
  const accentOf = (attributes) => {
    const el = mount(dom.registry.get('act-annuity'), { x: 'x', ...attributes });
    const match = el.shadowRoot.innerHTML.match(/class="accent-(due|bar|tilde|ring)( cap)?"/);
    return match ? `accent-${match[1]}` : '';
  };
  assert.equal(accentOf({}), '');
  assert.equal(accentOf({ due: '' }), 'accent-due');
  assert.equal(accentOf({ due: '', continuous: '' }), 'accent-bar');
  assert.equal(accentOf({ due: '', continuous: '', paidup: '' }), 'accent-tilde');
  assert.equal(accentOf({ due: '', continuous: '', paidup: '', ring: '' }), 'accent-ring');
  assert.equal(accentOf({ ring: '' }), 'accent-ring');
});

test('D4: a reconnected <act-math> observes its text again', () => {
  const el = mount(dom.registry.get('act-math'));
  el.textContent = '\\ax{x}';
  el.connectedCallback();
  assert.match(el.shadowRoot.innerHTML, /<span class="principal" part="principal">/);

  el.disconnectedCallback();
  assert.equal(el._observer.observing, false, 'a disconnected element stops observing');
  el.textContent = '\\ax{y}';
  el.connectedCallback();
  assert.equal(el._observer.observing, true, 'and a reconnected one has to start again');

  el.textContent = '\\ax{z}';
  el._observer.flush();
  assert.match(el.shadowRoot.innerHTML, /z/, 'the observer has to reach render()');
});

test('D4: 1000 mount/unmount cycles leave no element registered', () => {
  const ctor = dom.registry.get('act-symb');
  // The tests above leave their own elements attached; what matters is that
  // this loop adds none, so measure the growth rather than the absolute.
  const before = elements.liveElementCount();
  for (let i = 0; i < 1000; i += 1) {
    const el = new ctor();
    el.setAttribute('principal', 'A');
    el.connectedCallback();
    el.disconnectedCallback();
  }
  assert.equal(elements.liveElementCount(), before, 'liveElements grew across 1000 cycles');
});

test('H4: a tag another copy defined is left alone with one warning naming both versions', () => {
  dom.clearRegistry();
  const registry = dom.registry;
  const other = class extends Object {};
  other.version = '1.0.0';
  registry.set('act-ax', other);
  const before = dom.warnings.length;
  const defined = elements.defineActuarialSymbols();
  const fresh = dom.warnings.slice(before).filter((line) => line.includes('<act-ax>'));
  assert.equal(fresh.length, 1, 'exactly one warning for the tag that was taken');
  assert.match(fresh[0], /<act-ax>/);
  assert.match(fresh[0], new RegExp(elements.VERSION.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
  assert.match(fresh[0], /1\.0\.0/);
  assert.equal(registry.get('act-ax'), other, 'the other copy keeps the tag');
  assert.equal(defined.includes('act-ax'), false);
  assert.equal(defined.length, 15);
});

test('H3: a prefix moves every tag and leaves the default names alone', () => {
  dom.clearRegistry();
  const defined = elements.defineActuarialSymbols({ prefix: 'ian-' });
  assert.equal(defined.length, 16);
  assert.ok(dom.registry.has('ian-math'));
  assert.ok(dom.registry.has('ian-ax'));
  for (const tag of defined) assert.ok(tag.startsWith('ian-'));
});

test('C1: the nested benefit grid contributes no row clearance of its own', () => {
  // \premium, \reserve and \paidup put the benefit's whole grid inside the
  // parentheses, so that grid's padding would add 0.72em of empty height and
  // open the line spacing in running text. The stylesheet zeroes the nested
  // block padding; the markup itself stays nested, which is why this pins both.
  const styles = readFileSync(new URL('../src/styles.js', import.meta.url), 'utf8');
  assert.match(styles, /\.prefix-wrap \.principal \.grid \{\s*padding-block: 0;/);
  const nested = renderTex('\\premium[t]{\\Ax{x}}');
  assert.equal((nested.match(/class="grid"/g) || []).length, 2, 'the benefit is still its own grid');
  assert.match(nested, /class="prefix-wrap"/);
  assert.equal(renderTex('\\actsymb[t][][P]{A}{x}').includes('class="prefix-wrap"'), true);
});

test('D2: the element owns no markup of its own', () => {
  // The grid string may exist once, in the parser; a second copy in the element
  // is how the two engines drifted.
  assert.equal(source.includes('class="grid" part="grid"'), false);
  assert.equal(source.includes('prefix-cell'), false);
  assert.equal(source.includes('class="freq"'), false);
});
