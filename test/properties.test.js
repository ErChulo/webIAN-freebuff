import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { installDom } from './dom-stub.js';

const dom = installDom();
const elements = await import('../src/auto.js');

/* C2: "reflected" is not the same as "has an effect". A shorthand used to
   inherit ActSymb's `principal`, `ul`, `ll`, `lr` and `accent` accessors, which
   wrote attributes its getConfig() never read, so the typed API accepted values
   and silently ignored them. This test reads the declarations out of
   index.d.ts, maps each class to its tags, and requires every declared member
   to change the rendered markup.

   A member with no probe value below fails the suite: a new typed property has
   to state how it is meant to show. */
const types = readFileSync(new URL('../index.d.ts', import.meta.url), 'utf8');

const PROBE = {
  principal: 'Q',
  ul: '2',
  ll: 't',
  ur: '(m)',
  lr: 'y',
  accent: 'due',
  prefix: 'P',
  x: 'y',
  n: '5',
  t: 'u',
  m: '7',
  top: 'r',
  due: true,
  continuous: true,
  paidup: true,
  ring: true,
  pos: 'bottom',
  num: '2',
  first: 'J',
  second: 'B',
};

function declaredMembers() {
  const out = new Map();
  for (const block of types.matchAll(/export class (\w+)(?: extends \w+)? \{([\s\S]*?)\n\}/g)) {
    const members = [...block[2].matchAll(/^ {2}(\w+)[?]?:/gm)].map((match) => match[1]);
    out.set(block[1], members);
  }
  return out;
}

const tagClasses = new Map(
  [...types.matchAll(/'([a-z]+-[a-z]+)': (\w+),/g)].map((match) => [match[1], match[2]])
);

const members = declaredMembers();

for (const [tag, className] of tagClasses) {
  const declared = members.get(className);
  assert.ok(declared, `${className} for <${tag}> is not declared in index.d.ts`);

  test(`C2: every member index.d.ts declares for <${tag}> changes the rendering`, () => {
    const ctor = dom.registry.get(tag);
    assert.ok(ctor, `<${tag}> is not defined`);

    for (const name of declared) {
      assert.ok(
        Object.hasOwn(PROBE, name),
        `<${tag}> declares ${name}, and this test has no probe value for it: state how it is meant to show`
      );
      const el = new ctor();
      if (tag === 'act-math') {
        el.textContent = '\\ax{x}';
      }
      el.connectedCallback();
      const before = el.shadowRoot.innerHTML;
      el[name] = PROBE[name];
      el.render();
      assert.notEqual(
        el.shadowRoot.innerHTML,
        before,
        `<${tag}>.${name} = ${JSON.stringify(PROBE[name])} changed nothing in the shadow root`
      );
    }
  });
}

test('C2: a shorthand has no principal-cell members at runtime either', () => {
  const ax = new (dom.registry.get('act-ax'))();
  const proto = Object.getPrototypeOf(ax);
  for (const name of ['principal', 'ul', 'll', 'lr', 'accent']) {
    assert.equal(
      Object.getOwnPropertyDescriptor(proto, name),
      undefined,
      `<act-ax> still inherits ${name}`
    );
    assert.equal(ax[name], undefined, `<act-ax>.${name} must not exist`);
  }
  const symb = new (dom.registry.get('act-symb'))();
  symb.principal = 'A';
  assert.equal(symb.principal, 'A', 'ActSymb keeps its own members');
});

void elements;
