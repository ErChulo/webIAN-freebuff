var L=new CSSStyleSheet;L.replaceSync(`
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
  .prefix-char {
    margin-right: 0.03em;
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
  .twolet-sup {
    font-size: calc(var(--act-script-scale) * 1em);
    vertical-align: calc(var(--act-script-rise) * 1em);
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
  /* The right stroke hangs from the rule down to 0.155em below the enclosed
     baseline, as actuarialangle's vrule does; the box ends on that baseline. */
  .angl::after {
    content: "";
    position: absolute;
    top: 0;
    right: 0;
    width: var(--act-stroke);
    height: calc(100% + 0.155em);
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
  /* A joint status fills its box edge to edge in a text face, unlike the
     narrow math italic x, so the roof is given room to carry its legs outside
     the letters instead of through them. */
  .roof { padding: 0 0.18em; }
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
    left: 0.3ex;
    transform: rotate(20.6deg);
  }
  .roof-leg-r {
    right: 0.3ex;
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
  .preced-num {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    font-size: 0.72em;
    line-height: 1;
    white-space: nowrap;
  }
  /* A stacked number hangs from the edge of the status line box, and the top
     of that box is a full font ascent above the cap, so the number floats well
     clear of the letter. Tuck it back down until its baseline sits just above
     the status x-height, where actuarialsymbol sets \\firsttop. */
  .preced-wrap > .preced-num:first-child { bottom: calc(100% - 0.34em); }
  .preced-wrap > .preced-num:last-child { top: 100%; }
  /* Over an actuarial angle the index clears the bracket's top rule instead
     of resting on it. The rule now hangs off the x-height, a overbarkern
     higher than the box top used to be, so the number is lowered by the same
     amount to keep its clearance. */
  .preced-wrap:has(.angl) > .preced-num:first-child { bottom: calc(100% - 0.22em); }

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
  .accent-tilde.cap { vertical-align: calc(var(--act-cap) + 0.125em); }
  .accent-tilde::before {
    content: "~";
    position: absolute;
    left: 0;
    bottom: -0.409em;
    font-size: 0.85em;
    line-height: 1;
    transform: translateX(-50%);
  }
  .accent-ring {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    bottom: 0.28em;
    font-size: 0.78em;
    line-height: 1;
    pointer-events: none;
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
  .accent-bar.cap { vertical-align: calc(var(--act-cap) + 0.095em); }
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
  .life-script {
    font-family: "Latin Modern Math", "STIX Two Math", "Cambria Math",
      "DejaVu Math TeX Gyre", "Noto Sans Symbols 2", "DejaVu Sans", serif;
    font-style: normal;
  }
`);function A(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}var G=100;function _(t,s){return`<span class="err" title="${A(s)}">${A(t)}</span>`}function m(t,s){for(;s<t.length&&/\s/.test(t[s]);)s++;if(t[s]!=="{")return null;let a=0,e=s+1;if(t.indexOf("}",s+1)===-1)return{value:t.slice(e),nextPos:t.length};for(let o=s;o<t.length;o++)if(t[o]==="{")a++;else if(t[o]==="}"&&(a--,a===0))return{value:t.slice(e,o),nextPos:o+1};return{value:t.slice(e),nextPos:t.length}}function x(t,s){let a=s;for(;a<t.length&&/\s/.test(t[a]);)a++;if(t[a]!=="[")return null;let e=0,o=a+1;if(t.indexOf("]",a+1)===-1)return null;for(let r=a;r<t.length;r++)if(t[r]==="[")e++;else if(t[r]==="]"&&(e--,e===0))return{value:t.slice(o,r),nextPos:r+1};return null}function C(t,s){return t.startsWith("**",s)?{stars:"**",nextPos:s+2}:t[s]==="*"?{stars:"*",nextPos:s+1}:{stars:"",nextPos:s}}var J=["\u2113","\u2112","\u{1D49F}"],U=t=>J.includes(t)?" life-script":"",E=t=>/^[A-Z]$/.test(t)?" cap":"",V=t=>/[A-Z]/.test(t.slice(0,120).replace(/\\[a-zA-Z]+/g,""))?" cap":"";function S({prefix:t="",ul:s="",ll:a="",principal:e="",ur:o="",lr:r="",accent:v="",accentCap:b=!1},d){let h="";v==="due"?h='<span class="accent-due"></span>':v==="bar"?h=`<span class="accent-bar${b?" cap":""}"></span>`:v==="tilde"?h=`<span class="accent-tilde${b?" cap":""}"></span>`:v==="ring"&&(h='<span class="accent-ring">&deg;</span>');let k=`<span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul">${p(s,d+1)}</span><span class="script ll" part="ll">${p(a,d+1)}</span></span><span class="principal${U(e)}" part="principal"><span class="accent-wrap">${t?"":h}${e}</span></span><span class="scripts right"><span class="script ur" part="ur">${p(o,d+1)}</span><span class="script lr" part="lr">${p(r,d+1)}</span></span></span>`;return t?`<span class="prefix-wrap"><span class="prefix-char">${h?`<span class="accent-wrap">${h}${p(t,d+1)}</span>`:p(t,d+1)}</span>(${k})</span>`:k}function p(t,s){if(!t)return"";if(s>G)return _(t,"Nesting too deep");let a="",e=0;for(;e<t.length;){if(t[e]!=="\\"){t[e]!=="{"&&t[e]!=="}"&&(a+=A(t[e])),e++;continue}let o=t.slice(e+1).match(/^[a-zA-Z]+/);if(!o){a+=A(t[e]),e++;continue}let r=o[0];if(e+=1+r.length,r==="actsymb"){let n=x(t,e);n&&(e=n.nextPos);let i=n?x(t,e):null;i&&(e=i.nextPos);let l=i?x(t,e):null;l&&(e=l.nextPos);let c=m(t,e),f=c?p(c.value,s+1):"";c&&(e=c.nextPos);let u=m(t,e),w=u?u.value:"";u&&(e=u.nextPos);let g=x(t,e),T=g?g.value:"";g&&(e=g.nextPos),a+=S({ll:n?.value||"",ul:i?.value||"",prefix:l?.value||"",principal:f,lr:w,ur:T},s);continue}if(r==="twoletsymb"){let n=x(t,e);n&&(e=n.nextPos);let i=m(t,e);i&&(e=i.nextPos);let l=m(t,e);l&&(e=l.nextPos),a+=`<span class="twolet">(${p(i?.value||"",s+1)}<span class="twolet-second">${p(l?.value||"",s+1)}</span>)</span>`;continue}if(r==="angl"||r==="actuarialangle"){let n=m(t,e);n&&(e=n.nextPos),a+=`<span class="angl">${p(n?.value||"",s+1)}</span>`;continue}if(r==="angln"||r==="anglr"||r==="anglk"){a+=`<span class="angl">${r.slice(-1)}</span>`;continue}if(r==="overanglebracket"||r==="group"){let n=m(t,e);n&&(e=n.nextPos),a+=`<span class="roof${V(n?.value||"")}"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span>${p(n?.value||"",s+1)}</span>`;continue}if(r==="joint"||r==="overline"||r==="bar"){let n=m(t,e);n&&(e=n.nextPos),a+=`<span class="overline${V(n?.value||"")}">${p(n?.value||"",s+1)}</span>`;continue}if(r==="nthtop"||r==="nthbottom"){e=C(t,e).nextPos;let i=x(t,e);i&&(e=i.nextPos);let l=m(t,e);l&&(e=l.nextPos);let c=m(t,e);c&&(e=c.nextPos);let f=`<span class="preced-num">${p(l?.value||"",s+1)}</span>`,u=`<span>${p(c?.value||"",s+1)}</span>`;a+=r==="nthtop"?`<span class="preced-wrap">${f}${u}</span>`:`<span class="preced-wrap">${u}${f}</span>`;continue}let v={first:"1",second:"2",third:"3"},b=r.match(/^(first|second|third)(top|bottom)$/);if(b){let n=m(t,e);n&&(e=n.nextPos);let i=`<span class="preced-num">${v[b[1]]}</span>`,l=`<span>${p(n?.value||"",s+1)}</span>`;a+=b[2]==="top"?`<span class="preced-wrap">${i}${l}</span>`:`<span class="preced-wrap">${l}${i}</span>`;continue}let d=r.match(/^(i{1,3})top$/);if(d){e=C(t,e).nextPos;let i=m(t,e);i&&(e=i.nextPos);let l=`<span class="preced-num">${d[1].length}</span>`,c=`<span>${p(i?.value||"",s+1)}</span>`;a+=`<span class="preced-wrap">${l}${c}</span>`;continue}if(r==="term"||r==="pureendow"||r==="endow"){let n=m(t,e);n&&(e=n.nextPos);let i=m(t,e);i&&(e=i.nextPos);let l=p(n?.value||"",s+1),c=p(i?.value||"",s+1);r==="term"&&(a+=`<span class="preced-wrap"><span class="preced-num">1</span><span>${l}</span></span>:<span class="angl">${c}</span>`),r==="pureendow"&&(a+=`${l}:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">${c}</span></span>`),r==="endow"&&(a+=`${l}:<span class="angl">${c}</span>`);continue}if(r==="termxn"){a+='<span class="preced-wrap"><span class="preced-num">1</span><span>x</span></span>:<span class="angl">n</span>';continue}if(r==="pureendowxn"){a+='x:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">n</span></span>';continue}if(r==="endowxn"){a+='x:<span class="angl">n</span>';continue}let h={lx:{sym:"\u2113",type:"other"},Lx:{sym:"\u2112",type:"other"},dx:{sym:"d",type:"other"},Dx:{sym:"\u{1D49F}",type:"other"},px:{sym:"p",type:"other"},qx:{sym:"q",type:"other"},Ax:{sym:"A",type:"ins"},Bx:{sym:"B",type:"ins"},Ex:{sym:"E",type:"ins"},ax:{sym:"a",type:"ann"},sx:{sym:"s",type:"ann"},aringx:{sym:"a",accent:"ring",type:"other"},eringx:{sym:"e",accent:"ring",type:"other"},Px:{sym:"P",type:"other"},Vx:{sym:"V",type:"other"},Wx:{sym:"W",type:"other"}};if(h[r]){let n=h[r],{stars:i,nextPos:l}=C(t,e);e=l;let c=n.accent||"";n.type==="ins"&&i==="*"&&(c="bar"),n.type==="ann"&&(i==="*"&&(c="bar"),i==="**"&&(c="due"));let f=x(t,e);f&&(e=f.nextPos);let u=f?x(t,e):null;u&&(e=u.nextPos);let w=m(t,e);w&&(e=w.nextPos);let g=x(t,e);g&&(e=g.nextPos),a+=S({ll:f?.value||"",ul:u?.value||"",principal:n.sym,lr:w?.value||"",ur:g?.value||"",accent:c,accentCap:E(n.sym)!==""},s);continue}let k={IA:{first:"I",second:"A",type:"ins"},IbA:{first:"I",second:"A",type:"ins",firstAccent:"bar"},ImA:{first:"I",second:"A",type:"ins",firstSup:"(m)"},DA:{first:"D",second:"A",type:"ins"},DbA:{first:"D",second:"A",type:"ins",firstAccent:"bar"},DmA:{first:"D",second:"A",type:"ins",firstSup:"(m)"},Ia:{first:"I",second:"a",type:"ann",tight:!0},Is:{first:"I",second:"s",type:"ann",tight:!0},Da:{first:"D",second:"a",type:"ann",tight:!0},Ds:{first:"D",second:"s",type:"ann",tight:!0}};if(k[r]){let n=k[r],{stars:i,nextPos:l}=C(t,e);e=l;let c="";n.type==="ins"&&i==="*"&&(c="bar"),n.type==="ann"&&(i==="*"&&(c="bar"),i==="**"&&(c="due"));let f=x(t,e);f&&(e=f.nextPos);let u=f?x(t,e):null;u&&(e=u.nextPos);let w=m(t,e);w&&(e=w.nextPos);let g=x(t,e);g&&(e=g.nextPos);let T=n.second;c==="bar"&&(T=`<span class="accent-wrap"><span class="accent-bar${E(n.second)}"></span>${n.second}</span>`),c==="due"&&(T=`<span class="accent-wrap"><span class="accent-due"></span>${n.second}</span>`);let M=n.first;n.firstAccent==="bar"?M=`<span class="accent-wrap"><span class="accent-bar${E(n.first)}"></span>${n.first}</span>`:n.firstSup&&(M=`${n.first}<span class="twolet-sup">${n.firstSup}</span>`);let q=n.tight?" tight":"",N=`<span class="twolet">(${M}<span class="twolet-second${q}">${T}</span>)</span>`;a+=S({ll:f?.value||"",ul:u?.value||"",principal:N,lr:w?.value||"",ur:g?.value||""},s);continue}let I={premium:"P",reserve:"V",paidup:"W"};if(I[r]){let n=I[r],{stars:i,nextPos:l}=C(t,e);e=l;let c=i==="*"?"bar":"",f=x(t,e);f&&(e=f.nextPos);let u=f?x(t,e):null;u&&(e=u.nextPos);let w=m(t,e);w&&(e=w.nextPos);let g=x(t,e);g&&(e=g.nextPos),a+=S({prefix:n,ll:f?.value||"",ul:u?.value||"",principal:p(w?.value||"",s+1),lr:"",ur:g?.value||"",accent:c,accentCap:!0},s);continue}if(r==="infty"){a+="&infin;";continue}a+=_(`\\${r}`,`Unsupported macro \\${r}`)}return a}function $(t){return p(t,0)}var z=new Map,B;function Z(t,s,a){try{B||=document.createElement("canvas");let e=B.getContext("2d");if(!e)return null;e.font=t;let o=e.measureText(s).actualBoundingBoxAscent;return!Number.isFinite(o)||o<=0?null:o/a}catch{return null}}function D(t){try{let s=getComputedStyle(t),a=parseFloat(s.fontSize);if(!Number.isFinite(a)||a<=0)return;let e=`${s.fontStyle} ${s.fontWeight} ${s.fontSize} ${s.fontFamily}`,o=z.get(e);o||(o={xh:Z(e,"x",a),cap:Z(e,"H",a)},z.set(e,o)),o.xh&&t.style.setProperty("--act-xh",`${o.xh.toFixed(4)}em`),o.cap&&t.style.setProperty("--act-cap",`${o.cap.toFixed(4)}em`)}catch{}}var P=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}).adoptedStyleSheets=[L]}connectedCallback(){D(this),this.render(),document.fonts?.ready?.then(()=>{z.clear(),D(this)})}attributeChangedCallback(){this.render()}},O=class extends P{render(){this.shadowRoot.innerHTML='<span class="angl"><slot></slot></span>'}},R=class extends P{render(){this.shadowRoot.innerHTML='<span class="roof"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span><slot></slot></span>'}},j=class extends P{static get observedAttributes(){return["pos","num"]}render(){let s=this.getAttribute("pos")||"top",e=`<span class="preced-num">${A(this.getAttribute("num")||"")}</span>`;this.shadowRoot.innerHTML=s==="bottom"?`<span class="preced-wrap"><slot></slot>${e}</span>`:`<span class="preced-wrap">${e}<slot></slot></span>`}},F=class extends P{static get observedAttributes(){return["first","second","accent"]}render(){let s=A(this.getAttribute("first")||"I"),a=A(this.getAttribute("second")||"A"),e=this.getAttribute("accent")||"",o=a;e==="bar"&&(o=`<span class="accent-wrap"><span class="accent-bar${X(a)}"></span>${a}</span>`),e==="due"&&(o=`<span class="accent-wrap"><span class="accent-due"></span>${a}</span>`),this.shadowRoot.innerHTML=`<span class="twolet">(${s}<span class="twolet-second">${o}</span>)</span>`}},K=["\u2113","\u2112","\u{1D49F}"],Q=t=>K.includes(t)?" life-script":"",X=t=>/^[A-Z]$/.test(t)?" cap":"",H=class extends P{static get observedAttributes(){return["principal","ul","ll","ur","lr","accent","prefix"]}getConfig(){return{principal:this.getAttribute("principal")||"",ul:this.getAttribute("ul")||"",ll:this.getAttribute("ll")||"",ur:this.getAttribute("ur")||"",lr:this.getAttribute("lr")||"",accent:this.getAttribute("accent")||"",prefix:this.getAttribute("prefix")||""}}render(){let{principal:s,ul:a,ll:e,ur:o,lr:r,accent:v,prefix:b}=this.getConfig(),d="";v==="due"?d='<span class="accent-due"></span>':v==="bar"?d=`<span class="accent-bar${X(b||s)}"></span>`:v==="tilde"?d=`<span class="accent-tilde${X(b||s)}"></span>`:v==="ring"&&(d='<span class="accent-ring">&deg;</span>');let h=`<span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul">${$(a)}</span><span class="script ll" part="ll">${$(e)}</span></span><span class="principal${Q(s)}" part="principal"><span class="accent-wrap">${b?"":d}${$(s)}</span></span><span class="scripts right"><span class="script ur" part="ur">${$(o)}</span><span class="script lr" part="lr">${$(r)}</span></span></span>`,k=v?`<span class="accent-wrap">${d}${$(b)}</span>`:$(b);this.shadowRoot.innerHTML=b?`<span class="prefix-wrap"><span class="prefix-char">${k}</span>(${h})</span>`:h}};function y(t,s=""){return class extends H{static get observedAttributes(){return["x","n","t","m","top","ur","due","continuous","paidup","ring","prefix"]}getConfig(){let a=this.getAttribute("x")||"",e=this.getAttribute("n")||"",o=this.getAttribute("t")||"",r=this.getAttribute("m")||"",v=this.getAttribute("top")||"",b=this.getAttribute("ur")||"",d=this.getAttribute("prefix")||"",h=s;this.hasAttribute("due")&&(h="due"),this.hasAttribute("continuous")&&(h="bar"),this.hasAttribute("paidup")&&(h="tilde"),this.hasAttribute("ring")&&(h="ring");let k=e?`${a?":":""}\\angl{${e}}`:"";return{principal:t,ul:v,ll:o||r,ur:b,lr:`${a}${k}`,accent:h,prefix:d}}}}var W=class extends P{connectedCallback(){D(this),document.fonts?.ready?.then(()=>{z.clear(),D(this)}),this.render(),this._observer||(this._observer=new MutationObserver(()=>this.render()),this._observer.observe(this,{childList:!0,characterData:!0,subtree:!0}))}disconnectedCallback(){this._observer?.disconnect()}render(){this.shadowRoot.innerHTML=$(this.textContent.trim())}},Y={"act-angl":O,"act-roof":R,"act-preced":j,"act-twolet":F,"act-symb":H,"act-ax":y("A"),"act-annuity":y("a"),"act-sx":y("s"),"act-ex":y("E"),"act-px":y("p"),"act-qx":y("q"),"act-lx":y("\u2113"),"act-dx":y("d"),"act-vx":y("V"),"act-wx":y("W"),"act-math":W};for(let[t,s]of Object.entries(Y))customElements.get(t)||customElements.define(t,s);export{O as ActAngl,W as ActMath,j as ActPreced,R as ActRoof,H as ActSymb,F as ActTwoLet,$ as renderTex};
