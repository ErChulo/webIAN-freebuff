/* The entry the package root ships: the elements and the default tag names.

   Registration lives here rather than in actuarial-symbols.js so that
   `actuarial-symbols/define` can offer the classes and the define function
   without defining the 16 default tags behind the caller's back. */
import { defineActuarialSymbols } from './actuarial-symbols.js';

export * from './actuarial-symbols.js';

defineActuarialSymbols();
