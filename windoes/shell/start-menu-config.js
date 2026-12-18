// Data-driven model for the Start menu and its cascading submenus.
//
// Each entry is plain data: an `id`/`label`, an icon, and either an `action`
// descriptor (resolved to a handler in `StartMenu.jsx`), a `submenu` (an arrow
// item that opens a nested panel), or `{ separator: true }`. A `submenu` has
// the pop-up menu shape `{ id, items }`, plus the Start menu fields below; its
// `id` is the panel's element id and the arrow item's `aria-controls`.
// `&` in a label marks its access letter (`AccessLabel.jsx`). Shortcuts, such
// as the app items, have none, as in 98; their first letter chooses them.
// A greyed entry that does nothing, such as the empty recent-documents list,
// has `disabled: true` and neither icon nor action.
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

/**
 * Cascading submenus. `key` names the submenu in the `menus` reducer state;
 * `chain` lists the open submenu keys for this panel (ancestors included);
 * `parentKey` names the panel it cascades from, for positioning.
 */
const GAMES_SUBMENU = {
  key: 'games',
  id: 'gamesSubmenu',
  ariaLabel: 'Games',
  className: 'programs-submenu games-submenu',
  chain: ['programs', 'games'],
  parentKey: 'programs',
  items: appItems('games'),
};

const PROGRAMS_SUBMENU = {
  key: 'programs',
  id: 'programsSubmenu',
  ariaLabel: 'Programs',
  className: 'programs-submenu',
  chain: ['programs'],
  parentKey: null,
  items: [
    { id: 'subGames', icon: 'folder', label: 'Games', submenu: GAMES_SUBMENU },
    { separator: true },
    ...appItems('accessories'),
    { separator: true },
    ...appItems('internet'),
  ],
};

// A Windows 98 item whose target Windoes does not have: the same message box
// as Control Panel in My Computer.
const notAvailable = (title) => ({
  kind: 'error',
  title,
  text: `${title} is not available in this version of Windoes.`,
  icon: 'info',
});

/** Documents: My Documents, then the recent-documents list, empty as on a fresh 98. */
const DOCUMENTS_SUBMENU = {
  key: 'documents',
  id: 'documentsSubmenu',
  ariaLabel: 'Documents',
  className: 'programs-submenu',
  chain: ['documents'],
  parentKey: null,
  items: [
    {
      id: 'subMyDocuments',
      icon: 'my-documents',
      label: 'My Documents',
      action: { kind: 'explore', path: '/C:/My Documents' },
    },
    { separator: true },
    { id: 'subDocumentsEmpty', label: '(Empty)', disabled: true },
  ],
};

const SETTINGS_SUBMENU = {
  key: 'settings',
  id: 'settingsSubmenu',
  ariaLabel: 'Settings',
  className: 'programs-submenu',
  chain: ['settings'],
  parentKey: null,
  items: [
    {
      id: 'subControlPanel',
      icon: 'control-panel',
      label: '&Control Panel',
      action: notAvailable('Control Panel'),
    },
    { id: 'subPrinters', icon: 'printers', label: '&Printers', action: notAvailable('Printers') },
    {
      id: 'subTaskbar',
      icon: 'taskbar',
      label: '&Taskbar && Start Menu...',
      action: notAvailable('Taskbar & Start Menu'),
    },
    {
      id: 'subFolderOptions',
      icon: 'folder-options',
      label: '&Folder Options...',
      action: notAvailable('Folder Options'),
    },
  ],
};

const FIND_SUBMENU = {
  key: 'find',
  id: 'findSubmenu',
  ariaLabel: 'Find',
  className: 'programs-submenu',
  chain: ['find'],
  parentKey: null,
  items: [
    {
      id: 'subFindFiles',
      icon: 'find-files',
      label: '&Files or Folders...',
      action: notAvailable('Find Files or Folders'),
    },
    {
      id: 'subFindInternet',
      app: 'internetExplorer',
      label: 'On the &Internet...',
      action: { kind: 'launch', app: 'internetExplorer' },
    },
  ],
};

/** Top-level Start-menu items (rendered with the `menu-*` class family). */
export const ROOT_ITEMS = [
  {
    id: 'menuWindoesUpdate',
    icon: 'winupdate',
    label: 'Windoes Update',
    action: { kind: 'launch', app: 'internetExplorer' },
  },
  { separator: true },
  { id: 'menuPrograms', icon: 'programs', label: '&Programs', submenu: PROGRAMS_SUBMENU },
  { id: 'menuDocuments', icon: 'documents', label: '&Documents', submenu: DOCUMENTS_SUBMENU },
  { id: 'menuSettings', icon: 'settings', label: '&Settings', submenu: SETTINGS_SUBMENU },
  { id: 'menuFind', icon: 'find', label: '&Find', submenu: FIND_SUBMENU },
  { id: 'menuHelp', icon: 'help', label: '&Help', action: { kind: 'help' } },
  { id: 'menuRun', icon: 'run', label: '&Run...', action: { kind: 'run' } },
  { separator: true },
  {
    id: 'menuShutdown',
    icon: 'shutdown',
    label: 'Sh&ut Down...',
    action: { kind: 'shutdown' },
  },
];

/** Every cascading submenu, parent before child. */
export const SUBMENUS = [
  PROGRAMS_SUBMENU,
  GAMES_SUBMENU,
  DOCUMENTS_SUBMENU,
  SETTINGS_SUBMENU,
  FIND_SUBMENU,
];

const SUBMENU_BY_KEY = new Map(SUBMENUS.map((submenu) => [submenu.key, submenu]));
// An arrow item's `aria-controls` is its submenu's `id`, so this maps the
// focused arrow item back to the submenu key.
const KEY_BY_CONTROLS_ID = new Map(SUBMENUS.map((submenu) => [submenu.id, submenu.key]));

/**
 * The submenu key an arrow item opens, from its `aria-controls` id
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
