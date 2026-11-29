// ══════════════════════════════════════════════
// BSOD System
// ══════════════════════════════════════════════
import WindoesApp from './app-state.js';

const bsod = document.querySelector('#bsod');
const bsodText = document.querySelector('#bsodText');
const bsodFooter = document.querySelector('#bsodFooter');

const { bsodMessages, randomErrors } = WindoesApp.config;
let bsodActive = false;
let randomBsodTimerId = null;
let randomErrorTimerId = null;

// The closing "Press any key to continue" line is the centred footer of the
// text-mode page; everything before it is the left-aligned body.
const FOOTER_PROMPT = /\n*(Press any key to continue[^\n]*)\s*$/;

function splitMessage(message) {
  const match = FOOTER_PROMPT.exec(message);
  if (!match) return { body: message, footer: '' };
  return { body: message.slice(0, match.index), footer: match[1] };
}

function clearTimer(timerId) {
  if (timerId) {
    window.clearTimeout(timerId);
  }
}

function triggerBSOD() {
  if (bsodActive) return;
  bsodActive = true;
  const { body, footer } = splitMessage(
    bsodMessages[Math.floor(Math.random() * bsodMessages.length)]
  );
  bsodText.textContent = body;
  bsodFooter.textContent = footer;
  bsod.classList.add('active');
  WindoesApp.sound.playBeep(200, 0.5, 'sawtooth');
}

function dismissBSOD() {
  bsod.classList.remove('active');
  bsodActive = false;
  scheduleRandomBSOD();
}

function onKeyDown() {
  if (bsodActive) {
    dismissBSOD();
  }
}

document.addEventListener('keydown', onKeyDown);
bsod.addEventListener('click', dismissBSOD);

function scheduleRandomBSOD() {
  // Random BSOD every 2-6 minutes
  const delay = (120 + Math.random() * 240) * 1000;
  clearTimer(randomBsodTimerId);
  randomBsodTimerId = window.setTimeout(() => {
    if (WindoesApp.state.get().boot.done && !bsodActive) triggerBSOD();
  }, delay);
}

// ══════════════════════════════════════════════
// Error / Info Dialog API (implemented in shell/ErrorDialog.jsx)
// ══════════════════════════════════════════════
function showErrorDialog(err) {
  if (typeof WindoesApp.errorDialog.show === 'function') {
    WindoesApp.errorDialog.show(err);
  }
}

function scheduleRandomError() {
  const delay = (60 + Math.random() * 180) * 1000;
  clearTimer(randomErrorTimerId);
  randomErrorTimerId = window.setTimeout(() => {
    const isErrorOpen = !!(
      typeof WindoesApp.errorDialog.isOpen === 'function' && WindoesApp.errorDialog.isOpen()
    );
    if (WindoesApp.state.get().boot.done && !bsodActive && !isErrorOpen) {
      const err = randomErrors[Math.floor(Math.random() * randomErrors.length)];
      showErrorDialog(err);
    }
    scheduleRandomError();
  }, delay);
}

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    document.removeEventListener('keydown', onKeyDown);
    bsod.removeEventListener('click', dismissBSOD);
    clearTimer(randomBsodTimerId);
    clearTimer(randomErrorTimerId);
    randomBsodTimerId = null;
    randomErrorTimerId = null;
  });
}

// Register on shared namespace
WindoesApp.bsod = {
  showErrorDialog,
  scheduleRandomBSOD,
  scheduleRandomError,
  triggerBSOD,
};
