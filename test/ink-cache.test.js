import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { createBoundedCache, INK_CACHE_LIMIT } from '../src/ink-cache.js';

test('H2: the cache evicts the least recently used entry, not the newest', () => {
  const cache = createBoundedCache(4);
  for (let i = 0; i < 4; i += 1) cache.set(`k${i}`, i);
  assert.equal(cache.size, 4);
  assert.equal(cache.get('k0'), 0, 'a hit');
  cache.set('k4', 4); // over the limit: k1 was the least recently used
  assert.equal(cache.has('k0'), true, 'the entry that was read has to survive');
  assert.equal(cache.has('k1'), false, 'the untouched entry is the one to drop');
  assert.equal(cache.size, 4);
  assert.equal(cache.limit, 4);
});

test('H2: overwriting a key does not grow the cache', () => {
  const cache = createBoundedCache(2);
  cache.set('a', 1);
  cache.set('a', 2);
  cache.set('b', 3);
  assert.equal(cache.size, 2);
  assert.equal(cache.get('a'), 2);
  cache.set('c', 4);
  assert.equal(cache.has('b'), false, 'the overwrite must not count as a second entry');
  assert.equal(cache.has('a'), true);
});

test('H2: the shipped cache is bounded and clearing keeps its limit', () => {
  assert.equal(INK_CACHE_LIMIT, 64);
  const cache = createBoundedCache();
  for (let i = 0; i < INK_CACHE_LIMIT * 3; i += 1) cache.set(`font-${i}`, i);
  assert.equal(cache.size, INK_CACHE_LIMIT);
  cache.clear();
  assert.equal(cache.size, 0);

  const source = readFileSync(new URL('../src/actuarial-symbols.js', import.meta.url), 'utf8');
  assert.match(source, /const inkCache = createBoundedCache\(\);/, 'the element must use the bounded cache');
  assert.equal(/const inkCache = new Map\(\)/.test(source), false, 'the unbounded map must be gone');
});

test('H2: a limit that cannot evict is refused', () => {
  assert.throws(() => createBoundedCache(0), RangeError);
  assert.throws(() => createBoundedCache(-1), RangeError);
  assert.throws(() => createBoundedCache(1.5), RangeError);
});
