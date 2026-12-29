import assert from 'node:assert/strict';
import test from 'node:test';
import { FX, LANES, GameRun } from './rules.js';
import { songCharts } from './song-charts.js';

test('the expanded song catalog includes all eleven rated charts', () => {
  assert.equal(songCharts.size, 11);
  assert.equal(songCharts.get('At the Speed of Light').artist, 'Dimrain47');
  assert.equal(songCharts.get('Flamewall').artist, 'Camellia');
  for (const chart of songCharts.values()) {
    const stars = Number.parseFloat(chart.level);
    assert.ok(stars >= 3.2 && stars <= 3.35, `${chart.title}: ${chart.level}`);
  }
});

for (const chart of songCharts.values()) {
  test(`${chart.title} can be hit from end to end with valid FX changes`, () => {
    const run = new GameRun(chart.notes);
    const previousOnSide = [null, null];
    const previousOnLane = [-Infinity, -Infinity, -Infinity, -Infinity];
    let previousTime = 0;
    let bothFx = false;

    assert.ok(chart.notes.at(-1).time >= chart.duration - 12);
    for (const { lane, shifted, time } of chart.notes) {
      assert.ok(lane >= 0 && lane < LANES.length);
      assert.ok(time >= previousTime && time + .135 < chart.duration);
      assert.ok(time - previousOnLane[lane] >= .072 - 1e-9);
      previousTime = time;
      previousOnLane[lane] = time;

      const side = Math.floor(lane / 2);
      const previous = previousOnSide[side];
      if (previous && previous.shifted !== shifted) {
        assert.ok(time - previous.time >= .6 - 1e-9, `FX transition at ${time}s`);
      }
      previousOnSide[side] = { time, shifted };
      if (shifted) run.press(FX[side], time - .05);
      else run.release(FX[side]);
      assert.equal(run.press(LANES[lane], time)?.label, 'Perfect', `Tap at ${time}s`);
      run.release(LANES[lane]);
      if (run.held.has(FX[0]) && run.held.has(FX[1])) bothFx = true;
    }

    assert.ok(bothFx);
    assert.equal(run.bestCombo, chart.notes.length);
    assert.equal(run.accuracy, 1);
    assert.equal(run.cleared, true);
    assert.ok(chart.beatGrid.every(({ time }, i, grid) => !i || grid[i - 1].time < time));
  });
}
