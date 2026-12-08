const raw = String.raw;

/**
 * Everything the documentation and the cheat sheet render. Samples are real
 * macro strings, compiled at run time by the library's own parser, so the
 * reference can never drift from the implementation.
 */

export const macroGroups = [
  {
    id: 'core',
    title: 'Core commands and angles',
    blurb:
      'The primitives every shortcut compiles down to: the four-corner grid, two-letter symbols and actuarial angles.',
    rows: [
      {
        name: raw`\actsymb`,
        syntax: raw`\actsymb[ll][ul][prefix]{sym}{lr}[ur]`,
        sample: raw`\actsymb[1][t]{q}{\firsttop{x}\secondbottom{y}}`,
        description: 'General four-corner actuarial symbol with an optional outer prefix.',
      },
      {
        name: raw`\twoletsymb`,
        syntax: raw`\twoletsymb[kern]{sym1}{sym2}`,
        sample: raw`\twoletsymb{I}{a}`,
        description: 'Parenthesised two-letter symbol with tightened kerning between the letters.',
      },
      {
        name: raw`\angl`,
        syntax: raw`\angl{dur}`,
        sample: raw`\angl{n}`,
        description: 'Actuarial angle drawn around the duration.',
      },
      {
        name: raw`\actuarialangle`,
        syntax: raw`\actuarialangle{dur}`,
        sample: raw`\actuarialangle{n}`,
        description: 'Alias for \\angl.',
      },
      {
        name: raw`\angln`,
        syntax: raw`\angln`,
        sample: raw`\angln`,
        description: 'Shorthand for \\angl{n}.',
      },
      {
        name: raw`\anglr`,
        syntax: raw`\anglr`,
        sample: raw`\anglr`,
        description: 'Shorthand for \\angl{r}.',
      },
      {
        name: raw`\anglk`,
        syntax: raw`\anglk`,
        sample: raw`\anglk`,
        description: 'Shorthand for \\angl{k}.',
      },
    ],
  },
  {
    id: 'joint',
    title: 'Joint-life status and precedence',
    blurb:
      'Statuses made of several lives. The roof and the overline are drawn with borders, so they follow the text colour in both themes.',
    rows: [
      {
        name: raw`\overanglebracket`,
        syntax: raw`\overanglebracket{status}`,
        sample: raw`\overanglebracket{xy}`,
        description: 'Rule with splayed legs over a joint status.',
      },
      {
        name: raw`\group`,
        syntax: raw`\group{status}`,
        sample: raw`\group{xy}`,
        description: 'Alias for \\overanglebracket.',
      },
      {
        name: raw`\joint`,
        syntax: raw`\joint{status}`,
        sample: raw`\joint{xy}`,
        description: 'Top overline bar over a joint status.',
      },
      {
        name: raw`\nthtop`,
        syntax: raw`\nthtop[len]{num}{status}`,
        sample: raw`\nthtop[0.6em]{2}{y}`,
        description: 'Places the precedence number directly above the status.',
      },
      {
        name: raw`\nthbottom`,
        syntax: raw`\nthbottom[len]{num}{status}`,
        sample: raw`\nthbottom{2}{y}`,
        description: 'Places the precedence number directly below the status.',
      },
      {
        name: raw`\firsttop`,
        syntax: raw`\firsttop{status}`,
        sample: raw`\firsttop{x}`,
        description: 'Places 1 above the status.',
      },
      {
        name: raw`\secondtop`,
        syntax: raw`\secondtop{status}`,
        sample: raw`\secondtop{x}`,
        description: 'Places 2 above the status.',
      },
      {
        name: raw`\thirdtop`,
        syntax: raw`\thirdtop{status}`,
        sample: raw`\thirdtop{x}`,
        description: 'Places 3 above the status.',
      },
      {
        name: raw`\firstbottom`,
        syntax: raw`\firstbottom{status}`,
        sample: raw`\firstbottom{y}`,
        description: 'Places 1 below the status.',
      },
      {
        name: raw`\secondbottom`,
        syntax: raw`\secondbottom{status}`,
        sample: raw`\secondbottom{y}`,
        description: 'Places 2 below the status.',
      },
      {
        name: raw`\thirdbottom`,
        syntax: raw`\thirdbottom{status}`,
        sample: raw`\thirdbottom{y}`,
        description: 'Places 3 below the status.',
      },
      {
        name: raw`\term`,
        syntax: raw`\term{x}{n}`,
        sample: raw`\term{x}{n}`,
        description: 'Term status: 1 over x, a colon, then the actuarial angle of n.',
      },
      {
        name: raw`\termxn`,
        syntax: raw`\termxn`,
        sample: raw`\termxn`,
        description: 'Shorthand for \\term{x}{n}.',
      },
      {
        name: raw`\pureendow`,
        syntax: raw`\pureendow{x}{n}`,
        sample: raw`\pureendow{x}{n}`,
        description: 'Pure endowment status: x, a colon, then 1 over the angle of n.',
      },
      {
        name: raw`\pureendowxn`,
        syntax: raw`\pureendowxn`,
        sample: raw`\pureendowxn`,
        description: 'Shorthand for \\pureendow{x}{n}.',
      },
      {
        name: raw`\endow`,
        syntax: raw`\endow{x}{n}`,
        sample: raw`\endow{x}{n}`,
        description: 'Endowment status: x followed by the actuarial angle of n.',
      },
      {
        name: raw`\endowxn`,
        syntax: raw`\endowxn`,
        sample: raw`\endowxn`,
        description: 'Shorthand for \\endow{x}{n}.',
      },
    ],
  },
  {
    id: 'contingencies',
    title: 'Standard life contingencies',
    blurb:
      'All shortcuts accept [ll][ul]{lr}[ur]. A single star adds the continuous bar, a double star makes an annuity due.',
    rows: [
      {
        name: raw`\lx`,
        syntax: raw`\lx[ll][ul]{lr}[ur]`,
        sample: raw`\lx{x}`,
        description: 'Life-table survivorship function l.',
      },
      {
        name: raw`\Lx`,
        syntax: raw`\Lx[ll][ul]{lr}[ur]`,
        sample: raw`\Lx{x}`,
        description: 'Life-table person-years function L.',
      },
      {
        name: raw`\dx`,
        syntax: raw`\dx[ll][ul]{lr}[ur]`,
        sample: raw`\dx{x}`,
        description: 'Life-table decrement d.',
      },
      {
        name: raw`\Dx`,
        syntax: raw`\Dx[ll][ul]{lr}[ur]`,
        sample: raw`\Dx{x}`,
        description: 'Commutation function D.',
      },
      {
        name: raw`\px`,
        syntax: raw`\px[ll][ul]{lr}[ur]`,
        sample: raw`\px[t]{x}`,
        description: 'Survival probability p.',
      },
      {
        name: raw`\qx`,
        syntax: raw`\qx[ll][ul]{lr}[ur]`,
        sample: raw`\qx{x}`,
        description: 'Mortality probability q.',
      },
      {
        name: raw`\Ax`,
        syntax: raw`\Ax*[ll][ul]{lr}[ur]`,
        sample: raw`\Ax{x:\angln}`,
        description: 'Life insurance present value A. \\Ax* adds the continuous bar.',
      },
      {
        name: raw`\Ex`,
        syntax: raw`\Ex*[ll][ul]{lr}[ur]`,
        sample: raw`\Ex{x:\angln}`,
        description: 'Pure endowment factor E. \\Ex* adds the continuous bar.',
      },
      {
        name: raw`\ax`,
        syntax: raw`\ax**[ll][ul]{lr}[ur]`,
        sample: raw`\ax**{x:\angln}`,
        description: 'Life annuity present value a. \\ax* is continuous, \\ax** is due.',
      },
      {
        name: raw`\sx`,
        syntax: raw`\sx**[ll][ul]{lr}[ur]`,
        sample: raw`\sx**{x:\angln}`,
        description: 'Accumulated annuity value s. \\sx* is continuous, \\sx** is due.',
      },
      {
        name: raw`\aringx`,
        syntax: raw`\aringx[ll][ul]{lr}[ur]`,
        sample: raw`\aringx{x}`,
        description: 'Complete annuity a with a ring accent.',
      },
      {
        name: raw`\eringx`,
        syntax: raw`\eringx[ll][ul]{lr}[ur]`,
        sample: raw`\eringx{x}`,
        description: 'Complete expectation of life e with a ring accent.',
      },
      {
        name: raw`\Px`,
        syntax: raw`\Px[ll][ul]{lr}[ur]`,
        sample: raw`\Px{x}`,
        description: 'Direct P grid shortcut.',
      },
      {
        name: raw`\Vx`,
        syntax: raw`\Vx[ll][ul]{lr}[ur]`,
        sample: raw`\Vx{t}`,
        description: 'Direct V grid shortcut.',
      },
      {
        name: raw`\Wx`,
        syntax: raw`\Wx[ll][ul]{lr}[ur]`,
        sample: raw`\Wx{x}`,
        description: 'Direct W grid shortcut.',
      },
    ],
  },
  {
    id: 'twoletter',
    title: 'Increasing and decreasing symbols',
    blurb:
      'The two-letter symbols keep their parentheses and take the same optional slots as the single-letter shortcuts.',
    rows: [
      {
        name: raw`\IA`,
        syntax: raw`\IA*[ll][ul]{lr}[ur]`,
        sample: raw`\IA{x:\angln}`,
        description: 'Increasing life insurance (IA). \\IA* adds the continuous bar.',
      },
      {
        name: raw`\DA`,
        syntax: raw`\DA*[ll][ul]{lr}[ur]`,
        sample: raw`\DA*{x:\angln}`,
        description: 'Decreasing life insurance (DA), continuous with the star.',
      },
      {
        name: raw`\Ia`,
        syntax: raw`\Ia**[ll][ul]{lr}[ur]`,
        sample: raw`\Ia**{x:\angln}`,
        description: 'Increasing life annuity (Ia). \\Ia* is continuous, \\Ia** is due.',
      },
      {
        name: raw`\Is`,
        syntax: raw`\Is**[ll][ul]{lr}[ur]`,
        sample: raw`\Is**{x:\angln}`,
        description: 'Increasing accumulated annuity (Is).',
      },
      {
        name: raw`\Da`,
        syntax: raw`\Da**[ll][ul]{lr}[ur]`,
        sample: raw`\Da{x:\angln}`,
        description: 'Decreasing life annuity (Da).',
      },
      {
        name: raw`\Ds`,
        syntax: raw`\Ds**[ll][ul]{lr}[ur]`,
        sample: raw`\Ds{x:\angln}`,
        description: 'Decreasing accumulated annuity (Ds).',
      },
    ],
  },
  {
    id: 'premiums',
    title: 'Premiums, reserves and paid-up benefits',
    blurb:
      'The prefix letter stands outside the parentheses around the benefit it is calculated for.',
    rows: [
      {
        name: raw`\premium`,
        syntax: raw`\premium*[ll][ul]{benefit}[ur]`,
        sample: raw`\premium[t]{\Ax{\endowxn}}`,
        description: 'Net or gross premium for a benefit. The star adds a continuous bar.',
      },
      {
        name: raw`\reserve`,
        syntax: raw`\reserve*[ll][ul]{benefit}[ur]`,
        sample: raw`\reserve*[t]{\Ax{x}}`,
        description: 'Benefit reserve for a benefit. The star adds a continuous bar.',
      },
      {
        name: raw`\paidup`,
        syntax: raw`\paidup*[ll][ul]{benefit}[ur]`,
        sample: raw`\paidup{\Ax{\angln}}`,
        description: 'Paid-up insurance benefit for a benefit.',
      },
    ],
  },
];

export const coreElements = [
  {
    tag: 'act-math',
    summary:
      'Compiles a macro string on the client. It re-renders through a MutationObserver when its text content changes.',
    attributes: [],
    demoKind: 'macro',
    demo: raw`\Ax{\termxn} + \Ax{\pureendowxn} = \Ax{\endowxn}`,
  },
  {
    tag: 'act-symb',
    summary: 'The four-corner script grid behind every other element.',
    attributes: [
      { name: 'principal', type: 'string', fallback: '""', description: 'Central symbol, for example A, a, V.' },
      { name: 'ul', type: 'string', fallback: '""', description: 'Upper-left script: deferral or precedence.' },
      { name: 'll', type: 'string', fallback: '""', description: 'Lower-left script: duration or deferred period.' },
      { name: 'ur', type: 'string', fallback: '""', description: 'Upper-right script: payment frequency such as (m).' },
      { name: 'lr', type: 'string', fallback: '""', description: 'Lower-right script: status, or the angle of the term.' },
      { name: 'accent', type: "'due' | 'bar' | 'tilde' | 'ring'", fallback: '""', description: 'Diacritic above the principal symbol.' },
      { name: 'prefix', type: 'string', fallback: '""', description: 'Outer prefix such as P, V or W.' },
    ],
    demoKind: 'html',
    demo: '<act-symb principal="A" ll="t" lr="x:\\angln" ur="(m)" accent="bar"></act-symb>',
  },
  {
    tag: 'act-angl',
    summary: 'Actuarial angle around its content, drawn with pixel-snapped borders.',
    attributes: [],
    demoKind: 'html',
    demo: '<act-angl>n</act-angl>',
  },
  {
    tag: 'act-roof',
    summary: 'Splayed roof over a joint-life status.',
    attributes: [],
    demoKind: 'html',
    demo: '<act-roof>xy</act-roof>',
  },
  {
    tag: 'act-preced',
    summary: 'Stacks a precedence number above or below a life status.',
    attributes: [
      { name: 'pos', type: "'top' | 'bottom'", fallback: "'top'", description: 'Which side the number sits on.' },
      { name: 'num', type: 'string', fallback: '""', description: 'Precedence number or symbol.' },
    ],
    demoKind: 'html',
    demo: '<act-preced pos="top" num="1">x</act-preced><act-preced pos="bottom" num="2">y</act-preced>',
  },
  {
    tag: 'act-twolet',
    summary: 'Parenthesised two-letter symbol with optical kerning between the letters.',
    attributes: [
      { name: 'first', type: 'string', fallback: "'I'", description: 'First letter, for example I or D.' },
      { name: 'second', type: 'string', fallback: "'A'", description: 'Second letter, for example A, a or s.' },
      { name: 'accent', type: "'' | 'bar' | 'due'", fallback: '""', description: 'Accent applied to the second letter.' },
    ],
    demoKind: 'html',
    demo: '<act-twolet first="I" second="a" accent="due"></act-twolet>',
  },
];

export const shorthandTags = [
  { tag: 'act-ax', principal: 'A', meaning: 'Life insurance present value.', demo: '<act-ax x="x" n="n"></act-ax>' },
  {
    tag: 'act-annuity',
    principal: 'a',
    meaning: 'Life annuity present value.',
    demo: '<act-annuity x="x" n="n" due ur="(12)"></act-annuity>',
  },
  { tag: 'act-sx', principal: 's', meaning: 'Accumulated annuity value.', demo: '<act-sx x="x" n="n"></act-sx>' },
  { tag: 'act-ex', principal: 'E', meaning: 'Pure endowment factor.', demo: '<act-ex x="x" n="n"></act-ex>' },
  { tag: 'act-px', principal: 'p', meaning: 'Survival probability.', demo: '<act-px x="x" t="t"></act-px>' },
  { tag: 'act-qx', principal: 'q', meaning: 'Mortality probability.', demo: '<act-qx x="x" t="t"></act-qx>' },
  { tag: 'act-lx', principal: 'l', meaning: 'Lives surviving to age x.', demo: '<act-lx x="x"></act-lx>' },
  { tag: 'act-dx', principal: 'd', meaning: 'Deaths between x and x + 1.', demo: '<act-dx x="x"></act-dx>' },
  { tag: 'act-vx', principal: 'V', meaning: 'Benefit reserve.', demo: '<act-vx x="x" t="t"></act-vx>' },
  { tag: 'act-wx', principal: 'W', meaning: 'Paid-up insurance benefit.', demo: '<act-wx x="x"></act-wx>' },
];

export const shorthandAttrs = [
  { name: 'x', type: 'string', description: 'Age or life status, placed in the lower right.' },
  { name: 'n', type: 'string', description: 'Term, wrapped in an actuarial angle in the lower right.' },
  { name: 't', type: 'string', description: 'Duration or time parameter, placed in the lower left.' },
  { name: 'm', type: 'string', description: 'Deferral period, used in the lower left when t is absent.' },
  { name: 'top', type: 'string', description: 'Upper-left script.' },
  { name: 'ur', type: 'string', description: 'Upper-right script, for example (12).' },
  { name: 'prefix', type: 'string', description: 'Outer prefix such as P, V or W.' },
  { name: 'due', type: 'boolean', description: 'Adds the diaeresis for an annuity due.' },
  { name: 'continuous', type: 'boolean', description: 'Adds the overbar for continuous payment.' },
  { name: 'paidup', type: 'boolean', description: 'Adds the tilde for a paid-up benefit.' },
  { name: 'ring', type: 'boolean', description: 'Adds the ring for a complete function.' },
];

export const cssVariables = [
  { name: '--act-script-scale', fallback: '0.68', description: 'Font scale of corner scripts relative to the principal symbol. The status is scaled once, as a unit.' },
  { name: '--act-freq-scale', fallback: '0.85', description: 'Font scale of the payment-frequency mark (m), relative to the upper script that holds it.' },
  { name: '--act-preced-scale', fallback: '0.75', description: 'Font scale of a precedence number relative to the status it sits on.' },
  { name: '--act-script-gap', fallback: '0.04em', description: 'Horizontal padding between scripts and the principal character.' },
  { name: '--act-script-rise', fallback: '0.36', description: "Baseline of the upper scripts, in em above the principal's baseline." },
  { name: '--act-status-drop', fallback: '0.15', description: "Baseline of the lower scripts, in em below the principal's baseline." },
  { name: '--act-lower-tuck', fallback: '0.55em', description: "Gap below the wrap for a precedence number under a status, in the index's own font size. The element measures the status and sets 0.17em for a letter without a descender and 0.55em for one with, and adds the angle's stroke tail where that reaches below the letters." },
  { name: '--act-lower-tuck-aligned', fallback: '0.41em', description: "The one gap a starred precedence number and a run of two or more lower numbers bottom-align at, in the index's own font size, so a row of indices stays level whatever the status above descends. The starred form is marked with a class and needs no :has(); a plain run is found with :has(), so a browser without it falls back to the per-status stagger." },
  { name: '--act-row-offset', fallback: '0.36em', description: 'Vertical clearance above and below the symbol for the corner scripts.' },
  { name: '--act-stroke', fallback: 'max(1px, 0.065em)', description: 'Stroke thickness for angles, roofs, overlines and bars.' },
  { name: '--act-angle-tail', fallback: '0.26em', description: "How far the angle's right stroke hangs below the enclosed baseline, in the angle's own (script) font size. The rules that draw the stroke and the element both read it, so the drawn foot and the tuck of a number under it cannot part." },
  { name: '--act-roof-reserve', fallback: 'calc(0.34ex + 0.5 * var(--act-stroke))', description: "How far inside its box a joint-status roof draws its rule and legs, in the roof's own em. A leg rotated 20.6° about its top centre puts its foot about h·sin 20.6° + half a stroke outside its anchor; the roof reserves that as padding on both sides and insets the rule and legs by it, so the drawn bar keeps the PDF's margins and the foot stays inside the box." },
  { name: '--act-xh', fallback: '1ex', description: 'x-height of the host face. Measured from the font actually used unless you set it; the angle rule, roofs, tildes, bars and annuity dots hang off it.' },
  { name: '--act-cap', fallback: '0.72em', description: 'Cap height of the host face, measured the same way and overridable the same way: bars and roofs over a capital ride it.' },
  { name: '--act-asc', fallback: '0.73em', description: 'Ascender ink height (k, d, b), measured the same way: a rule over an ascender clears it instead of cutting through it.' },
  { name: '--act-twolet-kern', fallback: '-0.07em', description: 'Kerning between the letters of a two-letter symbol.' },
  { name: '--act-life-script-font', fallback: '"Act Life Script", "Latin Modern Math", …', description: 'Font stack for the life-table script letters, led by the bundled three-glyph WOFF2 subset so they draw on a machine with no math face; set the whole value on a symbol to choose your own.' },
];

export const shadowParts = [
  { name: 'grid', description: 'The container that holds the principal symbol and its corner scripts.' },
  { name: 'principal', description: 'The central principal symbol cell.' },
  { name: 'ul', description: 'Upper-left script cell.' },
  { name: 'll', description: 'Lower-left script cell.' },
  { name: 'ur', description: 'Upper-right script cell.' },
  { name: 'lr', description: 'Lower-right script cell.' },
];

/** Flat list used by the cheat-sheet search. */
export const macroIndex = macroGroups.flatMap((group) =>
  group.rows.map((row) => ({ ...row, group: group.title })),
);
