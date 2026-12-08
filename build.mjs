import * as esbuild from 'esbuild';

// Every bundle carries the font's notice: a CDN user downloads one file and has
// no other place to read where the embedded subset comes from. Static text, so
// a rebuild stays byte-identical.
const BANNER = `/*! actuarial-symbols — MIT (LICENSE) AND LPPL-1.3c for the embedded font subset.
 * Act Life Script is a subset of Latin Modern Math 1.959,
 * Copyright (c) 2014 Bogusław Jackowski, Piotr Strzelczyk, Piotr Pianowski,
 * under the GUST Font License (an instance of LPPL 1.3c).
 * Licences: licenses/GUST-FONT-LICENSE.txt, licenses/LPPL-1.3c.txt,
 * changes: licenses/LIFE-SCRIPT-SUBSET.md — both files ship in the package. */`;

// The package root: the elements plus the 16 default tags. The auto-registering
// entry is separate from the classes so `./define` can ship them unregistered.
await esbuild.build({
  entryPoints: ['src/auto.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: 'dist/actuarial-symbols.esm.js',
  banner: { js: BANNER },
});

await esbuild.build({
  entryPoints: ['src/auto.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  globalName: 'ActuarialSymbols',
  outfile: 'dist/actuarial-symbols.min.js',
  banner: { js: BANNER },
});

// `actuarial-symbols/parser`: the macro renderer alone, with no element code and
// therefore no DOM, no font registration and no side effects.
await esbuild.build({
  entryPoints: ['src/parser.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: 'dist/parser.esm.js',
  banner: { js: BANNER },
});

// `actuarial-symbols/define`: the classes and defineActuarialSymbols, without
// the automatic registration the root entry performs.
await esbuild.build({
  entryPoints: ['src/actuarial-symbols.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: 'dist/define.esm.js',
  banner: { js: BANNER },
});

console.log(
  'Built dist/actuarial-symbols.esm.js, dist/actuarial-symbols.min.js, dist/parser.esm.js and dist/define.esm.js'
);
