export const DEFAULT_SCROLL_SPEED = 8;
export const MIN_SCROLL_SPEED = 1;
export const MAX_SCROLL_SPEED = 40;

const speedKey = 'shift.scroll-speed.1';

export function normalizeScrollSpeed(value) {
  const bounded = Math.max(MIN_SCROLL_SPEED, Math.min(MAX_SCROLL_SPEED, value));
  return Math.round(bounded * 10) / 10;
}

// osu!mania's reference travel time, in seconds at speed 1.
export function noteTravelSeconds(speed) {
  return 11.485 / speed;
}

export function loadScrollSpeed() {
  try {
    const saved = localStorage.getItem(speedKey);
    if (saved !== null && Number.isFinite(Number(saved))) return normalizeScrollSpeed(Number(saved));
  } catch {
    // Speed remains available for the current page without storage.
  }
  return DEFAULT_SCROLL_SPEED;
}

export function saveScrollSpeed(speed) {
  try {
    localStorage.setItem(speedKey, String(speed));
  } catch {
    // A blocked preference store does not affect playback.
  }
}
