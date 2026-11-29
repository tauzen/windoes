// One behaviour for every pop-up menu that opens at a point: the desktop and
// Explorer context menus, the taskbar window menu and the Notepad File menu.
// While open, the menu stays inside the viewport, closes on a press outside it
// (or a click into an embedded app's iframe), and takes Down, Up, Home, End and
// Escape wherever focus is in the page.

import { useEffect, useLayoutEffect, useRef } from 'react';
import { nextRovingIndex } from './menu-keyboard.js';

const ITEM_SELECTOR = '[role="menuitem"]:not(:disabled)';

/** Enabled items of `menu` itself, not of a nested submenu. */
function menuItems(menu) {
  return [...menu.querySelectorAll(ITEM_SELECTOR)].filter(
    (item) => item.closest('[role="menu"]') === menu
  );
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
  const latest = useRef({ onClose, getAnchors });
  latest.current = { onClose, getAnchors };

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

    function close() {
      latest.current.onClose();
    }
    function onPointerDown(event) {
      const inside = [menu, ...(latest.current.getAnchors?.() ?? [])];
      if (!inside.some((element) => element?.contains(event.target))) close();
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        event.preventDefault();
        close();
        if (returnFocus instanceof HTMLElement && returnFocus !== document.body) {
          returnFocus.focus();
        }
        return;
      }
      const items = menuItems(menu);
      const next = nextRovingIndex(event.key, items.indexOf(document.activeElement), items.length);
      if (next === null) return;
      event.preventDefault();
      items[next].focus();
    }
    // The pointer and the keyboard share one highlight: moving over an item
    // focuses it. A menu that opens under a still pointer highlights nothing.
    function onPointerMove(event) {
      const item = event.target.closest?.(ITEM_SELECTOR);
      if (item && item !== document.activeElement) item.focus({ preventScroll: true });
    }
    // A press inside an iframe never reaches this document; the window blurs instead.
    function onWindowBlur() {
      if (document.activeElement?.tagName === 'IFRAME') close();
    }

    document.addEventListener('pointerdown', onPointerDown, true);
    document.addEventListener('keydown', onKeyDown);
    menu.addEventListener('pointermove', onPointerMove);
    window.addEventListener('blur', onWindowBlur);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown, true);
      document.removeEventListener('keydown', onKeyDown);
      menu.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('blur', onWindowBlur);
    };
  }, [open, focusFirst]);

  return menuRef;
}
