/* The shadow stylesheet is only needed once a component runs in a browser: a
   bundle imported in plain Node (SSR, a build step, the dist import test) has
   no CSSStyleSheet and must still hand out renderTex() and the classes. */
export const css = `
  /* The life-table script letters (\ell, \mathcal{L}, \mathcal{D}) come from a
     bundled subset first, so they render on a machine with no math face at
     all. The face is registered with the document from src/life-script-font.js
     instead of being declared here: Chromium does not apply an @font-face that
     lives in a shadow root's constructed stylesheet (measured), so a rule here
     was ignored and the letters fell back. */
  :host {
    display: inline-flex;
    align-items: baseline;
    vertical-align: baseline;
    font-family: inherit;
    font-size: inherit;
    line-height: 1;
    white-space: nowrap;
    --act-script-scale: 0.68;
    /* The frequency (m) and the precedence numbers are set a step below what
       they sit on, as the manual's scriptscript style sets them. */
    --act-freq-scale: 0.85;
    --act-preced-scale: 0.75;
    --act-script-gap: 0.04em;
    /* Corner-script baselines, in em of the principal symbol. TeX raises a
       superscript 0.36em and drops a subscript 0.15em below the baseline. */
    --act-script-rise: 0.36;
    --act-status-drop: 0.15;
    /* Room kept above and below the symbol so inline text never collides. */
    --act-row-offset: 0.36em;
    --act-stroke: max(1px, 0.065em);
    /* The ink heights of the host face -- --act-xh, --act-cap and --act-asc --
       are deliberately not declared here. A custom property inherited from
       :root loses to any declaration on the element, so a default in this
       block would quietly beat the value an author sets; the element writes
       them on itself only while they are unset, and every rule below that
       reads them carries the fallback (1ex, 0.72em, 0.73em) inline. A face
       whose ex unit is not its x-height would otherwise drop the angle rule
       onto the letter it is supposed to clear. */
    --act-twolet-kern: -0.07em;
    /* The angle's stroke tail, stated once for the whole stylesheet: the two
       .angl::after rules draw it, .script .angl.cap drops by it, and the
       element reads the same property back to tuck a precedence number under
       an angle, so the drawn foot and the tuck cannot part. It sits on :host
       rather than on .angl because a declaration on .angl beats a value the
       page inherits, which would leave the tail beyond the page's reach; an
       author rule on the symbol wins over a :host declaration, so retuning it
       there moves the stroke and the tuck together. */
    --act-angle-tail: 0.26em;
  }

  /* 4-corner script layout. The corners and the principal share one line, so
     every one of them takes its baseline from the same place. */
  .grid {
    display: inline-block;
    padding: var(--act-row-offset) 0;
    line-height: 1;
  }

  /* A column of scripts. Its baseline is the baseline of its last line box -
     the lower script - and the shift below is a pure baseline offset, so the
     status lands just under the principal's baseline in every typeface. */
  .scripts {
    display: inline-block;
    vertical-align: calc(-1 * var(--act-status-drop) * 1em);
  }
  .scripts.left { text-align: right; }
  .scripts.right { text-align: left; }

  /* Corner scripts are scaled exactly once, as a unit: a status keeps its
     letters, its colon and its actuarial angle at this one size. */
  .script {
    display: block;
    font-size: calc(var(--act-script-scale) * 1em);
    line-height: 1;
  }

  /* The upper script is lifted until its own baseline is --act-script-rise
     above the principal's: the margin is the distance wanted between the two
     baselines minus the line box the scripts already occupy. */
  .script.ul,
  .script.ur {
    margin-bottom: calc(
      (var(--act-script-rise) + var(--act-status-drop)) / var(--act-script-scale) * 1em - 1em
    );
  }

  /* A superscript with a subscript set under it clears that subscript, as TeX
     does (appendix G, rule 18): measured 0.54em from the actuarialsymbol PDF,
     against 0.36em for a superscript that stands alone. The mark sits on the
     corner that holds both scripts, so a lone one is never lifted. */
  .scripts.stacked .script.ul,
  .scripts.stacked .script.ur {
    margin-bottom: calc(
      (0.54 + var(--act-status-drop)) / var(--act-script-scale) * 1em - 1em
    );
  }

  /* The prefix's stacked left corner hangs lower than a status does. Measured
     on the PDF's \paidup*[k][h], the lower script sits 0.335em under the
     principal's baseline with the pair 0.70em apart, which puts the upper
     script on the ordinary script rise; a single left script keeps the
     status drop. The column is dropped by the difference, so the corner
     clears the prefix letter instead of riding at status height. */
  .prefix-cell .scripts.stacked {
    vertical-align: calc(
      (var(--act-script-rise) - 0.54 - var(--act-status-drop)) * 1em
    );
  }

  .principal {
    display: inline-block;
    vertical-align: baseline;
    padding: 0 var(--act-script-gap);
  }

  /* Extended \\actsymb prefix for \\premium, \\reserve, \\paidup */
  .prefix-wrap {
    display: inline-flex;
    align-items: baseline;
  }
  .prefix-cell {
    margin-right: 0.02em;
  }

  /* \premium, \reserve and \paidup put the benefit's whole grid inside the
     parentheses, so that nested .grid brings its row clearance a second time:
     0.72em of empty height, which opened the line spacing in running text
     (measured 101.77px against the flat form's 72.98px at 40px). The outer
     grid already reserves that room, so the nested one contributes none. Block
     padding only: an inline-block's glyphs sit on its baseline either way, so
     they do not move, and the 0.08em of duplicated inline gap stays because
     removing it would shift the benefit by 0.04em (measured 3.19px at 40px). */
  .prefix-wrap .principal .grid {
    padding-block: 0;
  }

  /* Two-letter symbols \\twoletsymb e.g. (IA), (DA) */
  .twolet {
    display: inline-flex;
    align-items: baseline;
  }
  .twolet-second {
    margin-left: var(--act-twolet-kern);
  }
  /* \\Ia, \\Is, \\Da and \\Ds are kerned by half the insurance kern. */
  .twolet-second.tight {
    margin-left: calc(var(--act-twolet-kern) * 0.5);
  }
  /* The (m) index of \\ImA and \\DmA rides above the first letter. */
  /* \\ImA and \\DmA raise an (m) index over the first letter. The pair is a
     flex row, where vertical-align does not apply, so the index is lifted with
     a relative offset instead. The rise is stated in em of the principal; the
     span's own em is the script size, so the two are converted first. */
  .twolet-sup {
    position: relative;
    /* The rise is wanted in em of the principal, and this span's em is the
       frequency size, so the divisor is both scales, not the corner one. */
    top: calc(
      -1 * var(--act-script-rise) /
      (var(--act-script-scale) * var(--act-freq-scale)) * 1em
    );
    font-size: calc(var(--act-script-scale) * var(--act-freq-scale) * 1em);
    line-height: 1;
  }
  /* The payment frequency [(m)]: one step below the corner script that holds
     it, so it reads as an index instead of as part of the status. */
  .freq {
    font-size: calc(var(--act-freq-scale) * 1em);
    line-height: 1;
  }

  /* Actuarial Angle (\\angl). actuarialangle hangs the rule one \overbarkern
     above the enclosed symbol, so it follows the x-height, not the font's
     ascent. A fixed box height cannot do that: the box top lands wherever the
     font puts the line box's baseline, which in a text face is the x-height
     itself, and the rule then cuts through the letters. The zero-size marker
     raises the box top to 1ex plus that gap (the same device the roof uses)
     and the rule is painted as a background across the box, so the bracket
     clears the symbol in any font at any size. */
  .angl {
    position: relative;
    display: inline-block;
    line-height: 0;
    /* The content's line box is zero-height, so the marker alone sets the box
       top; the height repeats the marker's offset so the box ends exactly on
       the enclosed baseline, which is where the right stroke has to start its
       tail. */
    height: calc(var(--act-xh, 1ex) + 0.12em + var(--act-stroke));
    vertical-align: baseline;
    padding: 0 calc(0.14em + var(--act-stroke)) 0 0.04em;
    margin-left: 0.04em;
    background-image: linear-gradient(currentColor, currentColor);
    background-repeat: no-repeat;
    background-position: 0 0;
    background-size: 100% var(--act-stroke);
  }
  .angl::before {
    content: "";
    display: inline-block;
    width: 0;
    height: 0;
    vertical-align: calc(var(--act-xh, 1ex) + 0.12em + var(--act-stroke));
  }
  /* actuarialangle reads the height of the enclosed box, so a capital lifts the
     rule to the cap height instead of letting it cut through the letter, and a
     lowercase ascender (k, d, b…) lifts it to its own ink height, which in a
     text face reaches above the cap: at the x-height the rule cut through k.
     A capital also drops the enclosed letter: the package sets \angl{K}'s K
     0.307em below the principal's baseline where \angl{n}'s n sits 0.155em, and
     hangs the same stroke from each. The status already sits 0.15em down, so
     the rest — the capital's old foot (0.33em) less the one tail (0.26em of the
     style em, 0.177em of the text em) — is the drop, not more stroke. */
  .angl.cap {
    height: calc(var(--act-cap, 0.72em) + 0.12em + var(--act-stroke));
  }
  /* Both drops belong to a status, not to the angle itself: an inline
     \angl{K} or \anglk sits on the line it is set on, and only a scripted one
     has a baseline of its own to lower. */
  .script .angl.cap {
    top: calc(0.33em / var(--act-script-scale) - var(--act-angle-tail));
  }
  .angl.cap::before {
    vertical-align: calc(var(--act-cap, 0.72em) + 0.12em + var(--act-stroke));
  }
  /* An ascender's enclosed baseline is a class value like a capital's: the
     package sets the enclosed k — and d, b, h, l, all measured by
     tools/pdf-deltas/measure-angle.py — 0.334em below the principal's
     baseline, against 0.155em for an x-height letter and 0.307em for a
     capital, and hangs the same stroke from each. The status already sits
     --act-status-drop down, so the rest of that drop belongs to the letter. */
  .angl.asc {
    height: calc(var(--act-asc, 0.73em) + 0.12em + var(--act-stroke));
  }
  .script .angl.asc {
    top: calc((0.334 - var(--act-status-drop)) / var(--act-script-scale) * 1em);
  }
  .angl.asc::before {
    vertical-align: calc(var(--act-asc, 0.73em) + 0.12em + var(--act-stroke));
  }
  /* The right stroke hangs from the rule down past the enclosed baseline, as
     actuarialangle's vrule does. The package takes its depth from a mathstrut
     in the angle's own math style, so it is one length for every enclosure,
     not one per letter: a local typeset of \angl{n}, \angl{k} and \angl{K}
     measures 0.261em of that style's em each time (0.177em of the text em at
     the 0.68 script scale), checked against the manual's own \angl{n} and
     \angl{K} before use. See tools/pdf-deltas/measure-angle.py. The angle's em
     is the script em, so --act-angle-tail is stated in it directly, on the
     .angl rule above, and read back by the element for the tuck. */
  .angl::after {
    content: "";
    position: absolute;
    top: 0;
    right: 0;
    width: var(--act-stroke);
    height: calc(100% + var(--act-angle-tail));
    background: currentColor;
    pointer-events: none;
  }
  /* An ascender gets the same foot as an x-height letter, because the tail is
     the mathstrut's depth and not the letter's. Stated rather than inherited. */
  .angl.asc::after {
    height: calc(100% + var(--act-angle-tail));
  }

  /* Joint overline (\\joint) and joint-status roof (\\overanglebracket /
     \\group). actuarialangle hangs its rule one \\overbarkern above the
     enclosed symbol, so the rule follows the x-height and not the font's
     ascent: the zero-size marker is raised by the measured x-height plus that
     gap, and the content's own line boxes are zero-height so nothing else
     lifts the top of the box above the marker. */
  .roof,
  .overline {
    position: relative;
    display: inline-block;
    line-height: 0;
    vertical-align: baseline;
    padding: 0 0.05em;
  }
  /* The roof's bar ends where its legs begin. Measured on the PDF's
     \group{xy}, the rule runs 0.15 script-em past the leftmost ink and 0.08
     past the right, with the legs hanging from the ends and their feet splayed
     outwards below. 0.10em of padding reproduces that margin in a text face,
     whose letters carry side bearings the math italic x does not. */
  /* A leg is a stroke of width \\actstroke rotated about its top centre by
     20.6deg, so its foot lands outside the element's box: h*sin 20.6deg plus
     half a stroke, about 0.16em at any size. That ink used to belong to
     nothing, and a roof at the end of a line pushed the printed page sideways
     by 3px in Firefox. The rule keeps the margins measured on the PDF, so the
     overhang is reserved round the box instead: padding on both sides, with
     the rule and its legs inset by the same amount, which leaves the drawn
     geometry exactly where it was and puts the feet inside the box. */
  .roof {
    --act-roof-reserve: calc(0.34ex + 0.5 * var(--act-stroke));
    padding: 0 calc(0.1em + var(--act-roof-reserve));
  }
  .roof::before,
  .overline::before {
    content: "";
    display: inline-block;
    width: 0;
    height: 0;
    vertical-align: calc(var(--act-xh, 1ex) + 0.12em + var(--act-stroke));
  }
  .roof::after,
  .overline::after {
    content: "";
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    border-top: var(--act-stroke) solid currentColor;
    pointer-events: none;
  }
  /* The roof's rule stops where its legs begin, inside the reserved box. The
     overline has no legs, so it keeps the whole of its padding as rule. */
  .roof::after {
    left: var(--act-roof-reserve);
    right: var(--act-roof-reserve);
  }
  /* The roof's legs splay outwards under the rule the way \\overanglebracket
     draws them: 0.3ex across for 0.8ex down, the foot level with the rule's
     end and the head clear of the letters. */
  /* The leg pivots at its top centre, so one of its top corners rises half a
     stroke times sin 20.6deg above the rule; the leg starts that much lower so
     nothing pokes out and is that much longer so its foot still lands level
     with the rule's end. */
  .roof-leg {
    position: absolute;
    top: calc(0.5 * var(--act-stroke) * 0.3518);
    width: var(--act-stroke);
    height: calc(0.8544ex + 0.5 * var(--act-stroke) * 0.3518);
    background: currentColor;
    transform-origin: top center;
    pointer-events: none;
  }
  .roof-leg-l {
    left: var(--act-roof-reserve);
    transform: rotate(20.6deg);
  }
  .roof-leg-r {
    right: var(--act-roof-reserve);
    transform: rotate(-20.6deg);
  }
  /* A status that holds a capital lifts the rule from the x-height to the cap
     height, the way \\overbracket follows the box it covers. */
  .roof.cap::before,
  .overline.cap::before {
    vertical-align: calc(var(--act-cap, 0.72em) + 0.12em + var(--act-stroke));
  }
  /* Wrapped around a whole symbol the rule rides the grid's padding box, a row
     offset above the ink; drop it to the usual clearance above the top script
     instead, legs and all. */
  .roof:has(.grid)::after,
  .overline:has(.grid)::after {
    top: calc(var(--act-row-offset) - 0.12em);
  }
  .roof:has(.grid) .roof-leg {
    top: calc(var(--act-row-offset) - 0.12em + 0.5 * var(--act-stroke) * 0.3518);
  }

  /* Precedence Stacking (\\nthtop / \\nthbottom): the status keeps its own
     baseline and the number hangs above or below it, so a stacked status
     stays on the line instead of dropping half a line. */
  .preced-wrap {
    display: inline-block;
    position: relative;
    vertical-align: baseline;
    line-height: 1;
  }
  /* TeX sets a precedence number in the same \scriptstyle as the status it
     sits on; --act-preced-scale keeps it a deliberate optical step below that
     status, so the index reads as a marker rather than as a second letter. */
  .preced-num {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    font-size: calc(var(--act-preced-scale) * 1em);
    line-height: 1;
    white-space: nowrap;
  }
  /* A stacked number hangs from the edge of the status line box, and the top
     of that box is a full font ascent above the cap. The tuck was 0.19em when
     the index was a script digit; at --act-preced-scale (0.75) the digit's
     ascent is smaller, so its ink fell 0.18em toward the letter and the tuck
     is smaller by the same amount. Re-measured on \\term, \\termxn, \\nthtop and
     \\group. */
  .preced-wrap > .preced-num:first-child { bottom: calc(100% - 0.01em); }
  /* A number under a status hangs from the same edge, but the manual sets it
     further down, and by an amount that depends on the status: \nthbottom puts
     it a constant \nthbottomsep below the status's box, so a letter with a
     descender carries its number lower. Measured on p7's
     \\actsymb{A}{\\nthtop{3}{x}\\nthbottom{1}{y}\\nthbottom{2}{z}} the two
     numbers sit 0.206 em apart, which is the italic y's own ink depth (0.207),
     and the typeset's single number under z sits 0.16 em higher than that.
     With the rule at top: 100% an index sat at 0.68 em, so the manual's tucks
     are 0.32 em of the index's own font (0.51 of the principal's) and 0.70 em
     when the status descends; both sit 0.15 em higher here (0.17 and 0.55 em),
     because at display sizes a lone index read too far from the status it
     marks. The element measures the status to pick between them, and leaves a
     --act-lower-tuck an author set on :root, on the symbol or on the number
     itself alone rather than shadowing it with its own write; a page without
     the element keeps 0.55em. */
  .preced-wrap > .preced-num:last-child {
    top: calc(100% + var(--act-lower-tuck, 0.55em));
  }
  /* \nthbottom* leaves one \nthbottomskip for every number, so the numbers
     bottom-align however deep the status above them is: p7's starred display,
     the same y and z, is level at 0.965 em where the plain one staggers by the
     descender. One tuck for all of them, and the element does not measure the
     status for a starred wrap. The 0.965 em is measured; the manual's 0.56 em of
     the index's font (0.285 of the principal's) is what would reach it from the
     0.68 em the wrap's own edge leaves, and it carries 0.41 em here - the same
     0.15 em step the two plain tucks take, so the level row still sits above a
     lone number under a flat status and below one under a descender.

     A plain run of two or more lower numbers takes the same tuck, and finds
     itself without help: the manual sets that pair with the same stagger, which
     at display sizes reads as numbers under the wrong letters. A wrap carries a
     lower number when the number is its last child (a top number is its first),
     and a run is such wraps sharing a parent. :has() cannot look backwards and
     cannot nest, so the first member is the one with a lower wrap after it and
     the sibling combinator picks the rest as ones with a lower wrap before
     them. No measurement is involved, so a server-rendered page and a page
     with scripting off get the level row on their first paint; only a lone
     lower number waits for the element to choose its status's depth.

     The starred form and the run sit in separate rules on purpose. A selector
     list is parsed as one unit, so an engine that cannot parse :has() drops
     every selector in the rule it appears in, and the starred form would lose
     its tuck along with the run. Split, the starred rule survives there and
     \\nthbottom* still levels; a plain run falls back to the measured stagger,
     which is what the manual sets. */
  .preced-wrap.aligned > .preced-num:last-child {
    top: calc(100% + var(--act-lower-tuck-aligned, 0.41em));
  }
  .preced-wrap:has(> .preced-num:last-child):has(~ .preced-wrap > .preced-num:last-child)
    > .preced-num:last-child,
  .preced-wrap:has(> .preced-num:last-child) ~ .preced-wrap:has(> .preced-num:last-child)
    > .preced-num:last-child {
    top: calc(100% + var(--act-lower-tuck-aligned, 0.41em));
  }
  /* A number over a status that carries the angle: the wrap's top is the
     angle's box, a bracket higher than the text ascent, so the tuck becomes a
     lift. It does not matter whether the angle is the wrap's own child
     (\\pureendowxn) or nested in the status span (\\nthtop{1}{\\angln}, the
     manual's x:\\nthtop{1}{\\angln}): measured at a 200px em the two lay out the
     same box - 0.68em tall, top 0.45em above the baseline, the angle at 0.34 to
     -0.15em - so one constant serves both. 0.28em puts the number within
     0.001em of the manual's top on each; the direct-child case used to carry a
     constant of its own (0.229em) that read 0.02em low, a stale derivation
     rather than a different geometry. */
  .preced-wrap:has(.angl) > .preced-num:first-child { bottom: calc(100% + 0.28em); }

  /* Top accents (continuous bar, paid-up tilde, ring). Each glyph has its own
     ink height, so each one is offset to land just above the cap line. */
  .accent-wrap {
    position: relative;
    display: inline-block;
  }
  /* The paid-up tilde is anchored the same way as \\bar: a zero-size marker
     raised by the x-height (or the cap height) and the glyph hung from it, so
     the mark clears the letter by 0.11-0.13em instead of tracking the line
     box. The glyph's ink sits about 0.4 of its own font size above its box
     bottom, which is what the offset below cancels out. */
  .accent-tilde {
    position: relative;
    display: inline-block;
    width: 0;
    height: 0;
    left: 50%;
    vertical-align: calc(var(--act-xh, 1ex) + 0.145em);
    pointer-events: none;
  }
  .accent-tilde.cap { vertical-align: calc(var(--act-cap, 0.72em) + 0.075em); }
  .accent-tilde::before {
    content: "~";
    position: absolute;
    left: 0;
    bottom: -0.409em;
    font-size: 0.85em;
    line-height: 1;
    transform: translateX(-50%);
  }
  /* \\mathring: a small circle centred on the letter, drawn rather than taken
     from the degree sign, whose ink sits high in its em box and off centre in
     every face we tested. The zero-size marker is raised by the x-height plus
     the gap; the circle hangs from its bottom edge. */
  .accent-ring {
    position: relative;
    display: inline-block;
    width: 0;
    height: 0;
    left: 50%;
    vertical-align: calc(var(--act-xh, 1ex) + 0.07em);
    pointer-events: none;
  }
  .accent-ring.cap { vertical-align: calc(var(--act-cap, 0.72em) + 0.07em); }
  .accent-ring::before {
    content: "";
    position: absolute;
    bottom: 0;
    left: 0;
    width: 0.15em;
    height: 0.15em;
    transform: translateX(-50%);
    border: max(1px, 0.05em) solid currentColor;
    border-radius: 50%;
  }
  /* \\bar (continuous, premium, reserve, paid-up) is a fixed-length rule, not
     a letter-width one: 0.36em of rule whose bottom clears the x-height by
     0.115em, or a capital by 0.095em. The zero-size marker is raised by
     vertical-align, so the rule sits above the glyph itself instead of the
     line box, which is what drifted over a lowercase letter. */
  .accent-bar {
    position: relative;
    display: inline-block;
    width: 0;
    height: 0;
    left: 50%;
    vertical-align: calc(var(--act-xh, 1ex) + 0.115em);
    pointer-events: none;
  }
  .accent-bar.cap { vertical-align: calc(var(--act-cap, 0.72em) + 0.055em); }
  .accent-bar::before {
    content: "";
    position: absolute;
    bottom: 0;
    left: 0;
    width: 0.36em;
    transform: translateX(-50%);
    border-top: var(--act-stroke) solid currentColor;
  }

  /* Annuity-due diaeresis (\\ax**). The two dots are drawn instead of taking
     the spacing diaeresis glyph: the letter keeps its own baseline, the dots
     are centred on the letter itself and their gap above the x-height is
     fixed, so they stay attached in any typeface and at any size. The empty
     inline-block is zero-sized and takes no room; raised by 1ex plus the gap,
     its bottom edge is exactly where the dots belong. */
  .accent-due {
    position: relative;
    display: inline-block;
    width: 0;
    height: 0;
    left: 50%;
    vertical-align: calc(var(--act-xh, 1ex) + 0.09em);
    pointer-events: none;
  }
  .accent-due.cap { vertical-align: calc(var(--act-cap, 0.72em) + 0.09em); }
  .accent-due::before,
  .accent-due::after {
    content: "";
    position: absolute;
    bottom: 0;
    width: 0.09em;
    height: 0.09em;
    border-radius: 50%;
    background: currentColor;
  }
  .accent-due::before { right: 50%; margin-right: 0.05em; }
  .accent-due::after { left: 50%; margin-left: 0.05em; }
  /* Life-table letters: \ell for \lx and the calligraphic \mathcal letters for
     \Lx and \Dx. Sans and mono text faces rarely carry the script characters,
     so the principal cell borrows the math face the platform ships, in the
     order that matches the LaTeX shapes most closely. */
  /* An unsupported macro is marked where it stands, with its name in a
     tooltip, so a typo in a status is visible in the preview. */
  .err {
    color: #c9504a;
    text-decoration: underline dotted;
    text-underline-offset: 2px;
  }
  /* \\pkg{hnamei} is \\textsf{hnamei} in the dtx: a package name in a sans face. */
  /* The TeX spacing macros: a margin on an empty inline, so a strict CSP needs
     nothing for it and no element has to carry a style attribute. The negative
     space gets a negative margin. Widths are TeX's: 3/18, 4/18 and 5/18 em for
     the thin, medium and thick space, -3/18 for the negative one, and a quad
     and a double quad for \\quad and \\qquad. */
  .sp-thin {
    margin-right: 0.1667em;
  }
  .sp-med {
    margin-right: 0.2222em;
  }
  .sp-thick {
    margin-right: 0.2778em;
  }
  .sp-neg {
    margin-right: -0.1667em;
  }
  .sp-word {
    margin-right: 0.25em;
  }
  .sp-quad {
    margin-right: 1em;
  }
  .sp-qquad {
    margin-right: 2em;
  }
  .pkg {
    font-family: system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif;
    font-style: normal;
  }
  .life-script {
    /* The bundled subset leads: it holds exactly U+2113, U+2112 and U+1D49F, so
       a system without a math face still draws them, and its unicode-range
       keeps it from standing in for anything else. The named faces behind it
       are where the LaTeX shapes come from when they are installed. */
    font-family: var(--act-life-script-font,
      "Act Life Script", "Latin Modern Math", "STIX Two Math", "Cambria Math",
      "DejaVu Math TeX Gyre", "Noto Sans Symbols 2", "DejaVu Sans", serif);
    font-style: normal;
  }
`;

export const sheet =
  typeof CSSStyleSheet === 'undefined' ? null : new CSSStyleSheet();
if (sheet) sheet.replaceSync(css);
