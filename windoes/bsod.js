// ══════════════════════════════════════════════
// Blue screen and random message-box timers
// ══════════════════════════════════════════════
// The blue screen itself is the `bsod` store slice, drawn by
// shell/BootScreens.jsx. This module only picks a message, beeps, and runs
// the timers that raise a random blue screen or message box after boot.
import WindoesApp from './app-state.js';

const { bsodMessages, randomErrors } = WindoesApp.config;
let randomBsodTimerId = null;
let randomErrorTimerId = null;

function clearTimer(timerId) {
  if (timerId) {
    window.clearTimeout(timerId);
  }
}

function isBsodActive() {
  return WindoesApp.state.get().bsod.active;
}

function triggerBSOD() {
  if (isBsodActive()) return;
  WindoesApp.state.dispatch({
    type: 'BSOD_SHOW',
    message: bsodMessages[Math.floor(Math.random() * bsodMessages.length)],
  });
  WindoesApp.sound.playBeep(200, 0.5, 'sawtooth');
}

function scheduleRandomBSOD() {
  // Random BSOD every 2-6 minutes
  const delay = (120 + Math.random() * 240) * 1000;
  clearTimer(randomBsodTimerId);
  randomBsodTimerId = window.setTimeout(() => {
    if (WindoesApp.state.get().boot.done) triggerBSOD();
  }, delay);
}

// A dismissed blue screen starts the wait for the next random one.
let wasBsodActive = isBsodActive();
const unsubscribe = WindoesApp.state.subscribe(() => {
  const active = isBsodActive();
  if (wasBsodActive && !active) scheduleRandomBSOD();
  wasBsodActive = active;
});

function scheduleRandomError() {
  const delay = (60 + Math.random() * 180) * 1000;
  clearTimer(randomErrorTimerId);
  randomErrorTimerId = window.setTimeout(() => {
    if (WindoesApp.state.get().boot.done && !isBsodActive() && !WindoesApp.errorDialog.isOpen()) {
      const err = randomErrors[Math.floor(Math.random() * randomErrors.length)];
      WindoesApp.errorDialog.show(err);
    }
    scheduleRandomError();
  }, delay);
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    unsubscribe();
    clearTimer(randomBsodTimerId);
    clearTimer(randomErrorTimerId);
    randomBsodTimerId = null;
    randomErrorTimerId = null;
  });
}

// Register on shared namespace
WindoesApp.bsod = {
  scheduleRandomBSOD,
  scheduleRandomError,
  triggerBSOD,
};
