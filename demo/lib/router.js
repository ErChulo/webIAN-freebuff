const DEFAULT_ROUTE = 'playground';

export function parseRoute(hash = window.location.hash) {
  const raw = hash.replace(/^#\/?/, '');
  const [name, ...rest] = raw.split('/');
  if (name === 'docs') {
    return { name: 'docs', section: decodeURIComponent(rest.join('/')) };
  }
  if (name === 'gallery') {
    return { name: 'gallery', section: '' };
  }
  return { name: DEFAULT_ROUTE, section: '' };
}

export function startRouter(onRoute) {
  const run = () => onRoute(parseRoute());
  window.addEventListener('hashchange', run);
  run();
}

export function navigate(hash) {
  if (window.location.hash === hash) {
    window.dispatchEvent(new HashChangeEvent('hashchange'));
    return;
  }
  window.location.hash = hash;
}
