export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Nesting deeper than this is not meaningful actuarial notation, so the
// remainder is emitted as escaped text instead of recursing into a stack
// overflow. 3000 nested macros used to throw RangeError.
const MAX_DEPTH = 100;

// An unresolvable macro is shown as itself, marked, with a tooltip explaining
// it: silently dropping it (or printing it as plain text) hides typos.
function errSpan(content, title) {
  return `<span class="err" title="${escapeHtml(title)}">${escapeHtml(content)}</span>`;
}

function readBrace(str, pos) {
  while (pos < str.length && /\s/.test(str[pos])) pos++;
  if (str[pos] !== '{') return null;
  let depth = 0;
  let start = pos + 1;
  // indexOf is native and finds an unclosed argument in one pass; without it a
  // pathological input scans its whole tail at every nesting level.
  if (str.indexOf('}', pos + 1) === -1) return { value: str.slice(start), nextPos: str.length };
  for (let i = pos; i < str.length; i++) {
    if (str[i] === '{') depth++;
    else if (str[i] === '}') {
      depth--;
      if (depth === 0) {
        return { value: str.slice(start, i), nextPos: i + 1 };
      }
    }
  }
  return { value: str.slice(start), nextPos: str.length };
}

function readBracket(str, pos) {
  let scan = pos;
  while (scan < str.length && /\s/.test(str[scan])) scan++;
  if (str[scan] !== '[') return null;
  let depth = 0;
  let start = scan + 1;
  if (str.indexOf(']', scan + 1) === -1) return null;
  for (let i = scan; i < str.length; i++) {
    if (str[i] === '[') depth++;
    else if (str[i] === ']') {
      depth--;
      if (depth === 0) {
        return { value: str.slice(start, i), nextPos: i + 1 };
      }
    }
  }
  return null;
}

function readStars(str, pos) {
  if (str.startsWith('**', pos)) return { stars: '**', nextPos: pos + 2 };
  if (str[pos] === '*') return { stars: '*', nextPos: pos + 1 };
  return { stars: '', nextPos: pos };
}

/** \\ell and the calligraphic \\mathcal letters of actuarialsymbol.dtx, as the
 *  Unicode script characters: a sans or mono text face rarely carries them, so
 *  the stylesheet gives the principal cell a math face for these glyphs. */
// U+2113, U+2112 and U+1D49F. The script D is outside the basic plane, so it
// is spelled with a code point escape and compared as a whole string.
const SCRIPT_LETTERS = ['\u2113', '\u2112', '\u{1D49F}'];
const scriptClass = (principal) =>
  (SCRIPT_LETTERS.includes(principal) ? ' life-script' : '');

/** A \\bar over a letter with an ascender clears that ascender, not the
 *  x-height: k, b and d reach as high as a capital, so the mark takes the cap
 *  height too. */
const barClass = (glyph) => (/^[A-Zbdfhklt]$/.test(glyph) ? ' cap' : '');

/** A rule over a status that holds a capital clears the cap height too.
 *  Only the head of the argument is inspected: a nested \\group{ carries the
 *  rest of the input in its argument, and scanning that at every level turns
 *  the parser quadratic. */
// A rule lifts to the ink it covers: a capital sits at the cap height, a
// lowercase ascender (b d f h k l t) higher still, and anything else stops at
// the x-height, which is where a word like xy tops out. Reading the first drawn
// letter is what actuarialangle's box height does for free.
const ASCENDER = /^[bdfhklt]$/;
const ruleRiseClass = (tex) => {
  // Only the first glyphs decide the height; a bounded slice keeps deeply
  // nested input linear instead of rescanning the whole remainder per level.
  const bare = tex.slice(0, 120).replace(/\\[a-zA-Z]+/g, '').replace(/[{}^_\s]/g, '');
  if (/[A-Z]/.test(bare)) return ' cap';
  return ASCENDER.test(bare[0] || '') ? ' asc' : '';
};

function renderSymbolGrid({ prefix = '', ul = '', ll = '', principal = '', ur = '', lr = '', accent = '', accentCap = false }, depth) {
  let accentHtml = '';
  if (accent === 'due') accentHtml = `<span class="accent-due"></span>`;
  else if (accent === 'bar') accentHtml = `<span class="accent-bar${accentCap ? ' cap' : ''}"></span>`;
  else if (accent === 'tilde') accentHtml = `<span class="accent-tilde${accentCap ? ' cap' : ''}"></span>`;
  else if (accent === 'ring') accentHtml = `<span class="accent-ring"></span>`;

  // No whitespace between the inline-level cells: a text node there would be
  // laid out as a space and push the corners off the principal.
  // TeX lifts a superscript clear of the subscript set under it (TeXbook
  // appendix G, rule 18), so a corner holding both scripts is marked stacked
  // and its upper script rises higher than a lone one's.
  // The payment frequency [(m)] is the symbol's upper script, so TeX sets it a
  // style down from the status beside it. Mark it here, where every macro and
  // every element goes through, and leave a plain [1] at the corner's size.
  const upperCell = (value) =>
    /^\([^()]+\)$/.test(value.trim())
      ? `<span class="freq">${render(value, depth + 1)}</span>`
      : render(value, depth + 1);
  const corner = (side, upper, lower) =>
    `<span class="scripts ${side}${upper.trim() && lower.trim() ? ' stacked' : ''}">` +
    `<span class="script u${side[0]}" part="u${side[0]}">${upperCell(upper)}</span>` +
    `<span class="script l${side[0]}" part="l${side[0]}">${render(lower, depth + 1)}</span></span>`;
  const principalCell = `<span class="principal${scriptClass(principal)}" part="principal"><span class="accent-wrap">${prefix ? '' : accentHtml}${principal}</span></span>`;

  if (prefix) {
    // \\@actsymbol puts the left scripts and the upper-right script on the
    // premium/reserve/paid-up letter and keeps the benefit's own lower-right
    // script inside the parentheses: `#3\\sp{…}\\sb{…}(#4\\sb{…})`. Attaching
    // the left subscript to the principal instead would set it inside the
    // parenthesis, as in P(t A x) rather than t P(A x).
    const prefixChar = accentHtml
      ? `<span class="accent-wrap">${accentHtml}${render(prefix, depth + 1)}</span>`
      : render(prefix, depth + 1);
    // The prefix carries the left scripts, so the corner that stacks for
    // `\paidup*[k][h]` is the prefix's own; the benefit keeps its lower-right
    // script inside the parentheses.
    return `<span class="prefix-wrap"><span class="grid prefix-cell">${corner('left', ul, ll)}<span class="principal" part="principal">${prefixChar}</span>${corner('right', ur, '')}</span>(<span class="grid">${principalCell}${corner('right', '', lr)}</span>)</span>`;
  }
  return `<span class="grid" part="grid">${corner('left', ul, ll)}${principalCell}${corner('right', ur, lr)}</span>`;
}

function render(input, depth) {
  if (!input) return '';
  if (depth > MAX_DEPTH) return errSpan(input, 'Nesting too deep');
  let out = '';
  let i = 0;

  while (i < input.length) {
    if (input[i] !== '\\') {
      if (input[i] !== '{' && input[i] !== '}') {
        out += escapeHtml(input[i]);
      }
      i++;
      continue;
    }

    const cmdMatch = input.slice(i + 1).match(/^[a-zA-Z]+/);
    if (!cmdMatch) {
      out += escapeHtml(input[i]);
      i++;
      continue;
    }

    const cmd = cmdMatch[0];
    i += 1 + cmd.length;

    if (cmd === 'actsymb') {
      const opt1 = readBracket(input, i);
      if (opt1) i = opt1.nextPos;
      const opt2 = opt1 ? readBracket(input, i) : null;
      if (opt2) i = opt2.nextPos;
      const opt3 = opt2 ? readBracket(input, i) : null;
      if (opt3) i = opt3.nextPos;

      const symArg = readBrace(input, i);
      const principal = symArg ? render(symArg.value, depth + 1) : '';
      if (symArg) i = symArg.nextPos;

      const lrArg = readBrace(input, i);
      const lr = lrArg ? lrArg.value : '';
      if (lrArg) i = lrArg.nextPos;

      const urOpt = readBracket(input, i);
      const ur = urOpt ? urOpt.value : '';
      if (urOpt) i = urOpt.nextPos;

      out += renderSymbolGrid({
        ll: opt1?.value || '',
        ul: opt2?.value || '',
        prefix: opt3?.value || '',
        principal,
        lr,
        ur
      }, depth);
      continue;
    }

    if (cmd === 'twoletsymb') {
      const kernOpt = readBracket(input, i);
      if (kernOpt) i = kernOpt.nextPos;
      const s1 = readBrace(input, i);
      if (s1) i = s1.nextPos;
      const s2 = readBrace(input, i);
      if (s2) i = s2.nextPos;
      out += `<span class="twolet">(${render(s1?.value || '', depth + 1)}<span class="twolet-second">${render(s2?.value || '', depth + 1)}</span>)</span>`;
      continue;
    }

    if (cmd === 'angl' || cmd === 'actuarialangle') {
      const arg = readBrace(input, i);
      if (arg) i = arg.nextPos;
      // actuarialangle builds the bracket around the height of the enclosed
      // box, so a capital lifts the rule from the x-height to the cap height.
      out += `<span class="angl${ruleRiseClass(arg?.value || '')}">${render(arg?.value || '', depth + 1)}</span>`;
      continue;
    }
    if (cmd === 'angln' || cmd === 'anglr' || cmd === 'anglk') {
      const letter = cmd.slice(-1);
      out += `<span class="angl${ruleRiseClass(letter)}">${letter}</span>`;
      continue;
    }

    if (cmd === 'overanglebracket' || cmd === 'group') {
      const arg = readBrace(input, i);
      if (arg) i = arg.nextPos;
      out += `<span class="roof${ruleRiseClass(arg?.value || '')}"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span>${render(arg?.value || '', depth + 1)}</span>`;
      continue;
    }
    // \\bar and \\tilde are TeX math accents: a fixed-width mark centred on the
    // nucleus, not a rule spanning the whole argument. \\joint and \\overline
    // are the joint-status rules and do span what they cover.
    if (cmd === 'bar') {
      const arg = readBrace(input, i);
      if (arg) i = arg.nextPos;
      const value = arg?.value || '';
      const bare = value.replace(/[{}]/g, '').trim();
      if (bare.length === 1) {
        out += `<span class="accent-wrap"><span class="accent-bar${barClass(bare)}"></span>${render(value, depth + 1)}</span>`;
      } else {
        out += `<span class="overline${ruleRiseClass(value)}">${render(value, depth + 1)}</span>`;
      }
      continue;
    }
    if (cmd === 'tilde') {
      const arg = readBrace(input, i);
      if (arg) i = arg.nextPos;
      const value = arg?.value || '';
      const bare = value.replace(/[{}]/g, '').trim();
      out += `<span class="accent-wrap"><span class="accent-tilde${barClass(bare)}"></span>${render(value, depth + 1)}</span>`;
      continue;
    }
    // \\ddot and \\mathring are math accents too: actuarialsymbol.dtx writes the
    // annuity-due diaeresis and the complete-annuity ring with them, so they
    // take the same one-token treatment as \\bar and \\tilde.
    if (cmd === 'ddot' || cmd === 'mathring') {
      const arg = readBrace(input, i);
      if (arg) i = arg.nextPos;
      const value = arg?.value || '';
      const bare = value.replace(/[{}]/g, '').trim();
      const accent = cmd === 'ddot' ? 'accent-due' : 'accent-ring';
      out += `<span class="accent-wrap"><span class="${accent}${barClass(bare)}"></span>${render(value, depth + 1)}</span>`;
      continue;
    }

    if (cmd === 'joint' || cmd === 'overline') {
      const arg = readBrace(input, i);
      if (arg) i = arg.nextPos;
      out += `<span class="overline${ruleRiseClass(arg?.value || '')}">${render(arg?.value || '', depth + 1)}</span>`;
      continue;
    }

    if (cmd === 'nthtop' || cmd === 'nthbottom') {
      const star = readStars(input, i);
      i = star.nextPos;
      const lenOpt = readBracket(input, i);
      if (lenOpt) i = lenOpt.nextPos;
      const numArg = readBrace(input, i);
      if (numArg) i = numArg.nextPos;
      const stArg = readBrace(input, i);
      if (stArg) i = stArg.nextPos;
      const numHtml = `<span class="preced-num">${render(numArg?.value || '', depth + 1)}</span>`;
      const stHtml = `<span>${render(stArg?.value || '', depth + 1)}</span>`;
      // \nthbottom* leaves \nthbottomskip under every number instead of the
      // \nthbottomsep under each status's own box (dtx, p7's two displays), so
      // a starred number bottom-aligns with the others however deep the status
      // above it sits. The class says so; the tuck stays one constant.
      const aligned = cmd === 'nthbottom' && star.stars ? ' aligned' : '';
      out += cmd === 'nthtop'
        ? `<span class="preced-wrap">${numHtml}${stHtml}</span>`
        : `<span class="preced-wrap${aligned}">${stHtml}${numHtml}</span>`;
      continue;
    }

    const ordMap = { first: '1', second: '2', third: '3' };
    const ordMatch = cmd.match(/^(first|second|third)(top|bottom)$/);
    if (ordMatch) {
      const star = readStars(input, i);
      i = star.nextPos;
      const stArg = readBrace(input, i);
      if (stArg) i = stArg.nextPos;
      const numHtml = `<span class="preced-num">${ordMap[ordMatch[1]]}</span>`;
      const stHtml = `<span>${render(stArg?.value || '', depth + 1)}</span>`;
      // The dtx defines each shortcut as \@ifstar{\@varnthtop{n}}{\@nthtop{n}}
      // (or the bottom pair), so a starred bottom ordinal is exactly
      // \nthbottom*: it takes the one bottom-aligned tuck. A starred top one
      // only changes TeX's skip, which this layout derives from the box.
      const aligned = ordMatch[2] === 'bottom' && star.stars ? ' aligned' : '';
      out += ordMatch[2] === 'top'
        ? `<span class="preced-wrap">${numHtml}${stHtml}</span>`
        : `<span class="preced-wrap${aligned}">${stHtml}${numHtml}</span>`;
      continue;
    }

    // \itop, \iitop and \iiitop are the manual's own spellings of the first,
    // second and third precedence number over a status (actuarialsymbol.dtx,
    // table of auxiliary macros). The starred forms only change TeX's vertical
    // skip, which the browser layout derives from the font instead.
    const itopMatch = cmd.match(/^(i{1,3})top$/);
    if (itopMatch) {
      const star = readStars(input, i);
      i = star.nextPos;
      const itopArg = readBrace(input, i);
      if (itopArg) i = itopArg.nextPos;
      const numHtml = `<span class="preced-num">${itopMatch[1].length}</span>`;
      const stHtml = `<span>${render(itopArg?.value || '', depth + 1)}</span>`;
      out += `<span class="preced-wrap">${numHtml}${stHtml}</span>`;
      continue;
    }

    if (cmd === 'term' || cmd === 'pureendow' || cmd === 'endow') {
      const a1 = readBrace(input, i);
      if (a1) i = a1.nextPos;
      const a2 = readBrace(input, i);
      if (a2) i = a2.nextPos;
      const x = render(a1?.value || '', depth + 1);
      const n = render(a2?.value || '', depth + 1);
      if (cmd === 'term') out += `<span class="preced-wrap"><span class="preced-num">1</span><span>${x}</span></span>:<span class="angl">${n}</span>`;
      if (cmd === 'pureendow') out += `${x}:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">${n}</span></span>`;
      if (cmd === 'endow') out += `${x}:<span class="angl">${n}</span>`;
      continue;
    }
    if (cmd === 'termxn') {
      out += `<span class="preced-wrap"><span class="preced-num">1</span><span>x</span></span>:<span class="angl">n</span>`;
      continue;
    }
    if (cmd === 'pureendowxn') {
      out += `x:<span class="preced-wrap"><span class="preced-num">1</span><span class="angl">n</span></span>`;
      continue;
    }
    if (cmd === 'endowxn') {
      out += `x:<span class="angl">n</span>`;
      continue;
    }

    const standardShortcuts = {
      lx: { sym: '\u2113', type: 'other' },
      Lx: { sym: '\u2112', type: 'other' },
      dx: { sym: 'd', type: 'other' },
      Dx: { sym: '\u{1D49F}', type: 'other' },
      px: { sym: 'p', type: 'other' },
      qx: { sym: 'q', type: 'other' },
      Ax: { sym: 'A', type: 'ins' },
      Bx: { sym: 'B', type: 'ins' },
      Ex: { sym: 'E', type: 'ins' },
      ax: { sym: 'a', type: 'ann' },
      sx: { sym: 's', type: 'ann' },
      aringx: { sym: 'a', accent: 'ring', type: 'other' },
      eringx: { sym: 'e', accent: 'ring', type: 'other' },
      Px: { sym: 'P', type: 'other' },
      Vx: { sym: 'V', type: 'other' },
      Wx: { sym: 'W', type: 'other' }
    };

    if (standardShortcuts[cmd]) {
      const spec = standardShortcuts[cmd];
      const { stars, nextPos } = readStars(input, i);
      i = nextPos;

      let accent = spec.accent || '';
      if (spec.type === 'ins' && stars === '*') accent = 'bar';
      if (spec.type === 'ann') {
        if (stars === '*') accent = 'bar';
        if (stars === '**') accent = 'due';
      }

      const opt1 = readBracket(input, i);
      if (opt1) i = opt1.nextPos;
      const opt2 = opt1 ? readBracket(input, i) : null;
      if (opt2) i = opt2.nextPos;

      const lrArg = readBrace(input, i);
      if (lrArg) i = lrArg.nextPos;
      const urOpt = readBracket(input, i);
      if (urOpt) i = urOpt.nextPos;

      out += renderSymbolGrid({
        ll: opt1?.value || '',
        ul: opt2?.value || '',
        principal: spec.sym,
        lr: lrArg?.value || '',
        ur: urOpt?.value || '',
        accent,
        accentCap: barClass(spec.sym) !== ''
      }, depth);
      continue;
    }

    // actuarialsymbol.dtx defines these with \@twoletinssc and
    // \@twoletannsc: the first letter can carry a bar or an (m) index, and the
    // annuity pair is kerned by half the insurance kern.
    const twoLetShortcuts = {
      IA: { first: 'I', second: 'A', type: 'ins' },
      IbA: { first: 'I', second: 'A', type: 'ins', firstAccent: 'bar' },
      ImA: { first: 'I', second: 'A', type: 'ins', firstSup: '(m)' },
      DA: { first: 'D', second: 'A', type: 'ins' },
      DbA: { first: 'D', second: 'A', type: 'ins', firstAccent: 'bar' },
      DmA: { first: 'D', second: 'A', type: 'ins', firstSup: '(m)' },
      Ia: { first: 'I', second: 'a', type: 'ann', tight: true },
      Is: { first: 'I', second: 's', type: 'ann', tight: true },
      Da: { first: 'D', second: 'a', type: 'ann', tight: true },
      Ds: { first: 'D', second: 's', type: 'ann', tight: true }
    };

    if (twoLetShortcuts[cmd]) {
      const spec = twoLetShortcuts[cmd];
      const { stars, nextPos } = readStars(input, i);
      i = nextPos;

      let accent = '';
      if (spec.type === 'ins' && stars === '*') accent = 'bar';
      if (spec.type === 'ann') {
        if (stars === '*') accent = 'bar';
        if (stars === '**') accent = 'due';
      }

      const opt1 = readBracket(input, i);
      if (opt1) i = opt1.nextPos;
      const opt2 = opt1 ? readBracket(input, i) : null;
      if (opt2) i = opt2.nextPos;

      const lrArg = readBrace(input, i);
      if (lrArg) i = lrArg.nextPos;
      const urOpt = readBracket(input, i);
      if (urOpt) i = urOpt.nextPos;

      let secondHtml = spec.second;
      if (accent === 'bar') secondHtml = `<span class="accent-wrap"><span class="accent-bar${barClass(spec.second)}"></span>${spec.second}</span>`;
      if (accent === 'due') secondHtml = `<span class="accent-wrap"><span class="accent-due"></span>${spec.second}</span>`;

      let firstHtml = spec.first;
      if (spec.firstAccent === 'bar') {
        firstHtml = `<span class="accent-wrap"><span class="accent-bar${barClass(spec.first)}"></span>${spec.first}</span>`;
      } else if (spec.firstSup) {
        firstHtml = `${spec.first}<span class="twolet-sup">${spec.firstSup}</span>`;
      }
      const kernClass = spec.tight ? ' tight' : '';
      const twoLetHtml = `<span class="twolet">(${firstHtml}<span class="twolet-second${kernClass}">${secondHtml}</span>)</span>`;
      out += renderSymbolGrid({
        ll: opt1?.value || '',
        ul: opt2?.value || '',
        principal: twoLetHtml,
        lr: lrArg?.value || '',
        ur: urOpt?.value || ''
      }, depth);
      continue;
    }

    const premResMap = { premium: 'P', reserve: 'V', paidup: 'W' };
    if (premResMap[cmd]) {
      const prefixChar = premResMap[cmd];
      const { stars, nextPos } = readStars(input, i);
      i = nextPos;
      const accent = stars === '*' ? 'bar' : '';

      const opt1 = readBracket(input, i);
      if (opt1) i = opt1.nextPos;
      const opt2 = opt1 ? readBracket(input, i) : null;
      if (opt2) i = opt2.nextPos;

      const symArg = readBrace(input, i);
      if (symArg) i = symArg.nextPos;
      const urOpt = readBracket(input, i);
      if (urOpt) i = urOpt.nextPos;

      out += renderSymbolGrid({
        prefix: prefixChar,
        ll: opt1?.value || '',
        ul: opt2?.value || '',
        principal: render(symArg?.value || '', depth + 1),
        lr: '',
        ur: urOpt?.value || '',
        accent,
        // \\premium*, \\reserve* and \\paidup* bar the capital prefix.
        accentCap: true
      }, depth);
      continue;
    }

    // \\pkg{h...i} sets a package name in a sans face (actuarialsymbol.dtx:
    // \\textsf{#1}).
    if (cmd === 'pkg') {
      const arg = readBrace(input, i);
      if (arg) i = arg.nextPos;
      out += `<span class="pkg">${render(arg?.value || '', depth + 1)}</span>`;
      continue;
    }

    if (cmd === 'infty') {
      out += '&infin;';
      continue;
    }
    out += errSpan(`\\${cmd}`, `Unsupported macro \\${cmd}`);
  }

  return out;
}

export function renderTex(input) {
  return render(input, 0);
}
