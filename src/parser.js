export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

// Nesting deeper than this is not meaningful actuarial notation, so the
// remainder is emitted as escaped text instead of recursing into a stack
// overflow. 3000 nested macros used to throw RangeError.
const MAX_DEPTH = 200;

function readBrace(str, pos) {
  while (pos < str.length && /\s/.test(str[pos])) pos++;
  if (str[pos] !== '{') return null;
  let depth = 0;
  let start = pos + 1;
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

/** A \\bar over a capital clears the cap height, not the x-height. */
const barClass = (glyph) => (/^[A-Z]$/.test(glyph) ? ' cap' : '');

/** A rule over a status that holds a capital clears the cap height too.
 *  Only the head of the argument is inspected: a nested \\group{ carries the
 *  rest of the input in its argument, and scanning that at every level turns
 *  the parser quadratic. */
const ruleCapClass = (tex) =>
  (/[A-Z]/.test(tex.slice(0, 120).replace(/\\[a-zA-Z]+/g, '')) ? ' cap' : '');

function renderSymbolGrid({ prefix = '', ul = '', ll = '', principal = '', ur = '', lr = '', accent = '', accentCap = false }, depth) {
  let accentHtml = '';
  if (accent === 'due') accentHtml = `<span class="accent-due"></span>`;
  else if (accent === 'bar') accentHtml = `<span class="accent-bar${accentCap ? ' cap' : ''}"></span>`;
  else if (accent === 'tilde') accentHtml = `<span class="accent-mark accent-tilde${accentCap ? ' cap' : ''}">&tilde;</span>`;
  else if (accent === 'ring') accentHtml = `<span class="accent-ring">&deg;</span>`;

  // No whitespace between the three inline-level cells: a text node there
  // would be laid out as a space and push the corners off the principal.
  const core = `<span class="grid" part="grid"><span class="scripts left"><span class="script ul" part="ul">${render(ul, depth + 1)}</span><span class="script ll" part="ll">${render(ll, depth + 1)}</span></span><span class="principal${scriptClass(principal)}" part="principal"><span class="accent-wrap">${prefix ? '' : accentHtml}${principal}</span></span><span class="scripts right"><span class="script ur" part="ur">${render(ur, depth + 1)}</span><span class="script lr" part="lr">${render(lr, depth + 1)}</span></span></span>`;

  if (prefix) {
    // A star on a prefixed symbol accents the prefix letter (P̄, V̄, W̄), not the
    // benefit it wraps.
    const prefixChar = accentHtml
      ? `<span class="accent-wrap">${accentHtml}${render(prefix, depth + 1)}</span>`
      : render(prefix, depth + 1);
    return `<span class="prefix-wrap"><span class="prefix-char">${prefixChar}</span>(${core})</span>`;
  }
  return core;
}

function render(input, depth) {
  if (!input) return '';
  if (depth > MAX_DEPTH) return escapeHtml(input);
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
      out += `<span class="angl">${render(arg?.value || '', depth + 1)}</span>`;
      continue;
    }
    if (cmd === 'angln' || cmd === 'anglr' || cmd === 'anglk') {
      out += `<span class="angl">${cmd.slice(-1)}</span>`;
      continue;
    }

    if (cmd === 'overanglebracket' || cmd === 'group') {
      const arg = readBrace(input, i);
      if (arg) i = arg.nextPos;
      out += `<span class="roof${ruleCapClass(arg?.value || '')}"><span class="roof-leg roof-leg-l"></span><span class="roof-leg roof-leg-r"></span>${render(arg?.value || '', depth + 1)}</span>`;
      continue;
    }
    if (cmd === 'joint' || cmd === 'overline' || cmd === 'bar') {
      const arg = readBrace(input, i);
      if (arg) i = arg.nextPos;
      out += `<span class="overline${ruleCapClass(arg?.value || '')}">${render(arg?.value || '', depth + 1)}</span>`;
      continue;
    }

    if (cmd === 'nthtop' || cmd === 'nthbottom') {
      const lenOpt = readBracket(input, i);
      if (lenOpt) i = lenOpt.nextPos;
      const numArg = readBrace(input, i);
      if (numArg) i = numArg.nextPos;
      const stArg = readBrace(input, i);
      if (stArg) i = stArg.nextPos;
      const numHtml = `<span class="preced-num">${render(numArg?.value || '', depth + 1)}</span>`;
      const stHtml = `<span>${render(stArg?.value || '', depth + 1)}</span>`;
      out += cmd === 'nthtop'
        ? `<span class="preced-wrap">${numHtml}${stHtml}</span>`
        : `<span class="preced-wrap">${stHtml}${numHtml}</span>`;
      continue;
    }

    const ordMap = { first: '1', second: '2', third: '3' };
    const ordMatch = cmd.match(/^(first|second|third)(top|bottom)$/);
    if (ordMatch) {
      const stArg = readBrace(input, i);
      if (stArg) i = stArg.nextPos;
      const numHtml = `<span class="preced-num">${ordMap[ordMatch[1]]}</span>`;
      const stHtml = `<span>${render(stArg?.value || '', depth + 1)}</span>`;
      out += ordMatch[2] === 'top'
        ? `<span class="preced-wrap">${numHtml}${stHtml}</span>`
        : `<span class="preced-wrap">${stHtml}${numHtml}</span>`;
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

    const twoLetShortcuts = {
      IA: { first: 'I', second: 'A', type: 'ins' },
      DA: { first: 'D', second: 'A', type: 'ins' },
      Ia: { first: 'I', second: 'a', type: 'ann' },
      Is: { first: 'I', second: 's', type: 'ann' },
      Da: { first: 'D', second: 'a', type: 'ann' },
      Ds: { first: 'D', second: 's', type: 'ann' }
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

      const twoLetHtml = `<span class="twolet">(${spec.first}<span class="twolet-second">${secondHtml}</span>)</span>`;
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

    if (cmd === 'infty') {
      out += '&infin;';
      continue;
    }
    out += escapeHtml('\\' + cmd);
  }

  return out;
}

export function renderTex(input) {
  return render(input, 0);
}
