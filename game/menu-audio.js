const menuVolumeKey = 'shift.menu-volume';

export function setupMenuAudio(menu, preview, volumeInput, volumeLabel) {
  menu.src = new URL('./audio/menu-loop.wav', import.meta.url).href;
  let onMenu = true;

  function updatePlayback() {
    if (!onMenu || document.hidden || menu.volume === 0) {
      if (!menu.paused) menu.pause();
    } else if (menu.paused) {
      void menu.play().catch(() => {
        // Browsers may require a user gesture before playing background audio.
      });
    }
  }

  function applyVolume(value) {
    volumeInput.value = value;
    volumeLabel.value = `${value}%`;
    menu.volume = value / 100 * .32;
    preview.volume = value / 100 * .72;
    if (value === 0) preview.pause();
  }

  try {
    const saved = localStorage.getItem(menuVolumeKey);
    if (saved !== null && /^\d+$/.test(saved) && Number(saved) <= 100) volumeInput.value = saved;
  } catch {
    // The controls still work in browsers that block storage.
  }
  applyVolume(volumeInput.valueAsNumber);
  volumeInput.addEventListener('input', () => {
    const value = volumeInput.valueAsNumber;
    applyVolume(value);
    try {
      localStorage.setItem(menuVolumeKey, String(value));
    } catch {
      // Keep the adjustment for this session if persistence is unavailable.
    }
    updatePlayback();
  });
  document.addEventListener('pointerup', updatePlayback);
  document.addEventListener('keydown', updatePlayback);
  document.addEventListener('visibilitychange', updatePlayback);
  updatePlayback();

  return function setMenuScreen(active) {
    onMenu = active;
    updatePlayback();
  };
}
