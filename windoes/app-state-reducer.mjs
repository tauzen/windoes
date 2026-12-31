import { STANDARD_SCHEME, validScheme } from './colour-schemes.mjs';
import {
  NO_BACKGROUND,
  changedBackground,
  sameBackground,
  validBackground,
} from './desktop-backgrounds.mjs';
import { NO_SCREEN_SAVER, sameScreenSaver, validScreenSaver } from './screen-savers.mjs';

/** @typedef {import('./desktop-backgrounds.mjs').DesktopBackground} DesktopBackground */
/** @typedef {import('./screen-savers.mjs').ScreenSaverChoice} ScreenSaverChoice */
/** @typedef {import('./screen-savers.mjs').ScreenSaverId} ScreenSaverId */

// ─── State shape ─────────────────────────────────────────────────────────────

/**
 * @typedef {Object} BootState
 * @property {'bios' | 'splash' | 'ready'} phase
 * @property {number} biosMemory
 * @property {string} biosStatus
 * @property {boolean} done
 */

/**
 * @typedef {Object} MenusState
 * @property {boolean} startOpen
 * @property {string[]} openSubmenus - Keys of the open Start submenus, outermost first.
 */

/**
 * @typedef {Object} DialogsState
 * @property {boolean} shutdownOpen
 * @property {boolean} shutdownScreenVisible
 * @property {boolean} logOffOpen - The Log Off confirm dialog is open.
 * @property {boolean} runOpen - The Run dialog is open.
 * @property {boolean} displayPropertiesOpen - The Display Properties sheet is open.
 * @property {DesktopBackground} backgroundDraft - The wallpaper and pattern chosen on the
 *   Background tab; Apply or OK puts them on the desktop.
 * @property {string} schemeDraft - The colour scheme chosen on the Appearance tab; Apply or
 *   OK puts it on the shell.
 * @property {ScreenSaverChoice} screenSaverDraft - The screensaver and wait chosen on the
 *   Screen Saver tab; Apply or OK makes them the shell's.
 * @property {{ pattern: string | null } | null} patternDialog - The pattern chosen in the
 *   open Pattern dialog, or null while it is closed.
 * @property {{ path: string, type: string } | null} deleteQuestion - The item Explorer's
 *   "send to the Recycle Bin" question asks about, or null while it is closed.
 * @property {{ count: number, name: string } | null} emptyBinQuestion - The Empty Recycle
 *   Bin question: how many items it deletes and the first item's name, or null while it
 *   is closed.
 */

/**
 * @typedef {Object} BsodState
 * @property {boolean} active
 * @property {string} body
 * @property {string} footer
 */

/**
 * @typedef {Object} MessageBoxState
 * The one shell message box, drawn by `shell/MessageBox.jsx`.
 * @property {boolean} open
 * @property {string} title
 * @property {string} text
 * @property {string} icon - A `MessageBoxIcon` name.
 * @property {boolean} random - Raised by the random crash timer, not by a user action.
 */

/**
 * @typedef {Object} WindowState
 * @property {string} id
 * @property {boolean} open
 * @property {boolean} minimized
 * @property {boolean} maximized
 * @property {boolean} focused
 * @property {number} zIndex
 * @property {boolean} taskbarVisible
 */

/**
 * @typedef {Object} WindowsState
 * @property {string[]} stack
 * @property {string | null} focusedId
 * @property {Record<string, WindowState>} byId
 */

/**
 * @typedef {Object} ExplorerItem
 * One entry the folder view draws: a My Computer item or a file system entry.
 * @property {string} key
 * @property {string} label
 * @property {string} icon - Icon class.
 * @property {string} type - 'root-item', 'directory' or 'file'.
 * @property {string | null} path
 * @property {boolean} [system] - A shipped entry that cannot be deleted or renamed.
 * @property {string} [action] - A My Computer item: 'navigate' or 'error'.
 * @property {string | null} [errorTitle]
 * @property {string | null} [errorText]
 * @property {string} [errorIcon]
 */

/**
 * @typedef {Object} ExplorerNavigation
 * Where the Explorer window's history stands; the address bar and Go menu read it.
 * @property {string | null} path - The folder navigated to; null is My Computer.
 * @property {boolean} canGoBack
 * @property {boolean} canGoForward
 * @property {Array<string | null>} visited - Every folder shown, newest first, each once.
 */

/**
 * @typedef {Object} ExplorerView
 * The folder the Explorer window shows once its listing is read; the caption,
 * the caption icon, the task button, the folder view and the status bar read it.
 * @property {string | null} currentPath - null is My Computer.
 * @property {string} title
 * @property {string} statusText
 * @property {ExplorerItem[]} items
 */

/**
 * @typedef {Object} ExplorerState
 * @property {boolean} contextMenuOpen
 * @property {number} contextMenuX
 * @property {number} contextMenuY
 * @property {string | null} selectedItemKey - Key of the selected folder view item; a click or right-click selects it.
 * @property {ExplorerNavigation} navigation
 * @property {ExplorerView} view
 */

/**
 * @typedef {Object} WindowMenuState
 * The one open window menu bar dropdown, if any.
 * @property {string | null} windowId - Window that owns the open menu; null when closed.
 * @property {number} index - Position of the open menu in the window's menu bar.
 * @property {number} left
 * @property {number} top
 * @property {boolean} viaKeyboard - Opened from the keyboard: highlight the first item.
 */

/**
 * @typedef {Object} NotepadState
 * @property {string} currentFilePath
 */

/**
 * @typedef {Object} BrowserState
 * @property {string[]} historyStack
 * @property {number} historyIndex
 * @property {string} title
 * @property {string} address - The text in the address field: the page shown, or what the user typed since.
 * @property {string} status
 * @property {boolean} loading - A page is loading: from BROWSER_SET_PAGE until BROWSER_LOAD_END (loaded or stopped).
 */

/**
 * @typedef {Object} AppState
 * @property {string | null} appId - The `apps.js` entry shown in the application window.
 * @property {string} title
 * @property {string} status
 */

/**
 * @typedef {Object} PaintState
 * @property {string} title
 */

/**
 * @typedef {{ x: number, y: number }} DesktopIconPosition
 * Top-left corner of an icon, in pixels from the icon area's border corner.
 */

/**
 * @typedef {Object} DesktopState
 * @property {Record<string, DesktopIconPosition>} positions - Icons the user moved, by element id.
 *   An icon without an entry sits where the default column puts it.
 * @property {string | null} selectedId - Element id of the selected desktop icon.
 * @property {DesktopBackground} background - The wallpaper and pattern the desktop draws.
 * @property {string} scheme - The colour scheme of the whole shell (colour-schemes.mjs).
 */

/**
 * @typedef {Object} CursorState
 * @property {boolean} busy - Show the busy (wait) cursor over the whole shell.
 * @property {number} busyRequest - Counts BUSY_CURSOR_SHOW actions, so a repeat show restarts the timeout.
 */
/**
 * @typedef {Object} DragState
 * @property {boolean} overlay - A window drag is moving: cover the app frames so they
 *   cannot take the pointer events. Drawn by `shell/DragOverlay.jsx`.
 */
/**
 * @typedef {Object} ScreenSaverState
 * @property {ScreenSaverChoice} choice - The screensaver that runs after `wait` idle minutes.
 * @property {ScreenSaverId | null} running - The screensaver covering the screen, or null.
 */

/**
 * @typedef {Object} DesktopIconGrid
 * The measured icon grid for Line Up Icons.
 * @property {number} width - Icon area width.
 * @property {number} height - Icon area height.
 * @property {number} originX - Left edge of the first grid cell (the area's left padding).
 * @property {number} originY - Top edge of the first grid cell (the area's top padding).
 * @property {number} cellWidth - Width of one icon box.
 * @property {number} cellHeight - Height of one icon box.
 * @property {Array<{ id: string } & DesktopIconPosition>} icons - Where each icon is drawn now, in desktop order.
 */

/**
 * @typedef {Object} State
 * @property {BootState} boot
 * @property {MenusState} menus
 * @property {DialogsState} dialogs
 * @property {WindowsState} windows
 * @property {WindowMenuState} windowMenu
 * @property {ExplorerState} explorer
 * @property {NotepadState} notepad
 * @property {BrowserState} browser
 * @property {AppState} app
 * @property {PaintState} paint
 * @property {BsodState} bsod
 * @property {MessageBoxState} messageBox
 * @property {DesktopState} desktop
 * @property {CursorState} cursor
 * @property {DragState} drag
 * @property {ScreenSaverState} screenSaver
 */

// ─── Action union ────────────────────────────────────────────────────────────

/**
 * Discriminated union of every action the reducer understands. Each member
 * carries only the payload fields its case reads, so `switch (action.type)`
 * narrows `action` to the exact shape inside each branch.
 *
 * @typedef {(
 *   | { type: 'BOOT_RESET' }
 *   | { type: 'BOOT_BIOS_PROGRESS', value: number }
 *   | { type: 'BOOT_BIOS_STATUS', value: string }
 *   | { type: 'BOOT_PHASE_SPLASH' }
 *   | { type: 'BOOT_FINISH' }
 *   | { type: 'START_MENU_TOGGLE' }
 *   | { type: 'START_MENU_CLOSE' }
 *   | { type: 'MENU_SUBMENUS_KEEP', keep?: string[] }
 *   | { type: 'WINDOW_REGISTER', id: string }
 *   | { type: 'WINDOW_OPEN', id: string }
 *   | { type: 'WINDOW_CLOSE', id: string }
 *   | { type: 'WINDOW_MINIMIZE', id: string }
 *   | { type: 'WINDOW_RESTORE', id: string }
 *   | { type: 'WINDOW_FOCUS', id: string }
 *   | { type: 'WINDOW_MAXIMIZE_TOGGLE', id: string }
 *   | { type: 'EXPLORER_CONTEXT_OPEN', x?: number, y?: number }
 *   | { type: 'EXPLORER_CONTEXT_CLOSE' }
 *   | { type: 'EXPLORER_ITEM_SELECT', key: string | null }
 *   | { type: 'EXPLORER_NAVIGATE', navigation: ExplorerNavigation }
 *   | { type: 'EXPLORER_VIEW_SHOW', view: ExplorerView }
 *   | { type: 'WINDOW_MENU_OPEN', windowId: string, index: number, left: number, top: number, viaKeyboard?: boolean }
 *   | { type: 'WINDOW_MENU_CLOSE' }
 *   | { type: 'NOTEPAD_SET_FILE_PATH', path: string }
 *   | { type: 'SHUTDOWN_DIALOG_OPEN' }
 *   | { type: 'SHUTDOWN_DIALOG_CLOSE' }
 *   | { type: 'SHUTDOWN_SCREEN_SHOW' }
 *   | { type: 'SHUTDOWN_SCREEN_HIDE' }
 *   | { type: 'LOG_OFF_DIALOG_OPEN' }
 *   | { type: 'DELETE_QUESTION_SHOW', path: string, itemType: string }
 *   | { type: 'DELETE_QUESTION_HIDE' }
 *   | { type: 'EMPTY_BIN_QUESTION_SHOW', count: number, name: string }
 *   | { type: 'EMPTY_BIN_QUESTION_HIDE' }
 *   | { type: 'LOG_OFF_DIALOG_CLOSE' }
 *   | { type: 'RUN_DIALOG_OPEN' }
 *   | { type: 'RUN_DIALOG_CLOSE' }
 *   | { type: 'DISPLAY_PROPERTIES_OPEN' }
 *   | { type: 'DISPLAY_PROPERTIES_CLOSE' }
 *   | { type: 'DISPLAY_BACKGROUND_CHOOSE', change: Partial<DesktopBackground> }
 *   | { type: 'DISPLAY_SCHEME_CHOOSE', scheme: string }
 *   | { type: 'DISPLAY_PROPERTIES_APPLY' }
 *   | { type: 'DISPLAY_SCREEN_SAVER_CHOOSE', change: Partial<ScreenSaverChoice> }
 *   | { type: 'PATTERN_DIALOG_OPEN' }
 *   | { type: 'PATTERN_DIALOG_CHOOSE', pattern: string | null }
 *   | { type: 'PATTERN_DIALOG_CLOSE', accept: boolean }
 *   | { type: 'BSOD_SHOW', message: string }
 *   | { type: 'BSOD_DISMISS' }
 *   | { type: 'MESSAGE_BOX_SHOW', title: string, text: string, icon: string, random?: boolean }
 *   | { type: 'MESSAGE_BOX_DISMISS' }
 *   | { type: 'BROWSER_NAVIGATE', url: string }
 *   | { type: 'BROWSER_BACK' }
 *   | { type: 'BROWSER_FORWARD' }
 *   | { type: 'BROWSER_SET_PAGE', url: string, title: string, status: string }
 *   | { type: 'BROWSER_SET_ADDRESS', address: string }
 *   | { type: 'BROWSER_SET_STATUS', status: string }
 *   | { type: 'BROWSER_LOAD_END', status: string }
 *   | { type: 'APP_SET_PAGE', appId: string, title: string, status: string }
 *   | { type: 'APP_SET_STATUS', status: string }
 *   | { type: 'PAINT_SET_TITLE', title: string }
 *   | { type: 'DESKTOP_ICONS_RESTORE', positions: unknown }
 *   | { type: 'DESKTOP_BACKGROUND_RESTORE', background: unknown }
 *   | { type: 'DESKTOP_SCHEME_RESTORE', scheme: unknown }
 *   | { type: 'DESKTOP_ICON_MOVE', id: string, x: number, y: number }
 *   | { type: 'DESKTOP_ICONS_LINE_UP', grid: DesktopIconGrid }
 *   | { type: 'DESKTOP_ICONS_ARRANGE' }
 *   | { type: 'DESKTOP_ICON_SELECT', id: string | null }
 *   | { type: 'BUSY_CURSOR_SHOW' }
 *   | { type: 'BUSY_CURSOR_HIDE' }
 *   | { type: 'DRAG_OVERLAY_SHOW' }
 *   | { type: 'DRAG_OVERLAY_HIDE' }
 *   | { type: 'SCREEN_SAVER_RESTORE', choice: unknown }
 *   | { type: 'SCREEN_SAVER_START', saver: ScreenSaverId }
 *   | { type: 'SCREEN_SAVER_STOP' }
 * )} WindoesAction
 */

/** @type {State} */
export const initialState = {
  boot: {
    phase: 'bios', // bios | splash | ready
    biosMemory: 0,
    biosStatus: 'Initializing Plug and Play Cards...',
    done: false,
  },
  menus: {
    startOpen: false,
    openSubmenus: [],
  },
  dialogs: {
    shutdownOpen: false,
    shutdownScreenVisible: false,
    logOffOpen: false,
    runOpen: false,
    displayPropertiesOpen: false,
    backgroundDraft: NO_BACKGROUND,
    schemeDraft: STANDARD_SCHEME,
    screenSaverDraft: NO_SCREEN_SAVER,
    patternDialog: null,
    deleteQuestion: null,
    emptyBinQuestion: null,
  },
  windows: {
    stack: [],
    focusedId: null,
    byId: {},
  },
  windowMenu: {
    windowId: null,
    index: 0,
    left: 0,
    top: 0,
    viaKeyboard: false,
  },
  explorer: {
    contextMenuOpen: false,
    contextMenuX: 0,
    contextMenuY: 0,
    selectedItemKey: null,
    navigation: { path: null, canGoBack: false, canGoForward: false, visited: [] },
    view: { currentPath: null, title: 'My Computer', statusText: '0 object(s)', items: [] },
  },
  notepad: {
    currentFilePath: '',
  },
  browser: {
    historyStack: [],
    historyIndex: -1,
    address: 'about:blank',
    title: 'about:blank - Windoes Internet Explorer',
    status: 'Done',
    loading: false,
  },
  app: {
    appId: null,
    title: 'Application',
    status: 'Done',
  },
  paint: {
    title: 'untitled - Paint',
  },
  bsod: {
    active: false,
    body: '',
    footer: '',
  },
  messageBox: {
    open: false,
    title: 'Windoes',
    text: '',
    icon: 'error',
    random: false,
  },
  desktop: {
    positions: {},
    selectedId: null,
    background: NO_BACKGROUND,
    scheme: STANDARD_SCHEME,
  },
  cursor: {
    busy: false,
    busyRequest: 0,
  },
  drag: {
    overlay: false,
  },
  screenSaver: {
    choice: NO_SCREEN_SAVER,
    running: null,
  },
};

// The closing "Press any key to continue" line is the centred footer of the
// text-mode page; everything before it is the left-aligned body.
const BSOD_FOOTER_PROMPT = /\n*(Press any key to continue[^\n]*)\s*$/;

/**
 * @param {string} message
 * @returns {{ body: string, footer: string }}
 */
function splitBsodMessage(message) {
  const match = BSOD_FOOTER_PROMPT.exec(message);
  if (!match) return { body: message, footer: '' };
  return { body: message.slice(0, match.index), footer: match[1] };
}

/**
 * @param {string} id
 * @returns {WindowState}
 */
function defaultWindowState(id) {
  return {
    id,
    open: false,
    minimized: false,
    maximized: false,
    focused: false,
    zIndex: 0,
    taskbarVisible: false,
  };
}

/**
 * @param {Record<string, WindowState>} byId
 * @param {string} id
 * @returns {WindowState}
 */
function upsertWindow(byId, id) {
  return byId[id] ? { ...byId[id] } : defaultWindowState(id);
}

/**
 * @param {WindowsState} windows
 * @returns {WindowsState}
 */
function recomputeWindowMeta(windows) {
  const stack = windows.stack;
  const focusedId = stack.length ? stack[stack.length - 1] : null;
  /** @type {Record<string, WindowState>} */
  const nextById = {};

  Object.entries(windows.byId).forEach(([id, win]) => {
    nextById[id] = {
      ...win,
      focused: false,
      zIndex: 0,
    };
  });

  stack.forEach((id, index) => {
    if (!nextById[id]) {
      nextById[id] = defaultWindowState(id);
    }
    nextById[id] = {
      ...nextById[id],
      focused: id === focusedId,
      zIndex: index + 1,
    };
  });

  return {
    ...windows,
    focusedId,
    byId: nextById,
  };
}

/**
 * @param {State} current
 * @param {string} id
 * @param {(windows: WindowsState, win: WindowState, previous: WindowState | undefined) => void} mutate
 * @returns {State}
 */
function withWindowState(current, id, mutate) {
  if (!id) return current;

  const windows = {
    ...current.windows,
    stack: current.windows.stack.slice(),
    byId: { ...current.windows.byId },
  };

  const previous = windows.byId[id];
  const win = upsertWindow(windows.byId, id);
  windows.byId[id] = win;

  mutate(windows, win, previous);

  return {
    ...current,
    windows: recomputeWindowMeta(windows),
  };
}

/**
 * @param {string[]} stack
 * @param {string} id
 */
function moveWindowToTop(stack, id) {
  const idx = stack.indexOf(id);
  if (idx !== -1) stack.splice(idx, 1);
  stack.push(id);
}

/**
 * @param {string[]} stack
 * @param {string} id
 */
function removeWindowFromStack(stack, id) {
  const idx = stack.indexOf(id);
  if (idx !== -1) stack.splice(idx, 1);
}

/**
 * @param {State} current
 * @param {Partial<NotepadState>} nextNotepad
 * @returns {State}
 */
function withNotepad(current, nextNotepad) {
  return {
    ...current,
    notepad: {
      ...current.notepad,
      ...nextNotepad,
    },
  };
}

/**
 * @param {State} current
 * @param {Partial<MenusState>} nextMenus
 * @returns {State}
 */
function withMenus(current, nextMenus) {
  return {
    ...current,
    menus: {
      ...current.menus,
      ...nextMenus,
    },
  };
}

/**
 * @param {State} current
 * @param {Partial<BrowserState>} nextBrowser
 * @returns {State}
 */
function withBrowser(current, nextBrowser) {
  return {
    ...current,
    browser: {
      ...current.browser,
      ...nextBrowser,
    },
  };
}

/**
 * @param {State} current
 * @param {Partial<AppState>} nextApp
 * @returns {State}
 */
function withApp(current, nextApp) {
  return {
    ...current,
    app: {
      ...current.app,
      ...nextApp,
    },
  };
}

/**
 * @param {State} current
 * @param {Partial<PaintState>} nextPaint
 * @returns {State}
 */
function withPaint(current, nextPaint) {
  return {
    ...current,
    paint: {
      ...current.paint,
      ...nextPaint,
    },
  };
}

/**
 * @param {State} current
 * @param {Partial<DialogsState>} nextDialogs
 * @returns {State}
 */
function withDialogs(current, nextDialogs) {
  return {
    ...current,
    dialogs: {
      ...current.dialogs,
      ...nextDialogs,
    },
  };
}

/**
 * @param {State} current
 * @param {Partial<DesktopState>} nextDesktop
 * @returns {State}
 */
function withDesktop(current, nextDesktop) {
  return {
    ...current,
    desktop: {
      ...current.desktop,
      ...nextDesktop,
    },
  };
}

/**
 * Keep the entries of a stored positions object that hold a finite x and y.
 *
 * @param {unknown} stored
 * @returns {Record<string, DesktopIconPosition>}
 */
function savedDesktopPositions(stored) {
  /** @type {Record<string, DesktopIconPosition>} */
  const positions = {};
  if (!stored || typeof stored !== 'object') return positions;
  for (const [id, value] of Object.entries(stored)) {
    if (Number.isFinite(value?.x) && Number.isFinite(value?.y)) {
      positions[id] = { x: value.x, y: value.y };
    }
  }
  return positions;
}

/**
 * Line Up Icons: move each icon to the nearest free cell of the icon grid, in
 * desktop order. The grid starts where the default column starts and steps by
 * one icon box.
 *
 * @param {DesktopIconGrid} grid
 * @returns {Record<string, DesktopIconPosition>}
 */
function lineUpDesktopIcons(grid) {
  /** @type {Record<string, DesktopIconPosition>} */
  const positions = {};
  const { originX, originY, cellWidth, cellHeight } = grid;
  if (!cellWidth || !cellHeight) return positions;
  const columns = Math.max(1, Math.floor((grid.width - originX) / cellWidth));
  const rows = Math.max(1, Math.floor((grid.height - originY) / cellHeight));
  const clamp = (/** @type {number} */ value, /** @type {number} */ max) =>
    Math.max(0, Math.min(Math.round(value), max - 1));
  const taken = new Set();
  for (const icon of grid.icons) {
    const wantedColumn = clamp((icon.x - originX) / cellWidth, columns);
    const wantedRow = clamp((icon.y - originY) / cellHeight, rows);
    let best = null;
    for (let column = 0; column < columns; column += 1) {
      for (let row = 0; row < rows; row += 1) {
        if (taken.has(`${column},${row}`)) continue;
        const distance = (column - wantedColumn) ** 2 + (row - wantedRow) ** 2;
        if (!best || distance < best.distance) best = { column, row, distance };
      }
    }
    if (!best) continue;
    taken.add(`${best.column},${best.row}`);
    positions[icon.id] = {
      x: originX + best.column * cellWidth,
      y: originY + best.row * cellHeight,
    };
  }
  return positions;
}

/**
 * Close the open window menu if `id` owns it: a closed or minimized window
 * leaves no menu behind.
 *
 * @param {State} current
 * @param {string} id
 * @returns {State}
 */
function withoutWindowMenuOf(current, id) {
  if (current.windowMenu.windowId !== id) return current;
  return { ...current, windowMenu: { ...current.windowMenu, windowId: null } };
}

/**
 * @param {State} current
 * @param {WindoesAction} action
 * @returns {State}
 */
export function reduce(current, action) {
  switch (action.type) {
    case 'BOOT_RESET':
      return {
        ...current,
        boot: { ...initialState.boot },
      };
    case 'BOOT_BIOS_PROGRESS':
      return {
        ...current,
        boot: {
          ...current.boot,
          biosMemory: action.value,
        },
      };
    case 'BOOT_BIOS_STATUS':
      return {
        ...current,
        boot: {
          ...current.boot,
          biosStatus: action.value,
        },
      };
    case 'BOOT_PHASE_SPLASH':
      return {
        ...current,
        boot: {
          ...current.boot,
          phase: 'splash',
        },
      };
    case 'BOOT_FINISH':
      return {
        ...current,
        boot: {
          ...current.boot,
          phase: 'ready',
          done: true,
        },
      };

    case 'START_MENU_TOGGLE':
      // Toggling always collapses submenus; they reopen on hover.
      return withMenus(current, {
        startOpen: !current.menus.startOpen,
        openSubmenus: [],
      });
    case 'START_MENU_CLOSE':
      if (!current.menus.startOpen && current.menus.openSubmenus.length === 0) {
        return current;
      }
      return withMenus(current, { startOpen: false, openSubmenus: [] });
    case 'MENU_SUBMENUS_KEEP': {
      // Submenus can only be open while the Start menu itself is open.
      const openSubmenus = current.menus.startOpen ? [...new Set(action.keep || [])] : [];
      const same =
        openSubmenus.length === current.menus.openSubmenus.length &&
        openSubmenus.every((key, i) => key === current.menus.openSubmenus[i]);
      return same ? current : withMenus(current, { openSubmenus });
    }

    case 'WINDOW_REGISTER':
      return withWindowState(current, action.id, () => {});

    case 'WINDOW_OPEN':
      return withWindowState(current, action.id, (windows, win) => {
        win.open = true;
        win.minimized = false;
        win.taskbarVisible = true;
        moveWindowToTop(windows.stack, win.id);
      });

    case 'WINDOW_CLOSE':
      return withoutWindowMenuOf(
        withWindowState(current, action.id, (windows, win) => {
          win.open = false;
          win.minimized = false;
          win.maximized = false;
          win.taskbarVisible = false;
          removeWindowFromStack(windows.stack, win.id);
        }),
        action.id
      );

    case 'WINDOW_MINIMIZE':
      return withoutWindowMenuOf(
        withWindowState(current, action.id, (windows, win) => {
          win.open = false;
          win.minimized = true;
          win.taskbarVisible = true;
          removeWindowFromStack(windows.stack, win.id);
        }),
        action.id
      );

    case 'WINDOW_RESTORE':
      return withWindowState(current, action.id, (windows, win) => {
        win.open = true;
        win.minimized = false;
        win.taskbarVisible = true;
        moveWindowToTop(windows.stack, win.id);
      });

    case 'WINDOW_FOCUS':
      return withWindowState(current, action.id, (windows, win, previous) => {
        if (!previous || !previous.open || previous.minimized) return;
        moveWindowToTop(windows.stack, win.id);
      });

    case 'WINDOW_MAXIMIZE_TOGGLE':
      return withWindowState(current, action.id, (windows, win) => {
        win.maximized = !win.maximized;
        if (!win.minimized) {
          win.open = true;
          moveWindowToTop(windows.stack, win.id);
        }
      });

    case 'EXPLORER_CONTEXT_OPEN':
      return {
        ...current,
        explorer: {
          ...current.explorer,
          contextMenuOpen: true,
          contextMenuX: action.x || 0,
          contextMenuY: action.y || 0,
        },
      };
    case 'EXPLORER_CONTEXT_CLOSE':
      if (!current.explorer.contextMenuOpen) return current;
      return {
        ...current,
        explorer: {
          ...current.explorer,
          contextMenuOpen: false,
        },
      };
    case 'EXPLORER_ITEM_SELECT':
      if (current.explorer.selectedItemKey === action.key) return current;
      return { ...current, explorer: { ...current.explorer, selectedItemKey: action.key } };
    // A new location starts with nothing selected.
    case 'EXPLORER_NAVIGATE':
      return {
        ...current,
        explorer: { ...current.explorer, navigation: action.navigation, selectedItemKey: null },
      };
    case 'EXPLORER_VIEW_SHOW':
      return { ...current, explorer: { ...current.explorer, view: action.view } };

    case 'WINDOW_MENU_OPEN':
      return {
        ...current,
        windowMenu: {
          windowId: action.windowId,
          index: action.index,
          left: action.left,
          top: action.top,
          viaKeyboard: !!action.viaKeyboard,
        },
      };
    case 'WINDOW_MENU_CLOSE':
      if (current.windowMenu.windowId === null) return current;
      return { ...current, windowMenu: { ...current.windowMenu, windowId: null } };

    case 'NOTEPAD_SET_FILE_PATH':
      if (current.notepad.currentFilePath === action.path) return current;
      return withNotepad(current, { currentFilePath: action.path });
    case 'SHUTDOWN_DIALOG_OPEN':
      if (current.dialogs.shutdownOpen) return current;
      return withDialogs(current, { shutdownOpen: true });
    case 'SHUTDOWN_DIALOG_CLOSE':
      if (!current.dialogs.shutdownOpen) return current;
      return withDialogs(current, { shutdownOpen: false });
    case 'SHUTDOWN_SCREEN_SHOW':
      return withDialogs(current, {
        shutdownOpen: false,
        shutdownScreenVisible: true,
      });
    case 'SHUTDOWN_SCREEN_HIDE':
      if (!current.dialogs.shutdownScreenVisible) return current;
      return withDialogs(current, { shutdownScreenVisible: false });
    case 'LOG_OFF_DIALOG_OPEN':
      if (current.dialogs.logOffOpen) return current;
      return withDialogs(current, { logOffOpen: true });
    case 'LOG_OFF_DIALOG_CLOSE':
      if (!current.dialogs.logOffOpen) return current;
      return withDialogs(current, { logOffOpen: false });
    case 'RUN_DIALOG_OPEN':
      // Run opens from the Start menu, so opening it also closes that menu.
      return withDialogs(withMenus(current, { startOpen: false, openSubmenus: [] }), {
        runOpen: true,
      });
    case 'RUN_DIALOG_CLOSE':
      if (!current.dialogs.runOpen) return current;
      return withDialogs(current, { runOpen: false });
    case 'DISPLAY_PROPERTIES_OPEN':
      // Each opening starts from what the desktop draws.
      if (current.dialogs.displayPropertiesOpen) return current;
      return withDialogs(current, {
        displayPropertiesOpen: true,
        backgroundDraft: current.desktop.background,
        schemeDraft: current.desktop.scheme,
        screenSaverDraft: current.screenSaver.choice,
        patternDialog: null,
      });
    case 'DISPLAY_PROPERTIES_CLOSE':
      if (!current.dialogs.displayPropertiesOpen) return current;
      return withDialogs(current, { displayPropertiesOpen: false, patternDialog: null });
    case 'DISPLAY_BACKGROUND_CHOOSE': {
      const draft = changedBackground(current.dialogs.backgroundDraft, action.change);
      if (sameBackground(draft, current.dialogs.backgroundDraft)) return current;
      return withDialogs(current, { backgroundDraft: draft });
    }
    case 'DISPLAY_SCHEME_CHOOSE': {
      const scheme = validScheme(action.scheme);
      if (scheme === current.dialogs.schemeDraft) return current;
      return withDialogs(current, { schemeDraft: scheme });
    }
    case 'DISPLAY_SCREEN_SAVER_CHOOSE': {
      const draft = validScreenSaver({ ...current.dialogs.screenSaverDraft, ...action.change });
      if (sameScreenSaver(draft, current.dialogs.screenSaverDraft)) return current;
      return withDialogs(current, { screenSaverDraft: draft });
    }
    case 'DISPLAY_PROPERTIES_APPLY': {
      const { backgroundDraft, schemeDraft, screenSaverDraft } = current.dialogs;
      const { background, scheme } = current.desktop;
      const screenSaverChanged = !sameScreenSaver(screenSaverDraft, current.screenSaver.choice);
      const desktopChanged = !sameBackground(backgroundDraft, background) || schemeDraft !== scheme;
      if (!screenSaverChanged && !desktopChanged) return current;
      const applied = desktopChanged
        ? withDesktop(current, {
            background: sameBackground(backgroundDraft, background) ? background : backgroundDraft,
            scheme: schemeDraft,
          })
        : current;
      return screenSaverChanged
        ? { ...applied, screenSaver: { ...applied.screenSaver, choice: screenSaverDraft } }
        : applied;
    }
    case 'PATTERN_DIALOG_OPEN':
      if (current.dialogs.patternDialog) return current;
      return withDialogs(current, {
        patternDialog: { pattern: current.dialogs.backgroundDraft.pattern },
      });
    case 'PATTERN_DIALOG_CHOOSE': {
      const { patternDialog } = current.dialogs;
      if (!patternDialog || patternDialog.pattern === action.pattern) return current;
      return withDialogs(current, { patternDialog: { pattern: action.pattern } });
    }
    case 'PATTERN_DIALOG_CLOSE': {
      const { patternDialog, backgroundDraft } = current.dialogs;
      if (!patternDialog) return current;
      const draft = action.accept
        ? validBackground({ ...backgroundDraft, pattern: patternDialog.pattern })
        : backgroundDraft;
      return withDialogs(current, {
        patternDialog: null,
        backgroundDraft: sameBackground(draft, backgroundDraft) ? backgroundDraft : draft,
      });
    }
    case 'DELETE_QUESTION_SHOW':
      return withDialogs(current, {
        deleteQuestion: { path: action.path, type: action.itemType },
      });
    case 'DELETE_QUESTION_HIDE':
      if (!current.dialogs.deleteQuestion) return current;
      return withDialogs(current, { deleteQuestion: null });
    case 'EMPTY_BIN_QUESTION_SHOW':
      return withDialogs(current, {
        emptyBinQuestion: { count: action.count, name: action.name },
      });
    case 'EMPTY_BIN_QUESTION_HIDE':
      if (!current.dialogs.emptyBinQuestion) return current;
      return withDialogs(current, { emptyBinQuestion: null });
    case 'BSOD_SHOW':
      if (current.bsod.active) return current;
      return { ...current, bsod: { active: true, ...splitBsodMessage(action.message) } };
    case 'BSOD_DISMISS':
      if (!current.bsod.active) return current;
      return { ...current, bsod: { ...current.bsod, active: false } };
    case 'MESSAGE_BOX_SHOW':
      return {
        ...current,
        messageBox: {
          open: true,
          title: action.title,
          text: action.text,
          icon: action.icon,
          random: !!action.random,
        },
      };
    case 'MESSAGE_BOX_DISMISS':
      if (!current.messageBox.open) return current;
      return { ...current, messageBox: { ...current.messageBox, open: false } };

    case 'BROWSER_NAVIGATE': {
      // Drop any forward entries past the current position, then append.
      const historyStack = current.browser.historyStack.slice(0, current.browser.historyIndex + 1);
      historyStack.push(action.url);
      return withBrowser(current, {
        historyStack,
        historyIndex: historyStack.length - 1,
      });
    }
    case 'BROWSER_BACK':
      if (current.browser.historyIndex <= 0) return current;
      return withBrowser(current, { historyIndex: current.browser.historyIndex - 1 });
    case 'BROWSER_FORWARD':
      if (current.browser.historyIndex >= current.browser.historyStack.length - 1) return current;
      return withBrowser(current, { historyIndex: current.browser.historyIndex + 1 });
    case 'BROWSER_SET_PAGE':
      return withBrowser(current, {
        address: action.url,
        title: action.title,
        status: action.status,
        loading: true,
      });
    case 'BROWSER_SET_ADDRESS':
      if (current.browser.address === action.address) return current;
      return withBrowser(current, { address: action.address });
    case 'BROWSER_SET_STATUS':
      if (current.browser.status === action.status) return current;
      return withBrowser(current, { status: action.status });
    case 'BROWSER_LOAD_END':
      if (!current.browser.loading && current.browser.status === action.status) return current;
      return withBrowser(current, { status: action.status, loading: false });

    case 'APP_SET_PAGE':
      return withApp(current, {
        appId: action.appId,
        title: action.title,
        status: action.status,
      });
    case 'APP_SET_STATUS':
      if (current.app.status === action.status) return current;
      return withApp(current, { status: action.status });

    case 'PAINT_SET_TITLE':
      if (current.paint.title === action.title) return current;
      return withPaint(current, { title: action.title });

    case 'DESKTOP_ICONS_RESTORE':
      return withDesktop(current, { positions: savedDesktopPositions(action.positions) });
    case 'DESKTOP_BACKGROUND_RESTORE':
      return withDesktop(current, { background: validBackground(action.background) });
    case 'DESKTOP_SCHEME_RESTORE':
      return withDesktop(current, { scheme: validScheme(action.scheme) });
    case 'DESKTOP_ICON_MOVE': {
      const old = current.desktop.positions[action.id];
      if (old?.x === action.x && old?.y === action.y) return current;
      return withDesktop(current, {
        positions: { ...current.desktop.positions, [action.id]: { x: action.x, y: action.y } },
      });
    }
    case 'DESKTOP_ICONS_LINE_UP':
      return withDesktop(current, {
        positions: { ...current.desktop.positions, ...lineUpDesktopIcons(action.grid) },
      });
    case 'DESKTOP_ICONS_ARRANGE':
      return withDesktop(current, { positions: {} });
    case 'DESKTOP_ICON_SELECT':
      if (current.desktop.selectedId === action.id) return current;
      return withDesktop(current, { selectedId: action.id });

    case 'BUSY_CURSOR_SHOW':
      return {
        ...current,
        cursor: { busy: true, busyRequest: current.cursor.busyRequest + 1 },
      };
    case 'BUSY_CURSOR_HIDE':
      if (!current.cursor.busy) return current;
      return { ...current, cursor: { ...current.cursor, busy: false } };

    case 'DRAG_OVERLAY_SHOW':
      if (current.drag.overlay) return current;
      return { ...current, drag: { overlay: true } };
    case 'DRAG_OVERLAY_HIDE':
      if (!current.drag.overlay) return current;
      return { ...current, drag: { overlay: false } };

    case 'SCREEN_SAVER_RESTORE':
      return {
        ...current,
        screenSaver: { ...current.screenSaver, choice: validScreenSaver(action.choice) },
      };
    case 'SCREEN_SAVER_START':
      if (action.saver === 'none' || current.screenSaver.running === action.saver) return current;
      return { ...current, screenSaver: { ...current.screenSaver, running: action.saver } };
    case 'SCREEN_SAVER_STOP':
      if (!current.screenSaver.running) return current;
      return { ...current, screenSaver: { ...current.screenSaver, running: null } };
    default:
      return current;
  }
}
