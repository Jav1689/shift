import { BEAT_SECONDS, COUNT_IN_BEATS, PRACTICE_BEATS } from './practice.js';

// Audio and chart judgments share the output clock, even if a render frame is late.
export class PracticeClock {
  constructor(context) {
    this.context = context;
    this.startTime = 0;
    this.clicks = [];
    this.volume = context.createGain();
    this.volume.connect(context.destination);
  }

  start(muted, recording, duration) {
    this.stop();
    this.muted = muted;
    this.startTime = this.context.currentTime + COUNT_IN_BEATS * BEAT_SECONDS + 0.08;
    if (recording) {
      const source = this.context.createBufferSource();
      source.buffer = recording;
      source.connect(this.volume);
      source.start(this.startTime, 0, duration);
      this.recording = source;
      return;
    }
    for (let beat = -COUNT_IN_BEATS; beat < PRACTICE_BEATS; beat += 1) {
      this.scheduleClick(this.startTime + beat * BEAT_SECONDS, beat % 4 === 0);
    }
  }

  set muted(value) {
    this.volume.gain.setValueAtTime(value ? 0 : 1, this.context.currentTime);
  }

  scheduleClick(time, accented) {
    const oscillator = this.context.createOscillator();
    const envelope = this.context.createGain();
    oscillator.frequency.value = accented ? 1040 : 740;
    envelope.gain.setValueAtTime(accented ? 0.15 : 0.095, time);
    envelope.gain.exponentialRampToValueAtTime(0.001, time + 0.045);
    oscillator.connect(envelope);
    envelope.connect(this.volume);
    oscillator.onended = () => {
      oscillator.disconnect();
      envelope.disconnect();
      this.clicks = this.clicks.filter((click) => click !== oscillator);
    };
    this.clicks.push(oscillator);
    oscillator.start(time);
    oscillator.stop(time + 0.05);
  }

  get time() {
    return this.at();
  }

  at(timestamp = performance.now()) {
    const output = this.context.getOutputTimestamp?.();
    if (output && output.performanceTime > 0) {
      return output.contextTime + (timestamp - output.performanceTime) / 1000 - this.startTime;
    }
    const latency = this.context.outputLatency ?? this.context.baseLatency ?? 0;
    return this.context.currentTime - latency + (timestamp - performance.now()) / 1000 - this.startTime;
  }

  stop() {
    if (this.recording) {
      this.recording.stop();
      this.recording.disconnect();
      this.recording = undefined;
    }
    for (const click of this.clicks) click.stop();
    this.clicks = [];
  }
}
