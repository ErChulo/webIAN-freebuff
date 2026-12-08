import test from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

import { packDryRun } from './pack-figures.js';

/* The audit quotes sizes that the build produces, and those numbers went stale
   twice after later commits: a removed re-export moves every bundle by a few
   bytes and the tarball by a few more. This test re-measures them and fails the
   suite on any difference, so the document cannot drift from `dist/` or from
   what npm would publish. */
const root = new URL('../', import.meta.url);
const rootPath = fileURLToPath(root);
const read = (path) => readFileSync(new URL(path, root), 'utf8');
const audit = read('RELEASE_AUDIT.md');

const BUNDLES = [
  ['ESM', 'dist/actuarial-symbols.esm.js'],
  ['IIFE', 'dist/actuarial-symbols.min.js'],
  ['define', 'dist/define.esm.js'],
  ['parser', 'dist/parser.esm.js'],
];

// The paragraph that states the sizes, so a stray "ESM <number> /" elsewhere in
// the document cannot satisfy the match.
function sizeParagraph() {
  const rest = audit.split('Bundle sizes (raw')[1];
  assert.ok(rest, 'the audit no longer has a bundle-size paragraph');
  return rest.split('\n\n')[0];
}

const digits = (text) => Number(text.replace(/\s/g, ''));

/* The audit quotes `gzip -9 -c`, and GNU gzip 1.12 compresses these files
   better than Node's zlib at level 9 (17 965 against 18 155 for the ESM
   bundle), so the test runs the same command rather than a lookalike. */
function gzipSize(path) {
  try {
    return execFileSync('gzip', ['-9', '-c', path], { cwd: rootPath, maxBuffer: 8 << 20 }).length;
  } catch (error) {
    assert.fail(`gzip is needed to measure the sizes the audit quotes: ${error.message}`);
  }
}

test('the audit bundle sizes are the bytes `dist/` holds', () => {
  const paragraph = sizeParagraph();
  for (const [label, path] of BUNDLES) {
    const bytes = readFileSync(new URL(path, root));
    const match = new RegExp(`${label}\\s+([\\d\\s]+?)\\s*/\\s*([\\d\\s]+?)[;.]`).exec(paragraph);
    assert.ok(match, `the audit states no size for ${label}`);
    assert.equal(
      digits(match[1]),
      bytes.length,
      `${label} raw size: the audit says ${match[1].trim()}, the build is ${bytes.length} bytes`
    );
    const gzip = gzipSize(path);
    assert.equal(
      digits(match[2]),
      gzip,
      `${label} gzip size: the audit says ${match[2].trim()}, gzip -9 -c gives ${gzip} bytes`
    );
  }
});

test('the audit tarball figures are the ones npm packs', () => {
  const packed = packDryRun(rootPath);
  const match = /(\d+) files, ([\d\s]+?) bytes packed, ([\d\s]+?) bytes unpacked/.exec(audit);
  assert.ok(match, 'the audit no longer states the packed and unpacked sizes');
  assert.equal(Number(match[1]), packed.files.length, `file count: the audit says ${match[1]}, npm packs ${packed.files.length}`);
  assert.equal(digits(match[2]), packed.size, `packed size: the audit says ${match[2].trim()}, npm packs ${packed.size} bytes`);
  assert.equal(
    digits(match[3]),
    packed.unpackedSize,
    `unpacked size: the audit says ${match[3].trim()}, npm reports ${packed.unpackedSize} bytes`
  );
  // The kB figures npm prints round to one decimal of a 1000-byte kB.
  const kb = /([\d.]+) kB packed \/ ([\d.]+) kB unpacked/.exec(audit);
  assert.ok(kb, 'the audit no longer states the rounded publish size');
  assert.equal(Number(kb[1]), Number((packed.size / 1000).toFixed(1)));
  assert.equal(Number(kb[2]), Number((packed.unpackedSize / 1000).toFixed(1)));
});

/* A commit SHA cannot be written into the commit that adds it, so the paragraph
   names the digest of the four bundles instead. It pins the exact bytes the
   sizes describe without needing the commit's own hash, and it is stable across
   rebases and clones. */
test('the audit `dist/` digest is the one on disk', () => {
  const quoted = /`dist\/` digest `([0-9a-f]{12})`/.exec(audit)?.[1];
  assert.ok(quoted, 'the size paragraph no longer quotes a `dist/` digest');
  const hash = createHash('sha256');
  for (const [, path] of BUNDLES) hash.update(readFileSync(new URL(path, root)));
  const actual = hash.digest('hex').slice(0, 12);
  assert.equal(quoted, actual, `the audit quotes digest ${quoted}, the bundles hash to ${actual}; re-measure the sizes`);
});
