import { DEFAULT_BINDINGS } from './rules.js?v=2';

export const DEFAULT_CONTROLS = { ...DEFAULT_BINDINGS, Retry: 'Backquote' };
export const INPUTS = Object.keys(DEFAULT_CONTROLS);
const playInputs = Object.keys(DEFAULT_BINDINGS);
const storageKey = 'shift.bindings.1';

export function keyLabel(code) {
  const modifiers = {
    AltLeft: 'Left Alt',
    AltRight: 'Right Alt',
    ShiftLeft: 'Left Shift',
    ShiftRight: 'Right Shift',
    ControlLeft: 'Left Ctrl',
    ControlRight: 'Right Ctrl',
    Space: 'Space',
    Backquote: '`',
  };
  return modifiers[code] ?? code.replace(/^(Key|Digit)/, '').replace(/^Arrow/, 'Arrow ');
}

export function loadBindings() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const codes = playInputs.map((input) => saved?.[input]);
    if (codes.every((code) => typeof code === 'string' && code.length > 0) &&
        new Set(codes).size === playInputs.length) {
      const retryChoices = [saved.Retry, DEFAULT_CONTROLS.Retry, 'KeyR', 'KeyT', 'KeyY', 'KeyU', 'KeyI', 'KeyG'];
      const retry = retryChoices.find((code) => typeof code === 'string' && code.length > 0 && !codes.includes(code));
      return { ...Object.fromEntries(playInputs.map((input) => [input, saved[input]])), Retry: retry };
    }
  } catch {
    // The default controls remain available when browser storage is blocked.
  }
  return { ...DEFAULT_CONTROLS };
}

export function saveBindings(bindings) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(bindings));
  } catch {
    // The supplied mapping still works for the current page.
  }
}
