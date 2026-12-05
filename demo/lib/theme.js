const KEY = 'act-theme';
const root = document.documentElement;
const media = window.matchMedia('(prefers-color-scheme: dark)');

function systemTheme() {
  return media.matches ? 'dark' : 'light';
}

function storedTheme() {
  try {
    const value = localStorage.getItem(KEY);
    return value === 'light' || value === 'dark' ? value : null;
  } catch {
    return null;
  }
}

function apply(theme) {
  root.dataset.theme = theme;
  const button = document.getElementById('theme-toggle');
  if (button) button.setAttribute('aria-pressed', String(theme === 'dark'));
}

export function currentTheme() {
  const explicit = root.dataset.theme;
  return explicit === 'light' || explicit === 'dark' ? explicit : systemTheme();
}

export function setTheme(theme, { persist = true } = {}) {
  apply(theme);
  if (!persist) return;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    /* storage unavailable: the choice only lasts for this page view */
  }
}

export function initTheme() {
  const saved = storedTheme();
  apply(saved || systemTheme());

  document.getElementById('theme-toggle')?.addEventListener('click', () => {
    setTheme(currentTheme() === 'dark' ? 'light' : 'dark');
  });

  // Keep following the OS only while the visitor has not picked a theme.
  media.addEventListener?.('change', () => {
    if (!storedTheme()) apply(systemTheme());
  });
}
