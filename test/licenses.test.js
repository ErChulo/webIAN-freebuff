import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { brotliDecompressSync } from 'node:zlib';

import { lifeScriptFont } from '../src/life-script-font.js';

const root = new URL('../', import.meta.url);
const read = (path) => readFileSync(new URL(path, root), 'utf8');

// WOFF2 keeps every table in one Brotli stream, so the shipped name records can
// only be read after decompressing it: searching the file itself finds nothing.
const KNOWN_TAGS = [
  'cmap', 'head', 'hhea', 'hmtx', 'maxp', 'name', 'OS/2', 'post', 'cvt ', 'fpgm',
  'glyf', 'loca', 'prep', 'CFF ', 'VORG', 'EBDT', 'EBLC', 'gasp', 'hdmx', 'kern',
  'LTSH', 'PCLT',
];

function nameTableBytes(woff2) {
  assert.equal(woff2.subarray(0, 4).toString('latin1'), 'wOF2', 'not a WOFF2 file');
  let at = 48;
  const base128 = () => {
    let value = 0;
    for (let i = 0; i < 5; i += 1) {
      const byte = woff2[at];
      at += 1;
      value = value * 128 + (byte & 0x7f);
      if (!(byte & 0x80)) return value;
    }
    throw new Error('malformed UIntBase128 in the table directory');
  };
  const tables = [];
  for (let remaining = woff2.readUInt16BE(12); remaining > 0; remaining -= 1) {
    const flags = woff2[at];
    at += 1;
    const tag = KNOWN_TAGS[flags & 0x3f];
    const original = base128();
    const transformed = (tag === 'glyf' || tag === 'loca') && flags >> 6 === 0;
    tables.push({ tag, original, length: transformed ? base128() : original });
  }
  const data = brotliDecompressSync(
    woff2.subarray(at, at + woff2.readUInt32BE(20))
  );
  let offset = 0;
  for (const table of tables) {
    if (table.tag === 'name') return data.subarray(offset, offset + table.original);
    offset += table.length;
  }
  throw new Error('the subset has no name table');
}

// The string storage is not guaranteed to start on an even offset, so read both
// parities rather than risk splitting every character of one record.
const utf16be = (buffer, start = 0) => {
  let text = '';
  for (let i = start; i + 1 < buffer.length; i += 2) {
    text += String.fromCharCode(buffer.readUInt16BE(i));
  }
  return text;
};

test('licences: the bundled subset ships both texts and a log of its changes', () => {
  for (const path of [
    'licenses/GUST-FONT-LICENSE.txt',
    'licenses/LPPL-1.3c.txt',
    'licenses/LIFE-SCRIPT-SUBSET.md',
  ]) {
    assert.ok(existsSync(new URL(path, root)), `${path} is missing`);
  }
  assert.match(read('licenses/GUST-FONT-LICENSE.txt'), /LaTeX Project Public License/);
  const lppl = read('licenses/LPPL-1.3c.txt');
  assert.match(lppl, /If you are not the Current Maintainer of the Work, you may\s+distribute a Derived Work/);
  // LPPL 6b wants the changes logged; 6d wants a way to the unmodified Work.
  const log = read('licenses/LIFE-SCRIPT-SUBSET.md');
  assert.match(log, /latinmodern-math\.otf/, 'the log must name the source file');
  assert.match(log, /--unicodes=U\+2113,U\+2112,U\+1D49F/, 'the log must state the subsetting');
  assert.match(log, /ctan\.org\/pkg\/lm-math/, 'the log must say where to obtain the Work');
  const pkg = JSON.parse(read('package.json'));
  assert.ok(pkg.files.includes('licenses'), 'package.json must ship licenses/');
});

// GUST clause 1 asks derived works to rename the fonts its manifest lists, and
// LPPL 6a/6b ask a modified component to present itself as modified; both live
// in the font's own name records, so check the bytes that actually ship.
test('licences: the embedded subset is renamed and carries its notice of changes', () => {
  const bytes = Buffer.from(
    lifeScriptFont.slice(lifeScriptFont.indexOf(',') + 1),
    'base64'
  );
  const table = nameTableBytes(bytes);
  const names = `${utf16be(table)}\n${utf16be(table, 1)}`;
  assert.ok(names.includes('Act Life Script'), 'the family name is not in the font');
  assert.ok(names.includes('ActLifeScript'), 'the PostScript name is not in the font');
  assert.ok(!names.includes('LatinModernMath'), 'an upstream menu name survived');
  assert.ok(
    names.includes('Version 1.959 (Act Life Script subset'),
    'nothing records the version as a subset'
  );
  assert.ok(
    names.includes('a modified subset of Latin Modern Math'),
    'the notice of the changes is missing'
  );
  assert.ok(names.includes('provide no support'), 'the notice must not imply support');
  assert.ok(
    names.includes('Copyright 2012--2014 for Latin Modern Math'),
    'the upstream copyright notice must be kept verbatim'
  );
});

test('licences: README provenance points at the texts and the log', () => {
  const readme2 = read('README2.md');
  assert.match(readme2, /licenses\/GUST-FONT-LICENSE\.txt/);
  assert.match(readme2, /licenses\/LPPL-1\.3c\.txt/);
  assert.match(readme2, /licenses\/LIFE-SCRIPT-SUBSET\.md/);
  const main = read('README.md');
  assert.match(main, /licenses\/GUST-FONT-LICENSE\.txt/);
  assert.match(main, /licenses\/LIFE-SCRIPT-SUBSET\.md/);
  assert.match(main, /MIT/);
});

// D6: the tarball is built from `files`, so the field and the shipped texts are
// checkable without packing: the two licence texts ship, the demo's own
// third-party stylesheet does not, and the LICENSE at the root is the MIT one.
test('licences: the shipped set is the licence texts, not the demo vendor CSS', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.equal(pkg.license, 'MIT AND LPPL-1.3c');
  assert.ok(existsSync(new URL('LICENSE', root)), 'the MIT text is the root LICENSE');
  assert.match(read('LICENSE'), /MIT License/);
  assert.ok(pkg.files.includes('licenses'));
  assert.equal(pkg.files.includes('demo'), false, 'the demo and its vendor CSS stay out of the tarball');
  assert.equal(existsSync(new URL('demo/vendor/sumi.min.css', root)), true, 'the demo keeps its own stylesheet');
});
