// The item list of every pop-up menu: the desktop and Explorer context menus,
// the taskbar window menu and the window menu-bar dropdowns. Each menu lists
// its items as data:
//
//   [{ label: 'Refresh', action: 'refresh' }, MENU_SEPARATOR, { label: 'Paste', disabled: true }]
//
// `action` becomes the item's `data-action`. `isDefault` draws the item bold;
// `arrow` draws the cascade arrow on an item that has no submenu of its own.
// An item with `submenu: { id, items }` is an arrow item that opens a nested
// list on hover or click. Activating any other enabled item calls `onSelect`.

import { useState } from 'react';

export const MENU_SEPARATOR = Object.freeze({ separator: true });

function itemClass(item, arrow) {
  return `context-menu-item${arrow ? ' context-menu-item-arrow' : ''}${
    item.isDefault ? ' default-action' : ''
  }`;
}

function MenuBranch({ item, onSelect }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div
      className="context-menu-branch"
      onMouseEnter={() => setExpanded(true)}
      onMouseLeave={() => setExpanded(false)}
    >
      <button
        type="button"
        role="menuitem"
        aria-haspopup="menu"
        aria-expanded={expanded}
        className={itemClass(item, true)}
        data-action={item.action}
        disabled={item.disabled}
        onClick={() => setExpanded(true)}
      >
        {item.label}
      </button>
      <div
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
