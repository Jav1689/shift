export const BPM = 120;
export const BEAT_SECONDS = 60 / BPM;
export const PRACTICE_BEATS = 64;
export const COUNT_IN_BEATS = 4;
export const practiceArtwork = {
  'cover-light': '#dceeff',
  'cover-accent': '#8dd6ff',
  'cover-mid': '#2c5c82',
  'cover-dark': '#11213a',
};

// Each measure contains an offset in beats and the note targets on that beat.
// Lowercase targets require the matching FX key to be held.
const measures = [
  [[0, 'A'], [1, 'B'], [2, 'C'], [3, 'D']],
  [[0, 'D'], [1, 'C'], [2, 'B'], [3, 'A']],
  [[0, 'A'], [1, 'C'], [2, 'B'], [3, 'D']],
  [[0, 'AC'], [1, 'BD'], [2, 'AD']],
  [[1, 'a'], [2, 'b'], [3, 'a']],
  [[0, 'b'], [1, 'a'], [2, 'bC'], [3, 'aD']],
  [[0, 'a'], [0.5, 'b'], [1.5, 'a'], [2, 'C'], [3, 'D']],
  [[0, 'aD'], [1, 'bC'], [2, 'B'], [3, 'A']],
  [[1, 'c'], [2, 'd'], [3, 'c']],
  [[0, 'd'], [1, 'c'], [2, 'Ad'], [3, 'Bc']],
  [[0, 'c'], [0.5, 'd'], [1.5, 'c'], [2, 'A'], [3, 'B']],
  [[0, 'Ad'], [1, 'Bc'], [2, 'C'], [3, 'D']],
  [[0, 'aC'], [1, 'bD'], [2, 'Ac'], [3, 'Bd']],
  [[0, 'ac'], [1, 'bd'], [2, 'ad'], [3, 'bc']],
  [[0, 'ad'], [0.5, 'b'], [1.5, 'c'], [2, 'A'], [2.5, 'D'], [3, 'B']],
  [[0, 'aC'], [1, 'Bd'], [2, 'bc'], [3, 'AD']],
];

export const practiceChart = measures.flatMap((measure, bar) =>
  measure.flatMap(([beat, targets]) => Array.from(targets, (target) => ({
    time: (bar * 4 + beat) * BEAT_SECONDS,
    lane: 'ABCD'.indexOf(target.toUpperCase()),
    shifted: target === target.toLowerCase(),
  }))),
);

for (const [start, end] of [[4, 5], [8.5, 9], [16.5, 17], [26, 26.5]]) {
  practiceChart.find(note => note.time === start).endTime = end;
}

export function practiceSection(time) {
  if (time < 3) return { name: 'Plain notes', cue: 'Tap the lane key at the hit line.' };
  if (time < 8) return { name: 'Holds', cue: 'Hold the long bar. Release when its tail reaches the line.' };
  if (time < 16) return { name: 'Left FX', cue: 'Hold FX-L before marked A and B notes.' };
  if (time < 24) return { name: 'Right FX', cue: 'Hold FX-R before marked C and D notes.' };
  return { name: 'Both sides', cue: 'Read each side separately. Both FX keys can be held together.' };
}

export const practice = {
  id: 'first-shift',
  title: 'First Shift',
  artist: 'Shift',
  level: 'Practice',
  tempo: '120 BPM',
  duration: PRACTICE_BEATS * BEAT_SECONDS,
  shortestBeat: BEAT_SECONDS,
  beatGrid: Array.from({ length: PRACTICE_BEATS + COUNT_IN_BEATS }, (_, index) => {
    const beat = index - COUNT_IN_BEATS;
    return { time: beat * BEAT_SECONDS, measure: beat % 4 === 0 };
  }),
  artwork: practiceArtwork,
  notes: practiceChart,
  holdCount: 4,
  section: practiceSection,
};
