// Import Playwright for a probe, and say what to do when it is not there.
//
// Playwright is not a dependency of this package: a probe either finds it
// installed somewhere else, through PLAYWRIGHT_MODULE, or not at all. A bare
// `import('playwright')` failure is a module-not-found stack that names neither
// the variable nor the command that fixes it, so every probe loads it here
// instead.
import process from 'node:process';
import { relative } from 'node:path';

const LOAD_FAILURES = ['ERR_MODULE_NOT_FOUND', 'ERR_UNSUPPORTED_ESM_URL_SCHEME'];

export async function loadPlaywright() {
  const specifier = process.env.PLAYWRIGHT_MODULE || 'playwright';
  try {
    return await import(specifier);
  } catch (error) {
    if (!LOAD_FAILURES.includes(error?.code)) throw error;
    const probe = relative(process.cwd(), process.argv[1] || '') || '<this probe>';
    console.error(
      [
        '',
        `FAIL  ${probe} cannot load Playwright from "${specifier}".`,
        `      ${String(error.message).split('\n')[0]}`,
        '',
        'Playwright is not a dependency of this package, so point PLAYWRIGHT_MODULE at an',
        'installed copy and run the probe again:',
        '',
        `    PLAYWRIGHT_MODULE=/path/to/node_modules/playwright/index.mjs node ${probe}`,
        '',
        'It still needs the served harness (`npm run build`, then',
        '`python3 -m http.server 5599 --bind 127.0.0.1 &`), and PLAYWRIGHT_BROWSER=firefox',
        'or webkit to measure another engine.',
        '',
      ].join('\n')
    );
    process.exit(1);
  }
}
