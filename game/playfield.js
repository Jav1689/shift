import { CLEAR_TARGET, DEFAULT_BINDINGS, FX, GameRun, LANES } from './rules.js';
import { BEAT_SECONDS, PRACTICE_BEATS, practiceArtwork, practiceChart, practiceSection } from './practice.js';
import { INPUTS, keyLabel, loadBindings, saveBindings } from './bindings.js';
import { PracticeClock } from './clock.js';

const travelSeconds = 1.9;
const duration = PRACTICE_BEATS * BEAT_SECONDS;
const element = (id) => document.getElementById(id);
const start = element('start');
const sound = element('sound');
const phase = element('phase');
const highway = element('highway');
const noteLayer = element('notes');
const beatLayer = element('beat-grid');
const progress = element('progress');
const countdown = element('countdown');
const message = element('stage-message');
const roundTitle = element('round-title');
const practiceTip = element('practice-tip');
const feedback = element('hit-feedback');
const hitJudgment = element('hit-judgment');
const lanes = Array.from(element('lane-grid').children);
const fxIndicators = Array.from(highway.querySelector('.fx-indicators').children);
const breakdown = new Map(Array.from(element('breakdown').children, (row) => [
  row.firstElementChild.textContent,
  row,
]));
const controlsDialog = element('controls-dialog');
const bindingGrid = element('binding-grid');
const bindingStatus = element('binding-status');

let run = new GameRun(practiceChart);
let clock;
let mode = 'ready';
let muted = false;
let frame = 0;
let currentPhase = '';
let lastFeedback;
let noteElements = [];
let hitY = 0;
let bindings = loadBindings();
let actionByCode = invertBindings();
let listeningFor;
const testingHeld = new Set();

const beatLines = Array.from({ length: 7 }, () => {
  const line = document.createElement('div');
  line.className = 'beat-line';
  beatLayer.append(line);
  return line;
});

function makeNote(lane, shifted) {
  const note = document.createElement('div');
  note.className = shifted ? 'note shifted' : 'note';
  note.style.setProperty('--lane', lane);
  return note;
}

function showPreview() {
  const sample = [
    [0, false, .2], [2, false, .12], [3, true, .29], [2, false, .36],
    [0, true, .66], [2, true, .74], [1, false, .82], [3, false, .9],
  ];
  noteLayer.replaceChildren(...sample.map(([lane, shifted, fraction]) => {
    const note = makeNote(lane, shifted);
    note.style.top = `${fraction * 87}%`;
    return note;
  }));
  for (const [index, line] of beatLines.entries()) {
    line.hidden = false;
    line.classList.toggle('measure', index % 4 === 0);
    line.style.top = `${index * 13.65}%`;
    line.style.transform = '';
  }
}

function measurePlayfield() {
  const floor = Number.parseFloat(getComputedStyle(highway).getPropertyValue('--hit-floor'));
  hitY = Math.max(1, highway.clientHeight - floor);
}

function setLaneLights(held = run.held) {
  for (const [index, lane] of lanes.entries()) {
    lane.classList.toggle('is-pressed', held.has(LANES[index]));
    lane.classList.toggle('is-shifted', held.has(FX[Math.floor(index / 2)]));
  }
  for (const [index, indicator] of fxIndicators.entries()) {
    indicator.classList.toggle('is-held', held.has(FX[index]));
  }
}

function updateScore() {
  element('score').textContent = String(run.score).padStart(6, '0');
  element('combo').textContent = run.combo;
  element('accuracy').textContent = run.accuracy === null ? '–' : `${(100 * run.accuracy).toFixed(1)}%`;
  const gauge = element('gauge');
  const displayedGauge = Math.floor(run.gauge);
  gauge.setAttribute('aria-valuenow', displayedGauge);
  gauge.setAttribute('aria-valuetext', `${displayedGauge}%. Clear at ${CLEAR_TARGET}%.`);
  gauge.classList.toggle('is-clear', run.cleared);
  element('gauge-value').textContent = `${displayedGauge}%`;
  element('gauge-fill').style.transform = `scaleY(${run.gauge / 100})`;
  for (const [label, row] of breakdown) {
    row.lastElementChild.textContent = run.results[label];
    row.classList.toggle('is-error', label === 'Miss' || label === 'Wrong FX');
  }
}

function draw(time) {
  const pixelsPerSecond = hitY / travelSeconds;
  function positionAt(target) {
    return hitY + (time - target) * pixelsPerSecond;
  }

  const firstBeat = Math.ceil((time - .25) / BEAT_SECONDS);
  for (const [index, element] of beatLines.entries()) {
    const beat = firstBeat + index;
    const y = positionAt(beat * BEAT_SECONDS);
    element.hidden = y < 0 || beat >= PRACTICE_BEATS;
    element.classList.toggle('measure', beat % 4 === 0);
    element.style.transform = `translateY(${y}px)`;
  }

  for (const [index, note] of run.notes.entries()) {
    const node = noteElements[index];
    const distance = note.time - time;
    const visible = !note.played && distance <= travelSeconds && distance >= -.15;
    node.hidden = !visible;
    if (visible) node.style.transform = `translateY(${positionAt(note.time) - (note.shifted ? 7.5 : 6)}px)`;
  }

  const live = run.feedback;
  if (live !== lastFeedback) {
    lastFeedback = live;
    updateScore();
    if (live) {
      hitJudgment.textContent = live.label;
      feedback.classList.toggle('is-error', live.points === 0);
      for (const [label, row] of breakdown) row.classList.toggle('is-recent', label === live.label);
    }
  }
  feedback.hidden = !live || time - live.time > .62;
  if (feedback.hidden && live) breakdown.get(live.label).classList.remove('is-recent');
  countdown.hidden = time >= 0;
  if (!countdown.hidden) countdown.textContent = Math.min(4, Math.ceil(-time / BEAT_SECONDS));

  const section = practiceSection(time);
  if (section.name !== currentPhase) {
    currentPhase = section.name;
    phase.textContent = section.cue;
  }
  progress.style.transform = `scaleX(${Math.max(0, Math.min(1, time / duration))})`;
}

function tick() {
  if (mode !== 'playing') return;
  const time = clock.time;
  run.advance(time);
  draw(time);
  if (time >= duration) {
    const accuracy = `${(100 * (run.accuracy ?? 0)).toFixed(1)}% accuracy`;
    stopPractice(run.cleared ? 'Cleared' : 'Practice complete', `${accuracy}. Best combo ${run.bestCombo}.`);
    return;
  }
  frame = requestAnimationFrame(tick);
}

async function startPractice() {
  mode = 'starting';
  start.disabled = true;
  start.textContent = 'Getting ready…';
  try {
    clock ??= new PracticeClock(new AudioContext());
    await clock.context.resume();
    if (mode !== 'starting') return;
    clock.start(muted);
    run = new GameRun(practiceChart);
    lastFeedback = undefined;
    currentPhase = '';
    noteElements = run.notes.map(({ lane, shifted }) => makeNote(lane, shifted));
    noteLayer.replaceChildren(...noteElements);
    for (const line of beatLines) line.style.top = '';
    for (const row of breakdown.values()) row.classList.remove('is-recent');
    measurePlayfield();
    setLaneLights();
    updateScore();
    message.hidden = true;
    phase.hidden = false;
    start.textContent = 'Stop practice';
    mode = 'playing';
    tick();
  } catch {
    stopPractice('Audio unavailable', 'Try starting again in an active browser tab.');
  } finally {
    start.disabled = false;
  }
}

function stopPractice(title = 'Practice stopped', description = 'Start practice to try again from the beginning.') {
  cancelAnimationFrame(frame);
  clock?.stop();
  mode = 'ready';
  run.held.clear();
  setLaneLights();
  phase.hidden = true;
  countdown.hidden = true;
  feedback.hidden = true;
  message.hidden = false;
  roundTitle.textContent = title;
  practiceTip.textContent = description;
  start.textContent = 'Restart practice';
  showPreview();
}

function invertBindings() {
  return new Map(INPUTS.map((input) => [bindings[input], input]));
}

const bindingButtons = new Map([...LANES, ...FX].map((input) => {
  const button = document.createElement('button');
  const label = document.createElement('span');
  label.textContent = input.startsWith('FX-') ? input : `BT-${input}`;
  button.type = 'button';
  button.className = 'secondary-button';
  button.dataset.input = input;
  button.append(label, document.createTextNode(''));
  button.addEventListener('click', () => {
    listeningFor = input;
    bindingStatus.textContent = `Press a new key for ${label.textContent}. Escape cancels.`;
    updateBindingButtons();
  });
  bindingGrid.append(button);
  return [input, button];
}));

function updateBindingButtons() {
  for (const [input, button] of bindingButtons) {
    const waiting = listeningFor === input;
    button.lastChild.data = waiting ? 'Press a key…' : keyLabel(bindings[input]);
    button.classList.toggle('is-listening', waiting);
    button.classList.toggle('is-held', testingHeld.has(input));
  }
  setLaneLights(testingHeld);
}

function assignBinding(code) {
  const previous = actionByCode.get(code);
  if (previous && previous !== listeningFor) {
    bindingStatus.textContent = `${keyLabel(code)} is already assigned to ${previous}. Press a different key.`;
    return;
  }
  const input = listeningFor;
  bindings[input] = code;
  actionByCode = invertBindings();
  saveBindings(bindings);
  listeningFor = undefined;
  testingHeld.clear();
  bindingStatus.textContent = `${input} is now ${keyLabel(code)}.`;
  updateBindingButtons();
}

window.addEventListener('keydown', (event) => {
  const input = actionByCode.get(event.code);
  if (controlsDialog.open) {
    if (listeningFor && event.code !== 'Tab') {
      event.preventDefault();
      if (event.repeat) return;
      if (event.code === 'Escape') {
        listeningFor = undefined;
        bindingStatus.textContent = 'Binding change canceled.';
        updateBindingButtons();
      } else if (event.code && event.code !== 'Unidentified' && event.code !== 'Enter') {
        assignBinding(event.code);
      } else {
        bindingStatus.textContent = 'Choose a different key. Enter is reserved for controls.';
      }
    } else if (input) {
      event.preventDefault();
      testingHeld.add(input);
      bindingStatus.textContent = `Detected ${[...testingHeld].join(' + ')}.`;
      updateBindingButtons();
    }
    return;
  }

  if (mode !== 'playing') return;
  if (event.code === 'Escape') {
    event.preventDefault();
    stopPractice();
    start.focus();
    return;
  }
  if (!input) return;
  event.preventDefault();
  if (event.repeat) return;
  run.press(input, clock.at(event.timeStamp));
  setLaneLights();
}, true);

window.addEventListener('keyup', (event) => {
  const input = actionByCode.get(event.code);
  if (!input) return;
  if (controlsDialog.open) {
    event.preventDefault();
    testingHeld.delete(input);
    updateBindingButtons();
  } else if (mode === 'playing') {
    event.preventDefault();
    run.release(input);
    setLaneLights();
  }
}, true);

function clearFocus() {
  testingHeld.clear();
  if (controlsDialog.open) updateBindingButtons();
  if (mode !== 'ready') stopPractice('Practice interrupted', 'Return to this tab and restart when you are ready.');
}

window.addEventListener('blur', clearFocus);
document.addEventListener('visibilitychange', () => {
  if (document.hidden) clearFocus();
});

start.addEventListener('click', () => {
  if (mode === 'playing') stopPractice();
  else if (mode === 'ready') void startPractice();
});
sound.addEventListener('click', () => {
  muted = !muted;
  if (clock) clock.muted = muted;
  sound.textContent = muted ? 'Metronome off' : 'Metronome on';
  sound.setAttribute('aria-pressed', !muted);
});
element('controls').addEventListener('click', () => {
  if (mode !== 'ready') stopPractice();
  controlsDialog.showModal();
  updateBindingButtons();
});
element('close-controls').addEventListener('click', () => controlsDialog.close());
controlsDialog.addEventListener('close', () => {
  listeningFor = undefined;
  testingHeld.clear();
  bindingStatus.textContent = 'Press a key to test it, or select a binding to change it.';
  updateBindingButtons();
});
element('reset-controls').addEventListener('click', () => {
  bindings = { ...DEFAULT_BINDINGS };
  actionByCode = invertBindings();
  saveBindings(bindings);
  listeningFor = undefined;
  testingHeld.clear();
  bindingStatus.textContent = 'Default controls restored.';
  updateBindingButtons();
});

new ResizeObserver(measurePlayfield).observe(highway);
for (const [name, color] of Object.entries(practiceArtwork)) {
  document.documentElement.style.setProperty(`--${name}`, color);
}
element('note-count').textContent = practiceChart.length;
updateBindingButtons();
updateScore();
showPreview();
