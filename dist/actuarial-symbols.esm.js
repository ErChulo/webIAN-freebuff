var U=`
  :host {
    display: inline-flex;
    align-items: baseline;
    vertical-align: baseline;
    font-family: inherit;
    font-size: inherit;
    line-height: 1;
    white-space: nowrap;
    --act-script-scale: 0.68;
    --act-script-gap: 0.04em;
    /* Corner-script baselines, in em of the principal symbol. TeX raises a
       superscript 0.36em and drops a subscript 0.15em below the baseline. */
    --act-script-rise: 0.36;
    --act-status-drop: 0.15;
    /* Room kept above and below the symbol so inline text never collides. */
    --act-row-offset: 0.36em;
    --act-stroke: max(1px, 0.065em);
    /* Ink heights of the host face, in em of this element's font size. The
       element measures them from the font actually used and overwrites these
       fallbacks; a face whose ex unit is not its x-height would otherwise drop
       the angle rule onto the letter it is supposed to clear. */
    --act-xh: 1ex;
    --act-cap: 0.72em;
    --act-asc: 0.73em;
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
    top: calc(-1 * var(--act-script-rise) / var(--act-script-scale) * 1em);
    font-size: calc(var(--act-script-scale) * 1em);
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
    height: calc(var(--act-xh) + 0.12em + var(--act-stroke));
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
    vertical-align: calc(var(--act-xh) + 0.12em + var(--act-stroke));
  }
  /* actuarialangle reads the height of the enclosed box, so a capital lifts the
     rule to the cap height instead of letting it cut through the letter, and a
     lowercase ascender (k, d, b\u2026) lifts it to its own ink height, which in a
     text face reaches above the cap: at the x-height the rule cut through k. */
  .angl.cap {
    height: calc(var(--act-cap) + 0.12em + var(--act-stroke));
  }
  .angl.cap::before {
    vertical-align: calc(var(--act-cap) + 0.12em + var(--act-stroke));
  }
  .angl.asc {
    height: calc(var(--act-asc) + 0.12em + var(--act-stroke));
  }
  .angl.asc::before {
    vertical-align: calc(var(--act-asc) + 0.12em + var(--act-stroke));
  }
  /* The right stroke hangs from the rule down past the enclosed baseline, as
     actuarialangle's vrule does: the PDF puts its foot 0.34em below the
     baseline in every row we measured. The box itself ends on the baseline. */
  .angl::after {
    content: "";
    position: absolute;
    top: 0;
    right: 0;
    width: var(--act-stroke);
    height: calc(100% + 0.235em);
    background: currentColor;
    pointer-events: none;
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
    vertical-align: calc(var(--act-xh) + 0.12em + var(--act-stroke));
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
    vertical-align: calc(var(--act-cap) + 0.12em + var(--act-stroke));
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
     sits on, so it inherits the script size instead of shrinking again. */
  .preced-num {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    font-size: 1em;
    line-height: 1;
    white-space: nowrap;
  }
  /* A stacked number hangs from the edge of the status line box, and the top
     of that box is a full font ascent above the cap, so the number floats well
     clear of the letter. Tuck it back down until its baseline sits just above
     the status x-height, where actuarialsymbol sets \\firsttop. */
  .preced-wrap > .preced-num:first-child { bottom: calc(100% - 0.19em); }
  .preced-wrap > .preced-num:last-child { top: 100%; }
  /* Over an actuarial angle the index clears the bracket's top rule instead
     of resting on it. The rule now hangs off the x-height, a overbarkern
     higher than the box top used to be, so the number is lowered by the same
     amount to keep its clearance. */
  .preced-wrap:has(.angl) > .preced-num:first-child { bottom: calc(100% - 0.07em); }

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
    vertical-align: calc(var(--act-xh) + 0.145em);
    pointer-events: none;
  }
  .accent-tilde.cap { vertical-align: calc(var(--act-cap) + 0.075em); }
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
    vertical-align: calc(var(--act-xh) + 0.07em);
    pointer-events: none;
  }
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
    vertical-align: calc(var(--act-xh) + 0.115em);
    pointer-events: none;
  }
  .accent-bar.cap { vertical-align: calc(var(--act-cap) + 0.055em); }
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
    vertical-align: calc(var(--act-xh) + 0.09em);
    pointer-events: none;
  }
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
`,S=typeof CSSStyleSheet>"u"?null:new CSSStyleSheet;S&&S.replaceSync(U);function A(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}var J=100;function N(t,a){return`<span class="err" title="${A(a)}">${A(t)}</span>`}function d(t,a){for(;a<t.length&&/\s/.test(t[a]);)a++;if(t[a]!=="{")return null;let n=0,e=a+1;if(t.indexOf("}",a+1)===-1)return{value:t.slice(e),nextPos:t.length};for(let o=a;o<t.length;o++)if(t[o]==="{")n++;else if(t[o]==="}"&&(n--,n===0))return{value:t.slice(e,o),nextPos:o+1};return{value:t.slice(e),nextPos:t.length}}function v(t,a){let n=a;for(;n<t.length&&/\s/.test(t[n]);)n++;if(t[n]!=="[")return null;let e=0,o=n+1;if(t.indexOf("]",n+1)===-1)return null;for(let r=n;r<t.length;r++)if(t[r]==="[")e++;else if(t[r]==="]"&&(e--,e===0))return{value:t.slice(o,r),nextPos:r+1};return null}function z(t,a){return t.startsWith("**",a)?{stars:"**",nextPos:a+2}:t[a]==="*"?{stars:"*",nextPos:a+1}:{stars:"",nextPos:a}}var K=["\u2113","\u2112","\u{1D49F}"],Q=t=>K.includes(t)?" life-script":"",D=t=>/^[A-Zbdfhklt]$/.test(t)?" cap":"",Y=/^[bdfhklt]$/,H=t=>{let a=t.slice(0,120).replace(/\\[a-zA-Z]+/g,"").replace(/[{}^_\s]/g,"");return/[A-Z]/.test(a)?" cap":Y.test(a[0]||"")?" asc":""};function I({prefix:t="",ul:a="",ll:n="",principal:e="",ur:o="",lr:r="",accent:w="",accentCap:b=!1},u){let x="";w==="due"?x='<span class="accent-due"></span>':w==="bar"?x=`<span class="accent-bar${b?" cap":""}"></span>`:w==="tilde"?x=`<span class="accent-tilde${b?" cap":""}"></span>`:w==="ring"&&(x='<span class="accent-ring"></span>');let g=(s,i,c)=>`<span class="scripts ${s}${i.trim()&&c.trim()?" stacked":""}"><span class="script u${s[0]}" part="u${s[0]}">${p(i,u+1)}</span><span class="script l${s[0]}" part="l${s[0]}">${p(c,u+1)}</span></span>`,T=`<span class="principal${Q(e)}" part="principal"><span class="accent-wrap">${t?"":x}${e}</span></span>`;if(t){let s=x?`<span class="accent-wrap">${x}${p(t,u+1)}</span>`:p(t,u+1);return`<span class="prefix-wrap"><span class="grid prefix-cell">${g("left",a,n)}<span class="principal" part="principal">${s}</span>${g("right",o,"")}</span>(<span class="grid">${T}${g("right","",r)}</span>)</span>`}return`<span class="grid" part="grid">${g("left",a,n)}${T}${g("right",o,r)}</span>`}function p(t,a){if(!t)return"";if(a>J)return N(t,"Nesting too deep");let n="",e=0;for(;e<t.length;){if(t[e]!=="\\"){t[e]!=="{"&&t[e]!=="}"&&(n+=A(t[e])),e++;continue}let o=t.slice(e+1).match(/^[a-zA-Z]+/);if(!o){n+=A(t[e]),e++;continue}let r=o[0];if(e+=1+r.length,r==="actsymb"){let s=v(t,e);s&&(e=s.nextPos);let i=s?v(t,e):null;i&&(e=i.nextPos);let c=i?v(t,e):null;c&&(e=c.nextPos);let l=d(t,e),h=l?p(l.value,a+1):"";l&&(e=l.nextPos);let f=d(t,e),y=f?f.value:"";f&&(e=f.nextPos);let m=v(t,e),C=m?m.value:"";m&&(e=m.nextPos),n+=I({ll:s?.value||"",ul:i?.value||"",prefix:c?.value||"",principal:h,lr:y,ur:C},a);continue}if(r==="twoletsymb"){let s=v(t,e);s&&(e=s.nextPos);let i=d(t,e);i&&(e=i.nextPos);let c=d(t,e);c&&(e=c.nextPos),n+=`<span class="twolet">(${p(i?.value||"",a+1)}<span class="twolet-second">${p(c?.value||"",a+1)}</span>)</span>`;continue}if(r==="angl"||r==="actuarialangle"){let s=d(t,e);s&&(e=s.nextPos),n+=`<span class="angl${H(s?.value||"")}">${p(s?.value||"",a+1)}</span>`;continue}if(r==="angln"||r==="anglr"||r==="anglk"){let s=r.slice(-1);n+=`<span class="angl${H(s)}">${s}</span>`;continue}if(r==="overanglebracket"||r==="group"){let s=d(t,e);s&&(e=s.nextPos),n+=`<span class="roof${H(s?.value||"")}"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span>${p(s?.value||"",a+1)}</span>`;continue}if(r==="bar"){let s=d(t,e);s&&(e=s.nextPos);let i=s?.value||"",c=i.replace(/[{}]/g,"").trim();c.length===1?n+=`<span class="accent-wrap"><span class="accent-bar${D(c)}"></span>${p(i,a+1)}</span>`:n+=`<span class="overline${H(i)}">${p(i,a+1)}</span>`;continue}if(r==="tilde"){let s=d(t,e);s&&(e=s.nextPos);let i=s?.value||"",c=i.replace(/[{}]/g,"").trim();n+=`<span class="accent-wrap"><span class="accent-tilde${D(c)}"></span>${p(i,a+1)}</span>`;continue}if(r==="joint"||r==="overline"){let s=d(t,e);s&&(e=s.nextPos),n+=`<span class="overline${H(s?.value||"")}">${p(s?.value||"",a+1)}</span>`;continue}if(r==="nthtop"||r==="nthbottom"){e=z(t,e).nextPos;let i=v(t,e);i&&(e=i.nextPos);let c=d(t,e);c&&(e=c.nextPos);let l=d(t,e);l&&(e=l.nextPos);let h=`<span class="preced-num">${p(c?.value||"",a+1)}</span>`,f=`<span>${p(l?.value||"",a+1)}</span>`;n+=r==="nthtop"?`<span class="preced-wrap">${h}${f}</span>`:`<span class="preced-wrap">${f}${h}</span>`;continue}let w={first:"1",second:"2",third:"3"},b=r.match(/^(first|second|third)(top|bottom)$/);if(b){let s=d(t,e);s&&(e=s.nextPos);let i=`<span class="preced-num">${w[b[1]]}</span>`,c=`<span>${p(s?.value||"",a+1)}</span>`;n+=b[2]==="top"?`<span class="preced-wrap">${i}${c}</span>`:`<span class="preced-wrap">${c}${i}</span>`;continue}let u=r.match(/^(i{1,3})top$/);if(u){e=z(t,e).nextPos;let i=d(t,e);i&&(e=i.nextPos);let c=`<span class="preced-num">${u[1].length}</span>`,l=`<span>${p(i?.value||"",a+1)}</span>`;n+=`<span class="preced-wrap">${c}${l}</span>`;continue}if(r==="term"||r==="pureendow"||r==="endow"){let s=d(t,e);s&&(e=s.nextPos);let i=d(t,e);i&&(e=i.nextPos);let c=p(s?.value||"",a+1),l=p(i?.value||"",a+1);r==="term"&&(n+=`<span class="preced-wrap"><span class="preced-num">1</span><span>${c}</span></span>:<span class="angl">${l}</span>`),r==="pureendow"&&(n+=`${c}:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">${l}</span></span>`),r==="endow"&&(n+=`${c}:<span class="angl">${l}</span>`);continue}if(r==="termxn"){n+='<span class="preced-wrap"><span class="preced-num">1</span><span>x</span></span>:<span class="angl">n</span>';continue}if(r==="pureendowxn"){n+='x:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">n</span></span>';continue}if(r==="endowxn"){n+='x:<span class="angl">n</span>';continue}let x={lx:{sym:"\u2113",type:"other"},Lx:{sym:"\u2112",type:"other"},dx:{sym:"d",type:"other"},Dx:{sym:"\u{1D49F}",type:"other"},px:{sym:"p",type:"other"},qx:{sym:"q",type:"other"},Ax:{sym:"A",type:"ins"},Bx:{sym:"B",type:"ins"},Ex:{sym:"E",type:"ins"},ax:{sym:"a",type:"ann"},sx:{sym:"s",type:"ann"},aringx:{sym:"a",accent:"ring",type:"other"},eringx:{sym:"e",accent:"ring",type:"other"},Px:{sym:"P",type:"other"},Vx:{sym:"V",type:"other"},Wx:{sym:"W",type:"other"}};if(x[r]){let s=x[r],{stars:i,nextPos:c}=z(t,e);e=c;let l=s.accent||"";s.type==="ins"&&i==="*"&&(l="bar"),s.type==="ann"&&(i==="*"&&(l="bar"),i==="**"&&(l="due"));let h=v(t,e);h&&(e=h.nextPos);let f=h?v(t,e):null;f&&(e=f.nextPos);let y=d(t,e);y&&(e=y.nextPos);let m=v(t,e);m&&(e=m.nextPos),n+=I({ll:h?.value||"",ul:f?.value||"",principal:s.sym,lr:y?.value||"",ur:m?.value||"",accent:l,accentCap:D(s.sym)!==""},a);continue}let g={IA:{first:"I",second:"A",type:"ins"},IbA:{first:"I",second:"A",type:"ins",firstAccent:"bar"},ImA:{first:"I",second:"A",type:"ins",firstSup:"(m)"},DA:{first:"D",second:"A",type:"ins"},DbA:{first:"D",second:"A",type:"ins",firstAccent:"bar"},DmA:{first:"D",second:"A",type:"ins",firstSup:"(m)"},Ia:{first:"I",second:"a",type:"ann",tight:!0},Is:{first:"I",second:"s",type:"ann",tight:!0},Da:{first:"D",second:"a",type:"ann",tight:!0},Ds:{first:"D",second:"s",type:"ann",tight:!0}};if(g[r]){let s=g[r],{stars:i,nextPos:c}=z(t,e);e=c;let l="";s.type==="ins"&&i==="*"&&(l="bar"),s.type==="ann"&&(i==="*"&&(l="bar"),i==="**"&&(l="due"));let h=v(t,e);h&&(e=h.nextPos);let f=h?v(t,e):null;f&&(e=f.nextPos);let y=d(t,e);y&&(e=y.nextPos);let m=v(t,e);m&&(e=m.nextPos);let C=s.second;l==="bar"&&(C=`<span class="accent-wrap"><span class="accent-bar${D(s.second)}"></span>${s.second}</span>`),l==="due"&&(C=`<span class="accent-wrap"><span class="accent-due"></span>${s.second}</span>`);let R=s.first;s.firstAccent==="bar"?R=`<span class="accent-wrap"><span class="accent-bar${D(s.first)}"></span>${s.first}</span>`:s.firstSup&&(R=`${s.first}<span class="twolet-sup">${s.firstSup}</span>`);let q=s.tight?" tight":"",G=`<span class="twolet">(${R}<span class="twolet-second${q}">${C}</span>)</span>`;n+=I({ll:h?.value||"",ul:f?.value||"",principal:G,lr:y?.value||"",ur:m?.value||""},a);continue}let T={premium:"P",reserve:"V",paidup:"W"};if(T[r]){let s=T[r],{stars:i,nextPos:c}=z(t,e);e=c;let l=i==="*"?"bar":"",h=v(t,e);h&&(e=h.nextPos);let f=h?v(t,e):null;f&&(e=f.nextPos);let y=d(t,e);y&&(e=y.nextPos);let m=v(t,e);m&&(e=m.nextPos),n+=I({prefix:s,ll:h?.value||"",ul:f?.value||"",principal:p(y?.value||"",a+1),lr:"",ur:m?.value||"",accent:l,accentCap:!0},a);continue}if(r==="pkg"){let s=d(t,e);s&&(e=s.nextPos),n+=`<span class="pkg">${p(s?.value||"",a+1)}</span>`;continue}if(r==="infty"){n+="&infin;";continue}n+=N(`\\${r}`,`Unsupported macro \\${r}`)}return n}function $(t){return p(t,0)}var M=new Map,Z;function F(t,a,n){try{Z||=document.createElement("canvas");let e=Z.getContext("2d");if(!e)return null;e.font=t;let o=e.measureText(a).actualBoundingBoxAscent;return!Number.isFinite(o)||o<=0?null:o/n}catch{return null}}function E(t){try{let a=getComputedStyle(t),n=parseFloat(a.fontSize);if(!Number.isFinite(n)||n<=0)return;let e=`${a.fontStyle} ${a.fontWeight} ${a.fontSize} ${a.fontFamily}`,o=M.get(e);o||(o={xh:F(e,"x",n),cap:F(e,"H",n),asc:F(e,"k",n)},M.set(e,o)),o.xh&&t.style.setProperty("--act-xh",`${o.xh.toFixed(4)}em`),o.cap&&t.style.setProperty("--act-cap",`${o.cap.toFixed(4)}em`),o.asc&&t.style.setProperty("--act-asc",`${o.asc.toFixed(4)}em`)}catch{}}var ee=typeof HTMLElement>"u"?class{}:HTMLElement,P=class extends ee{constructor(){if(super(),typeof this.attachShadow=="function"){let a=this.attachShadow({mode:"open"});S&&(a.adoptedStyleSheets=[S])}}connectedCallback(){E(this),this.render(),globalThis.document?.fonts?.ready?.then(()=>{M.clear(),E(this)})}attributeChangedCallback(){this.render()}},O=class extends P{render(){this.shadowRoot.innerHTML='<span class="angl"><slot></slot></span>'}},X=class extends P{render(){this.shadowRoot.innerHTML='<span class="roof"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span><slot></slot></span>'}},j=class extends P{static get observedAttributes(){return["pos","num"]}render(){let a=this.getAttribute("pos")||"top",e=`<span class="preced-num">${A(this.getAttribute("num")||"")}</span>`;this.shadowRoot.innerHTML=a==="bottom"?`<span class="preced-wrap"><slot></slot>${e}</span>`:`<span class="preced-wrap">${e}<slot></slot></span>`}},_=class extends P{static get observedAttributes(){return["first","second","accent"]}render(){let a=A(this.getAttribute("first")||"I"),n=A(this.getAttribute("second")||"A"),e=this.getAttribute("accent")||"",o=n;e==="bar"&&(o=`<span class="accent-wrap"><span class="accent-bar${W(n)}"></span>${n}</span>`),e==="due"&&(o=`<span class="accent-wrap"><span class="accent-due"></span>${n}</span>`),this.shadowRoot.innerHTML=`<span class="twolet">(${a}<span class="twolet-second">${o}</span>)</span>`}},te=["\u2113","\u2112","\u{1D49F}"],se=t=>te.includes(t)?" life-script":"",W=t=>/^[A-Z]$/.test(t)?" cap":"",L=class extends P{static get observedAttributes(){return["principal","ul","ll","ur","lr","accent","prefix"]}getConfig(){return{principal:this.getAttribute("principal")||"",ul:this.getAttribute("ul")||"",ll:this.getAttribute("ll")||"",ur:this.getAttribute("ur")||"",lr:this.getAttribute("lr")||"",accent:this.getAttribute("accent")||"",prefix:this.getAttribute("prefix")||""}}render(){let{principal:a,ul:n,ll:e,ur:o,lr:r,accent:w,prefix:b}=this.getConfig(),u="";w==="due"?u='<span class="accent-due"></span>':w==="bar"?u=`<span class="accent-bar${W(b||a)}"></span>`:w==="tilde"?u=`<span class="accent-tilde${W(b||a)}"></span>`:w==="ring"&&(u='<span class="accent-ring"></span>');let x=`<span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul">${$(n)}</span><span class="script ll" part="ll">${$(e)}</span></span><span class="principal${se(a)}" part="principal"><span class="accent-wrap">${b?"":u}${$(a)}</span></span><span class="scripts right"><span class="script ur" part="ur">${$(o)}</span><span class="script lr" part="lr">${$(r)}</span></span></span>`,g=w?`<span class="accent-wrap">${u}${$(b)}</span>`:$(b);this.shadowRoot.innerHTML=b?`<span class="prefix-wrap"><span class="prefix-cell">${g}</span>(${x})</span>`:x}},B=class extends L{static get observedAttributes(){return["x","n","t","m","top","ur","due","continuous","paidup","ring","prefix"]}getConfig(){let a=this.constructor.symbol||"",n=this.constructor.accent||"",e=this.getAttribute("x")||"",o=this.getAttribute("n")||"",r=this.getAttribute("t")||"",w=this.getAttribute("m")||"",b=this.getAttribute("top")||"",u=this.getAttribute("ur")||"",x=this.getAttribute("prefix")||"",g=n;this.hasAttribute("due")&&(g="due"),this.hasAttribute("continuous")&&(g="bar"),this.hasAttribute("paidup")&&(g="tilde"),this.hasAttribute("ring")&&(g="ring");let T=o?`${e?":":""}\\angl{${o}}`:"";return{principal:a,ul:b,ll:r||w,ur:u,lr:`${e}${T}`,accent:g,prefix:x}}};function k(t,a=""){let n=class extends B{};return n.symbol=t,n.accent=a,n}var V=class extends P{connectedCallback(){E(this),document.fonts?.ready?.then(()=>{M.clear(),E(this)}),this.render(),this._observer||(this._observer=new MutationObserver(()=>this.render()),this._observer.observe(this,{childList:!0,characterData:!0,subtree:!0}))}disconnectedCallback(){this._observer?.disconnect()}render(){this.shadowRoot.innerHTML=$(this.textContent.trim())}},ae={"act-angl":O,"act-roof":X,"act-preced":j,"act-twolet":_,"act-symb":L,"act-ax":k("A"),"act-annuity":k("a"),"act-sx":k("s"),"act-ex":k("E"),"act-px":k("p"),"act-qx":k("q"),"act-lx":k("\u2113"),"act-dx":k("d"),"act-vx":k("V"),"act-wx":k("W"),"act-math":V};if(typeof customElements<"u")for(let[t,a]of Object.entries(ae))customElements.get(t)||customElements.define(t,a);export{O as ActAngl,V as ActMath,j as ActPreced,X as ActRoof,B as ActShorthand,L as ActSymb,_ as ActTwoLet,$ as renderTex};
