import { songChartData } from './song-chart-data.js';
import { easyPatterns } from './easy-patterns.js';
import { withHolds } from './holds.js?v=8';

const fxCues = {
  plain: 'Release both FX keys for the white notes.',
  left: 'Hold FX-L for the orange notes. C and D stay plain.',
  right: 'Hold FX-R for the orange notes. A and B stay plain.',
  both: 'Hold both FX keys through the orange phrase.',
};

const trackColors = [
  ['#dbedff', '#79b7ef', '#315b83', '#141e37'],
  ['#e2fff6', '#74d3bb', '#2f6965', '#192d3b'],
  ['#faeaff', '#d59ce9', '#694b86', '#231e3f'],
  ['#ffedc5', '#dda274', '#734a3d', '#241e30'],
  ['#fdf1c6', '#edc886', '#83673b', '#332733'],
  ['#e3f3ff', '#89c5eb', '#355683', '#202039'],
  ['#e4fff7', '#76c7c3', '#32676f', '#19273d'],
  ['#f6e7ff', '#b0a2f1', '#544684', '#272445'],
  ['#ffe3b3', '#d47651', '#763947', '#291d35'],
  ['#ffe8ed', '#ed98b4', '#804d71', '#321e3b'],
  ['#faf3d8', '#e5a16c', '#80494e', '#211c31'],
];

// The data stores timestamps in milliseconds and chords as A–D strings.
// Lowercase letters require the FX modifier on that lane's side.
function expandNotes(rows) {
  return rows.flatMap(([time, targets]) => Array.from(targets, (target) => ({
    time: time / 1000,
    lane: 'ABCD'.indexOf(target.toUpperCase()),
    shifted: target === target.toLowerCase(),
  })));
}

export const easyCharts = new Map();
// Occupancy on the partner lane limits where a tap can become a chord.
function masterChart(expert, number) {
  const nextOnLane = Array(4).fill(Infinity);
  const freeUntil = Array(expert.notes.length);
  for (let i = expert.notes.length - 1; i >= 0; i--) {
    const note = expert.notes[i];
    freeUntil[i] = nextOnLane[note.lane ^ 1];
    nextOnLane[note.lane] = note.time;
  }
  const notes = [];
  const occupiedUntil = Array(4).fill(-Infinity);
  const beats = new Set(expert.beatGrid.map(beat => beat.time));
  expert.notes.forEach((note, i) => {
    notes.push(note);
    occupiedUntil[note.lane] = note.endTime ?? note.time;
    const lane = note.lane ^ 1;
    const single = expert.notes[i - 1]?.time !== note.time && expert.notes[i + 1]?.time !== note.time;
    if (single && (beats.has(note.time) || i % 4 === 0) &&
        note.time - occupiedUntil[lane] >= .14 && freeUntil[i] - note.time >= .14) {
      notes.push({ time: note.time, lane, shifted: note.shifted });
      occupiedUntil[lane] = note.time;
    }
  });
  return { ...expert, id: expert.id + '-master', tier: 'Master', notes,
    level: masterRatings[number - 1].toFixed(2) + '★', style: 'Beat accents, chord runs and holds' };
}

const masterRatings = [3.37, 3.59, 3.27, 3.47, 3.59, 3.46, 3.67, 3.41, 3.48, 3.45, 3.45];
export const masterCharts = new Map();
export const lnCharts = new Map();
export const songCharts = new Map(songChartData.map((data) => {
  const [light, accent, mid, dark] = trackColors[data.number - 1];
  const chart = {
    id: data.number === 11 ? 'at-the-speed-of-light' : `tera-io-${data.number}`,
    title: data.title,
    artist: data.artist,
    tempo: data.tempo,
    style: data.style,
    duration: data.duration / 1000,
    shortestBeat: data.shortestBeat,
    beatGrid: data.grid.map(([time, measure]) => ({ time: time / 1000, measure: Boolean(measure) })),
    artwork: { 'cover-light': light, 'cover-accent': accent, 'cover-mid': mid, 'cover-dark': dark },
    notes: expandNotes(data.rows),
    section(time) {
      const mode = data.sections.findLast(([start]) => time * 1000 >= start)?.[1] ?? 'plain';
      return { name: mode, cue: fxCues[mode] };
    },
  };
  const easy = easyPatterns[data.number];
  const anchors = expandNotes(easy.rows);
  lnCharts.set(data.title, withHolds({
    ...chart,
    id: chart.id + '-ln', tier: 'LN',
    notes: anchors,
    style: 'Long notes · Overlapping holds, paired releases and taps under holds',
  }));
  easyCharts.set(data.title, withHolds({
    ...chart,
    id: chart.id + '-easy', tier: 'Easy',
    notes: anchors,
    style: 'Steady singles, accent chords and spaced holds',
  }));
  const expert = { ...withHolds(chart), tier: 'Expert' };
  masterCharts.set(data.title, masterChart(expert, data.number));
  return [data.title, expert];
}));
