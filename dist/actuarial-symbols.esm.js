var le=`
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
`,C=typeof CSSStyleSheet>"u"?null:new CSSStyleSheet;C&&C.replaceSync(le);function z(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/"/g,"&quot;").replace(/'/g,"&#39;")}var he=100;function L(e,s){return`<span class="err" title="${z(s)}">${z(e)}</span>`}function m(e,s){for(;s<e.length&&/\s/.test(e[s]);)s++;if(e[s]!=="{")return null;let a=0,t=s+1;if(e.indexOf("}",s+1)===-1)return{value:e.slice(t),nextPos:e.length};for(let o=s;o<e.length;o++)if(e[o]==="{")a++;else if(e[o]==="}"&&(a--,a===0))return{value:e.slice(t,o),nextPos:o+1};return{value:e.slice(t),nextPos:e.length}}function v(e,s){let a=s;for(;a<e.length&&/\s/.test(e[a]);)a++;if(e[a]!=="[")return null;let t=0,o=a+1;if(e.indexOf("]",a+1)===-1)return null;for(let n=a;n<e.length;n++)if(e[n]==="[")t++;else if(e[n]==="]"&&(t--,t===0))return{value:e.slice(o,n),nextPos:n+1};return null}function E(e,s){return e.startsWith("**",s)?{stars:"**",nextPos:s+2}:e[s]==="*"?{stars:"*",nextPos:s+1}:{stars:"",nextPos:s}}var pe=["\u2113","\u2112","\u{1D49F}"],de=e=>pe.includes(e)?" life-script":"",P=e=>/^[A-Zbdfhklt]$/.test(e)?" cap":"",ue=/^[bdfhklt]$/,I=e=>{let s=e.slice(0,120).replace(/\\[a-zA-Z]+/g,"").replace(/[{}^_\s]/g,"");return/[A-Z]/.test(s)?" cap":ue.test(s[0]||"")?" asc":""},X=(e,s)=>e==="due"?'<span class="accent-due"></span>':e==="bar"?`<span class="accent-bar${s?" cap":""}"></span>`:e==="tilde"?`<span class="accent-tilde${s?" cap":""}"></span>`:e==="ring"?'<span class="accent-ring"></span>':"",J=(e,s,a)=>a?`<span class="accent-wrap">${X(a,P(String(s).trim())!=="")}${e}</span>`:e;function D({first:e="",second:s="",firstGlyph:a="",secondGlyph:t="",firstAccent:o="",secondAccent:n="",firstSup:h="",tight:u=!1}={}){let b=h?`${e}<span class="twolet-sup">${h}</span>`:J(e,a,o),w=J(s,t,n);return`<span class="twolet">(${b}<span class="twolet-second${u?" tight":""}">${w}</span>)</span>`}function S({prefix:e="",ul:s="",ll:a="",principal:t="",principalGlyph:o="",ur:n="",lr:h="",accent:u="",accentCap:b,capGlyph:w=""}={},g=0){let k=b===void 0?P(String(w||o).trim())!=="":b,A=X(u,k),r=c=>/^\([^()]+\)$/.test(c.trim())?`<span class="freq">${d(c,g+1)}</span>`:d(c,g+1),i=(c,p,f)=>`<span class="scripts ${c}${p.trim()&&f.trim()?" stacked":""}"><span class="script u${c[0]}" part="u${c[0]}">${r(p)}</span><span class="script l${c[0]}" part="l${c[0]}">${d(f,g+1)}</span></span>`,l=`<span class="principal${de(String(o))}" part="principal"><span class="accent-wrap">${e?"":A}${t}</span></span>`;if(e){let c=A?`<span class="accent-wrap">${A}${d(e,g+1)}</span>`:d(e,g+1);return`<span class="prefix-wrap"><span class="grid prefix-cell">${i("left",s,a)}<span class="principal" part="principal">${c}</span>${i("right",n,"")}</span>(<span class="grid">${l}${i("right","",h)}</span>)</span>`}return`<span class="grid" part="grid">${i("left",s,a)}${l}${i("right",n,h)}</span>`}function d(e,s){if(!e)return"";if(s>he)return L(e,"Nesting too deep");let a="",t=0;for(;t<e.length;){if(e[t]!=="\\"){e[t]!=="{"&&e[t]!=="}"&&(a+=z(e[t])),t++;continue}let o=e.slice(t+1).match(/^[a-zA-Z]+/);if(!o){let r=e[t+1];if(r===void 0){a+=L("\\","Dangling backslash"),t+=1;continue}let i={",":"sp-thin",":":"sp-med",";":"sp-thick","!":"sp-neg","\\":""};if(Object.hasOwn(i,r)){i[r]&&(a+=`<span class="${i[r]}"></span>`),t+=2;continue}a+=L(`\\${r}`,`Unsupported macro \\${r}`),t+=2;continue}let n=o[0];if(t+=1+n.length,n==="actsymb"){let r=v(e,t);r&&(t=r.nextPos);let i=r?v(e,t):null;i&&(t=i.nextPos);let l=i?v(e,t):null;l&&(t=l.nextPos);let c=m(e,t),p=c?d(c.value,s+1):"";c&&(t=c.nextPos);let f=m(e,t),y=f?f.value:"";f&&(t=f.nextPos);let x=v(e,t),W=x?x.value:"";x&&(t=x.nextPos),a+=S({ll:r?.value||"",ul:i?.value||"",prefix:l?.value||"",principal:p,principalGlyph:c?.value||"",lr:y,ur:W},s);continue}if(n==="twoletsymb"){let r=v(e,t);r&&(t=r.nextPos);let i=m(e,t);i&&(t=i.nextPos);let l=m(e,t);l&&(t=l.nextPos),a+=D({first:d(i?.value||"",s+1),second:d(l?.value||"",s+1)});continue}if(n==="angl"||n==="actuarialangle"){let r=m(e,t);r&&(t=r.nextPos),a+=`<span class="angl${I(r?.value||"")}">${d(r?.value||"",s+1)}</span>`;continue}if(n==="angln"||n==="anglr"||n==="anglk"){let r=n.slice(-1);a+=`<span class="angl${I(r)}">${r}</span>`;continue}if(n==="overanglebracket"||n==="group"){let r=m(e,t);r&&(t=r.nextPos),a+=`<span class="roof${I(r?.value||"")}"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span>${d(r?.value||"",s+1)}</span>`;continue}if(n==="bar"){let r=m(e,t);r&&(t=r.nextPos);let i=r?.value||"",l=i.replace(/[{}]/g,"").trim();l.length===1?a+=`<span class="accent-wrap"><span class="accent-bar${P(l)}"></span>${d(i,s+1)}</span>`:a+=`<span class="overline${I(i)}">${d(i,s+1)}</span>`;continue}if(n==="tilde"){let r=m(e,t);r&&(t=r.nextPos);let i=r?.value||"",l=i.replace(/[{}]/g,"").trim();a+=`<span class="accent-wrap"><span class="accent-tilde${P(l)}"></span>${d(i,s+1)}</span>`;continue}if(n==="ddot"||n==="mathring"){let r=m(e,t);r&&(t=r.nextPos);let i=r?.value||"",l=i.replace(/[{}]/g,"").trim();a+=`<span class="accent-wrap"><span class="${n==="ddot"?"accent-due":"accent-ring"}${P(l)}"></span>${d(i,s+1)}</span>`;continue}if(n==="joint"||n==="overline"){let r=m(e,t);r&&(t=r.nextPos),a+=`<span class="overline${I(r?.value||"")}">${d(r?.value||"",s+1)}</span>`;continue}if(n==="nthtop"||n==="nthbottom"){let r=E(e,t);t=r.nextPos;let i=v(e,t);i&&(t=i.nextPos);let l=m(e,t);l&&(t=l.nextPos);let c=m(e,t);c&&(t=c.nextPos);let p=`<span class="preced-num">${d(l?.value||"",s+1)}</span>`,f=`<span>${d(c?.value||"",s+1)}</span>`,y=n==="nthbottom"&&r.stars?" aligned":"";a+=n==="nthtop"?`<span class="preced-wrap">${p}${f}</span>`:`<span class="preced-wrap${y}">${f}${p}</span>`;continue}let h={itop:"firsttop",iitop:"secondtop",iiitop:"thirdtop",ibottom:"firstbottom",iibottom:"secondbottom",iiibottom:"thirdbottom"},u=Object.hasOwn(h,n)?h[n]:n,b={first:"1",second:"2",third:"3"},w=u.match(/^(first|second|third)(top|bottom)$/);if(w){let r=E(e,t);t=r.nextPos;let i=m(e,t);i&&(t=i.nextPos);let l=`<span class="preced-num">${b[w[1]]}</span>`,c=`<span>${d(i?.value||"",s+1)}</span>`,p=w[2]==="bottom"&&r.stars?" aligned":"";a+=w[2]==="top"?`<span class="preced-wrap">${l}${c}</span>`:`<span class="preced-wrap${p}">${c}${l}</span>`;continue}if(n==="term"||n==="pureendow"||n==="endow"){let r=m(e,t);r&&(t=r.nextPos);let i=m(e,t);i&&(t=i.nextPos);let l=d(r?.value||"",s+1),c=d(i?.value||"",s+1);n==="term"&&(a+=`<span class="preced-wrap"><span class="preced-num">1</span><span>${l}</span></span>:<span class="angl">${c}</span>`),n==="pureendow"&&(a+=`${l}:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">${c}</span></span>`),n==="endow"&&(a+=`${l}:<span class="angl">${c}</span>`);continue}if(n==="termxn"){a+='<span class="preced-wrap"><span class="preced-num">1</span><span>x</span></span>:<span class="angl">n</span>';continue}if(n==="pureendowxn"){a+='x:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">n</span></span>';continue}if(n==="endowxn"){a+='x:<span class="angl">n</span>';continue}let g={lx:{sym:"\u2113",type:"other"},Lx:{sym:"\u2112",type:"other"},dx:{sym:"d",type:"other"},Dx:{sym:"\u{1D49F}",type:"other"},px:{sym:"p",type:"other"},qx:{sym:"q",type:"other"},Ax:{sym:"A",type:"ins"},Bx:{sym:"B",type:"ins"},Ex:{sym:"E",type:"ins"},ax:{sym:"a",type:"ann"},sx:{sym:"s",type:"ann"},aringx:{sym:"a",accent:"ring",type:"other"},eringx:{sym:"e",accent:"ring",type:"other"},Px:{sym:"P",type:"other"},Vx:{sym:"V",type:"other"},Wx:{sym:"W",type:"other"}};if(n==="quad"||n==="qquad"){a+=`<span class="${n==="quad"?"sp-quad":"sp-qquad"}"></span>`;continue}if(g[n]){let r=g[n],{stars:i,nextPos:l}=E(e,t);t=l;let c=r.accent||"";r.type==="ins"&&i==="*"&&(c="bar"),r.type==="ann"&&(i==="*"&&(c="bar"),i==="**"&&(c="due"));let p=v(e,t);p&&(t=p.nextPos);let f=p?v(e,t):null;f&&(t=f.nextPos);let y=m(e,t);y&&(t=y.nextPos);let x=v(e,t);x&&(t=x.nextPos),a+=S({ll:p?.value||"",ul:f?.value||"",principal:r.sym,principalGlyph:r.sym,lr:y?.value||"",ur:x?.value||"",accent:c,accentCap:P(r.sym)!==""},s);continue}let k={IA:{first:"I",second:"A",type:"ins"},IbA:{first:"I",second:"A",type:"ins",firstAccent:"bar"},ImA:{first:"I",second:"A",type:"ins",firstSup:"(m)"},DA:{first:"D",second:"A",type:"ins"},DbA:{first:"D",second:"A",type:"ins",firstAccent:"bar"},DmA:{first:"D",second:"A",type:"ins",firstSup:"(m)"},Ia:{first:"I",second:"a",type:"ann",tight:!0},Is:{first:"I",second:"s",type:"ann",tight:!0},Da:{first:"D",second:"a",type:"ann",tight:!0},Ds:{first:"D",second:"s",type:"ann",tight:!0}};if(k[n]){let r=k[n],{stars:i,nextPos:l}=E(e,t);t=l;let c="";r.type==="ins"&&i==="*"&&(c="bar"),r.type==="ann"&&(i==="*"&&(c="bar"),i==="**"&&(c="due"));let p=v(e,t);p&&(t=p.nextPos);let f=p?v(e,t):null;f&&(t=f.nextPos);let y=m(e,t);y&&(t=y.nextPos);let x=v(e,t);x&&(t=x.nextPos);let W=D({first:r.first,second:r.second,firstGlyph:r.first,secondGlyph:r.second,firstAccent:r.firstAccent||"",firstSup:r.firstSup||"",secondAccent:c,tight:!!r.tight});a+=S({ll:p?.value||"",ul:f?.value||"",principal:W,lr:y?.value||"",ur:x?.value||""},s);continue}let A={premium:"P",reserve:"V",paidup:"W"};if(A[n]){let r=A[n],{stars:i,nextPos:l}=E(e,t);t=l;let c=i==="*"?"bar":"",p=v(e,t);p&&(t=p.nextPos);let f=p?v(e,t):null;f&&(t=f.nextPos);let y=m(e,t);y&&(t=y.nextPos);let x=v(e,t);x&&(t=x.nextPos),a+=S({prefix:r,ll:p?.value||"",ul:f?.value||"",principal:d(y?.value||"",s+1),lr:"",ur:x?.value||"",accent:c,accentCap:!0},s);continue}if(n==="pkg"){let r=m(e,t);r&&(t=r.nextPos),a+=`<span class="pkg">${d(r?.value||"",s+1)}</span>`;continue}if(n==="infty"){a+="&infin;";continue}a+=L(`\\${n}`,`Unsupported macro \\${n}`)}return a}function $(e){return d(e,0)}function K({aligned:e=!1,descent:s,tail:a=null,size:t,numSize:o}={}){if(e||!Number.isFinite(s)||s<0)return null;let n=s>.1?.55:.17;if(Number.isFinite(a)&&a>0&&Number.isFinite(t)&&Number.isFinite(o)&&o>0){let h=(a-s)*t/o;Number.isFinite(h)&&h>0&&(n+=h)}return n}function _(e=64){if(!Number.isInteger(e)||e<1)throw new RangeError(`a cache limit must be a positive integer, got ${e}`);let s=new Map;return{get(a){if(!s.has(a))return;let t=s.get(a);return s.delete(a),s.set(a,t),t},set(a,t){for(s.delete(a),s.set(a,t);s.size>e;)s.delete(s.keys().next().value)},has(a){return s.has(a)},get size(){return s.size},get limit(){return e},clear(){s.clear()}}}var ee=["angl","roof","preced","twolet","symb","ax","annuity","sx","ex","px","qx","lx","dx","vx","wx","math"];var fe=["data:font/woff2;base64,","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"].join(""),me="Act Life Script",ge="U+2112-2113, U+1D49F",te=!1;function se(e=globalThis.document){if(te||!e||!e.fonts||typeof FontFace>"u")return null;try{let s=new FontFace(me,`url(${fe})`,{unicodeRange:ge});return e.fonts.add(s),te=!0,s}catch{return null}}var V="1.2.0-rc.1";se();var Q=_(),q=new Set,ae=[["--act-xh","xh"],["--act-cap","cap"],["--act-asc","asc"]],G;function Y(e,s,a){try{G||=document.createElement("canvas");let t=G.getContext("2d");if(!t)return null;t.font=e;let o=t.measureText(s).actualBoundingBoxAscent;return!Number.isFinite(o)||o<=0?null:o/a}catch{return null}}var be="--act-angle-tail";function xe(e){try{let s=getComputedStyle(e),a=(s.getPropertyValue(be)||"").trim(),t=/^(-?[\d.]+)(px|em)$/.exec(a);if(!t)return null;let o=parseFloat(t[1]);if(!Number.isFinite(o)||o<=0)return null;if(t[2]==="em")return o;let n=parseFloat(s.fontSize);return Number.isFinite(n)&&n>0?o/n:null}catch{return null}}function we(e,s,a){try{G||=document.createElement("canvas");let t=G.getContext("2d");if(!t)return null;t.font=e;let o=t.measureText(s).actualBoundingBoxDescent;return Number.isFinite(o)?o/a:null}catch{return null}}function M(e,s=""){try{for(let a of e.querySelectorAll(".preced-wrap")){let t=a.querySelector(":scope > .preced-num:last-child");if(!t||(t.style.removeProperty("--act-lower-tuck"),getComputedStyle(t).getPropertyValue("--act-lower-tuck").trim()))continue;let o=a.classList.contains("aligned"),n=[...a.children].find(l=>l!==t),h=(n&&n.textContent||s).trim();if(!h)continue;let u=getComputedStyle(n||a),b=parseFloat(u.fontSize);if(!Number.isFinite(b)||b<=0)continue;let w=`${u.fontStyle} ${u.fontWeight} ${u.fontSize} ${u.fontFamily}`,g=n&&n.querySelector(".angl"),k=o||!g?null:xe(g),A=o?null:we(w,h,b),r=k==null?null:parseFloat(getComputedStyle(t).fontSize),i=K({aligned:o,descent:A,tail:k,size:b,numSize:r});i!=null&&t.style.setProperty("--act-lower-tuck",`${i}em`)}}catch{}}function ye(e,s){let a=Q.get(e);return a||(a={xh:Y(e,"x",s),cap:Y(e,"H",s),asc:Y(e,"k",s)},Q.set(e,a)),a}function N(e){try{let s=getComputedStyle(e),a=parseFloat(s.fontSize);if(!Number.isFinite(a)||a<=0)return;let t=`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`,o=e._actInk||(e._actInk={values:{}});for(let[h]of ae){let u=e.style.getPropertyValue(h).trim();u&&u!==o.values[h]||u&&e.style.removeProperty(h)}let n=ye(t,a);o.values={};for(let[h,u]of ae){let b=n[u];if(!b||getComputedStyle(e).getPropertyValue(h).trim())continue;let w=`${b.toFixed(4)}em`;e.style.setProperty(h,w),o.values[h]=w}}catch{}}function ne(){Q.clear();for(let e of q)N(e),e.shadowRoot&&M(e.shadowRoot,e.textContent||"")}typeof document<"u"&&document.fonts&&(document.fonts.ready?.then(ne),document.fonts.addEventListener?.("loadingdone",ne));var re=typeof ResizeObserver=="function"?new ResizeObserver(e=>{for(let s of e)N(s.target)}):null,ve=typeof HTMLElement>"u"?class{}:HTMLElement;function ie(e,s){Object.defineProperty(e.prototype,s,{configurable:!0,enumerable:!1,get(){return this.getAttribute(s)??""},set(a){a==null||a===""?this.removeAttribute(s):this.setAttribute(s,String(a))}})}function ke(e,s){Object.defineProperty(e.prototype,s,{configurable:!0,enumerable:!1,get(){return this.hasAttribute(s)},set(a){this.toggleAttribute(s,!!a)}})}function Ae(e){for(let s=Object.getPrototypeOf(e);s;s=Object.getPrototypeOf(s)){let a=s.constructor&&s.constructor.reflected;if(a)for(let t of a){if(!Object.hasOwn(e,t))continue;let o=e[t];delete e[t],e[t]=o}}}var T=class extends ve{constructor(){if(super(),typeof this.attachShadow=="function"){let s=this.attachShadow({mode:"open"});C&&(s.adoptedStyleSheets=[C])}}connectedCallback(){this._connected=!0,Ae(this),q.add(this),N(this),this.render(),re?.observe(this)}disconnectedCallback(){this._connected=!1,q.delete(this),re?.unobserve(this)}attributeChangedCallback(){this._connected&&(this.render(),N(this))}},j=class extends T{render(){this.shadowRoot.innerHTML='<span class="angl"><slot></slot></span>'}},Z=class extends T{render(){this.shadowRoot.innerHTML='<span class="roof"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span><slot></slot></span>'}},F=class extends T{static get observedAttributes(){return["pos","num"]}static reflected=["pos","num"];render(){let s=this.getAttribute("pos")||"top",t=`<span class="preced-num">${z(this.getAttribute("num")||"")}</span>`;this.shadowRoot.innerHTML=s==="bottom"?`<span class="preced-wrap"><slot></slot>${t}</span>`:`<span class="preced-wrap">${t}<slot></slot></span>`,M(this.shadowRoot,this.textContent||"")}},H=class extends T{static get observedAttributes(){return["first","second","accent"]}static reflected=["first","second","accent"];render(){let s=this.getAttribute("first")||"I",a=this.getAttribute("second")||"A",t=this.getAttribute("accent")||"";this.shadowRoot.innerHTML=D({first:$(s),second:$(a),firstGlyph:s,secondGlyph:a,secondAccent:t}),M(this.shadowRoot,this.textContent||"")}},O=class extends T{static get observedAttributes(){return["principal","ul","ll","ur","lr","accent","prefix"]}static reflected=["principal","ul","ll","ur","lr","accent","prefix"];getConfig(){return{principal:this.getAttribute("principal")||"",ul:this.getAttribute("ul")||"",ll:this.getAttribute("ll")||"",ur:this.getAttribute("ur")||"",lr:this.getAttribute("lr")||"",accent:this.getAttribute("accent")||"",prefix:this.getAttribute("prefix")||""}}render(){let{principal:s,ul:a,ll:t,ur:o,lr:n,accent:h,prefix:u}=this.getConfig();this.shadowRoot.innerHTML=S({prefix:u,ul:a,ll:t,ur:o,lr:n,accent:h,principal:$(s),principalGlyph:s,capGlyph:u||s}),M(this.shadowRoot,this.textContent||"")}},R=class extends O{static get observedAttributes(){return["x","n","t","m","top","ur","due","continuous","paidup","ring","prefix"]}static reflected=["x","n","t","m","top","ur","prefix","due","continuous","paidup","ring"];getConfig(){let s=this.constructor.symbol||"",a=this.constructor.accent||"",t=this.getAttribute("x")||"",o=this.getAttribute("n")||"",n=this.getAttribute("t")||"",h=this.getAttribute("m")||"",u=this.getAttribute("top")||"",b=this.getAttribute("ur")||"",w=this.getAttribute("prefix")||"",g=a;this.hasAttribute("due")&&(g="due"),this.hasAttribute("continuous")&&(g="bar"),this.hasAttribute("paidup")&&(g="tilde"),this.hasAttribute("ring")&&(g="ring");let k=o?`${t?":":""}\\angl{${o}}`:"";return{principal:s,ul:u,ll:n||h,ur:b,lr:`${t}${k}`,accent:g,prefix:w}}};function Te(e,s=""){let a=class extends R{};return a.symbol=e,a.accent=s,a}var U=class extends T{connectedCallback(){super.connectedCallback(),typeof MutationObserver=="function"&&(this._observer||=new MutationObserver(()=>this.render()),this._observer.observe(this,{childList:!0,characterData:!0,subtree:!0}))}disconnectedCallback(){super.disconnectedCallback(),this._observer?.disconnect()}render(){this.shadowRoot.innerHTML=$(this.textContent.trim()),M(this.shadowRoot,this.textContent||"")}},B=new Map,Pe=e=>(B.has(e)||B.set(e,Te(e)),B.get(e)),oe={angl:j,roof:Z,preced:F,twolet:H,symb:O,math:U},Se={ax:"A",annuity:"a",sx:"s",ex:"E",px:"p",qx:"q",lx:"\u2113",dx:"d",vx:"V",wx:"W"};function ce({prefix:e="act-"}={}){if(typeof customElements>"u")return[];let s=[];for(let a of ee){let t=a in oe?oe[a]:Pe(Se[a]),o=`${e}${a}`;if(customElements.get(o)){let n=customElements.get(o),h=n.version?`version ${n.version}`:"a build with no version";console.warn(`actuarial-symbols ${V}: <${o}> is already defined by ${h}; this copy leaves it alone.`);continue}t.version=V,customElements.define(o,t),s.push(o)}return s}for(let e of[j,F,H,O])for(let s of e.reflected??[])ie(e,s);Object.defineProperty(F.prototype,"pos",{configurable:!0,enumerable:!1,get(){return this.getAttribute("pos")||"top"},set(e){e==null||e===""?this.removeAttribute("pos"):this.setAttribute("pos",String(e))}});for(let e of["x","n","t","m","top","ur","prefix"])ie(R,e);for(let e of["due","continuous","paidup","ring"])ke(R,e);var je=()=>q.size;ce();export{j as ActAngl,U as ActMath,F as ActPreced,Z as ActRoof,R as ActShorthand,O as ActSymb,H as ActTwoLet,ee as TAGS,V as VERSION,P as barClass,ce as defineActuarialSymbols,je as liveElementCount,$ as renderTex};
