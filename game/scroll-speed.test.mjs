import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_SCROLL_SPEED, normalizeScrollSpeed, noteTravelSeconds } from './scroll-speed.js';

test('the osu!mania scale uses tenths from 1 to 40', () => {
  assert.equal(DEFAULT_SCROLL_SPEED, 8);
  assert.equal(normalizeScrollSpeed(0), 1);
  assert.equal(normalizeScrollSpeed(43), 40);
  assert.equal(normalizeScrollSpeed(31.24), 31.2);
  assert.equal(normalizeScrollSpeed(31.26), 31.3);
});

test('doubling speed halves the travel time', () => {
  assert.equal(noteTravelSeconds(1), 11.485);
  assert.equal(noteTravelSeconds(16), noteTravelSeconds(8) / 2);
  assert.equal(Math.floor(noteTravelSeconds(31) * 1000), 370);
});
