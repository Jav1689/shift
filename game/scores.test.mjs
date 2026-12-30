import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_CONTROLS, loadBindings, saveBindings } from './bindings.js';
import { formatAccuracy, gradeForAccuracy, livePosition, readScores, saveScore, SCORE_LIMIT } from './scores.js';

test('live position follows saved score ordering and preserves existing ties', () => {
  const scores = [{ score: 5000, bestCombo: 5, playedAt: 1 }, { score: 3000, bestCombo: 3, playedAt: 2 }];
  assert.equal(livePosition(scores, { score: 3000, bestCombo: 3 }), 2);
  assert.equal(livePosition(scores, { score: 3000, bestCombo: 4 }), 1);
  assert.equal(livePosition(scores, { score: 6000, bestCombo: 3 }), 0);
});

const storage = new Map();
globalThis.localStorage = {
  getItem: (key) => storage.get(key) ?? null,
  setItem: (key, value) => storage.set(key, value),
};

test('grade thresholds are inclusive and only perfect accuracy earns SS', () => {
  const thresholds = [[1, 'SS'], [.9999, 'S'], [.95, 'S'], [.9499, 'A'], [.90, 'A'],
    [.8999, 'B'], [.80, 'B'], [.7999, 'C'], [.70, 'C'], [.6999, 'D'], [0, 'D']];
  for (const [accuracy, expected] of thresholds) assert.equal(gradeForAccuracy(accuracy), expected);
  assert.equal(formatAccuracy(.949999), '94.99%');
  assert.equal(formatAccuracy(.95), '95.00%');
});

test('each chart keeps its own ten best scores, with combo breaking score ties', () => {
  const runs = [90, 200, 220, 235, 270, 335, 440, 560, 640, 800, 900];
  for (const score of runs) saveScore('current', { score, accuracy: score / 1000, bestCombo: 1 });
  assert.equal(saveScore('current', { score: 900, accuracy: .90, bestCombo: 2 }), 1);
  assert.equal(saveScore('current', { score: 0, accuracy: 0, bestCombo: 0 }), null);
  assert.equal(saveScore('original', { score: 1000, accuracy: 1, bestCombo: 1 }), 1);
  const scores = readScores('current');
  assert.equal(scores.length, SCORE_LIMIT);
  assert.deepEqual(scores.slice(0, 2).map(({ score, bestCombo }) => [score, bestCombo]), [[900, 2], [900, 1]]);
  assert.deepEqual(readScores('original').map(({ score }) => score), [1000]);
  assert.deepEqual(readScores('unplayed'), []);
});

test('older bindings get a retry key without losing player choices', () => {
  const { Retry, ...oldBindings } = DEFAULT_CONTROLS;
  saveBindings({ ...oldBindings, A: 'KeyD' });
  assert.deepEqual(loadBindings(), { ...DEFAULT_CONTROLS, A: 'KeyD' });
  saveBindings({ ...oldBindings, A: Retry });
  const migrated = loadBindings();
  assert.equal(migrated.A, Retry);
  assert.notEqual(migrated.Retry, Retry);
  saveBindings({ ...migrated, Retry: 'F2' });
  assert.equal(loadBindings().Retry, 'F2');
});
