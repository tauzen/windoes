import { createRef, useEffect, useEffectEvent, useLayoutEffect, useRef, useState } from 'react';
import WindoesApp from '../app-state.js';
import { launchApp } from '../launch-helpers.js';
import { accessKeyItem, placeSubmenu, useMenuDismiss, useMenuHoverDelay } from './popup-menu.js';
import { MenuItem, Submenu } from './MenuItems.jsx';
import {
  ROOT_FAMILY,
  ROOT_ITEMS,
  SUBMENUS,
  chainForSubmenu,
  parentChainForSubmenu,
  submenuKeyFromControlsId,
} from './start-menu-config.js';
import { nextRovingIndex } from './menu-keyboard.js';

// Focusable entries within a single menu panel, in DOM order.
function getMenuItems(panelEl) {
  if (!panelEl) return [];
  return Array.from(panelEl.querySelectorAll('[role="menuitem"]'));
}

// Focus a panel's item by index on the next frame — used after a submenu opens
// (its panel is `display: none` until the reducer flips it open and React
// commits the `open` class), so the element is focusable by the time this runs.
function focusPanelItemSoon(panelEl, index = 0) {
  requestAnimationFrame(() => {
    const items = getMenuItems(panelEl);
    items[Math.max(0, Math.min(index, items.length - 1))]?.focus();
  });
}

// One ref per submenu, keyed by the submenu's config `key`.
function refsBySubmenu() {
  return Object.fromEntries(SUBMENUS.map((submenu) => [submenu.key, createRef()]));
}

function arePlacesEqual(a = {}, b = {}) {
  return a.left === b.left && a.top === b.top && a.flip === b.flip;
}

// A Start submenu cascades from its parent panel (the Start menu for the top
// level) with its first item level with the item that opens it, as in
// Windows 98; `placeSubmenu` moves it up when it would reach the taskbar.
function placeStartSubmenu({ panelEl, triggerEl, parentEl, leftward }) {
  if (!panelEl || !triggerEl || !parentEl) return null;
  const panel = panelEl.getBoundingClientRect();
  const firstItem = panelEl.querySelector('[role="menuitem"]');
  const inset = firstItem ? firstItem.getBoundingClientRect().top - panel.top : 0;
  return placeSubmenu({
    parent: parentEl.getBoundingClientRect(),
    panel,
    top: triggerEl.getBoundingClientRect().top - inset,
    leftward,
  });
}

export default function StartMenu({ startButtonRef }) {
  const bootDone = WindoesApp.state.use((s) => s.boot.done);
  const startMenuRef = useRef(null);
  // Per-submenu DOM handles, keyed so the config-driven render and the
  // positioning effect can look them up without bespoke per-panel wiring.
  const [panelRefs] = useState(refsBySubmenu);
  const [triggerRefs] = useState(refsBySubmenu);

  const shutdownScreenVisible = WindoesApp.state.use((s) => s.dialogs.shutdownScreenVisible);
  const shellVisible = bootDone && !shutdownScreenVisible;

  // Start-menu open flag and open submenus are canonical reducer state (`menus`).
  // Submenu positioning, derived from DOM measurement, stays local.
  const startMenuOpen = WindoesApp.state.use((s) => s.menus.startOpen);
  const openSubmenus = WindoesApp.state.use((s) => s.menus.openSubmenus);
  const openByKey = Object.fromEntries(
    SUBMENUS.map((submenu) => [submenu.key, openSubmenus.includes(submenu.key)])
  );
  // Where each open submenu sits (`placeSubmenu`), by submenu key.
  const [submenuPlaces, setSubmenuPlaces] = useState({});
  // Pending hover change of the open submenus (see `keepSubmenusAfterHover`).
  const hover = useMenuHoverDelay();

  // Set the open submenus now. Any pending hover change is dropped, so a
  // keyboard or click choice is not undone by an older hover.
  function keepSubmenus(keepKeys = []) {
    hover.cancel();
    WindoesApp.state.dispatch({ type: 'MENU_SUBMENUS_KEEP', keep: keepKeys });
  }

  // The pointer entered an item: after the menu show delay, its keep set
  // becomes the open submenus. Each new item restarts the delay, so a pointer
  // that only crosses other items leaves the open submenu as it is.
  function keepSubmenusAfterHover(keepKeys) {
    hover.cancel();
    const alreadyOpen =
      keepKeys.length === openSubmenus.length && keepKeys.every((key) => openByKey[key]);
    if (alreadyOpen) return;
    hover.later(() => keepSubmenus(keepKeys));
  }

  function closeAllMenus() {
    WindoesApp.state.dispatch({ type: 'START_MENU_CLOSE' });
  }

  function showHelpDialog() {
    WindoesApp.state.dispatch({
      type: 'MESSAGE_BOX_SHOW',
      title: 'Windoes Help',
      text: 'Help is not available for this program.\n\nTry searching online at microsoft.com for help topics.',
      icon: 'info',
    });
  }

  function openShutdownDialog() {
    closeAllMenus();
    WindoesApp.state.dispatch({ type: 'SHUTDOWN_DIALOG_OPEN' });
    WindoesApp.sound.playClickSound();
  }

  // Resolve a config `action` descriptor to a side-effecting handler.
  function resolveAction(action) {
    switch (action.kind) {
      case 'launch':
        return () => launchApp(action.app);
      case 'explore':
        return () => WindoesApp.open.myComputer(action.path);
      case 'error':
        return () =>
          WindoesApp.state.dispatch({
            type: 'MESSAGE_BOX_SHOW',
            title: action.title,
            text: action.text,
            icon: action.icon,
          });
      case 'help':
        return showHelpDialog;
      case 'run':
        return () => WindoesApp.runDialog.open?.();
      case 'shutdown':
        return openShutdownDialog;
      default:
        return () => {};
    }
  }

  // Activate a leaf item. The shutdown flow manages its own menu close (and
  // ordering with the click sound), so it is not wrapped in the auto-close.
  function onSelect(item) {
    const run = resolveAction(item.action);
    if (item.action.kind === 'shutdown') {
      run();
      return;
    }
    run();
    closeAllMenus();
  }

  // Open `key`'s submenu (keeping its ancestors) and move focus into it. Shared
  // by ArrowRight and Enter/Space on an arrow item.
  function openSubmenuFromArrow(controlsId) {
    const childKey = submenuKeyFromControlsId(controlsId);
    if (!childKey) return false;
    keepSubmenus(chainForSubmenu(childKey));
    focusPanelItemSoon(panelRefs[childKey].current, 0);
    return true;
  }

  // A letter key in a Start menu panel whose items are `items`: focus the item
  // with that letter and, when no other item shares it, choose it. Returns
  // whether the key was a letter of an item.
  function chooseByAccessKey(event, items) {
    const picked = accessKeyItem(event, items);
    if (!picked) return false;
    event.preventDefault();
    picked.item.focus();
    if (picked.choose && !openSubmenuFromArrow(picked.item.getAttribute('aria-controls'))) {
      picked.item.click();
    }
    return true;
  }

  // Roving keyboard navigation for the Start menu and its cascading submenus.
  // `panelKey` is the submenu key for a cascading panel, or null for the root
  // menu. Attached at the panel level so it sees keys from any focused item.
  function onMenuKeyDown(event, panelKey) {
    const panelEl = event.currentTarget;
    const items = getMenuItems(panelEl);
    const currentIndex = items.indexOf(document.activeElement);
    const { key } = event;

    if (key === 'Escape') {
      event.preventDefault();
      closeAllMenus();
      requestAnimationFrame(() => startButtonRef?.current?.focus());
      return;
    }

    const rovingIndex = nextRovingIndex(key, currentIndex, items.length);
    if (rovingIndex !== null) {
      event.preventDefault();
      items[rovingIndex]?.focus();
      return;
    }

    if (chooseByAccessKey(event, items)) return;

    const controlsId = document.activeElement?.getAttribute?.('aria-controls');

    if (key === 'ArrowRight') {
      if (openSubmenuFromArrow(controlsId)) event.preventDefault();
      return;
    }

    if (key === 'Enter' || key === ' ') {
      // Arrow items have no click action; open their submenu. Leaf items fall
      // through to the native button click.
      if (controlsId && openSubmenuFromArrow(controlsId)) event.preventDefault();
      return;
    }

    if (key === 'ArrowLeft' && panelKey) {
      event.preventDefault();
      keepSubmenus(parentChainForSubmenu(panelKey));
      requestAnimationFrame(() => triggerRefs[panelKey]?.current?.focus());
    }
  }

  const onStartButtonLetter = useEffectEvent((event) =>
    chooseByAccessKey(event, getMenuItems(startMenuRef.current))
  );

  // While the Start menu is open, Arrow keys and item letters on the Start
  // button move focus into the menu (the button lives in the taskbar, outside
  // the menu's keydown scope), and Escape closes it.
  useEffect(() => {
    const button = startButtonRef?.current;
    if (!button || !startMenuOpen) return undefined;

    function onStartButtonKeyDown(e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        const items = getMenuItems(startMenuRef.current);
        if (items.length === 0) return;
        e.preventDefault();
        (e.key === 'ArrowDown' ? items[0] : items[items.length - 1]).focus();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        closeAllMenus();
      } else {
        onStartButtonLetter(e);
      }
    }

    button.addEventListener('keydown', onStartButtonKeyDown);
    return () => button.removeEventListener('keydown', onStartButtonKeyDown);
  }, [startMenuOpen, startButtonRef]);

  // A hover change pending when the Start menu closes or unmounts never runs.
  useEffect(() => {
    if (!startMenuOpen) return undefined;
    return hover.cancel;
  }, [startMenuOpen, hover]);

  useLayoutEffect(() => {
    let nextPlaces = submenuPlaces;

    // SUBMENUS lists parents first, so a child reads its parent's new place.
    for (const submenu of SUBMENUS) {
      if (!openByKey[submenu.key]) continue;
      const place = placeStartSubmenu({
        panelEl: panelRefs[submenu.key].current,
        triggerEl: triggerRefs[submenu.key].current,
        parentEl: submenu.parentKey ? panelRefs[submenu.parentKey].current : startMenuRef.current,
        leftward: Boolean(submenu.parentKey && nextPlaces[submenu.parentKey]?.flip),
      });
      if (place && !arePlacesEqual(submenuPlaces[submenu.key], place)) {
        nextPlaces = { ...nextPlaces, [submenu.key]: place };
      }
    }

    if (nextPlaces !== submenuPlaces) {
      setSubmenuPlaces(nextPlaces);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [startMenuOpen, openSubmenus, submenuPlaces]);

  // The same close rules as every pop-up menu: a press outside the Start
  // button and the menu panels, or focus moving into an embedded app.
  useMenuDismiss({
    open: startMenuOpen,
    getInside: () => [
      startButtonRef?.current,
      startMenuRef.current,
      ...SUBMENUS.map((submenu) => panelRefs[submenu.key].current),
    ],
    onClose: closeAllMenus,
  });

  return (
    <>
      <div
        ref={startMenuRef}
        className={`start-menu${startMenuOpen ? ' open' : ''}`}
        id="startMenu"
        role="menu"
        aria-label="Start menu"
        style={{ display: shellVisible ? '' : 'none' }}
        onKeyDown={(e) => onMenuKeyDown(e, null)}
        onMouseLeave={hover.cancel}
      >
        <div className="start-rail" aria-hidden={true}>
          <span className="rail-windoes">Windoes</span>
          <strong>XD</strong>
        </div>
        <div className="menu-list" role="none">
          {ROOT_ITEMS.map((item, i) => (
            <MenuItem
              key={item.id || `sep-${i}`}
              item={item}
              family={ROOT_FAMILY}
              keep={item.submenu ? [item.submenu.key] : []}
              expanded={item.submenu ? openByKey[item.submenu.key] : undefined}
              triggerRef={item.submenu ? triggerRefs[item.submenu.key] : undefined}
              onHover={keepSubmenusAfterHover}
              onOpen={keepSubmenus}
              onSelect={onSelect}
            />
          ))}
        </div>
      </div>

      {SUBMENUS.map((submenu) => (
        <Submenu
          key={submenu.key}
          submenu={submenu}
          open={openByKey[submenu.key]}
          style={
            submenuPlaces[submenu.key] && {
              left: `${submenuPlaces[submenu.key].left}px`,
              top: `${submenuPlaces[submenu.key].top}px`,
            }
          }
          panelRef={panelRefs[submenu.key]}
          triggerRefs={triggerRefs}
          openByKey={openByKey}
          onHover={keepSubmenusAfterHover}
          onOpen={keepSubmenus}
          onSelect={onSelect}
          onPointerLeave={hover.cancel}
          onKeyDown={(e) => onMenuKeyDown(e, submenu.key)}
        />
      ))}
    </>
  );
}
