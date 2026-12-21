// Data-driven model for the Start menu and its cascading submenus.
//
// Each entry is plain data: an `id`/`label`, an icon, and either an `action`
// descriptor (resolved to a handler in `StartMenu.jsx`), a `submenu` (an arrow
// item that opens a nested panel), or `{ separator: true }`. A submenu is
// declared as `{ key, items }` under the item that opens it; `key` names it in
// the `menus` reducer state. Everything else about it is derived from the tree
// (see `completeItems`).
// `&` in a label marks its access letter (`AccessLabel.jsx`). Shortcuts, such
// as the app items, have none, as in 98; their first letter chooses them.
// A greyed entry that does nothing, such as the empty recent-documents list,
// has `disabled: true` and neither icon nor action.
// An item names its icon with `app` (the image comes from the app table in
// `apps.js`) or, for a shell item that is not an app, with `icon`.
//
// The app items come from the app table: each app's `startMenu.group` places it
// in the Programs submenu (`accessories`, then `internet`) or in Games. The
// Favorites items come from the Internet Explorer favorites (`favorites.js`).

import { APPS } from '../apps.js';
import { FAVORITES } from '../favorites.js';

/** Start menu items for the apps of one `startMenu.group`, in table order. */
function appItems(group) {
  return APPS.filter((app) => app.startMenu?.group === group).map((app) => ({
    id: app.startMenu.id,
    app: app.id,
    label: app.label,
    action: { kind: 'launch', app: app.id },
  }));
}

// A Windows 98 item whose target Windoes does not have: the same message box
// as Control Panel in My Computer.
const notAvailable = (title) => ({
  kind: 'message',
  title,
  text: `${title} is not available in this version of Windoes.`,
  icon: 'info',
});

/**
 * The Start menu tree as declared: each submenu is `{ key, items }` under the
 * item that opens it.
 */
const DECLARED_ROOT_ITEMS = [
  {
    id: 'menuWindoesUpdate',
    icon: 'winupdate',
    label: 'Windoes Update',
    action: { kind: 'launch', app: 'internetExplorer' },
  },
  { separator: true },
  {
    id: 'menuPrograms',
    icon: 'programs',
    label: '&Programs',
    submenu: {
      key: 'programs',
      items: [
        {
          id: 'subGames',
          icon: 'folder',
          label: 'Games',
          submenu: { key: 'games', items: appItems('games') },
        },
        { separator: true },
        ...appItems('accessories'),
        { separator: true },
        ...appItems('internet'),
      ],
    },
  },
  {
    id: 'menuFavorites',
    icon: 'favorites-menu',
    label: 'F&avorites',
    // A favorite is a shortcut: no access letter, as in 98; `&&` keeps a `&`
    // in its name.
    submenu: {
      key: 'favorites',
      items: FAVORITES.map(({ name, url }) => ({
        id: `subFavorite${name.replace(/\W/g, '')}`,
        icon: 'html-document',
        label: name.replaceAll('&', '&&'),
        action: { kind: 'browse', url },
      })),
    },
  },
  {
    id: 'menuDocuments',
    icon: 'documents',
    label: '&Documents',
    // My Documents, then the recent-documents list, empty as on a fresh 98.
    submenu: {
      key: 'documents',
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
    },
  },
  {
    id: 'menuSettings',
    icon: 'settings',
    label: '&Settings',
    submenu: {
      key: 'settings',
      items: [
        {
          id: 'subControlPanel',
          icon: 'control-panel',
          label: '&Control Panel',
          action: notAvailable('Control Panel'),
        },
        {
          id: 'subPrinters',
          icon: 'printers',
          label: '&Printers',
          action: notAvailable('Printers'),
        },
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
    },
  },
  {
    id: 'menuFind',
    icon: 'find',
    label: '&Find',
    submenu: {
      key: 'find',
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
    },
  },
  {
    id: 'menuHelp',
    icon: 'help',
    label: '&Help',
    action: {
      kind: 'message',
      title: 'Windoes Help',
      text: 'Help is not available for this program.\n\nTry searching online at microsoft.com for help topics.',
      icon: 'info',
    },
  },
  { id: 'menuRun', icon: 'run', label: '&Run...', action: { kind: 'run' } },
  { separator: true },
  {
    id: 'menuLogOff',
    icon: 'log-off',
    label: '&Log Off...',
    action: { kind: 'logOff' },
  },
  {
    id: 'menuShutdown',
    icon: 'shutdown',
    label: 'Sh&ut Down...',
    action: { kind: 'shutdown' },
  },
];

/**
 * Completes the submenus under `items`, and appends each to `out`, parent
 * before child. A submenu gets:
 * - `id`: its panel's element id and the arrow item's `aria-controls`;
 * - `label`: the opening item's label; the panel's accessible name is its
 *   text (`Submenu` in `MenuItems.jsx`);
 * - `parentKey`: the submenu it cascades from (`null` for the Start menu), for
 *   positioning;
 * - `chain`: the submenu keys that stay open while the pointer rests inside
 *   it, ancestors first. Hover and keyboard open by chain (`StartMenu.jsx`).
 *
 * @param {object[]} items
 * @param {object | null} parent - The completed submenu that holds `items`;
 *   `null` for the Start menu itself.
 * @param {object[]} out
 * @returns {object[]} The items, with each `submenu` completed.
 */
function completeItems(items, parent, out) {
  return items.map((item) => {
    if (!item.submenu) return item;
    const { key, items: childItems } = item.submenu;
    const parentKey = parent ? parent.key : null;
    const chain = [...(parent ? parent.chain : []), key];
    const submenu = { key, id: `${key}Submenu`, label: item.label, parentKey, chain, items: [] };
    out.push(submenu);
    submenu.items = completeItems(childItems, submenu, out);
    return { ...item, submenu };
  });
}

/** Every cascading submenu, parent before child. */
export const SUBMENUS = [];

/** Top-level Start-menu items (rendered with the `menu-*` class family). */
export const ROOT_ITEMS = completeItems(DECLARED_ROOT_ITEMS, null, SUBMENUS);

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
