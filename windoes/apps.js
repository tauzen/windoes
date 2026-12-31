// The built-in apps. One entry declares an app for every shell surface: the
// desktop, the Start menu, the Run dialog, its window caption and its task
// button all read it. Adding an app means adding one entry here.
//
// This module is plain data, so Node tests can import it.
//
// Entry fields:
// - id: stable key; window templates and menu items name their app with it.
// - label: the name on the desktop, in the Start menu, caption and taskbar.
// - icon: the 32 px image (desktop, top-level Start menu). Paths are relative to
//   the page, as Vite serves the shell under its `base`. An entry without
//   `icon` shows the generic program icon (`APPLICATION_ICON`).
// - smallIcon: the 16 px image (Start submenus, caption, task button); `icon` when absent.
// - fullIcon, fullSmallIcon: the Recycle Bin's 32 px and 16 px images while it holds items
//   (desktop icon; window caption and task button).
// - launch: name of the `WindoesApp.open` handler that opens the app, or
// - page: an embedded page that opens in the shared application window.
// - run: Run dialog commands, lower case.
// - desktop: DOM id of the desktop icon, also its saved-position key; no icon when absent.
// - startMenu: `{ group, id }`, where group is `accessories` or `internet`
//   (Programs) or `games`, and id is the DOM id of the menu item.

/** The generic program icon, for an app without its own; 98 shows a plain window. */
export const APPLICATION_ICON = {
  icon: 'icons/application-32.png',
  smallIcon: 'icons/application-16.png',
};

export const APPS = [
  {
    id: 'myComputer',
    label: 'My Computer',
    icon: 'icons/my-computer-32.png',
    smallIcon: 'icons/my-computer-16.png',
    launch: 'myComputer',
    run: [],
    desktop: 'iconMyComputer',
  },
  {
    id: 'internetExplorer',
    label: 'Internet Explorer',
    icon: 'icons/ie-32.png',
    smallIcon: 'icons/ie-16.png',
    launch: 'internetExplorer',
    run: ['iexplore', 'iexplore.exe'],
    desktop: 'internetExplorerIcon',
    startMenu: { group: 'internet', id: 'subIE' },
  },
  {
    id: 'recycleBin',
    label: 'Recycle Bin',
    icon: 'icons/recycle-bin-32.png',
    smallIcon: 'icons/recycle-bin-16.png',
    fullIcon: 'icons/recycle-bin-full-32.png',
    fullSmallIcon: 'icons/recycle-bin-full-16.png',
    launch: 'recycleBin',
    run: [],
    desktop: 'iconRecycleBin',
  },
  {
    id: 'asciiRunner',
    label: 'ASCII Runner',
    icon: 'icons/ascii-runner-32.png',
    smallIcon: 'icons/ascii-runner-16.png',
    page: './applications/ascii-runner/index.html',
    run: [],
    desktop: 'iconAsciiRunner',
    startMenu: { group: 'games', id: 'subGameAsciiRunner' },
  },
  {
    id: 'winamp',
    label: 'Winamp',
    icon: 'icons/winamp-32.png',
    smallIcon: 'icons/winamp-16.png',
    launch: 'winamp',
    run: ['winamp', 'winamp.exe'],
    desktop: 'iconWinamp',
  },
  {
    id: 'minesweeper',
    label: 'Minesweeper',
    icon: 'icons/minesweeper-32.png',
    smallIcon: 'icons/minesweeper-16.png',
    launch: 'minesweeper',
    run: ['minesweeper', 'mine', 'winmine.exe'],
    desktop: 'iconMinesweeper',
    startMenu: { group: 'games', id: 'subGameMinesweeper' },
  },
  {
    id: 'solitaire',
    label: 'Solitaire',
    icon: 'icons/solitaire-32.png',
    smallIcon: 'icons/solitaire-16.png',
    launch: 'solitaire',
    run: ['solitaire', 'sol', 'sol.exe'],
    desktop: 'iconSolitaire',
    startMenu: { group: 'games', id: 'subGameSolitaire' },
  },
  {
    id: 'minecraft',
    label: 'Minecraft',
    icon: 'icons/minecraft-32.png',
    smallIcon: 'icons/minecraft-16.png',
    launch: 'minecraft',
    run: ['minecraft', 'minecraft.exe'],
    desktop: 'iconMinecraft',
    startMenu: { group: 'games', id: 'subGameMinecraft' },
  },
  {
    id: 'notepad',
    label: 'Notepad',
    icon: 'icons/notepad-32.png',
    smallIcon: 'icons/notepad-16.png',
    launch: 'notepad',
    run: ['notepad', 'notepad.exe'],
    startMenu: { group: 'accessories', id: 'subNotepad' },
  },
  {
    id: 'paint',
    label: 'Paint',
    icon: 'icons/paint-32.png',
    smallIcon: 'icons/paint-16.png',
    launch: 'paint',
    run: ['paint', 'pbrush.exe', 'mspaint', 'mspaint.exe'],
    desktop: 'iconPaint',
    startMenu: { group: 'accessories', id: 'subPaint' },
  },
  {
    id: 'virtualboks',
    label: 'VirtualBoks',
    icon: 'icons/virtualboks.svg',
    smallIcon: 'icons/virtualboks-16.png',
    launch: 'virtualboks',
    run: ['virtualboks', 'virtualboks.exe', 'vbox'],
    desktop: 'iconVirtualBoks',
    startMenu: { group: 'accessories', id: 'subVirtualBoks' },
  },
  {
    // WordPad is not built yet; its Start menu item opens Notepad.
    id: 'wordpad',
    label: 'WordPad',
    icon: 'icons/wordpad-32.png',
    smallIcon: 'icons/wordpad-16.png',
    launch: 'notepad',
    run: [],
    startMenu: { group: 'accessories', id: 'subWordPad' },
  },
  {
    // Windoes Explorer opens the My Computer window.
    id: 'explorer',
    label: 'Windoes Explorer',
    // No 32 px Explorer art yet; large surfaces show the generic program icon.
    icon: APPLICATION_ICON.icon,
    smallIcon: 'icons/explorer-16.png',
    launch: 'myComputer',
    run: ['explorer', 'explorer.exe'],
    startMenu: { group: 'internet', id: 'subExplorer' },
  },
];

/** @param {string} id */
export function appById(id) {
  return APPS.find((app) => app.id === id);
}

/** The app that a Run command names. @param {string} command lower case */
export function appForRunCommand(command) {
  return APPS.find((app) => app.run.includes(command));
}

/**
 * Inline style that gives an icon element the image `src` as its `--app-icon`.
 *
 * The URL is made absolute against the page. A relative `url()` inside a custom
 * property resolves against the stylesheet that uses the property, and the
 * production build moves the stylesheets into `assets/`.
 * @param {string} src - Image path relative to the page.
 */
export function iconStyle(src) {
  return { '--app-icon': `url("${new URL(src, document.baseURI).href}")` };
}

/**
 * Inline style that gives an icon element the app's `--app-icon`.
 * @param {string | null | undefined} id
 * @param {'large' | 'small'} size
 * @param {boolean} [full] - The Recycle Bin holds items: use its full art.
 */
export function appIconStyle(id, size, full = false) {
  const app = id ? appById(id) : undefined;
  if (!app) return undefined;
  const art = app.icon ? app : APPLICATION_ICON;
  const large = full && art.fullIcon ? art.fullIcon : art.icon;
  const small = full && art.fullSmallIcon ? art.fullSmallIcon : art.smallIcon;
  return iconStyle(size === 'small' ? small || large : large);
}
