/* The gallery: the sample compositions the repository publishes beside the demo.
   Each card opens the built page on GitHub Pages, because a sample lives outside
   the demo's own root — it is one HTML file in `examples/` that imports the
   bundle from `dist/`, so it is served from the site root, not from this app.
   The cards themselves are data, in `lib/samples.js`, because the thumbnails
   script and its test need the same list. */

import { SAMPLES } from '../lib/samples.js';

const SITE = 'https://erchulo.github.io/webIAN-freebuff';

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
          Five pages built from the library, published with this site. Each one is an HTML file in
          <code>examples/</code> that imports the bundle from <code>dist/</code> and the shared
          <code>scroll-focus.js</code>, so what opens is exactly what the repository holds — no build
          step of its own.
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
