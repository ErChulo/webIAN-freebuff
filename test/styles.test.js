import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

import { renderTex } from '../src/parser.js';

// src/styles.js constructs a CSSStyleSheet, which node does not provide, so
// these tests read the stylesheet as text.
const css = readFileSync(new URL('../src/styles.js', import.meta.url), 'utf8');

function rule(selector) {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const match = css.match(new RegExp('(^|\\n)\\s*' + escaped + '\\s*\\{([^}]*)\\}'));
  return match ? match[2] : null;
}

test('scripts: the corner scale is a length, so it cannot fall back to 100%', () => {
  const script = rule('.script');
  assert.ok(script, '.script rule missing');
  assert.match(script, /font-size:\s*calc\(var\(--act-script-scale\)\s*\*\s*1em\)/);
  // The frequency and the precedence numbers are each a step smaller than what
  // they sit on, and both scales are declared so an author can retune them.
  assert.match(css, /--act-freq-scale:\s*0\.85;/);
  assert.match(css, /--act-preced-scale:\s*0\.75;/);
  assert.match(rule('.freq'), /font-size:\s*calc\(var\(--act-freq-scale\)\s*\*\s*1em\)/);
  assert.match(rule('.preced-num'), /font-size:\s*calc\(var\(--act-preced-scale\)\s*\*\s*1em\)/);
  assert.equal(rule('.preced-num').includes('font-size: 1em'), false,
    'the index does not inherit the status size any more');
  // The (m) over \ImA/\DmA is raised by --act-script-rise in em of the
  // principal; its own em is the frequency size, so both scales divide it.
  const sup = rule('.twolet-sup');
  assert.match(sup, /font-size:\s*calc\(var\(--act-script-scale\)\s*\*\s*var\(--act-freq-scale\)\s*\*\s*1em\)/);
  assert.match(sup, /var\(--act-script-rise\)\s*\/\s*\n?\s*\(var\(--act-script-scale\)\s*\*\s*var\(--act-freq-scale\)\)/);
  assert.equal(
    /font-size:\s*var\(--act-script-scale\)\s*;/.test(css),
    false,
    'unitless --act-script-scale is not a valid font size',
  );
});

test('scripts: the scale is applied once, never again on the angle or the status', () => {
  for (const selector of ['.angl', '.roof', '.scripts', '.principal']) {
    const body = rule(selector);
    assert.ok(body, `${selector} rule missing`);
    assert.equal(/font-size/.test(body), false, `${selector} must not resize its content a second time`);
  }
  const joint = css.match(/\.roof,\s*\n\s*\.overline\s*\{([^}]*)\}/);
  assert.ok(joint, '.roof / .overline rule missing');
  assert.equal(/font-size/.test(joint[1]), false, 'the joint rules must not resize their status');
});

test('status: the lower script is shifted by a baseline offset, not by a row height', () => {
  const scripts = rule('.scripts');
  assert.ok(scripts, '.scripts rule missing');
  assert.match(scripts, /vertical-align:\s*calc\(-1\s*\*\s*var\(--act-status-drop\)\s*\*\s*1em\)/);
  for (const side of ['.scripts.left', '.scripts.right']) {
    assert.ok(rule(side), `${side} rule missing`);
  }
});

test('status: the upper script baseline is set from the rise, not from a fixed row', () => {
  const upper = css.match(/\.script\.ul,\s*\n?\s*\.script\.ur\s*\{([^}]*)\}/);
  assert.ok(upper, '.script.ul / .script.ur rule missing');
  assert.match(upper[1], /margin-bottom:\s*calc\(/);
  assert.match(upper[1], /var\(--act-script-rise\)/);
  assert.equal(css.includes('grid-template-rows'), false, 'the corner rows are gone; baselines place the scripts');
});

test('accents: the annuity-due dots are drawn and anchored to the x-height', () => {
  assert.equal(css.includes('uml'), false, 'no spacing diaeresis glyph remains');
  assert.match(css, /\.accent-due::before,\s*\n?\s*\.accent-due::after/);
  assert.match(rule('.accent-due'), /vertical-align:\s*calc\(var\(--act-xh, 1ex\) \+ 0\.09em\)/);
  assert.match(rule('.accent-due'), /left:\s*50%/);
  // The ring is drawn the same way, and both marks rise to the cap height when
  // the nucleus is a capital, exactly as the bar and the tilde do.
  assert.match(rule('.accent-ring'), /vertical-align:\s*calc\(var\(--act-xh, 1ex\) \+ 0\.07em\)/);
  assert.match(rule('.accent-ring::before'), /border-radius:\s*50%/);
  assert.match(rule('.accent-due.cap'), /vertical-align:\s*calc\(var\(--act-cap, 0\.72em\) \+ 0\.09em\)/);
  assert.match(rule('.accent-ring.cap'), /vertical-align:\s*calc\(var\(--act-cap, 0\.72em\) \+ 0\.07em\)/);
});

test('angle: the rule rides the x-height and the stroke runs past the baseline', () => {
  const angl = rule('.angl');
  assert.ok(angl, '.angl rule missing');
  // The rule cannot be a border: a border sits on the box top, and the box top
  // of an inline-block lands where the font puts its line box, which in a text
  // face is the x-height itself, so the rule cuts through the letters. The
  // zero-size marker raises the box top to the measured x-height plus one
  // \overbarkern, and the
  // rule is painted across the box instead.
  assert.match(angl, /line-height:\s*0/);
  assert.match(angl, /height:\s*calc\(var\(--act-xh, 1ex\) \+ 0\.12em \+ var\(--act-stroke\)\)/,
    'the box has to end on the enclosed baseline so the stroke can start its tail there');
  assert.match(angl, /background-size:\s*100% var\(--act-stroke\)/);
  assert.equal(/border-top:/.test(angl), false, 'a border follows the font ascent, not the x-height');
  const marker = css.match(/\.angl::before\s*\{([^}]*)\}/);
  assert.ok(marker, '.angl::before rule missing');
  assert.match(marker[1], /width:\s*0/);
  assert.match(marker[1], /height:\s*0/);
  assert.match(marker[1], /vertical-align:\s*calc\(var\(--act-xh, 1ex\) \+ 0\.12em \+ var\(--act-stroke\)\)/,
    'the rule must be anchored to the x-height, not to the font ascent');
  const stroke = css.match(/\.angl::after\s*\{([^}]*)\}/);
  assert.ok(stroke, '.angl::after rule missing');
  assert.match(stroke[1], /width:\s*var\(--act-stroke\)/);
  assert.match(stroke[1], /height:\s*calc\(100% \+ var\(--act-angle-tail\)\)/,
    "the tail is the package mathstrut's depth, drawn from the one declaration of it");
  // one tail for every enclosure, because the package takes it from a mathstrut
  // rather than from the letter: no per-letter stroke may come back
  assert.equal(/\.angl\.cap::after/.test(css), false, 'a capital must not lengthen the stroke');
  const cap = css.match(/\.script \.angl\.cap\s*\{([^}]*)\}/);
  assert.ok(cap, 'scripted .angl.cap rule missing');
  assert.match(cap[1], /top:\s*calc\(0\.33em \/ var\(--act-script-scale\) - var\(--act-angle-tail\)\)/,
    'a capital lowers the enclosed letter by the foot it used to gain, not by more stroke');
  assert.equal(/(?<!\.script )\.angl\.cap\s*\{[^}]*top:/.test(css), false,
    'an inline angle has no enclosed baseline of its own to lower');
  const asc = css.match(/\.script \.angl\.asc\s*\{([^}]*)\}/);
  assert.ok(asc, 'scripted .angl.asc rule missing');
  assert.match(asc[1], /top:\s*calc\(\(0\.334 - var\(--act-status-drop\)\) \/ var\(--act-script-scale\) \* 1em\)/,
    'an enclosed ascender sits 0.334em under the principal baseline, not at status height');
  assert.equal(/(?<!\.script )\.angl\.asc\s*\{[^}]*top:/.test(css), false,
    'an inline angle has no enclosed baseline of its own to lower');
  const ascStroke = css.match(/\.angl\.asc::after\s*\{([^}]*)\}/);
  assert.ok(ascStroke, 'ascender tail missing');
  assert.match(ascStroke[1], /height:\s*calc\(100% \+ var\(--act-angle-tail\)\)/,
    'the ascender tail must be the measured one, not a guess');
});

test('angle: the tail is stated once, and the element reads that same declaration', () => {
  const element = readFileSync(new URL('../src/actuarial-symbols.js', import.meta.url), 'utf8');
  const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(/--act-angle-tail:\s*[\d.]+em/.test(code), 'the tail is not declared as --act-angle-tail');
  assert.match(rule(':host'), /--act-angle-tail:\s*0\.26em/,
    'the declaration belongs on :host, where a rule on the symbol still overrides it');
  // One statement of the length: every rule that draws the tail or drops by it
  // reads the property, so no second literal can drift from the drawn stroke.
  assert.equal((code.match(/0\.26em/g) ?? []).length, 1,
    'the tail is written twice; the copy that is not the declaration can drift');
  // A fallback in the reads would be a second statement too, and would hide a
  // page override only where it was forgotten.
  assert.equal(/var\(--act-angle-tail,/.test(code), false,
    'a fallback copy of the tail is back in a read');
  assert.equal((code.match(/var\(--act-angle-tail\)/g) ?? []).length, 3,
    'the two stroke rules and the capital drop are the only reads the stylesheet should need');
  // The element carries no copy of the number either: it reads the declared
  // property, which is what makes the drawn foot and the tuck one value.
  const elementCode = element.replace(/\/\*[\s\S]*?\*\//g, '');
  const named = elementCode.match(/const\s+([A-Z_][A-Z0-9_]*)\s*=\s*'(--act-[a-z-]+)'/);
  assert.ok(named, 'the element does not name the tail property');
  assert.equal(named[2], code.match(/(--act-[a-z-]+):\s*0\.26em/)[1],
    'the element reads a different property than the one the stylesheet declares');
  assert.ok(elementCode.includes(`getPropertyValue(${named[1]})`),
    'the element names the tail property but never reads it');
  assert.equal(/0\.26\b/.test(elementCode), false,
    'the element states the tail itself, so it can drift from the stylesheet');
});

test('roof: the legs start under the rule, so no corner pokes above it', () => {
  const leg = rule('.roof-leg');
  assert.ok(leg, '.roof-leg rule missing');
  const top = leg.match(/top:\s*calc\(0\.5 \* var\(--act-stroke\) \* 0\.3518\)/);
  assert.ok(top, 'the leg head is not lowered by its rotated corner rise');
  assert.match(leg, /height:\s*calc\(0\.8544ex \+ 0\.5 \* var\(--act-stroke\) \* 0\.3518\)/,
    'the leg must be lengthened by the same amount so its foot stays on the rule end');
});

test('roof: the splayed legs reserve their overhang inside the box', () => {
  // A rotated leg's foot lands outside its anchor by h*sin 20.6deg plus half a
  // stroke. Left in the margin that ink made the page scroll sideways; the box
  // has to cover it while the rule keeps the width measured on the PDF.
  assert.match(css, /--act-roof-reserve:\s*calc\(0\.34ex \+ 0\.5 \* var\(--act-stroke\)\)/,
    'the reserve must be the horizontal reach of a rotated leg');
  assert.match(css, /padding:\s*0 calc\(0\.1em \+ var\(--act-roof-reserve\)\)/,
    'the roof box must grow by the reserve on both sides');
  const bar = css.match(/\.roof::after\s*\{([^}]*)\}/);
  assert.ok(bar, '.roof::after inset rule missing');
  assert.match(bar[1], /left:\s*var\(--act-roof-reserve\)/);
  assert.match(bar[1], /right:\s*var\(--act-roof-reserve\)/);
  assert.match(rule('.roof-leg-l'), /left:\s*var\(--act-roof-reserve\)/,
    'the left leg must hang from the inset rule, not from the padding box');
  assert.match(rule('.roof-leg-r'), /right:\s*var\(--act-roof-reserve\)/);
});

test('joint rules: a wrapped symbol gets the rule just above the grid', () => {
  const wrapped = css.match(/\.roof:has\(\.grid\)::after,\s*\n\s*\.overline:has\(\.grid\)::after\s*\{([^}]*)\}/);
  assert.ok(wrapped, 'the wrapped-symbol rule is missing');
  assert.match(wrapped[1], /top:\s*calc\(var\(--act-row-offset\) - 0\.12em\)/,
    'the rule still rides the grid padding box a full row offset above the ink');
  assert.match(css, /\.roof:has\(\.grid\) \.roof-leg\s*\{[^}]*var\(--act-row-offset\)/,
    'the roof legs must follow the lowered rule');
});

test('accents: the paid-up tilde is anchored to the x-height like the bar', () => {
  const tilde = rule('.accent-tilde');
  assert.ok(tilde, '.accent-tilde rule missing');
  assert.match(tilde, /vertical-align:\s*calc\(var\(--act-xh, 1ex\) \+ 0\.145em\)/);
  assert.equal(/bottom:\s*0\.245em/.test(css), false, 'the fixed offset from the line box is gone');
  assert.match(rule('.accent-tilde.cap'), /vertical-align:\s*calc\(var\(--act-cap, 0\.72em\) \+ 0\.075em\)/);
  const glyph = css.match(/\.accent-tilde::before\s*\{([^}]*)\}/);
  assert.ok(glyph, '.accent-tilde::before rule missing');
  assert.match(glyph[1], /content:\s*"~"/);
});

test('corners: the prefix stack hangs below a status, on the script rise', () => {
  const prefix = css.match(/\.prefix-cell \.scripts\.stacked\s*\{([^}]*)\}/);
  assert.ok(prefix, 'prefix stacked-corner rule missing');
  assert.match(
    prefix[1],
    /vertical-align:\s*calc\(\s*\(var\(--act-script-rise\) - 0\.54 - var\(--act-status-drop\)\) \* 1em\s*\)/,
    'the pair is dropped by the distance between its rise and the stacked gap'
  );
});

test('precedence: an index over an actuarial angle clears the top rule', () => {
  const over = css.match(/\.preced-wrap:has\(\.angl\) > \.preced-num:first-child\s*\{([^}]*)\}/);
  assert.ok(over, 'index-over-angle rule missing');
  assert.match(over[1], /bottom:\s*calc\(100% \+ 0\.28em\)/);
  // The nested angle and the angle that is the wrap's own child lay out the
  // same box (0.68em tall, top 0.45em above the baseline), so one tuck serves
  // both. A second rule for the direct child carried 0.229em and read 0.02em
  // low on \pureendowxn, which was a stale derivation, not a second geometry.
  assert.equal(/bottom:\s*calc\(100% \+ 0\.229em\)/.test(css), false,
    'the stale direct-child tuck is back');
  assert.equal(
    /\.preced-wrap:has\(> \.angl\) > \.preced-num:first-child/.test(css), false,
    'a rule of its own for the direct angle splits one geometry into two numbers'
  );
});

test('precedence: the stacked number is tucked toward the status letter', () => {
  const top = css.match(/\.preced-wrap > \.preced-num:first-child\s*\{([^}]*)\}/);
  assert.ok(top, 'stacked-above precedence rule missing');
  assert.match(top[1], /bottom:\s*calc\(100% - 0\.01em\)/, 'the tuck follows the index size, not the status size');
  const below = css.match(/\.preced-wrap > \.preced-num:last-child\s*\{([^}]*)\}/);
  assert.ok(below, 'stacked-below precedence rule missing');
  assert.match(below[1], /top:\s*calc\(100% \+ var\(--act-lower-tuck, 0\.55em\)\)/,
    'the lower index hangs at the depth the manual sets it, not at the wrap box edge');
  // \nthbottom* leaves one skip for every number, so the starred form keeps one
  // tuck and its numbers bottom-align however deep the status above is. A plain
  // run of lower numbers takes the same declaration. They are two rules on
  // purpose: a selector list is parsed as one unit, so an engine without :has()
  // drops every selector in the rule it appears in, and the starred form would
  // lose its tuck along with the run.
  const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const alignedRules = [
    ...code.matchAll(/([^{}]*)\{\s*top:\s*calc\(100% \+ var\(--act-lower-tuck-aligned[^}]*\}/g),
  ];
  assert.equal(alignedRules.length, 2,
    'the starred tuck and the run have to be two rules, or one unsupported selector takes both down');
  const [starred, run] = alignedRules;
  assert.match(starred[1], /\.preced-wrap\.aligned > \.preced-num:last-child/,
    'the starred wrap keeps the class the parser gives it');
  assert.equal(/:has\(/.test(starred[1]), false,
    'a :has() anywhere in the starred rule drops it as a whole in a browser that cannot parse it');
  assert.match(starred[0], /top:\s*calc\(100% \+ var\(--act-lower-tuck-aligned, 0\.41em\)\)/,
    'the starred tuck is the measured bottom-align, not a per-status one');
  // The stylesheet finds a plain run by itself, from where the wraps sit: the
  // first member has a lower wrap after it, the rest have one before, since
  // :has() cannot look backwards and cannot nest.
  assert.match(
    run[1],
    /\.preced-wrap:has\(> \.preced-num:last-child\):has\(~ \.preced-wrap > \.preced-num:last-child\)/,
    'no selector picks the first lower number of a run',
  );
  assert.match(
    run[1],
    /\.preced-wrap:has\(> \.preced-num:last-child\) ~ \.preced-wrap:has\(> \.preced-num:last-child\)/,
    'no selector picks a lower number that follows another',
  );
  assert.match(run[0], /top:\s*calc\(100% \+ var\(--act-lower-tuck-aligned, 0\.41em\)\)/,
    'the run takes the same one bottom-align the starred form does');
  assert.equal(
    (code.match(/--act-lower-tuck-aligned/g) || []).length,
    2,
    'exactly two rules carry the bottom-align: the starred form and the run',
  );
});

test('overline and roof: the rule hangs off the x-height, not the font ascent', () => {
  const joint = css.match(/\.roof,\s*\n\s*\.overline\s*\{([^}]*)\}/);
  assert.ok(joint, '.roof / .overline rule missing');
  assert.match(joint[1], /line-height:\s*0;/, 'in-flow line boxes would lift the top of the box past the rule');
  assert.equal(css.includes('height: 0.69em'), false, 'the square-roof box that floated a rule above the letters is gone');
  const marker = css.match(/\.roof::before,\s*\n\s*\.overline::before\s*\{([^}]*)\}/);
  assert.ok(marker, '.roof::before / .overline::before rule missing');
  assert.match(marker[1], /vertical-align:\s*calc\(var\(--act-xh, 1ex\) \+ 0\.12em \+ var\(--act-stroke\)\)/);
  const cap = css.match(/\.roof\.cap::before,\s*\n\s*\.overline\.cap::before\s*\{([^}]*)\}/);
  assert.ok(cap, 'capital-status rule missing');
  assert.match(cap[1], /vertical-align:\s*calc\(var\(--act-cap, 0\.72em\) \+ 0\.12em/);
});

test('roof: the legs splay outwards from the rule instead of running to the baseline', () => {
  const leg = rule('.roof-leg');
  assert.ok(leg, '.roof-leg rule missing');
  assert.match(leg, /transform-origin:\s*top center/);
  assert.match(rule('.roof-leg-l'), /rotate\(\d/);
  assert.match(rule('.roof-leg-r'), /rotate\(-\d/);
  assert.equal(/border-(left|right):\s*var\(--act-stroke\)/.test(rule('.roof') || ''), false,
    'the legs are drawn, not taken from the box borders');
});

test('accents: the continuous/premium/paid-up rule follows the glyph, not the line box', () => {
  const bar = rule('.accent-bar');
  assert.ok(bar, '.accent-bar rule missing');
  assert.match(bar, /vertical-align:\s*calc\(var\(--act-xh, 1ex\) \+ 0\.115em\)/);
  assert.equal(/bottom:\s*0\.89em/.test(css), false, 'the fixed cap-height offset is gone');
  assert.match(rule('.accent-bar.cap'), /vertical-align:\s*calc\(var\(--act-cap, 0\.72em\) \+ 0\.055em\)/);
  const ruleBefore = css.match(/\.accent-bar::before\s*\{([^}]*)\}/);
  assert.ok(ruleBefore, '.accent-bar::before rule missing');
  assert.match(ruleBefore[1], /width:\s*0\.36em/, '\\bar is a fixed-length rule');
  assert.match(ruleBefore[1], /border-top:\s*var\(--act-stroke\)/);
});

test('custom properties: every documented variable exists with its documented default', () => {
  const documented = [
    ['--act-script-scale', '0.68'],
    ['--act-script-gap', '0.04em'],
    ['--act-script-rise', '0.36'],
    ['--act-status-drop', '0.15'],
    ['--act-row-offset', '0.36em'],
    ['--act-stroke', 'max(1px, 0.065em)'],
    ['--act-xh', '1ex'],
    ['--act-cap', '0.72em'],
    ['--act-asc', '0.73em'],
    ['--act-angle-tail', '0.26em'],
    ['--act-twolet-kern', '-0.07em'],
  ];
  for (const [name, value] of documented) {
    assert.ok(
      css.includes(`${name}: ${value}`) || css.includes(`var(${name}, ${value})`),
      `${name} is documented as ${value} but the stylesheet never gives that default`,
    );
  }
});

test('ink heights: the measured values stay overridable, so the fallback sits at the use site', () => {
  const host = rule(':host');
  assert.ok(host, ':host rule missing');
  for (const name of ['--act-xh', '--act-cap', '--act-asc']) {
    assert.equal(
      new RegExp(`${name}\\s*:`).test(host),
      false,
      `${name} declared on :host beats the value an author inherits from :root`,
    );
    assert.equal(
      new RegExp(`var\\(${name}\\)`).test(css),
      false,
      `${name} is read without a fallback, so an unmeasured symbol loses the rule entirely`,
    );
  }
  assert.match(css, /var\(--act-xh, 1ex\)/);
  assert.match(css, /var\(--act-cap, 0\.72em\)/);
  assert.match(css, /var\(--act-asc, 0\.73em\)/);
});

test('life script: the bundled subset leads the stack, behind a range that fits it', () => {
  // The face is registered from script: Chromium ignores an @font-face that
  // lives in a shadow root's constructed stylesheet (measured), so a rule here
  // would be dead weight that reads as if it worked.
  const source = readFileSync(new URL('../src/styles.js', import.meta.url), 'utf8');
  assert.doesNotMatch(source, /@font-face\s*\{/,
    'the shadow stylesheet must not carry the face; register it with the document');
  const element = readFileSync(new URL('../src/actuarial-symbols.js', import.meta.url), 'utf8');
  assert.ok(element.includes('registerLifeScriptFont()'),
    'the element must register the bundled face when it loads');
  const life = rule('.life-script');
  assert.ok(life, '.life-script rule missing');
  assert.match(life, /font-family:\s*var\(--act-life-script-font,\s*\n?\s*"Act Life Script",/,
    'the subset has to be the first family, or a missing math face wins');
  assert.match(life, /"Latin Modern Math"/, 'the faces the manual was measured against must stay behind it');
});

test('life script: the subset is registered with the document, ranged to its three glyphs', async () => {
  const { registerLifeScriptFont, lifeScriptFamily, lifeScriptRange } =
    await import('../src/life-script-font.js');
  // A document-less import (SSR, a build step) has to be harmless.
  assert.equal(registerLifeScriptFont(null), null);
  const added = [];
  const original = globalThis.FontFace;
  globalThis.FontFace = class {
    constructor(family, source, descriptors) {
      Object.assign(this, { family, source, descriptors });
    }
  };
  try {
    const face = registerLifeScriptFont({ fonts: { add: (f) => added.push(f) } });
    assert.equal(face.family, lifeScriptFamily);
    assert.match(face.source, /^url\(data:font\/woff2;base64,[A-Za-z0-9+/=]+\)$/);
    assert.equal(face.descriptors.unicodeRange, lifeScriptRange);
    assert.equal(added.length, 1, 'the face was not added to the document');
    assert.equal(registerLifeScriptFont({ fonts: { add: () => {} } }), null, 'registration must happen once');
  } finally {
    globalThis.FontFace = original;
  }
});

test('life script: the bundled face is a WOFF2 of a size that fits a bundle', async () => {
  const { lifeScriptFont } = await import('../src/life-script-font.js');
  assert.match(lifeScriptFont, /^data:font\/woff2;base64,[A-Za-z0-9+/=]+$/);
  const bytes = Buffer.from(lifeScriptFont.slice(lifeScriptFont.indexOf(',') + 1), 'base64');
  assert.equal(bytes.subarray(0, 4).toString('latin1'), 'wOF2', 'the data URI is not a WOFF2 file');
  assert.ok(bytes.length > 1000 && bytes.length < 8000, `unexpected subset size: ${bytes.length} bytes`);
});

// The range has to cover what the parser emits, or the face is bundled for
// glyphs nothing asks for.
test('life script: the declared range is the one the parser emits', () => {
  const declared = new Set([0x2112, 0x2113, 0x1d49f]);
  for (const [tag, expected] of [['\\lx{x}', 0x2113], ['\\Lx{x}', 0x2112], ['\\Dx{x}', 0x1d49f]]) {
    const html = renderTex(tag);
    const glyph = html.match(/life-script" part="principal"><span class="accent-wrap">([^<]+)</);
    assert.ok(glyph, `${tag} did not render a script principal`);
    const code = glyph[1].codePointAt(0);
    assert.equal(code, expected, `${tag} renders U+${code.toString(16)}`);
    assert.ok(declared.has(code), `${tag} renders outside the subset's range`);
  }
});

test('README2: the styling table documents every custom property the stylesheet uses', () => {
  const README = readFileSync(new URL('../README2.md', import.meta.url), 'utf8');
  const section = README.slice(
    README.indexOf('## Styling & CSS Custom Properties'),
    README.indexOf('### Shadow Parts'),
  );
  // Declarations and fallback reads both count: the ink heights are only
  // defaults at the rules that use them, never declarations on :host.
  const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const used = new Set(
    [...code.matchAll(/--act-[a-z-]+(?=\s*:|\s*,|\))/g)].map((m) => m[0]),
  );
  const listed = new Set([...section.matchAll(/`(--act-[a-z-]+)`/g)].map((m) => m[1]));
  for (const name of used) {
    assert.ok(listed.has(name), `${name} is used but not documented in README2.md`);
  }
  for (const name of listed) {
    assert.ok(used.has(name), `${name} is documented but the stylesheet never declares it`);
  }
});

// The Documentation page's Controls table is generated from that list, so a
// property added to the stylesheet and forgotten there disappears from the
// page while README2 keeps documenting it.
test('docs: the controls table lists every custom property the stylesheet uses', () => {
  const MODULE = readFileSync(new URL('../demo/lib/macros.js', import.meta.url), 'utf8');
  const code = css.replace(/\/\*[\s\S]*?\*\//g, '');
  const used = new Set(
    [...code.matchAll(/--act-[a-z-]+(?=\s*:|\s*,|\))/g)].map((m) => m[0]),
  );
  const listed = new Set([...MODULE.matchAll(/name:\s*'(--act-[a-z-]+)'/g)].map((m) => m[1]));
  for (const name of used) {
    assert.ok(listed.has(name), `${name} is used by the stylesheet but missing from demo/lib/macros.js`);
  }
  for (const name of listed) {
    assert.ok(used.has(name), `${name} is listed in demo/lib/macros.js but the stylesheet never uses it`);
  }
});
