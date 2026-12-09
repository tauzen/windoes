// Desktop icon positions survive a reload. This module loads the saved
// positions into the `desktop` store slice once at start and saves them
// whenever `desktop.positions` changes, so every action that moves icons is
// saved without its own wiring.
import WindoesApp from './app-state.js';

const storageKey = 'windoes.desktopIconPositions';

function readSavedPositions() {
  try {
    return JSON.parse(localStorage.getItem(storageKey) || '{}');
  } catch {
    // Unavailable or invalid storage must not prevent desktop use.
    return {};
  }
}

/** Restore the saved positions, then save each later change. Call once. */
export function keepDesktopPositions() {
  WindoesApp.state.dispatch({ type: 'DESKTOP_ICONS_RESTORE', positions: readSavedPositions() });
  let saved = WindoesApp.state.get().desktop.positions;
  WindoesApp.state.subscribe(() => {
    const positions = WindoesApp.state.get().desktop.positions;
    if (positions === saved) return;
    saved = positions;
    try {
      localStorage.setItem(storageKey, JSON.stringify(positions));
    } catch {
      // Moving icons still works when storage is unavailable.
    }
  });
}
