/* The three life-table script letters, bundled so \lx, \Lx and \Dx render on a
   system with no math face installed: a WOFF2 subset of Latin Modern Math
   holding U+2113, U+2112 and U+1D49F and nothing else. The subset is renamed
   "Act Life Script" as GUST Font License clause 1 and the font's manifest
   request, and its name table carries the upstream copyright plus a notice of
   the changes, which is what LPPL 1.3c clause 6 asks for. The licences and the
   full log of the changes are in licenses/, and README2 records the provenance.

   It is a data URI because the face has to be registered from script: an
   @font-face inside a shadow root's constructed stylesheet is not applied by
   Chromium (measured: the same bytes render when declared for the document and
   are ignored in the shadow sheet, which left these letters on the system
   fallback), and a component cannot ship a file a page has to fetch. At 3144
   bytes of WOFF2 (4192 of base64) it costs less than a rule. */
export const lifeScriptFont = [
  'data:font/woff2;base64,',
  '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',
].join('');

export const lifeScriptFamily = 'Act Life Script';
export const lifeScriptRange = 'U+2112-2113, U+1D49F';

let registered = false;

/* Register the face with the document, once. The stylesheet only names the
   family: every element in the page then draws these three glyphs from the
   bundle, and unicode-range keeps the face off every other character. */
export function registerLifeScriptFont(doc = globalThis.document) {
  if (registered || !doc || !doc.fonts || typeof FontFace === 'undefined') return null;
  try {
    const face = new FontFace(lifeScriptFamily, `url(${lifeScriptFont})`, {
      unicodeRange: lifeScriptRange,
    });
    doc.fonts.add(face);
    registered = true;
    return face;
  } catch {
    return null;
  }
}
