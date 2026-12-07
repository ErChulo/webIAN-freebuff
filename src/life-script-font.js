/* The three life-table script letters, bundled so \lx, \Lx and \Dx render on a
   system with no math face installed: a WOFF2 subset of Latin Modern Math
   holding U+2113, U+2112 and U+1D49F and nothing else. The subset is renamed
   "Act Life Script" as GUST Font License clause 1 and the font's manifest
   request, and its name table carries the upstream copyright plus a notice of
   the changes, which is what LPPL 1.3c clause 6 asks for. The licences and the
   full log of the changes are in licenses/, and README2 records the provenance.

   It is a data URI rather than a file because the shadow stylesheet is
   constructed from a string and has no base URL of its own: a relative url()
   there would resolve against the page, which a component cannot rely on. At
   3004 bytes of WOFF2 (4008 of base64) it costs less than a rule. */
export const lifeScriptFont = [
  'data:font/woff2;base64,',
  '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',
].join('');
