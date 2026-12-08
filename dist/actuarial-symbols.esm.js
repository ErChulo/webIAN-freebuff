var ne=`
  /* The life-table script letters (ell, mathcal{L}, mathcal{D}) come from a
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
     on the PDF's paidup*[k][h], the lower script sits 0.335em under the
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

  /* Actuarial Angle (\\angl). actuarialangle hangs the rule one overbarkern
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
     lowercase ascender (k, d, b\u2026) lifts it to its own ink height, which in a
     text face reaches above the cap: at the x-height the rule cut through k.
     A capital also drops the enclosed letter: the package sets angl{K}'s K
     0.307em below the principal's baseline where angl{n}'s n sits 0.155em, and
     hangs the same stroke from each. The status already sits 0.15em down, so
     the rest \u2014 the capital's old foot (0.33em) less the one tail (0.26em of the
     style em, 0.177em of the text em) \u2014 is the drop, not more stroke. */
  .angl.cap {
    height: calc(var(--act-cap, 0.72em) + 0.12em + var(--act-stroke));
  }
  /* Both drops belong to a status, not to the angle itself: an inline
     angl{K} or anglk sits on the line it is set on, and only a scripted one
     has a baseline of its own to lower. */
  .script .angl.cap {
    top: calc(0.33em / var(--act-script-scale) - var(--act-angle-tail));
  }
  .angl.cap::before {
    vertical-align: calc(var(--act-cap, 0.72em) + 0.12em + var(--act-stroke));
  }
  /* An ascender's enclosed baseline is a class value like a capital's: the
     package sets the enclosed k \u2014 and d, b, h, l, all measured by
     tools/pdf-deltas/measure-angle.py \u2014 0.334em below the principal's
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
     not one per letter: a local typeset of angl{n}, angl{k} and angl{K}
     measures 0.261em of that style's em each time (0.177em of the text em at
     the 0.68 script scale), checked against the manual's own angl{n} and
     angl{K} before use. See tools/pdf-deltas/measure-angle.py. The angle's em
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
     group{xy}, the rule runs 0.15 script-em past the leftmost ink and 0.08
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
  /* TeX sets a precedence number in the same scriptstyle as the status it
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
     further down, and by an amount that depends on the status: 
thbottom puts
     it a constant 
thbottomsep below the status's box, so a letter with a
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
  /* 
thbottom* leaves one 
thbottomskip for every number, so the numbers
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
  /* Life-table letters: ell for lx and the calligraphic mathcal letters for
     Lx and Dx. Sans and mono text faces rarely carry the script characters,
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
`,z=typeof CSSStyleSheet>"u"?null:new CSSStyleSheet;z&&z.replaceSync(ne);function T(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}var re=100;function U(e,a){return`<span class="err" title="${T(a)}">${T(e)}</span>`}function b(e,a){for(;a<e.length&&/\s/.test(e[a]);)a++;if(e[a]!=="{")return null;let n=0,t=a+1;if(e.indexOf("}",a+1)===-1)return{value:e.slice(t),nextPos:e.length};for(let o=a;o<e.length;o++)if(e[o]==="{")n++;else if(e[o]==="}"&&(n--,n===0))return{value:e.slice(t,o),nextPos:o+1};return{value:e.slice(t),nextPos:e.length}}function y(e,a){let n=a;for(;n<e.length&&/\s/.test(e[n]);)n++;if(e[n]!=="[")return null;let t=0,o=n+1;if(e.indexOf("]",n+1)===-1)return null;for(let r=n;r<e.length;r++)if(e[r]==="[")t++;else if(e[r]==="]"&&(t--,t===0))return{value:e.slice(o,r),nextPos:r+1};return null}function I(e,a){return e.startsWith("**",a)?{stars:"**",nextPos:a+2}:e[a]==="*"?{stars:"*",nextPos:a+1}:{stars:"",nextPos:a}}var oe=["\u2113","\u2112","\u{1D49F}"],ie=e=>oe.includes(e)?" life-script":"",S=e=>/^[A-Zbdfhklt]$/.test(e)?" cap":"",ce=/^[bdfhklt]$/,F=e=>{let a=e.slice(0,120).replace(/\\[a-zA-Z]+/g,"").replace(/[{}^_\s]/g,"");return/[A-Z]/.test(a)?" cap":ce.test(a[0]||"")?" asc":""};function R({prefix:e="",ul:a="",ll:n="",principal:t="",ur:o="",lr:r="",accent:l="",accentCap:p=!1},d){let f="";l==="due"?f='<span class="accent-due"></span>':l==="bar"?f=`<span class="accent-bar${p?" cap":""}"></span>`:l==="tilde"?f=`<span class="accent-tilde${p?" cap":""}"></span>`:l==="ring"&&(f='<span class="accent-ring"></span>');let x=s=>/^\([^()]+\)$/.test(s.trim())?`<span class="freq">${u(s,d+1)}</span>`:u(s,d+1),k=(s,i,c)=>`<span class="scripts ${s}${i.trim()&&c.trim()?" stacked":""}"><span class="script u${s[0]}" part="u${s[0]}">${x(i)}</span><span class="script l${s[0]}" part="l${s[0]}">${u(c,d+1)}</span></span>`,C=`<span class="principal${ie(t)}" part="principal"><span class="accent-wrap">${e?"":f}${t}</span></span>`;if(e){let s=f?`<span class="accent-wrap">${f}${u(e,d+1)}</span>`:u(e,d+1);return`<span class="prefix-wrap"><span class="grid prefix-cell">${k("left",a,n)}<span class="principal" part="principal">${s}</span>${k("right",o,"")}</span>(<span class="grid">${C}${k("right","",r)}</span>)</span>`}return`<span class="grid" part="grid">${k("left",a,n)}${C}${k("right",o,r)}</span>`}function u(e,a){if(!e)return"";if(a>re)return U(e,"Nesting too deep");let n="",t=0;for(;t<e.length;){if(e[t]!=="\\"){e[t]!=="{"&&e[t]!=="}"&&(n+=T(e[t])),t++;continue}let o=e.slice(t+1).match(/^[a-zA-Z]+/);if(!o){n+=T(e[t]),t++;continue}let r=o[0];if(t+=1+r.length,r==="actsymb"){let s=y(e,t);s&&(t=s.nextPos);let i=s?y(e,t):null;i&&(t=i.nextPos);let c=i?y(e,t):null;c&&(t=c.nextPos);let h=b(e,t),m=h?u(h.value,a+1):"";h&&(t=h.nextPos);let g=b(e,t),v=g?g.value:"";g&&(t=g.nextPos);let w=y(e,t),$=w?w.value:"";w&&(t=w.nextPos),n+=R({ll:s?.value||"",ul:i?.value||"",prefix:c?.value||"",principal:m,lr:v,ur:$},a);continue}if(r==="twoletsymb"){let s=y(e,t);s&&(t=s.nextPos);let i=b(e,t);i&&(t=i.nextPos);let c=b(e,t);c&&(t=c.nextPos),n+=`<span class="twolet">(${u(i?.value||"",a+1)}<span class="twolet-second">${u(c?.value||"",a+1)}</span>)</span>`;continue}if(r==="angl"||r==="actuarialangle"){let s=b(e,t);s&&(t=s.nextPos),n+=`<span class="angl${F(s?.value||"")}">${u(s?.value||"",a+1)}</span>`;continue}if(r==="angln"||r==="anglr"||r==="anglk"){let s=r.slice(-1);n+=`<span class="angl${F(s)}">${s}</span>`;continue}if(r==="overanglebracket"||r==="group"){let s=b(e,t);s&&(t=s.nextPos),n+=`<span class="roof${F(s?.value||"")}"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span>${u(s?.value||"",a+1)}</span>`;continue}if(r==="bar"){let s=b(e,t);s&&(t=s.nextPos);let i=s?.value||"",c=i.replace(/[{}]/g,"").trim();c.length===1?n+=`<span class="accent-wrap"><span class="accent-bar${S(c)}"></span>${u(i,a+1)}</span>`:n+=`<span class="overline${F(i)}">${u(i,a+1)}</span>`;continue}if(r==="tilde"){let s=b(e,t);s&&(t=s.nextPos);let i=s?.value||"",c=i.replace(/[{}]/g,"").trim();n+=`<span class="accent-wrap"><span class="accent-tilde${S(c)}"></span>${u(i,a+1)}</span>`;continue}if(r==="ddot"||r==="mathring"){let s=b(e,t);s&&(t=s.nextPos);let i=s?.value||"",c=i.replace(/[{}]/g,"").trim();n+=`<span class="accent-wrap"><span class="${r==="ddot"?"accent-due":"accent-ring"}${S(c)}"></span>${u(i,a+1)}</span>`;continue}if(r==="joint"||r==="overline"){let s=b(e,t);s&&(t=s.nextPos),n+=`<span class="overline${F(s?.value||"")}">${u(s?.value||"",a+1)}</span>`;continue}if(r==="nthtop"||r==="nthbottom"){let s=I(e,t);t=s.nextPos;let i=y(e,t);i&&(t=i.nextPos);let c=b(e,t);c&&(t=c.nextPos);let h=b(e,t);h&&(t=h.nextPos);let m=`<span class="preced-num">${u(c?.value||"",a+1)}</span>`,g=`<span>${u(h?.value||"",a+1)}</span>`,v=r==="nthbottom"&&s.stars?" aligned":"";n+=r==="nthtop"?`<span class="preced-wrap">${m}${g}</span>`:`<span class="preced-wrap${v}">${g}${m}</span>`;continue}let l={itop:"firsttop",iitop:"secondtop",iiitop:"thirdtop",ibottom:"firstbottom",iibottom:"secondbottom",iiibottom:"thirdbottom"},p=Object.hasOwn(l,r)?l[r]:r,d={first:"1",second:"2",third:"3"},f=p.match(/^(first|second|third)(top|bottom)$/);if(f){let s=I(e,t);t=s.nextPos;let i=b(e,t);i&&(t=i.nextPos);let c=`<span class="preced-num">${d[f[1]]}</span>`,h=`<span>${u(i?.value||"",a+1)}</span>`,m=f[2]==="bottom"&&s.stars?" aligned":"";n+=f[2]==="top"?`<span class="preced-wrap">${c}${h}</span>`:`<span class="preced-wrap${m}">${h}${c}</span>`;continue}if(r==="term"||r==="pureendow"||r==="endow"){let s=b(e,t);s&&(t=s.nextPos);let i=b(e,t);i&&(t=i.nextPos);let c=u(s?.value||"",a+1),h=u(i?.value||"",a+1);r==="term"&&(n+=`<span class="preced-wrap"><span class="preced-num">1</span><span>${c}</span></span>:<span class="angl">${h}</span>`),r==="pureendow"&&(n+=`${c}:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">${h}</span></span>`),r==="endow"&&(n+=`${c}:<span class="angl">${h}</span>`);continue}if(r==="termxn"){n+='<span class="preced-wrap"><span class="preced-num">1</span><span>x</span></span>:<span class="angl">n</span>';continue}if(r==="pureendowxn"){n+='x:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">n</span></span>';continue}if(r==="endowxn"){n+='x:<span class="angl">n</span>';continue}let x={lx:{sym:"\u2113",type:"other"},Lx:{sym:"\u2112",type:"other"},dx:{sym:"d",type:"other"},Dx:{sym:"\u{1D49F}",type:"other"},px:{sym:"p",type:"other"},qx:{sym:"q",type:"other"},Ax:{sym:"A",type:"ins"},Bx:{sym:"B",type:"ins"},Ex:{sym:"E",type:"ins"},ax:{sym:"a",type:"ann"},sx:{sym:"s",type:"ann"},aringx:{sym:"a",accent:"ring",type:"other"},eringx:{sym:"e",accent:"ring",type:"other"},Px:{sym:"P",type:"other"},Vx:{sym:"V",type:"other"},Wx:{sym:"W",type:"other"}};if(x[r]){let s=x[r],{stars:i,nextPos:c}=I(e,t);t=c;let h=s.accent||"";s.type==="ins"&&i==="*"&&(h="bar"),s.type==="ann"&&(i==="*"&&(h="bar"),i==="**"&&(h="due"));let m=y(e,t);m&&(t=m.nextPos);let g=m?y(e,t):null;g&&(t=g.nextPos);let v=b(e,t);v&&(t=v.nextPos);let w=y(e,t);w&&(t=w.nextPos),n+=R({ll:m?.value||"",ul:g?.value||"",principal:s.sym,lr:v?.value||"",ur:w?.value||"",accent:h,accentCap:S(s.sym)!==""},a);continue}let k={IA:{first:"I",second:"A",type:"ins"},IbA:{first:"I",second:"A",type:"ins",firstAccent:"bar"},ImA:{first:"I",second:"A",type:"ins",firstSup:"(m)"},DA:{first:"D",second:"A",type:"ins"},DbA:{first:"D",second:"A",type:"ins",firstAccent:"bar"},DmA:{first:"D",second:"A",type:"ins",firstSup:"(m)"},Ia:{first:"I",second:"a",type:"ann",tight:!0},Is:{first:"I",second:"s",type:"ann",tight:!0},Da:{first:"D",second:"a",type:"ann",tight:!0},Ds:{first:"D",second:"s",type:"ann",tight:!0}};if(k[r]){let s=k[r],{stars:i,nextPos:c}=I(e,t);t=c;let h="";s.type==="ins"&&i==="*"&&(h="bar"),s.type==="ann"&&(i==="*"&&(h="bar"),i==="**"&&(h="due"));let m=y(e,t);m&&(t=m.nextPos);let g=m?y(e,t):null;g&&(t=g.nextPos);let v=b(e,t);v&&(t=v.nextPos);let w=y(e,t);w&&(t=w.nextPos);let $=s.second;h==="bar"&&($=`<span class="accent-wrap"><span class="accent-bar${S(s.second)}"></span>${s.second}</span>`),h==="due"&&($=`<span class="accent-wrap"><span class="accent-due"></span>${s.second}</span>`);let O=s.first;s.firstAccent==="bar"?O=`<span class="accent-wrap"><span class="accent-bar${S(s.first)}"></span>${s.first}</span>`:s.firstSup&&(O=`${s.first}<span class="twolet-sup">${s.firstSup}</span>`);let ae=s.tight?" tight":"",se=`<span class="twolet">(${O}<span class="twolet-second${ae}">${$}</span>)</span>`;n+=R({ll:m?.value||"",ul:g?.value||"",principal:se,lr:v?.value||"",ur:w?.value||""},a);continue}let C={premium:"P",reserve:"V",paidup:"W"};if(C[r]){let s=C[r],{stars:i,nextPos:c}=I(e,t);t=c;let h=i==="*"?"bar":"",m=y(e,t);m&&(t=m.nextPos);let g=m?y(e,t):null;g&&(t=g.nextPos);let v=b(e,t);v&&(t=v.nextPos);let w=y(e,t);w&&(t=w.nextPos),n+=R({prefix:s,ll:m?.value||"",ul:g?.value||"",principal:u(v?.value||"",a+1),lr:"",ur:w?.value||"",accent:h,accentCap:!0},a);continue}if(r==="pkg"){let s=b(e,t);s&&(t=s.nextPos),n+=`<span class="pkg">${u(s?.value||"",a+1)}</span>`;continue}if(r==="infty"){n+="&infin;";continue}n+=U(`\\${r}`,`Unsupported macro \\${r}`)}return n}function P(e){return u(e,0)}function J({aligned:e=!1,descent:a,tail:n=null,size:t,numSize:o}={}){if(e||!Number.isFinite(a)||a<0)return null;let r=a>.1?.55:.17;if(Number.isFinite(n)&&n>0&&Number.isFinite(t)&&Number.isFinite(o)&&o>0){let l=(n-a)*t/o;Number.isFinite(l)&&l>0&&(r+=l)}return r}var le=["data:font/woff2;base64,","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"].join(""),he="Act Life Script",pe="U+2112-2113, U+1D49F",X=!1;function K(e=globalThis.document){if(X||!e||!e.fonts||typeof FontFace>"u")return null;try{let a=new FontFace(he,`url(${le})`,{unicodeRange:pe});return e.fonts.add(a),X=!0,a}catch{return null}}K();var W=new Map,N=new Set,_=[["--act-xh","xh"],["--act-cap","cap"],["--act-asc","asc"]],D;function H(e,a,n){try{D||=document.createElement("canvas");let t=D.getContext("2d");if(!t)return null;t.font=e;let o=t.measureText(a).actualBoundingBoxAscent;return!Number.isFinite(o)||o<=0?null:o/n}catch{return null}}var de="--act-angle-tail";function ue(e){try{let a=getComputedStyle(e),n=(a.getPropertyValue(de)||"").trim(),t=/^(-?[\d.]+)(px|em)$/.exec(n);if(!t)return null;let o=parseFloat(t[1]);if(!Number.isFinite(o)||o<=0)return null;if(t[2]==="em")return o;let r=parseFloat(a.fontSize);return Number.isFinite(r)&&r>0?o/r:null}catch{return null}}function fe(e,a,n){try{D||=document.createElement("canvas");let t=D.getContext("2d");if(!t)return null;t.font=e;let o=t.measureText(a).actualBoundingBoxDescent;return Number.isFinite(o)?o/n:null}catch{return null}}function B(e,a=""){try{for(let n of e.querySelectorAll(".preced-wrap")){let t=n.querySelector(":scope > .preced-num:last-child");if(!t||(t.style.removeProperty("--act-lower-tuck"),getComputedStyle(t).getPropertyValue("--act-lower-tuck").trim()))continue;let o=n.classList.contains("aligned"),r=[...n.children].find(c=>c!==t),l=(r&&r.textContent||a).trim();if(!l)continue;let p=getComputedStyle(r||n),d=parseFloat(p.fontSize);if(!Number.isFinite(d)||d<=0)continue;let f=`${p.fontStyle} ${p.fontWeight} ${p.fontSize} ${p.fontFamily}`,x=r&&r.querySelector(".angl"),k=o||!x?null:ue(x),C=o?null:fe(f,l,d),s=k==null?null:parseFloat(getComputedStyle(t).fontSize),i=J({aligned:o,descent:C,tail:k,size:d,numSize:s});i!=null&&t.style.setProperty("--act-lower-tuck",`${i}em`)}}catch{}}function me(e,a){let n=W.get(e);return n||(n={xh:H(e,"x",a),cap:H(e,"H",a),asc:H(e,"k",a)},W.set(e,n)),n}function L(e){try{let a=getComputedStyle(e),n=parseFloat(a.fontSize);if(!Number.isFinite(n)||n<=0)return;let t=`${a.fontStyle} ${a.fontWeight} ${a.fontSize} ${a.fontFamily}`,o=e._actInk||(e._actInk={values:{}});for(let[l]of _){let p=e.style.getPropertyValue(l).trim();p&&p!==o.values[l]||p&&e.style.removeProperty(l)}let r=me(t,n);o.values={};for(let[l,p]of _){let d=r[p];if(!d||getComputedStyle(e).getPropertyValue(l).trim())continue;let f=`${d.toFixed(4)}em`;e.style.setProperty(l,f),o.values[l]=f}}catch{}}function ee(){W.clear();for(let e of N)L(e),e.shadowRoot&&B(e.shadowRoot,e.textContent||"")}typeof document<"u"&&document.fonts&&(document.fonts.ready?.then(ee),document.fonts.addEventListener?.("loadingdone",ee));var te=typeof ResizeObserver=="function"?new ResizeObserver(e=>{for(let a of e)L(a.target)}):null,ge=typeof HTMLElement>"u"?class{}:HTMLElement,E=class extends ge{constructor(){if(super(),typeof this.attachShadow=="function"){let a=this.attachShadow({mode:"open"});z&&(a.adoptedStyleSheets=[z])}}connectedCallback(){N.add(this),L(this),this.render(),te?.observe(this)}disconnectedCallback(){N.delete(this),te?.unobserve(this)}attributeChangedCallback(){this.render(),L(this)}},j=class extends E{render(){this.shadowRoot.innerHTML='<span class="angl"><slot></slot></span>'}},G=class extends E{render(){this.shadowRoot.innerHTML='<span class="roof"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span><slot></slot></span>'}},q=class extends E{static get observedAttributes(){return["pos","num"]}render(){let a=this.getAttribute("pos")||"top",t=`<span class="preced-num">${T(this.getAttribute("num")||"")}</span>`;this.shadowRoot.innerHTML=a==="bottom"?`<span class="preced-wrap"><slot></slot>${t}</span>`:`<span class="preced-wrap">${t}<slot></slot></span>`,B(this.shadowRoot,this.textContent||"")}},Y=class extends E{static get observedAttributes(){return["first","second","accent"]}render(){let a=T(this.getAttribute("first")||"I"),n=T(this.getAttribute("second")||"A"),t=this.getAttribute("accent")||"",o=n;t==="bar"&&(o=`<span class="accent-wrap"><span class="accent-bar${V(n)}"></span>${n}</span>`),t==="due"&&(o=`<span class="accent-wrap"><span class="accent-due"></span>${n}</span>`),this.shadowRoot.innerHTML=`<span class="twolet">(${a}<span class="twolet-second">${o}</span>)</span>`}},be=["\u2113","\u2112","\u{1D49F}"],we=e=>be.includes(e)?" life-script":"",V=e=>/^[A-Z]$/.test(e)?" cap":"",M=class extends E{static get observedAttributes(){return["principal","ul","ll","ur","lr","accent","prefix"]}getConfig(){return{principal:this.getAttribute("principal")||"",ul:this.getAttribute("ul")||"",ll:this.getAttribute("ll")||"",ur:this.getAttribute("ur")||"",lr:this.getAttribute("lr")||"",accent:this.getAttribute("accent")||"",prefix:this.getAttribute("prefix")||""}}render(){let{principal:a,ul:n,ll:t,ur:o,lr:r,accent:l,prefix:p}=this.getConfig(),d="";l==="due"?d='<span class="accent-due"></span>':l==="bar"?d=`<span class="accent-bar${V(p||a)}"></span>`:l==="tilde"?d=`<span class="accent-tilde${V(p||a)}"></span>`:l==="ring"&&(d='<span class="accent-ring"></span>');let f=`<span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul">${P(n)}</span><span class="script ll" part="ll">${P(t)}</span></span><span class="principal${we(a)}" part="principal"><span class="accent-wrap">${p?"":d}${P(a)}</span></span><span class="scripts right"><span class="script ur" part="ur">${P(o)}</span><span class="script lr" part="lr">${P(r)}</span></span></span>`,x=l?`<span class="accent-wrap">${d}${P(p)}</span>`:P(p);this.shadowRoot.innerHTML=p?`<span class="prefix-wrap"><span class="prefix-cell">${x}</span>(${f})</span>`:f}},Q=class extends M{static get observedAttributes(){return["x","n","t","m","top","ur","due","continuous","paidup","ring","prefix"]}getConfig(){let a=this.constructor.symbol||"",n=this.constructor.accent||"",t=this.getAttribute("x")||"",o=this.getAttribute("n")||"",r=this.getAttribute("t")||"",l=this.getAttribute("m")||"",p=this.getAttribute("top")||"",d=this.getAttribute("ur")||"",f=this.getAttribute("prefix")||"",x=n;this.hasAttribute("due")&&(x="due"),this.hasAttribute("continuous")&&(x="bar"),this.hasAttribute("paidup")&&(x="tilde"),this.hasAttribute("ring")&&(x="ring");let k=o?`${t?":":""}\\angl{${o}}`:"";return{principal:a,ul:p,ll:r||l,ur:d,lr:`${t}${k}`,accent:x,prefix:f}}};function A(e,a=""){let n=class extends Q{};return n.symbol=e,n.accent=a,n}var Z=class extends E{connectedCallback(){super.connectedCallback(),this._observer||(this._observer=new MutationObserver(()=>this.render()),this._observer.observe(this,{childList:!0,characterData:!0,subtree:!0}))}disconnectedCallback(){super.disconnectedCallback(),this._observer?.disconnect()}render(){this.shadowRoot.innerHTML=P(this.textContent.trim()),B(this.shadowRoot,this.textContent||"")}},xe={"act-angl":j,"act-roof":G,"act-preced":q,"act-twolet":Y,"act-symb":M,"act-ax":A("A"),"act-annuity":A("a"),"act-sx":A("s"),"act-ex":A("E"),"act-px":A("p"),"act-qx":A("q"),"act-lx":A("\u2113"),"act-dx":A("d"),"act-vx":A("V"),"act-wx":A("W"),"act-math":Z};if(typeof customElements<"u")for(let[e,a]of Object.entries(xe))customElements.get(e)||customElements.define(e,a);export{j as ActAngl,Z as ActMath,q as ActPreced,G as ActRoof,Q as ActShorthand,M as ActSymb,Y as ActTwoLet,P as renderTex};
