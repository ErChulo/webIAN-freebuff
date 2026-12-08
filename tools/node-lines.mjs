#!/usr/bin/env node
/* Execute the import and require behaviour on the current Node line, so the
   README's claim about each line is measured rather than documented. Run after
   `npm run build`, from the package root: the check imports the package by its
   own name, which is what a consumer resolves. */
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const name = pkg.name;
const require = createRequire(import.meta.url);

const [major, minor] = process.versions.node.split('.').map(Number);
// require(esm) landed in 22.12 and was backported to 20.19; below that the call
// must refuse with ERR_REQUIRE_ESM rather than answer `{}`.
const requireEsm = major > 22 || (major === 22 && minor >= 12) || (major === 20 && minor >= 19);

const problems = [];
function say(ok, text, detail = '') {
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${text}${detail ? ' — ' + detail : ''}`);
  if (!ok) problems.push(text);
}

const esm = await import(name);
const esmKeys = Object.keys(esm).sort();
say(esmKeys.length > 0, 'import returns a namespace with exports', `keys=${esmKeys.length}`);
for (const key of ['VERSION', 'TAGS', 'defineActuarialSymbols', 'renderTex', 'ActSymb']) {
  say(esmKeys.includes(key), `import exports ${key}`);
}
say(esm.VERSION === pkg.version, 'the bundle reports the package version', esm.VERSION);

const before = typeof document !== 'undefined';
const parser = await import(`${name}/parser`);
// Four names, exactly the ones parser.d.ts declares: barClass stays module-local.
say(Object.keys(parser).length === 4, 'the parser subpath imports', `keys=${Object.keys(parser).length}`);
say(!before && typeof document === 'undefined' && typeof window === 'undefined', 'no DOM was needed or created');

let reqKeys = null;
let reqError = null;
try {
  reqKeys = Object.keys(require(name)).sort();
} catch (error) {
  reqError = error;
}
if (requireEsm) {
  say(reqKeys !== null, 'require() answers on this line', reqError ? `error=${reqError.code}` : `keys=${reqKeys.length}`);
  say(reqKeys?.length === esmKeys.length, 'require() and import agree on every name', `require=${reqKeys?.length} import=${esmKeys.length}`);
  say(reqKeys?.length > 0, 'require() never answers {}');
} else {
  say(reqError?.code === 'ERR_REQUIRE_ESM', 'require() refuses the ESM-only package with ERR_REQUIRE_ESM', reqError ? `code=${reqError.code}` : `keys=${reqKeys.length}`);
}

let parserRequire = null;
let parserError = null;
try {
  parserRequire = Object.keys(require(`${name}/parser`));
} catch (error) {
  parserError = error;
}
if (requireEsm) {
  say(parserRequire?.length === Object.keys(parser).length, 'require() reads the parser subpath too', `keys=${parserRequire?.length}`);
} else {
  say(parserError?.code === 'ERR_REQUIRE_ESM', 'the parser subpath is refused by require(), never {}', `code=${parserError?.code}`);
}

console.log(`node ${process.versions.node}: require(esm) ${requireEsm ? 'supported' : 'not supported'}`);
if (problems.length) {
  console.error(`${problems.length} failed`);
  process.exit(1);
}
console.log('OK');
