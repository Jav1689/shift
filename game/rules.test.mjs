import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_BINDINGS, FX, FX_CUE_LEAD, GameRun, LANES, fxWarningSide } from './rules.js';
import { practiceChart } from './practice.js';
import { flamewall } from './flamewall.js';

test('the default layout distinguishes the physical Alt keys', () => {
  assert.deepEqual(DEFAULT_BINDINGS, {
    A: 'KeyQ',
    B: 'KeyW',
    'FX-L': 'AltLeft',
    C: 'KeyO',
    D: 'KeyP',
    'FX-R': 'AltRight',
  });
});

test('FX-L changes only A and B, and both modifiers can be held together', () => {
  const run = new GameRun([
    { time: 1, lane: 0, shifted: true },
    { time: 1, lane: 2, shifted: false },
    { time: 2, lane: 1, shifted: true },
    { time: 2, lane: 3, shifted: true },
  ]);

  run.press('FX-L', 0.9);
  assert.equal(run.press('A', 1).label, 'Perfect');
  assert.equal(run.press('C', 1).label, 'Perfect');
  run.press('FX-R', 1.9);
  assert.equal(run.press('B', 2).label, 'Perfect');
  assert.equal(run.press('D', 2).label, 'Perfect');
});

test('pressing FX after BT does not change the judgment', () => {
  const run = new GameRun([{ time: 1, lane: 0, shifted: true }]);

  assert.equal(run.press('A', 1).label, 'Wrong FX');
  run.press('FX-L', 1.001);
  assert.equal(run.press('A', 1.002), undefined);
  assert.equal(run.score, 0);
  assert.equal(run.results['Wrong FX'], 1);
});

test('only an unresolved FX note inside the 1.15-second cue window can trigger a warning', () => {
  const note = { lane: 2, time: 4, shifted: true, played: false };
  assert.equal(fxWarningSide(note, 4 - FX_CUE_LEAD - .01), null);
  assert.equal(fxWarningSide(note, 4 - FX_CUE_LEAD), 1);
  assert.equal(fxWarningSide({ ...note, lane: 1 }, 2.95), 0);
  assert.equal(fxWarningSide({ ...note, shifted: false }, 3.5), null);
  assert.equal(fxWarningSide({ ...note, played: true }, 4), null);
  assert.equal(fxWarningSide(note, 4.14), null);
});

test('the modifier must still be held for a shifted note and released for a plain note', () => {
  const run = new GameRun([
    { time: 1, lane: 2, shifted: true },
    { time: 2, lane: 3, shifted: false },
  ]);

  run.press('FX-R', 0.9);
  run.release('FX-R');
  assert.equal(run.press('C', 1).label, 'Wrong FX');
  run.press('FX-R', 1.9);
  assert.equal(run.press('D', 2).label, 'Wrong FX');
});

test('judgment windows include both boundaries and report the direction of a timed hit', () => {
  const time = 31.5;
  const cases = [
    [0.045, 'Perfect'],
    [0.046, 'Great'],
    [0.09, 'Great'],
    [0.091, 'Good'],
    [0.135, 'Good'],
    [0.136, undefined],
  ];
  for (const [offset, expected] of cases) {
    for (const direction of [-1, 1]) {
      const run = new GameRun([{ time, lane: 0, shifted: false }]);
      const hit = run.press('A', time + direction * offset);
      assert.equal(hit?.label, expected);
      assert.equal(hit?.timing, expected && (direction < 0 ? 'Fast' : 'Late'));
    }
  }
  const centered = new GameRun([{ time, lane: 0, shifted: false }]);
  assert.equal(centered.press('A', time + 0.005).timing, null);
  const shifted = new GameRun([{ time, lane: 0, shifted: true }]);
  assert.equal(shifted.press('A', time - 0.05).timing, null);
});

function playNote(run, { lane, shifted, time, endTime }) {
  for (const { note } of run.holds.values()) {
    if (note.endTime <= time) assert.equal(run.release(LANES[note.lane], note.endTime).label, 'Perfect');
  }
  const fx = FX[Math.floor(lane / 2)];
  if (shifted) run.press(fx, time);
  else run.release(fx, time);
  const hit = run.press(LANES[lane], time);
  if (endTime) assert.ok(hit.holding);
  else {
    assert.equal(hit?.label, 'Perfect', `Tap at ${time}s`);
    run.release(LANES[lane], time);
  }
}

test('hold score uses the weaker endpoint and a broken hold is judged once', () => {
  const chart = [{ time: 1, endTime: 2, lane: 0, shifted: true }];
  for (const [start, end, label] of [[1, 2, 'Perfect'], [.93, 2, 'Great'], [1, 2.12, 'Good'], [1, 1.5, 'Miss'], [1, 2.2, 'Miss']]) {
    const run = new GameRun(chart);
    run.press('FX-L', .8);
    run.press('A', start);
    run.advance(1.5);
    assert.equal(fxWarningSide(run.notes[0], 1.5), 0);
    run.release('A', end);
    assert.equal(Boolean(run.notes[0].broken), label === 'Miss');
    run.advance(3);
    assert.equal(run.judged, 1);
    assert.equal(run.feedback.label, label);
  }
  const run = new GameRun(chart);
  run.press('FX-L', .9);
  run.press('A', 1);
  run.release('FX-L', 1.5);
  assert.equal(run.notes[0].broken, true);
  run.release('A', 2);
  assert.equal(run.feedback.label, 'Wrong FX');
  assert.equal(run.judged, 1);
});

test('a skipped hold stays broken through its tail without scoring twice', () => {
  const run = new GameRun([{ time: 1, endTime: 2, lane: 0, shifted: false }]);
  run.advance(1.2);
  assert.equal(run.notes[0].broken, true);
  run.press('A', 1.5);
  run.release('A', 2);
  run.advance(2.2);
  assert.equal(run.results.Miss, 1);
  assert.equal(run.judged, 1);
});

test('the practice chart contains all eight note types and can be played through', () => {
  const noteTypes = new Set(practiceChart.map(({ lane, shifted }) => `${lane}:${shifted}`));
  const run = new GameRun(practiceChart);
  assert.equal(noteTypes.size, 8);

  for (const note of practiceChart) playNote(run, note);

  assert.equal(run.bestCombo, practiceChart.length);
  assert.equal(run.accuracy, 1);
  assert.equal(run.gauge, 100);
  assert.equal(run.cleared, true);
});

test('the clear gauge is independent of combo and does not end a practice run', () => {
  const chart = Array.from({ length: 14 }, (_, index) => ({ time: index, lane: 0, shifted: false }));
  const run = new GameRun(chart);
  assert.equal(run.gauge, 50);
  run.advance(12);
  assert.equal(run.gauge, 0);
  assert.equal(run.cleared, false);
  assert.equal(run.press('A', 13).label, 'Perfect');
  assert.equal(run.gauge, 2);
});

test('Flamewall is playable with at least 600 ms between changes on each FX side', () => {
  const run = new GameRun(flamewall.notes);
  const previousOnSide = [null, null];
  const previousOnLane = [null, null, null, null];
  let jackCount = 0;

  assert.equal(Math.floor(flamewall.duration), 410);
  assert.ok(flamewall.notes.at(-1).time > 405);
  assert.ok(flamewall.notes.at(-1).time + .135 < flamewall.duration);

  for (const note of flamewall.notes) {
    const { lane, shifted, time } = note;
    const side = Math.floor(lane / 2);
    const previous = previousOnSide[side];
    if (previous && previous.shifted !== shifted) {
      assert.ok(time - previous.time >= 0.6 - 1e-9, `FX transition at ${time}s`);
    }
    if (previousOnLane[lane]) {
      const gap = time - previousOnLane[lane].time;
      assert.ok(gap > 0, `Duplicate lane at ${time}s`);
      if (gap <= .2 + 1e-9) jackCount += 1;
    }
    previousOnSide[side] = note;
    previousOnLane[lane] = note;

    playNote(run, note);
  }

  for (const { note } of run.holds.values()) run.release(LANES[note.lane], note.endTime);
  assert.ok(jackCount > 0);
  assert.equal(run.bestCombo, flamewall.notes.length);
  assert.equal(run.cleared, true);
});

test('Flamewall re-anchors the beat grid at tempo changes', () => {
  const { beatGrid } = flamewall;
  for (const [index, line] of beatGrid.entries()) {
    assert.ok(!index || beatGrid[index - 1].time < line.time);
  }
  const bridge = beatGrid.findIndex(({ time }) => time === 157.487);
  const finale = beatGrid.findIndex(({ time }) => time === 232.325);
  assert.equal(beatGrid[bridge].measure, true);
  assert.equal(beatGrid[finale].measure, true);
  assert.ok(Math.abs(beatGrid[bridge + 1].time - 157.487 - 60 / 185) < 1e-9);
  assert.ok(Math.abs(beatGrid[finale + 1].time - 232.725) < 1e-9);
});
