// ══════════════════════════════════════════════
// Random blue screen and random message-box timers
// ══════════════════════════════════════════════
// When the store reports boot finished, each timer waits a random quiet interval and then raises a
// random blue screen or a random message box. Dismissing a random crash (a
// blue screen, or a message box this module raised) starts a new quiet
// interval for both timers. Other message boxes do not touch the timers.

/**
 * @param {object} deps
 * @param {ReturnType<typeof import('./store.mjs').createStore>} deps.store
 * @param {{ bsodMessages: string[], randomErrors: { title: string, text: string, icon: string }[], bsodTiming: { quietMs: number, spreadMs: number }, errorTiming: { quietMs: number, spreadMs: number } }} deps.config
 * @param {() => void} deps.beep
 */
export function createCrashTimers({ store, config, beep }) {
  const { bsodMessages, randomErrors, bsodTiming, errorTiming } = config;
  const pickBsod = messagePicker(bsodMessages);
  const pickError = messagePicker(randomErrors);
  const timerIds = { bsod: 0, error: 0 };

  const isBsodActive = () => store.get().bsod.active;
  const isMessageBoxOpen = () => store.get().messageBox.open;
  const isRandomCrashUp = () =>
    isBsodActive() || (isMessageBoxOpen() && store.get().messageBox.random);

  function triggerBSOD() {
    if (isBsodActive()) return;
    store.dispatch({ type: 'BSOD_SHOW', message: pickBsod() });
    beep();
  }

  function scheduleRandomBSOD() {
    clearTimeout(timerIds.bsod);
    timerIds.bsod = setTimeout(() => {
      if (store.get().boot.done && !isMessageBoxOpen()) {
        triggerBSOD();
      } else {
        scheduleRandomBSOD();
      }
    }, randomDelay(bsodTiming));
  }

  function scheduleRandomError() {
    clearTimeout(timerIds.error);
    timerIds.error = setTimeout(() => {
      if (store.get().boot.done && !isBsodActive() && !isMessageBoxOpen()) {
        store.dispatch({ type: 'MESSAGE_BOX_SHOW', ...pickError(), random: true });
      }
      scheduleRandomError();
    }, randomDelay(errorTiming));
  }

  function startQuietInterval() {
    scheduleRandomBSOD();
    scheduleRandomError();
  }

  // Timers made after boot finished (a hot reload) start at once.
  let wasBootDone = store.get().boot.done;
  let wasRandomCrashUp = isRandomCrashUp();
  if (wasBootDone) startQuietInterval();
  const unsubscribe = store.subscribe(() => {
    const bootDone = store.get().boot.done;
    const up = isRandomCrashUp();
    if ((bootDone && !wasBootDone) || (wasRandomCrashUp && !up)) startQuietInterval();
    wasBootDone = bootDone;
    wasRandomCrashUp = up;
  });

  function stop() {
    unsubscribe();
    clearTimeout(timerIds.bsod);
    clearTimeout(timerIds.error);
  }

  return { stop };
}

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
