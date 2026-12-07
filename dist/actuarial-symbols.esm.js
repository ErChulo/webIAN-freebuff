var oe=`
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
  .roof { padding: 0 0.1em; }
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
    left: 0;
    transform: rotate(20.6deg);
  }
  .roof-leg-r {
    right: 0;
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
     With the rule at top: 100% an index sat at 0.68 em, so the plain tuck is
     0.32 em of the index's own font (0.51 of the principal's) and 0.70 em when
     the status descends. The element measures the status to pick between them;
     a page without it keeps 0.70em, which is what p7 measures. */
  .preced-wrap > .preced-num:last-child {
    top: calc(100% + var(--act-lower-tuck, 0.70em));
  }
  /* 
thbottom* leaves one 
thbottomskip for every number, so the numbers
     bottom-align however deep the status above them is: p7's starred display,
     the same y and z, is level at 0.965 em where the plain one staggers by the
     descender. One tuck for all of them, and the element does not measure the
     status for a starred wrap. The 0.965 em is measured; 0.56 em of the
     index's font (0.285 of the principal's) is what the rule carries to reach
     it from the 0.68 em the wrap's own edge leaves.

     A plain run of two or more lower numbers takes the same class: the manual
     sets that pair with the same stagger, which at display sizes reads as
     numbers under the wrong letters, so the element marks the run and this one
     tuck carries all of it. A lone lower number keeps its status's depth. */
  .preced-wrap.aligned > .preced-num:last-child {
    top: calc(100% + var(--act-lower-tuck-aligned, 0.56em));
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
`,z=typeof CSSStyleSheet>"u"?null:new CSSStyleSheet;z&&z.replaceSync(oe);function T(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}var ie=100;function J(e,s){return`<span class="err" title="${T(s)}">${T(e)}</span>`}function b(e,s){for(;s<e.length&&/\s/.test(e[s]);)s++;if(e[s]!=="{")return null;let r=0,t=s+1;if(e.indexOf("}",s+1)===-1)return{value:e.slice(t),nextPos:e.length};for(let o=s;o<e.length;o++)if(e[o]==="{")r++;else if(e[o]==="}"&&(r--,r===0))return{value:e.slice(t,o),nextPos:o+1};return{value:e.slice(t),nextPos:e.length}}function k(e,s){let r=s;for(;r<e.length&&/\s/.test(e[r]);)r++;if(e[r]!=="[")return null;let t=0,o=r+1;if(e.indexOf("]",r+1)===-1)return null;for(let n=r;n<e.length;n++)if(e[n]==="[")t++;else if(e[n]==="]"&&(t--,t===0))return{value:e.slice(o,n),nextPos:n+1};return null}function I(e,s){return e.startsWith("**",s)?{stars:"**",nextPos:s+2}:e[s]==="*"?{stars:"*",nextPos:s+1}:{stars:"",nextPos:s}}var ce=["\u2113","\u2112","\u{1D49F}"],le=e=>ce.includes(e)?" life-script":"",S=e=>/^[A-Zbdfhklt]$/.test(e)?" cap":"",pe=/^[bdfhklt]$/,F=e=>{let s=e.slice(0,120).replace(/\\[a-zA-Z]+/g,"").replace(/[{}^_\s]/g,"");return/[A-Z]/.test(s)?" cap":pe.test(s[0]||"")?" asc":""};function R({prefix:e="",ul:s="",ll:r="",principal:t="",ur:o="",lr:n="",accent:l="",accentCap:d=!1},h){let f="";l==="due"?f='<span class="accent-due"></span>':l==="bar"?f=`<span class="accent-bar${d?" cap":""}"></span>`:l==="tilde"?f=`<span class="accent-tilde${d?" cap":""}"></span>`:l==="ring"&&(f='<span class="accent-ring"></span>');let x=a=>/^\([^()]+\)$/.test(a.trim())?`<span class="freq">${m(a,h+1)}</span>`:m(a,h+1),y=(a,i,c)=>`<span class="scripts ${a}${i.trim()&&c.trim()?" stacked":""}"><span class="script u${a[0]}" part="u${a[0]}">${x(i)}</span><span class="script l${a[0]}" part="l${a[0]}">${m(c,h+1)}</span></span>`,C=`<span class="principal${le(t)}" part="principal"><span class="accent-wrap">${e?"":f}${t}</span></span>`;if(e){let a=f?`<span class="accent-wrap">${f}${m(e,h+1)}</span>`:m(e,h+1);return`<span class="prefix-wrap"><span class="grid prefix-cell">${y("left",s,r)}<span class="principal" part="principal">${a}</span>${y("right",o,"")}</span>(<span class="grid">${C}${y("right","",n)}</span>)</span>`}return`<span class="grid" part="grid">${y("left",s,r)}${C}${y("right",o,n)}</span>`}function m(e,s){if(!e)return"";if(s>ie)return J(e,"Nesting too deep");let r="",t=0;for(;t<e.length;){if(e[t]!=="\\"){e[t]!=="{"&&e[t]!=="}"&&(r+=T(e[t])),t++;continue}let o=e.slice(t+1).match(/^[a-zA-Z]+/);if(!o){r+=T(e[t]),t++;continue}let n=o[0];if(t+=1+n.length,n==="actsymb"){let a=k(e,t);a&&(t=a.nextPos);let i=a?k(e,t):null;i&&(t=i.nextPos);let c=i?k(e,t):null;c&&(t=c.nextPos);let p=b(e,t),u=p?m(p.value,s+1):"";p&&(t=p.nextPos);let g=b(e,t),v=g?g.value:"";g&&(t=g.nextPos);let w=k(e,t),$=w?w.value:"";w&&(t=w.nextPos),r+=R({ll:a?.value||"",ul:i?.value||"",prefix:c?.value||"",principal:u,lr:v,ur:$},s);continue}if(n==="twoletsymb"){let a=k(e,t);a&&(t=a.nextPos);let i=b(e,t);i&&(t=i.nextPos);let c=b(e,t);c&&(t=c.nextPos),r+=`<span class="twolet">(${m(i?.value||"",s+1)}<span class="twolet-second">${m(c?.value||"",s+1)}</span>)</span>`;continue}if(n==="angl"||n==="actuarialangle"){let a=b(e,t);a&&(t=a.nextPos),r+=`<span class="angl${F(a?.value||"")}">${m(a?.value||"",s+1)}</span>`;continue}if(n==="angln"||n==="anglr"||n==="anglk"){let a=n.slice(-1);r+=`<span class="angl${F(a)}">${a}</span>`;continue}if(n==="overanglebracket"||n==="group"){let a=b(e,t);a&&(t=a.nextPos),r+=`<span class="roof${F(a?.value||"")}"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span>${m(a?.value||"",s+1)}</span>`;continue}if(n==="bar"){let a=b(e,t);a&&(t=a.nextPos);let i=a?.value||"",c=i.replace(/[{}]/g,"").trim();c.length===1?r+=`<span class="accent-wrap"><span class="accent-bar${S(c)}"></span>${m(i,s+1)}</span>`:r+=`<span class="overline${F(i)}">${m(i,s+1)}</span>`;continue}if(n==="tilde"){let a=b(e,t);a&&(t=a.nextPos);let i=a?.value||"",c=i.replace(/[{}]/g,"").trim();r+=`<span class="accent-wrap"><span class="accent-tilde${S(c)}"></span>${m(i,s+1)}</span>`;continue}if(n==="ddot"||n==="mathring"){let a=b(e,t);a&&(t=a.nextPos);let i=a?.value||"",c=i.replace(/[{}]/g,"").trim();r+=`<span class="accent-wrap"><span class="${n==="ddot"?"accent-due":"accent-ring"}${S(c)}"></span>${m(i,s+1)}</span>`;continue}if(n==="joint"||n==="overline"){let a=b(e,t);a&&(t=a.nextPos),r+=`<span class="overline${F(a?.value||"")}">${m(a?.value||"",s+1)}</span>`;continue}if(n==="nthtop"||n==="nthbottom"){let a=I(e,t);t=a.nextPos;let i=k(e,t);i&&(t=i.nextPos);let c=b(e,t);c&&(t=c.nextPos);let p=b(e,t);p&&(t=p.nextPos);let u=`<span class="preced-num">${m(c?.value||"",s+1)}</span>`,g=`<span>${m(p?.value||"",s+1)}</span>`,v=n==="nthbottom"&&a.stars?" aligned":"";r+=n==="nthtop"?`<span class="preced-wrap">${u}${g}</span>`:`<span class="preced-wrap${v}">${g}${u}</span>`;continue}let l={itop:"firsttop",iitop:"secondtop",iiitop:"thirdtop",ibottom:"firstbottom",iibottom:"secondbottom",iiibottom:"thirdbottom"},d=Object.hasOwn(l,n)?l[n]:n,h={first:"1",second:"2",third:"3"},f=d.match(/^(first|second|third)(top|bottom)$/);if(f){let a=I(e,t);t=a.nextPos;let i=b(e,t);i&&(t=i.nextPos);let c=`<span class="preced-num">${h[f[1]]}</span>`,p=`<span>${m(i?.value||"",s+1)}</span>`,u=f[2]==="bottom"&&a.stars?" aligned":"";r+=f[2]==="top"?`<span class="preced-wrap">${c}${p}</span>`:`<span class="preced-wrap${u}">${p}${c}</span>`;continue}if(n==="term"||n==="pureendow"||n==="endow"){let a=b(e,t);a&&(t=a.nextPos);let i=b(e,t);i&&(t=i.nextPos);let c=m(a?.value||"",s+1),p=m(i?.value||"",s+1);n==="term"&&(r+=`<span class="preced-wrap"><span class="preced-num">1</span><span>${c}</span></span>:<span class="angl">${p}</span>`),n==="pureendow"&&(r+=`${c}:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">${p}</span></span>`),n==="endow"&&(r+=`${c}:<span class="angl">${p}</span>`);continue}if(n==="termxn"){r+='<span class="preced-wrap"><span class="preced-num">1</span><span>x</span></span>:<span class="angl">n</span>';continue}if(n==="pureendowxn"){r+='x:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">n</span></span>';continue}if(n==="endowxn"){r+='x:<span class="angl">n</span>';continue}let x={lx:{sym:"\u2113",type:"other"},Lx:{sym:"\u2112",type:"other"},dx:{sym:"d",type:"other"},Dx:{sym:"\u{1D49F}",type:"other"},px:{sym:"p",type:"other"},qx:{sym:"q",type:"other"},Ax:{sym:"A",type:"ins"},Bx:{sym:"B",type:"ins"},Ex:{sym:"E",type:"ins"},ax:{sym:"a",type:"ann"},sx:{sym:"s",type:"ann"},aringx:{sym:"a",accent:"ring",type:"other"},eringx:{sym:"e",accent:"ring",type:"other"},Px:{sym:"P",type:"other"},Vx:{sym:"V",type:"other"},Wx:{sym:"W",type:"other"}};if(x[n]){let a=x[n],{stars:i,nextPos:c}=I(e,t);t=c;let p=a.accent||"";a.type==="ins"&&i==="*"&&(p="bar"),a.type==="ann"&&(i==="*"&&(p="bar"),i==="**"&&(p="due"));let u=k(e,t);u&&(t=u.nextPos);let g=u?k(e,t):null;g&&(t=g.nextPos);let v=b(e,t);v&&(t=v.nextPos);let w=k(e,t);w&&(t=w.nextPos),r+=R({ll:u?.value||"",ul:g?.value||"",principal:a.sym,lr:v?.value||"",ur:w?.value||"",accent:p,accentCap:S(a.sym)!==""},s);continue}let y={IA:{first:"I",second:"A",type:"ins"},IbA:{first:"I",second:"A",type:"ins",firstAccent:"bar"},ImA:{first:"I",second:"A",type:"ins",firstSup:"(m)"},DA:{first:"D",second:"A",type:"ins"},DbA:{first:"D",second:"A",type:"ins",firstAccent:"bar"},DmA:{first:"D",second:"A",type:"ins",firstSup:"(m)"},Ia:{first:"I",second:"a",type:"ann",tight:!0},Is:{first:"I",second:"s",type:"ann",tight:!0},Da:{first:"D",second:"a",type:"ann",tight:!0},Ds:{first:"D",second:"s",type:"ann",tight:!0}};if(y[n]){let a=y[n],{stars:i,nextPos:c}=I(e,t);t=c;let p="";a.type==="ins"&&i==="*"&&(p="bar"),a.type==="ann"&&(i==="*"&&(p="bar"),i==="**"&&(p="due"));let u=k(e,t);u&&(t=u.nextPos);let g=u?k(e,t):null;g&&(t=g.nextPos);let v=b(e,t);v&&(t=v.nextPos);let w=k(e,t);w&&(t=w.nextPos);let $=a.second;p==="bar"&&($=`<span class="accent-wrap"><span class="accent-bar${S(a.second)}"></span>${a.second}</span>`),p==="due"&&($=`<span class="accent-wrap"><span class="accent-due"></span>${a.second}</span>`);let O=a.first;a.firstAccent==="bar"?O=`<span class="accent-wrap"><span class="accent-bar${S(a.first)}"></span>${a.first}</span>`:a.firstSup&&(O=`${a.first}<span class="twolet-sup">${a.firstSup}</span>`);let ne=a.tight?" tight":"",re=`<span class="twolet">(${O}<span class="twolet-second${ne}">${$}</span>)</span>`;r+=R({ll:u?.value||"",ul:g?.value||"",principal:re,lr:v?.value||"",ur:w?.value||""},s);continue}let C={premium:"P",reserve:"V",paidup:"W"};if(C[n]){let a=C[n],{stars:i,nextPos:c}=I(e,t);t=c;let p=i==="*"?"bar":"",u=k(e,t);u&&(t=u.nextPos);let g=u?k(e,t):null;g&&(t=g.nextPos);let v=b(e,t);v&&(t=v.nextPos);let w=k(e,t);w&&(t=w.nextPos),r+=R({prefix:a,ll:u?.value||"",ul:g?.value||"",principal:m(v?.value||"",s+1),lr:"",ur:w?.value||"",accent:p,accentCap:!0},s);continue}if(n==="pkg"){let a=b(e,t);a&&(t=a.nextPos),r+=`<span class="pkg">${m(a?.value||"",s+1)}</span>`;continue}if(n==="infty"){r+="&infin;";continue}r+=J(`\\${n}`,`Unsupported macro \\${n}`)}return r}function P(e){return m(e,0)}function X(e=[]){let s=new Map;for(let t of e){if(!t||!t.bottom||!t.run)continue;let o=s.get(t.run);o?o.push(t):s.set(t.run,[t])}let r=[];for(let t of s.values())t.length>1&&r.push(...t);return r}function K({aligned:e=!1,descent:s,tail:r=null,size:t,numSize:o}={}){if(e||!Number.isFinite(s)||s<0)return null;let n=s>.1?.7:.32;if(Number.isFinite(r)&&r>0&&Number.isFinite(t)&&Number.isFinite(o)&&o>0){let l=(r-s)*t/o;Number.isFinite(l)&&l>0&&(n+=l)}return n}var he=["data:font/woff2;base64,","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"].join(""),ue="Act Life Script",de="U+2112-2113, U+1D49F",_=!1;function ee(e=globalThis.document){if(_||!e||!e.fonts||typeof FontFace>"u")return null;try{let s=new FontFace(ue,`url(${he})`,{unicodeRange:de});return e.fonts.add(s),_=!0,s}catch{return null}}ee();var N=new Map,j=new Set,te=[["--act-xh","xh"],["--act-cap","cap"],["--act-asc","asc"]],L;function H(e,s,r){try{L||=document.createElement("canvas");let t=L.getContext("2d");if(!t)return null;t.font=e;let o=t.measureText(s).actualBoundingBoxAscent;return!Number.isFinite(o)||o<=0?null:o/r}catch{return null}}var fe="--act-angle-tail";function me(e){try{let s=getComputedStyle(e),r=(s.getPropertyValue(fe)||"").trim(),t=/^(-?[\d.]+)(px|em)$/.exec(r);if(!t)return null;let o=parseFloat(t[1]);if(!Number.isFinite(o)||o<=0)return null;if(t[2]==="em")return o;let n=parseFloat(s.fontSize);return Number.isFinite(n)&&n>0?o/n:null}catch{return null}}function ge(e,s,r){try{L||=document.createElement("canvas");let t=L.getContext("2d");if(!t)return null;t.font=e;let o=t.measureText(s).actualBoundingBoxDescent;return Number.isFinite(o)?o/r:null}catch{return null}}var W=new WeakSet;function U(e,s=""){try{let r=[...e.querySelectorAll(".preced-wrap")],t=[];for(let n of r){let l=n.querySelector(":scope > .preced-num:last-child");l&&t.push({wrap:n,num:l,run:n.parentNode,bottom:!0})}let o=new Set(X(t).map(n=>n.wrap));for(let n of r)o.has(n)?(n.classList.add("aligned"),W.add(n)):W.has(n)&&(n.classList.remove("aligned"),W.delete(n));for(let{wrap:n,num:l}of t){let d=n.classList.contains("aligned"),h=[...n.children].find(g=>g!==l),f=(h&&h.textContent||s).trim();if(!f)continue;let x=getComputedStyle(h||n),y=parseFloat(x.fontSize);if(!Number.isFinite(y)||y<=0)continue;let C=`${x.fontStyle} ${x.fontWeight} ${x.fontSize} ${x.fontFamily}`,a=h&&h.querySelector(".angl"),i=d||!a?null:me(a),c=d?null:ge(C,f,y),p=i==null?null:parseFloat(getComputedStyle(l).fontSize),u=K({aligned:d,descent:c,tail:i,size:y,numSize:p});u!=null&&l.style.setProperty("--act-lower-tuck",`${u}em`)}}catch{}}function be(e,s){let r=N.get(e);return r||(r={xh:H(e,"x",s),cap:H(e,"H",s),asc:H(e,"k",s)},N.set(e,r)),r}function M(e){try{let s=getComputedStyle(e),r=parseFloat(s.fontSize);if(!Number.isFinite(r)||r<=0)return;let t=`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`,o=e._actInk||(e._actInk={values:{}});for(let[l]of te){let d=e.style.getPropertyValue(l).trim();d&&d!==o.values[l]||d&&e.style.removeProperty(l)}let n=be(t,r);o.values={};for(let[l,d]of te){let h=n[d];if(!h||getComputedStyle(e).getPropertyValue(l).trim())continue;let f=`${h.toFixed(4)}em`;e.style.setProperty(l,f),o.values[l]=f}}catch{}}function se(){N.clear();for(let e of j)M(e),e.shadowRoot&&U(e.shadowRoot,e.textContent||"")}typeof document<"u"&&document.fonts&&(document.fonts.ready?.then(se),document.fonts.addEventListener?.("loadingdone",se));var ae=typeof ResizeObserver=="function"?new ResizeObserver(e=>{for(let s of e)M(s.target)}):null,xe=typeof HTMLElement>"u"?class{}:HTMLElement,E=class extends xe{constructor(){if(super(),typeof this.attachShadow=="function"){let s=this.attachShadow({mode:"open"});z&&(s.adoptedStyleSheets=[z])}}connectedCallback(){j.add(this),M(this),this.render(),ae?.observe(this)}disconnectedCallback(){j.delete(this),ae?.unobserve(this)}attributeChangedCallback(){this.render(),M(this)}},G=class extends E{render(){this.shadowRoot.innerHTML='<span class="angl"><slot></slot></span>'}},q=class extends E{render(){this.shadowRoot.innerHTML='<span class="roof"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span><slot></slot></span>'}},Y=class extends E{static get observedAttributes(){return["pos","num"]}render(){let s=this.getAttribute("pos")||"top",t=`<span class="preced-num">${T(this.getAttribute("num")||"")}</span>`;this.shadowRoot.innerHTML=s==="bottom"?`<span class="preced-wrap"><slot></slot>${t}</span>`:`<span class="preced-wrap">${t}<slot></slot></span>`,U(this.shadowRoot,this.textContent||"")}},V=class extends E{static get observedAttributes(){return["first","second","accent"]}render(){let s=T(this.getAttribute("first")||"I"),r=T(this.getAttribute("second")||"A"),t=this.getAttribute("accent")||"",o=r;t==="bar"&&(o=`<span class="accent-wrap"><span class="accent-bar${Q(r)}"></span>${r}</span>`),t==="due"&&(o=`<span class="accent-wrap"><span class="accent-due"></span>${r}</span>`),this.shadowRoot.innerHTML=`<span class="twolet">(${s}<span class="twolet-second">${o}</span>)</span>`}},we=["\u2113","\u2112","\u{1D49F}"],ye=e=>we.includes(e)?" life-script":"",Q=e=>/^[A-Z]$/.test(e)?" cap":"",D=class extends E{static get observedAttributes(){return["principal","ul","ll","ur","lr","accent","prefix"]}getConfig(){return{principal:this.getAttribute("principal")||"",ul:this.getAttribute("ul")||"",ll:this.getAttribute("ll")||"",ur:this.getAttribute("ur")||"",lr:this.getAttribute("lr")||"",accent:this.getAttribute("accent")||"",prefix:this.getAttribute("prefix")||""}}render(){let{principal:s,ul:r,ll:t,ur:o,lr:n,accent:l,prefix:d}=this.getConfig(),h="";l==="due"?h='<span class="accent-due"></span>':l==="bar"?h=`<span class="accent-bar${Q(d||s)}"></span>`:l==="tilde"?h=`<span class="accent-tilde${Q(d||s)}"></span>`:l==="ring"&&(h='<span class="accent-ring"></span>');let f=`<span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul">${P(r)}</span><span class="script ll" part="ll">${P(t)}</span></span><span class="principal${ye(s)}" part="principal"><span class="accent-wrap">${d?"":h}${P(s)}</span></span><span class="scripts right"><span class="script ur" part="ur">${P(o)}</span><span class="script lr" part="lr">${P(n)}</span></span></span>`,x=l?`<span class="accent-wrap">${h}${P(d)}</span>`:P(d);this.shadowRoot.innerHTML=d?`<span class="prefix-wrap"><span class="prefix-cell">${x}</span>(${f})</span>`:f}},Z=class extends D{static get observedAttributes(){return["x","n","t","m","top","ur","due","continuous","paidup","ring","prefix"]}getConfig(){let s=this.constructor.symbol||"",r=this.constructor.accent||"",t=this.getAttribute("x")||"",o=this.getAttribute("n")||"",n=this.getAttribute("t")||"",l=this.getAttribute("m")||"",d=this.getAttribute("top")||"",h=this.getAttribute("ur")||"",f=this.getAttribute("prefix")||"",x=r;this.hasAttribute("due")&&(x="due"),this.hasAttribute("continuous")&&(x="bar"),this.hasAttribute("paidup")&&(x="tilde"),this.hasAttribute("ring")&&(x="ring");let y=o?`${t?":":""}\\angl{${o}}`:"";return{principal:s,ul:d,ll:n||l,ur:h,lr:`${t}${y}`,accent:x,prefix:f}}};function A(e,s=""){let r=class extends Z{};return r.symbol=e,r.accent=s,r}var B=class extends E{connectedCallback(){super.connectedCallback(),this._observer||(this._observer=new MutationObserver(()=>this.render()),this._observer.observe(this,{childList:!0,characterData:!0,subtree:!0}))}disconnectedCallback(){super.disconnectedCallback(),this._observer?.disconnect()}render(){this.shadowRoot.innerHTML=P(this.textContent.trim()),U(this.shadowRoot,this.textContent||"")}},ve={"act-angl":G,"act-roof":q,"act-preced":Y,"act-twolet":V,"act-symb":D,"act-ax":A("A"),"act-annuity":A("a"),"act-sx":A("s"),"act-ex":A("E"),"act-px":A("p"),"act-qx":A("q"),"act-lx":A("\u2113"),"act-dx":A("d"),"act-vx":A("V"),"act-wx":A("W"),"act-math":B};if(typeof customElements<"u")for(let[e,s]of Object.entries(ve))customElements.get(e)||customElements.define(e,s);export{G as ActAngl,B as ActMath,Y as ActPreced,q as ActRoof,Z as ActShorthand,D as ActSymb,V as ActTwoLet,P as renderTex};
