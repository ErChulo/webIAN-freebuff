const raw = String.raw;

/**
 * Worked examples. Each `code` is exactly what an author would place inside
 * <act-math>, one notation per line.
 */
export const examples = [
  {
    id: 'endowment',
    title: 'Endowment identity',
    note: 'Term insurance plus a pure endowment equals an endowment.',
    code: raw`\Ax{\termxn} + \Ax{\pureendowxn} = \Ax{\endowxn}`,
  },
  {
    id: 'insurance',
    title: 'Continuous joint insurance',
    note: 'A star adds the continuous bar; \group draws the joint-status roof.',
    code: raw`\Ax*{\group{xy}:\angln}`,
  },
  {
    id: 'annuities',
    title: 'Annuity variants',
    note: 'Star is continuous, double star is annuity-due, \aringx is complete.',
    code: raw`\ax**{x:\angln}   \ax*{x:\angln}   \aringx{x}`,
  },
  {
    id: 'increasing',
    title: 'Increasing and decreasing',
    note: 'Two-letter shortcuts keep the deferred period in the lower left.',
    code: raw`\IA{x:\angln}   \DA*{x:\angln}   \Ia**{x:\angln}   \Da{x:\angln}`,
  },
  {
    id: 'premiums',
    title: 'Premiums, reserves and paid-up',
    note: 'The prefix letter wraps the benefit it is calculated for.',
    code: raw`\premium[t]{\Ax{\endowxn}}   \reserve*[t]{\Ax{x}}   \paidup{\Ax{\angln}}`,
  },
  {
    id: 'life-table',
    title: 'Life-table functions',
    note: 'Lower-left is duration, the braced argument is the life status.',
    code: raw`\lx{x}   \dx{x}   \px[t]{x}   \qx{x}   \eringx{x}`,
  },
  {
    id: 'joint',
    title: 'Joint statuses',
    note: 'Use \joint for an overline and \group for a roof.',
    code: raw`\ax{\joint{xy}}   \ax{\group{xy}:\angln}   \qx{\group{xy}}`,
  },
  {
    id: 'precedence',
    title: 'Precedence numbers',
    note: 'Numbers stack above or below the life that fails.',
    code: raw`\qx{\firsttop{x}\secondbottom{y}}`,
  },
  {
    id: 'symbols',
    title: 'The raw four-corner grid',
    note: 'Every shortcut compiles to \actsymb with ll, ul, sym, lr and ur slots.',
    code: raw`\actsymb[1][t]{q}{\firsttop{x}\secondbottom{y}}   \actsymb[n][2]{A}{\joint{xy}}[(m)]`,
  },
  {
    id: 'twolets',
    title: 'Two-letter symbols',
    note: '\twoletsymb takes the letters directly and tightens the kerning.',
    code: raw`\twoletsymb{I}{A}   \twoletsymb{D}{a}   \IA{x:\angln}`,
  },
  {
    id: 'angles',
    title: 'Actuarial angles',
    note: 'The angle is drawn with borders, so it inherits the current colour.',
    code: raw`\angl{n}   \angln   \anglr   \anglk`,
  },
  {
    id: 'statuses',
    title: 'Term, pure endowment, endowment',
    note: 'The spelled-out forms take the age and the term separately.',
    code: raw`\Ax{\term{x}{n}}   \Ax{\pureendow{x}{n}}   \ax**{\endow{x}{n}}`,
  },
];

export const defaultExampleId = 'endowment';

export function findExample(id) {
  return examples.find((example) => example.id === id) ?? null;
}
