export function renderTex(input: string): string;

/** The library version, the same string package.json carries. */
export const VERSION: string;

/** The 16 default tag names, without the prefix. */
export const TAGS: readonly string[];

/**
 * Define the components under another prefix, or at a time of your choosing.
 * The package root already defines the `act-` tags; this returns the tags it
 * actually defined, so a page can see which ones other copies owned.
 */
export function defineActuarialSymbols(options?: { prefix?: string }): string[];

export class ActAngl extends HTMLElement {}
export class ActRoof extends HTMLElement {}

export class ActPreced extends HTMLElement {
  pos: 'top' | 'bottom';
  num: string;
}

export class ActTwoLet extends HTMLElement {
  first: string;
  second: string;
  accent: '' | 'bar' | 'due';
}

export class ActSymb extends HTMLElement {
  principal: string;
  ul: string;
  ll: string;
  ur: string;
  lr: string;
  accent: '' | 'due' | 'bar' | 'tilde' | 'ring';
  prefix: string;
}

/**
 * The shorthand elements. They render the same grid as `ActSymb`, but their
 * principal letter comes from the tag and they read only the semantic members
 * below; `principal`, `ul`, `ll`, `lr` and `accent` are deliberately absent,
 * because a shorthand has no way to honour them. Use `<act-symb>` for those.
 */
export class ActShorthand extends HTMLElement {
  x: string;
  n: string;
  t: string;
  m: string;
  top: string;
  ur: string;
  prefix: string;
  due: boolean;
  continuous: boolean;
  paidup: boolean;
  ring: boolean;
}

export class ActMath extends HTMLElement {}

declare global {
  interface HTMLElementTagNameMap {
    'act-angl': ActAngl;
    'act-roof': ActRoof;
    'act-preced': ActPreced;
    'act-twolet': ActTwoLet;
    'act-symb': ActSymb;
    'act-ax': ActShorthand;
    'act-annuity': ActShorthand;
    'act-sx': ActShorthand;
    'act-ex': ActShorthand;
    'act-px': ActShorthand;
    'act-qx': ActShorthand;
    'act-lx': ActShorthand;
    'act-dx': ActShorthand;
    'act-vx': ActShorthand;
    'act-wx': ActShorthand;
    'act-math': ActMath;
  }
}
