import test from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';

import { packDryRun } from './pack-figures.js';

/* The audit pins how big the tarball is; this pins what is in it. A byte count
   stays the same if a screenshot leaves and a source map arrives, and npm's
   `files` field is a directory list, so `src` or `licenses` could start
   shipping something that was never meant to leave this repository. */
const root = fileURLToPath(new URL('../', import.meta.url));

const EXPECTED = [
  'LICENSE',
  'README.md',
  'README2.md',
  'dist/actuarial-symbols.esm.js',
  'dist/actuarial-symbols.min.js',
  'dist/define.esm.js',
  'dist/parser.esm.js',
  'index.d.ts',
  'licenses/GUST-FONT-LICENSE.txt',
  'licenses/LIFE-SCRIPT-SUBSET.md',
  'licenses/LPPL-1.3c.txt',
  'package.json',
  'parser.d.ts',
  'src/actuarial-symbols.js',
  'src/auto.js',
  'src/ink-cache.js',
  'src/life-script-font.js',
  'src/lower-tuck.js',
  'src/parser.js',
  'src/styles.js',
  'src/tags.js',
  'src/version.js',
].sort();

test('the tarball ships exactly the expected files', () => {
  const actual = packDryRun(root).files.map((file) => file.path).sort();
  const added = actual.filter((path) => !EXPECTED.includes(path));
  const missing = EXPECTED.filter((path) => !actual.includes(path));
  assert.deepEqual(
    { added, missing },
    { added: [], missing: [] },
    `the tarball changed: added ${added.join(', ') || 'none'}; missing ${missing.join(', ') || 'none'}`
  );
  assert.deepEqual(actual, EXPECTED, 'the packed file list is not the documented one');
});

/* `.env`, a screenshot or a source map may never reach the registry, whatever
   the exact list says: npm would ship it if `files` ever widened. */
test('nothing private or generated rides along', () => {
  const paths = packDryRun(root).files.map((file) => file.path);
  for (const path of paths) {
    assert.doesNotMatch(path, /(^|\/)(\.env|\.dev\.vars|node_modules|demo|test|tools|refs|\.github|\.git)(\/|$)/, `${path} must not ship`);
    assert.doesNotMatch(path, /\.(map|png|log|tgz|tsbuildinfo)$/, `${path} must not ship`);
  }
});
