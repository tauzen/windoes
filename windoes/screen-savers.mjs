// The screensavers the Display Properties Screen Saver tab offers, and the
// saved choice: which one runs and after how many idle minutes. Pipes is drawn
// for Windoes (pipes.mjs); it copies no Windows screensaver art.

/**
 * @typedef {'none' | 'pipes'} ScreenSaverId
 *
 * @typedef {Object} ScreenSaverChoice
 * @property {ScreenSaverId} saver - The screensaver that runs, or 'none'.
 * @property {number} wait - Idle minutes before it runs, WAIT_MIN to WAIT_MAX.
 */

/** @type {{ id: ScreenSaverId, name: string }[]} */
export const SCREEN_SAVERS = [
  { id: 'none', name: '(None)' },
  { id: 'pipes', name: 'Pipes' },
];

// The Wait field takes whole minutes in this range, as in 98.
export const WAIT_MIN = 1;
export const WAIT_MAX = 60;

/** @type {ScreenSaverChoice} */
export const NO_SCREEN_SAVER = { saver: 'none', wait: 14 };

/**
 * A choice from storage or a dialog: unknown screensavers become (None) and
 * the wait becomes a whole number of minutes in range.
 *
 * @param {unknown} stored
 * @returns {ScreenSaverChoice}
 */
export function validScreenSaver(stored) {
  const value =
    stored && typeof stored === 'object' ? /** @type {Record<string, unknown>} */ (stored) : {};
  const saver = SCREEN_SAVERS.find((entry) => entry.id === value.saver);
  const wait = Number(value.wait);
  return {
    saver: saver ? saver.id : NO_SCREEN_SAVER.saver,
    wait: Number.isFinite(wait)
      ? Math.min(WAIT_MAX, Math.max(WAIT_MIN, Math.round(wait)))
      : NO_SCREEN_SAVER.wait,
  };
}

/**
 * @param {ScreenSaverChoice} a
 * @param {ScreenSaverChoice} b
 */
export function sameScreenSaver(a, b) {
  return a.saver === b.saver && a.wait === b.wait;
}
