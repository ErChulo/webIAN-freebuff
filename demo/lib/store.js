import { examples, defaultExampleId } from './examples.js';

const KEY = 'act-playground';
const listeners = new Set();

const initial = examples.find((example) => example.id === defaultExampleId);
let exampleId = initial?.id ?? '';
let source = initial?.code ?? '';

try {
  const saved = JSON.parse(localStorage.getItem(KEY) || 'null');
  if (saved && typeof saved.source === 'string') {
    source = saved.source;
    exampleId = typeof saved.exampleId === 'string' ? saved.exampleId : '';
  }
} catch {
  /* corrupted or unavailable storage: start from the default example */
}

function persist() {
  try {
    localStorage.setItem(KEY, JSON.stringify({ source, exampleId }));
  } catch {
    /* storage unavailable: keep the current session state only */
  }
}

function emit() {
  for (const listener of listeners) listener();
}

export function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function getSource() {
  return source;
}

export function getExampleId() {
  return exampleId;
}

export function setSource(next) {
  source = next;
  persist();
  emit();
}

export function loadExample(id) {
  const example = examples.find((entry) => entry.id === id);
  if (!example) return;
  exampleId = example.id;
  source = example.code;
  persist();
  emit();
}

/** Replaces the source from outside the example list (docs snippet, cheat sheet). */
export function openInPlayground(code) {
  exampleId = '';
  source = code;
  persist();
  emit();
}

export function resetSource() {
  loadExample(exampleId || defaultExampleId);
}

export function selectedExample() {
  return examples.find((entry) => entry.id === exampleId) ?? null;
}
