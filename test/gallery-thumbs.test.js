// The gallery cards name their thumbnails, and the demo serves them from
// demo/public/gallery. A card without an image, an image no card uses, or an
// image that is not 640×400 is a broken gallery that no other test notices:
// `npm test` must not need a browser, so this checks the files the thumbnails
// script would have written. The size floor exists because a page that failed to
// load still encodes to a valid JPEG — a nearly blank one of two or three KB —
// and that is exactly the image a 404 used to produce.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { galleryCards } from '../tools/gallery-cards.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const CARDS = 'demo/views/gallery.js';
const SHOTS = 'demo/public/gallery';
const SIZE = { width: 640, height: 400 };
const FLOOR = 6000;

const read = (...parts) => readFileSync(join(ROOT, ...parts), 'utf8');
// The same parser the thumbnails script uses: a card the script cannot read
// fails here too, instead of being checked against a second interpretation.
const cards = galleryCards(read(CARDS));
const named = cards.map((card) => card.shot).sort();
const pages = cards.map((card) => card.page).sort();
const files = readdirSync(join(ROOT, SHOTS))
  .filter((name) => name.endsWith('.jpg'))
  .sort();

// The frame header of a JPEG: FF D8, then segments of `length` bytes, until one
// of the SOF markers, whose payload is precision, height, width.
function jpegSize(buffer) {
  assert.equal(buffer[0], 0xff, 'not a JPEG');
  assert.equal(buffer[1], 0xd8, 'not a JPEG');
  let offset = 2;
  while (offset + 9 < buffer.length) {
    if (buffer[offset] !== 0xff) {
      offset += 1;
      continue;
    }
    const marker = buffer[offset + 1];
    if (marker === 0xd8 || marker === 0xd9 || marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) {
      offset += 2;
      continue;
    }
    const length = buffer.readUInt16BE(offset + 2);
    const sof = marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker);
    if (sof) return { height: buffer.readUInt16BE(offset + 5), width: buffer.readUInt16BE(offset + 7) };
    offset += 2 + length;
  }
  assert.fail('no frame header in the JPEG');
}

test('gallery: every card has its thumbnail, and no thumbnail is orphaned', () => {
  assert.ok(named.length >= 5, `${CARDS} names ${named.length} thumbnails`);
  assert.deepEqual(files, named, `${SHOTS} does not hold exactly the images ${CARDS} names`);
  for (const page of pages) assert.ok(existsSync(join(ROOT, page)), `${page} is missing`);
});

test('gallery: every thumbnail is a 640×400 JPEG that is not a blank page', () => {
  for (const name of files) {
    const path = join(ROOT, SHOTS, name);
    const bytes = readFileSync(path);
    assert.deepEqual(jpegSize(bytes), SIZE, `${SHOTS}/${name} is not ${SIZE.width}×${SIZE.height}`);
    const size = statSync(path).size;
    assert.ok(size >= FLOOR, `${SHOTS}/${name} is ${size} bytes, which is a blank render, not a page`);
  }
});

test('gallery: the thumbnails are rebuilt by the package scripts', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.match(pkg.scripts.thumbs, /tools\/gallery-thumbs\.mjs$/, 'no `thumbs` script');
  assert.match(pkg.scripts['thumbs:check'], /tools\/gallery-thumbs\.mjs --check$/, 'no `thumbs:check` script');
  assert.ok(existsSync(join(ROOT, 'tools/gallery-thumbs.mjs')), 'the thumbnails script is missing');
});
