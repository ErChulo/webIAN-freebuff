export function renderTex(input: string): string;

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

export class ActShorthand extends ActSymb {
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
