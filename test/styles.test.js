import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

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
  assert.equal(
    /font-size:\s*var\(--act-script-scale\)\s*;/.test(css),
    false,
    'unitless --act-script-scale is not a valid font size',
  );
});

test('scripts: the scale is applied once, never again on the angle or the status', () => {
  for (const selector of ['.angl', '.roof', '.overline', '.scripts', '.principal']) {
    const body = rule(selector);
    assert.ok(body, `${selector} rule missing`);
    assert.equal(/font-size/.test(body), false, `${selector} must not resize its content a second time`);
  }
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
  assert.match(rule('.accent-due'), /vertical-align:\s*calc\(1ex \+ 0\.09em\)/);
  assert.match(rule('.accent-due'), /left:\s*50%/);
});

test('angle: the bracket keeps the enclosed baseline and runs past it', () => {
  const angl = rule('.angl');
  assert.ok(angl, '.angl rule missing');
  const height = angl.match(/height:\s*([\d.]+)em/);
  assert.ok(height, '.angl has no height');
  // A box shorter than the drawn bracket puts the bar close to the enclosed
  // symbol and lets the right stroke end below the symbol's baseline, which is
  // where actuarialangle takes it.
  assert.ok(Number(height[1]) < 0.5, 'the angle box must not reach the cap height');
  assert.match(angl, /line-height:\s*[\d.]+em/);
  assert.match(angl, /border-right:\s*var\(--act-stroke\)/);
});

test('precedence: an index over an actuarial angle clears the top rule', () => {
  const over = css.match(/\.preced-wrap:has\(\.angl\) > \.preced-num:first-child\s*\{([^}]*)\}/);
  assert.ok(over, 'index-over-angle rule missing');
  assert.match(over[1], /bottom:\s*calc\(100% - 0\.13em\)/);
});

test('precedence: the stacked number is tucked toward the status letter', () => {
  const top = css.match(/\.preced-wrap > \.preced-num:first-child\s*\{([^}]*)\}/);
  assert.ok(top, 'stacked-above precedence rule missing');
  assert.match(top[1], /bottom:\s*calc\(100% - 0\.34em\)/, 'the number hangs a full ascent above the letter');
  const below = css.match(/\.preced-wrap > \.preced-num:last-child\s*\{([^}]*)\}/);
  assert.ok(below, 'stacked-below precedence rule missing');
  assert.match(below[1], /top:\s*100%/);
});

test('custom properties: every documented variable exists with its documented default', () => {
  const documented = [
    ['--act-script-scale', '0.68'],
    ['--act-script-gap', '0.04em'],
    ['--act-script-rise', '0.36'],
    ['--act-status-drop', '0.15'],
    ['--act-row-offset', '0.36em'],
    ['--act-stroke', 'max(1px, 0.065em)'],
    ['--act-twolet-kern', '-0.07em'],
  ];
  for (const [name, value] of documented) {
    assert.ok(
      css.includes(`${name}: ${value}`),
      `${name} is documented as ${value} but the stylesheet does not declare it`,
    );
  }
});

test('README2: the styling table documents every custom property the stylesheet uses', () => {
  const README = readFileSync(new URL('../README2.md', import.meta.url), 'utf8');
  const section = README.slice(
    README.indexOf('## Styling & CSS Custom Properties'),
    README.indexOf('### Shadow Parts'),
  );
  const used = new Set([...css.matchAll(/(--act-[a-z-]+):/g)].map((m) => m[1]));
  const listed = new Set([...section.matchAll(/`(--act-[a-z-]+)`/g)].map((m) => m[1]));
  for (const name of used) {
    assert.ok(listed.has(name), `${name} is used but not documented in README2.md`);
  }
  for (const name of listed) {
    assert.ok(used.has(name), `${name} is documented but the stylesheet never declares it`);
  }
});
