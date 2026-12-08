/* The gallery: the sample compositions the repository publishes beside the demo.
   Each card opens the built page on GitHub Pages, because a sample lives outside
   the demo's own root — it is one HTML file in `examples/` that imports the
   bundle from `dist/`, so it is served from the site root, not from this app. */

const SITE = 'https://erchulo.github.io/webIAN-freebuff';

const SAMPLES = [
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

function card(sample) {
  return `
    <li class="gal-item">
      <a class="gal-card" href="${SITE}/${sample.href}" rel="noreferrer">
        <img class="gal-shot" src="${sample.shot}" alt="${sample.alt}" width="640" height="400" loading="lazy" />
        <span class="gal-body">
          <span class="gal-title">${sample.title}</span>
          <span class="gal-blurb">${sample.blurb}</span>
          <span class="gal-tags">${sample.tags.map((tag) => `<span class="gal-tag">${tag}</span>`).join('')}</span>
          <span class="gal-path">${sample.path}</span>
        </span>
      </a>
    </li>
  `;
}

export function mountGallery(root) {
  root.innerHTML = `
    <div class="gallery">
      <header class="gal-head">
        <p class="gal-kicker">Sample compositions</p>
        <h1>Gallery</h1>
        <p class="gal-lead">
          Five pages built from the library, published with this site. Each one is a single HTML file
          in <code>examples/</code> that imports the bundle from <code>dist/</code>, so what opens is
          exactly what the repository holds — no build step of its own.
        </p>
      </header>

      <ul class="gal-grid">
        ${SAMPLES.map(card).join('')}
      </ul>

      <p class="gal-foot">
        The same pages are linked from the README, and every one of them is also a file you can read:
        <code>examples/showcase.html</code> is the specimen spread, and its media sits in
        <code>examples/media/</code>.
      </p>
    </div>
  `;

  return {
    show() {
      window.scrollTo(0, 0);
    },
  };
}
