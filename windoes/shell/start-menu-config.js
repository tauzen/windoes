// Data-driven model for the Start menu and its cascading submenus.
//
// Each entry is plain, serializable data: an `id`/`label`, an icon, and either
// an `action` descriptor (resolved to a handler in `StartMenu.jsx`), a `submenu`
// key (an arrow item that opens a nested panel), or `{ separator: true }`.
// An item names its icon with `app` (the image comes from the app table in
// `apps.js`) or, for a shell item that is not an app, with `icon`.
//
// The app items come from the app table: each app's `startMenu.group` places it
// in the Programs submenu (`accessories`, then `internet`) or in Games.
//
// Hover behaviour is derived from each submenu's `chain` — the list of submenu
// keys that must stay open while the pointer rests inside that panel — so the
// menu needs no bespoke `onXEnter`/`onXLeave` handler per item. See
// `StartMenu.jsx` for how the chain drives the delayed hover open.

import { APPS } from '../apps.js';

/** Start menu items for the apps of one `startMenu.group`, in table order. */
function appItems(group) {
  return APPS.filter((app) => app.startMenu?.group === group).map((app) => ({
    id: app.startMenu.id,
    app: app.id,
    label: app.label,
    action: { kind: 'launch', app: app.id },
  }));
}

/** Top-level Start-menu items (rendered with the `menu-*` class family). */
export const ROOT_ITEMS = [
  {
    id: 'menuWindoesUpdate',
    icon: 'winupdate',
    label: 'Windoes Update',
    action: { kind: 'launch', app: 'internetExplorer' },
  },
  { separator: true },
  { id: 'menuPrograms', icon: 'programs', label: 'Programs', submenu: 'programs' },
  { id: 'menuHelp', icon: 'help', label: 'Help', action: { kind: 'help' } },
  { id: 'menuRun', icon: 'run', label: 'Run...', action: { kind: 'run' } },
  { separator: true },
  {
    id: 'menuShutdown',
    icon: 'shutdown',
    label: 'Shut Down...',
    action: { kind: 'shutdown' },
  },
];

/**
 * Cascading submenus, parent-before-child. `chain` lists the open submenu keys
 * for this panel (ancestors included); `parentKey`/`childKey` describe the
 * cascade used for positioning.
 */
export const SUBMENUS = [
  {
    key: 'programs',
    domId: 'programsSubmenu',
    ariaLabel: 'Programs',
    className: 'programs-submenu',
    chain: ['programs'],
    parentKey: null,
    childKey: 'games',
    items: [
      { id: 'subGames', icon: 'folder', label: 'Games', submenu: 'games' },
      { separator: true },
      ...appItems('accessories'),
      { separator: true },
      ...appItems('internet'),
    ],
  },
  {
    key: 'games',
    domId: 'gamesSubmenu',
    ariaLabel: 'Games',
    className: 'programs-submenu games-submenu',
    chain: ['programs', 'games'],
    parentKey: 'programs',
    childKey: null,
    items: appItems('games'),
  },
];

const SUBMENU_BY_KEY = new Map(SUBMENUS.map((submenu) => [submenu.key, submenu]));
// Each submenu's panel `domId` is also the `aria-controls` target of the arrow
// item that opens it, so this maps an arrow's controls-id back to its key.
const KEY_BY_CONTROLS_ID = new Map(SUBMENUS.map((submenu) => [submenu.domId, submenu.key]));

/**
 * The submenu key an arrow item opens, derived from its `aria-controls` id
 * (e.g. `"programsSubmenu"` → `"programs"`). Returns `null` for non-arrow ids.
 *
 * @param {string | null | undefined} controlsId
 * @returns {string | null}
 */
export function submenuKeyFromControlsId(controlsId) {
  return (controlsId && KEY_BY_CONTROLS_ID.get(controlsId)) || null;
}

/**
 * The chain of submenu keys to keep open when *entering* a submenu's panel
 * (ancestors included). Returns `null` for an unknown key.
 *
 * @param {string} key
 * @returns {string[] | null}
 */
export function chainForSubmenu(key) {
  const submenu = SUBMENU_BY_KEY.get(key);
  return submenu ? submenu.chain : null;
}

/**
 * The chain to keep open when *leaving* a submenu back toward its parent — its
 * own chain with the last (own) key dropped. Returns `null` for an unknown key.
 *
 * @param {string} key
 * @returns {string[] | null}
 */
export function parentChainForSubmenu(key) {
  const submenu = SUBMENU_BY_KEY.get(key);
  return submenu ? submenu.chain.slice(0, -1) : null;
}

/** Class families: top-level Start menu vs. the cascading submenus. */
export const ROOT_FAMILY = {
  itemBase: 'menu-item',
  iconBase: 'menu-icon',
  iconSize: 'large',
};

export const SUBMENU_FAMILY = {
  itemBase: 'submenu-item',
  iconBase: 'submenu-icon',
  iconSize: 'small',
};
