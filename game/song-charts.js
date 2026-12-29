import { songChartData } from './song-chart-data.js';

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
export const songCharts = new Map(songChartData.map((data) => {
  const [light, accent, mid, dark] = trackColors[data.number - 1];
  return [data.title, {
    id: data.number === 11 ? 'at-the-speed-of-light' : `tera-io-${data.number}`,
    title: data.title,
    artist: data.artist,
    level: `${data.stars.toFixed(2)}★`,
    tempo: data.tempo,
    style: data.style,
    duration: data.duration / 1000,
    shortestBeat: data.shortestBeat,
    beatGrid: data.grid.map(([time, measure]) => ({ time: time / 1000, measure: Boolean(measure) })),
    artwork: { 'cover-light': light, 'cover-accent': accent, 'cover-mid': mid, 'cover-dark': dark },
    notes: data.rows.flatMap(([time, targets]) => Array.from(targets, (target) => ({
      time: time / 1000,
      lane: 'ABCD'.indexOf(target.toUpperCase()),
      shifted: target === target.toLowerCase(),
    }))),
    section(time) {
      const mode = data.sections.findLast(([start]) => time * 1000 >= start)?.[1] ?? 'plain';
      return { name: mode, cue: fxCues[mode] };
    },
  }];
}));
