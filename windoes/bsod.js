// ══════════════════════════════════════════════
// Blue screen and random message-box timers
// ══════════════════════════════════════════════
// The blue screen is the `bsod` store slice, drawn by shell/BootScreens.jsx;
// message boxes are the `messageBox` slice, drawn by shell/ErrorDialog.jsx.
// The timers themselves live in crash-timers.mjs; this module binds them to
// the shell store and starts them from boot.js.
import WindoesApp from './app-state.js';
import { createCrashTimers } from './crash-timers.mjs';

const timers = createCrashTimers({
  store: WindoesApp.state,
  config: WindoesApp.config,
  beep: () => WindoesApp.sound.playBeep(200, 0.5, 'sawtooth'),
});

if (import.meta.hot) {
  import.meta.hot.dispose(timers.stop);
}

// Register on shared namespace
WindoesApp.bsod = {
  scheduleRandomBSOD: timers.scheduleRandomBSOD,
  scheduleRandomError: timers.scheduleRandomError,
  triggerBSOD: timers.triggerBSOD,
};
