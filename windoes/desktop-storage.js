// Desktop icon positions, the desktop background and the colour scheme
// survive a reload. This module loads each saved value into the `desktop`
// store slice once at start and saves it whenever it changes, so every action
// that moves icons or applies a background or scheme is saved without its own
// wiring.
import WindoesApp from './app-state.js';

/**
 * Restore one saved value, then save each later change.
 *
 * @param {string} storageKey
 * @param {(saved: unknown) => import('./app-state-reducer.mjs').WindoesAction} restoreAction
 * @param {(state: ReturnType<typeof WindoesApp.state.get>) => unknown} select
 */
function keep(storageKey, restoreAction, select) {
  let stored = null;
  try {
    stored = JSON.parse(localStorage.getItem(storageKey) || 'null');
  } catch {
    // Unavailable or invalid storage must not prevent desktop use.
  }
  WindoesApp.state.dispatch(restoreAction(stored));
  let saved = select(WindoesApp.state.get());
  WindoesApp.state.subscribe(() => {
    const value = select(WindoesApp.state.get());
    if (value === saved) return;
    saved = value;
    try {
      localStorage.setItem(storageKey, JSON.stringify(value));
    } catch {
      // The desktop still works when storage is unavailable.
    }
  });
}

/** Restore the saved desktop and colour scheme, then save each later change. Call once. */
export function keepDesktop() {
  keep(
    'windoes.desktopIconPositions',
    (positions) => ({ type: 'DESKTOP_ICONS_RESTORE', positions }),
    (state) => state.desktop.positions
  );
  keep(
    'windoes.desktopBackground',
    (background) => ({ type: 'DESKTOP_BACKGROUND_RESTORE', background }),
    (state) => state.desktop.background
  );
  keep(
    'windoes.colourScheme',
    (scheme) => ({ type: 'DESKTOP_SCHEME_RESTORE', scheme }),
    (state) => state.desktop.scheme
  );
}
