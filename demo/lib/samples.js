/* The gallery's cards: the sample compositions the repository publishes beside
   the demo. They live here, as data, because three places need the same list —
   the gallery view that renders them, the thumbnails script that captures one
   image per card, and the test that checks those images. A second copy, or a
   regular expression over the view's source text, would let the three disagree
   about which pages exist and which image belongs to each. */

export const SAMPLES = [
  {
    id: 'showcase',
    title: 'A specimen spread',
    shot: 'gallery/showcase.jpg',
    alt: 'The specimen spread: a title, a lede and a gallery of actuarial notation.',
    href: 'examples/showcase.html',
    path: 'examples/showcase.html',
    tags: ['MathML', 'canvas', 'Mermaid', 'video'],
    blurb:
      'The harder notation in running prose, MathML display arrays around it, a survivorship plot drawn on a canvas, generated figures, two Mermaid diagrams and a five-second clip.',
  },
  {
    id: 'paper',
    title: 'A paper layout',
    shot: 'gallery/paper.jpg',
    alt: 'A justified paper with numbered sections and equations in the page notation.',
    href: 'examples/actuarial-paper.html',
    path: 'examples/actuarial-paper.html',
    tags: ['MathML', 'd3', 'print'],
    blurb:
      'A justified measure, five numbered equations in native MathML, an aligned derivation, and tables of the manual’s own symbols, drawn by the component.',
  },
  {
    id: 'katex',
    title: 'Two engines and the boundary',
    shot: 'gallery/katex.jpg',
    alt: 'KaTeX and MathJax on general mathematics, with the notation in native MathML.',
    href: 'examples/katex-mathjax.html',
    path: 'examples/katex-mathjax.html',
    tags: ['KaTeX', 'MathJax', 'MathML'],
    blurb:
      'General mathematics in KaTeX and in MathJax, and the notation in native MathML beside them, so the boundary between a maths engine and a symbol is visible.',
  },
  {
    id: 'report',
    title: 'A valuation report',
    shot: 'gallery/report.jpg',
    alt: 'A valuation report masthead and a summary paragraph full of inline symbols.',
    href: 'examples/report.html',
    path: 'examples/report.html',
    tags: ['prose', 'tables'],
    blurb:
      'A fictional insurer’s report: every construct the library supports set as prose, so each symbol has to survive a real sentence.',
  },
  {
    id: 'kitchen',
    title: 'The kitchen sink',
    shot: 'gallery/kitchen.jpg',
    alt: 'One page listing insurance, annuities, premiums and monospace parity rows.',
    href: 'examples/kitchen-sink.html',
    path: 'examples/kitchen-sink.html',
    tags: ['every macro', 'monospace'],
    blurb:
      'One short page holding a representative of every macro family, including the monospace parity rows, for a quick visual sweep.',
  },
];
