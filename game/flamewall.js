// Each bar has eight slots. A comma adds a hit halfway through a slot.
// Letters in the same hit form a chord. FX is assigned for the whole passage.
const phrases = {
  opening: [
    'A . C . B . D .',
    'BD . . A C . D .',
    'A . . D BC . . C',
    'AD . B . C . A,B D',
  ],
  openingEcho: [
    'D . B . AC . B .',
    'AC . . D B . A .',
    'D . . A BC . . C',
    '. B AD . . . . .',
  ],
  rise: [
    '. . . . A B C BD',
    'AC . B D A C BD C',
    'BD . A C B D AC B',
    'AD B C . BD C A D',
  ],
  pulse: [
    'AC B D C AD B C B',
    'BD C A B CD A B A',
    'BC A D A BD C B C',
    'AD B C D AC B D .',
  ],
  runningChords: [
    'AD B BC A CD B AC D',
    'BC D AD C AB D BD A',
    'BD A AC D BC A AD C',
    'AC B BD A CD B BC .',
  ],
  chorus: [
    'AC B BD C AD B C,D A',
    'BD C AC B BC D A,B C',
    'AD B BC D AC B A,C D',
    'BC D AD C BD A D,C B',
  ],
  trills: [
    'AC D B,C B,C B D AD C',
    'BD A D,A D,A D C BC B',
    'AD C A,B A,B A D BD C',
    'BC B C,D C,D C A AD .',
  ],
  jacks: [
    'AD A AB C BC C CD B',
    'BC D BD B AB A AD C',
    'AC B BC C CD D AD A',
    'BD D AD A BC B BD .',
  ],
  rolls: [
    'AD B C A,B C,D B AC D',
    'BC A D D,C B,A C BD A',
    'BD C A D,B A,C D BC B',
    'AC D B A,C B,D A BD .',
  ],
  syncopated: [
    'AD . C . A,B D . BC',
    'BC A . D AC . B D',
    'BD . A . D,C B . AC',
    'AC D . B BD C A .',
  ],
  syncopatedEcho: [
    'BC . B . C,D A . AD',
    'AD C . A BD . D B',
    'AC . D . B,A C . BD',
    'BD B . C AC D A .',
  ],
  stepped: [
    'AD C B A BC D A BD',
    'BC A D C AD B D AC',
    'AC D C A,D C,A BC D B',
    'BD A B C BD D AC .',
  ],
  buildDrop: [
    'AD B CD C AD B AC D',
    'BC A BD D AC C AD B',
    'AD . . . BC . . .',
    '. . . A C B,D AC B',
  ],
  pairedBreak: [
    'AC B BD C BC A AD D',
    'BD A AC D AD B BC C',
    'AD . . . C . . .',
    'BC . . . . . . .',
  ],
  coolOff: [
    'A . BC . D . AC B',
    'BD . C . A . D .',
    'C . . B . . A .',
    'AD . . . . . . .',
  ],
  bridgeQuiet: [
    'AD . . B C . . .',
    '. . . . . . . .',
    '. . . . . . . .',
    '. . . . C . . .',
  ],
  bridgeBuild: [
    'A . . . C . B .',
    'BD . A . C . B D',
    'AC B CD A BD C BC D',
    'BD C AB D AC B AD C',
  ],
  bridgeRelease: [
    'AD B CD A BC D AC B',
    'BC D AB B AC C BD A',
    '. . . . . . . .',
    'AC . . . . . . .',
  ],
  lowPulse: [
    'A . D . B . C .',
    'BC . . A D . A .',
    'D . B . C . A .',
    'AD . . D B . C .',
  ],
  reentry: [
    'AC . . . B . . .',
    'D . CD . A . B .',
    'BC . . . . . . .',
    'A . . . . . . .',
  ],
  pickup: [
    'D . . . A . B .',
    'AD . C D B . C .',
    'BC . . . A . . .',
    'AD B AC D B,C B,D AC D',
  ],
  power: [
    'AD B AC D BC A BD C',
    'BC D BD A AC D AD B',
    'BD A C,D C,D C B AC D',
    'AC D A,B A,B A C BD .',
  ],
  jackBurst: [
    'AD A,AC A BC D,C B AD C',
    'BC D,BD D AC A,B C BD A',
    'AC B,BD B AD C,D A BC D',
    'BD C,AC C BD A,B D AC .',
  ],
  chordTrills: [
    'AC,BD AC,BD AC B C,D A BC D',
    'BC,AD BC,AD BC D A,B C AD B',
    'BD,AC BD,AC BD C D,A B AC D',
    'AD,BC AD,BC AD B C,D A BD .',
  ],
  finale: [
    'AD B BC D AC B,A B,A BD',
    'BC D AD A BD C,D C,D AC',
    'AC B AB D BD D BC A',
    'BD D AC A AD C,D BC AD',
  ],
  pullback: [
    'AD B BC D AC B BD C',
    'BC D AD A BD C AC .',
    'AD . . . B . . .',
    'BC . . . . . . .',
  ],
  closing: [
    'AD B C A BD C A BC',
    'AC . . AD . . . .',
    '. . . . . . . .',
    '. . . . . . . .',
  ],
};

const cueByMode = {
  plain: 'White notes. Release both FX keys.',
  left: 'Hold FX-L through this phrase. C and D stay plain.',
  right: 'Hold FX-R through this phrase. A and B stay plain.',
  both: 'Hold both FX keys through this phrase.',
};

// The tempo anchors match the album recording. At 300 BPM, each bar below
// spans eight grid beats and shows four lines at a 150 BPM reading pace.
const timingGroups = [
  { start: 1622, beat: 200, barBeats: 8, lineBeats: 2, plan: [
    ['plain', 'opening', 'openingEcho'],
    ['left', 'rise', 'pulse', 'stepped'],
    ['right', 'chorus', 'jacks', 'trills', 'chordTrills'],
    ['plain', 'rolls', 'trills', 'runningChords'],
    ['left', 'syncopated', 'syncopatedEcho', 'stepped'],
    ['plain', 'buildDrop'],
    ['right', 'chorus', 'runningChords', 'jackBurst'],
    ['both', 'pairedBreak'],
    ['left', 'syncopated', 'rolls', 'chorus'],
    ['plain', 'coolOff'],
  ] },
  { start: 155219, beat: 60000 / 260, barBeats: 4, lineBeats: 1, plan: [['plain', 'AD . . . . . . .']] },
  { start: 156142, beat: 60000 / 220, barBeats: 2, lineBeats: 1, plan: [['plain', 'B . . . . . . .']] },
  { start: 156687, beat: 400, barBeats: 2, lineBeats: 1, plan: [['plain', 'C . . . . . . .']] },
  { start: 157487, beat: 60000 / 185, barBeats: 4, lineBeats: 1, plan: [
    ['plain', 'bridgeQuiet', 'bridgeBuild'],
    ['right', 'pulse', 'runningChords', 'trills', 'bridgeRelease'],
    ['plain', 'syncopated', 'lowPulse'],
    ['left', 'stepped', 'pulse', 'trills'],
    ['right', 'rolls', 'pullback'],
    ['plain', 'BD . . . A . . .'],
  ] },
  { start: 226950, beat: 375, barBeats: 1, lineBeats: 1, plan: [['plain', 'D . B . . C . .']] },
  { start: 227325, beat: 500, barBeats: 1, lineBeats: 1, plan: [['plain', 'AD . . B . C . .']] },
  { start: 227825, beat: 375, barBeats: 4, lineBeats: 1, plan: [[
    'plain', 'BC . . . . . . .', '. . . . . . . .', '. . . . . . . .',
  ]] },
  { start: 232325, beat: 200, barBeats: 8, lineBeats: 2, plan: [
    ['plain', 'reentry', 'pickup'],
    ['left', 'chorus', 'runningChords', 'stepped'],
    ['right', 'syncopated', 'rolls', 'stepped'],
    ['plain', 'coolOff', 'rise'],
    ['left', 'runningChords', 'syncopatedEcho', 'stepped'],
    ['right', 'finale', 'jackBurst', 'chorus'],
    ['both', 'power', 'chordTrills'],
    ['left', 'runningChords', 'jackBurst'],
    ['plain', 'pullback'],
    ['right', 'rise', 'stepped', 'chorus'],
    ['both', 'chordTrills'],
    ['left', 'stepped'],
    ['plain', 'closing', '. . . . AD . . .'],
  ] },
];

function usesFx(mode, lane) {
  return mode === 'both' || mode === (lane < 2 ? 'left' : 'right');
}

const passages = timingGroups.flatMap(({ start, beat, barBeats, plan }) => {
  let startMs = start;
  return plan.map(([mode, ...patterns]) => {
    const bars = patterns.flatMap((pattern) => phrases[pattern] ?? [pattern]);
    const barMs = beat * barBeats;
    const passage = { startMs, barMs, mode, bars };
    startMs += bars.length * barMs;
    return passage;
  });
});

export const flamewallDuration = 410.149;

function makeNotes() {
  const notes = [];
  for (const [index, { startMs, barMs, mode, bars }] of passages.entries()) {
    const next = passages[index + 1];
    for (const [bar, pattern] of bars.entries()) {
      for (const [slot, token] of pattern.split(' ').entries()) {
        for (const [half, targets] of token.split(',').entries()) {
          if (targets === '.') continue;
          const timeMs = Math.round(startMs + (bar + (slot + half / 2) / 8) * barMs);
          for (const target of targets) {
            const lane = 'ABCD'.indexOf(target);
            const shifted = usesFx(mode, lane);
            // Leave this hand room to change modifier state before the next downbeat.
            if (next && next.startMs - timeMs < 600 && shifted !== usesFx(next.mode, lane)) continue;
            notes.push({ time: timeMs / 1000, lane, shifted });
          }
        }
      }
    }
  }
  return notes;
}

function makeBeatGrid() {
  const grid = [];
  for (const [index, { start, beat, barBeats, lineBeats }] of timingGroups.entries()) {
    const end = timingGroups[index + 1]?.start ?? flamewallDuration * 1000;
    for (let step = 0; Math.round(start + step * beat) < end; step += lineBeats) {
      grid.push({ time: (start + step * beat) / 1000, measure: step % barBeats === 0 });
    }
  }
  return grid;
}

import { withHolds } from './holds.js';

export const flamewall = withHolds({
  id: 'flamewall-original',
  title: 'Flamewall',
  artist: 'Camellia',
  tempo: '120–300 BPM',
  duration: flamewallDuration,
  shortestBeat: Math.min(...timingGroups.map(({ beat, lineBeats }) => beat * lineBeats)) / 1000,
  beatGrid: makeBeatGrid(),
  artwork: {
    'cover-light': '#ffe3b3',
    'cover-accent': '#d47651',
    'cover-mid': '#763947',
    'cover-dark': '#291d35',
  },
  notes: makeNotes(),
  section(time) {
    const passage = passages.findLast(({ startMs }) => time >= startMs / 1000) ?? passages[0];
    return { name: passage.mode, cue: cueByMode[passage.mode] };
  },
});
