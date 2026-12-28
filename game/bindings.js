import { DEFAULT_BINDINGS } from './rules.js';

export const INPUTS = Object.keys(DEFAULT_BINDINGS);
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
  };
  return modifiers[code] ?? code.replace(/^(Key|Digit)/, '').replace(/^Arrow/, 'Arrow ');
}

export function loadBindings() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    const codes = INPUTS.map((input) => saved?.[input]);
    if (codes.every((code) => typeof code === 'string' && code.length > 0) &&
        new Set(codes).size === INPUTS.length) {
      return Object.fromEntries(INPUTS.map((input) => [input, saved[input]]));
    }
  } catch {
    // The default controls remain available when browser storage is blocked.
  }
  return { ...DEFAULT_BINDINGS };
}

export function saveBindings(bindings) {
  try {
    localStorage.setItem(storageKey, JSON.stringify(bindings));
  } catch {
    // The supplied mapping still works for the current page.
  }
}
