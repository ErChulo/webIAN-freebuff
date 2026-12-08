#!/usr/bin/env node
/* Rebuild the gallery thumbnails in demo/public/gallery, or check the ones on
   disk against a fresh render.

   The capture is fixed here instead of inferred from the images that exist:
   Chromium at a 1000x625 viewport with deviceScaleFactor 2, so every sample is
   laid out at the width its card was designed for; the 2000x1250 capture is
   drawn down to 640x400 (both are 8:5, so the reduction is uniform) and encoded
   as JPEG at quality 0.82. Every card goes through the same path, so a page
   that moved shows up as a changed file rather than a slightly different crop.

   The sample list is read from demo/views/gallery.js through
   tools/gallery-cards.mjs, the same parser the browser-free test uses: a card
   added without a thumbnail fails here, and a shot that no card names is never
   written. A page that does not answer 200, or whose components did not render
   because dist/ is missing, is never captured — a thumbnail of the prose left
   behind would be worse than none, because the next check would bless it.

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

import { galleryCards } from './gallery-cards.mjs';
import { loadPlaywright } from './pdf-deltas/load-playwright.mjs';

const ROOT = fileURLToPath(new URL('../', import.meta.url));
const CARDS = join(ROOT, 'demo/views/gallery.js');
const SHOTS = join(ROOT, 'demo/public/gallery');
const BUNDLE = 'dist/actuarial-symbols.esm.js';

const VIEWPORT = { width: 1000, height: 625 };
const SCALE = 2;
const SIZE = { width: 640, height: 400 };
const QUALITY = 0.82;
const SETTLE = 900;

/* A fresh render and the stored JPEG of that same render differ by the
   encoder's loss only: measured at 0.50-1.81 mean of 255 across the five pages,
   with at most 0.13% of pixels over 24. A capture shifted by one pixel measures
   8.28 mean and 7.7% over 24, and a one-glyph edit 0.51% over 24, so 0.3 keeps
   2.3x headroom over the encoder and still fails those. A change that moves no
   more pixels than the encoder's loss is below what a whole-page check sees. */
const MATCH = { mean: 3, strong: 0.3 };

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

function samples() {
  let cards;
  try {
    cards = galleryCards(readFileSync(CARDS, 'utf8'));
  } catch (error) {
    fail(`${relative(ROOT, CARDS)}: ${error.message}`);
  }
  return cards.map(({ id, shot, page }) => {
    if (!existsSync(join(ROOT, page))) {
      fail(`${relative(ROOT, CARDS)}: card "${id}" points at ${page}, which does not exist`);
    }
    return { id, page, file: join(SHOTS, shot) };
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
    return { canvas, context, image };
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
  return {
    mean: total / count,
    strong: (strong / count) * 100,
    stored: [saved.image.naturalWidth, saved.image.naturalHeight],
  };
}

const gallery = samples();
if (!existsSync(join(ROOT, BUNDLE))) {
  fail(`${BUNDLE} is missing — run npm run build, or every page renders without the notation`);
}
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
  for (const sample of gallery) {
    const path = relative(ROOT, sample.file);
    // One unreadable file must not abandon the other four: a corrupt JPEG
    // rejects inside page.evaluate and would otherwise end the whole run.
    try {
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
      // Without the bundle the pages still answer 200: they are just prose with
      // unrendered elements. A thumbnail of that is worse than none, because the
      // next --check would bless it.
      const ready = await page.evaluate(() => {
        const atoms = [...document.querySelectorAll('act-math')];
        // childNodes, not childElementCount: three components in report.html
        // draw as a bare text node and are rendered all the same.
        const drawn = atoms.filter(
          (element) => element.shadowRoot && element.shadowRoot.childNodes.length > 0,
        ).length;
        return { defined: Boolean(customElements.get('act-math')), atoms: atoms.length, drawn };
      });
      if (!ready.defined || ready.atoms === 0 || ready.drawn === 0) {
        problems.push(path);
        console.log(
          `FAIL  ${path}: the notation did not render (${ready.drawn} of ${ready.atoms} components, act-math ${ready.defined ? 'defined' : 'undefined'}) — run npm run build`,
        );
        continue;
      }
      if (ready.drawn < ready.atoms) console.log(`note  ${path}: ${ready.drawn} of ${ready.atoms} components drew`);
      const capture = await page.screenshot({ type: 'png' });

      if (!check) {
        const { jpeg } = await page.evaluate(drawAndMeasure, {
          source: `data:image/png;base64,${capture.toString('base64')}`,
          width: SIZE.width,
          height: SIZE.height,
          quality: QUALITY,
        });
        const existed = existsSync(sample.file);
        const bytes = Buffer.from(jpeg, 'base64');
        writeFileSync(sample.file, bytes);
        console.log(`PASS  ${path}: ${existed ? 'rewritten' : 'written'}, ${bytes.length} bytes`);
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
      if (difference.stored[0] !== SIZE.width || difference.stored[1] !== SIZE.height) {
        // The pixel comparison would fail too, but not say why: a 2x capture or
        // a thumbnail cut to another shape is a wrong file, not a moved page.
        problems.push(path);
        console.log(
          `FAIL  ${path}: the file is ${difference.stored[0]}×${difference.stored[1]}, not ${SIZE.width}×${SIZE.height} — run npm run thumbs`,
        );
        continue;
      }
      const matches = difference.mean <= MATCH.mean && difference.strong <= MATCH.strong;
      if (!matches) problems.push(path);
      console.log(
        `${matches ? 'PASS' : 'FAIL'}  ${path}: ${matches ? 'matches' : 'differs from'} ${pagePath}` +
          ` (mean ${difference.mean.toFixed(2)} of 255, ${difference.strong.toFixed(2)}% of pixels over 24)` +
          (matches ? '' : ' — run npm run thumbs'),
      );
    } catch (error) {
      problems.push(path);
      const reason = String(error?.message ?? error).split('\n')[0];
      console.log(
        `FAIL  ${path}: could not ${check ? 'compare against the stored image' : 'capture the page'} (${reason})`,
      );
    }
  }
} finally {
  await page.close();
  await browser.close();
  if (server) server.close();
}

if (check) {
  console.log(
    `\n${problems.length ? 'FAIL' : 'PASS'}  ${gallery.length - problems.length} of ${gallery.length} thumbnails match the pages`,
  );
}
process.exitCode = problems.length ? 1 : 0;
