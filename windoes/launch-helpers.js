// Shared helpers for window launchers (open*).
import WindoesApp from './app-state.js';
import { appById } from './apps.js';

// Close the Start menu, unpress the Start button, collapse submenus,
// and play the click sound. Called from every open*() so the behaviour stays
// consistent regardless of how the launcher was triggered.
export function closeStartMenuBoilerplate() {
  WindoesApp.state.dispatch({ type: 'START_MENU_CLOSE' });
  WindoesApp.sound.playClickSound();
}

// Open a window and apply the standard launch side-effects used by app launchers.
export function openWindowBoilerplate(windowId) {
  WindoesApp.WindowManager.open(windowId);
  closeStartMenuBoilerplate();
}

// Open a built-in app from its `apps.js` entry: an embedded page opens in the
// shared application window, any other app through its `WindoesApp.open` handler.
export function launchApp(appId) {
  const app = appById(appId);
  if (app.page) WindoesApp.open.app(app.id);
  else WindoesApp.open[app.launch]();
}
