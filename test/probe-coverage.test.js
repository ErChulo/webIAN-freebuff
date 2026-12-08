// Every page probe in tools/pdf-deltas has to be wired into a workflow once per
// engine, and that workflow has to install the engines and the packages the
// probe loads. This test exists because the wiring fell behind twice: the three
// page probes ran in Chromium alone after they learned to take
// PLAYWRIGHT_BROWSER, and the life-script subset probe kept that variable while
// its workflow still installed only Chromium. Both were found by hand.
//
// The workflows are read as text: there is no YAML dependency in this package,
// and the only shape the test needs is the step block (`      - name: …` up to
// the next one). A probe is any tools/pdf-deltas/*.mjs that reads its engine
// from process.env.PLAYWRIGHT_BROWSER, so a new one is covered the moment it is
// written. The shared loader mentions the variable in its failure message and is
// deliberately not a probe: it measures nothing.

import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PROBE_DIR = 'tools/pdf-deltas';
const WORKFLOW_DIR = '.github/workflows';
const ENGINES = ['chromium', 'firefox', 'webkit'];

const read = (...parts) => readFileSync(join(ROOT, ...parts), 'utf8');

const probes = readdirSync(join(ROOT, PROBE_DIR))
  .filter((name) => name.endsWith('.mjs'))
  .filter((name) => read(PROBE_DIR, name).includes('process.env.PLAYWRIGHT_BROWSER'))
  .sort();

const workflows = readdirSync(join(ROOT, WORKFLOW_DIR))
  .filter((name) => name.endsWith('.yml'))
  .sort()
  .map((name) => ({ name, text: read(WORKFLOW_DIR, name) }));

// The step blocks of a workflow file, each with its name and its body.
function steps(text) {
  return text
    .split(/\n(?=      - name: )/)
    .slice(1)
    .map((body) => ({
      name: (body.match(/^ {6}- name: (.*)$/m) || [])[1] || '(unnamed)',
      body,
    }));
}

const runsProbe = (step, probe) =>
  step.body.includes(`node ${PROBE_DIR}/${probe}`);

test('there is at least one probe and the suite sees all of them', () => {
  assert.deepEqual(probes, [
    'csp.mjs',
    'engine-parity.mjs',
    'katex-coexistence.mjs',
    'life-script-subset.mjs',
    'lifecycle-reconnect.mjs',
    'mathjax-coexistence.mjs',
    'mobile-width.mjs',
    'no-has-fallback.mjs',
    'override-angle-tail.mjs',
    'override-lower-tuck.mjs',
    'prefix-height.mjs',
    'roof-containment.mjs',
    'scroll-focus.mjs',
  ]);
});

for (const probe of probes) {
  test(`${probe} runs in Chromium, Firefox and WebKit in a workflow`, () => {
    const owners = workflows.filter(({ text }) =>
      text.includes(`node ${PROBE_DIR}/${probe}`)
    );
    assert.ok(
      owners.length > 0,
      `${probe} takes PLAYWRIGHT_BROWSER but no workflow runs it`
    );

    for (const { name, text } of owners) {
      const runs = steps(text).filter((step) => runsProbe(step, probe));
      const engines = runs.map((step) => {
        const match = step.body.match(/PLAYWRIGHT_BROWSER:\s*(\S+)/);
        assert.ok(
          match,
          `${name}: the step "${step.name}" runs ${probe} without PLAYWRIGHT_BROWSER, so it only measures the default engine`
        );
        return match[1];
      });
      assert.deepEqual(
        [...engines].sort(),
        [...ENGINES].sort(),
        `${name}: ${probe} runs in ${engines.join(', ') || 'no engine'}, not all of ${ENGINES.join(', ')}`
      );
    }
  });

  test(`${probe}'s workflow installs the engines and packages it loads`, () => {
    const owners = workflows.filter(({ text }) =>
      text.includes(`node ${PROBE_DIR}/${probe}`)
    );

    for (const { name, text } of owners) {
      const install = text.match(/npx playwright install[^\n]*/);
      assert.ok(install, `${name}: no Playwright install step`);
      for (const engine of ENGINES) {
        assert.ok(
          install[0].includes(engine),
          `${name}: "${install[0].trim()}" leaves out ${engine}, which ${probe} would need`
        );
      }

      // A package the probe loads from the served tree (e.g. KaTeX) has to be
      // installed by the workflow too, or the step fails on a clean runner.
      const loaded = new Set(
        [...read(PROBE_DIR, probe).matchAll(/\/node_modules\/([a-z0-9@/._-]+?)\//g)].map(
          (match) => match[1].split('/')[0]
        )
      );
      loaded.delete('playwright');
      for (const pkg of loaded) {
        assert.ok(
          new RegExp(`\\b${pkg}@`).test(text),
          `${name}: ${probe} loads ${pkg} from node_modules but no step installs ${pkg}@<version>`
        );
      }
    }
  });
}
