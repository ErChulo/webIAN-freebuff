import { openInfo } from './components/info.js';
import { initTheme } from './lib/theme.js';
import { startRouter } from './lib/router.js';
import { mountPlayground } from './views/playground.js';
import { mountDocs } from './views/docs.js';
import { mountGallery } from './views/gallery.js';

const TITLES = {
  playground: 'Playground · web IAN',
  docs: 'Documentation · web IAN',
  gallery: 'Gallery · web IAN',
};

initTheme();

document.getElementById('info-button')?.addEventListener('click', openInfo);

// The sticky header gains a row when the nav wraps, and both the sticky table of
// contents and the sections' scroll margin are measured from it. Keep the
// custom property equal to the real height instead of one breakpoint's guess.
const header = document.querySelector('.app-header');
if (header) {
  const syncHeaderHeight = () => {
    document.documentElement.style.setProperty('--app-header-height', `${header.offsetHeight}px`);
  };
  syncHeaderHeight();
  if ('ResizeObserver' in window) new ResizeObserver(syncHeaderHeight).observe(header);
  else window.addEventListener('resize', syncHeaderHeight);
}

const app = document.getElementById('app');

// Every view stays mounted so switching routes keeps the code pane, the preview
// font and the splitter position exactly as the author left them.
const playgroundRoot = document.createElement('div');
playgroundRoot.className = 'route';
const docsRoot = document.createElement('div');
docsRoot.className = 'route';
const galleryRoot = document.createElement('div');
galleryRoot.className = 'route';
app.append(playgroundRoot, docsRoot, galleryRoot);

const playground = mountPlayground(playgroundRoot);
const docs = mountDocs(docsRoot);
const gallery = mountGallery(galleryRoot);

const VIEWS = {
  playground: playgroundRoot,
  docs: docsRoot,
  gallery: galleryRoot,
};

function markNav(name) {
  for (const link of document.querySelectorAll('[data-nav]')) {
    if (link.dataset.nav === name) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

startRouter((route) => {
  for (const [name, element] of Object.entries(VIEWS)) element.hidden = name !== route.name;
  markNav(route.name);
  document.title = TITLES[route.name];

  if (route.name === 'docs') docs.show(route.section);
  else if (route.name === 'gallery') gallery.show();
  else playground.show();
});
