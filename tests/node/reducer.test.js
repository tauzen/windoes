const test = require('node:test');
const assert = require('node:assert/strict');

let reducerModulePromise;
function loadReducerModule() {
  if (!reducerModulePromise) {
    reducerModulePromise = import('../../windoes/app-state-reducer.mjs');
  }
  return reducerModulePromise;
}

async function freshState() {
  const { initialState } = await loadReducerModule();
  return structuredClone(initialState);
}

test('BOOT_RESET resets boot', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  current.boot.done = true;
  const next = reduce(current, { type: 'BOOT_RESET' });
  assert.equal(next.boot.done, false);
  assert.equal(next.boot.phase, 'bios');
});

test('BOOT_BIOS_PROGRESS updates bios memory', async () => {
  const { reduce } = await loadReducerModule();
  const next = reduce(await freshState(), { type: 'BOOT_BIOS_PROGRESS', value: 12345 });
  assert.equal(next.boot.biosMemory, 12345);
});

test('BOOT_BIOS_STATUS updates bios status', async () => {
  const { reduce } = await loadReducerModule();
  const next = reduce(await freshState(), {
    type: 'BOOT_BIOS_STATUS',
    value: 'Checking drives...',
  });
  assert.equal(next.boot.biosStatus, 'Checking drives...');
});

test('BOOT_PHASE_SPLASH enters splash phase', async () => {
  const { reduce } = await loadReducerModule();
  const next = reduce(await freshState(), { type: 'BOOT_PHASE_SPLASH' });
  assert.equal(next.boot.phase, 'splash');
});

test('BOOT_FINISH marks boot as complete', async () => {
  const { reduce } = await loadReducerModule();
  const next = reduce(await freshState(), { type: 'BOOT_FINISH' });
  assert.equal(next.boot.phase, 'ready');
  assert.equal(next.boot.done, true);
});

test('WINDOW_REGISTER creates default window state', async () => {
  const { reduce } = await loadReducerModule();
  const next = reduce(await freshState(), { type: 'WINDOW_REGISTER', id: 'a' });
  assert.equal(next.windows.byId.a.open, false);
  assert.equal(next.windows.byId.a.minimized, false);
  assert.equal(next.windows.byId.a.maximized, false);
  assert.equal(next.windows.byId.a.focused, false);
  assert.equal(next.windows.byId.a.taskbarVisible, false);
});

test('WINDOW_OPEN opens window, makes taskbar visible, and focuses it', async () => {
  const { reduce } = await loadReducerModule();
  let next = reduce(await freshState(), { type: 'WINDOW_REGISTER', id: 'a' });
  next = reduce(next, { type: 'WINDOW_OPEN', id: 'a' });
  assert.deepEqual(next.windows.stack, ['a']);
  assert.equal(next.windows.focusedId, 'a');
  assert.equal(next.windows.byId.a.open, true);
  assert.equal(next.windows.byId.a.taskbarVisible, true);
  assert.equal(next.windows.byId.a.focused, true);
});

test('WINDOW_MINIMIZE removes from stack and keeps taskbar visible', async () => {
  const { reduce } = await loadReducerModule();
  let next = reduce(await freshState(), { type: 'WINDOW_REGISTER', id: 'a' });
  next = reduce(next, { type: 'WINDOW_OPEN', id: 'a' });
  next = reduce(next, { type: 'WINDOW_MINIMIZE', id: 'a' });
  assert.deepEqual(next.windows.stack, []);
  assert.equal(next.windows.byId.a.open, false);
  assert.equal(next.windows.byId.a.minimized, true);
  assert.equal(next.windows.byId.a.taskbarVisible, true);
});

test('WINDOW_RESTORE reopens a minimized window and focuses it', async () => {
  const { reduce } = await loadReducerModule();
  let next = reduce(await freshState(), { type: 'WINDOW_REGISTER', id: 'a' });
  next = reduce(next, { type: 'WINDOW_OPEN', id: 'a' });
  next = reduce(next, { type: 'WINDOW_MINIMIZE', id: 'a' });
  next = reduce(next, { type: 'WINDOW_RESTORE', id: 'a' });
  assert.deepEqual(next.windows.stack, ['a']);
  assert.equal(next.windows.byId.a.open, true);
  assert.equal(next.windows.byId.a.minimized, false);
  assert.equal(next.windows.byId.a.focused, true);
});

test('WINDOW_FOCUS reorders stack to focused topmost window', async () => {
  const { reduce } = await loadReducerModule();
  let next = reduce(await freshState(), { type: 'WINDOW_REGISTER', id: 'a' });
  next = reduce(next, { type: 'WINDOW_REGISTER', id: 'b' });
  next = reduce(next, { type: 'WINDOW_OPEN', id: 'a' });
  next = reduce(next, { type: 'WINDOW_OPEN', id: 'b' });
  next = reduce(next, { type: 'WINDOW_FOCUS', id: 'a' });
  assert.deepEqual(next.windows.stack, ['b', 'a']);
  assert.equal(next.windows.focusedId, 'a');
});

test('WINDOW_MAXIMIZE_TOGGLE toggles maximized state', async () => {
  const { reduce } = await loadReducerModule();
  let next = reduce(await freshState(), { type: 'WINDOW_REGISTER', id: 'a' });
  next = reduce(next, { type: 'WINDOW_OPEN', id: 'a' });
  next = reduce(next, { type: 'WINDOW_MAXIMIZE_TOGGLE', id: 'a' });
  assert.equal(next.windows.byId.a.maximized, true);
  next = reduce(next, { type: 'WINDOW_MAXIMIZE_TOGGLE', id: 'a' });
  assert.equal(next.windows.byId.a.maximized, false);
});

test('WINDOW_CLOSE closes window and hides taskbar button', async () => {
  const { reduce } = await loadReducerModule();
  let next = reduce(await freshState(), { type: 'WINDOW_REGISTER', id: 'a' });
  next = reduce(next, { type: 'WINDOW_OPEN', id: 'a' });
  next = reduce(next, { type: 'WINDOW_CLOSE', id: 'a' });
  assert.deepEqual(next.windows.stack, []);
  assert.equal(next.windows.focusedId, null);
  assert.equal(next.windows.byId.a.open, false);
  assert.equal(next.windows.byId.a.minimized, false);
  assert.equal(next.windows.byId.a.taskbarVisible, false);
});

test('EXPLORER_CONTEXT_OPEN opens the menu and keeps the selection', async () => {
  const { reduce } = await loadReducerModule();
  const selected = reduce(await freshState(), { type: 'EXPLORER_ITEM_SELECT', key: 'a' });
  const next = reduce(selected, { type: 'EXPLORER_CONTEXT_OPEN', x: 12, y: 34 });
  assert.equal(next.explorer.contextMenuOpen, true);
  assert.equal(next.explorer.contextMenuX, 12);
  assert.equal(next.explorer.contextMenuY, 34);
  assert.equal(next.explorer.selectedItemKey, 'a');
  assert.equal('selectedPath' in next.explorer, false);
});

test('EXPLORER_CONTEXT_CLOSE closes the menu and keeps the selection', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  current.explorer.contextMenuOpen = true;
  current.explorer.selectedItemKey = 'a';
  const next = reduce(current, { type: 'EXPLORER_CONTEXT_CLOSE' });
  assert.equal(next.explorer.contextMenuOpen, false);
  assert.equal(next.explorer.selectedItemKey, 'a');
});

test('a window menu closes when its window closes or minimizes, not when another does', async () => {
  const { reduce } = await loadReducerModule();
  let current = await freshState();
  for (const id of ['notepad', 'ie']) {
    current = reduce(current, { type: 'WINDOW_OPEN', id });
  }
  const open = { type: 'WINDOW_MENU_OPEN', windowId: 'notepad', index: 1, left: 7, top: 9 };
  current = reduce(current, open);
  assert.equal(current.windowMenu.windowId, 'notepad');

  const afterOther = reduce(current, { type: 'WINDOW_CLOSE', id: 'ie' });
  assert.equal(afterOther.windowMenu.windowId, 'notepad');
  assert.equal(reduce(current, { type: 'WINDOW_CLOSE', id: 'notepad' }).windowMenu.windowId, null);
  assert.equal(
    reduce(current, { type: 'WINDOW_MINIMIZE', id: 'notepad' }).windowMenu.windowId,
    null
  );
});

test('SHUTDOWN_DIALOG_OPEN opens shutdown dialog', async () => {
  const { reduce } = await loadReducerModule();
  const next = reduce(await freshState(), { type: 'SHUTDOWN_DIALOG_OPEN' });
  assert.equal(next.dialogs.shutdownOpen, true);
});

test('SHUTDOWN_DIALOG_CLOSE closes shutdown dialog', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  current.dialogs.shutdownOpen = true;
  const next = reduce(current, { type: 'SHUTDOWN_DIALOG_CLOSE' });
  assert.equal(next.dialogs.shutdownOpen, false);
});

test('SHUTDOWN_SCREEN_SHOW closes dialog and marks shutdown screen visible', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  current.dialogs.shutdownOpen = true;
  const next = reduce(current, { type: 'SHUTDOWN_SCREEN_SHOW' });
  assert.equal(next.dialogs.shutdownOpen, false);
  assert.equal(next.dialogs.shutdownScreenVisible, true);
});

test('SHUTDOWN_SCREEN_HIDE hides shutdown screen', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  current.dialogs.shutdownScreenVisible = true;
  const next = reduce(current, { type: 'SHUTDOWN_SCREEN_HIDE' });
  assert.equal(next.dialogs.shutdownScreenVisible, false);
});

test('LOG_OFF_DIALOG_OPEN and LOG_OFF_DIALOG_CLOSE open and close only the Log Off dialog', async () => {
  const { reduce } = await loadReducerModule();
  const fresh = await freshState();
  assert.equal(fresh.dialogs.logOffOpen, false);
  const open = reduce(fresh, { type: 'LOG_OFF_DIALOG_OPEN' });
  assert.deepEqual(open.dialogs, { ...fresh.dialogs, logOffOpen: true });
  assert.equal(reduce(open, { type: 'LOG_OFF_DIALOG_OPEN' }), open, 'a repeat open is a no-op');
  const closed = reduce(open, { type: 'LOG_OFF_DIALOG_CLOSE' });
  assert.deepEqual(closed.dialogs, fresh.dialogs);
  assert.equal(
    reduce(closed, { type: 'LOG_OFF_DIALOG_CLOSE' }),
    closed,
    'a repeat close is a no-op'
  );
});

test('RUN_DIALOG_OPEN opens Run and closes the Start menu; RUN_DIALOG_CLOSE closes Run', async () => {
  const { reduce } = await loadReducerModule();
  const fresh = await freshState();
  assert.equal(fresh.dialogs.runOpen, false);
  const menuOpen = reduce(reduce(fresh, { type: 'START_MENU_TOGGLE' }), {
    type: 'MENU_SUBMENUS_KEEP',
    keep: ['programs'],
  });
  assert.deepEqual(menuOpen.menus, { startOpen: true, openSubmenus: ['programs'] });
  const open = reduce(menuOpen, { type: 'RUN_DIALOG_OPEN' });
  assert.deepEqual(open.dialogs, { ...fresh.dialogs, runOpen: true });
  assert.deepEqual(open.menus, fresh.menus, 'the Start menu and its submenus close');
  const closed = reduce(open, { type: 'RUN_DIALOG_CLOSE' });
  assert.deepEqual(closed.dialogs, fresh.dialogs);
  assert.equal(reduce(closed, { type: 'RUN_DIALOG_CLOSE' }), closed, 'a repeat close is a no-op');
});

test('DELETE_QUESTION_SHOW and DELETE_QUESTION_HIDE hold the item the Recycle Bin question asks about', async () => {
  const { reduce } = await loadReducerModule();
  const fresh = await freshState();
  assert.equal(fresh.dialogs.deleteQuestion, null);
  const asked = reduce(fresh, {
    type: 'DELETE_QUESTION_SHOW',
    path: '/C:/My Documents/Letter.txt',
    itemType: 'file',
  });
  assert.deepEqual(asked.dialogs.deleteQuestion, {
    path: '/C:/My Documents/Letter.txt',
    type: 'file',
  });
  const hidden = reduce(asked, { type: 'DELETE_QUESTION_HIDE' });
  assert.deepEqual(hidden.dialogs, fresh.dialogs);
  assert.equal(
    reduce(hidden, { type: 'DELETE_QUESTION_HIDE' }),
    hidden,
    'a repeat hide is a no-op'
  );
});

test('EMPTY_BIN_QUESTION_SHOW and EMPTY_BIN_QUESTION_HIDE hold what the Empty Recycle Bin question asks about', async () => {
  const { reduce } = await loadReducerModule();
  const fresh = await freshState();
  assert.equal(fresh.dialogs.emptyBinQuestion, null);
  const asked = reduce(fresh, { type: 'EMPTY_BIN_QUESTION_SHOW', count: 2, name: 'Letter.txt' });
  assert.deepEqual(asked.dialogs, {
    ...fresh.dialogs,
    emptyBinQuestion: { count: 2, name: 'Letter.txt' },
  });
  const hidden = reduce(asked, { type: 'EMPTY_BIN_QUESTION_HIDE' });
  assert.deepEqual(hidden.dialogs, fresh.dialogs);
  assert.equal(
    reduce(hidden, { type: 'EMPTY_BIN_QUESTION_HIDE' }),
    hidden,
    'a repeat hide is a no-op'
  );
});

test('START_MENU_TOGGLE opens then closes the start menu', async () => {
  const { reduce } = await loadReducerModule();
  let next = reduce(await freshState(), { type: 'START_MENU_TOGGLE' });
  assert.equal(next.menus.startOpen, true);
  next = reduce(next, { type: 'START_MENU_TOGGLE' });
  assert.equal(next.menus.startOpen, false);
});

test('START_MENU_TOGGLE collapses any open submenus', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  current.menus.startOpen = true;
  current.menus.openSubmenus = ['programs', 'games'];
  const next = reduce(current, { type: 'START_MENU_TOGGLE' });
  assert.equal(next.menus.startOpen, false);
  assert.deepEqual(next.menus.openSubmenus, []);
});

test('START_MENU_CLOSE closes the menu and submenus, and is a no-op when already closed', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  current.menus.startOpen = true;
  current.menus.openSubmenus = ['programs'];
  const next = reduce(current, { type: 'START_MENU_CLOSE' });
  assert.equal(next.menus.startOpen, false);
  assert.deepEqual(next.menus.openSubmenus, []);
  const same = reduce(next, { type: 'START_MENU_CLOSE' });
  assert.equal(same, next);
});

test('MENU_SUBMENUS_KEEP makes the kept chain the open submenus', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  current.menus.startOpen = true;
  current.menus.openSubmenus = ['programs', 'games'];
  const next = reduce(current, { type: 'MENU_SUBMENUS_KEEP', keep: ['programs'] });
  assert.deepEqual(next.menus.openSubmenus, ['programs']);
});

test('MENU_SUBMENUS_KEEP cannot open submenus while the start menu is closed', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  current.menus.startOpen = false;
  current.menus.openSubmenus = ['programs'];
  const next = reduce(current, { type: 'MENU_SUBMENUS_KEEP', keep: ['programs'] });
  assert.deepEqual(next.menus.openSubmenus, []);
});

test('MENU_SUBMENUS_KEEP is a no-op when the submenu list is unchanged', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  current.menus.startOpen = true;
  current.menus.openSubmenus = ['programs', 'games'];
  const next = reduce(current, { type: 'MENU_SUBMENUS_KEEP', keep: ['programs', 'games'] });
  assert.equal(next, current);
});

test('NOTEPAD_SET_FILE_PATH records the current document path', async () => {
  const { reduce } = await loadReducerModule();
  const next = reduce(await freshState(), {
    type: 'NOTEPAD_SET_FILE_PATH',
    path: '/C:/My Documents/notes.txt',
  });
  assert.equal(next.notepad.currentFilePath, '/C:/My Documents/notes.txt');
});

test('NOTEPAD_SET_FILE_PATH clears the path for a new document', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  current.notepad.currentFilePath = '/C:/My Documents/notes.txt';
  const next = reduce(current, { type: 'NOTEPAD_SET_FILE_PATH', path: '' });
  assert.equal(next.notepad.currentFilePath, '');
});

test('NOTEPAD_SET_FILE_PATH is a no-op when the path is unchanged', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  current.notepad.currentFilePath = '/C:/x.txt';
  const next = reduce(current, { type: 'NOTEPAD_SET_FILE_PATH', path: '/C:/x.txt' });
  assert.equal(next, current);
});

test('BROWSER_NAVIGATE pushes onto history and advances the index', async () => {
  const { reduce } = await loadReducerModule();
  let next = reduce(await freshState(), { type: 'BROWSER_NAVIGATE', url: 'about:blank' });
  assert.deepEqual(next.browser.historyStack, ['about:blank']);
  assert.equal(next.browser.historyIndex, 0);
  next = reduce(next, { type: 'BROWSER_NAVIGATE', url: 'https://example.com' });
  assert.deepEqual(next.browser.historyStack, ['about:blank', 'https://example.com']);
  assert.equal(next.browser.historyIndex, 1);
});

test('BROWSER_NAVIGATE drops forward entries after going back', async () => {
  const { reduce } = await loadReducerModule();
  let next = reduce(await freshState(), { type: 'BROWSER_NAVIGATE', url: 'a' });
  next = reduce(next, { type: 'BROWSER_NAVIGATE', url: 'b' });
  next = reduce(next, { type: 'BROWSER_NAVIGATE', url: 'c' });
  next = reduce(next, { type: 'BROWSER_BACK' });
  next = reduce(next, { type: 'BROWSER_BACK' });
  assert.equal(next.browser.historyIndex, 0);
  // Navigating from a back position truncates the forward history.
  next = reduce(next, { type: 'BROWSER_NAVIGATE', url: 'd' });
  assert.deepEqual(next.browser.historyStack, ['a', 'd']);
  assert.equal(next.browser.historyIndex, 1);
});

test('BROWSER_BACK moves the index back and is a no-op at the start', async () => {
  const { reduce } = await loadReducerModule();
  let next = reduce(await freshState(), { type: 'BROWSER_NAVIGATE', url: 'a' });
  next = reduce(next, { type: 'BROWSER_NAVIGATE', url: 'b' });
  next = reduce(next, { type: 'BROWSER_BACK' });
  assert.equal(next.browser.historyIndex, 0);
  const same = reduce(next, { type: 'BROWSER_BACK' });
  assert.equal(same, next);
});

test('BROWSER_FORWARD moves the index forward and is a no-op at the end', async () => {
  const { reduce } = await loadReducerModule();
  let next = reduce(await freshState(), { type: 'BROWSER_NAVIGATE', url: 'a' });
  next = reduce(next, { type: 'BROWSER_NAVIGATE', url: 'b' });
  next = reduce(next, { type: 'BROWSER_BACK' });
  next = reduce(next, { type: 'BROWSER_FORWARD' });
  assert.equal(next.browser.historyIndex, 1);
  const same = reduce(next, { type: 'BROWSER_FORWARD' });
  assert.equal(same, next);
});

test('BROWSER_SET_PAGE shows the page in the address field, title and status, and starts loading', async () => {
  const { reduce } = await loadReducerModule();
  const fresh = await freshState();
  assert.equal(fresh.browser.loading, false);
  const typed = reduce(fresh, { type: 'BROWSER_SET_ADDRESS', address: 'exam' });
  const next = reduce(typed, {
    type: 'BROWSER_SET_PAGE',
    url: 'https://example.com',
    title: 'https://example.com - Windoes Internet Explorer',
    status: 'Opening page...',
  });
  assert.equal(next.browser.address, 'https://example.com');
  assert.equal(next.browser.title, 'https://example.com - Windoes Internet Explorer');
  assert.equal(next.browser.status, 'Opening page...');
  assert.equal(next.browser.loading, true);
});

test('BROWSER_LOAD_END stops loading with its status, and a status change alone does not', async () => {
  const { reduce } = await loadReducerModule();
  let next = reduce(await freshState(), {
    type: 'BROWSER_SET_PAGE',
    url: 'a',
    title: 'a',
    status: 'Opening page...',
  });
  next = reduce(next, { type: 'BROWSER_SET_STATUS', status: 'Refreshing...' });
  assert.equal(next.browser.loading, true);
  next = reduce(next, { type: 'BROWSER_LOAD_END', status: 'Stopped' });
  assert.equal(next.browser.loading, false);
  assert.equal(next.browser.status, 'Stopped');
  assert.equal(reduce(next, { type: 'BROWSER_LOAD_END', status: 'Stopped' }), next);
  const done = reduce(next, { type: 'BROWSER_LOAD_END', status: 'Done' });
  assert.equal(done.browser.status, 'Done');
});

test('BROWSER_SET_ADDRESS changes only the address field and is a no-op when unchanged', async () => {
  const { reduce } = await loadReducerModule();
  const fresh = await freshState();
  assert.equal(fresh.browser.address, 'about:blank');
  let next = reduce(fresh, { type: 'BROWSER_NAVIGATE', url: 'https://example.com' });
  next = reduce(next, { type: 'BROWSER_SET_ADDRESS', address: 'https://other.example' });
  assert.equal(next.browser.address, 'https://other.example');
  assert.deepEqual(next.browser.historyStack, ['https://example.com']);
  assert.equal(next.browser.title, fresh.browser.title);
  assert.equal(next.browser.loading, false);
  const same = reduce(next, { type: 'BROWSER_SET_ADDRESS', address: 'https://other.example' });
  assert.equal(same, next);
});

test('BROWSER_SET_STATUS updates status and is a no-op when unchanged', async () => {
  const { reduce } = await loadReducerModule();
  const next = reduce(await freshState(), { type: 'BROWSER_SET_STATUS', status: 'Stopped' });
  assert.equal(next.browser.status, 'Stopped');
  const same = reduce(next, { type: 'BROWSER_SET_STATUS', status: 'Stopped' });
  assert.equal(same, next);
});

test('APP_SET_PAGE updates app-window app, title, and status together', async () => {
  const { reduce } = await loadReducerModule();
  const next = reduce(await freshState(), {
    type: 'APP_SET_PAGE',
    appId: 'asciiRunner',
    title: 'ASCII Runner',
    status: 'Opening...',
  });
  assert.equal(next.app.appId, 'asciiRunner');
  assert.equal(next.app.title, 'ASCII Runner');
  assert.equal(next.app.status, 'Opening...');
});

test('APP_SET_STATUS updates status and is a no-op when unchanged', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  // Initial status is 'Done', so setting it again returns the same reference.
  assert.equal(reduce(current, { type: 'APP_SET_STATUS', status: 'Done' }), current);
  const changed = reduce(current, { type: 'APP_SET_STATUS', status: 'Opening...' });
  assert.equal(changed.app.status, 'Opening...');
  const same = reduce(changed, { type: 'APP_SET_STATUS', status: 'Opening...' });
  assert.equal(same, changed);
});

test('PAINT_SET_TITLE updates paint title, no-op when unchanged', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  const next = reduce(current, { type: 'PAINT_SET_TITLE', title: 'sketch.png - Paint' });
  assert.equal(next.paint.title, 'sketch.png - Paint');
  const same = reduce(next, { type: 'PAINT_SET_TITLE', title: 'sketch.png - Paint' });
  assert.equal(same, next);
});

test('unknown action returns current state object', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  const next = reduce(current, { type: 'UNKNOWN_ACTION' });
  assert.equal(next, current);
});

test('DESKTOP_ICONS_RESTORE keeps only stored positions with a finite x and y', async () => {
  const { reduce } = await loadReducerModule();
  const next = reduce(await freshState(), {
    type: 'DESKTOP_ICONS_RESTORE',
    positions: { iconPaint: { x: 10.5, y: 20 }, iconWinamp: { x: 'a', y: 1 }, iconBad: null },
  });
  assert.deepEqual(next.desktop.positions, { iconPaint: { x: 10.5, y: 20 } });
  const fromJunk = reduce(next, { type: 'DESKTOP_ICONS_RESTORE', positions: 'junk' });
  assert.deepEqual(fromJunk.desktop.positions, {});
});

test('DESKTOP_BACKGROUND_RESTORE keeps known wallpapers, displays and patterns only', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  const restore = (background) =>
    reduce(current, { type: 'DESKTOP_BACKGROUND_RESTORE', background }).desktop.background;
  assert.deepEqual(restore({ wallpaper: 'night-sky', display: 'tile', pattern: 'grid' }), {
    wallpaper: 'night-sky',
    display: 'tile',
    pattern: 'grid',
  });
  assert.deepEqual(restore({ wallpaper: 'clouds', display: 'fill', pattern: 'weave' }), {
    wallpaper: null,
    display: 'center',
    pattern: null,
  });
  assert.deepEqual(restore('junk'), { wallpaper: null, display: 'center', pattern: null });
});

test('DESKTOP_SCHEME_RESTORE keeps known colour schemes only', async () => {
  const { reduce } = await loadReducerModule();
  const restore = async (scheme) =>
    reduce(await freshState(), { type: 'DESKTOP_SCHEME_RESTORE', scheme }).desktop.scheme;
  assert.equal(await restore('rainy-day'), 'rainy-day');
  assert.equal(await restore('teal'), 'standard');
  assert.equal(await restore(null), 'standard');
});

test('A rendered wallpaper starts stretched; a pixel wallpaper keeps the display', async () => {
  const { reduce } = await loadReducerModule();
  let state = reduce(await freshState(), { type: 'DISPLAY_PROPERTIES_OPEN' });
  const choose = (change) => {
    state = reduce(state, { type: 'DISPLAY_BACKGROUND_CHOOSE', change });
    return state.dialogs.backgroundDraft.display;
  };
  assert.equal(choose({ wallpaper: 'night-sky' }), 'center');
  assert.equal(choose({ wallpaper: 'still-life' }), 'stretch', 'Still Life fills the screen');
  assert.equal(choose({ display: 'center' }), 'center', 'The Display list still rules');
  assert.equal(choose({ wallpaper: 'pebbles' }), 'center', 'A pixel wallpaper keeps Center');
  assert.equal(choose({ display: 'tile' }), 'tile');
  assert.equal(choose({ wallpaper: 'still-life', display: 'tile' }), 'tile');
  assert.equal(choose({ wallpaper: 'still-life' }), 'tile', 'The same wallpaper keeps its display');
  assert.equal(choose({ wallpaper: 'blue-hour' }), 'stretch', 'Another wallpaper fills the screen');
});

test('a saved or typed screensaver choice keeps known savers and a 1 to 60 minute wait', async () => {
  const { reduce } = await loadReducerModule();
  const restore = async (choice) =>
    reduce(await freshState(), { type: 'SCREEN_SAVER_RESTORE', choice }).screenSaver.choice;
  assert.deepEqual(await restore({ saver: 'pipes', wait: 3 }), { saver: 'pipes', wait: 3 });
  assert.deepEqual(await restore({ saver: 'mystify', wait: 0 }), { saver: 'none', wait: 1 });
  assert.deepEqual(await restore({ saver: 'pipes', wait: 999 }), { saver: 'pipes', wait: 60 });
  assert.deepEqual(await restore('junk'), { saver: 'none', wait: 14 });

  let state = reduce(await freshState(), { type: 'DISPLAY_PROPERTIES_OPEN' });
  state = reduce(state, {
    type: 'DISPLAY_SCREEN_SAVER_CHOOSE',
    change: { saver: 'pipes', wait: 75 },
  });
  assert.deepEqual(state.dialogs.screenSaverDraft, { saver: 'pipes', wait: 60 });
  assert.equal(state.screenSaver.choice.saver, 'none', 'Choosing leaves the shell');
  state = reduce(state, { type: 'DISPLAY_PROPERTIES_APPLY' });
  assert.deepEqual(state.screenSaver.choice, { saver: 'pipes', wait: 60 });
  assert.equal(
    reduce(state, { type: 'SCREEN_SAVER_START', saver: 'none' }),
    state,
    '(None) never runs'
  );
});

test('Display Properties drafts reach the shell only on apply; a reopened sheet drops them', async () => {
  const { reduce } = await loadReducerModule();
  let state = reduce(await freshState(), { type: 'DISPLAY_PROPERTIES_OPEN' });
  state = reduce(state, { type: 'DISPLAY_BACKGROUND_CHOOSE', change: { wallpaper: 'lattice' } });
  state = reduce(state, { type: 'DISPLAY_SCHEME_CHOOSE', scheme: 'spruce' });
  assert.equal(state.dialogs.backgroundDraft.wallpaper, 'lattice');
  assert.equal(state.dialogs.schemeDraft, 'spruce');
  assert.equal(state.desktop.background.wallpaper, null, 'Choosing leaves the desktop');
  assert.equal(state.desktop.scheme, 'standard', 'Choosing leaves the scheme');

  state = reduce(state, { type: 'DISPLAY_PROPERTIES_APPLY' });
  assert.equal(state.desktop.background.wallpaper, 'lattice');
  assert.equal(state.desktop.scheme, 'spruce');

  state = reduce(state, { type: 'DISPLAY_BACKGROUND_CHOOSE', change: { display: 'stretch' } });
  state = reduce(state, { type: 'DISPLAY_SCHEME_CHOOSE', scheme: 'lilac' });
  state = reduce(state, { type: 'DISPLAY_PROPERTIES_CLOSE' });
  state = reduce(state, { type: 'DISPLAY_PROPERTIES_OPEN' });
  assert.equal(state.desktop.background.display, 'center', 'Cancel leaves the desktop');
  assert.equal(state.desktop.scheme, 'spruce', 'Cancel leaves the scheme');
  assert.deepEqual(state.dialogs.backgroundDraft, state.desktop.background);
  assert.equal(state.dialogs.schemeDraft, 'spruce');
});

test('The Pattern dialog changes the draft pattern on OK only', async () => {
  const { reduce } = await loadReducerModule();
  let state = reduce(await freshState(), { type: 'DISPLAY_PROPERTIES_OPEN' });
  state = reduce(state, { type: 'PATTERN_DIALOG_OPEN' });
  state = reduce(state, { type: 'PATTERN_DIALOG_CHOOSE', pattern: 'dots' });
  state = reduce(state, { type: 'PATTERN_DIALOG_CLOSE', accept: false });
  assert.equal(state.dialogs.patternDialog, null);
  assert.equal(state.dialogs.backgroundDraft.pattern, null, 'Cancel keeps the pattern');

  state = reduce(state, { type: 'PATTERN_DIALOG_OPEN' });
  state = reduce(state, { type: 'PATTERN_DIALOG_CHOOSE', pattern: 'dots' });
  state = reduce(state, { type: 'PATTERN_DIALOG_CLOSE', accept: true });
  assert.equal(state.dialogs.backgroundDraft.pattern, 'dots', 'OK takes the pattern');
  assert.equal(state.desktop.background.pattern, null, 'The desktop waits for Apply');
});

test('DESKTOP_ICONS_LINE_UP snaps icons in order to the nearest free grid cell', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  current.desktop.positions = { iconOther: { x: 500, y: 500 } };
  const grid = {
    width: 302,
    height: 152,
    originX: 2,
    originY: 2,
    cellWidth: 75,
    cellHeight: 75,
    icons: [
      { id: 'iconA', x: 150, y: 70 },
      { id: 'iconB', x: 160, y: 80 },
      { id: 'iconC', x: 900, y: -40 },
    ],
  };
  const next = reduce(current, { type: 'DESKTOP_ICONS_LINE_UP', grid });
  // iconB wants iconA's cell; of the equally near cells, the leftmost wins.
  // iconC is clamped to the top-right cell. Unlisted icons keep their place.
  assert.deepEqual(next.desktop.positions, {
    iconOther: { x: 500, y: 500 },
    iconA: { x: 152, y: 77 },
    iconB: { x: 77, y: 77 },
    iconC: { x: 227, y: 2 },
  });
});

test('DESKTOP_ICONS_ARRANGE forgets moved positions and keeps the selection', async () => {
  const { reduce } = await loadReducerModule();
  const current = await freshState();
  current.desktop = { positions: { iconPaint: { x: 1, y: 2 } }, selectedId: 'iconPaint' };
  const next = reduce(current, { type: 'DESKTOP_ICONS_ARRANGE' });
  assert.deepEqual(next.desktop, { positions: {}, selectedId: 'iconPaint' });
});

test('DESKTOP_ICON_MOVE and DESKTOP_ICON_SELECT are no-ops when unchanged', async () => {
  const { reduce } = await loadReducerModule();
  const moved = reduce(await freshState(), { type: 'DESKTOP_ICON_MOVE', id: 'iconA', x: 3, y: 4 });
  assert.deepEqual(moved.desktop.positions, { iconA: { x: 3, y: 4 } });
  assert.equal(reduce(moved, { type: 'DESKTOP_ICON_MOVE', id: 'iconA', x: 3, y: 4 }), moved);
  const selected = reduce(moved, { type: 'DESKTOP_ICON_SELECT', id: 'iconA' });
  assert.equal(selected.desktop.selectedId, 'iconA');
  assert.equal(reduce(selected, { type: 'DESKTOP_ICON_SELECT', id: 'iconA' }), selected);
});

test('DRAG_OVERLAY_SHOW and DRAG_OVERLAY_HIDE are no-ops when unchanged', async () => {
  const { reduce } = await loadReducerModule();
  const hidden = await freshState();
  assert.equal(reduce(hidden, { type: 'DRAG_OVERLAY_HIDE' }), hidden);
  const shown = reduce(hidden, { type: 'DRAG_OVERLAY_SHOW' });
  assert.equal(shown.drag.overlay, true);
  assert.equal(reduce(shown, { type: 'DRAG_OVERLAY_SHOW' }), shown);
  assert.equal(reduce(shown, { type: 'DRAG_OVERLAY_HIDE' }).drag.overlay, false);
});
