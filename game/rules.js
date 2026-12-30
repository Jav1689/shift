export const LANES = ['A', 'B', 'C', 'D'];
export const FX = ['FX-L', 'FX-R'];
export const DEFAULT_BINDINGS = {
  A: 'KeyQ',
  B: 'KeyW',
  'FX-L': 'AltLeft',
  C: 'KeyO',
  D: 'KeyP',
  'FX-R': 'AltRight',
};

const windows = [
  { label: 'Perfect', seconds: 0.045, points: 1000 },
  { label: 'Great', seconds: 0.09, points: 700 },
  { label: 'Good', seconds: 0.135, points: 350 },
];
const hitWindow = windows.at(-1).seconds;
export const FX_CUE_LEAD = 1.15;

export function fxWarningSide(note, time) {
  if (note.played || !note.shifted || time < note.time - FX_CUE_LEAD || time > (note.endTime ?? note.time) + hitWindow) {
    return null;
  }
  return Math.floor(note.lane / 2);
}
const centeredWindow = 0.005;
export const CLEAR_TARGET = 70;
export const START_GAUGE = 50;
const gaugeDelta = { Perfect: 2, Great: 1.4, Good: 0.6, Miss: -5, 'Wrong FX': -5 };

export class GameRun {
  constructor(chart) {
    this.notes = chart.map((note) => ({ ...note, played: false }));
    this.held = new Set();
    this.holds = new Map();
    this.results = { Perfect: 0, Great: 0, Good: 0, Miss: 0, 'Wrong FX': 0 };
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.gauge = START_GAUGE;
    this.judged = 0;
    this.nextMiss = 0;
    this.feedback = null;
  }

  isShifted(lane) {
    return this.held.has(FX[Math.floor(lane / 2)]);
  }

  press(input, time) {
    if (this.held.has(input)) return;
    this.held.add(input);

    const lane = LANES.indexOf(input);
    this.advance(time);
    if (lane === -1) return this.checkModifier(input, time);
    let candidate = null;
    let bestDistance = Infinity;
    for (let i = this.nextMiss; i < this.notes.length; i += 1) {
      const note = this.notes[i];
      if (time < note.time - hitWindow) break;
      if (note.played || note.holding || note.lane !== lane) continue;

      const distance = Math.abs(note.time - time);
      if (distance < bestDistance) {
        candidate = note;
        bestDistance = distance;
      }
    }
    if (!candidate) return;

    if (candidate.shifted !== this.isShifted(lane)) {
      return this.record(candidate, 'Wrong FX', 0, time);
    }

    const judgment = windows.find(({ seconds }) =>
      time >= candidate.time - seconds && time <= candidate.time + seconds,
    );
    if (candidate.endTime !== undefined) {
      candidate.holding = true;
      this.holds.set(lane, { note: candidate, judgment, offset: time - candidate.time });
      return { lane, holding: true };
    }
    return this.record(candidate, judgment.label, judgment.points, time);
  }

  checkModifier(input, time) {
    const side = FX.indexOf(input);
    for (const [lane, { note }] of this.holds) {
      if (Math.floor(lane / 2) === side && note.shifted !== this.isShifted(lane)) {
        this.record(note, 'Wrong FX', 0, time);
      }
    }
  }

  release(input, time) {
    if (time !== undefined) this.advance(time);
    this.held.delete(input);
    if (FX.includes(input)) return this.checkModifier(input, time);
    const hold = this.holds.get(LANES.indexOf(input));
    if (!hold) return;
    const { note, judgment, offset } = hold;
    const tail = windows.find(window => time >= note.endTime - window.seconds && time <= note.endTime + window.seconds);
    if (!tail) return this.record(note, 'Miss', 0, time);
    const result = tail.points < judgment.points ? tail : judgment;
    const error = result === tail ? time - note.endTime : offset;
    return this.record(note, result.label, result.points, time, error);
  }

  advance(time) {
    for (const { note } of this.holds.values()) {
      if (time > note.endTime + hitWindow) this.record(note, 'Miss', 0, time);
    }
    while (this.nextMiss < this.notes.length) {
      const note = this.notes[this.nextMiss];
      if (time <= note.time + hitWindow) break;
      this.nextMiss += 1;
      if (!note.played && !note.holding) this.record(note, 'Miss', 0, time);
    }
  }

  record(note, label, points, time, offset = time - note.time) {
    if (note.holding) {
      this.holds.delete(note.lane);
      note.holding = false;
    }
    note.played = true;
    if (note.endTime !== undefined && points === 0) note.broken = true;
    this.judged += 1;
    this.results[label] += 1;
    this.score += points;
    this.combo = points ? this.combo + 1 : 0;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    const nextGauge = Math.round((this.gauge + gaugeDelta[label]) * 10) / 10;
    this.gauge = Math.min(100, Math.max(0, nextGauge));
    let timing = null;
    if (points > 0 && offset < -centeredWindow - 1e-9) timing = 'Fast';
    if (points > 0 && offset > centeredWindow + 1e-9) timing = 'Late';
    this.feedback = { label, lane: note.lane, points, time, timing };
    return this.feedback;
  }

  get accuracy() {
    return this.judged === 0 ? null : this.score / (this.judged * windows[0].points);
  }

  get cleared() {
    return this.gauge >= CLEAR_TARGET;
  }
}
