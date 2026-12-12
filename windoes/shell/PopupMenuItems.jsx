// The item list of every pop-up menu: the desktop and Explorer context menus,
// the taskbar window menu and the window menu-bar dropdowns. Each menu lists
// its items as data:
//
//   [{ label: 'Refresh', action: 'refresh' }, MENU_SEPARATOR, { label: 'Paste', disabled: true }]
//
// `action` becomes the item's `data-action`. `isDefault` draws the item bold;
// `arrow` draws the cascade arrow on an item that has no submenu of its own.
// An item with `submenu: { id, items }` is an arrow item that opens a nested
// list: on click or Right at once, on hover after the menu show delay. Left in
// the nested list closes it. Activating any other enabled item calls `onSelect`.

import { useEffect, useRef, useState } from 'react';
import { useMenuHoverDelay } from './popup-menu.js';

export const MENU_SEPARATOR = Object.freeze({ separator: true });

function itemClass(item, arrow) {
  return `context-menu-item${arrow ? ' context-menu-item-arrow' : ''}${
    item.isDefault ? ' default-action' : ''
  }`;
}

function MenuBranch({ item, onSelect }) {
  const [expanded, setExpanded] = useState(false);
  const hover = useMenuHoverDelay();
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  // Set by Right: focus the first nested item once the open list can take focus.
  const focusFirstRef = useRef(false);

  useEffect(() => {
    if (!expanded || !focusFirstRef.current) return;
    focusFirstRef.current = false;
    panelRef.current.querySelector('[role="menuitem"]:not(:disabled)')?.focus();
  }, [expanded]);

  function openNow() {
    hover.cancel();
    setExpanded(true);
  }

  function onKeyDown(event) {
    if (event.key === 'ArrowRight' && event.target === buttonRef.current) {
      focusFirstRef.current = true;
      openNow();
    } else if (event.key === 'ArrowLeft' && panelRef.current.contains(event.target)) {
      hover.cancel();
      setExpanded(false);
      buttonRef.current.focus();
    } else {
      return;
    }
    event.preventDefault();
    event.stopPropagation();
  }

  return (
    <div
      className="context-menu-branch"
      onMouseEnter={() => (expanded ? hover.cancel() : hover.later(() => setExpanded(true)))}
      onMouseLeave={() => (expanded ? hover.later(() => setExpanded(false)) : hover.cancel())}
      onKeyDown={onKeyDown}
    >
      <button
        ref={buttonRef}
        type="button"
        role="menuitem"
        aria-haspopup="menu"
        aria-controls={item.submenu.id}
        aria-expanded={expanded}
        className={itemClass(item, true)}
        data-action={item.action}
        disabled={item.disabled}
        onClick={openNow}
      >
        {item.label}
      </button>
      <div
        ref={panelRef}
        className={`context-menu context-submenu${expanded ? ' open' : ''}`}
        id={item.submenu.id}
        role="menu"
      >
        <PopupMenuItems items={item.submenu.items} onSelect={onSelect} />
      </div>
    </div>
  );
}

/**
 * @param {object} props
 * @param {object[]} props.items - Item data, see the file comment.
 * @param {(item: object) => void} props.onSelect - An enabled leaf item was activated.
 */
export default function PopupMenuItems({ items, onSelect }) {
  return items.map((item, index) => {
    if (item.separator) {
      return <div key={`separator-${index}`} className="menu-separator" role="separator"></div>;
    }
    if (item.submenu) {
      return <MenuBranch key={item.label} item={item} onSelect={onSelect} />;
    }
    return (
      <button
        key={item.label}
        type="button"
        role="menuitem"
        className={itemClass(item, item.arrow)}
        data-action={item.action}
        disabled={item.disabled}
        onClick={() => onSelect(item)}
      >
        {item.label}
      </button>
    );
  });
}
