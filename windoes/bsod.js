// ══════════════════════════════════════════════
// Blue screen and random message-box timers
// ══════════════════════════════════════════════
// The blue screen itself is the `bsod` store slice, drawn by
// shell/BootScreens.jsx. This module only picks a message, beeps, and runs
// the timers that raise a random blue screen or message box after boot.
import WindoesApp from './app-state.js';

const { bsodMessages, randomErrors, bsodTiming, errorTiming } = WindoesApp.config;
let randomBsodTimerId = null;
let randomErrorTimerId = null;
const pickBsod = messagePicker(bsodMessages);
const pickError = messagePicker(randomErrors);

function messagePicker(messages) {
  let previous = -1;
  return () => {
    let index = Math.floor(Math.random() * (previous < 0 ? messages.length : messages.length - 1));
    if (previous >= 0 && index >= previous) index += 1;
    previous = index;
    return messages[index];
  };
}

function randomDelay({ quietMs, spreadMs }) {
  return quietMs + Math.random() * spreadMs;
}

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
    message: pickBsod(),
  });
  WindoesApp.sound.playBeep(200, 0.5, 'sawtooth');
}

function scheduleRandomBSOD() {
  const delay = randomDelay(bsodTiming);
  clearTimer(randomBsodTimerId);
  randomBsodTimerId = window.setTimeout(() => {
    if (WindoesApp.state.get().boot.done && !WindoesApp.errorDialog.isOpen()) {
      triggerBSOD();
    } else {
      scheduleRandomBSOD();
    }
  }, delay);
}

// A dismissed blue screen starts the wait for the next random one.
let wasBsodActive = isBsodActive();
const unsubscribe = WindoesApp.state.subscribe(() => {
  const active = isBsodActive();
  if (wasBsodActive && !active) {
    scheduleRandomBSOD();
    scheduleRandomError();
  }
  wasBsodActive = active;
});

function scheduleRandomError() {
  const delay = randomDelay(errorTiming);
  clearTimer(randomErrorTimerId);
  randomErrorTimerId = window.setTimeout(() => {
    if (WindoesApp.state.get().boot.done && !isBsodActive() && !WindoesApp.errorDialog.isOpen()) {
      WindoesApp.errorDialog.show(pickError());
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
