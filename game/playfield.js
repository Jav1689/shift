import { CLEAR_TARGET, DEFAULT_BINDINGS, FX, GameRun, LANES } from './rules.js';
import { BEAT_SECONDS, PRACTICE_BEATS, practiceArtwork, practiceChart, practiceSection } from './practice.js';
import { INPUTS, keyLabel, loadBindings, saveBindings } from './bindings.js';
import { PracticeClock } from './clock.js';
import { MIN_SCROLL_SPEED, MAX_SCROLL_SPEED, loadScrollSpeed, normalizeScrollSpeed, noteTravelSeconds, saveScrollSpeed } from './scroll-speed.js';

const fxCueSeconds = 0.9;
const duration = PRACTICE_BEATS * BEAT_SECONDS;
const element = (id) => document.getElementById(id);
const menuScreen = element('main-menu');
const playfieldScreen = element('playfield-screen');
const resultsScreen = element('results-screen');
const menuPractice = element('open-practice');
const start = element('start');
const sound = element('sound');
const scrollSpeedInput = element('scroll-speed');
const scrollTravel = element('scroll-travel');
const slower = element('scroll-slower');
const faster = element('scroll-faster');
const phase = element('phase');
const highway = element('highway');
const noteLayer = element('notes');
const beatLayer = element('beat-grid');
const progress = element('progress');
const countdown = element('countdown');
const comboDisplay = element('combo-display');
const comboValue = element('combo');
const comboStreak = element('combo-streak');
const message = element('stage-message');
const roundTitle = element('round-title');
const practiceTip = element('practice-tip');
const feedback = element('hit-feedback');
const hitJudgment = element('hit-judgment');
const hitTiming = element('hit-timing');
const lanes = Array.from(element('lane-grid').children);
const laneFlashes = lanes.map((lane) => lane.firstElementChild);
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
const fxIndicators = Array.from(highway.querySelector('.fx-indicators').children);
const fxWarnings = [element('fx-warning-left'), element('fx-warning-right')];
const breakdown = new Map(Array.from(element('breakdown').children, (row) => [
  row.firstElementChild.textContent,
  row,
]));
const resultBreakdown = element('result-breakdown');
const controlsDialog = element('controls-dialog');
const bindingGrid = element('binding-grid');
const bindingStatus = element('binding-status');

let run = new GameRun(practiceChart);
let clock;
let mode = 'ready';
let muted = false;
let scrollSpeed = loadScrollSpeed();
let frame = 0;
let currentPhase = '';
let lastFeedback;
let noteElements = [];
let hitY = 0;
let bindings = loadBindings();
let actionByCode = invertBindings();
let listeningFor;
const testingHeld = new Set();

const visibleBeatCount = Math.ceil((noteTravelSeconds(MIN_SCROLL_SPEED) + .25) / BEAT_SECONDS) + 1;
const beatLines = Array.from({ length: visibleBeatCount }, () => {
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
    line.hidden = index >= 7;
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

function replayMotion(target, frames, options) {
  if (reducedMotion.matches) return;
  for (const animation of target.getAnimations()) animation.cancel();
  target.animate(frames, options);
}

function flashLane(lane) {
  const glow = laneFlashes[lane];
  glow.classList.toggle('is-shifted', run.isShifted(lane));
  replayMotion(glow, [{ opacity: 0.58 }, { opacity: 0 }], { duration: 220, easing: 'ease-out' });
}

function flashComboStreak() {
  replayMotion(comboStreak, [
    { transform: 'translateX(-75%)', opacity: 0 },
    { opacity: .55, offset: .38 },
    { transform: 'translateX(75%)', opacity: 0 },
  ], { duration: 730, easing: 'ease-in-out' });
}

function updateScore() {
  element('score').textContent = String(run.score).padStart(6, '0');
  comboValue.textContent = run.combo;
  element('accuracy').textContent = formatAccuracy();
  const gauge = element('gauge');
  const displayedGauge = Math.floor(run.gauge);
  gauge.setAttribute('aria-valuenow', displayedGauge);
  gauge.setAttribute('aria-valuetext', `${displayedGauge}%. Clear at ${CLEAR_TARGET}%.`);
  gauge.classList.toggle('is-clear', run.cleared);
  element('gauge-value').textContent = `${displayedGauge}%`;
  element('gauge-fill').style.transform = `scaleY(${run.gauge / 100})`;
  for (const [label, row] of breakdown) {
    row.lastElementChild.textContent = String(run.results[label]).padStart(3, '0');
  }
}

function formatAccuracy() {
  return run.accuracy === null ? '–' : `${(100 * run.accuracy).toFixed(1)}%`;
}

function draw(time) {
  const travelSeconds = noteTravelSeconds(scrollSpeed);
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

  const upcomingFx = new Set();
  for (const [index, note] of run.notes.entries()) {
    const node = noteElements[index];
    const distance = note.time - time;
    const visible = !note.played && distance <= travelSeconds && distance >= -.15;
    node.hidden = !visible;
    if (visible) node.style.transform = `translateY(calc(${positionAt(note.time)}px - 50%))`;
    if (!note.played && note.shifted && distance >= 0 && distance <= fxCueSeconds) {
      upcomingFx.add(Math.floor(note.lane / 2));
    }
  }
  for (const [index, warning] of fxWarnings.entries()) {
    warning.hidden = !upcomingFx.has(index);
  }

  const live = run.feedback;
  const elapsed = live ? time - live.time : Infinity;
  comboDisplay.hidden = run.combo === 0 || elapsed > 1;
  feedback.hidden = elapsed > .62;
  if (live !== lastFeedback) {
    lastFeedback = live;
    updateScore();
    if (live) {
      hitJudgment.textContent = live.label;
      hitTiming.textContent = live.timing ?? '';
      hitTiming.dataset.timing = live.timing?.toLowerCase() ?? '';
      feedback.dataset.judgment = breakdown.get(live.label).dataset.judgment;
      for (const [label, row] of breakdown) row.classList.toggle('is-recent', label === live.label);

      if (!comboDisplay.hidden) {
        replayMotion(comboValue, [
          { transform: 'scale(.93)' },
          { transform: 'scale(1.11)', offset: .35 },
          { transform: 'scale(1)' },
        ], { duration: 215, easing: 'ease-out' });
      }
      if (!feedback.hidden) {
        replayMotion(feedback, [
          { transform: 'translateY(8px) scale(.95)', opacity: .62 },
          { transform: 'translateY(-2px) scale(1.025)', offset: .42 },
          { transform: 'translateY(0) scale(1)', opacity: 1 },
        ], { duration: 205, easing: 'ease-out' });
      }
    }
  }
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
    showResults();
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

function endPractice() {
  cancelAnimationFrame(frame);
  clock?.stop();
  mode = 'ready';
  run.held.clear();
  setLaneLights();
  phase.hidden = true;
  countdown.hidden = true;
  comboDisplay.hidden = true;
  feedback.hidden = true;
  for (const animation of comboStreak.getAnimations()) animation.cancel();
  for (const warning of fxWarnings) warning.hidden = true;
}

function stopPractice(title = 'Practice stopped', description = 'Start practice to try again from the beginning.') {
  endPractice();
  message.hidden = false;
  roundTitle.textContent = title;
  practiceTip.textContent = description;
  start.textContent = 'Restart practice';
  showPreview();
}

function showScreen(screen, firstFocus) {
  for (const panel of [menuScreen, playfieldScreen, resultsScreen]) panel.hidden = panel !== screen;
  window.scrollTo(0, 0);
  firstFocus.focus({ preventScroll: true });
}

function openPractice() {
  run = new GameRun(practiceChart);
  updateScore();
  for (const row of breakdown.values()) row.classList.remove('is-recent');
  progress.style.transform = 'scaleX(0)';
  message.hidden = false;
  roundTitle.textContent = 'Ready to play';
  practiceTip.textContent = 'Hit notes at the line. Hold the matching FX key before orange notes.';
  start.textContent = 'Start practice';
  showPreview();
  showScreen(playfieldScreen, start);
}

function openMenu() {
  if (mode !== 'ready') endPractice();
  showScreen(menuScreen, menuPractice);
}

function showResults() {
  endPractice();
  const status = element('result-status');
  status.textContent = run.cleared ? 'Cleared' : 'Clear missed';
  status.classList.toggle('is-clear', run.cleared);
  element('result-score').textContent = String(run.score).padStart(6, '0');
  element('result-accuracy').textContent = formatAccuracy();
  element('result-combo').textContent = run.bestCombo;
  element('result-gauge').textContent = `${Math.floor(run.gauge)}%`;
  resultBreakdown.replaceChildren(...Array.from(breakdown.values(), (row) => {
    const result = row.cloneNode(true);
    result.classList.remove('is-recent');
    return result;
  }));
  showScreen(resultsScreen, element('results-title'));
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

  if (mode !== 'playing' || event.target === scrollSpeedInput) return;
  if (event.code === 'Escape') {
    event.preventDefault();
    stopPractice();
    start.focus();
    return;
  }
  if (!input) return;
  event.preventDefault();
  if (event.repeat) return;
  const hit = run.press(input, clock.at(event.timeStamp));
  setLaneLights();
  if (hit?.points) {
    flashLane(hit.lane);
    if (run.combo % 100 === 0) flashComboStreak();
  }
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

function updateScrollSpeedControls() {
  scrollSpeedInput.value = scrollSpeed.toFixed(1);
  scrollTravel.textContent = `${Math.floor(noteTravelSeconds(scrollSpeed) * 1000)} ms`;
  slower.disabled = scrollSpeed === MIN_SCROLL_SPEED;
  faster.disabled = scrollSpeed === MAX_SCROLL_SPEED;
}

function changeScrollSpeed(value) {
  if (Number.isFinite(value)) {
    scrollSpeed = normalizeScrollSpeed(value);
    saveScrollSpeed(scrollSpeed);
  }
  updateScrollSpeedControls();
}

slower.addEventListener('click', () => changeScrollSpeed(scrollSpeed - 1));
faster.addEventListener('click', () => changeScrollSpeed(scrollSpeed + 1));
scrollSpeedInput.addEventListener('change', () => changeScrollSpeed(scrollSpeedInput.valueAsNumber));
menuPractice.addEventListener('click', openPractice);
element('practice-menu').addEventListener('click', openMenu);
element('results-menu').addEventListener('click', openMenu);
element('retry-practice').addEventListener('click', () => {
  openPractice();
  void startPractice();
});

function openControls() {
  if (mode !== 'ready') stopPractice();
  controlsDialog.showModal();
  updateBindingButtons();
}

element('controls').addEventListener('click', openControls);
element('menu-controls').addEventListener('click', openControls);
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
updateScrollSpeedControls();
