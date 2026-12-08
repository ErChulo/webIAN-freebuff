import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { VERSION } from '../src/version.js';
import { TAGS } from '../src/tags.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const pkg = JSON.parse(read('package.json'));

/* D1: the package was `"type": "module"` with its main and its exports default
   pointing at the IIFE, so `require('actuarial-symbols')` produced an empty
   object and no error on Node 22.12+. The entry is now the ESM bundle and the
   IIFE is a subpath for a classic <script>. */
test('D1: the root entry is the ESM bundle, and the IIFE is a documented subpath', () => {
  assert.equal(pkg.main, './dist/actuarial-symbols.esm.js');
  assert.equal(pkg.module, './dist/actuarial-symbols.esm.js');
  assert.equal(pkg.exports['.'].default, './dist/actuarial-symbols.esm.js');
  assert.equal(pkg.exports['.'].types, './index.d.ts');
  assert.equal(pkg.exports['./cdn'], './dist/actuarial-symbols.min.js');
  assert.equal(pkg.exports['./parser'].default, './dist/parser.esm.js');
  assert.equal(pkg.exports['./parser'].types, './parser.d.ts');
  assert.equal(pkg.exports['./define'].default, './dist/define.esm.js');
  assert.equal(pkg.exports['./package.json'], './package.json');
  assert.equal(pkg.unpkg, './dist/actuarial-symbols.min.js');
  assert.equal(pkg.jsdelivr, './dist/actuarial-symbols.min.js');
  // The side-effectful entries have to be listed, or a bundler may drop the
  // registration that makes the tags exist.
  // N4: src/ is no longer shipped (no exports entry reaches it), so the only
  // side-effectful entries are the two bundles that register the tags.
  assert.deepEqual(pkg.sideEffects, [
    './dist/actuarial-symbols.esm.js',
    './dist/actuarial-symbols.min.js',
  ]);
});

test('D1: the package has no runtime dependencies', () => {
  assert.equal(pkg.dependencies, undefined);
  assert.deepEqual(Object.keys(pkg.devDependencies).sort(), ['esbuild', 'typescript', 'vite']);
});

/* D6: the font is a Latin Modern Math subset under the GUST Font License, which
   licenses/LIFE-SCRIPT-SUBSET.md records as an instance of LPPL 1.3c, so the
   field cannot say MIT alone. */
test('D6: the licence field states both licences and ships both texts', () => {
  assert.equal(pkg.license, 'MIT AND LPPL-1.3c');
  assert.ok(pkg.files.includes('licenses'), 'the licence texts must ship');
  assert.match(read('licenses/LIFE-SCRIPT-SUBSET.md'), /an instance of the LaTeX Project Public License 1\.3c/);
});

test('D1: README2 and the parser types ship, so the README links resolve on npmjs.com', () => {
  assert.ok(pkg.files.includes('README2.md'), 'README.md links to README2.md');
  assert.ok(pkg.files.includes('parser.d.ts'));
  assert.ok(pkg.files.includes('index.d.ts'));
});

test('version: the constant, package.json and package-lock agree', () => {
  assert.equal(VERSION, pkg.version);
  const lock = JSON.parse(read('package-lock.json'));
  assert.equal(lock.version, pkg.version);
  assert.equal(lock.packages[''].version, pkg.version);
  const changelog = read('CHANGELOG.md');
  assert.ok(changelog.includes(`## ${pkg.version} —`), 'the CHANGELOG has no entry for this version');
});

/* D3/D1: the runtime tag list is the one the types promise. A tag missing here
   is a tag `HTMLElementTagNameMap` lies about. */
test('types: every runtime tag is in HTMLElementTagNameMap, and nothing else is', () => {
  const types = read('index.d.ts');
  const declared = [...types.matchAll(/'([a-z]+-[a-z]+)':/g)].map((match) => match[1]);
  const expected = TAGS.map((base) => `act-${base}`);
  assert.deepEqual([...declared].sort(), [...expected].sort());
  assert.equal(declared.length, 16);
});
