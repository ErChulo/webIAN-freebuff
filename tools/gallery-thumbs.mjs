#!/usr/bin/env node
/* Rebuild the gallery thumbnails in demo/public/gallery, or check the ones on
   disk against a fresh render.

   The capture is fixed here instead of inferred from the images that exist:
   Chromium at a 1000x625 viewport with deviceScaleFactor 2, so every sample is
   laid out at the width its card was designed for; the 2000x1250 capture is
   drawn down to 640x400 (both are 8:5, so the reduction is uniform) and encoded
   as JPEG at quality 0.82. Every card goes through the same path, so a page
   that moved shows up as a changed file rather than a slightly different crop.

   The sample list is read from demo/views/gallery.js, which is where the cards
   themselves come from: a card added without a thumbnail fails here, and a shot
   that no card names is never written.

     node tools/gallery-thumbs.mjs            # write the thumbnails
     node tools/gallery-thumbs.mjs --check    # compare, write nothing

   Playwright is not a dependency of this package, as with the probes in
   tools/pdf-deltas: point PLAYWRIGHT_MODULE at an installed copy.

   The script serves the repository root itself, because a sample imports the
   bundle as an ES module and file:// is refused by CORS. Set
   THUMBS_URL=http://127.0.0.1:5599 to use a server that is already running
   instead. Chromium is fixed, not a default: the images in the repository were
   measured in one engine, and a second engine would only make them disagree. */
import { createServer } from 'node:http';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { readFile } from 'node:fs/promises';
import { extname, join, relative } from 'node:path';
import process from 'node:process';
import { fileURLToPath } from 'node:url';

import { loadPlaywright } from './pdf-deltas/load-playwright.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const CARDS = join(ROOT, 'demo/views/gallery.js');
const SHOTS = join(ROOT, 'demo/public/gallery');

const VIEWPORT = { width: 1000, height: 625 };
const SCALE = 2;
const SIZE = { width: 640, height: 400 };
const QUALITY = 0.82;
const SETTLE = 900;

/* A fresh render and the stored JPEG of that same render differ by the
   encoder's loss only: measured at 0.50-1.81 mean of 255 across the five pages,
   with at most 0.13% of pixels over 24. A capture shifted by one pixel measures
   8.03 mean and 12% over 24, so the check compares pixels and not bytes, with
   room for the encoder but not for a page that moved. */
const MATCH = { mean: 3, strong: 0.5 };

const USAGE = 'usage: node tools/gallery-thumbs.mjs [--check]';
const TYPES = new Map([
  ['.html', 'text/html; charset=utf-8'],
  ['.js', 'text/javascript; charset=utf-8'],
  ['.mjs', 'text/javascript; charset=utf-8'],
  ['.css', 'text/css; charset=utf-8'],
  ['.json', 'application/json; charset=utf-8'],
  ['.jpg', 'image/jpeg'],
  ['.jpeg', 'image/jpeg'],
  ['.png', 'image/png'],
  ['.svg', 'image/svg+xml'],
  ['.mp4', 'video/mp4'],
  ['.webm', 'video/webm'],
  ['.woff2', 'font/woff2'],
]);

function fail(message) {
  console.error(`FAIL  ${message}`);
  process.exit(1);
}

const unknown = process.argv.slice(2).filter((argument) => argument !== '--check');
if (unknown.length) fail(`unknown argument ${unknown.map((argument) => JSON.stringify(argument)).join(' ')} — ${USAGE}`);
const check = process.argv.includes('--check');

// The cards are `{ id, title, shot, alt, href, path, tags, blurb }` literals in
// one array. Each match is anchored on its own `{`, and the number of matches
// has to equal the number of `id:` fields in that array, so a card that loses a
// `shot` or an `href` fails here instead of borrowing the next card's.
function cards() {
  const source = readFileSync(CARDS, 'utf8');
  const array = source.match(/const SAMPLES = \[([\s\S]*?)\n\];/);
  if (!array) fail(`${relative(ROOT, CARDS)}: no SAMPLES array — this script needs the same change`);
  const found = [
    ...array[1].matchAll(/\{\s*id: '([^']+)'[\s\S]*?shot: 'gallery\/([^']+)'[\s\S]*?href: 'examples\/([^']+)'/g),
  ];
  const declared = (array[1].match(/id: '/g) || []).length;
  if (declared === 0 || found.length !== declared) {
    fail(`${relative(ROOT, CARDS)}: ${declared} cards, ${found.length} parsed — every card needs id, shot and href`);
  }
  return found.map(([, id, shot, page]) => {
    const sample = `examples/${page}`;
    if (!existsSync(join(ROOT, sample))) {
      fail(`${relative(ROOT, CARDS)}: card "${id}" points at ${sample}, which does not exist`);
    }
    return { id, page: sample, file: join(SHOTS, shot) };
  });
}

async function serve() {
  const server = createServer((request, response) => {
    const { pathname } = new URL(request.url, 'http://127.0.0.1');
    let path;
    try {
      path = join(ROOT, decodeURIComponent(pathname));
    } catch {
      // A malformed percent escape is the client's error, not a reason to take
      // the server down in the middle of a capture.
      response.writeHead(400);
      response.end();
      return;
    }
    if (!path.startsWith(ROOT)) {
      response.writeHead(403);
      response.end();
      return;
    }
    readFile(path).then(
      (data) => {
        response.writeHead(200, {
          'content-type': TYPES.get(extname(path).toLowerCase()) || 'application/octet-stream',
        });
        response.end(data);
      },
      () => {
        response.writeHead(404);
        response.end();
      },
    );
  });
  await new Promise((listening) => server.listen(0, '127.0.0.1', listening));
  return { server, origin: `http://127.0.0.1:${server.address().port}` };
}

/* Runs in the page: draw the capture (and the stored JPEG, when there is one)
   at the thumbnail size, then either encode the result or measure the distance
   between the two. One canvas path for both modes, so the check compares the
   same pixels a write would have produced. */
async function drawAndMeasure({ source, stored, width, height, quality }) {
  const load = (src) =>
    new Promise((resolve, reject) => {
      const element = new Image();
      element.onload = () => resolve(element);
      element.onerror = reject;
      element.src = src;
    });
  const draw = async (src) => {
    const image = await load(src);
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d', { alpha: false });
    context.imageSmoothingEnabled = true;
    context.imageSmoothingQuality = 'high';
    context.drawImage(image, 0, 0, width, height);
    return { canvas, context };
  };

  const fresh = await draw(source);
  if (!stored) return { jpeg: fresh.canvas.toDataURL('image/jpeg', quality).split(',')[1] };

  const saved = await draw(stored);
  const rendered = fresh.context.getImageData(0, 0, width, height).data;
  const existing = saved.context.getImageData(0, 0, width, height).data;
  let total = 0;
  let strong = 0;
  for (let index = 0; index < rendered.length; index += 4) {
    const difference =
      (Math.abs(rendered[index] - existing[index]) +
        Math.abs(rendered[index + 1] - existing[index + 1]) +
        Math.abs(rendered[index + 2] - existing[index + 2])) /
      3;
    total += difference;
    if (difference > 24) strong += 1;
  }
  const count = width * height;
  return { mean: total / count, strong: (strong / count) * 100 };
}

const samples = cards();
const playwright = await loadPlaywright({ harness: false, engines: false });
const { server, origin } = process.env.THUMBS_URL
  ? { server: null, origin: process.env.THUMBS_URL.replace(/\/$/, '') }
  : await serve();
const browser = await playwright.chromium.launch();
const page = await browser.newPage({ viewport: VIEWPORT, deviceScaleFactor: SCALE });
const problems = [];

console.log(
  `Chromium · ${VIEWPORT.width}×${VIEWPORT.height} at ${SCALE}× → ${SIZE.width}×${SIZE.height} JPEG q${QUALITY}${check ? ' · check only' : ''}`,
);

try {
  for (const sample of samples) {
    const path = relative(ROOT, sample.file);
    const pagePath = relative(ROOT, join(ROOT, sample.page));
    const response = await page.goto(`${origin}/${sample.page}`, { waitUntil: 'load' });
    if (!response || !response.ok()) {
      // A missing page would otherwise screenshot a blank 404 body and report
      // that image as the page's thumbnail.
      problems.push(path);
      console.log(`FAIL  ${path}: ${sample.page} answered ${response ? response.status() : 'nothing'} — nothing captured`);
      continue;
    }
    await page.evaluate(() => document.fonts.ready);
    await page.waitForTimeout(SETTLE);
    const capture = await page.screenshot({ type: 'png' });

    if (!check) {
      const { jpeg } = await page.evaluate(drawAndMeasure, {
        source: `data:image/png;base64,${capture.toString('base64')}`,
        width: SIZE.width,
        height: SIZE.height,
        quality: QUALITY,
      });
      const existed = existsSync(sample.file);
      writeFileSync(sample.file, Buffer.from(jpeg, 'base64'));
      console.log(`PASS  ${path}: ${existed ? 'rewritten' : 'written'}, ${readFileSync(sample.file).length} bytes`);
      continue;
    }

    if (!existsSync(sample.file)) {
      problems.push(path);
      console.log(`FAIL  ${path}: no thumbnail yet — run npm run thumbs`);
      continue;
    }

    const difference = await page.evaluate(drawAndMeasure, {
      source: `data:image/png;base64,${capture.toString('base64')}`,
      stored: `data:image/jpeg;base64,${readFileSync(sample.file).toString('base64')}`,
      width: SIZE.width,
      height: SIZE.height,
    });
    const matches = difference.mean <= MATCH.mean && difference.strong <= MATCH.strong;
    if (!matches) problems.push(path);
    console.log(
      `${matches ? 'PASS' : 'FAIL'}  ${path}: ${matches ? 'matches' : 'differs from'} ${pagePath}` +
        ` (mean ${difference.mean.toFixed(2)} of 255, ${difference.strong.toFixed(2)}% of pixels over 24)` +
        (matches ? '' : ' — run npm run thumbs'),
    );
  }
} finally {
  await page.close();
  await browser.close();
  if (server) server.close();
}

if (check) {
  console.log(
    `\n${problems.length ? 'FAIL' : 'PASS'}  ${samples.length - problems.length} of ${samples.length} thumbnails match the pages`,
  );
}
process.exitCode = problems.length ? 1 : 0;
