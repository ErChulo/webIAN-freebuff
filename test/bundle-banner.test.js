import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

/* A CDN user gets one bundle file and nothing else, so the notice for the
   embedded Latin Modern Math subset has to be inside it. The bundles are
   committed, so this reads them as they ship; `build.mjs` adds the banner to
   all four, including the minified IIFE the `./cdn` subpath serves. */
const BUNDLES = [
  'dist/actuarial-symbols.esm.js',
  'dist/actuarial-symbols.min.js',
  'dist/define.esm.js',
  'dist/parser.esm.js',
];

for (const path of BUNDLES) {
  test(`${path} opens with the licence notice`, () => {
    const text = readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');
    assert.ok(
      text.startsWith('/*! actuarial-symbols'),
      `${path} does not start with the banner; a CDN user would have no notice`
    );
    assert.match(text.slice(0, 900), /Latin Modern Math/);
    assert.match(text.slice(0, 900), /GUST Font License/);
    assert.match(text.slice(0, 900), /licenses\/GUST-FONT-LICENSE\.txt/);
    assert.match(text.slice(0, 900), /LICENSE/);
  });
}
