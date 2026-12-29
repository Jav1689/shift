const tracks = [
  'Body F10ating in the Zero Gravity Space',
  '1nput This 2 Y0ur Spine',
  'Dance with Silence',
  'Compute It With Some Devilish Alcoholic Steampunk Engines',
  'Fly Wit Me',
  '+ERABY+E CONNEC+10N',
  'Tera I/O',
  'M1LLI0N PP',
  'Flamewall',
  'BAD ACCESS (FROM A MOE MAID)',
];

function filenameKey(value) {
  return value.toLowerCase().replace(/[^a-z0-9]/g, '');
}

const trackKeys = tracks.map(filenameKey);
const flamewallIndex = tracks.indexOf('Flamewall');
const localFolder = new URL('../local-audio/tera-io/', import.meta.url);

export function setupTeraAlbum(screen, playFlamewall) {
  const list = screen.querySelector('#tera-tracks');
  const selectedTitle = screen.querySelector('#tera-selected-title');
  const fileStatus = screen.querySelector('#tera-file-status');
  const importStatus = screen.querySelector('#tera-import-status');
  const albumInput = screen.querySelector('#tera-album-files');
  const trackInput = screen.querySelector('#tera-track-file');
  const audio = screen.querySelector('#tera-audio');
  const playChart = screen.querySelector('#tera-play-chart');
  const files = new Map();
  const localTracks = new Set();
  let selected = 0;
  let objectUrl;
  let checkedLocalFiles = false;

  const rows = tracks.map((title, index) => {
    const item = document.createElement('li');
    const button = document.createElement('button');
    const name = document.createElement('span');
    const status = document.createElement('span');
    button.type = 'button';
    button.className = 'album-track';
    name.textContent = title;
    status.className = 'album-track-status';
    status.textContent = 'Choose audio';
    button.append(name, status);
    button.addEventListener('click', () => {
      if (selected === index) return;
      selected = index;
      showSelection();
    });
    item.append(button);
    list.append(item);
    return {button, status};
  });

  function stop() {
    if (audio.hasAttribute('src')) {
      audio.pause();
      audio.removeAttribute('src');
      audio.load();
    }
    if (objectUrl) {
      URL.revokeObjectURL(objectUrl);
      objectUrl = undefined;
    }
    audio.hidden = true;
  }

  function updateTracks() {
    for (const [index, row] of rows.entries()) {
      row.button.setAttribute('aria-pressed', index === selected);
      row.status.textContent = files.has(index) || localTracks.has(index) ? 'Ready' : 'Choose audio';
    }
    playChart.hidden = selected !== flamewallIndex;
    playChart.disabled = !files.has(selected) && !localTracks.has(selected);
  }

  function localSource(index) {
    const number = String(index + 1).padStart(2, '0');
    return new URL(`${number}.mp3`, localFolder);
  }

  function showSelection() {
    stop();
    updateTracks();
    const file = files.get(selected);
    selectedTitle.textContent = tracks[selected];
    if (file) {
      fileStatus.textContent = file.name;
      objectUrl = URL.createObjectURL(file);
      audio.src = objectUrl;
      audio.hidden = false;
    } else if (localTracks.has(selected)) {
      fileStatus.textContent = 'Audio loaded from your local album.';
      audio.src = localSource(selected).href;
      audio.hidden = false;
    } else {
      fileStatus.textContent = 'Choose a local audio file for this track.';
    }
  }

  function readyCount() {
    return new Set([...localTracks, ...files.keys()]).size;
  }

  async function open() {
    showSelection();
    if (checkedLocalFiles || !['localhost', '127.0.0.1', '[::1]'].includes(location.hostname)) return;
    checkedLocalFiles = true;

    try {
      const response = await fetch(new URL('tracks.json', localFolder));
      if (!response.ok) return;
      const installed = await response.json();
      for (const number of installed) {
        if (Number.isInteger(number) && number >= 1 && number <= tracks.length) localTracks.add(number - 1);
      }
      importStatus.textContent = `${readyCount()} of ${tracks.length} tracks ready.`;
      if (!screen.hidden) {
        if (audio.hasAttribute('src')) updateTracks();
        else showSelection();
      }
    } catch {
      // The album screen still accepts audio through the file picker.
    }
  }

  screen.querySelector('#tera-import-album').addEventListener('click', () => albumInput.click());
  screen.querySelector('#tera-import-track').addEventListener('click', () => trackInput.click());
  playChart.addEventListener('click', () => {
    const source = files.get(flamewallIndex) ?? localSource(flamewallIndex).href;
    stop();
    playFlamewall(source);
  });
  albumInput.addEventListener('change', () => {
    const matched = new Map();
    for (const file of albumInput.files) {
      const key = filenameKey(file.name.replace(/\.[^.]+$/, ''));
      const index = trackKeys.findIndex(title => key.endsWith(title));
      if (index !== -1 && !matched.has(index)) matched.set(index, file);
    }
    for (const [index, file] of matched) files.set(index, file);
    const unmatched = albumInput.files.length - matched.size;
    importStatus.textContent = matched.size ? `${readyCount()} of ${tracks.length} tracks ready.` : '';
    if (unmatched) importStatus.textContent += `${matched.size ? ' ' : ''}Choose tracks individually for ${unmatched} unmatched or duplicate ${unmatched === 1 ? 'file' : 'files'}.`;
    albumInput.value = '';
    if (!files.has(selected) && matched.size) selected = matched.keys().next().value;
    showSelection();
  });

  trackInput.addEventListener('change', () => {
    const [file] = trackInput.files;
    if (!file) return;
    files.set(selected, file);
    trackInput.value = '';
    importStatus.textContent = `${readyCount()} of ${tracks.length} tracks ready.`;
    showSelection();
  });

  audio.addEventListener('error', () => {
    if (!audio.hasAttribute('src')) return;
    fileStatus.textContent = 'This file couldn’t be played. Choose another local audio file.';
    stop();
  });

  return {open, stop};
}
