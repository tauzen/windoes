import { useEffect } from 'react';

// The keys and the scrolling of the Windows 98 drop list: the open list of a
// combo, as the address bar, Internet Explorer's AutoComplete and the dialog
// drop-down lists draw it (`.drop-list` in controls.css).

/**
 * What a key means to a list and its combo: F4 and Alt+Down open or close a
 * drop list, Up and Down step one line, Home and End go to the first and
 * last line, Enter chooses the highlighted line, and Escape closes the list.
 *
 * @param {KeyboardEvent | import('react').KeyboardEvent} event
 * @returns {'toggle' | 'choose' | 'close' | 'first' | 'last' | -1 | 1 | null} The
 *   key's meaning; a step of -1 or 1 for Up and Down; null for any other key.
 */
export function listKey(event) {
  const { key } = event;
  if (key === 'F4' || (key === 'ArrowDown' && event.altKey)) return 'toggle';
  if (key === 'ArrowUp') return -1;
  if (key === 'ArrowDown') return 1;
  if (key === 'Home') return 'first';
  if (key === 'End') return 'last';
  if (key === 'Enter') return 'choose';
  if (key === 'Escape') return 'close';
  return null;
}

/**
 * The line a key from `listKey` moves to in a list of `count` lines: Up and
 * Down step from `index`, Home and End go to the first and last line, and
 * the line stays inside the list.
 *
 * @param {ReturnType<typeof listKey>} key - The key's meaning.
 * @param {number} index - The current line; -1 when none.
 * @param {number} count - The number of lines.
 * @returns {number | null} The line; null when the key does not move.
 */
export function stepLine(key, index, count) {
  let next;
  if (typeof key === 'number') next = index + key;
  else if (key === 'first') next = 0;
  else if (key === 'last') next = count - 1;
  else return null;
  return Math.max(0, Math.min(next, count - 1));
}

/**
 * Scrolls a list so that its chosen line (`aria-selected="true"`, or the line
 * `selector` finds) shows, after every change of `chosen`. Only the list
 * scrolls, not the page or the window round it.
 *
 * @param {import('react').RefObject<HTMLElement | null>} listRef - The list.
 * @param {unknown} chosen - The chosen line; the list scrolls when it changes.
 * @param {string} [selector] - Finds the chosen line.
 */
export function useChosenLineInView(listRef, chosen, selector = '[aria-selected="true"]') {
  useEffect(() => {
    const list = listRef.current;
    const line = list?.querySelector(selector);
    if (!list || !line) return;
    const top =
      line.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientTop;
    const bottom = top + line.getBoundingClientRect().height;
    if (top < 0) list.scrollTop += top;
    else if (bottom > list.clientHeight) list.scrollTop += bottom - list.clientHeight;
  }, [listRef, chosen, selector]);
}
