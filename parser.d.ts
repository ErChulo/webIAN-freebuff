/**
 * The DOM-free half of `actuarial-symbols`: macro strings in, shadow-root HTML
 * out. No custom elements, no font registration, no `document` — this module
 * runs under Node and in a worker as it does in a page.
 */

/** Escape text for HTML element content and for either quote style. */
export function escapeHtml(input: unknown): string;

/** Render the actuarial macro set to the markup the components use. */
export function renderTex(input: string): string;

/** The model both renderers share: every value is already-rendered HTML. */
export interface SymbolModel {
  /** Outer prefix letter, e.g. `P`, `V`, `W`. */
  prefix?: string;
  /** Upper-left corner (raw macro source, rendered here). */
  ul?: string;
  /** Lower-left corner (raw macro source, rendered here). */
  ll?: string;
  /** Principal cell (already-rendered HTML). */
  principal?: string;
  /** Upper-right corner (raw macro source, rendered here). */
  ur?: string;
  /** Lower-right corner (raw macro source, rendered here). */
  lr?: string;
  /** Accent over the principal (or over the prefix when there is one). */
  accent?: '' | 'due' | 'bar' | 'tilde' | 'ring';
  /** Force the cap-height mark. Derived from `capGlyph` when omitted. */
  accentCap?: boolean;
  /** Plain glyph whose height decides the mark: the prefix, else principal. */
  capGlyph?: string;
}

/** The four-corner grid, the one renderer every macro and every element uses. */
export function renderSymbol(model: SymbolModel, depth?: number): string;

/** The two-letter pair: `(IA)`, `(I^{}(m)A)`, `(Ia)` with its tighter kern. */
export interface TwoLetModel {
  /** First letter (already-rendered HTML). */
  first?: string;
  /** Second letter (already-rendered HTML). */
  second?: string;
  /** Plain first glyph, for the accent mark's height. */
  firstGlyph?: string;
  /** Plain second glyph, for the accent mark's height. */
  secondGlyph?: string;
  firstAccent?: '' | 'bar' | 'due';
  secondAccent?: '' | 'bar' | 'due';
  /** Raw `(m)` index set on the first letter. */
  firstSup?: string;
  /** The annuity pair's half-kern, `.tight`. */
  tight?: boolean;
}

export function renderTwoLet(model: TwoLetModel, depth?: number): string;
