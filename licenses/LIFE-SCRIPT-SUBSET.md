# Act Life Script — the bundled subset of Latin Modern Math

The repository's `src/life-script-font.js` carries a WOFF2 face named **Act Life
Script**, embedded in every `dist/` bundle, and registers it with the document (`document.fonts`) under a `unicode-range` of
`U+2112-2113, U+1D49F`, so that `\lx`, `\Lx` and `\Dx` render on a system with no
math face installed. It is registered from script rather than declared in the
stylesheet because Chromium does not apply an `@font-face` that lives in a
shadow root's constructed stylesheet (measured).

## The Work it derives from

Latin Modern Math, version 1.959 (5 September 2014), by Bogusław Jackowski,
Piotr Strzelczyk and Piotr Pianowski (on behalf of TeX Users Groups), released
under the GUST Font License ([GUST-FONT-LICENSE.txt](GUST-FONT-LICENSE.txt)),
which is an instance of the LaTeX Project Public License 1.3c
([LPPL-1.3c.txt](LPPL-1.3c.txt)). Its manifest
(`MANIFEST-Latin-Modern-Math.txt`, shipped with the font) lists the names GUST
clause 1 asks derived works to change: the menu names `Latin Modern Math` and
`LatinModernMath-Regular`.

The Work itself is the `lm-math` package on CTAN,
<https://ctan.org/pkg/lm-math>, file
`fonts/opentype/public/lm-math/latinmodern-math.otf`.

## The changes, exactly

One subsetting run with fontTools 4.69.1:

```bash
pyftsubset latinmodern-math.otf --unicodes=U+2113,U+2112,U+1D49F \
  --flavor=woff2 --output-file=lm-subset.woff2 --name-IDs='*' \
  --layout-features='*'
```

then name records 1, 4, 6 and 16 set to `Act Life Script` / `ActLifeScript`,
records 5 and 10 added, and the file saved as WOFF2 again.

- **Glyphs**: the three above and nothing else; the subset's cmap holds exactly
  U+2112, U+2113 and U+1D49F.
- **Outlines and metrics**: the upstream ones. The `hmtx` table for those glyphs
  is identical to the source's, which is why bundling the subset leaves every
  measured row in [`refs/render-deltas.md`](../refs/render-deltas.md) unchanged.
- **Name records**: the upstream copyright notice (name ID 0) is kept verbatim;
  the family and PostScript names are replaced; name ID 5 records
  `Version 1.959 (Act Life Script subset, actuarial-symbols)`; name ID 10 states
  that the face is a modified subset, what was changed, where this log is, and
  where to obtain the unmodified Work.
- **Hinting**: kept. A first cut dropped it (`--no-hinting`) and that alone moved one
  measured row — `\Dx`'s foot by 0.01 em — so the hinting stays, and with it every row
  of [`refs/render-deltas.md`](../refs/render-deltas.md) is unchanged.
- **Size**: 3,144 bytes, carried as a base64 data URI.

## What the licences ask for, and where it is met

| Requirement | Where it is met |
| :-- | :-- |
| GUST clause 1 asks that derived works rename the fonts listed in the manifest — a request, not a legal condition | Family, full and PostScript names replaced; neither of the manifest's menu names survives in the face |
| LPPL 1.3c 6a: a modified component identifies itself as modified wherever it identifies itself to the user | Name IDs 1, 4, 6 and 16 no longer claim to be Latin Modern; ID 5 says "subset" |
| LPPL 1.3c 6b: a prominent notice of the nature of the changes, or a reference to another file distributed with the derived work that logs them | Name ID 10 in the font points here; this file is that log |
| LPPL 1.3c 6c: nothing may imply the original authors support the derived work | Name ID 10 says they provide no support, and none is offered on their behalf |
| LPPL 1.3c 6d: distribute the unmodified Work, or information sufficient to obtain it | The Work is named, versioned, and linked to its CTAN package above |
| The licence texts travel with the work | This directory ships both; `package.json`'s `files` includes `licenses` |

The library's own code is MIT ([`LICENSE`](../LICENSE)). The font bytes in the repository's
`src/life-script-font.js` and in the shipped `dist/` bundles are the derived font
above, under the GUST Font License / LPPL 1.3c. Each bundle opens with a short
notice naming the font, its copyright and these licence files.
