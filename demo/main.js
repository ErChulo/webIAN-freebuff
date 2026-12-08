import { openInfo } from './components/info.js';
import { initTheme } from './lib/theme.js';
import { startRouter } from './lib/router.js';
import { mountPlayground } from './views/playground.js';
import { mountDocs } from './views/docs.js';

const TITLES = {
  playground: 'Playground · web IAN',
  docs: 'Documentation · web IAN',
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

// Both views stay mounted so switching routes keeps the code pane, the preview
// font and the splitter position exactly as the author left them.
const playgroundRoot = document.createElement('div');
playgroundRoot.className = 'route';
const docsRoot = document.createElement('div');
docsRoot.className = 'route';
app.append(playgroundRoot, docsRoot);

const playground = mountPlayground(playgroundRoot);
const docs = mountDocs(docsRoot);

function markNav(name) {
  for (const link of document.querySelectorAll('[data-nav]')) {
    if (link.dataset.nav === name) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
}

startRouter((route) => {
  const isDocs = route.name === 'docs';
  playgroundRoot.hidden = isDocs;
  docsRoot.hidden = !isDocs;
  markNav(route.name);
  document.title = TITLES[route.name];

  if (isDocs) docs.show(route.section);
  else playground.show();
});
