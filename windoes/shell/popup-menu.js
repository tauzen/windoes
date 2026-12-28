// One behaviour for every pop-up menu that opens at a point: the desktop and
// Explorer context menus, the taskbar window menu and the window menu-bar
// dropdowns. While open, the menu stays inside the viewport, closes on a press
// outside it (or a click into an embedded app's iframe) and when the screen
// changes size, and takes Down, Up, Home, End, Escape and the item letters
// wherever focus is in the page. The Start menu and IE's AutoComplete list
// share the close rules through `useMenuDismiss`. Every menu, the
// Start menu and the nested lists included, takes its keys through
// `menuKeyDown` over the rows `menuItems` collects, and every cascading
// submenu shares the hover delay through `useMenuHoverDelay` and its place
// through `placeSubmenu`.
//
// A greyed row is `aria-disabled`, not `disabled`, so it still takes focus:
// Up, Down, Home, End and its letter stop on it, as in Windows 98, whose menu
// loop skips only separators (Wine `move_selection` in `dlls/win32u/menu.c`;
// `WM_MENUSELECT` reports `MF_GRAYED` for the highlighted row). A greyed row
// never chooses and never opens its submenu.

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

const ITEM_SELECTOR = '[role="menuitem"]';

/** Whether `item` is a greyed row. */
function isGreyed(item) {
  return item.getAttribute('aria-disabled') === 'true';
}

/**
 * The rows of `menu` itself, greyed ones included, not those of a nested
 * submenu, in order.
 *
 * @param {Element | null} menu - An element with `role="menu"`.
 * @returns {HTMLElement[]}
 */
export function menuItems(menu) {
  if (!menu) return [];
  return [...menu.querySelectorAll(ITEM_SELECTOR)].filter(
    (item) => item.closest('[role="menu"]') === menu
  );
}

/**
 * The row a menu focuses when it opens with focus inside it: the first enabled
 * row, or the first row when every row is greyed.
 *
 * @param {Element | null} menu
 * @returns {HTMLElement | undefined}
 */
export function firstMenuItem(menu) {
  const items = menuItems(menu);
  return items.find((item) => !isGreyed(item)) ?? items[0];
}

/**
 * The one key handler of every menu. `items` are the rows of the menu that
 * holds focus (`menuItems`), or of the menu a key on its opener moves into.
 * Escape calls `close`; Down, Up, Home and End move focus among `items`; a
 * letter focuses its row and, when no other row shares the letter, chooses it;
 * Right, Enter and Space on a row with a submenu call `openSubmenu`; Left calls
 * `closeSubmenu`. A key whose handler is not given is left alone, so a nested
 * list can take only Right and Left and let the menu take the rest.
 *
 * @param {KeyboardEvent | import('react').KeyboardEvent} event
 * @param {object} menu
 * @param {HTMLElement[]} [menu.items] - Rows that roving and letters reach.
 * @param {() => void} [menu.close] - Escape: close the whole menu.
 * @param {(item: HTMLElement) => boolean} [menu.openSubmenu] - Open `item`'s
 *   submenu with its first row focused; false when `item` is not this menu's.
 *   Without it, a letter that chooses a submenu row clicks the row.
 * @param {() => boolean} [menu.closeSubmenu] - Left: close the submenu that
 *   holds focus and focus its row; false when focus is in no submenu of it.
 * @returns {boolean} Whether the key was taken; its default is then prevented.
 */
export function menuKeyDown(event, { items = [], close, openSubmenu, closeSubmenu }) {
  const taken = takeMenuKey(event, items, { close, openSubmenu, closeSubmenu });
  if (taken) event.preventDefault();
  return taken;
}

function takeMenuKey(event, items, { close, openSubmenu, closeSubmenu }) {
  const { key } = event;
  const focused = /** @type {HTMLElement | null} */ (document.activeElement);
  const opens = (item) =>
    Boolean(
      openSubmenu && item?.hasAttribute('aria-controls') && !isGreyed(item) && openSubmenu(item)
    );

  if (key === 'Escape') {
    if (!close) return false;
    close();
    return true;
  }
  const next = nextRovingIndex(key, items.indexOf(focused), items.length);
  if (next !== null) {
    items[next].focus();
    return true;
  }
  if (key === 'ArrowRight' || key === 'Enter' || key === ' ') return opens(focused);
  if (key === 'ArrowLeft') return Boolean(closeSubmenu?.());

  if (event.altKey || event.ctrlKey || event.metaKey) return false;
  const target = accessKeyTarget(
    key,
    items.map((item) => item.dataset.accessKey ?? ''),
    items.indexOf(focused)
  );
  if (!target) return false;
  const item = items[target.index];
  item.focus();
  if (target.choose && !isGreyed(item) && !opens(item)) item.click();
  return true;
}

/**
 * While `open`, close on a pointer press outside `getInside()` (capturing, so
 * a handler that stops propagation cannot hide it), when focus moves into an
 * iframe (a press inside an embedded app never reaches this document, the
 * window blurs instead), and when the window resizes, as Windows 98 closes
 * every menu when the screen changes size.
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
    function onResize() {
      latest.current.onClose();
    }
    document.addEventListener('pointerdown', onPointerDown, true);
    window.addEventListener('blur', onWindowBlur);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      window.removeEventListener('blur', onWindowBlur);
      window.removeEventListener('resize', onResize);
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
    if (focusFirst) firstMenuItem(menu)?.focus();

    function onKeyDown(event) {
      // The rows of the menu that holds focus: an open nested list, or the menu.
      const focusedMenu = document.activeElement?.closest?.('[role="menu"]');
      menuKeyDown(event, {
        items: menuItems(menu.contains(focusedMenu) ? focusedMenu : menu),
        close() {
          latest.current.onClose();
          if (returnFocus instanceof HTMLElement && returnFocus !== document.body) {
            returnFocus.focus();
          }
        },
      });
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
