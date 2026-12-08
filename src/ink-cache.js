/* The measured ink heights, kept in a bounded cache.

   The key is the whole font shorthand (style, weight, size and family), so a
   page that sets a dozen sizes on a dozen faces would otherwise keep every one
   of them for the life of the document: nothing ever removed an entry except a
   font load. Reading an entry counts as a use, so the faces a page keeps drawing
   stay and the ones it drew once fall out first.

   Kept out of the element so a test can drive the eviction without a canvas. */

export const INK_CACHE_LIMIT = 64;

export function createBoundedCache(limit = INK_CACHE_LIMIT) {
  if (!Number.isInteger(limit) || limit < 1) {
    throw new RangeError(`a cache limit must be a positive integer, got ${limit}`);
  }
  const entries = new Map();
  return {
    get(key) {
      if (!entries.has(key)) return undefined;
      const value = entries.get(key);
      // Re-insert so Map's order is the recency order: oldest first.
      entries.delete(key);
      entries.set(key, value);
      return value;
    },
    set(key, value) {
      entries.delete(key);
      entries.set(key, value);
      while (entries.size > limit) entries.delete(entries.keys().next().value);
    },
    has(key) {
      return entries.has(key);
    },
    get size() {
      return entries.size;
    },
    get limit() {
      return limit;
    },
    clear() {
      entries.clear();
    },
  };
}
