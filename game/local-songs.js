const folder = new URL('../local-songs/', import.meta.url);
const audioExtension = /\.(?:mp3|wav|ogg|oga|flac|m4a|aac|opus|webm)$/i;

export function isLocalHost(hostname) {
  return ['localhost', '127.0.0.1', '[::1]'].includes(hostname);
}

function filenameKey(name) {
  return name.toLowerCase().replace(/[^a-z0-9]/g, '');
}

export function matchSongFilename(filename, catalog) {
  const name = filenameKey(filename.replace(/\.[^.]+$/, ''));
  return catalog.findIndex((track) => track.filename && (name.endsWith(filenameKey(track.title)) || name === track.audioId));
}

export function songFileFromLink(href, directory) {
  if (!href) return null;
  try {
    const url = new URL(href, directory);
    if (url.origin !== directory.origin || url.username || url.password || url.search || url.hash
      || !url.pathname.startsWith(directory.pathname)) return null;
    const name = decodeURIComponent(url.pathname.slice(directory.pathname.length));
    if (!audioExtension.test(name) || name.startsWith('.') || /[/\\\u0000-\u001f]/.test(name)) return null;
    return { name, url: url.href };
  } catch {
    return null;
  }
}

export function displayNameForFile(filename) {
  const name = filename.replace(audioExtension, '').replace(/^\d+\s*[-._]\s*/, '').trim();
  const split = name.indexOf(' - ');
  if (split <= 0 || split + 3 >= name.length) return { title: name, artist: 'Local audio' };
  return { artist: name.slice(0, split).trim(), title: name.slice(split + 3).trim() };
}

export async function discoverLocalSongs(directory = folder) {
  try {
    const response = await fetch(directory, { cache: 'no-store', redirect: 'error' });
    if (response.status === 404) return [];
    if (!response.ok || !response.headers.get('Content-Type')?.startsWith('text/html')) return null;
    const index = document.createElement('template');
    index.innerHTML = await response.text();
    const entries = new Map();
    for (const link of index.content.querySelectorAll('a[href]')) {
      const entry = songFileFromLink(link.getAttribute('href'), directory);
      if (entry) entries.set(entry.url, entry);
    }
    return [...entries.values()].sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
  } catch {
    return null;
  }
}
