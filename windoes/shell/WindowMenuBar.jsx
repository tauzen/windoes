// The menu bar of a chrome window (File, Edit, View, ...) and the dropdown of
// its open menu. Each window template lists its menus as data:
//
//   menubar: [{ label: 'File', items: [{ label: 'Close', onSelect: closeWindow }] }]
//
// An item without `onSelect`, or whose `enabled()` returns false, shows as a
// disabled, embossed item. `MENU_SEPARATOR` draws a separator line. At most one
// window menu is open at a time; the `windowMenu` state slice records which.
// The dropdown uses the shared pop-up behaviour (`usePopupMenu`): Escape, an
// outside press and the Up, Down, Home and End keys work as in every menu.

import { useRef } from 'react';
import { createPortal } from 'react-dom';
import WindoesApp from '../app-state.js';
import { usePopupMenu } from './popup-menu.js';

export const MENU_SEPARATOR = Object.freeze({ separator: true });

/** File > Close: closes the window that owns the menu. */
export const CLOSE_ITEM = Object.freeze({
  label: 'Close',
  onSelect: (windowId) => WindoesApp.WindowManager.close(windowId),
});

/**
 * Help > About: an information box about `name`.
 *
 * @param {string} name - Program name, for example 'Notepad'.
 */
export function aboutItem(name) {
  return {
    label: `About ${name}`,
    onSelect: () =>
      WindoesApp.errorDialog.show({
        title: `About ${name}`,
        text: `${name}\n\nPart of Windoes, a Windows 98 style desktop in the browser.`,
        icon: 'info',
      }),
  };
}

function isEnabled(item) {
  return typeof item.onSelect === 'function' && (item.enabled ? item.enabled() : true);
}

function menuIds(template, menu) {
  const button = `${template.id}${menu.label.replace(/\W/g, '')}Menu`;
  return { button, dropdown: `${button}Dropdown` };
}

function openMenu(windowId, index, button, viaKeyboard) {
  // The trigger takes focus first, so Escape returns focus to it.
  button.focus({ preventScroll: true });
  const rect = button.getBoundingClientRect();
  WindoesApp.state.dispatch({
    type: 'WINDOW_MENU_OPEN',
    windowId,
    index,
    left: rect.left,
    top: rect.bottom,
    viaKeyboard,
  });
}

function closeMenu() {
  WindoesApp.state.dispatch({ type: 'WINDOW_MENU_CLOSE' });
}

function MenuDropdown({ windowId, menu, ids, open, getAnchors }) {
  const menuRef = usePopupMenu({
    open,
    x: open.left,
    y: open.top,
    onClose: closeMenu,
    getAnchors,
    focusFirst: open.viaKeyboard,
  });

  function select(item) {
    closeMenu();
    item.onSelect(windowId);
  }

  return (
    <div
      ref={menuRef}
      className="context-menu open"
      id={ids.dropdown}
      role="menu"
      aria-labelledby={ids.button}
    >
      {menu.items.map((item, index) =>
        item.separator ? (
          <div key={`separator-${index}`} className="menu-separator" role="separator"></div>
        ) : (
          <button
            key={item.label}
            type="button"
            role="menuitem"
            className="context-menu-item"
            disabled={!isEnabled(item)}
            onClick={() => select(item)}
          >
            {item.label}
          </button>
        )
      )}
    </div>
  );
}

/**
 * @param {object} props
 * @param {string} props.windowId - Window registry key, for example 'notepad'.
 * @param {object} props.template - Window template with `id`, `menubar` and a label.
 * @param {string} props.label - Accessible name of the window.
 */
export default function WindowMenuBar({ windowId, template, label }) {
  const open = WindoesApp.state.use((s) =>
    s.windowMenu.windowId === windowId ? s.windowMenu : null
  );
  const buttonRefs = useRef([]);
  const menus = template.menubar;

  function onClick(event, index) {
    if (open && open.index === index) {
      closeMenu();
      return;
    }
    // A click from Enter or Space has no pointer press (`detail` 0).
    openMenu(windowId, index, event.currentTarget, event.detail === 0);
  }

  function onPointerEnter(event, index) {
    if (event.pointerType !== 'mouse' || !open || open.index === index) return;
    openMenu(windowId, index, event.currentTarget, false);
  }

  // Left and Right move along the bar, opening the next menu if one is open;
  // Down opens the focused menu. Keys from the dropdown bubble here through
  // the React portal.
  function onKeyDown(event) {
    const current = open ? open.index : buttonRefs.current.indexOf(document.activeElement);
    if (current < 0) return;
    let next = null;
    if (event.key === 'ArrowRight') next = (current + 1) % menus.length;
    else if (event.key === 'ArrowLeft') next = (current - 1 + menus.length) % menus.length;
    else if (event.key === 'ArrowDown' && !open) next = current;
    if (next === null) return;
    event.preventDefault();
    event.stopPropagation();
    if (open || event.key === 'ArrowDown') {
      openMenu(windowId, next, buttonRefs.current[next], true);
    } else {
      buttonRefs.current[next].focus();
    }
  }

  return (
    <div className="menubar" role="menubar" aria-label={`${label} menu`} onKeyDown={onKeyDown}>
      {menus.map((menu, index) => {
        const ids = menuIds(template, menu);
        const expanded = !!open && open.index === index;
        return (
          <button
            key={menu.label}
            ref={(el) => {
              buttonRefs.current[index] = el;
            }}
            type="button"
            role="menuitem"
            className="menubar-item"
            id={ids.button}
            aria-haspopup="menu"
            aria-expanded={expanded ? 'true' : 'false'}
            {...(expanded ? { 'aria-controls': ids.dropdown } : {})}
            onClick={(event) => onClick(event, index)}
            onPointerEnter={(event) => onPointerEnter(event, index)}
          >
            {menu.label}
          </button>
        );
      })}
      {open &&
        createPortal(
          <MenuDropdown
            windowId={windowId}
            menu={menus[open.index]}
            ids={menuIds(template, menus[open.index])}
            open={open}
            getAnchors={() => buttonRefs.current}
          />,
          document.body
        )}
    </div>
  );
}
