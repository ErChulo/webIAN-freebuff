import * as esbuild from 'esbuild';

await esbuild.build({
  entryPoints: ['src/actuarial-symbols.js'],
  bundle: true,
  minify: true,
  format: 'esm',
  outfile: 'dist/actuarial-symbols.esm.js',
});

await esbuild.build({
  entryPoints: ['src/actuarial-symbols.js'],
  bundle: true,
  minify: true,
  format: 'iife',
  globalName: 'ActuarialSymbols',
  outfile: 'dist/actuarial-symbols.min.js',
});

console.log('Successfully built dist/actuarial-symbols.esm.js and dist/actuarial-symbols.min.js');
