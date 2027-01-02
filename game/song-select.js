import { flamewall } from './flamewall.js?v=6';
import { practice } from './practice.js?v=6';
import { easyCharts, lnCharts, masterCharts, songCharts } from './song-charts.js?v=9';
import { discoverLocalSongs, displayNameForFile, isLocalHost, matchSongFilename } from './local-songs.js';
import { formatAccuracy, gradeForAccuracy, readScores } from './scores.js?v=5';

const localAudio = new URL('../local-audio/', import.meta.url);
const albumTitles = [
  'Body F10ating in the Zero Gravity Space', '1nput This 2 Y0ur Spine', 'Dance with Silence',
  'Compute It With Some Devilish Alcoholic Steampunk Engines', 'Fly Wit Me', '+ERABY+E CONNEC+10N',
  'Tera I/O', 'M1LLI0N PP', 'Flamewall', 'BAD ACCESS (FROM A MOE MAID)',
];
const albumTracks = albumTitles.map((title, index) => {
  const number = index + 1;
  const chart = songCharts.get(title);
  return {
    title, artist: 'Camellia', album: 'Tera I/O', number, level: chart?.level, chart, easy: easyCharts.get(title),
    master: masterCharts.get(title), ln: lnCharts.get(title),
    filename: `tera-io/${String(number).padStart(2, '0')}.mp3`,
  };
});
const speedOfLight = songCharts.get('At the Speed of Light');
const catalog = [
  { title: speedOfLight.title, artist: speedOfLight.artist, filename: 'Dimrain47 - At the Speed of Light.mp3', audioId: '467339',
    level: speedOfLight.level, chart: speedOfLight, easy: easyCharts.get(speedOfLight.title), master: masterCharts.get(speedOfLight.title), ln: lnCharts.get(speedOfLight.title) },
  { ...albumTracks[8], original: flamewall },
  { title: practice.title, artist: practice.artist, level: 'Practice', chart: practice },
  ...albumTracks.filter(({ title }) => title !== flamewall.title),
];

function formatTime(seconds) {
  const whole = Math.floor(seconds);
  return `${Math.floor(whole / 60)}:${String(whole % 60).padStart(2, '0')}`;
}

function setArtwork(element, colors) {
  for (const [index, color] of colors.entries()) element.style.setProperty(`--song-art-${index + 1}`, color);
}

export function setupSongSelect(screen, audio, playChart) {
  const lookup = (id) => screen.querySelector(`#${id}`);
  const list = lookup('song-list');
  const search = lookup('song-search');
  const searchCount = lookup('song-count');
  const searchEmpty = lookup('song-search-empty');
  const detail = lookup('song-detail');
  const actions = lookup('song-actions');
  const title = lookup('song-name');
  const artist = lookup('song-artist');
  const facts = lookup('song-facts');
  const status = lookup('song-status');
  const importStatus = lookup('songs-import-status');
  const albumInput = lookup('songs-files');
  const trackInput = lookup('song-file');
  const attach = lookup('song-attach');
  const previewButton = lookup('song-preview');
  const playButton = lookup('song-play');
  const leaderboard = lookup('song-scores');
  const leaderboardTitle = lookup('song-scores-title');
  const difficulty = lookup('difficulty');
  const difficultyButtons = Array.from(difficulty.children);
  const unlock = lookup('unlock-song');
  const feature = screen.querySelector('.song-feature');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let locked = false;
  let variant = 'current';
  let preferredVariant = 'current';
  const leaderboardEmpty = lookup('song-scores-empty');
  const leaderboardList = lookup('song-scores-list');
  const leaderboardRows = lookup('song-scores-rows');
  const scoreFormat = new Intl.NumberFormat('en');
  const files = new Map();
  let installed = new Map();
  const defaultArt = ['#e7e8ee', '#a9c8d1', '#406070', '#1c2a3d'];
  let tracks = [...catalog];
  let visibleIndexes = [];
  let folderSources = new Map();
  let selected = 0;
  let attaching = 0;
  let legacyScan;
  let pendingScan;
  let objectUrl;
  let previewIndex;
  let previewTimer;
  let pointerPosition;
  let hoveredIndex;

  function artworkFor(track) {
    return track.artwork ?? (track.chart ? Object.values(track.chart.artwork) : defaultArt);
  }

  function selectedChart(track = tracks[selected]) {
    return track[variant] ?? track.chart;
  }

  function lockSelection(value) {
    locked = value;
    unlock.hidden = !locked;
    list.classList.toggle('is-locked', locked);
  }

  unlock.addEventListener('click', () => {
    lockSelection(false);
    focusRow(selected);
  });
  screen.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && locked && event.target !== search) {
      event.preventDefault();
      lockSelection(false);
      focusRow(selected);
    }
  });

  function sourceFor(index) {
    if (files.has(index)) return files.get(index);
    if (folderSources.has(index)) return folderSources.get(index);
    if (tracks[index]?.url) return tracks[index].url;
    return installed.get(index);
  }

  function stop() {
    clearTimeout(previewTimer);
    previewIndex = undefined;
    if (audio.hasAttribute('src')) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = undefined;
    }
    previewButton.textContent = 'Play preview';
  }

  async function preview(index) {
    if (screen.hidden || index !== selected || audio.volume === 0) return;
    const source = sourceFor(index);
    if (!source || (previewIndex === index && !audio.paused)) return;
    stop();
    previewIndex = index;
    if (typeof source !== 'string') objectUrl = URL.createObjectURL(source);
    audio.src = objectUrl ?? source;
    try {
      await audio.play();
      if (previewIndex === index && !audio.paused) previewButton.textContent = 'Pause preview';
    } catch (error) {
      if (previewIndex !== index || error.name === 'AbortError') return;
      stop();
      if (error.name !== 'NotAllowedError') {
        status.textContent = 'Preview unavailable. Try another audio file.';
        status.hidden = false;
      }
    }
  }

  function queuePreview(index) {
    clearTimeout(previewTimer);
    previewTimer = setTimeout(() => void preview(index), 180);
  }

  function appendRow(track, index) {
    const item = document.createElement('li');
    const button = document.createElement('button');
    const art = document.createElement('span');
    const name = document.createElement('strong');
    const subtitle = document.createElement('span');
    const identity = document.createElement('span');
    const level = document.createElement('span');
    button.type = 'button';
    button.className = 'song-row';
    art.className = 'song-art';
    art.setAttribute('aria-hidden', 'true');
    art.append(...Array.from({ length: 4 }, () => document.createElement('span')));
    setArtwork(art, artworkFor(track));
    name.textContent = track.title;
    subtitle.textContent = track.artist;
    identity.className = 'song-row-identity';
    identity.append(name, subtitle);
    level.className = 'song-level';
    level.textContent = track.level ?? '–';
    level.setAttribute('aria-label', track.level ? `Level ${track.level}` : 'Preview only');
    button.append(art, identity, level);
    button.addEventListener('focus', () => {
      select(index);
      queuePreview(index);
    });
    button.addEventListener('click', () => {
      select(index);
      lockSelection(true);
      void preview(index);
    });
    button.addEventListener('dblclick', launch);
    item.append(button);
    list.append(item);
    return button;
  }

  const rows = tracks.map(appendRow);

  list.addEventListener('pointermove', (event) => {
    if (locked) return;
    if (event.pointerType !== 'mouse' && event.pointerType !== 'pen') return;
    const position = `${event.clientX}:${event.clientY}`;
    if (position === pointerPosition) return;
    pointerPosition = position;
    const index = rows.indexOf(event.target.closest('.song-row'));
    if (index === -1 || (index === hoveredIndex && index === selected)) return;
    hoveredIndex = index;
    select(index);
    queuePreview(index);
  });
  list.addEventListener('pointerleave', () => {
    hoveredIndex = undefined;
    pointerPosition = undefined;
  });

  function renderLeaderboard() {
    const chart = selectedChart();
    leaderboard.hidden = !chart;
    if (!chart) return;
    const scores = readScores(chart.id);
    leaderboardEmpty.hidden = scores.length > 0;
    leaderboardList.hidden = scores.length === 0;
    leaderboardRows.replaceChildren(...scores.map(({ score, accuracy, bestCombo }, index) => {
      const row = document.createElement('tr');
      const rank = document.createElement('th');
      const grade = gradeForAccuracy(accuracy);
      rank.scope = 'row';
      rank.textContent = `#${index + 1}`;
      row.append(rank);
      for (const value of [grade, scoreFormat.format(score), formatAccuracy(accuracy), bestCombo]) {
        row.insertCell().textContent = value;
      }
      row.cells[1].className = 'score-grade';
      row.cells[1].dataset.grade = grade;
      return row;
    }));
    if (leaderboardList.dataset.chart !== chart.id) {
      leaderboardList.scrollTop = 0;
      leaderboardList.dataset.chart = chart.id;
    }
  }

  const original = lookup('original-chart');
  original.addEventListener('click', () => {
    variant = variant === 'original' ? preferredVariant : 'original';
    lockSelection(true);
    render();
  });
  for (const button of difficultyButtons) {
    button.addEventListener('click', () => {
      variant = button.dataset.chart;
      preferredVariant = variant;
      render();
    });
  }

  function filterRows() {
    const terms = search.value.toLowerCase().trim().split(/\s+/).filter(Boolean);
    visibleIndexes = [];
    for (const [index, track] of tracks.entries()) {
      const label = `${track.title} ${track.artist} ${track.album ?? ''}`.toLowerCase();
      const visible = terms.every((term) => label.includes(term));
      rows[index].parentElement.hidden = !visible;
      if (visible) visibleIndexes.push(index);
    }
    if (!visibleIndexes.includes(selected)) {
      stop();
      lockSelection(false);
      if (visibleIndexes.length) {
        selected = visibleIndexes[0];
        variant = preferredVariant;
      }
    }
    const empty = visibleIndexes.length === 0;
    searchEmpty.hidden = !empty;
    list.hidden = empty;
    detail.hidden = empty;
    actions.hidden = empty;
    const count = String(visibleIndexes.length);
    if (searchCount.textContent !== count) searchCount.textContent = count;
    return !empty;
  }

  function render() {
    const populated = filterRows();
    for (const button of difficultyButtons) button.setAttribute('aria-pressed', preferredVariant === button.dataset.chart && variant !== 'original');
    if (!populated) return;
    const track = tracks[selected];
    const chart = selectedChart();
    const hasAudio = Boolean(sourceFor(selected));
    original.hidden = !track.original;
    original.setAttribute('aria-pressed', variant === 'original');
    for (const [index, button] of rows.entries()) {
      button.tabIndex = index === selected ? 0 : -1;
      button.setAttribute('aria-pressed', index === selected);
      const level = index === selected ? chart?.level : (tracks[index][preferredVariant] ?? tracks[index].chart)?.level;
      const label = button.lastElementChild;
      if (level && label.textContent !== level) {
        label.textContent = level;
        label.setAttribute('aria-label', 'Level ' + level);
      }
    }
    if (title.textContent !== track.title && !reducedMotion.matches) {
      for (const animation of feature.getAnimations()) animation.cancel();
      feature.animate([{ opacity: .55, transform: 'translateX(-9px)' }, { opacity: 1, transform: 'none' }],
        { duration: 170, easing: 'ease-out' });
    }
    title.textContent = track.title;
    artist.textContent = track.artist;
    setArtwork(screen, artworkFor(track));
    const metadata = [];
    if (chart) {
      metadata.push(['Tempo', chart.tempo], ['Length', formatTime(chart.duration)], ['Notes', chart.notes.length], ['Holds', chart.holdCount]);
    }
    if (track.album) artist.textContent += ' · ' + track.album;
    facts.replaceChildren(...metadata.map(([label, value]) => {
      const item = document.createElement('div');
      const term = document.createElement('dt');
      const detail = document.createElement('dd');
      term.textContent = label;
      detail.textContent = value;
      item.append(term, detail);
      return item;
    }));
    facts.hidden = metadata.length === 0;
    status.textContent = chart === practice ? 'Metronome chart' : hasAudio
      ? (chart ? chart.style ?? '' : 'Preview only') : (chart ? 'Add local audio to play this chart.' : 'Add local audio to preview this song.');
    status.hidden = status.textContent === '';
    attach.hidden = !track.filename;
    attach.textContent = hasAudio ? 'Change audio file' : 'Choose audio file';
    previewButton.hidden = !hasAudio;
    playButton.hidden = !chart;
    playButton.disabled = Boolean(track.filename && !hasAudio);
    playButton.textContent = chart && chart === track.original ? 'Play original chart' : 'Play chart';
    renderLeaderboard();
  }

  function select(index) {
    if (selected === index) return;
    stop();
    selected = index;
    variant = preferredVariant;
    detail.scrollTop = 0;
    render();
  }

  function focusRow(index) {
    const row = rows[index];
    select(index);
    row.focus({ preventScroll: true });
    const bounds = row.getBoundingClientRect();
    const viewport = list.getBoundingClientRect();
    if (bounds.top < viewport.top) list.scrollTop += bounds.top - viewport.top;
    if (bounds.bottom > viewport.bottom) list.scrollTop += bounds.bottom - viewport.bottom;
  }

  search.addEventListener('input', () => {
    const previous = selected;
    render();
    list.scrollTop = 0;
    if (selected !== previous) queuePreview(selected);
  });
  search.addEventListener('keydown', (event) => {
    if (event.isComposing) return;
    if (event.key === 'ArrowDown' && visibleIndexes.length) {
      event.preventDefault();
      focusRow(selected);
    } else if (event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) launch();
    }
  });

  list.addEventListener('keydown', (event) => {
    const current = visibleIndexes.indexOf(selected);
    if (current === -1) return;
    if (event.key === 'Enter') {
      event.preventDefault();
      if (!event.repeat) launch();
      return;
    }
    const next = { ArrowDown: current + 1, ArrowUp: current - 1, Home: 0, End: visibleIndexes.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const index = Math.max(0, Math.min(visibleIndexes.length - 1, next));
    focusRow(visibleIndexes[index]);
  });

  lookup('songs-import').addEventListener('click', () => albumInput.click());
  attach.addEventListener('click', () => {
    attaching = selected;
    trackInput.click();
  });
  trackInput.addEventListener('change', () => {
    const [file] = trackInput.files;
    if (!file) return;
    trackInput.value = '';
    stop();
    files.set(attaching, file);
    select(attaching);
    render();
  });

  albumInput.addEventListener('change', () => {
    const matched = new Map();
    for (const file of albumInput.files) {
      const index = matchSongFilename(file.name, catalog);
      if (index !== -1 && !matched.has(index)) matched.set(index, file);
    }
    stop();
    for (const [index, file] of matched) files.set(index, file);
    const unmatched = albumInput.files.length - matched.size;
    importStatus.textContent = `${matched.size} files matched.${unmatched ? ` Choose a song to attach each of the ${unmatched} unmatched files.` : ''}`;
    importStatus.hidden = false;
    albumInput.value = '';
    render();
  });

  previewButton.addEventListener('click', () => {
    if (previewIndex === selected && !audio.paused) stop();
    else void preview(selected);
  });
  audio.addEventListener('ended', stop);
  function launch() {
    if (screen.hidden || !visibleIndexes.includes(selected)) return;
    const chart = selectedChart();
    const source = sourceFor(selected);
    if (!chart || (tracks[selected].filename && !source)) return;
    stop();
    playChart(chart, source);
  }
  playButton.addEventListener('click', launch);

  async function scanLegacyAudio() {
    const featuredUrl = new URL(catalog[0].filename, localAudio);
    const [album, featured, looseFiles] = await Promise.allSettled([
      fetch(new URL('tera-io/tracks.json', localAudio)).then((r) => r.ok ? r.json() : []),
      fetch(featuredUrl, { method: 'HEAD' })
        .then((r) => r.ok && r.headers.get('Content-Type')?.startsWith('audio/')),
      isLocalHost(location.hostname) ? discoverLocalSongs(localAudio) : [],
    ]);
    const found = new Map();
    if (album.status === 'fulfilled' && Array.isArray(album.value)) {
      for (const [index, track] of catalog.entries()) {
        if (album.value.includes(track.number)) found.set(index, new URL(track.filename, localAudio).href);
      }
    }
    if (featured.status === 'fulfilled' && featured.value) found.set(0, featuredUrl.href);
    if (looseFiles.status === 'fulfilled' && looseFiles.value) {
      for (const { name, url } of looseFiles.value) {
        const index = matchSongFilename(name, catalog);
        if (index !== -1 && !found.has(index)) found.set(index, url);
      }
    }
    return found;
  }

  function updateFolderSongs(entries) {
    const matched = new Map();
    const added = [];
    for (const { name, url } of entries) {
      const index = matchSongFilename(name, catalog);
      if (index !== -1 && !matched.has(index)) matched.set(index, url);
      else if (index === -1) added.push({ ...displayNameForFile(name), url });
    }

    const previous = tracks.slice(catalog.length);
    folderSources = matched;
    if (previous.length === added.length && previous.every((track, index) => track.url === added[index].url)) return;

    const selectedUrl = tracks[selected].url;
    const restoreFocus = rows.slice(catalog.length).includes(document.activeElement);
    for (const button of rows.splice(catalog.length)) button.parentElement.remove();
    tracks = [...catalog, ...added];
    for (const [index, track] of added.entries()) rows.push(appendRow(track, catalog.length + index));
    if (selectedUrl) {
      selected = Math.max(0, tracks.findIndex((track) => track.url === selectedUrl));
      variant = preferredVariant;
      lockSelection(false);
    }
    hoveredIndex = undefined;
    return restoreFocus;
  }

  async function refreshSources() {
    legacyScan ??= scanLegacyAudio();
    const [entries, legacyFiles] = await Promise.all([
      isLocalHost(location.hostname) ? discoverLocalSongs() : null,
      legacyScan,
    ]);
    const previousSource = sourceFor(selected);
    const previousIndex = selected;
    const wasPreviewing = previewIndex === selected;
    installed = legacyFiles;
    const restoreFocus = entries && updateFolderSongs(entries);
    const sourceChanged = sourceFor(selected) !== previousSource || selected !== previousIndex;
    if (sourceChanged) stop();
    if (screen.hidden) return;
    render();
    if (restoreFocus) {
      if (visibleIndexes.length) focusRow(selected);
      else search.focus();
    }
    if (sourceChanged && (wasPreviewing || rows[selected] === document.activeElement || selected === hoveredIndex)) {
      queuePreview(selected);
    }
  }

  function refresh() {
    if (screen.hidden) return;
    pendingScan ??= refreshSources().finally(() => { pendingScan = undefined; });
    return pendingScan;
  }

  function open(scoreChart) {
    const index = scoreChart ? tracks.findIndex((track) => [track.chart, track.easy, track.master, track.ln, track.original].includes(scoreChart)) : -1;
    if (index >= 0) {
      if (!visibleIndexes.includes(index)) search.value = '';
      selected = index;
      variant = ['original', 'easy', 'master', 'ln'].find(key => tracks[index][key] === scoreChart) ?? 'current';
      if (variant !== 'original' && tracks[index].easy) preferredVariant = variant;
      lockSelection(true);
    }
    render();
    if (index >= 0) leaderboardTitle.focus();
    else if (visibleIndexes.length) focusRow(selected);
    else search.focus();
    return refresh();
  }

  return { open, refresh, stop };
}
