// Roving-focus arithmetic shared by every menu. Free of React, the DOM and
// menu data, so it is unit-testable in isolation.

/**
 * Resolve an arrow keypress to the next roving-focus index within a menu panel,
 * wrapping around the ends. `currentIndex` may be -1 when nothing in the panel
 * is focused yet. Returns `null` for keys that don't move focus.
 *
 * @param {string} key - `KeyboardEvent.key`.
 * @param {number} currentIndex - Index of the focused item, or -1.
 * @param {number} length - Number of focusable items in the panel.
 * @returns {number | null}
 */
export function nextRovingIndex(key, currentIndex, length) {
  if (length <= 0) return null;

  switch (key) {
    case 'ArrowDown':
      return currentIndex < 0 ? 0 : (currentIndex + 1) % length;
    case 'ArrowUp':
      return currentIndex < 0 ? length - 1 : (currentIndex - 1 + length) % length;
    case 'Home':
      return 0;
    case 'End':
      return length - 1;
    default:
      return null;
  }
}
