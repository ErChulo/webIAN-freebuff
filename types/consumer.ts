/* C2: the shorthand type must not promise members the shorthand cannot honour.
   The three `@ts-expect-error` lines are the gate: if `principal`, `ul` or
   `accent` came back to `ActShorthand`, the suppression would be unused and
   `tsc` would fail. `npm run test:types` compiles this file with `strict`. */
import type { ActShorthand, ActSymb } from '../index';

const ax = document.createElement('act-ax');
ax.x = 'x';
ax.n = '5';
ax.due = true;

// @ts-expect-error a shorthand's principal letter comes from the tag
ax.principal = 'Q';
// @ts-expect-error a shorthand has no upper-left corner
ax.ul = '2';
// @ts-expect-error a shorthand has no accent member; use due/continuous/paidup/ring
ax.accent = 'bar';

const symb = document.createElement('act-symb');
symb.principal = 'A';
symb.ul = '2';
symb.accent = 'bar';

const shorthand: ActShorthand = ax;
const symbol: ActSymb = symb;
void shorthand;
void symbol;
