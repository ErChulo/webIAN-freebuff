var M=new CSSStyleSheet;M.replaceSync(`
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
`);function $(e){return String(e??"").replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;")}var R=200;function m(e,a){for(;a<e.length&&/\s/.test(e[a]);)a++;if(e[a]!=="{")return null;let n=0,t=a+1;for(let o=a;o<e.length;o++)if(e[o]==="{")n++;else if(e[o]==="}"&&(n--,n===0))return{value:e.slice(t,o),nextPos:o+1};return{value:e.slice(t),nextPos:e.length}}function x(e,a){let n=a;for(;n<e.length&&/\s/.test(e[n]);)n++;if(e[n]!=="[")return null;let t=0,o=n+1;for(let s=n;s<e.length;s++)if(e[s]==="[")t++;else if(e[s]==="]"&&(t--,t===0))return{value:e.slice(o,s),nextPos:s+1};return null}function D(e,a){return e.startsWith("**",a)?{stars:"**",nextPos:a+2}:e[a]==="*"?{stars:"*",nextPos:a+1}:{stars:"",nextPos:a}}function C({prefix:e="",ul:a="",ll:n="",principal:t="",ur:o="",lr:s="",accent:v=""},h){let f="";v==="due"?f='<span class="accent-mark">&uml;</span>':v==="bar"?f='<span class="accent-bar"></span>':v==="tilde"?f='<span class="accent-mark">&tilde;</span>':v==="ring"&&(f='<span class="accent-ring">&deg;</span>');let b=`
    <span class="grid" part="grid">
      <span class="script ul" part="ul">${u(a,h+1)}</span>
      <span class="script ll" part="ll">${u(n,h+1)}</span>
      <span class="principal" part="principal">
        <span class="accent-wrap">${f}${t}</span>
      </span>
      <span class="script ur" part="ur">${u(o,h+1)}</span>
      <span class="script lr" part="lr">${u(s,h+1)}</span>
    </span>
  `;return e?`<span class="prefix-wrap"><span class="prefix-char">${u(e,h+1)}</span>(${b})</span>`:b}function u(e,a){if(!e)return"";if(a>R)return $(e);let n="",t=0;for(;t<e.length;){if(e[t]!=="\\"){e[t]!=="{"&&e[t]!=="}"&&(n+=$(e[t])),t++;continue}let o=e.slice(t+1).match(/^[a-zA-Z]+/);if(!o){n+=$(e[t]),t++;continue}let s=o[0];if(t+=1+s.length,s==="actsymb"){let r=x(e,t);r&&(t=r.nextPos);let i=r?x(e,t):null;i&&(t=i.nextPos);let c=i?x(e,t):null;c&&(t=c.nextPos);let l=m(e,t),p=l?u(l.value,a+1):"";l&&(t=l.nextPos);let d=m(e,t),w=d?d.value:"";d&&(t=d.nextPos);let g=x(e,t),k=g?g.value:"";g&&(t=g.nextPos),n+=C({ll:r?.value||"",ul:i?.value||"",prefix:c?.value||"",principal:p,lr:w,ur:k},a);continue}if(s==="twoletsymb"){let r=x(e,t);r&&(t=r.nextPos);let i=m(e,t);i&&(t=i.nextPos);let c=m(e,t);c&&(t=c.nextPos),n+=`<span class="twolet">(${u(i?.value||"",a+1)}<span class="twolet-second">${u(c?.value||"",a+1)}</span>)</span>`;continue}if(s==="angl"||s==="actuarialangle"){let r=m(e,t);r&&(t=r.nextPos),n+=`<span class="angl">${u(r?.value||"",a+1)}</span>`;continue}if(s==="angln"||s==="anglr"||s==="anglk"){n+=`<span class="angl">${s.slice(-1)}</span>`;continue}if(s==="overanglebracket"||s==="group"){let r=m(e,t);r&&(t=r.nextPos),n+=`<span class="roof">${u(r?.value||"",a+1)}</span>`;continue}if(s==="joint"||s==="overline"||s==="bar"){let r=m(e,t);r&&(t=r.nextPos),n+=`<span class="overline">${u(r?.value||"",a+1)}</span>`;continue}if(s==="nthtop"||s==="nthbottom"){let r=x(e,t);r&&(t=r.nextPos);let i=m(e,t);i&&(t=i.nextPos);let c=m(e,t);c&&(t=c.nextPos);let l=`<span class="preced-num">${u(i?.value||"",a+1)}</span>`,p=`<span>${u(c?.value||"",a+1)}</span>`;n+=s==="nthtop"?`<span class="preced-wrap">${l}${p}</span>`:`<span class="preced-wrap">${p}${l}</span>`;continue}let v={first:"1",second:"2",third:"3"},h=s.match(/^(first|second|third)(top|bottom)$/);if(h){let r=m(e,t);r&&(t=r.nextPos);let i=`<span class="preced-num">${v[h[1]]}</span>`,c=`<span>${u(r?.value||"",a+1)}</span>`;n+=h[2]==="top"?`<span class="preced-wrap">${i}${c}</span>`:`<span class="preced-wrap">${c}${i}</span>`;continue}if(s==="term"||s==="pureendow"||s==="endow"){let r=m(e,t);r&&(t=r.nextPos);let i=m(e,t);i&&(t=i.nextPos);let c=u(r?.value||"",a+1),l=u(i?.value||"",a+1);s==="term"&&(n+=`<span class="preced-wrap"><span class="preced-num">1</span><span>${c}</span></span>:<span class="angl">${l}</span>`),s==="pureendow"&&(n+=`${c}:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">${l}</span></span>`),s==="endow"&&(n+=`${c}:<span class="angl">${l}</span>`);continue}if(s==="termxn"){n+='<span class="preced-wrap"><span class="preced-num">1</span><span>x</span></span>:<span class="angl">n</span>';continue}if(s==="pureendowxn"){n+='x:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">n</span></span>';continue}if(s==="endowxn"){n+='x:<span class="angl">n</span>';continue}let f={lx:{sym:"l",type:"other"},Lx:{sym:"L",type:"other"},dx:{sym:"d",type:"other"},Dx:{sym:"D",type:"other"},px:{sym:"p",type:"other"},qx:{sym:"q",type:"other"},Ax:{sym:"A",type:"ins"},Ex:{sym:"E",type:"ins"},ax:{sym:"a",type:"ann"},sx:{sym:"s",type:"ann"},aringx:{sym:"a",accent:"ring",type:"other"},eringx:{sym:"e",accent:"ring",type:"other"},Px:{sym:"P",type:"other"},Vx:{sym:"V",type:"other"},Wx:{sym:"W",type:"other"}};if(f[s]){let r=f[s],{stars:i,nextPos:c}=D(e,t);t=c;let l=r.accent||"";r.type==="ins"&&i==="*"&&(l="bar"),r.type==="ann"&&(i==="*"&&(l="bar"),i==="**"&&(l="due"));let p=x(e,t);p&&(t=p.nextPos);let d=p?x(e,t):null;d&&(t=d.nextPos);let w=m(e,t);w&&(t=w.nextPos);let g=x(e,t);g&&(t=g.nextPos),n+=C({ll:p?.value||"",ul:d?.value||"",principal:r.sym,lr:w?.value||"",ur:g?.value||"",accent:l},a);continue}let b={IA:{first:"I",second:"A",type:"ins"},DA:{first:"D",second:"A",type:"ins"},Ia:{first:"I",second:"a",type:"ann"},Is:{first:"I",second:"s",type:"ann"},Da:{first:"D",second:"a",type:"ann"},Ds:{first:"D",second:"s",type:"ann"}};if(b[s]){let r=b[s],{stars:i,nextPos:c}=D(e,t);t=c;let l="";r.type==="ins"&&i==="*"&&(l="bar"),r.type==="ann"&&(i==="*"&&(l="bar"),i==="**"&&(l="due"));let p=x(e,t);p&&(t=p.nextPos);let d=p?x(e,t):null;d&&(t=d.nextPos);let w=m(e,t);w&&(t=w.nextPos);let g=x(e,t);g&&(t=g.nextPos);let k=r.second;l==="bar"&&(k=`<span class="accent-wrap"><span class="accent-bar"></span>${r.second}</span>`),l==="due"&&(k=`<span class="accent-wrap"><span class="accent-mark">&uml;</span>${r.second}</span>`);let z=`<span class="twolet">(${r.first}<span class="twolet-second">${k}</span>)</span>`;n+=C({ll:p?.value||"",ul:d?.value||"",principal:z,lr:w?.value||"",ur:g?.value||""},a);continue}let H={premium:"P",reserve:"V",paidup:"W"};if(H[s]){let r=H[s],{stars:i,nextPos:c}=D(e,t);t=c;let l=i==="*"?"bar":"",p=x(e,t);p&&(t=p.nextPos);let d=p?x(e,t):null;d&&(t=d.nextPos);let w=m(e,t);w&&(t=w.nextPos);let g=x(e,t);g&&(t=g.nextPos),n+=C({prefix:r,ll:p?.value||"",ul:d?.value||"",principal:u(w?.value||"",a+1),lr:"",ur:g?.value||"",accent:l},a);continue}if(s==="infty"){n+="&infin;";continue}n+=$("\\"+s)}return n}function P(e){return u(e,0)}var A=class extends HTMLElement{constructor(){super(),this.attachShadow({mode:"open"}).adoptedStyleSheets=[M]}connectedCallback(){this.render()}attributeChangedCallback(){this.render()}},L=class extends A{render(){this.shadowRoot.innerHTML='<span class="angl"><slot></slot></span>'}},T=class extends A{render(){this.shadowRoot.innerHTML='<span class="roof"><slot></slot></span>'}},E=class extends A{static get observedAttributes(){return["pos","num"]}render(){let a=this.getAttribute("pos")||"top",t=`<span class="preced-num">${$(this.getAttribute("num")||"")}</span>`;this.shadowRoot.innerHTML=a==="bottom"?`<span class="preced-wrap"><slot></slot>${t}</span>`:`<span class="preced-wrap">${t}<slot></slot></span>`}},I=class extends A{static get observedAttributes(){return["first","second","accent"]}render(){let a=$(this.getAttribute("first")||"I"),n=$(this.getAttribute("second")||"A"),t=this.getAttribute("accent")||"",o=n;t==="bar"&&(o=`<span class="accent-wrap"><span class="accent-bar"></span>${n}</span>`),t==="due"&&(o=`<span class="accent-wrap"><span class="accent-mark">&uml;</span>${n}</span>`),this.shadowRoot.innerHTML=`<span class="twolet">(${a}<span class="twolet-second">${o}</span>)</span>`}},S=class extends A{static get observedAttributes(){return["principal","ul","ll","ur","lr","accent","prefix"]}getConfig(){return{principal:this.getAttribute("principal")||"",ul:this.getAttribute("ul")||"",ll:this.getAttribute("ll")||"",ur:this.getAttribute("ur")||"",lr:this.getAttribute("lr")||"",accent:this.getAttribute("accent")||"",prefix:this.getAttribute("prefix")||""}}render(){let{principal:a,ul:n,ll:t,ur:o,lr:s,accent:v,prefix:h}=this.getConfig(),f="";v==="due"?f='<span class="accent-mark">&uml;</span>':v==="bar"?f='<span class="accent-bar"></span>':v==="tilde"?f='<span class="accent-mark">&tilde;</span>':v==="ring"&&(f='<span class="accent-ring">&deg;</span>');let b=`
      <span class="grid" part="grid">
        <span class="script ul" part="ul">${P(n)}</span>
        <span class="script ll" part="ll">${P(t)}</span>
        <span class="principal" part="principal">
          <span class="accent-wrap">${f}${P(a)}</span>
        </span>
        <span class="script ur" part="ur">${P(o)}</span>
        <span class="script lr" part="lr">${P(s)}</span>
      </span>
    `;this.shadowRoot.innerHTML=h?`<span class="prefix-wrap"><span class="prefix-char">${P(h)}</span>(${b})</span>`:b}};function y(e,a=""){return class extends S{static get observedAttributes(){return["x","n","t","m","top","ur","due","continuous","paidup","ring","prefix"]}getConfig(){let n=this.getAttribute("x")||"",t=this.getAttribute("n")||"",o=this.getAttribute("t")||"",s=this.getAttribute("m")||"",v=this.getAttribute("top")||"",h=this.getAttribute("ur")||"",f=this.getAttribute("prefix")||"",b=a;this.hasAttribute("due")&&(b="due"),this.hasAttribute("continuous")&&(b="bar"),this.hasAttribute("paidup")&&(b="tilde"),this.hasAttribute("ring")&&(b="ring");let H=t?`${n?":":""}\\angl{${t}}`:"";return{principal:e,ul:v,ll:o||s,ur:h,lr:`${n}${H}`,accent:b,prefix:f}}}}var O=class extends A{connectedCallback(){this.render(),this._observer||(this._observer=new MutationObserver(()=>this.render()),this._observer.observe(this,{childList:!0,characterData:!0,subtree:!0}))}disconnectedCallback(){this._observer?.disconnect()}render(){this.shadowRoot.innerHTML=P(this.textContent.trim())}},W={"act-angl":L,"act-roof":T,"act-preced":E,"act-twolet":I,"act-symb":S,"act-ax":y("A"),"act-annuity":y("a"),"act-sx":y("s"),"act-ex":y("E"),"act-px":y("p"),"act-qx":y("q"),"act-lx":y("l"),"act-dx":y("d"),"act-vx":y("V"),"act-wx":y("W"),"act-math":O};for(let[e,a]of Object.entries(W))customElements.get(e)||customElements.define(e,a);export{L as ActAngl,O as ActMath,E as ActPreced,T as ActRoof,S as ActSymb,I as ActTwoLet,P as renderTex};
