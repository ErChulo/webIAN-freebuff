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
    --act-row-offset: 0.36em;
    --act-stroke: max(1px, 0.065em);
    --act-twolet-kern: -0.07em;
  }

  /* 4-corner script grid (actsymb) */
  .grid {
    display: inline-grid;
    grid-template-columns: auto auto auto;
    grid-template-rows: var(--act-row-offset) auto var(--act-row-offset);
    align-items: baseline;
  }

  .principal {
    grid-column: 2;
    grid-row: 1 / 4;
    align-self: baseline;
    padding: 0 var(--act-script-gap);
  }

  .script {
    font-size: var(--act-script-scale);
    line-height: 1;
  }

  .ul { grid-column: 1; grid-row: 1; text-align: right; align-self: end; }
  .ll { grid-column: 1; grid-row: 3; text-align: right; align-self: start; }
  .ur { grid-column: 3; grid-row: 1; text-align: left;  align-self: end; }
  .lr { grid-column: 3; grid-row: 3; text-align: left;  align-self: start; }

  /* Extended actsymb prefix for premium, \reserve, paidup */
  .prefix-wrap {
    display: inline-flex;
    align-items: baseline;
  }
  .prefix-char {
    margin-right: 0.03em;
  }

  /* Two-letter symbols 	woletsymb e.g. (IA), (DA) */
  .twolet {
    display: inline-flex;
    align-items: baseline;
  }
  .twolet-second {
    margin-left: var(--act-twolet-kern);
  }

  /* Actuarial Angle (angl) */
  .angl {
    display: inline-block;
    border-top: var(--act-stroke) solid currentColor;
    border-right: var(--act-stroke) solid currentColor;
    padding: 0.08em 0.14em 0 0.05em;
    margin-left: 0.04em;
    line-height: 0.92;
  }

  /* Joint status roof (overanglebracket / group) */
  .roof {
    display: inline-block;
    border-top: var(--act-stroke) solid currentColor;
    border-left: var(--act-stroke) solid currentColor;
    border-right: var(--act-stroke) solid currentColor;
    padding: 0.08em 0.08em 0 0.08em;
    line-height: 0.92;
  }

  /* Joint overline (joint) */
  .overline {
    display: inline-block;
    border-top: var(--act-stroke) solid currentColor;
    padding-top: 0.06em;
    line-height: 0.94;
  }

  /* Precedence Stacking (
thtop / 
thbottom) */
  .preced-wrap {
    display: inline-flex;
    flex-direction: column;
    align-items: center;
    vertical-align: baseline;
    line-height: 0.85;
  }
  .preced-num {
    font-size: 0.72em;
    line-height: 0.9;
  }

  /* Top accents (due \xA8, continuous \xAF, paid-up ~, ring \xB0) */
  .accent-wrap {
    position: relative;
    display: inline-block;
  }
  .accent-mark {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    bottom: 0.72em;
    font-size: 0.85em;
    line-height: 1;
    pointer-events: none;
  }
  .accent-ring {
    position: absolute;
    left: 50%;
    transform: translateX(-50%);
    bottom: 0.74em;
    font-size: 0.78em;
    line-height: 1;
    pointer-events: none;
  }
  .accent-bar {
    position: absolute;
    left: 0.02em;
    right: 0.02em;
    bottom: 0.78em;
    border-top: var(--act-stroke) solid currentColor;
    pointer-events: none;
  }
`);function P(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}function g(e,n){for(;n<e.length&&/\s/.test(e[n]);)n++;if(e[n]!=="{")return null;let t=0,o=n+1;for(let s=n;s<e.length;s++)if(e[s]==="{")t++;else if(e[s]==="}"&&(t--,t===0))return{value:e.slice(o,s),nextPos:s+1};return{value:e.slice(o),nextPos:e.length}}function m(e,n){let t=n;for(;t<e.length&&/\s/.test(e[t]);)t++;if(e[t]!=="[")return null;let o=0,s=t+1;for(let h=t;h<e.length;h++)if(e[h]==="[")o++;else if(e[h]==="]"&&(o--,o===0))return{value:e.slice(s,h),nextPos:h+1};return null}function S(e,n){return e.startsWith("**",n)?{stars:"**",nextPos:n+2}:e[n]==="*"?{stars:"*",nextPos:n+1}:{stars:"",nextPos:n}}function k({prefix:e="",ul:n="",ll:t="",principal:o="",ur:s="",lr:h="",accent:f=""}){let x="";f==="due"?x='<span class="accent-mark">&uml;</span>':f==="bar"?x='<span class="accent-bar"></span>':f==="tilde"?x='<span class="accent-mark">&tilde;</span>':f==="ring"&&(x='<span class="accent-ring">&deg;</span>');let b=`
    <span class="grid" part="grid">
      <span class="script ul" part="ul">${i(n)}</span>
      <span class="script ll" part="ll">${i(t)}</span>
      <span class="principal" part="principal">
        <span class="accent-wrap">${x}${o}</span>
      </span>
      <span class="script ur" part="ur">${i(s)}</span>
      <span class="script lr" part="lr">${i(h)}</span>
    </span>
  `;return e?`<span class="prefix-wrap"><span class="prefix-char">${i(e)}</span>(${b})</span>`:b}function i(e){if(!e)return"";let n="",t=0;for(;t<e.length;){if(e[t]!=="\\"){e[t]!=="{"&&e[t]!=="}"&&(n+=P(e[t])),t++;continue}let o=e.slice(t+1).match(/^[a-zA-Z]+/);if(!o){n+=P(e[t]),t++;continue}let s=o[0];if(t+=1+s.length,s==="actsymb"){let a=m(e,t);a&&(t=a.nextPos);let r=a?m(e,t):null;r&&(t=r.nextPos);let c=r?m(e,t):null;c&&(t=c.nextPos);let l=g(e,t),p=l?i(l.value):"";l&&(t=l.nextPos);let u=g(e,t),v=u?u.value:"";u&&(t=u.nextPos);let d=m(e,t),A=d?d.value:"";d&&(t=d.nextPos),n+=k({ll:a?.value||"",ul:r?.value||"",prefix:c?.value||"",principal:p,lr:v,ur:A});continue}if(s==="twoletsymb"){let a=m(e,t);a&&(t=a.nextPos);let r=g(e,t);r&&(t=r.nextPos);let c=g(e,t);c&&(t=c.nextPos),n+=`<span class="twolet">(${i(r?.value||"")}<span class="twolet-second">${i(c?.value||"")}</span>)</span>`;continue}if(s==="angl"||s==="actuarialangle"){let a=g(e,t);a&&(t=a.nextPos),n+=`<span class="angl">${i(a?.value||"")}</span>`;continue}if(s==="angln"||s==="anglr"||s==="anglk"){n+=`<span class="angl">${s.slice(-1)}</span>`;continue}if(s==="overanglebracket"||s==="group"){let a=g(e,t);a&&(t=a.nextPos),n+=`<span class="roof">${i(a?.value||"")}</span>`;continue}if(s==="joint"||s==="overline"||s==="bar"){let a=g(e,t);a&&(t=a.nextPos),n+=`<span class="overline">${i(a?.value||"")}</span>`;continue}if(s==="nthtop"||s==="nthbottom"){let a=m(e,t);a&&(t=a.nextPos);let r=g(e,t);r&&(t=r.nextPos);let c=g(e,t);c&&(t=c.nextPos);let l=`<span class="preced-num">${i(r?.value||"")}</span>`,p=`<span>${i(c?.value||"")}</span>`;n+=s==="nthtop"?`<span class="preced-wrap">${l}${p}</span>`:`<span class="preced-wrap">${p}${l}</span>`;continue}let h={first:"1",second:"2",third:"3"},f=s.match(/^(first|second|third)(top|bottom)$/);if(f){let a=g(e,t);a&&(t=a.nextPos);let r=`<span class="preced-num">${h[f[1]]}</span>`,c=`<span>${i(a?.value||"")}</span>`;n+=f[2]==="top"?`<span class="preced-wrap">${r}${c}</span>`:`<span class="preced-wrap">${c}${r}</span>`;continue}if(s==="term"||s==="pureendow"||s==="endow"){let a=g(e,t);a&&(t=a.nextPos);let r=g(e,t);r&&(t=r.nextPos);let c=i(a?.value||""),l=i(r?.value||"");s==="term"&&(n+=`<span class="preced-wrap"><span class="preced-num">1</span><span>${c}</span></span>:<span class="angl">${l}</span>`),s==="pureendow"&&(n+=`${c}:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">${l}</span></span>`),s==="endow"&&(n+=`${c}:<span class="angl">${l}</span>`);continue}if(s==="termxn"){n+='<span class="preced-wrap"><span class="preced-num">1</span><span>x</span></span>:<span class="angl">n</span>';continue}if(s==="pureendowxn"){n+='x:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">n</span></span>';continue}if(s==="endowxn"){n+='x:<span class="angl">n</span>';continue}let x={lx:{sym:"l",type:"other"},Lx:{sym:"L",type:"other"},dx:{sym:"d",type:"other"},Dx:{sym:"D",type:"other"},px:{sym:"p",type:"other"},qx:{sym:"q",type:"other"},Ax:{sym:"A",type:"ins"},Ex:{sym:"E",type:"ins"},ax:{sym:"a",type:"ann"},sx:{sym:"s",type:"ann"},aringx:{sym:"a",accent:"ring",type:"other"},eringx:{sym:"e",accent:"ring",type:"other"},Px:{sym:"P",type:"other"},Vx:{sym:"V",type:"other"},Wx:{sym:"W",type:"other"}};if(x[s]){let a=x[s],{stars:r,nextPos:c}=S(e,t);t=c;let l=a.accent||"";a.type==="ins"&&r==="*"&&(l="bar"),a.type==="ann"&&(r==="*"&&(l="bar"),r==="**"&&(l="due"));let p=m(e,t);p&&(t=p.nextPos);let u=p?m(e,t):null;u&&(t=u.nextPos);let v=g(e,t);v&&(t=v.nextPos);let d=m(e,t);d&&(t=d.nextPos),n+=k({ll:p?.value||"",ul:u?.value||"",principal:a.sym,lr:v?.value||"",ur:d?.value||"",accent:l});continue}let b={IA:{first:"I",second:"A",type:"ins"},DA:{first:"D",second:"A",type:"ins"},Ia:{first:"I",second:"a",type:"ann"},Is:{first:"I",second:"s",type:"ann"},Da:{first:"D",second:"a",type:"ann"},Ds:{first:"D",second:"s",type:"ann"}};if(b[s]){let a=b[s],{stars:r,nextPos:c}=S(e,t);t=c;let l="";a.type==="ins"&&r==="*"&&(l="bar"),a.type==="ann"&&(r==="*"&&(l="bar"),r==="**"&&(l="due"));let p=m(e,t);p&&(t=p.nextPos);let u=p?m(e,t):null;u&&(t=u.nextPos);let v=g(e,t);v&&(t=v.nextPos);let d=m(e,t);d&&(t=d.nextPos);let A=a.second;l==="bar"&&(A=`<span class="accent-wrap"><span class="accent-bar"></span>${a.second}</span>`),l==="due"&&(A=`<span class="accent-wrap"><span class="accent-mark">&uml;</span>${a.second}</span>`);let O=`<span class="twolet">(${a.first}<span class="twolet-second">${A}</span>)</span>`;n+=k({ll:p?.value||"",ul:u?.value||"",principal:O,lr:v?.value||"",ur:d?.value||""});continue}let w={premium:"P",reserve:"V",paidup:"W"};if(w[s]){let a=w[s],{stars:r,nextPos:c}=S(e,t);t=c;let l=r==="*"?"bar":"",p=m(e,t);p&&(t=p.nextPos);let u=p?m(e,t):null;u&&(t=u.nextPos);let v=g(e,t);v&&(t=v.nextPos);let d=m(e,t);d&&(t=d.nextPos),n+=k({prefix:a,ll:p?.value||"",ul:u?.value||"",principal:i(v?.value||""),lr:"",ur:d?.value||"",accent:l});continue}if(s==="infty"){n+="&infin;";continue}n+=P("\\"+s)}return n}var $=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}).adoptedStyleSheets=[H]}connectedCallback(){this.render()}attributeChangedCallback(){this.render()}},L=class extends ${render(){this.shadowRoot.innerHTML='<span class="angl"><slot></slot></span>'}},M=class extends ${render(){this.shadowRoot.innerHTML='<span class="roof"><slot></slot></span>'}},D=class extends ${static get observedAttributes(){return["pos","num"]}render(){let n=this.getAttribute("pos")||"top",o=`<span class="preced-num">${P(this.getAttribute("num")||"")}</span>`;this.shadowRoot.innerHTML=n==="bottom"?`<span class="preced-wrap"><slot></slot>${o}</span>`:`<span class="preced-wrap">${o}<slot></slot></span>`}},T=class extends ${static get observedAttributes(){return["first","second","accent"]}render(){let n=P(this.getAttribute("first")||"I"),t=P(this.getAttribute("second")||"A"),o=this.getAttribute("accent")||"",s=t;o==="bar"&&(s=`<span class="accent-wrap"><span class="accent-bar"></span>${t}</span>`),o==="due"&&(s=`<span class="accent-wrap"><span class="accent-mark">&uml;</span>${t}</span>`),this.shadowRoot.innerHTML=`<span class="twolet">(${n}<span class="twolet-second">${s}</span>)</span>`}},C=class extends ${static get observedAttributes(){return["principal","ul","ll","ur","lr","accent","prefix"]}getConfig(){return{principal:this.getAttribute("principal")||"",ul:this.getAttribute("ul")||"",ll:this.getAttribute("ll")||"",ur:this.getAttribute("ur")||"",lr:this.getAttribute("lr")||"",accent:this.getAttribute("accent")||"",prefix:this.getAttribute("prefix")||""}}render(){let{principal:n,ul:t,ll:o,ur:s,lr:h,accent:f,prefix:x}=this.getConfig(),b="";f==="due"?b='<span class="accent-mark">&uml;</span>':f==="bar"?b='<span class="accent-bar"></span>':f==="tilde"?b='<span class="accent-mark">&tilde;</span>':f==="ring"&&(b='<span class="accent-ring">&deg;</span>');let w=`
      <span class="grid" part="grid">
        <span class="script ul" part="ul">${i(t)}</span>
        <span class="script ll" part="ll">${i(o)}</span>
        <span class="principal" part="principal">
          <span class="accent-wrap">${b}${i(n)}</span>
        </span>
        <span class="script ur" part="ur">${i(s)}</span>
        <span class="script lr" part="lr">${i(h)}</span>
      </span>
    `;this.shadowRoot.innerHTML=x?`<span class="prefix-wrap"><span class="prefix-char">${i(x)}</span>(${w})</span>`:w}};function y(e,n=""){return class extends C{static get observedAttributes(){return["x","n","t","m","top","ur","due","continuous","paidup","ring","prefix"]}getConfig(){let t=this.getAttribute("x")||"",o=this.getAttribute("n")||"",s=this.getAttribute("t")||"",h=this.getAttribute("m")||"",f=this.getAttribute("top")||"",x=this.getAttribute("ur")||"",b=this.getAttribute("prefix")||"",w=n;this.hasAttribute("due")&&(w="due"),this.hasAttribute("continuous")&&(w="bar"),this.hasAttribute("paidup")&&(w="tilde"),this.hasAttribute("ring")&&(w="ring");let a=o?`${t?":":""}\\angl{${o}}`:"";return{principal:e,ul:f,ll:s||h,ur:x,lr:`${t}${a}`,accent:w,prefix:b}}}}var I=class extends ${connectedCallback(){this.render(),this._observer||(this._observer=new MutationObserver(()=>this.render()),this._observer.observe(this,{childList:!0,characterData:!0,subtree:!0}))}disconnectedCallback(){this._observer?.disconnect()}render(){this.shadowRoot.innerHTML=i(this.textContent.trim())}},E={"act-angl":L,"act-roof":M,"act-preced":D,"act-twolet":T,"act-symb":C,"act-ax":y("A"),"act-annuity":y("a"),"act-sx":y("s"),"act-ex":y("E"),"act-px":y("p"),"act-qx":y("q"),"act-lx":y("l"),"act-dx":y("d"),"act-vx":y("V"),"act-wx":y("W"),"act-math":I};for(let[e,n]of Object.entries(E))customElements.get(e)||customElements.define(e,n);export{L as ActAngl,I as ActMath,D as ActPreced,M as ActRoof,C as ActSymb,T as ActTwoLet,i as renderTex};
