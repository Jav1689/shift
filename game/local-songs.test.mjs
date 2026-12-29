import assert from 'node:assert/strict';
import test from 'node:test';
import { displayNameForFile, matchSongFilename, songFileFromLink } from './local-songs.js';

const folder = new URL('http://localhost:8000/local-songs/');

test('local song discovery accepts encoded audio filenames in the folder', () => {
  assert.deepEqual(songFileFromLink('Dimrain47%20-%20At%20the%20Speed%20of%20Light.MP3', folder), {
    name: 'Dimrain47 - At the Speed of Light.MP3',
    url: `${folder.href}Dimrain47%20-%20At%20the%20Speed%20of%20Light.MP3`,
  });
});

test('local song discovery rejects links outside the folder and non-audio entries', () => {
  for (const href of ['../other.mp3', 'https://example.com/song.mp3', 'nested/song.mp3',
    'nested%2Fsong.mp3', 'song%ZZ.mp3', 'notes.txt', '.hidden.mp3', '/local-songs-extra/song.mp3']) {
    assert.equal(songFileFromLink(href, folder), null, href);
  }
});

test('filenames match known track titles and give unmatched songs readable labels', () => {
  const catalog = [
    { title: 'At the Speed of Light', filename: 'at-the-speed-of-light.mp3', audioId: '467339' },
    { title: 'Flamewall', filename: 'tera-io/09.mp3' },
  ];
  assert.equal(matchSongFilename('Dimrain47 - At the Speed of Light.WAV', catalog), 0);
  assert.equal(matchSongFilename('467339.ogg', catalog), 0);
  assert.equal(matchSongFilename('Camellia - Flamewall.mp3', catalog), 1);
  assert.equal(matchSongFilename('Some other track.mp3', catalog), -1);
  assert.deepEqual(displayNameForFile('01 - Artist - Other Track.flac'), { title: 'Other Track', artist: 'Artist' });
});
