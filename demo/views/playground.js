import { renderTex } from '../../src/actuarial-symbols.js';
import { examples } from '../lib/examples.js';
import {
  getExampleId,
  getSource,
  loadExample,
  resetSource,
  setSource,
  subscribe,
} from '../lib/store.js';
import { openCheatSheet } from '../components/cheat-sheet.js';

const esc = (value) =>
  String(value ?? '').replace(/[&<>"]/g, (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[char]);

const RENDER_DELAY = 120;

export function mountPlayground(root) {
  root.innerHTML = `
    <div class="playground">
      <div class="pg-toolbar">
        <label class="pg-example">
          <span>Example</span>
          <select id="pg-example" title="Load a worked example">
            <option value="">Custom</option>
            ${examples.map((example) => `<option value="${example.id}">${esc(example.title)}</option>`).join('')}
          </select>
        </label>

        <div class="pg-tools">
          <div class="pg-tabs" role="group" aria-label="Show pane">
            <button type="button" class="small" data-view="code" aria-pressed="true" title="Edit the LaTeX source">LaTeX</button>
            <button type="button" class="small" data-view="preview" aria-pressed="false" title="Show the rendered preview">Preview</button>
          </div>
          <button type="button" class="small outline" id="pg-cheatsheet" title="Open the LaTeX cheat sheet">LaTeX cheat sheet</button>
          <button type="button" class="small outline" id="pg-copy" title="Copy the LaTeX source">Copy</button>
          <button type="button" class="small outline" id="pg-copy-html" title="Copy the source as an &lt;act-math&gt; element">Copy &lt;act-math&gt;</button>
          <button type="button" class="small outline" id="pg-reset" title="Reset to the example source">Reset</button>
        </div>
      </div>

      <div class="panes" id="pg-panes" data-view="code">
        <section class="pane pane-code">
          <div class="pane-head">
            <h2>LaTeX</h2>
            <span class="pane-meta" id="pg-meta"></span>
          </div>
          <label class="sr-only" for="pg-source">Macro source</label>
          <textarea
            id="pg-source"
            spellcheck="false"
            autocapitalize="off"
            autocomplete="off"
            autocorrect="off"
          ></textarea>
          <p class="pane-hint" id="pg-hint" hidden>
            Unknown macros are printed literally. Open the <b>LaTeX cheat sheet</b> for the full list.
          </p>
        </section>

        <div
          class="splitter"
          id="pg-splitter"
          role="separator"
          tabindex="0"
          aria-orientation="vertical"
          aria-label="Resize the code and preview panes"
          title="Drag to resize the code and preview panes"
          aria-valuemin="30"
          aria-valuemax="70"
          aria-valuenow="50"
        ></div>

        <section class="pane pane-preview">
          <div class="pane-head">
            <h2>Preview</h2>
            <div class="pane-actions">
              <label>Type
                <select id="pg-font" title="Typeface used in the preview">
                  <option value="sans">Sans</option>
                  <option value="mono">Mono</option>
                </select>
              </label>
              <label>Size
                <input id="pg-size" type="range" title="Preview size" min="1" max="2.4" step="0.05" value="1.35" />
              </label>
            </div>
          </div>
          <div class="preview" id="pg-preview"></div>
        </section>
      </div>

      <p class="pg-status" id="pg-status" role="status"></p>
    </div>
  `;

  const source = root.querySelector('#pg-source');
  const preview = root.querySelector('#pg-preview');
  const meta = root.querySelector('#pg-meta');
  const hint = root.querySelector('#pg-hint');
  const status = root.querySelector('#pg-status');
  const exampleSelect = root.querySelector('#pg-example');
  const fontSelect = root.querySelector('#pg-font');
  const sizeInput = root.querySelector('#pg-size');
  const panes = root.querySelector('#pg-panes');
  const splitter = root.querySelector('#pg-splitter');

  let renderTimer = 0;

  function render() {
    const lines = getSource().split('\n');
    let hasUnknown = false;

    // Each line is rendered through <act-math> so the notation picks up the
    // library's shadow stylesheet. Injecting renderTex() HTML into the page
    // would expose the internal class names to the baseline stylesheet.
    const fragment = document.createDocumentFragment();
    for (const line of lines) {
      const row = document.createElement('div');
      row.className = 'preview-line';
      const trimmed = line.trim();
      if (trimmed) {
        const math = document.createElement('act-math');
        math.textContent = trimmed;
        row.append(math);
        if (renderTex(trimmed).includes('\\')) hasUnknown = true;
      }
      fragment.append(row);
    }
    preview.replaceChildren(fragment);

    hint.hidden = !hasUnknown;
    const used = lines.filter((line) => line.trim()).length;
    meta.textContent = `${used} ${used === 1 ? 'line' : 'lines'}`;
  }

  function scheduleRender() {
    clearTimeout(renderTimer);
    renderTimer = setTimeout(render, RENDER_DELAY);
  }

  function syncControls() {
    const id = getExampleId();
    exampleSelect.value = examples.some((example) => example.id === id) ? id : '';
  }

  function insertAtCursor(snippet) {
    const start = source.selectionStart ?? source.value.length;
    const end = source.selectionEnd ?? start;
    const value = source.value;
    const prefix = start > 0 && !/\s/.test(value[start - 1]) ? '   ' : '';
    const inserted = `${prefix}${snippet}`;
    source.value = `${value.slice(0, start)}${inserted}${value.slice(end)}`;
    const caret = start + inserted.length;
    source.focus();
    source.setSelectionRange(caret, caret);
    setSource(source.value);
  }

  function applyPreviewStyle() {
    preview.style.fontFamily = fontSelect.value === 'mono' ? 'var(--s-font-mono)' : 'var(--s-font-sans)';
    preview.style.fontSize = `${sizeInput.value}rem`;
  }

  async function copyText(text, button, doneLabel) {
    const label = button.textContent;
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = doneLabel;
      button.textContent = doneLabel;
    } catch {
      status.textContent = 'Copy failed: select the text in the code pane and copy it manually.';
      return;
    }
    setTimeout(() => {
      button.textContent = label;
    }, 1400);
  }

  source.addEventListener('input', () => setSource(source.value));

  source.addEventListener('keydown', (event) => {
    if (event.key !== 'Tab') return;
    event.preventDefault();
    const { selectionStart: start, selectionEnd: end } = source;
    const value = source.value;
    source.value = `${value.slice(0, start)}  ${value.slice(end)}`;
    source.setSelectionRange(start + 2, start + 2);
    setSource(source.value);
  });

  exampleSelect.addEventListener('change', () => {
    if (exampleSelect.value) loadExample(exampleSelect.value);
    else syncControls();
  });

  fontSelect.addEventListener('change', applyPreviewStyle);
  sizeInput.addEventListener('input', applyPreviewStyle);

  root.querySelector('#pg-cheatsheet').addEventListener('click', () => {
    openCheatSheet({ insert: insertAtCursor });
  });

  root.querySelector('#pg-copy').addEventListener('click', (event) => {
    copyText(getSource(), event.currentTarget, 'Copied');
  });

  root.querySelector('#pg-copy-html').addEventListener('click', (event) => {
    copyText(`<act-math>${getSource().trim()}</act-math>`, event.currentTarget, 'Copied');
  });

  root.querySelector('#pg-reset').addEventListener('click', () => resetSource());

  for (const button of root.querySelectorAll('[data-view]')) {
    button.addEventListener('click', () => {
      panes.dataset.view = button.dataset.view;
      for (const other of root.querySelectorAll('[data-view]')) {
        other.setAttribute('aria-pressed', String(other === button));
      }
    });
  }

  function setSplit(percent) {
    const clamped = Math.min(70, Math.max(30, percent));
    panes.style.setProperty('--pg-split', String(clamped));
    splitter.setAttribute('aria-valuenow', String(Math.round(clamped)));
  }

  splitter.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    splitter.setPointerCapture(event.pointerId);
    const rect = panes.getBoundingClientRect();
    const onMove = (moveEvent) => setSplit(((moveEvent.clientX - rect.left) / rect.width) * 100);
    const onUp = (upEvent) => {
      splitter.releasePointerCapture(upEvent.pointerId);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
  });

  splitter.addEventListener('keydown', (event) => {
    const current = Number(splitter.getAttribute('aria-valuenow')) || 50;
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      setSplit(current - 2);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      setSplit(current + 2);
    } else if (event.key === 'Home') {
      event.preventDefault();
      setSplit(50);
    }
  });

  subscribe(() => {
    if (source.value !== getSource()) source.value = getSource();
    syncControls();
    scheduleRender();
  });

  source.value = getSource();
  syncControls();
  applyPreviewStyle();
  render();

  return {
    show() {
      syncControls();
      render();
    },
  };
}
