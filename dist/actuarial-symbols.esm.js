var S=new CSSStyleSheet;S.replaceSync(`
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
    height: calc(1ex + 0.12em + var(--act-stroke));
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
    vertical-align: calc(1ex + 0.12em + var(--act-stroke));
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
     ascent: the zero-size marker is raised by 1ex plus that gap, and the
     content's own line boxes are zero-height so nothing else lifts the top of
     the box above the marker. */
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
    vertical-align: calc(1ex + 0.12em + var(--act-stroke));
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
    vertical-align: calc(0.72em + 0.12em + var(--act-stroke));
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
    vertical-align: calc(1ex + 0.145em);
    pointer-events: none;
  }
  .accent-tilde.cap { vertical-align: calc(0.72em + 0.125em); }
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
    vertical-align: calc(1ex + 0.115em);
    pointer-events: none;
  }
  .accent-bar.cap { vertical-align: calc(0.72em + 0.095em); }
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
    vertical-align: calc(1ex + 0.09em);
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
  .life-script {
    font-family: "Latin Modern Math", "STIX Two Math", "Cambria Math",
      "DejaVu Math TeX Gyre", "Noto Sans Symbols 2", "DejaVu Sans", serif;
    font-style: normal;
  }
`);function A(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}var _=200;function m(t,n){for(;n<t.length&&/\s/.test(t[n]);)n++;if(t[n]!=="{")return null;let r=0,e=n+1;for(let c=n;c<t.length;c++)if(t[c]==="{")r++;else if(t[c]==="}"&&(r--,r===0))return{value:t.slice(e,c),nextPos:c+1};return{value:t.slice(e),nextPos:t.length}}function x(t,n){let r=n;for(;r<t.length&&/\s/.test(t[r]);)r++;if(t[r]!=="[")return null;let e=0,c=r+1;for(let a=r;a<t.length;a++)if(t[a]==="[")e++;else if(t[a]==="]"&&(e--,e===0))return{value:t.slice(c,a),nextPos:a+1};return null}function H(t,n){return t.startsWith("**",n)?{stars:"**",nextPos:n+2}:t[n]==="*"?{stars:"*",nextPos:n+1}:{stars:"",nextPos:n}}var V=["\u2113","\u2112","\u{1D49F}"],W=t=>V.includes(t)?" life-script":"",j=t=>/^[A-Z]$/.test(t)?" cap":"",O=t=>/[A-Z]/.test(t.slice(0,120).replace(/\\[a-zA-Z]+/g,""))?" cap":"";function C({prefix:t="",ul:n="",ll:r="",principal:e="",ur:c="",lr:a="",accent:v="",accentCap:b=!1},u){let p="";v==="due"?p='<span class="accent-due"></span>':v==="bar"?p=`<span class="accent-bar${b?" cap":""}"></span>`:v==="tilde"?p=`<span class="accent-tilde${b?" cap":""}"></span>`:v==="ring"&&(p='<span class="accent-ring">&deg;</span>');let k=`<span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul">${f(n,u+1)}</span><span class="script ll" part="ll">${f(r,u+1)}</span></span><span class="principal${W(e)}" part="principal"><span class="accent-wrap">${t?"":p}${e}</span></span><span class="scripts right"><span class="script ur" part="ur">${f(c,u+1)}</span><span class="script lr" part="lr">${f(a,u+1)}</span></span></span>`;return t?`<span class="prefix-wrap"><span class="prefix-char">${p?`<span class="accent-wrap">${p}${f(t,u+1)}</span>`:f(t,u+1)}</span>(${k})</span>`:k}function f(t,n){if(!t)return"";if(n>_)return A(t);let r="",e=0;for(;e<t.length;){if(t[e]!=="\\"){t[e]!=="{"&&t[e]!=="}"&&(r+=A(t[e])),e++;continue}let c=t.slice(e+1).match(/^[a-zA-Z]+/);if(!c){r+=A(t[e]),e++;continue}let a=c[0];if(e+=1+a.length,a==="actsymb"){let s=x(t,e);s&&(e=s.nextPos);let o=s?x(t,e):null;o&&(e=o.nextPos);let i=o?x(t,e):null;i&&(e=i.nextPos);let l=m(t,e),h=l?f(l.value,n+1):"";l&&(e=l.nextPos);let d=m(t,e),w=d?d.value:"";d&&(e=d.nextPos);let g=x(t,e),T=g?g.value:"";g&&(e=g.nextPos),r+=C({ll:s?.value||"",ul:o?.value||"",prefix:i?.value||"",principal:h,lr:w,ur:T},n);continue}if(a==="twoletsymb"){let s=x(t,e);s&&(e=s.nextPos);let o=m(t,e);o&&(e=o.nextPos);let i=m(t,e);i&&(e=i.nextPos),r+=`<span class="twolet">(${f(o?.value||"",n+1)}<span class="twolet-second">${f(i?.value||"",n+1)}</span>)</span>`;continue}if(a==="angl"||a==="actuarialangle"){let s=m(t,e);s&&(e=s.nextPos),r+=`<span class="angl">${f(s?.value||"",n+1)}</span>`;continue}if(a==="angln"||a==="anglr"||a==="anglk"){r+=`<span class="angl">${a.slice(-1)}</span>`;continue}if(a==="overanglebracket"||a==="group"){let s=m(t,e);s&&(e=s.nextPos),r+=`<span class="roof${O(s?.value||"")}"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span>${f(s?.value||"",n+1)}</span>`;continue}if(a==="joint"||a==="overline"||a==="bar"){let s=m(t,e);s&&(e=s.nextPos),r+=`<span class="overline${O(s?.value||"")}">${f(s?.value||"",n+1)}</span>`;continue}if(a==="nthtop"||a==="nthbottom"){let s=x(t,e);s&&(e=s.nextPos);let o=m(t,e);o&&(e=o.nextPos);let i=m(t,e);i&&(e=i.nextPos);let l=`<span class="preced-num">${f(o?.value||"",n+1)}</span>`,h=`<span>${f(i?.value||"",n+1)}</span>`;r+=a==="nthtop"?`<span class="preced-wrap">${l}${h}</span>`:`<span class="preced-wrap">${h}${l}</span>`;continue}let v={first:"1",second:"2",third:"3"},b=a.match(/^(first|second|third)(top|bottom)$/);if(b){let s=m(t,e);s&&(e=s.nextPos);let o=`<span class="preced-num">${v[b[1]]}</span>`,i=`<span>${f(s?.value||"",n+1)}</span>`;r+=b[2]==="top"?`<span class="preced-wrap">${o}${i}</span>`:`<span class="preced-wrap">${i}${o}</span>`;continue}if(a==="term"||a==="pureendow"||a==="endow"){let s=m(t,e);s&&(e=s.nextPos);let o=m(t,e);o&&(e=o.nextPos);let i=f(s?.value||"",n+1),l=f(o?.value||"",n+1);a==="term"&&(r+=`<span class="preced-wrap"><span class="preced-num">1</span><span>${i}</span></span>:<span class="angl">${l}</span>`),a==="pureendow"&&(r+=`${i}:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">${l}</span></span>`),a==="endow"&&(r+=`${i}:<span class="angl">${l}</span>`);continue}if(a==="termxn"){r+='<span class="preced-wrap"><span class="preced-num">1</span><span>x</span></span>:<span class="angl">n</span>';continue}if(a==="pureendowxn"){r+='x:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">n</span></span>';continue}if(a==="endowxn"){r+='x:<span class="angl">n</span>';continue}let u={lx:{sym:"\u2113",type:"other"},Lx:{sym:"\u2112",type:"other"},dx:{sym:"d",type:"other"},Dx:{sym:"\u{1D49F}",type:"other"},px:{sym:"p",type:"other"},qx:{sym:"q",type:"other"},Ax:{sym:"A",type:"ins"},Ex:{sym:"E",type:"ins"},ax:{sym:"a",type:"ann"},sx:{sym:"s",type:"ann"},aringx:{sym:"a",accent:"ring",type:"other"},eringx:{sym:"e",accent:"ring",type:"other"},Px:{sym:"P",type:"other"},Vx:{sym:"V",type:"other"},Wx:{sym:"W",type:"other"}};if(u[a]){let s=u[a],{stars:o,nextPos:i}=H(t,e);e=i;let l=s.accent||"";s.type==="ins"&&o==="*"&&(l="bar"),s.type==="ann"&&(o==="*"&&(l="bar"),o==="**"&&(l="due"));let h=x(t,e);h&&(e=h.nextPos);let d=h?x(t,e):null;d&&(e=d.nextPos);let w=m(t,e);w&&(e=w.nextPos);let g=x(t,e);g&&(e=g.nextPos),r+=C({ll:h?.value||"",ul:d?.value||"",principal:s.sym,lr:w?.value||"",ur:g?.value||"",accent:l,accentCap:j(s.sym)!==""},n);continue}let p={IA:{first:"I",second:"A",type:"ins"},DA:{first:"D",second:"A",type:"ins"},Ia:{first:"I",second:"a",type:"ann"},Is:{first:"I",second:"s",type:"ann"},Da:{first:"D",second:"a",type:"ann"},Ds:{first:"D",second:"s",type:"ann"}};if(p[a]){let s=p[a],{stars:o,nextPos:i}=H(t,e);e=i;let l="";s.type==="ins"&&o==="*"&&(l="bar"),s.type==="ann"&&(o==="*"&&(l="bar"),o==="**"&&(l="due"));let h=x(t,e);h&&(e=h.nextPos);let d=h?x(t,e):null;d&&(e=d.nextPos);let w=m(t,e);w&&(e=w.nextPos);let g=x(t,e);g&&(e=g.nextPos);let T=s.second;l==="bar"&&(T=`<span class="accent-wrap"><span class="accent-bar${j(s.second)}"></span>${s.second}</span>`),l==="due"&&(T=`<span class="accent-wrap"><span class="accent-due"></span>${s.second}</span>`);let X=`<span class="twolet">(${s.first}<span class="twolet-second">${T}</span>)</span>`;r+=C({ll:h?.value||"",ul:d?.value||"",principal:X,lr:w?.value||"",ur:g?.value||""},n);continue}let k={premium:"P",reserve:"V",paidup:"W"};if(k[a]){let s=k[a],{stars:o,nextPos:i}=H(t,e);e=i;let l=o==="*"?"bar":"",h=x(t,e);h&&(e=h.nextPos);let d=h?x(t,e):null;d&&(e=d.nextPos);let w=m(t,e);w&&(e=w.nextPos);let g=x(t,e);g&&(e=g.nextPos),r+=C({prefix:s,ll:h?.value||"",ul:d?.value||"",principal:f(w?.value||"",n+1),lr:"",ur:g?.value||"",accent:l,accentCap:!0},n);continue}if(a==="infty"){r+="&infin;";continue}r+=A("\\"+a)}return r}function $(t){return f(t,0)}var P=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}).adoptedStyleSheets=[S]}connectedCallback(){this.render()}attributeChangedCallback(){this.render()}},M=class extends P{render(){this.shadowRoot.innerHTML='<span class="angl"><slot></slot></span>'}},D=class extends P{render(){this.shadowRoot.innerHTML='<span class="roof"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span><slot></slot></span>'}},L=class extends P{static get observedAttributes(){return["pos","num"]}render(){let n=this.getAttribute("pos")||"top",e=`<span class="preced-num">${A(this.getAttribute("num")||"")}</span>`;this.shadowRoot.innerHTML=n==="bottom"?`<span class="preced-wrap"><slot></slot>${e}</span>`:`<span class="preced-wrap">${e}<slot></slot></span>`}},E=class extends P{static get observedAttributes(){return["first","second","accent"]}render(){let n=A(this.getAttribute("first")||"I"),r=A(this.getAttribute("second")||"A"),e=this.getAttribute("accent")||"",c=r;e==="bar"&&(c=`<span class="accent-wrap"><span class="accent-bar${I(r)}"></span>${r}</span>`),e==="due"&&(c=`<span class="accent-wrap"><span class="accent-due"></span>${r}</span>`),this.shadowRoot.innerHTML=`<span class="twolet">(${n}<span class="twolet-second">${c}</span>)</span>`}},Z=["\u2113","\u2112","\u{1D49F}"],q=t=>Z.includes(t)?" life-script":"",I=t=>/^[A-Z]$/.test(t)?" cap":"",z=class extends P{static get observedAttributes(){return["principal","ul","ll","ur","lr","accent","prefix"]}getConfig(){return{principal:this.getAttribute("principal")||"",ul:this.getAttribute("ul")||"",ll:this.getAttribute("ll")||"",ur:this.getAttribute("ur")||"",lr:this.getAttribute("lr")||"",accent:this.getAttribute("accent")||"",prefix:this.getAttribute("prefix")||""}}render(){let{principal:n,ul:r,ll:e,ur:c,lr:a,accent:v,prefix:b}=this.getConfig(),u="";v==="due"?u='<span class="accent-due"></span>':v==="bar"?u=`<span class="accent-bar${I(b||n)}"></span>`:v==="tilde"?u=`<span class="accent-tilde${I(b||n)}"></span>`:v==="ring"&&(u='<span class="accent-ring">&deg;</span>');let p=`<span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul">${$(r)}</span><span class="script ll" part="ll">${$(e)}</span></span><span class="principal${q(n)}" part="principal"><span class="accent-wrap">${b?"":u}${$(n)}</span></span><span class="scripts right"><span class="script ur" part="ur">${$(c)}</span><span class="script lr" part="lr">${$(a)}</span></span></span>`,k=v?`<span class="accent-wrap">${u}${$(b)}</span>`:$(b);this.shadowRoot.innerHTML=b?`<span class="prefix-wrap"><span class="prefix-char">${k}</span>(${p})</span>`:p}};function y(t,n=""){return class extends z{static get observedAttributes(){return["x","n","t","m","top","ur","due","continuous","paidup","ring","prefix"]}getConfig(){let r=this.getAttribute("x")||"",e=this.getAttribute("n")||"",c=this.getAttribute("t")||"",a=this.getAttribute("m")||"",v=this.getAttribute("top")||"",b=this.getAttribute("ur")||"",u=this.getAttribute("prefix")||"",p=n;this.hasAttribute("due")&&(p="due"),this.hasAttribute("continuous")&&(p="bar"),this.hasAttribute("paidup")&&(p="tilde"),this.hasAttribute("ring")&&(p="ring");let k=e?`${r?":":""}\\angl{${e}}`:"";return{principal:t,ul:v,ll:c||a,ur:b,lr:`${r}${k}`,accent:p,prefix:u}}}}var R=class extends P{connectedCallback(){this.render(),this._observer||(this._observer=new MutationObserver(()=>this.render()),this._observer.observe(this,{childList:!0,characterData:!0,subtree:!0}))}disconnectedCallback(){this._observer?.disconnect()}render(){this.shadowRoot.innerHTML=$(this.textContent.trim())}},F={"act-angl":M,"act-roof":D,"act-preced":L,"act-twolet":E,"act-symb":z,"act-ax":y("A"),"act-annuity":y("a"),"act-sx":y("s"),"act-ex":y("E"),"act-px":y("p"),"act-qx":y("q"),"act-lx":y("\u2113"),"act-dx":y("d"),"act-vx":y("V"),"act-wx":y("W"),"act-math":R};for(let[t,n]of Object.entries(F))customElements.get(t)||customElements.define(t,n);export{M as ActAngl,R as ActMath,L as ActPreced,D as ActRoof,z as ActSymb,E as ActTwoLet,$ as renderTex};
