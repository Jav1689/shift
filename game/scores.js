const storagePrefix = 'shift.scores.1.';
export const SCORE_LIMIT = 10;
const sessionScores = new Map();

export function gradeForAccuracy(accuracy) {
  if (accuracy === 1) return 'SS';
  if (accuracy >= .95) return 'S';
  if (accuracy >= .90) return 'A';
  if (accuracy >= .80) return 'B';
  if (accuracy >= .70) return 'C';
  return 'D';
}

export function formatAccuracy(accuracy) {
  if (accuracy === null) return '–';
  const percent = Math.floor(accuracy * 10_000 + 1e-9) / 100;
  return `${percent.toFixed(2)}%`;
}

function validScore(entry) {
  return entry && Number.isSafeInteger(entry.score) && entry.score >= 0 &&
    Number.isFinite(entry.accuracy) && entry.accuracy >= 0 && entry.accuracy <= 1 &&
    Number.isSafeInteger(entry.bestCombo) && entry.bestCombo >= 0 &&
    Number.isSafeInteger(entry.playedAt) && entry.playedAt >= 0;
}

function compareScores(a, b) {
  return b.score - a.score || b.bestCombo - a.bestCombo || a.playedAt - b.playedAt;
}

export function livePosition(scores, run) {
  const current = { score: run.score, bestCombo: run.bestCombo, playedAt: Infinity };
  const position = scores.findIndex((entry) => compareScores(current, entry) < 0);
  return position === -1 ? scores.length : position;
}

export function readScores(chartId) {
  if (sessionScores.has(chartId)) return sessionScores.get(chartId);
  try {
    const scores = JSON.parse(localStorage.getItem(storagePrefix + chartId));
    if (Array.isArray(scores)) return scores.filter(validScore).sort(compareScores).slice(0, SCORE_LIMIT);
  } catch {
    // A missing or unreadable board starts empty.
  }
  return [];
}

export function saveScore(chartId, { score, accuracy, bestCombo }) {
  const entry = { score, accuracy, bestCombo, playedAt: Date.now() };
  if (!validScore(entry)) return null;
  const scores = [...readScores(chartId), entry].sort(compareScores).slice(0, SCORE_LIMIT);
  try {
    localStorage.setItem(storagePrefix + chartId, JSON.stringify(scores));
    sessionScores.delete(chartId);
  } catch {
    sessionScores.set(chartId, scores);
  }
  const index = scores.indexOf(entry);
  return index < 0 ? null : index + 1;
}
