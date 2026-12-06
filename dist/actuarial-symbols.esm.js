var H=new CSSStyleSheet;H.replaceSync(`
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

  /* Actuarial Angle (\\angl): the bar sits on the cap line and the right
     stroke runs a little past the enclosed symbol's baseline, the way
     actuarialangle draws it. The box keeps the enclosed baseline, so the
     stroke below it has to be added on. */
  .angl {
    position: relative;
    display: inline-block;
    box-sizing: border-box;
    height: 0.37em;
    line-height: 0.37em;
    vertical-align: baseline;
    border-top: var(--act-stroke) solid currentColor;
    border-right: var(--act-stroke) solid currentColor;
    padding: 0 0.14em 0 0.04em;
    margin-left: 0.04em;
  }

  /* Joint status roof (\\overanglebracket / \\group) */
  .roof {
    display: inline-block;
    box-sizing: border-box;
    height: 0.69em;
    line-height: 0.69em;
    vertical-align: baseline;
    border-top: var(--act-stroke) solid currentColor;
    border-left: var(--act-stroke) solid currentColor;
    border-right: var(--act-stroke) solid currentColor;
    padding: 0 0.08em;
  }

  /* Joint overline (\\joint) */
  .overline {
    display: inline-block;
    box-sizing: border-box;
    height: 0.69em;
    line-height: 0.69em;
    vertical-align: baseline;
    border-top: var(--act-stroke) solid currentColor;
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
     of resting on it. */
  .preced-wrap:has(.angl) > .preced-num:first-child { bottom: calc(100% - 0.13em); }

  /* Top accents (continuous bar, paid-up tilde, ring). Each glyph has its own
     ink height, so each one is offset to land just above the cap line. */
  .accent-wrap {
    position: relative;
    display: inline-block;
  }
  .accent-mark {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    font-size: 0.85em;
    line-height: 1;
    pointer-events: none;
  }
  .accent-tilde { bottom: 0.47em; }
  .accent-ring {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    bottom: 0.28em;
    font-size: 0.78em;
    line-height: 1;
    pointer-events: none;
  }
  .accent-bar {
    position: absolute;
    left: 0.02em;
    right: 0.02em;
    bottom: 0.89em;
    border-top: var(--act-stroke) solid currentColor;
    pointer-events: none;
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
`);function k(t){return String(t??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}var O=200;function b(t,a){for(;a<t.length&&/\s/.test(t[a]);)a++;if(t[a]!=="{")return null;let n=0,e=a+1;for(let o=a;o<t.length;o++)if(t[o]==="{")n++;else if(t[o]==="}"&&(n--,n===0))return{value:t.slice(e,o),nextPos:o+1};return{value:t.slice(e),nextPos:t.length}}function m(t,a){let n=a;for(;n<t.length&&/\s/.test(t[n]);)n++;if(t[n]!=="[")return null;let e=0,o=n+1;for(let s=n;s<t.length;s++)if(t[s]==="[")e++;else if(t[s]==="]"&&(e--,e===0))return{value:t.slice(o,s),nextPos:s+1};return null}function M(t,a){return t.startsWith("**",a)?{stars:"**",nextPos:a+2}:t[a]==="*"?{stars:"*",nextPos:a+1}:{stars:"",nextPos:a}}var j=["\u2113","\u2112","\u{1D49F}"],X=t=>j.includes(t)?" life-script":"";function T({prefix:t="",ul:a="",ll:n="",principal:e="",ur:o="",lr:s="",accent:x=""},h){let p="";x==="due"?p='<span class="accent-due"></span>':x==="bar"?p='<span class="accent-bar"></span>':x==="tilde"?p='<span class="accent-mark accent-tilde">&tilde;</span>':x==="ring"&&(p='<span class="accent-ring">&deg;</span>');let y=`<span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul">${d(a,h+1)}</span><span class="script ll" part="ll">${d(n,h+1)}</span></span><span class="principal${X(e)}" part="principal"><span class="accent-wrap">${t?"":p}${e}</span></span><span class="scripts right"><span class="script ur" part="ur">${d(o,h+1)}</span><span class="script lr" part="lr">${d(s,h+1)}</span></span></span>`;return t?`<span class="prefix-wrap"><span class="prefix-char">${p?`<span class="accent-wrap">${p}${d(t,h+1)}</span>`:d(t,h+1)}</span>(${y})</span>`:y}function d(t,a){if(!t)return"";if(a>O)return k(t);let n="",e=0;for(;e<t.length;){if(t[e]!=="\\"){t[e]!=="{"&&t[e]!=="}"&&(n+=k(t[e])),e++;continue}let o=t.slice(e+1).match(/^[a-zA-Z]+/);if(!o){n+=k(t[e]),e++;continue}let s=o[0];if(e+=1+s.length,s==="actsymb"){let r=m(t,e);r&&(e=r.nextPos);let i=r?m(t,e):null;i&&(e=i.nextPos);let c=i?m(t,e):null;c&&(e=c.nextPos);let l=b(t,e),u=l?d(l.value,a+1):"";l&&(e=l.nextPos);let f=b(t,e),v=f?f.value:"";f&&(e=f.nextPos);let g=m(t,e),C=g?g.value:"";g&&(e=g.nextPos),n+=T({ll:r?.value||"",ul:i?.value||"",prefix:c?.value||"",principal:u,lr:v,ur:C},a);continue}if(s==="twoletsymb"){let r=m(t,e);r&&(e=r.nextPos);let i=b(t,e);i&&(e=i.nextPos);let c=b(t,e);c&&(e=c.nextPos),n+=`<span class="twolet">(${d(i?.value||"",a+1)}<span class="twolet-second">${d(c?.value||"",a+1)}</span>)</span>`;continue}if(s==="angl"||s==="actuarialangle"){let r=b(t,e);r&&(e=r.nextPos),n+=`<span class="angl">${d(r?.value||"",a+1)}</span>`;continue}if(s==="angln"||s==="anglr"||s==="anglk"){n+=`<span class="angl">${s.slice(-1)}</span>`;continue}if(s==="overanglebracket"||s==="group"){let r=b(t,e);r&&(e=r.nextPos),n+=`<span class="roof">${d(r?.value||"",a+1)}</span>`;continue}if(s==="joint"||s==="overline"||s==="bar"){let r=b(t,e);r&&(e=r.nextPos),n+=`<span class="overline">${d(r?.value||"",a+1)}</span>`;continue}if(s==="nthtop"||s==="nthbottom"){let r=m(t,e);r&&(e=r.nextPos);let i=b(t,e);i&&(e=i.nextPos);let c=b(t,e);c&&(e=c.nextPos);let l=`<span class="preced-num">${d(i?.value||"",a+1)}</span>`,u=`<span>${d(c?.value||"",a+1)}</span>`;n+=s==="nthtop"?`<span class="preced-wrap">${l}${u}</span>`:`<span class="preced-wrap">${u}${l}</span>`;continue}let x={first:"1",second:"2",third:"3"},h=s.match(/^(first|second|third)(top|bottom)$/);if(h){let r=b(t,e);r&&(e=r.nextPos);let i=`<span class="preced-num">${x[h[1]]}</span>`,c=`<span>${d(r?.value||"",a+1)}</span>`;n+=h[2]==="top"?`<span class="preced-wrap">${i}${c}</span>`:`<span class="preced-wrap">${c}${i}</span>`;continue}if(s==="term"||s==="pureendow"||s==="endow"){let r=b(t,e);r&&(e=r.nextPos);let i=b(t,e);i&&(e=i.nextPos);let c=d(r?.value||"",a+1),l=d(i?.value||"",a+1);s==="term"&&(n+=`<span class="preced-wrap"><span class="preced-num">1</span><span>${c}</span></span>:<span class="angl">${l}</span>`),s==="pureendow"&&(n+=`${c}:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">${l}</span></span>`),s==="endow"&&(n+=`${c}:<span class="angl">${l}</span>`);continue}if(s==="termxn"){n+='<span class="preced-wrap"><span class="preced-num">1</span><span>x</span></span>:<span class="angl">n</span>';continue}if(s==="pureendowxn"){n+='x:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">n</span></span>';continue}if(s==="endowxn"){n+='x:<span class="angl">n</span>';continue}let p={lx:{sym:"\u2113",type:"other"},Lx:{sym:"\u2112",type:"other"},dx:{sym:"d",type:"other"},Dx:{sym:"\u{1D49F}",type:"other"},px:{sym:"p",type:"other"},qx:{sym:"q",type:"other"},Ax:{sym:"A",type:"ins"},Ex:{sym:"E",type:"ins"},ax:{sym:"a",type:"ann"},sx:{sym:"s",type:"ann"},aringx:{sym:"a",accent:"ring",type:"other"},eringx:{sym:"e",accent:"ring",type:"other"},Px:{sym:"P",type:"other"},Vx:{sym:"V",type:"other"},Wx:{sym:"W",type:"other"}};if(p[s]){let r=p[s],{stars:i,nextPos:c}=M(t,e);e=c;let l=r.accent||"";r.type==="ins"&&i==="*"&&(l="bar"),r.type==="ann"&&(i==="*"&&(l="bar"),i==="**"&&(l="due"));let u=m(t,e);u&&(e=u.nextPos);let f=u?m(t,e):null;f&&(e=f.nextPos);let v=b(t,e);v&&(e=v.nextPos);let g=m(t,e);g&&(e=g.nextPos),n+=T({ll:u?.value||"",ul:f?.value||"",principal:r.sym,lr:v?.value||"",ur:g?.value||"",accent:l},a);continue}let y={IA:{first:"I",second:"A",type:"ins"},DA:{first:"D",second:"A",type:"ins"},Ia:{first:"I",second:"a",type:"ann"},Is:{first:"I",second:"s",type:"ann"},Da:{first:"D",second:"a",type:"ann"},Ds:{first:"D",second:"s",type:"ann"}};if(y[s]){let r=y[s],{stars:i,nextPos:c}=M(t,e);e=c;let l="";r.type==="ins"&&i==="*"&&(l="bar"),r.type==="ann"&&(i==="*"&&(l="bar"),i==="**"&&(l="due"));let u=m(t,e);u&&(e=u.nextPos);let f=u?m(t,e):null;f&&(e=f.nextPos);let v=b(t,e);v&&(e=v.nextPos);let g=m(t,e);g&&(e=g.nextPos);let C=r.second;l==="bar"&&(C=`<span class="accent-wrap"><span class="accent-bar"></span>${r.second}</span>`),l==="due"&&(C=`<span class="accent-wrap"><span class="accent-due"></span>${r.second}</span>`);let R=`<span class="twolet">(${r.first}<span class="twolet-second">${C}</span>)</span>`;n+=T({ll:u?.value||"",ul:f?.value||"",principal:R,lr:v?.value||"",ur:g?.value||""},a);continue}let A={premium:"P",reserve:"V",paidup:"W"};if(A[s]){let r=A[s],{stars:i,nextPos:c}=M(t,e);e=c;let l=i==="*"?"bar":"",u=m(t,e);u&&(e=u.nextPos);let f=u?m(t,e):null;f&&(e=f.nextPos);let v=b(t,e);v&&(e=v.nextPos);let g=m(t,e);g&&(e=g.nextPos),n+=T({prefix:r,ll:u?.value||"",ul:f?.value||"",principal:d(v?.value||"",a+1),lr:"",ur:g?.value||"",accent:l},a);continue}if(s==="infty"){n+="&infin;";continue}n+=k("\\"+s)}return n}function $(t){return d(t,0)}var P=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}).adoptedStyleSheets=[H]}connectedCallback(){this.render()}attributeChangedCallback(){this.render()}},D=class extends P{render(){this.shadowRoot.innerHTML='<span class="angl"><slot></slot></span>'}},L=class extends P{render(){this.shadowRoot.innerHTML='<span class="roof"><slot></slot></span>'}},z=class extends P{static get observedAttributes(){return["pos","num"]}render(){let a=this.getAttribute("pos")||"top",e=`<span class="preced-num">${k(this.getAttribute("num")||"")}</span>`;this.shadowRoot.innerHTML=a==="bottom"?`<span class="preced-wrap"><slot></slot>${e}</span>`:`<span class="preced-wrap">${e}<slot></slot></span>`}},E=class extends P{static get observedAttributes(){return["first","second","accent"]}render(){let a=k(this.getAttribute("first")||"I"),n=k(this.getAttribute("second")||"A"),e=this.getAttribute("accent")||"",o=n;e==="bar"&&(o=`<span class="accent-wrap"><span class="accent-bar"></span>${n}</span>`),e==="due"&&(o=`<span class="accent-wrap"><span class="accent-due"></span>${n}</span>`),this.shadowRoot.innerHTML=`<span class="twolet">(${a}<span class="twolet-second">${o}</span>)</span>`}},_=["\u2113","\u2112","\u{1D49F}"],V=t=>_.includes(t)?" life-script":"",S=class extends P{static get observedAttributes(){return["principal","ul","ll","ur","lr","accent","prefix"]}getConfig(){return{principal:this.getAttribute("principal")||"",ul:this.getAttribute("ul")||"",ll:this.getAttribute("ll")||"",ur:this.getAttribute("ur")||"",lr:this.getAttribute("lr")||"",accent:this.getAttribute("accent")||"",prefix:this.getAttribute("prefix")||""}}render(){let{principal:a,ul:n,ll:e,ur:o,lr:s,accent:x,prefix:h}=this.getConfig(),p="";x==="due"?p='<span class="accent-due"></span>':x==="bar"?p='<span class="accent-bar"></span>':x==="tilde"?p='<span class="accent-mark accent-tilde">&tilde;</span>':x==="ring"&&(p='<span class="accent-ring">&deg;</span>');let y=`<span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul">${$(n)}</span><span class="script ll" part="ll">${$(e)}</span></span><span class="principal${V(a)}" part="principal"><span class="accent-wrap">${h?"":p}${$(a)}</span></span><span class="scripts right"><span class="script ur" part="ur">${$(o)}</span><span class="script lr" part="lr">${$(s)}</span></span></span>`,A=x?`<span class="accent-wrap">${p}${$(h)}</span>`:$(h);this.shadowRoot.innerHTML=h?`<span class="prefix-wrap"><span class="prefix-char">${A}</span>(${y})</span>`:y}};function w(t,a=""){return class extends S{static get observedAttributes(){return["x","n","t","m","top","ur","due","continuous","paidup","ring","prefix"]}getConfig(){let n=this.getAttribute("x")||"",e=this.getAttribute("n")||"",o=this.getAttribute("t")||"",s=this.getAttribute("m")||"",x=this.getAttribute("top")||"",h=this.getAttribute("ur")||"",p=this.getAttribute("prefix")||"",y=a;this.hasAttribute("due")&&(y="due"),this.hasAttribute("continuous")&&(y="bar"),this.hasAttribute("paidup")&&(y="tilde"),this.hasAttribute("ring")&&(y="ring");let A=e?`${n?":":""}\\angl{${e}}`:"";return{principal:t,ul:x,ll:o||s,ur:h,lr:`${n}${A}`,accent:y,prefix:p}}}}var I=class extends P{connectedCallback(){this.render(),this._observer||(this._observer=new MutationObserver(()=>this.render()),this._observer.observe(this,{childList:!0,characterData:!0,subtree:!0}))}disconnectedCallback(){this._observer?.disconnect()}render(){this.shadowRoot.innerHTML=$(this.textContent.trim())}},W={"act-angl":D,"act-roof":L,"act-preced":z,"act-twolet":E,"act-symb":S,"act-ax":w("A"),"act-annuity":w("a"),"act-sx":w("s"),"act-ex":w("E"),"act-px":w("p"),"act-qx":w("q"),"act-lx":w("\u2113"),"act-dx":w("d"),"act-vx":w("V"),"act-wx":w("W"),"act-math":I};for(let[t,a]of Object.entries(W))customElements.get(t)||customElements.define(t,a);export{D as ActAngl,I as ActMath,z as ActPreced,L as ActRoof,S as ActSymb,E as ActTwoLet,$ as renderTex};
