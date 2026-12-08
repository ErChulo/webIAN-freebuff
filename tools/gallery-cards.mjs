// The gallery cards are the one list of samples: demo/views/gallery.js renders
// them, tools/gallery-thumbs.mjs captures a thumbnail for each, and
// test/gallery-thumbs.test.js checks the files. The parser lives here so the
// writer and the checker cannot disagree about what a card is; it throws rather
// than exiting, because the script and the test report failures differently.
//
// The cards are `{ id, title, shot, alt, href, path, tags, blurb }` literals in
// one array. Each match is anchored on its own `{`, and the number of matches
// has to equal the number of `id:` fields in that array, so a card that loses a
// `shot` or an `href` fails instead of borrowing the next card's.
export function galleryCards(source) {
  const array = source.match(/const SAMPLES = \[([\s\S]*?)\n\];/);
  if (!array) throw new Error('no SAMPLES array');
  const found = [
    ...array[1].matchAll(/\{\s*id: '([^']+)'[\s\S]*?shot: 'gallery\/([^']+)'[\s\S]*?href: 'examples\/([^']+)'/g),
  ];
  const declared = (array[1].match(/id: '/g) || []).length;
  if (declared === 0 || found.length !== declared) {
    throw new Error(`${declared} cards, ${found.length} parsed — every card needs id, shot and href`);
  }
  return found.map(([, id, shot, page]) => ({ id, shot, page: `examples/${page}` }));
}
