// ══════════════════════════════════════════════
// My Computer Window — VirtualFS-backed explorer
// ══════════════════════════════════════════════
import { createPortal } from 'react-dom';
import { useEffect, useSyncExternalStore } from 'react';
import WindoesApp from './app-state.js';
import { appById } from './apps.js';
import { showNoPrinterMessage } from './shell/no-printer.js';
import { basename, parentPath } from './virtual-fs.js';
import { recycleBin } from './recycle-bin.js';
import { createListenerSet } from './listener-set.mjs';
import {
  answerDeleteQuestion,
  deleteSelection,
  folderIconClass,
  goBack,
  goForward,
  goUp,
  initFS,
  locationIcon,
  navigateTo,
  openFile,
  refreshExplorerView,
  resetNavigationState,
  saveTextFile,
  selectedDeletablePath,
} from './fs-explorer.jsx';
import { MyComputerStatusLeft, MyComputerTitleText, MyComputerView } from './my-computer-view.jsx';
import MyComputerToolbar, { FolderBands } from './my-computer-toolbar.jsx';
import { openWindowBoilerplate } from './launch-helpers.js';
import { DEFAULT_NOTEPAD_SAVE_PATH } from './constants.js';
import { describeFsError } from './fs-errors.mjs';
import { MENU_SEPARATOR } from './shell/PopupMenuItems.jsx';
import { CLOSE_ITEM, aboutItem } from './shell/WindowMenuBar.jsx';
import Dialog from './shell/Dialog.jsx';
import MessageBoxIcon from './shell/MessageBoxIcon.jsx';

// Menus every folder window shares (My Computer, Explorer folders, Recycle Bin).
const FOLDER_EDIT_MENU = {
  label: '&Edit',
  items: [
    { label: '&Undo' },
    MENU_SEPARATOR,
    { label: 'Cu&t' },
    { label: '&Copy' },
    { label: '&Paste' },
    { label: 'Paste &Shortcut' },
    MENU_SEPARATOR,
    { label: 'Select &All' },
    { label: '&Invert Selection' },
  ],
};
const FOLDER_HELP_MENU = {
  label: '&Help',
  items: [{ label: '&Help Topics' }, MENU_SEPARATOR, aboutItem('Windoes')],
};

/** @param {(() => void) | undefined} refresh - Absent: Refresh is disabled. */
function folderViewMenu(refresh) {
  return {
    label: '&View',
    items: [
      { label: '&Toolbars' },
      { label: 'Status &Bar' },
      MENU_SEPARATOR,
      { label: 'Lar&ge Icons' },
      { label: 'S&mall Icons' },
      { label: '&List' },
      { label: '&Details' },
      MENU_SEPARATOR,
      { label: 'Arrange &Icons' },
      { label: 'Line &Up Icons' },
      MENU_SEPARATOR,
      { label: '&Refresh', onSelect: refresh },
      { label: 'Folder &Options...' },
    ],
  };
}

// Notepad title derives from the canonical store (`notepad.currentFilePath`)
// rather than a DOM `textContent` mutation, so the titlebar stays in sync with
// state automatically.
function notepadTitleFor(filePath) {
  return `${filePath ? basename(filePath) : 'Untitled'} - ${appById('notepad').label}`;
}

function NotepadTitleText() {
  const currentFilePath = WindoesApp.state.use((s) => s.notepad.currentFilePath);
  return <>{notepadTitleFor(currentFilePath)}</>;
}

// The caption icon and the task button show the folder the window is open on.
function explorerIcon(state) {
  return locationIcon(state.explorer.view.currentPath);
}

function explorerTitle(state) {
  return state.explorer.view.title;
}

function explorerCanGo(direction) {
  return () => WindoesApp.state.get().explorer.navigation[direction];
}

WindoesApp.WindowManager.register('myComputer', {
  template: {
    id: 'myComputerWindow',
    ariaLabel: appById('myComputer').label,
    title: <MyComputerTitleText />,
    app: 'myComputer',
    icon: explorerIcon,
    titleSpanId: 'explorerTitleSpan',
    titlebarId: 'myComputerTitlebar',
    minimizeBtnId: 'myComputerMinBtn',
    maximizeBtn: true,
    closeBtnId: 'myComputerCloseBtn',
    menubar: [
      {
        label: '&File',
        items: [
          { label: '&New' },
          MENU_SEPARATOR,
          { label: 'Create &Shortcut' },
          { label: '&Delete', onSelect: deleteSelection, enabled: () => !!selectedDeletablePath() },
          { label: 'Rena&me' },
          { label: 'P&roperties' },
          MENU_SEPARATOR,
          { label: 'W&ork Offline' },
          CLOSE_ITEM,
        ],
      },
      FOLDER_EDIT_MENU,
      folderViewMenu(refreshExplorerView),
      {
        label: '&Go',
        items: [
          { label: '&Back', onSelect: goBack, enabled: explorerCanGo('canGoBack') },
          { label: '&Forward', onSelect: goForward, enabled: explorerCanGo('canGoForward') },
          { label: '&Up One Level', onSelect: goUp },
          MENU_SEPARATOR,
          { label: '&Home Page' },
          { label: '&Search the Web' },
          MENU_SEPARATOR,
          { label: 'My &Computer', onSelect: () => navigateTo(null) },
        ],
      },
      {
        label: 'F&avorites',
        items: [{ label: '&Add to Favorites...' }, { label: '&Organize Favorites...' }],
      },
      FOLDER_HELP_MENU,
    ],
    toolbar: <MyComputerToolbar />,
    view: (
      <>
        <MyComputerView />
        <ExplorerDeleteQuestion />
      </>
    ),
    statusBar: (
      <>
        <MyComputerStatusLeft />
        <span className="status-right explorer-status-location">
          <span className="status-icon"></span>
          {appById('myComputer').label}
        </span>
      </>
    ),
  },
  taskButton: {
    id: 'myComputerTaskBtn',
    app: 'myComputer',
    icon: explorerIcon,
    label: explorerTitle,
  },
});

// Delete in a folder view sends the selected item to the Recycle Bin, after
// the same question as the menus and the toolbar. Typing in a text box, or a
// question already on show, keeps the key for itself.
function deleteKeyApplies(event) {
  if (event.key !== 'Delete' || event.shiftKey || event.ctrlKey || event.altKey || event.metaKey) {
    return false;
  }
  if (event.target.closest?.('input, textarea, select, [contenteditable="true"]')) return false;
  const state = WindoesApp.state.get();
  return (
    WindoesApp.WindowManager.getFocused() === 'myComputer' &&
    !state.windows.byId.myComputer?.minimized &&
    !state.messageBox.open &&
    !state.dialogs.deleteQuestion
  );
}

function ExplorerDeleteQuestion() {
  const question = WindoesApp.state.use((s) => s.dialogs.deleteQuestion);

  useEffect(() => {
    function onDocumentKeyDown(event) {
      if (!deleteKeyApplies(event)) return;
      event.preventDefault();
      deleteSelection();
    }
    document.addEventListener('keydown', onDocumentKeyDown);
    return () => document.removeEventListener('keydown', onDocumentKeyDown);
  }, []);

  return (
    <ConfirmQuestion
      idPrefix="explorerDelete"
      open={!!question}
      title={question?.type === 'directory' ? 'Confirm Folder Delete' : 'Confirm File Delete'}
      text={
        question &&
        `Are you sure you want to send '${basename(question.path)}' to the ${appById('recycleBin').label}?`
      }
      onAnswer={answerDeleteQuestion}
    />
  );
}

// The shell's Yes/No question with a warning icon. Yes is the default; No, the
// close button and Escape answer no. Element ids start with `idPrefix`.
function ConfirmQuestion({ idPrefix, open, title, text, onAnswer }) {
  const answerNo = () => onAnswer(false);
  return createPortal(
    <Dialog
      id={`${idPrefix}Dialog`}
      open={open}
      boxClassName="message-box"
      title={title}
      closeId={`${idPrefix}CloseBtn`}
      onClose={answerNo}
      buttons={[
        {
          id: `${idPrefix}YesBtn`,
          label: 'Yes',
          onClick: () => onAnswer(true),
          isDefault: true,
        },
        { id: `${idPrefix}NoBtn`, label: 'No', onClick: answerNo },
      ]}
    >
      <div className="dialog-body">
        <MessageBoxIcon name="warning" />
        <div className="dialog-text" id={`${idPrefix}Text`}>
          {text}
        </div>
      </div>
    </Dialog>,
    document.body
  );
}

// Open My Computer at `startPath` (a VirtualFS folder such as
// '/C:/My Documents'), or at its top level, with a fresh history.
function openMyComputer(startPath = null) {
  openWindowBoilerplate('myComputer');

  initFS()
    .then(() => {
      resetNavigationState();
      navigateTo(startPath);
    })
    .catch((error) => {
      WindoesApp.state.dispatch({
        type: 'MESSAGE_BOX_SHOW',
        ...describeFsError(error, {
          title: appById('myComputer').label,
          action: `open ${appById('myComputer').label}`,
        }),
      });
    });
}

// ══════════════════════════════════════════════
// Notepad
// ══════════════════════════════════════════════
const notepadConfig = WindoesApp.WindowManager.register('notepad', {
  template: {
    id: 'notepadWindow',
    className: 'notepad-window',
    ariaLabel: appById('notepad').label,
    title: <NotepadTitleText />,
    app: 'notepad',
    titleSpanId: 'notepadTitle',
    titlebarId: 'notepadTitlebar',
    minimizeBtnId: 'notepadMinBtn',
    maximizeBtn: true,
    closeBtnId: 'notepadCloseBtn',
    menubar: [
      {
        label: '&File',
        items: [
          { label: '&New', onSelect: notepadCommand('new') },
          { label: '&Open...', onSelect: notepadCommand('open') },
          { label: '&Save', onSelect: notepadCommand('save') },
          { label: 'Save &As...', onSelect: notepadCommand('save-as') },
          MENU_SEPARATOR,
          { label: 'Page Se&tup...', onSelect: notepadCommand('print') },
          { label: '&Print', onSelect: notepadCommand('print') },
          MENU_SEPARATOR,
          { label: 'E&xit', onSelect: notepadCommand('exit') },
        ],
      },
      {
        label: '&Edit',
        items: [
          { label: '&Undo' },
          MENU_SEPARATOR,
          { label: 'Cu&t' },
          { label: '&Copy' },
          { label: '&Paste' },
          { label: 'De&lete' },
          MENU_SEPARATOR,
          { label: 'Select &All', onSelect: selectAllNotepadText },
          { label: 'Time/&Date' },
          MENU_SEPARATOR,
          { label: '&Word Wrap' },
        ],
      },
      {
        label: '&Search',
        items: [{ label: '&Find...' }, { label: 'Find &Next' }],
      },
      {
        label: '&Help',
        items: [{ label: '&Help Topics' }, MENU_SEPARATOR, aboutItem(appById('notepad').label)],
      },
    ],
    view: <textarea className="notepad-textarea" id="notepadText" spellCheck={false}></textarea>,
  },
  taskButton: {
    id: 'notepadTaskBtn',
    app: 'notepad',
    label: (s) => notepadTitleFor(s.notepad.currentFilePath),
  },
  onOpen: () => notepadConfig.el.querySelector('#notepadText').focus(),
});

function requestNotepadSavePath(suggestedPath) {
  if (WindoesApp.fileChooser && typeof WindoesApp.fileChooser.open === 'function') {
    return WindoesApp.fileChooser.open({
      mode: 'save',
      title: 'Save As',
      confirmLabel: 'Save',
      startPath: suggestedPath || DEFAULT_NOTEPAD_SAVE_PATH,
      extensions: ['.txt', '.html', '.htm'],
      defaultExtension: '.txt',
      allowCreateFolder: true,
    });
  }
  return Promise.resolve(null);
}

async function openNotepadDocument() {
  if (!WindoesApp.fileChooser || typeof WindoesApp.fileChooser.open !== 'function') return;

  try {
    await initFS();

    const currentPath = WindoesApp.state.get().notepad.currentFilePath || '';
    const selectedPath = await WindoesApp.fileChooser.open({
      mode: 'open',
      title: 'Open',
      confirmLabel: 'Open',
      startPath: currentPath || DEFAULT_NOTEPAD_SAVE_PATH,
      extensions: ['.txt', '.html', '.htm'],
    });
    if (!selectedPath) return; // user cancelled

    // `openFile` reads the chosen file and routes it to the right app (Notepad
    // for text, Paint for images), reusing the explorer's open behavior.
    await openFile(selectedPath);
    WindoesApp.sound.playClickSound();
  } catch (e) {
    WindoesApp.state.dispatch({
      type: 'MESSAGE_BOX_SHOW',
      ...describeFsError(e, { title: 'Open Error', action: 'open the file' }),
    });
  }
}

async function saveNotepadDocument(forceSaveAs = false) {
  try {
    await initFS();

    const textarea = notepadConfig.el.querySelector('#notepadText');
    if (!textarea) return;

    let filePath = WindoesApp.state.get().notepad.currentFilePath || '';
    if (!filePath || forceSaveAs) {
      const suggested = filePath || DEFAULT_NOTEPAD_SAVE_PATH;
      const selectedPath = await requestNotepadSavePath(suggested);
      if (!selectedPath) return; // user cancelled
      filePath = selectedPath.trim();
      if (!filePath) return;
    }

    await saveTextFile(filePath, textarea.value || '');
    WindoesApp.state.dispatch({ type: 'NOTEPAD_SET_FILE_PATH', path: filePath });

    WindoesApp.sound.playClickSound();
  } catch (e) {
    WindoesApp.state.dispatch({
      type: 'MESSAGE_BOX_SHOW',
      ...describeFsError(e, { title: 'Save Error', action: 'save the file' }),
    });
  }
}

function newNotepadDocument() {
  const textarea = notepadConfig.el.querySelector('#notepadText');
  if (!textarea) return;

  textarea.value = '';
  WindoesApp.state.dispatch({ type: 'NOTEPAD_SET_FILE_PATH', path: '' });

  textarea.focus();
  WindoesApp.sound.playClickSound();
}

function notepadCommand(type) {
  return () => WindoesApp.events.notepadInteraction.emit({ type });
}

function selectAllNotepadText() {
  const textarea = notepadConfig.el.querySelector('#notepadText');
  textarea.focus();
  textarea.select();
}

function processNotepadInteraction(command) {
  if (!command || !command.type) return;

  if (command.type === 'new') {
    newNotepadDocument();
    return;
  }
  if (command.type === 'open') {
    openNotepadDocument();
    return;
  }
  if (command.type === 'save') {
    saveNotepadDocument(false);
    return;
  }
  if (command.type === 'save-as') {
    saveNotepadDocument(true);
    return;
  }
  if (command.type === 'print') {
    showNoPrinterMessage(appById('notepad').label);
    return;
  }
  if (command.type === 'exit') {
    closeNotepad();
  }
}

const unsubscribeNotepadInteraction =
  WindoesApp.events.notepadInteraction.subscribe(processNotepadInteraction);

function openNotepad(options = {}) {
  const { filePath = '', content = '', preserveCurrentDocument = false } = options;

  openWindowBoilerplate('notepad');

  const textarea = notepadConfig.el.querySelector('#notepadText');

  if (textarea && !preserveCurrentDocument) {
    textarea.value = content;
    WindoesApp.state.dispatch({ type: 'NOTEPAD_SET_FILE_PATH', path: filePath || '' });
  }
}

function closeNotepad() {
  WindoesApp.WindowManager.close('notepad');
}

// ══════════════════════════════════════════════
// Recycle Bin
// ══════════════════════════════════════════════

// The window's view of the bin: its items (oldest first) and the selected
// item's id. The Empty Recycle Bin question is `dialogs.emptyBinQuestion`.
function createRecycleBinView() {
  const listeners = createListenerSet();
  /** @type {{ items: import('./recycle-bin.js').RecycledItem[], selectedId: string | null }} */
  let state = { items: [], selectedId: null };
  return {
    get: () => state,
    /** @param {Partial<typeof state>} patch */
    set(patch) {
      state = { ...state, ...patch };
      listeners.emit();
    },
    subscribe: listeners.subscribe,
  };
}

const recycleBinView = createRecycleBinView();

function useRecycleBinView() {
  return useSyncExternalStore(recycleBinView.subscribe, recycleBinView.get, recycleBinView.get);
}

// The bin holds items: the window's title bar and task button show the full
// bin. `refreshRecycleBin` keeps the items current after each send, restore
// and empty.
const recycleBinFull = {
  subscribe: recycleBinView.subscribe,
  get: () => recycleBinView.get().items.length > 0,
};

async function refreshRecycleBin() {
  try {
    const items = await recycleBin.list();
    const { selectedId } = recycleBinView.get();
    recycleBinView.set({
      items,
      selectedId: items.some((item) => item.id === selectedId) ? selectedId : null,
    });
  } catch (error) {
    WindoesApp.state.dispatch({
      type: 'MESSAGE_BOX_SHOW',
      ...describeFsError(error, {
        title: appById('recycleBin').label,
        action: `open the ${appById('recycleBin').label}`,
      }),
    });
  }
}

const unsubscribeRecycleBin = recycleBin.subscribe(refreshRecycleBin);

async function restoreSelectedItem() {
  const item = recycleBinView.get().items.find((i) => i.id === recycleBinView.get().selectedId);
  if (!item) return;
  try {
    await recycleBin.restore(item.id);
    WindoesApp.sound.playClickSound();
  } catch (error) {
    WindoesApp.state.dispatch({
      type: 'MESSAGE_BOX_SHOW',
      ...describeFsError(error, {
        title: 'Error Restoring File',
        action: `restore '${item.name}'`,
      }),
    });
  }
}

function askToEmptyRecycleBin() {
  const { items } = recycleBinView.get();
  if (!items.length) return;
  WindoesApp.state.dispatch({
    type: 'EMPTY_BIN_QUESTION_SHOW',
    count: items.length,
    name: items[0].name,
  });
}

async function answerEmptyRecycleBin(yes) {
  WindoesApp.state.dispatch({ type: 'EMPTY_BIN_QUESTION_HIDE' });
  if (!yes) return;
  try {
    await recycleBin.empty();
    WindoesApp.sound.playClickSound();
  } catch (error) {
    WindoesApp.state.dispatch({
      type: 'MESSAGE_BOX_SHOW',
      ...describeFsError(error, { title: 'Error Deleting File', action: 'empty the Recycle Bin' }),
    });
  }
}

/** Where an item came from, as 98 writes it: '/C:/My Documents/a.txt' → 'C:\My Documents'. */
function originalLocation(originalPath) {
  const folder = (parentPath(originalPath) || '/').replace(/^\//, '').replace(/\//g, '\\');
  return /^[A-Za-z]:$/.test(folder) ? folder + '\\' : folder;
}

function EmptyRecycleBinQuestion() {
  const question = WindoesApp.state.use((s) => s.dialogs.emptyBinQuestion);
  return (
    <ConfirmQuestion
      idPrefix="recycleBinEmpty"
      open={!!question}
      title={question?.count === 1 ? 'Confirm File Delete' : 'Confirm Multiple File Delete'}
      text={
        question &&
        (question.count === 1
          ? `Are you sure you want to delete '${question.name}'?`
          : `Are you sure you want to delete these ${question.count} items?`)
      }
      onAnswer={answerEmptyRecycleBin}
    />
  );
}

function RecycleBinView() {
  const { items, selectedId } = useRecycleBinView();

  if (!items.length) {
    return (
      <div className="folder-view recycle-bin-empty">
        <div className="explorer-empty">
          <div className="recycle-bin-empty-text">{appById('recycleBin').label} is empty.</div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="folder-view recycle-bin-view"
      onClick={(event) => {
        if (event.target === event.currentTarget) recycleBinView.set({ selectedId: null });
      }}
    >
      {items.map((item) => (
        <div
          key={item.id}
          className={`folder-item${selectedId === item.id ? ' selected' : ''}`}
          data-id={item.id}
          title={`${item.name}\nDeleted: ${new Date(item.deletedAt).toLocaleString()}`}
          onClick={() => recycleBinView.set({ selectedId: item.id })}
        >
          <div
            className={`icon-graphic folder-item-icon ${folderIconClass(item.type, item.originalPath)}`}
          ></div>
          <span className="icon-label">{item.name}</span>
          <span className="recycle-bin-origin">{originalLocation(item.originalPath)}</span>
        </div>
      ))}
    </div>
  );
}

function RecycleBinStatusLeft() {
  const { items } = useRecycleBinView();
  return <span className="status-left">{items.length} object(s)</span>;
}

// The bin is not a place in the file system and has no history: only the
// address drop list, which holds the bin itself, does anything.
function RecycleBinToolbar() {
  const { items } = useRecycleBinView();
  const label = appById('recycleBin').label;
  return (
    <FolderBands
      idPrefix="recycleBin"
      addressIcon={items.length > 0 ? 'address-icon-recyclebin-full' : 'address-icon-recyclebin'}
      addressText={label}
      addressEntries={[{ value: 'recycleBin', label }]}
      onAddressChoose={refreshRecycleBin}
    />
  );
}

WindoesApp.WindowManager.register('recycleBin', {
  template: {
    id: 'recycleBinWindow',
    app: 'recycleBin',
    iconFull: recycleBinFull,
    titlebarId: 'recycleBinTitlebar',
    minimizeBtnId: 'recycleBinMinBtn',
    maximizeBtn: true,
    closeBtnId: 'recycleBinCloseBtn',
    menubar: [
      {
        label: '&File',
        items: [
          {
            label: 'R&estore',
            onSelect: restoreSelectedItem,
            enabled: () => recycleBinView.get().selectedId !== null,
          },
          MENU_SEPARATOR,
          {
            label: 'Empty Recycle &Bin',
            onSelect: askToEmptyRecycleBin,
            enabled: () => recycleBinView.get().items.length > 0,
          },
          MENU_SEPARATOR,
          { label: '&Delete' },
          { label: 'P&roperties' },
          MENU_SEPARATOR,
          CLOSE_ITEM,
        ],
      },
      FOLDER_EDIT_MENU,
      folderViewMenu(refreshRecycleBin),
      FOLDER_HELP_MENU,
    ],
    toolbar: <RecycleBinToolbar />,
    view: (
      <>
        <RecycleBinView />
        <EmptyRecycleBinQuestion />
      </>
    ),
    statusBar: <RecycleBinStatusLeft />,
  },
  taskButton: { id: 'recycleBinTaskBtn', app: 'recycleBin', iconFull: recycleBinFull },
});

function openRecycleBin() {
  openWindowBoilerplate('recycleBin');
  recycleBinView.set({ selectedId: null });
  WindoesApp.state.dispatch({ type: 'EMPTY_BIN_QUESTION_HIDE' });
  refreshRecycleBin();
}

// Register on shared namespace
WindoesApp.open.myComputer = openMyComputer;
WindoesApp.open.notepad = openNotepad;
WindoesApp.open.recycleBin = openRecycleBin;

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    unsubscribeNotepadInteraction();
    unsubscribeRecycleBin();
  });
}
