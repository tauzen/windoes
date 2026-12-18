// One behaviour for every pop-up menu that opens at a point: the desktop and
// Explorer context menus, the taskbar window menu and the window menu-bar
// dropdowns. While open, the menu stays inside the viewport, closes on a press
// outside it (or a click into an embedded app's iframe), and takes Down, Up,
// Home, End, Escape and the item letters wherever focus is in the page. The
// Start menu shares the close rules through `useMenuDismiss` and the letters
// through `accessKeyItem`, and every cascading submenu shares the hover delay
// through `useMenuHoverDelay` and its place through `placeSubmenu`.

import { useEffect, useLayoutEffect, useRef } from 'react';
import { accessKeyTarget, nextRovingIndex } from './menu-keyboard.js';

// Windows 98 `MenuShowDelay`: the pointer must rest this long before a
// submenu opens, closes, or switches to another item's submenu.
const MENU_SHOW_DELAY_MS = 400;

/**
 * One pending hover change at a time. `later(change)` runs `change` after the
 * menu show delay and drops any change still pending; `cancel()` drops it
 * without a replacement. A pending change never runs after unmount.
 *
 * @returns {{ later: (change: () => void) => void, cancel: () => void }}
 */
export function useMenuHoverDelay() {
  const delay = useRef(null);
  if (!delay.current) {
    let timer = null;
    const cancel = () => {
      clearTimeout(timer);
      timer = null;
    };
    const later = (change) => {
      cancel();
      timer = setTimeout(() => {
        timer = null;
        change();
      }, MENU_SHOW_DELAY_MS);
    };
    delay.current = { later, cancel };
  }
  useEffect(() => delay.current.cancel, []);
  return delay.current;
}

/**
 * Where a cascading submenu goes, in viewport pixels, as in Windows 98: on the
 * side its parent opened to (the right for a first-level submenu), or on the
 * other side when that side has no room; and up as far as needed to keep its
 * bottom above the taskbar (or the viewport bottom when there is no taskbar).
 * When the space above the taskbar is shorter than the submenu, its bottom
 * still stays above the taskbar.
 *
 * @param {object} args
 * @param {DOMRect} args.parent - Box the submenu cascades from.
 * @param {DOMRect} args.panel - The submenu's own box; only its size is used.
 * @param {number} args.top - The submenu's top before it is kept on screen.
 * @param {number} [args.overlap] - How far the submenu overlaps `parent` on either side.
 * @param {boolean} [args.leftward] - The parent itself opened to the left.
 * @returns {{ left: number, top: number, flip: boolean }} `flip` is true when it opens to the left.
 */
export function placeSubmenu({ parent, panel, top, overlap = 0, leftward = false }) {
  const taskbar = document.querySelector('.taskbar')?.getBoundingClientRect();
  const floor = taskbar?.height ? taskbar.top : window.innerHeight;
  const rightLeft = parent.right - overlap;
  const leftLeft = parent.left + overlap - panel.width;
  const flip = leftward ? leftLeft >= 0 : rightLeft + panel.width > window.innerWidth;
  return {
    left: flip ? leftLeft : rightLeft,
    top: Math.min(Math.max(top, 0), floor - panel.height),
    flip,
  };
}

/**
 * The item a letter keypress picks among `items`, by their `data-access-key`
 * (see `accessKeyTarget`): `choose` is false when several items share the
 * letter and the item only takes focus. Null for any other key.
 *
 * @param {KeyboardEvent | import('react').KeyboardEvent} event
 * @param {HTMLElement[]} items - The menu's items, in order.
 * @returns {{ item: HTMLElement, choose: boolean } | null}
 */
export function accessKeyItem(event, items) {
  if (event.altKey || event.ctrlKey || event.metaKey) return null;
  const target = accessKeyTarget(
    event.key,
    items.map((item) => item.dataset.accessKey ?? ''),
    items.indexOf(/** @type {HTMLElement} */ (document.activeElement))
  );
  return target && { item: items[target.index], choose: target.choose };
}

const ITEM_SELECTOR = '[role="menuitem"]:not(:disabled)';

/** Enabled items of `menu` itself, not of a nested submenu. */
function menuItems(menu) {
  return [...menu.querySelectorAll(ITEM_SELECTOR)].filter(
    (item) => item.closest('[role="menu"]') === menu
  );
}

/**
 * While `open`, close on a pointer press outside `getInside()` (capturing, so
 * a handler that stops propagation cannot hide it) and when focus moves into an
 * iframe: a press inside an embedded app never reaches this document, the
 * window blurs instead.
 *
 * @param {object} options
 * @param {unknown} options.open - Truthy while the menu shows.
 * @param {() => (Element | null)[]} options.getInside - Elements a press may hit
 *   without closing the menu.
 * @param {() => void} options.onClose - Close the menu.
 */
export function useMenuDismiss({ open, getInside, onClose }) {
  const latest = useRef({ getInside, onClose });
  latest.current = { getInside, onClose };

  useEffect(() => {
    if (!open) return undefined;
    function onPointerDown(event) {
      const inside = latest.current.getInside();
      if (!inside.some((element) => element?.contains(event.target))) latest.current.onClose();
    }
    function onWindowBlur() {
      if (document.activeElement?.tagName === 'IFRAME') latest.current.onClose();
    }
    document.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('blur', onWindowBlur);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [open]);
}

/**
 * @param {object} options
 * @param {unknown} options.open - Truthy while the menu shows. A new truthy
 *   value (for example a new position object) counts as a fresh open.
 * @param {number} options.x - Requested left edge, in viewport pixels.
 * @param {number} options.y - Requested top edge, in viewport pixels.
 * @param {() => void} options.onClose - Close the menu.
 * @param {() => (Element | null)[]} [options.getAnchors] - Elements that open the
 *   menu; a press on them is not an outside press.
 * @param {boolean} [options.focusFirst] - Focus the first item on open.
 * @returns {import('react').RefObject<HTMLElement>} Ref for the menu element. The
 *   hook owns its `left` and `top` style.
 */
export function usePopupMenu({ open, x, y, onClose, getAnchors, focusFirst = false }) {
  const menuRef = useRef(null);
  const latest = useRef({ onClose });
  latest.current = { onClose };

  useMenuDismiss({
    open,
    getInside: () => [menuRef.current, ...(getAnchors?.() ?? [])],
    onClose,
  });

  // Every render while open: the items can change size with the selection.
  useLayoutEffect(() => {
    const menu = menuRef.current;
    if (!open || !menu) return;
    const { width, height } = menu.getBoundingClientRect();
    menu.style.left = `${Math.max(0, Math.min(x, window.innerWidth - width))}px`;
    menu.style.top = `${Math.max(0, Math.min(y, window.innerHeight - height))}px`;
  });

  useEffect(() => {
    const menu = menuRef.current;
    if (!open || !menu) return undefined;
    const returnFocus = document.activeElement;
    if (focusFirst) menuItems(menu)[0]?.focus();

    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        latest.current.onClose();
        if (returnFocus instanceof HTMLElement && returnFocus !== document.body) {
          returnFocus.focus();
        }
        return;
      }
      // Rove within the menu that holds focus: an open submenu, or the menu.
      const focusedMenu = document.activeElement?.closest?.('[role="menu"]');
      const items = menuItems(menu.contains(focusedMenu) ? focusedMenu : menu);
      const next = nextRovingIndex(event.key, items.indexOf(document.activeElement), items.length);
      if (next !== null) {
        event.preventDefault();
        items[next].focus();
        return;
      }
      // A letter: focus its item, and choose it when no other item shares the
      // letter. A submenu item opens its submenu with the first item focused.
      const picked = accessKeyItem(event, items);
      if (!picked) return;
      event.preventDefault();
      picked.item.focus();
      if (picked.choose) picked.item.click();
    }
    // The pointer and the keyboard share one highlight: moving over an item
    // focuses it. A menu that opens under a still pointer highlights nothing.
    function onPointerMove(event) {
      const item = event.target.closest?.(ITEM_SELECTOR);
      if (item && item !== document.activeElement) item.focus({ preventScroll: true });
    }

    document.addEventListener('keydown', onKeyDown);
    menu.addEventListener('pointermove', onPointerMove);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      menu.removeEventListener('pointermove', onPointerMove);
    };
  }, [open, focusFirst]);

  return menuRef;
}
