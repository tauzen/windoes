// The item list of every pop-up menu: the desktop and Explorer context menus,
// the taskbar window menu and the window menu-bar dropdowns. Each menu lists
// its items as data:
//
//   [{ label: '&Refresh', action: 'refresh' }, MENU_SEPARATOR, { label: '&Paste', disabled: true }]
//
// `&` marks the item's access letter (`AccessLabel.jsx`); while the menu is
// open, that letter chooses the item.
// `action` becomes the item's `data-action`. `isDefault` draws the item bold.
// `icon` names a small icon drawn before the label, by the Start submenu icon
// rule (`submenu-icon-<icon>` in `menus.css`).
// An item with `submenu: { id, items }` draws the cascade mark and opens a nested
// list: on click or Right at once, on hover after the menu show delay. Left in
// the nested list closes it. Activating any other enabled item calls `onSelect`.
// A `disabled` item is a greyed row: it takes focus but does nothing
// (`popup-menu.js` states the rule every menu shares).
// As in Windows 98, a nested list that would leave the screen opens to the left
// of its menu, and moves up as far as needed to stay above the taskbar
// (`placeSubmenu`, the rule the Start menu submenus share).

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import AccessLabel, { accessKeyOf } from './AccessLabel.jsx';
import { firstMenuItem, menuKeyDown, placeSubmenu, useMenuHoverDelay } from './popup-menu.js';

export const MENU_SEPARATOR = Object.freeze({ separator: true });

function itemClass(item) {
  return `context-menu-item${item.icon ? ' context-menu-item-icon' : ''}${
    item.submenu ? ' context-menu-item-arrow' : ''
  }${item.isDefault ? ' default-action' : ''}`;
}

// The item's icon, if it has one, then its label.
function ItemContent({ item }) {
  return (
    <>
      {item.icon && (
        <span className={`submenu-icon submenu-icon-${item.icon}`} aria-hidden="true"></span>
      )}
      <AccessLabel label={item.label} />
    </>
  );
}

function MenuBranch({ item, onSelect }) {
  const [expanded, setExpanded] = useState(false);
  const hover = useMenuHoverDelay();
  const buttonRef = useRef(null);
  const panelRef = useRef(null);
  // Set by Right: focus the first nested item once the open list can take focus.
  const focusFirstRef = useRef(false);
  // Where the open nested list sits: `flip` opens it to the left, `top` moves it up.
  const [placement, setPlacement] = useState(null);

  // Measure the open list at its default place, then keep it on screen. The
  // default place, set in CSS, gives how far the list overlaps this item.
  useLayoutEffect(() => {
    if (!expanded) {
      setPlacement(null);
      return;
    }
    if (placement) return;
    const branchEl = panelRef.current.parentElement;
    const branch = branchEl.getBoundingClientRect();
    const panel = panelRef.current.getBoundingClientRect();
    const { top, flip } = placeSubmenu({
      parent: branch,
      panel,
      top: panel.top,
      overlap: branch.right - panel.left,
      leftward: Boolean(branchEl.closest('.context-submenu.flip-left')),
    });
    setPlacement({ flip, top: top - branch.top });
  }, [expanded, placement]);

  useEffect(() => {
    if (!expanded || !focusFirstRef.current) return;
    focusFirstRef.current = false;
    firstMenuItem(panelRef.current)?.focus();
  }, [expanded]);

  function openNow() {
    hover.cancel();
    setExpanded(true);
  }

  // Right on this item opens the nested list and Left in it closes it; the
  // menu around takes every other key. Stopping the key here keeps an outer
  // nested list from closing too.
  function onKeyDown(event) {
    const taken = menuKeyDown(event, {
      openSubmenu(item) {
        if (item !== buttonRef.current) return false;
        focusFirstRef.current = true;
        openNow();
        return true;
      },
      closeSubmenu() {
        if (!panelRef.current.contains(document.activeElement)) return false;
        hover.cancel();
        setExpanded(false);
        buttonRef.current.focus();
        return true;
      },
    });
    if (taken) event.stopPropagation();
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
        className={itemClass(item)}
        data-action={item.action}
        data-access-key={accessKeyOf(item.label)}
        aria-disabled={item.disabled ? 'true' : undefined}
        onClick={(event) => {
          if (item.disabled) return;
          // A click from the keyboard (Enter, or the item's letter) has no
          // pointer press (`detail` 0) and moves focus into the nested list.
          if (event.detail === 0) focusFirstRef.current = true;
          openNow();
        }}
      >
        <ItemContent item={item} />
      </button>
      <div
        ref={panelRef}
        className={`context-menu context-submenu${expanded ? ' open' : ''}${
          placement?.flip ? ' flip-left' : ''
        }`}
        style={placement ? { top: placement.top } : undefined}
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
        className={itemClass(item)}
        data-action={item.action}
        data-access-key={accessKeyOf(item.label)}
        aria-disabled={item.disabled ? 'true' : undefined}
        onClick={item.disabled ? undefined : () => onSelect(item)}
      >
        <ItemContent item={item} />
      </button>
    );
  });
}
