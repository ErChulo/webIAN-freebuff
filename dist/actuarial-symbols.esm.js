var Y=`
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
    top: calc(0.33em / var(--act-script-scale) - 0.26em);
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
     is the script em, so the value is stated in it directly. */
  .angl::after {
    content: "";
    position: absolute;
    top: 0;
    right: 0;
    width: var(--act-stroke);
    height: calc(100% + 0.26em);
    background: currentColor;
    pointer-events: none;
  }
  /* An ascender gets the same foot as an x-height letter, because the tail is
     the mathstrut's depth and not the letter's. Stated rather than inherited. */
  .angl.asc::after {
    height: calc(100% + 0.26em);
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
     further down: on p7's \\actsymb{A}{\\nthtop{3}{x}\\nthbottom{1}{y}\\nthbottom{2}{z}}
     the lower indices reach 1.04 em below the principal's baseline; with the
     rule at top: 100% they sat at 0.68 em, so the gap is 0.36 em of the
     principal's, which is 0.70 em of the index's own (0.51 of the
     principal's) and is what this carries. The manual sets the
     two of them 0.20 em apart, the one under the descender lower; this sets
     them level, so that second one hangs 0.20 em below the manual's. */
  .preced-wrap > .preced-num:last-child { top: calc(100% + 0.70em); }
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
    font-family: "Latin Modern Math", "STIX Two Math", "Cambria Math",
      "DejaVu Math TeX Gyre", "Noto Sans Symbols 2", "DejaVu Sans", serif;
    font-style: normal;
  }
`,z=typeof CSSStyleSheet>"u"?null:new CSSStyleSheet;z&&z.replaceSync(Y);function P(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}var ee=100;function K(e,s){return`<span class="err" title="${P(s)}">${P(e)}</span>`}function u(e,s){for(;s<e.length&&/\s/.test(e[s]);)s++;if(e[s]!=="{")return null;let n=0,t=s+1;if(e.indexOf("}",s+1)===-1)return{value:e.slice(t),nextPos:e.length};for(let c=s;c<e.length;c++)if(e[c]==="{")n++;else if(e[c]==="}"&&(n--,n===0))return{value:e.slice(t,c),nextPos:c+1};return{value:e.slice(t),nextPos:e.length}}function v(e,s){let n=s;for(;n<e.length&&/\s/.test(e[n]);)n++;if(e[n]!=="[")return null;let t=0,c=n+1;if(e.indexOf("]",n+1)===-1)return null;for(let r=n;r<e.length;r++)if(e[r]==="[")t++;else if(e[r]==="]"&&(t--,t===0))return{value:e.slice(c,r),nextPos:r+1};return null}function D(e,s){return e.startsWith("**",s)?{stars:"**",nextPos:s+2}:e[s]==="*"?{stars:"*",nextPos:s+1}:{stars:"",nextPos:s}}var te=["\u2113","\u2112","\u{1D49F}"],se=e=>te.includes(e)?" life-script":"",C=e=>/^[A-Zbdfhklt]$/.test(e)?" cap":"",ae=/^[bdfhklt]$/,I=e=>{let s=e.slice(0,120).replace(/\\[a-zA-Z]+/g,"").replace(/[{}^_\s]/g,"");return/[A-Z]/.test(s)?" cap":ae.test(s[0]||"")?" asc":""};function M({prefix:e="",ul:s="",ll:n="",principal:t="",ur:c="",lr:r="",accent:h="",accentCap:d=!1},f){let b="";h==="due"?b='<span class="accent-due"></span>':h==="bar"?b=`<span class="accent-bar${d?" cap":""}"></span>`:h==="tilde"?b=`<span class="accent-tilde${d?" cap":""}"></span>`:h==="ring"&&(b='<span class="accent-ring"></span>');let y=o=>/^\([^()]+\)$/.test(o.trim())?`<span class="freq">${p(o,f+1)}</span>`:p(o,f+1),k=(o,i,l)=>`<span class="scripts ${o}${i.trim()&&l.trim()?" stacked":""}"><span class="script u${o[0]}" part="u${o[0]}">${y(i)}</span><span class="script l${o[0]}" part="l${o[0]}">${p(l,f+1)}</span></span>`,a=`<span class="principal${se(t)}" part="principal"><span class="accent-wrap">${e?"":b}${t}</span></span>`;if(e){let o=b?`<span class="accent-wrap">${b}${p(e,f+1)}</span>`:p(e,f+1);return`<span class="prefix-wrap"><span class="grid prefix-cell">${k("left",s,n)}<span class="principal" part="principal">${o}</span>${k("right",c,"")}</span>(<span class="grid">${a}${k("right","",r)}</span>)</span>`}return`<span class="grid" part="grid">${k("left",s,n)}${a}${k("right",c,r)}</span>`}function p(e,s){if(!e)return"";if(s>ee)return K(e,"Nesting too deep");let n="",t=0;for(;t<e.length;){if(e[t]!=="\\"){e[t]!=="{"&&e[t]!=="}"&&(n+=P(e[t])),t++;continue}let c=e.slice(t+1).match(/^[a-zA-Z]+/);if(!c){n+=P(e[t]),t++;continue}let r=c[0];if(t+=1+r.length,r==="actsymb"){let a=v(e,t);a&&(t=a.nextPos);let o=a?v(e,t):null;o&&(t=o.nextPos);let i=o?v(e,t):null;i&&(t=i.nextPos);let l=u(e,t),m=l?p(l.value,s+1):"";l&&(t=l.nextPos);let g=u(e,t),w=g?g.value:"";g&&(t=g.nextPos);let x=v(e,t),S=x?x.value:"";x&&(t=x.nextPos),n+=M({ll:a?.value||"",ul:o?.value||"",prefix:i?.value||"",principal:m,lr:w,ur:S},s);continue}if(r==="twoletsymb"){let a=v(e,t);a&&(t=a.nextPos);let o=u(e,t);o&&(t=o.nextPos);let i=u(e,t);i&&(t=i.nextPos),n+=`<span class="twolet">(${p(o?.value||"",s+1)}<span class="twolet-second">${p(i?.value||"",s+1)}</span>)</span>`;continue}if(r==="angl"||r==="actuarialangle"){let a=u(e,t);a&&(t=a.nextPos),n+=`<span class="angl${I(a?.value||"")}">${p(a?.value||"",s+1)}</span>`;continue}if(r==="angln"||r==="anglr"||r==="anglk"){let a=r.slice(-1);n+=`<span class="angl${I(a)}">${a}</span>`;continue}if(r==="overanglebracket"||r==="group"){let a=u(e,t);a&&(t=a.nextPos),n+=`<span class="roof${I(a?.value||"")}"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span>${p(a?.value||"",s+1)}</span>`;continue}if(r==="bar"){let a=u(e,t);a&&(t=a.nextPos);let o=a?.value||"",i=o.replace(/[{}]/g,"").trim();i.length===1?n+=`<span class="accent-wrap"><span class="accent-bar${C(i)}"></span>${p(o,s+1)}</span>`:n+=`<span class="overline${I(o)}">${p(o,s+1)}</span>`;continue}if(r==="tilde"){let a=u(e,t);a&&(t=a.nextPos);let o=a?.value||"",i=o.replace(/[{}]/g,"").trim();n+=`<span class="accent-wrap"><span class="accent-tilde${C(i)}"></span>${p(o,s+1)}</span>`;continue}if(r==="ddot"||r==="mathring"){let a=u(e,t);a&&(t=a.nextPos);let o=a?.value||"",i=o.replace(/[{}]/g,"").trim();n+=`<span class="accent-wrap"><span class="${r==="ddot"?"accent-due":"accent-ring"}${C(i)}"></span>${p(o,s+1)}</span>`;continue}if(r==="joint"||r==="overline"){let a=u(e,t);a&&(t=a.nextPos),n+=`<span class="overline${I(a?.value||"")}">${p(a?.value||"",s+1)}</span>`;continue}if(r==="nthtop"||r==="nthbottom"){t=D(e,t).nextPos;let o=v(e,t);o&&(t=o.nextPos);let i=u(e,t);i&&(t=i.nextPos);let l=u(e,t);l&&(t=l.nextPos);let m=`<span class="preced-num">${p(i?.value||"",s+1)}</span>`,g=`<span>${p(l?.value||"",s+1)}</span>`;n+=r==="nthtop"?`<span class="preced-wrap">${m}${g}</span>`:`<span class="preced-wrap">${g}${m}</span>`;continue}let h={first:"1",second:"2",third:"3"},d=r.match(/^(first|second|third)(top|bottom)$/);if(d){let a=u(e,t);a&&(t=a.nextPos);let o=`<span class="preced-num">${h[d[1]]}</span>`,i=`<span>${p(a?.value||"",s+1)}</span>`;n+=d[2]==="top"?`<span class="preced-wrap">${o}${i}</span>`:`<span class="preced-wrap">${i}${o}</span>`;continue}let f=r.match(/^(i{1,3})top$/);if(f){t=D(e,t).nextPos;let o=u(e,t);o&&(t=o.nextPos);let i=`<span class="preced-num">${f[1].length}</span>`,l=`<span>${p(o?.value||"",s+1)}</span>`;n+=`<span class="preced-wrap">${i}${l}</span>`;continue}if(r==="term"||r==="pureendow"||r==="endow"){let a=u(e,t);a&&(t=a.nextPos);let o=u(e,t);o&&(t=o.nextPos);let i=p(a?.value||"",s+1),l=p(o?.value||"",s+1);r==="term"&&(n+=`<span class="preced-wrap"><span class="preced-num">1</span><span>${i}</span></span>:<span class="angl">${l}</span>`),r==="pureendow"&&(n+=`${i}:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">${l}</span></span>`),r==="endow"&&(n+=`${i}:<span class="angl">${l}</span>`);continue}if(r==="termxn"){n+='<span class="preced-wrap"><span class="preced-num">1</span><span>x</span></span>:<span class="angl">n</span>';continue}if(r==="pureendowxn"){n+='x:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">n</span></span>';continue}if(r==="endowxn"){n+='x:<span class="angl">n</span>';continue}let b={lx:{sym:"\u2113",type:"other"},Lx:{sym:"\u2112",type:"other"},dx:{sym:"d",type:"other"},Dx:{sym:"\u{1D49F}",type:"other"},px:{sym:"p",type:"other"},qx:{sym:"q",type:"other"},Ax:{sym:"A",type:"ins"},Bx:{sym:"B",type:"ins"},Ex:{sym:"E",type:"ins"},ax:{sym:"a",type:"ann"},sx:{sym:"s",type:"ann"},aringx:{sym:"a",accent:"ring",type:"other"},eringx:{sym:"e",accent:"ring",type:"other"},Px:{sym:"P",type:"other"},Vx:{sym:"V",type:"other"},Wx:{sym:"W",type:"other"}};if(b[r]){let a=b[r],{stars:o,nextPos:i}=D(e,t);t=i;let l=a.accent||"";a.type==="ins"&&o==="*"&&(l="bar"),a.type==="ann"&&(o==="*"&&(l="bar"),o==="**"&&(l="due"));let m=v(e,t);m&&(t=m.nextPos);let g=m?v(e,t):null;g&&(t=g.nextPos);let w=u(e,t);w&&(t=w.nextPos);let x=v(e,t);x&&(t=x.nextPos),n+=M({ll:m?.value||"",ul:g?.value||"",principal:a.sym,lr:w?.value||"",ur:x?.value||"",accent:l,accentCap:C(a.sym)!==""},s);continue}let y={IA:{first:"I",second:"A",type:"ins"},IbA:{first:"I",second:"A",type:"ins",firstAccent:"bar"},ImA:{first:"I",second:"A",type:"ins",firstSup:"(m)"},DA:{first:"D",second:"A",type:"ins"},DbA:{first:"D",second:"A",type:"ins",firstAccent:"bar"},DmA:{first:"D",second:"A",type:"ins",firstSup:"(m)"},Ia:{first:"I",second:"a",type:"ann",tight:!0},Is:{first:"I",second:"s",type:"ann",tight:!0},Da:{first:"D",second:"a",type:"ann",tight:!0},Ds:{first:"D",second:"s",type:"ann",tight:!0}};if(y[r]){let a=y[r],{stars:o,nextPos:i}=D(e,t);t=i;let l="";a.type==="ins"&&o==="*"&&(l="bar"),a.type==="ann"&&(o==="*"&&(l="bar"),o==="**"&&(l="due"));let m=v(e,t);m&&(t=m.nextPos);let g=m?v(e,t):null;g&&(t=g.nextPos);let w=u(e,t);w&&(t=w.nextPos);let x=v(e,t);x&&(t=x.nextPos);let S=a.second;l==="bar"&&(S=`<span class="accent-wrap"><span class="accent-bar${C(a.second)}"></span>${a.second}</span>`),l==="due"&&(S=`<span class="accent-wrap"><span class="accent-due"></span>${a.second}</span>`);let L=a.first;a.firstAccent==="bar"?L=`<span class="accent-wrap"><span class="accent-bar${C(a.first)}"></span>${a.first}</span>`:a.firstSup&&(L=`${a.first}<span class="twolet-sup">${a.firstSup}</span>`);let J=a.tight?" tight":"",Q=`<span class="twolet">(${L}<span class="twolet-second${J}">${S}</span>)</span>`;n+=M({ll:m?.value||"",ul:g?.value||"",principal:Q,lr:w?.value||"",ur:x?.value||""},s);continue}let k={premium:"P",reserve:"V",paidup:"W"};if(k[r]){let a=k[r],{stars:o,nextPos:i}=D(e,t);t=i;let l=o==="*"?"bar":"",m=v(e,t);m&&(t=m.nextPos);let g=m?v(e,t):null;g&&(t=g.nextPos);let w=u(e,t);w&&(t=w.nextPos);let x=v(e,t);x&&(t=x.nextPos),n+=M({prefix:a,ll:m?.value||"",ul:g?.value||"",principal:p(w?.value||"",s+1),lr:"",ur:x?.value||"",accent:l,accentCap:!0},s);continue}if(r==="pkg"){let a=u(e,t);a&&(t=a.nextPos),n+=`<span class="pkg">${p(a?.value||"",s+1)}</span>`;continue}if(r==="infty"){n+="&infin;";continue}n+=K(`\\${r}`,`Unsupported macro \\${r}`)}return n}function A(e){return p(e,0)}var q=new Map,O=new Set,N=[["--act-xh","xh"],["--act-cap","cap"],["--act-asc","asc"]],Z;function R(e,s,n){try{Z||=document.createElement("canvas");let t=Z.getContext("2d");if(!t)return null;t.font=e;let c=t.measureText(s).actualBoundingBoxAscent;return!Number.isFinite(c)||c<=0?null:c/n}catch{return null}}function ne(e,s){let n=q.get(e);return n||(n={xh:R(e,"x",s),cap:R(e,"H",s),asc:R(e,"k",s)},q.set(e,n)),n}function H(e){try{let s=getComputedStyle(e),n=parseFloat(s.fontSize);if(!Number.isFinite(n)||n<=0)return;let t=`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`,c=e._actInk||(e._actInk={values:{}});for(let[h]of N){let d=e.style.getPropertyValue(h).trim();d&&d!==c.values[h]||d&&e.style.removeProperty(h)}let r=ne(t,n);c.values={};for(let[h,d]of N){let f=r[d];if(!f||getComputedStyle(e).getPropertyValue(h).trim())continue;let b=`${f.toFixed(4)}em`;e.style.setProperty(h,b),c.values[h]=b}}catch{}}function G(){q.clear();for(let e of O)H(e)}typeof document<"u"&&document.fonts&&(document.fonts.ready?.then(G),document.fonts.addEventListener?.("loadingdone",G));var U=typeof ResizeObserver=="function"?new ResizeObserver(e=>{for(let s of e)H(s.target)}):null,re=typeof HTMLElement>"u"?class{}:HTMLElement,T=class extends re{constructor(){if(super(),typeof this.attachShadow=="function"){let s=this.attachShadow({mode:"open"});z&&(s.adoptedStyleSheets=[z])}}connectedCallback(){O.add(this),H(this),this.render(),U?.observe(this)}disconnectedCallback(){O.delete(this),U?.unobserve(this)}attributeChangedCallback(){this.render(),H(this)}},F=class extends T{render(){this.shadowRoot.innerHTML='<span class="angl"><slot></slot></span>'}},X=class extends T{render(){this.shadowRoot.innerHTML='<span class="roof"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span><slot></slot></span>'}},_=class extends T{static get observedAttributes(){return["pos","num"]}render(){let s=this.getAttribute("pos")||"top",t=`<span class="preced-num">${P(this.getAttribute("num")||"")}</span>`;this.shadowRoot.innerHTML=s==="bottom"?`<span class="preced-wrap"><slot></slot>${t}</span>`:`<span class="preced-wrap">${t}<slot></slot></span>`}},j=class extends T{static get observedAttributes(){return["first","second","accent"]}render(){let s=P(this.getAttribute("first")||"I"),n=P(this.getAttribute("second")||"A"),t=this.getAttribute("accent")||"",c=n;t==="bar"&&(c=`<span class="accent-wrap"><span class="accent-bar${V(n)}"></span>${n}</span>`),t==="due"&&(c=`<span class="accent-wrap"><span class="accent-due"></span>${n}</span>`),this.shadowRoot.innerHTML=`<span class="twolet">(${s}<span class="twolet-second">${c}</span>)</span>`}},oe=["\u2113","\u2112","\u{1D49F}"],ie=e=>oe.includes(e)?" life-script":"",V=e=>/^[A-Z]$/.test(e)?" cap":"",E=class extends T{static get observedAttributes(){return["principal","ul","ll","ur","lr","accent","prefix"]}getConfig(){return{principal:this.getAttribute("principal")||"",ul:this.getAttribute("ul")||"",ll:this.getAttribute("ll")||"",ur:this.getAttribute("ur")||"",lr:this.getAttribute("lr")||"",accent:this.getAttribute("accent")||"",prefix:this.getAttribute("prefix")||""}}render(){let{principal:s,ul:n,ll:t,ur:c,lr:r,accent:h,prefix:d}=this.getConfig(),f="";h==="due"?f='<span class="accent-due"></span>':h==="bar"?f=`<span class="accent-bar${V(d||s)}"></span>`:h==="tilde"?f=`<span class="accent-tilde${V(d||s)}"></span>`:h==="ring"&&(f='<span class="accent-ring"></span>');let b=`<span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul">${A(n)}</span><span class="script ll" part="ll">${A(t)}</span></span><span class="principal${ie(s)}" part="principal"><span class="accent-wrap">${d?"":f}${A(s)}</span></span><span class="scripts right"><span class="script ur" part="ur">${A(c)}</span><span class="script lr" part="lr">${A(r)}</span></span></span>`,y=h?`<span class="accent-wrap">${f}${A(d)}</span>`:A(d);this.shadowRoot.innerHTML=d?`<span class="prefix-wrap"><span class="prefix-cell">${y}</span>(${b})</span>`:b}},B=class extends E{static get observedAttributes(){return["x","n","t","m","top","ur","due","continuous","paidup","ring","prefix"]}getConfig(){let s=this.constructor.symbol||"",n=this.constructor.accent||"",t=this.getAttribute("x")||"",c=this.getAttribute("n")||"",r=this.getAttribute("t")||"",h=this.getAttribute("m")||"",d=this.getAttribute("top")||"",f=this.getAttribute("ur")||"",b=this.getAttribute("prefix")||"",y=n;this.hasAttribute("due")&&(y="due"),this.hasAttribute("continuous")&&(y="bar"),this.hasAttribute("paidup")&&(y="tilde"),this.hasAttribute("ring")&&(y="ring");let k=c?`${t?":":""}\\angl{${c}}`:"";return{principal:s,ul:d,ll:r||h,ur:f,lr:`${t}${k}`,accent:y,prefix:b}}};function $(e,s=""){let n=class extends B{};return n.symbol=e,n.accent=s,n}var W=class extends T{connectedCallback(){super.connectedCallback(),this._observer||(this._observer=new MutationObserver(()=>this.render()),this._observer.observe(this,{childList:!0,characterData:!0,subtree:!0}))}disconnectedCallback(){super.disconnectedCallback(),this._observer?.disconnect()}render(){this.shadowRoot.innerHTML=A(this.textContent.trim())}},ce={"act-angl":F,"act-roof":X,"act-preced":_,"act-twolet":j,"act-symb":E,"act-ax":$("A"),"act-annuity":$("a"),"act-sx":$("s"),"act-ex":$("E"),"act-px":$("p"),"act-qx":$("q"),"act-lx":$("\u2113"),"act-dx":$("d"),"act-vx":$("V"),"act-wx":$("W"),"act-math":W};if(typeof customElements<"u")for(let[e,s]of Object.entries(ce))customElements.get(e)||customElements.define(e,s);export{F as ActAngl,W as ActMath,_ as ActPreced,X as ActRoof,B as ActShorthand,E as ActSymb,j as ActTwoLet,A as renderTex};
