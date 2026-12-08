import * as esbuild from 'esbuild';

// The package root: the elements plus the 16 default tags. The auto-registering
// entry is separate from the classes so `./define` can ship them unregistered.
await esbuild.build({
  entryPoints: ['src/auto.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: 'dist/actuarial-symbols.esm.js',
});

await esbuild.build({
  entryPoints: ['src/auto.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  globalName: 'ActuarialSymbols',
  outfile: 'dist/actuarial-symbols.min.js',
});

// `actuarial-symbols/parser`: the macro renderer alone, with no element code and
// therefore no DOM, no font registration and no side effects.
await esbuild.build({
  entryPoints: ['src/parser.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: 'dist/parser.esm.js',
});

// `actuarial-symbols/define`: the classes and defineActuarialSymbols, without
// the automatic registration the root entry performs.
await esbuild.build({
  entryPoints: ['src/actuarial-symbols.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: 'dist/define.esm.js',
});

console.log(
  'Built dist/actuarial-symbols.esm.js, dist/actuarial-symbols.min.js, dist/parser.esm.js and dist/define.esm.js'
);
