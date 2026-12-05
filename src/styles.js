export const sheet = new CSSStyleSheet();
sheet.replaceSync(`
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

  /* 4-corner script grid (\actsymb) */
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

  /* Extended \actsymb prefix for \premium, \reserve, \paidup */
  .prefix-wrap {
    display: inline-flex;
    align-items: baseline;
  }
  .prefix-char {
    margin-right: 0.03em;
  }

  /* Two-letter symbols \twoletsymb e.g. (IA), (DA) */
  .twolet {
    display: inline-flex;
    align-items: baseline;
  }
  .twolet-second {
    margin-left: var(--act-twolet-kern);
  }

  /* Actuarial Angle (\angl) */
  .angl {
    display: inline-block;
    border-top: var(--act-stroke) solid currentColor;
    border-right: var(--act-stroke) solid currentColor;
    padding: 0.08em 0.14em 0 0.05em;
    margin-left: 0.04em;
    line-height: 0.92;
  }

  /* Joint status roof (\overanglebracket / \group) */
  .roof {
    display: inline-block;
    border-top: var(--act-stroke) solid currentColor;
    border-left: var(--act-stroke) solid currentColor;
    border-right: var(--act-stroke) solid currentColor;
    padding: 0.08em 0.08em 0 0.08em;
    line-height: 0.92;
  }

  /* Joint overline (\joint) */
  .overline {
    display: inline-block;
    border-top: var(--act-stroke) solid currentColor;
    padding-top: 0.06em;
    line-height: 0.94;
  }

  /* Precedence Stacking (\nthtop / \nthbottom) */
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

  /* Top accents (due ¨, continuous ¯, paid-up ~, ring °) */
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
`);
