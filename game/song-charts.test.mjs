import assert from 'node:assert/strict';
import test from 'node:test';
import { FX, LANES, GameRun } from './rules.js';
import { easyCharts, lnCharts, masterCharts, songCharts } from './song-charts.js';

test('the expanded song catalog includes all eleven rated charts', () => {
  assert.equal(songCharts.size, 11);
  assert.equal(songCharts.get('At the Speed of Light').artist, 'Dimrain47');
  assert.equal(songCharts.get('Flamewall').artist, 'Camellia');
  for (const chart of songCharts.values()) {
    const stars = Number.parseFloat(chart.level);
    assert.ok(stars >= 3.2 && stars <= 3.5, `${chart.title}: ${chart.level}`);
  }
});

test('each song has an easier chart with independent scores and matching audio timing', () => {
  for (const chart of songCharts.values()) {
    const easy = easyCharts.get(chart.title);
    assert.notEqual(easy.id, chart.id);
    assert.equal(easy.duration, chart.duration);
    assert.ok(Math.abs(Number.parseFloat(easy.level) - 2) < .2);
    assert.ok(easy.notes.length < chart.notes.length);
    const times = new Set(chart.notes.map(note => note.time));
    assert.ok(easy.notes.every(note => times.has(note.time)));
  }
});

test('LN variants have independent scores, paired notes and staggered holds', () => {
  for (const chart of songCharts.values()) {
    const ln = lnCharts.get(chart.title);
    assert.equal(ln.id, chart.id + '-ln');
    assert.equal(ln.duration, chart.duration);
    const holds = ln.notes.filter(note => note.endTime);
    assert.equal(holds.length, ln.holdCount);
    assert.ok(holds.length > chart.holdCount * 2);
    assert.ok(holds.some((n, i) => i && n.time === holds[i-1].time && n.endTime === holds[i-1].endTime));
    assert.ok(holds.some((n, i) => i && n.time > holds[i-1].time && n.time < holds[i-1].endTime));
  }
});

for (const chart of [...songCharts.values(), ...easyCharts.values(), ...lnCharts.values(), ...masterCharts.values()]) {
  test(`${chart.title} ${chart.level} can be hit from end to end with valid FX changes`, () => {
    const run = new GameRun(chart.notes);
    // Overlapping holds can end in the opposite order to their presses.
    function releaseThrough(time) {
      const due = [...run.holds.values()].map(h => h.note)
        .filter(n => n.endTime <= time).sort((a, b) => a.endTime - b.endTime);
      for (const note of due) {
        assert.equal(run.release(LANES[note.lane], note.endTime)?.label, 'Perfect');
      }
    }
    const previousOnSide = [null, null];
    const previousOnLane = [-Infinity, -Infinity, -Infinity, -Infinity];
    let previousTime = 0;
    let bothFx = false;

    assert.ok(chart.notes.at(-1).time >= chart.duration - 12);
    assert.ok(chart.notes.some(note => note.endTime && note.shifted));
    assert.ok(chart.notes.some(note => note.endTime && !note.shifted));
    for (const { lane, shifted, time, endTime } of chart.notes) {
      assert.ok(lane >= 0 && lane < LANES.length);
      assert.ok(time >= previousTime && time + .135 < chart.duration);
      assert.ok(time - previousOnLane[lane] >= .072 - 1e-9);
      previousTime = time;
      previousOnLane[lane] = endTime ?? time;
      if (endTime) assert.ok(endTime > time + .3 && endTime < chart.duration - .135);

      const side = Math.floor(lane / 2);
      const previous = previousOnSide[side];
      if (previous && previous.shifted !== shifted) {
        assert.ok(time - previous.time >= .6 - 1e-9, `FX transition at ${time}s`);
      }
      previousOnSide[side] = { time: Math.max(previous?.time ?? 0, endTime ?? time), shifted };
      releaseThrough(time);
      if (shifted) run.press(FX[side], time);
      else run.release(FX[side], time);
      const hit = run.press(LANES[lane], time);
      if (endTime) assert.ok(hit.holding);
      else {
        assert.equal(hit?.label, 'Perfect', `Tap at ${time}s`);
        run.release(LANES[lane], time);
      }
      if (run.held.has(FX[0]) && run.held.has(FX[1])) bothFx = true;
    }

    releaseThrough(Infinity);
    assert.ok(bothFx);
    assert.equal(run.bestCombo, chart.notes.length);
    assert.equal(run.accuracy, 1);
    assert.equal(run.cleared, true);
    assert.ok(chart.beatGrid.every(({ time }, i, grid) => !i || grid[i - 1].time < time));
  });
}
