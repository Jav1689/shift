const firstDownbeat = 1622;
const tickMs = 200;
const ticksPerBar = 8;

// Each token is one tick on the reference grid. A dot is a rest.
// Uppercase is a plain tap. Lowercase is an FX tap on the same lane.
const measures = [
  // Opening: singles and two-note accents.
  'A . C . B . D .',
  'B . . A C . D .',
  'A . . D B . . C',
  'AD . B . C . A C',
  'D . B . C . A .',
  'C . . D A . B .',
  'D . . A C . . B',
  '. C AD . . . . .',
  '. . . . . B D C',

  // FX-L answers the plain right hand.
  'aD . . C b . D .',
  'bC . . D a . C .',
  'A . . D B . C .',
  'bD . . C a . D .',
  'aC . . D b . C .',
  'B . . C A . D .',
  'bC . . D a . C .',
  'aD . C . b . D .',

  // The drums settle into a regular pulse, with an occasional pickup.
  'AD . B . C . D .',
  'BC . A . D . B .',
  'AC . D . B . C .',
  'BD . C . A . D .',
  'AD . C . B . A .',
  'BC . D . A . B D',
  'AC . BD . C . A .',

  // FX-R takes over while the left hand stays plain.
  'Bc . A . d . B .',
  'Ad . B . c . A .',
  'BD . A . C . B .',
  'AC . B . D . A .',
  'Ad . . . c . . A',
  'Bc . A . d . B .',
  'Ad . B . c . A .',
  'BC . A . D . B .',
  'Ac . B . d . A .',
  'Bd . A . c . B .',
  'AD . B . C . A .',
  'Bc . A . d . B .',
  'Ad . B . c . A .',

  // Drop the modifier for the flowing single-note runs.
  'B . D A . C . B',
  'C . A D . B . C',
  'A . C B . D . A',
  'D . B C . A . D',
  'A . D B . C . B',
  'D . A C . B . D',
  'aC . D . b . C .',
  'Ad . B . c . A .',
  'bD . C . a . D .',
  'Bc . A . d . . .',
  'A B C . . D . B',

  // Short FX phrases separated by plain fills and clear release points.
  'D . AC . . B . C',
  'b . aC . . D . b',
  'C . BD . . A . B',
  'c . Ad . . B . c',
  'A . BC . . D . C',
  'a . bD . . C . C',
  'BD . A . C . D .',
  'd . B . Ac . d .',
  'A . . . BC . D .',
  'b . . . aD . C .',
  'BC . A . D . B .',
  'Ad . B . c . A .',
  'bC . D . a . B .',
  'Bc . A . d . B .',
  'A . . . D . . .',
  '. . . . B C D .',

  // Climax: both modifiers together on a few downbeats, with room to release.
  'ac . b . d . a .',
  'BD . A . C . B .',
  'bd . c . a . d .',
  'AC . B . D . A .',
  'ad . b . c . d .',
  'BC . D . A . C .',
  'bc . d . a . c .',
  '. . AD . . B C .',
  'aD . C . b . AC .',
  'bd . a . c . ad .',
];

const sections = [
  [0, 'Play the white notes.'],
  [9, 'Hold FX-L before orange notes on A or B.'],
  [17, 'Release FX for the white-note runs.'],
  [24, 'Hold FX-R before orange notes on C or D.'],
  [37, 'Watch for the side cues as the FX phrases trade hands.'],
  [64, 'Hold both FX keys for orange chords across both sides.'],
];

export const flamewall = {
  title: 'Flamewall',
  artist: 'Camellia',
  tempo: '300 BPM · 150 BPM feel',
  duration: (firstDownbeat + measures.length * ticksPerBar * tickMs) / 1000,
  beatOffset: firstDownbeat / 1000,
  beatSeconds: 0.4,
  artwork: {
    'cover-light': '#ffe3b3',
    'cover-accent': '#d47651',
    'cover-mid': '#763947',
    'cover-dark': '#291d35',
  },
  notes: measures.flatMap((measure, bar) => measure.split(' ').flatMap((targets, tick) =>
    targets === '.' ? [] : Array.from(targets, (target) => ({
      time: (firstDownbeat + (bar * ticksPerBar + tick) * tickMs) / 1000,
      lane: 'ABCD'.indexOf(target.toUpperCase()),
      shifted: target === target.toLowerCase(),
    })))),
  section(time) {
    const bar = (time * 1000 - firstDownbeat) / (ticksPerBar * tickMs);
    const [name, cue] = sections.findLast(([start]) => bar >= start) ?? sections[0];
    return { name, cue };
  },
};
