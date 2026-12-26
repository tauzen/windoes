// ══════════════════════════════════════════════
// Filesystem Explorer state/model (React-owned view)
// ══════════════════════════════════════════════
import WindoesApp from './app-state.js';
import { basename } from './virtual-fs.js';
import { createExplorerNavigation } from './explorer-navigation.mjs';
import { isHtmlFilePath } from './browser-url.mjs';
import { once } from './once.mjs';
import { describeFsError } from './fs-errors.mjs';
import { createListenerSet } from './listener-set.mjs';
import { RECYCLE_FOLDER, recycleBin, shellFs } from './recycle-bin.js';

const fs = shellFs;
const navigation = createExplorerNavigation();

const DEFAULT_DIRS = ['/C:', '/C:/My Documents'];

// Paths that ship with the system and must not be deleted or renamed. They are
// flagged as protected ("system") entries in the VirtualFS on first boot.
const SYSTEM_PATHS = ['/C:', '/C:/My Documents', '/C:/My Documents/Hello.txt'];

const MY_COMPUTER_ITEMS = [
  {
    id: 'floppy-a',
    label: '3½ Floppy (A:)',
    icon: 'drive-icon-floppy',
    action: 'error',
    errorTitle: 'A:\\',
    errorText: 'A:\\ is not accessible.\n\nThe device is not ready.',
    errorIcon: 'error',
  },
  {
    id: 'disk-c',
    label: 'Local Disk (C:)',
    icon: 'drive-icon-hdd',
    action: 'navigate',
    path: '/C:',
  },
  {
    id: 'cdrom-d',
    label: 'CD-ROM (D:)',
    icon: 'drive-icon-cdrom',
    action: 'error',
    errorTitle: 'D:\\',
    errorText: 'D:\\ is not accessible.\n\nPlease insert a disc into drive D:.',
    errorIcon: 'error',
  },
  {
    id: 'control-panel',
    label: 'Control Panel',
    icon: 'folder-icon-cp',
    action: 'error',
    errorTitle: 'Control Panel',
    errorText: 'Control Panel is not available in this version of Windoes.',
    errorIcon: 'info',
  },
];

let navigationViewStateCache = {
  address: 'My Computer',
  addressIcon: 'address-icon-mycomputer',
  canGoBack: false,
  canGoForward: false,
  visited: [],
};

let explorerViewState = {
  currentPath: null,
  title: 'My Computer',
  statusText: '0 object(s)',
  items: [],
};

const explorerViewListenerSet = createListenerSet();

function emitExplorerView(nextState) {
  explorerViewState = nextState;
  explorerViewListenerSet.emit();
}

function subscribeExplorerView(listener) {
  return explorerViewListenerSet.subscribe(listener);
}

function getExplorerViewState() {
  return explorerViewState;
}

function displayPath(path) {
  if (path === null) return 'My Computer';
  return path.replace(/^\//, '').replace(/\//g, '\\');
}

// Pick the address bar icon that matches the current location, mirroring the
// shell icons used elsewhere (My Computer, drive, My Documents, plain folder).
function addressIconFor(path) {
  if (path === null) return 'address-icon-mycomputer';
  if (/^\/[A-Za-z]:$/.test(path)) return 'address-icon-disk';
  if (path === '/C:/My Documents') return 'address-icon-mydocs';
  return 'address-icon-folder';
}

function getNavigationViewState() {
  const { path, canGoBack, canGoForward, visited } = navigation.getState();
  const nextAddress = displayPath(path);
  const nextAddressIcon = addressIconFor(path);

  if (
    navigationViewStateCache.address === nextAddress &&
    navigationViewStateCache.addressIcon === nextAddressIcon &&
    navigationViewStateCache.canGoBack === canGoBack &&
    navigationViewStateCache.canGoForward === canGoForward &&
    navigationViewStateCache.visited === visited
  ) {
    return navigationViewStateCache;
  }

  navigationViewStateCache = {
    address: nextAddress,
    addressIcon: nextAddressIcon,
    canGoBack,
    canGoForward,
    visited,
  };
  return navigationViewStateCache;
}

function subscribeNavigationView(listener) {
  return navigation.subscribe(listener);
}

const initFS = once(async () => {
  await fs.init();
  for (const dir of DEFAULT_DIRS) {
    if (!(await fs.exists(dir))) {
      await fs.mkdir(dir);
    }
  }

  if (!(await fs.exists('/C:/My Documents/Hello.txt'))) {
    await fs.writeFile('/C:/My Documents/Hello.txt', 'Hello from Windoes XD!');
  }

  if (!(await fs.exists('/C:/My Documents/Welcome.html'))) {
    await fs.writeFile(
      '/C:/My Documents/Welcome.html',
      [
        '<!doctype html>',
        '<html>',
        '<head><title>Welcome to Windoes</title></head>',
        '<body bgcolor="#008080" text="#ffffff">',
        '<center>',
        '<h1>Welcome to Windoes!</h1>',
        '<p>This page is stored on your Local Disk (C:) and rendered by Internet Explorer.</p>',
        '<p><marquee>Best viewed at 800x600 in 256 colors.</marquee></p>',
        '</center>',
        '</body>',
        '</html>',
      ].join('\n')
    );
  }

  // Protect the shipped folders/files so they cannot be deleted or renamed.
  for (const path of SYSTEM_PATHS) {
    if ((await fs.exists(path)) && !(await fs.isSystem(path))) {
      await fs.setSystem(path, true);
    }
  }
});

function readRootItems() {
  return MY_COMPUTER_ITEMS.map((item) => ({
    key: item.id,
    label: item.label,
    icon: item.icon,
    type: 'root-item',
    action: item.action,
    path: item.path || null,
    errorTitle: item.errorTitle || null,
    errorText: item.errorText || null,
    errorIcon: item.errorIcon || 'info',
  }));
}

async function refreshExplorerView() {
  const { path: currentPath } = navigation.getState();

  if (currentPath === null) {
    emitExplorerView({
      currentPath: null,
      title: 'My Computer',
      statusText: `${MY_COMPUTER_ITEMS.length} object(s)`,
      items: readRootItems(),
    });
    return;
  }

  try {
    const entries = await fs.readdir(currentPath);
    const items = [];

    for (const entry of entries) {
      const childPath = currentPath + '/' + entry.name;
      if (!isListedPath(childPath)) continue;
      items.push({
        key: childPath,
        label: entry.name,
        path: childPath,
        type: entry.type,
        system: !!entry.system,
        icon: folderIconClass(entry.type, childPath),
      });
    }

    emitExplorerView({
      currentPath,
      title: basename(currentPath),
      statusText: `${items.length} object(s)`,
      items,
    });
  } catch (error) {
    console.error('Explorer render failed', error);
    emitExplorerView({
      currentPath,
      title: basename(currentPath),
      statusText: `Error: ${error?.message || 'Unknown error'}`,
      items: [],
    });
  }
}

// A new location starts with nothing selected.
function showNewLocation() {
  WindoesApp.state.dispatch({ type: 'EXPLORER_ITEM_SELECT', key: null });
  refreshExplorerView();
}

function navigateTo(path, addToHistory = true) {
  navigation.navigateTo(path, addToHistory);
  showNewLocation();
}

function goBack() {
  if (!navigation.getState().canGoBack) return;
  navigation.goBack();
  showNewLocation();
}

function goForward() {
  if (!navigation.getState().canGoForward) return;
  navigation.goForward();
  showNewLocation();
}

function goUp() {
  if (navigation.getState().path === null) return;
  navigation.goUp();
  showNewLocation();
}

function resetNavigationState() {
  navigation.reset();
  showNewLocation();
}

// Shared by right-click and touch long-press. As in Windows 98, the click
// selects the item under it first (or clears the selection on empty space), so
// the menu acts on the one selection that the toolbar, File menu and Delete key
// use. In My Computer itself there is no menu.
function openExplorerContextMenuAt(x, y, itemKey = null) {
  WindoesApp.state.dispatch({ type: 'EXPLORER_ITEM_SELECT', key: itemKey });
  if (navigation.getState().path === null) {
    WindoesApp.state.dispatch({ type: 'EXPLORER_CONTEXT_CLOSE' });
    return;
  }
  WindoesApp.state.dispatch({ type: 'EXPLORER_CONTEXT_OPEN', x, y });
}

function openExplorerContextMenu(event) {
  event.preventDefault();
  event.stopPropagation();

  const itemEl = event.target.closest('.folder-item');
  openExplorerContextMenuAt(event.clientX, event.clientY, itemEl ? itemEl.dataset.key : null);
}

// The selected folder view item, or null.
function selectedExplorerItem(view, selectedKey) {
  if (selectedKey == null) return null;
  return view.items.find((candidate) => candidate.key === selectedKey) || null;
}

// The path the selected item would be deleted at, or null when the folder view
// has no selection the context menu would let you delete: nothing selected, a
// My Computer entry, or a protected system entry.
function deletablePath(view, selectedKey) {
  if (view.currentPath === null) return null;
  const item = selectedExplorerItem(view, selectedKey);
  return item && item.path && !item.system ? item.path : null;
}

// The Recycle Bin's storage folder is never listed: not in Explorer, not in the
// file dialogs. The Recycle Bin window shows its contents instead.
function isListedPath(path) {
  return path !== RECYCLE_FOLDER;
}

// Windoes opens a .png in Paint; it is the one image type it can open. Takes a
// path or a bare file name.
function isPngFile(path) {
  return (path || '').toLowerCase().endsWith('.png');
}

// The icon a file system entry shows: 'folder', 'html' (opens in Internet
// Explorer), 'image' (opens in Paint) or 'text'. Explorer folders and the
// file dialogs both draw their file icons from it.
function fileIconKind(type, path) {
  if (type === 'directory') return 'folder';
  if (isHtmlFilePath(path)) return 'html';
  if (isPngFile(path)) return 'image';
  return 'text';
}

const FOLDER_ICON_CLASS = {
  folder: 'folder-icon-folder',
  html: 'folder-icon-html',
  image: 'folder-icon-image',
  text: 'folder-icon-file',
};

// The icon class a folder window draws for an entry. Explorer folders and the
// Recycle Bin (with the item's original path) both use it.
function folderIconClass(type, path) {
  return FOLDER_ICON_CLASS[fileIconKind(type, path)];
}

async function openFile(path) {
  if (isPngFile(path)) {
    WindoesApp.open.paint({ filePath: path });
    return;
  }

  if (isHtmlFilePath(path)) {
    WindoesApp.open.htmlFile({ filePath: path });
    return;
  }

  await openFileInNotepad(path);
}

// "Open With > Notepad": always load the raw text into Notepad, even for
// file types that normally open elsewhere (HTML in IE, PNG in Paint).
async function openFileInNotepad(path) {
  try {
    const content = await fs.readFile(path);
    const text =
      typeof content === 'string'
        ? content
        : content instanceof Blob
          ? await content.text()
          : String(content);
    WindoesApp.open.notepad({ filePath: path, content: text });
  } catch (error) {
    WindoesApp.state.dispatch({
      type: 'MESSAGE_BOX_SHOW',
      ...describeFsError(error, { title: 'Error', action: `open '${basename(path)}'` }),
    });
  }
}

function activateExplorerItem(item) {
  if (!item) return;

  if (item.type === 'root-item') {
    if (item.action === 'navigate' && item.path) {
      navigateTo(item.path);
      return;
    }

    if (item.action === 'error') {
      WindoesApp.state.dispatch({
        type: 'MESSAGE_BOX_SHOW',
        title: item.errorTitle,
        text: item.errorText,
        icon: item.errorIcon,
      });
    }
    return;
  }

  if (item.type === 'directory') {
    navigateTo(item.path);
    return;
  }

  openFile(item.path);
}

async function createNewFolder() {
  const { path: currentPath } = navigation.getState();
  if (currentPath === null) return;

  let name = 'New Folder';
  let counter = 1;
  while (await fs.exists(currentPath + '/' + name)) {
    counter += 1;
    name = `New Folder (${counter})`;
  }

  try {
    await fs.mkdir(currentPath + '/' + name);
    WindoesApp.sound.playClickSound();
    await refreshExplorerView();
  } catch (error) {
    WindoesApp.state.dispatch({
      type: 'MESSAGE_BOX_SHOW',
      ...describeFsError(error, { title: 'Error', action: `create '${name}'` }),
    });
  }
}

// Every Explorer delete (right-click, toolbar, File menu, Delete key) first
// asks whether to send the item to the Recycle Bin (`dialogs.deleteQuestion`).
function deleteSelected(selectedPath) {
  if (!selectedPath) return;
  const item = explorerViewState.items.find((candidate) => candidate.path === selectedPath);
  WindoesApp.state.dispatch({
    type: 'DELETE_QUESTION_SHOW',
    path: selectedPath,
    itemType: item?.type || 'file',
  });
}

// The File menu Delete and the Delete key act on the selected item.
function deleteSelection() {
  deleteSelected(selectedDeletablePath());
}

function selectedDeletablePath() {
  return deletablePath(explorerViewState, WindoesApp.state.get().explorer.selectedItemKey);
}

async function answerDeleteQuestion(yes) {
  const question = WindoesApp.state.get().dialogs.deleteQuestion;
  WindoesApp.state.dispatch({ type: 'DELETE_QUESTION_HIDE' });
  if (!yes || !question) return;

  try {
    // The open folder view refreshes from the bin's change notice.
    await recycleBin.send(question.path);
    WindoesApp.sound.playClickSound();
  } catch (error) {
    WindoesApp.state.dispatch({
      type: 'MESSAGE_BOX_SHOW',
      ...describeFsError(error, {
        title: 'Error Deleting File',
        action: `delete '${basename(question.path)}'`,
      }),
    });
  }
}

function renameSelected(selectedPath) {
  if (!selectedPath) return;

  WindoesApp.state.dispatch({
    type: 'MESSAGE_BOX_SHOW',
    title: 'Rename',
    text: 'Inline rename will be reintroduced in the React explorer view.',
    icon: 'info',
  });
}

// Commands from the right-click menu act on the selected item.
function handleExplorerInteraction(command = {}) {
  const item = selectedExplorerItem(
    explorerViewState,
    WindoesApp.state.get().explorer.selectedItemKey
  );
  const itemPath = item?.path || null;

  if (command.type === 'open') {
    if (itemPath) openFile(itemPath);
    return;
  }
  if (command.type === 'open-with-notepad') {
    if (itemPath) openFileInNotepad(itemPath);
    return;
  }
  if (command.type === 'new-folder') {
    createNewFolder();
    return;
  }
  if (command.type === 'rename') {
    renameSelected(selectedDeletablePath());
    return;
  }
  if (command.type === 'delete') {
    deleteSelection();
  }
}

const unsubscribeExplorerActions =
  WindoesApp.events.explorerInteraction.subscribe(handleExplorerInteraction);
// A send or a restore changes the folder on show.
const unsubscribeRecycleBin = recycleBin.subscribe(() => refreshExplorerView());

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    unsubscribeExplorerActions();
    unsubscribeRecycleBin();
  });
}

async function saveTextFile(path, content) {
  await initFS();
  await fs.writeFile(path, content);
}

export {
  activateExplorerItem,
  answerDeleteQuestion,
  deletablePath,
  deleteSelection,
  displayPath,
  fileIconKind,
  folderIconClass,
  getExplorerViewState,
  getNavigationViewState,
  goBack,
  goForward,
  goUp,
  initFS,
  isListedPath,
  navigateTo,
  openFile,
  openExplorerContextMenu,
  openExplorerContextMenuAt,
  refreshExplorerView,
  resetNavigationState,
  saveTextFile,
  selectedDeletablePath,
  selectedExplorerItem,
  subscribeExplorerView,
  subscribeNavigationView,
};
