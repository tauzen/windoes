import { useEffect } from 'react';

// The keys and the scrolling of the Windows 98 drop list: the open list of a
// combo, as the address bar, Internet Explorer's AutoComplete and the dialog
// drop-down lists draw it (`.drop-list` in controls.css).

/**
 * What a key means to a combo and its drop list: F4 and Alt+Down open or
 * close the list, Up and Down step one line, Enter chooses the highlighted
 * line, and Escape closes the list.
 *
 * @param {KeyboardEvent | import('react').KeyboardEvent} event
 * @returns {'toggle' | 'choose' | 'close' | -1 | 1 | null} The key's meaning; a
 *   step of -1 or 1 for Up and Down; null for any other key.
 */
export function listKey(event) {
  const { key } = event;
  if (key === 'F4' || (key === 'ArrowDown' && event.altKey)) return 'toggle';
  if (key === 'ArrowUp') return -1;
  if (key === 'ArrowDown') return 1;
  if (key === 'Enter') return 'choose';
  if (key === 'Escape') return 'close';
  return null;
}

/**
 * Scrolls a list so that its chosen line (`aria-selected="true"`) shows,
 * after every change of `chosen`. Only the list scrolls, not the page or
 * the window round it.
 *
 * @param {import('react').RefObject<HTMLElement | null>} listRef - The list.
 * @param {unknown} chosen - The chosen line; the list scrolls when it changes.
 */
export function useChosenLineInView(listRef, chosen) {
  useEffect(() => {
    const list = listRef.current;
    const line = list?.querySelector('[aria-selected="true"]');
    if (!list || !line) return;
    const top =
      line.getBoundingClientRect().top - list.getBoundingClientRect().top - list.clientTop;
    const bottom = top + line.getBoundingClientRect().height;
    if (top < 0) list.scrollTop += top;
    else if (bottom > list.clientHeight) list.scrollTop += bottom - list.clientHeight;
  }, [listRef, chosen]);
}
