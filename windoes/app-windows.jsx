// ══════════════════════════════════════════════
// App Window (experiment apps)
// ══════════════════════════════════════════════
// Every app frame is sandboxed without `allow-same-origin`, so the app runs in
// an opaque origin: it cannot read the shell's DOM or storage, or call into
// `WindoesApp`. It reaches the shell only through messages that pass
// `appFrameOfMessage` (sender frame identity, origin "null").
import WindoesApp from './app-state.js';
import { appById } from './apps.js';
import { makeDraggable } from './dragging.js';
import { closeStartMenuBoilerplate, openWindowBoilerplate } from './launch-helpers.js';
import { VirtualFS, normalizePath } from './virtual-fs.js';
import { once } from './once.mjs';
import { MENU_SEPARATOR } from './shell/PopupMenuItems.jsx';
import { CLOSE_ITEM, aboutItem } from './shell/WindowMenuBar.jsx';

// App-window title and status render reactively from the canonical `app`
// slice instead of imperative `textContent` writes.
function AppTitleText() {
  return <>{WindoesApp.state.use((s) => s.app.title)}</>;
}

function AppStatusText() {
  return <>{WindoesApp.state.use((s) => s.app.status)}</>;
}

// Paint's window title and task-button label track the opened file name. The
// titlebar re-renders on focus/blur, so the title must come from state rather
// than imperative DOM writes (which a re-render would discard).
function PaintTitleText() {
  return <>{WindoesApp.state.use((s) => s.paint.title)}</>;
}

const appConfig = WindoesApp.WindowManager.register('app', {
  template: {
    id: 'appWindow',
    className: 'app-window',
    ariaLabel: 'Application window',
    title: <AppTitleText />,
    app: (s) => s.app.appId,
    titleSpanId: 'appWindowTitle',
    titlebarId: 'appTitlebar',
    minimizeBtnId: 'appMinimizeBtn',
    maximizeBtn: true,
    closeBtnId: 'appCloseBtn',
    menubar: [
      { label: '&File', items: [CLOSE_ITEM] },
      { label: '&View', items: [{ label: 'Status &Bar' }, { label: '&Refresh' }] },
      {
        label: '&Help',
        items: [{ label: '&Help Topics' }, MENU_SEPARATOR, aboutItem('Windoes')],
      },
    ],
    view: (
      <iframe
        id="appFrame"
        title="Application content"
        referrerPolicy="no-referrer"
        sandbox="allow-scripts"
        allow="autoplay"
      ></iframe>
    ),
    statusBar: (
      <span className="status-left" id="appStatusText">
        <AppStatusText />
      </span>
    ),
  },
  taskButton: {
    id: 'appTaskButton',
    app: (s) => s.app.appId,
    label: (s) => s.app.title,
    labelId: 'appTaskLabel',
  },
  iframeId: 'appFrame',
  setup: setupAppWindowListeners,
});

const appFrame = appConfig.el.querySelector('#appFrame');

function setupAppWindowListeners() {
  const releaseMessageListener = retainAppMessageListener();
  appFrame.addEventListener('load', onAppFrameLoad);

  return () => {
    appFrame.removeEventListener('load', onAppFrameLoad);
    releaseMessageListener();
  };
}

// Open an embedded-page app (an `apps.js` entry with `page`) in the shared
// application window.
function openApp(appId) {
  const { label: title, page: url } = appById(appId);
  WindoesApp.state.dispatch({ type: 'APP_SET_PAGE', appId, title, status: 'Opening...' });
  // Set dynamic iframe src before opening
  WindoesApp.WindowManager.get('app').iframeSrc = url;
  appFrame.src = url;
  openWindowBoilerplate('app');
  WindoesApp.state.dispatch({ type: 'BUSY_CURSOR_SHOW' });
}

function onAppFrameLoad() {
  WindoesApp.state.dispatch({ type: 'APP_SET_STATUS', status: 'Done' });
  WindoesApp.state.dispatch({ type: 'BUSY_CURSOR_HIDE' });
}

// ══════════════════════════════════════════════
// Winamp Window
// ══════════════════════════════════════════════
const winampConfig = WindoesApp.WindowManager.register('winamp', {
  template: {
    id: 'winampWindow',
    app: 'winamp',
    view: (
      <>
        <div>
          <div className="headless-drag-handle"></div>
        </div>
        <iframe
          id="winampFrame"
          title={appById('winamp').label}
          referrerPolicy="no-referrer"
          sandbox="allow-scripts"
          allow="autoplay"
        ></iframe>
      </>
    ),
  },
  taskButton: { id: 'winampTaskBtn', app: 'winamp' },
  iframeId: 'winampFrame',
  iframeSrc: './applications/winamp-player/index.html',
  headless: true,
  draggable: false,
  setup(config) {
    const releaseMessageListener = retainAppMessageListener();
    const handle = config.el.querySelector('.headless-drag-handle');
    const disposeDrag = makeDraggable(handle, config.el);

    return () => {
      if (typeof disposeDrag === 'function') disposeDrag();
      releaseMessageListener();
    };
  },
});

function openWinamp() {
  openWindowBoilerplate('winamp');
}

// ══════════════════════════════════════════════
// Minesweeper Window
// ══════════════════════════════════════════════
const minesweeperConfig = WindoesApp.WindowManager.register('minesweeper', {
  template: {
    id: 'minesweeperWindow',
    app: 'minesweeper',
    titlebarId: 'minesweeperTitlebar',
    minimizeBtnId: 'minesweeperMinBtn',
    closeBtnId: 'minesweeperCloseBtn',
    view: (
      <iframe
        id="minesweeperFrame"
        title={appById('minesweeper').label}
        referrerPolicy="no-referrer"
        sandbox="allow-scripts"
      ></iframe>
    ),
    resizable: false,
  },
  taskButton: { id: 'minesweeperTaskBtn', app: 'minesweeper' },
  iframeId: 'minesweeperFrame',
  iframeSrc: './applications/minesweeper/index.html',
  setup: retainAppMessageListener,
});

function openMinesweeper() {
  openWindowBoilerplate('minesweeper');
}

// ══════════════════════════════════════════════
// Solitaire Window
// ══════════════════════════════════════════════
const solitaireConfig = WindoesApp.WindowManager.register('solitaire', {
  template: {
    id: 'solitaireWindow',
    app: 'solitaire',
    titlebarId: 'solitaireTitlebar',
    minimizeBtnId: 'solitaireMinBtn',
    closeBtnId: 'solitaireCloseBtn',
    view: (
      <iframe
        id="solitaireFrame"
        title={appById('solitaire').label}
        referrerPolicy="no-referrer"
        sandbox="allow-scripts"
      ></iframe>
    ),
    resizable: false,
  },
  taskButton: { id: 'solitaireTaskBtn', app: 'solitaire' },
  iframeId: 'solitaireFrame',
  iframeSrc: './applications/solitaire/index.html',
  setup: retainAppMessageListener,
});

function openSolitaire() {
  openWindowBoilerplate('solitaire');
}

// ══════════════════════════════════════════════
// Minecraft Window
// ══════════════════════════════════════════════
// The Minecraft iframe sizes itself to whatever the window provides (its
// canvas resyncs every frame), so the window stays resizable and maximizable.
const minecraftConfig = WindoesApp.WindowManager.register('minecraft', {
  template: {
    id: 'minecraftWindow',
    app: 'minecraft',
    titlebarId: 'minecraftTitlebar',
    minimizeBtnId: 'minecraftMinBtn',
    maximizeBtn: true,
    closeBtnId: 'minecraftCloseBtn',
    view: (
      <iframe
        id="minecraftFrame"
        title={appById('minecraft').label}
        referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-pointer-lock"
      ></iframe>
    ),
  },
  taskButton: { id: 'minecraftTaskBtn', app: 'minecraft' },
  iframeId: 'minecraftFrame',
  iframeSrc: './applications/minecraft/index.html',
});

function openMinecraft() {
  openWindowBoilerplate('minecraft');
}

// ══════════════════════════════════════════════
// VirtualBoks Window
// ══════════════════════════════════════════════
// The guest console is whatever size the guest picks, so the window stays
// resizable and maximizable and VirtualBoks scrolls its own console pane.
// `allow-downloads` is what lets the Screenshot button hand over a PNG, and
// `allow-forms` lets the New/Settings dialog submit (its handler stays in the
// frame; the opaque origin keeps the submission away from the shell).
const virtualboksConfig = WindoesApp.WindowManager.register('virtualboks', {
  template: {
    id: 'virtualboksWindow',
    app: 'virtualboks',
    titlebarId: 'virtualboksTitlebar',
    minimizeBtnId: 'virtualboksMinBtn',
    maximizeBtn: true,
    closeBtnId: 'virtualboksCloseBtn',
    view: (
      <iframe
        id="virtualboksFrame"
        title={appById('virtualboks').label}
        referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-downloads allow-forms"
      ></iframe>
    ),
  },
  taskButton: { id: 'virtualboksTaskBtn', app: 'virtualboks' },
  iframeId: 'virtualboksFrame',
  iframeSrc: './applications/virtualboks/index.html',
  setup: retainAppMessageListener,
});

function openVirtualBoks() {
  openWindowBoilerplate('virtualboks');
}

// ══════════════════════════════════════════════
// Paint Window
// ══════════════════════════════════════════════
const paintConfig = WindoesApp.WindowManager.register('paint', {
  template: {
    id: 'paintWindow',
    ariaLabel: appById('paint').label,
    title: <PaintTitleText />,
    app: 'paint',
    titleSpanId: 'paintWindowTitle',
    titlebarId: 'paintTitlebar',
    minimizeBtnId: 'paintMinBtn',
    closeBtnId: 'paintCloseBtn',
    view: (
      <iframe
        id="paintFrame"
        title={appById('paint').label}
        referrerPolicy="no-referrer"
        sandbox="allow-scripts allow-downloads allow-modals"
      ></iframe>
    ),
  },
  taskButton: {
    id: 'paintTaskBtn',
    app: 'paint',
    label: (s) => s.paint.title,
    labelId: 'paintTaskLabel',
  },
  iframeId: 'paintFrame',
  iframeSrc: './applications/paint/index.html',
  setup: retainAppMessageListener,
  onClose: () => paintFileGrants.clear(),
});

function buildPaintSrc(filePath = '') {
  const base = './applications/paint/index.html';
  if (!filePath) return base;

  const params = new URLSearchParams({ filePath });
  return `${base}?${params.toString()}`;
}

function openPaint(options = {}) {
  const { filePath = '' } = options;
  const config = WindoesApp.WindowManager.get('paint');
  const nextSrc = buildPaintSrc(filePath);
  config.iframeSrc = nextSrc;

  // A new Paint document starts a new session: it may reach only the file it
  // was opened with (picked in Explorer) until the user chooses another.
  paintFileGrants.clear();
  if (filePath) grantPaintFile(filePath, 'open');

  const isAlreadyOpen = !!WindoesApp.state.get().windows?.byId?.paint?.open;
  if (isAlreadyOpen && config.iframe) {
    config.iframe.src = nextSrc;
    WindoesApp.WindowManager.bringToFront('paint');
    closeStartMenuBoilerplate();
    return;
  }

  openWindowBoilerplate('paint');
}

// Padding plus border of an element on each axis, from its computed style.
function boxInsets(el) {
  const style = getComputedStyle(el);
  const px = (prop) => parseFloat(style[prop]) || 0;
  return {
    x: px('paddingLeft') + px('paddingRight') + px('borderLeftWidth') + px('borderRightWidth'),
    y: px('paddingTop') + px('paddingBottom') + px('borderTopWidth') + px('borderBottomWidth'),
  };
}

// Sets the window's preferred size so its `.view` content box, which the
// iframe fills, is the size the app reported. The shared .window rule caps
// the box to the work area.
function resizeWindowFromIframe(config, width, height) {
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return;
  }

  const windowInsets = boxInsets(config.el);
  const viewInsets = boxInsets(config.el.querySelector('.view'));
  const titlebarHeight = config.el.querySelector('.titlebar')?.offsetHeight || 0;
  setPreferredSize(
    config.el,
    width + windowInsets.x + viewInsets.x,
    height + titlebarHeight + windowInsets.y + viewInsets.y
  );
}

// The app reported a fixed content size: the window takes that size and,
// where the work area is too small beside its preferred left, moves rather
// than shrinks.
function setPreferredSize(el, width, height) {
  el.style.setProperty('--window-width', width + 'px');
  el.style.setProperty('--window-height', height + 'px');
  el.style.setProperty('--window-shrink-width', width + 'px');
  el.style.setProperty('--window-shrink-height', height + 'px');
}

const winampFrame = winampConfig.el.querySelector('#winampFrame');
const minesweeperFrame = minesweeperConfig.el.querySelector('#minesweeperFrame');
const solitaireFrame = solitaireConfig.el.querySelector('#solitaireFrame');
const paintFrame = paintConfig.el.querySelector('#paintFrame');
const virtualboksFrame = virtualboksConfig.el.querySelector('#virtualboksFrame');
const paintFs = new VirtualFS();

// Paint may load or save only files the user picked for the current Paint
// session, so code in the Paint frame cannot reach the rest of the VFS.
// Normalized path -> true when the path may be loaded (picked to open), false
// when it may only be saved (picked as a Save As target). Any grant allows a
// save, so re-saving an opened file works.
const paintFileGrants = new Map();

function paintGrantKey(path) {
  const trimmed = String(path || '').trim();
  if (!trimmed) throw new Error('A file path is required.');
  return normalizePath(trimmed);
}

function grantPaintFile(path, mode) {
  const key = paintGrantKey(path);
  paintFileGrants.set(key, mode === 'open' || paintFileGrants.get(key) === true);
}

function requirePaintGrant(path, mode) {
  const key = paintGrantKey(path);
  const canLoad = paintFileGrants.get(key);
  if (canLoad === undefined || (mode === 'open' && !canLoad)) {
    throw new Error(
      mode === 'open'
        ? 'Paint can only open a file chosen in the Open dialog.'
        : 'Paint can only save to a file chosen in the Open or Save As dialog.'
    );
  }
  return key;
}

function isPaintFrameSource(source) {
  return !!source && paintFrame?.contentWindow === source;
}

async function ensureDir(path) {
  if (!(await paintFs.exists(path))) {
    await paintFs.mkdir(path);
  }
}

const ensurePaintFs = once(async () => {
  await paintFs.init();
  await ensureDir('/C:');
  await ensureDir('/C:/My Documents');
});

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error || new Error('Unable to read blob.'));
    reader.readAsDataURL(blob);
  });
}

// The frames of the apps the shell loads. Each one posts `windoes-activity`
// (`public/applications/shared/activity.js`); all but Minecraft also use the
// bridge below. Internet Explorer's frame is not here: it shows web pages.
const appFrames = [
  appFrame,
  winampFrame,
  minesweeperFrame,
  solitaireFrame,
  minecraftConfig.el.querySelector('#minecraftFrame'),
  paintFrame,
  virtualboksFrame,
];

/**
 * The app frame that sent `event`, or null when an app frame did not send it.
 * This is the one rule for a message from an app: the shell's message
 * listeners (the bridge below and the screensaver) trust nothing else.
 *
 * The sender is identified by its window (`event.source`), never by the
 * payload. App frames are sandboxed without `allow-same-origin`, so their
 * messages carry origin "null"; anything else did not come from a sandboxed
 * app document.
 *
 * Invariant: trust follows the frame, not the document. Any document loaded in
 * an app frame inherits that app's bridge rights (its storage key, Paint
 * grants, Winamp track fetch), so an app document must never navigate to
 * foreign content: no outbound links, redirects or `location` assignments.
 *
 * @param {MessageEvent} event
 * @returns {HTMLIFrameElement | null}
 */
export function appFrameOfMessage(event) {
  if (event.origin !== 'null' || !event.source) return null;
  return appFrames.find((iframe) => iframe?.contentWindow === event.source) || null;
}

// Replies go to the sender window that `appFrameOfMessage` verified. Its
// origin is opaque and postMessage cannot target "null", so the target is '*'.
function replyToApp(e, message, transfer = []) {
  e.source?.postMessage(message, { targetOrigin: '*', transfer });
}

function errorResult(error) {
  return { ok: false, error: error?.message || String(error) };
}

// Apps that keep saved state cannot use storage in an opaque origin, so the
// shell keeps it for them. Each app owns one key in the shell's localStorage:
// the key it used before it was sandboxed, so existing saved state carries
// over. The app is the one the shell loaded into the sending frame; a request
// must name that app's key and reaches no other.
const APP_STORAGE_KEYS = {
  'ascii-runner': 'asciiRunnerHighScore',
  minesweeper: 'ms_best',
  virtualboks: 'virtualboks.machines.v1',
};

function storageKeyForFrame(iframe) {
  let url;
  try {
    url = new URL(iframe.src);
  } catch {
    return null;
  }
  if (url.origin !== window.location.origin) return null;
  const app = /\/applications\/([^/]+)\/[^/]*$/.exec(url.pathname)?.[1];
  return app && Object.hasOwn(APP_STORAGE_KEYS, app) ? APP_STORAGE_KEYS[app] : null;
}

function handleAppStorage(e, iframe) {
  const { type, requestId, key, value } = e.data;
  let result;
  try {
    const ownKey = storageKeyForFrame(iframe);
    if (!ownKey || key !== ownKey) {
      throw new Error('This app has no saved state under that key.');
    }
    if (type === 'app-storage-load') {
      result = { ok: true, value: localStorage.getItem(ownKey) };
    } else {
      if (typeof value !== 'string') throw new Error('Saved state must be a string.');
      localStorage.setItem(ownKey, value);
      result = { ok: true };
    }
  } catch (error) {
    result = errorResult(error);
  }
  replyToApp(e, { type: `${type}-result`, requestId, ...result });
}

// The remote-track Worker accepts requests only from the shell's origin, so
// the shell signs and downloads a track for the Winamp frame and hands over
// the bytes. Only keys in the shell's own copy of the manifest are fetched,
// so the frame cannot use the shell to fetch arbitrary URLs.
const loadWinampManifest = once(async () => {
  const res = await fetch('./applications/winamp-player/tracks.json', { cache: 'no-store' });
  if (!res.ok) throw new Error(`tracks.json request failed: ${res.status}`);
  return res.json();
});

async function fetchWinampTrack(key) {
  const manifest = await loadWinampManifest();
  const endpoint = String(manifest?.signEndpoint || '').replace(/\/+$/, '');
  const listed =
    Array.isArray(manifest?.tracks) && manifest.tracks.some((track) => track?.key === key);
  if (!endpoint || !key || !listed) throw new Error('Unknown track.');

  const signRes = await fetch(`${endpoint}/sign?key=${encodeURIComponent(key)}`, {
    credentials: 'omit',
  });
  if (!signRes.ok) throw new Error(`sign request failed: ${signRes.status}`);
  const { url } = await signRes.json();
  const trackRes = await fetch(url, { credentials: 'omit' });
  if (!trackRes.ok) throw new Error(`track request failed: ${trackRes.status}`);
  return {
    buffer: await trackRes.arrayBuffer(),
    mimeType: trackRes.headers.get('Content-Type') || 'audio/mpeg',
  };
}

function handleWinampTrackFetch(e) {
  const requestId = e.data.requestId;
  const type = 'winamp-track-fetch-result';
  fetchWinampTrack(e.data.key).then(
    ({ buffer, mimeType }) =>
      replyToApp(e, { type, requestId, ok: true, buffer, mimeType }, [buffer]),
    (error) => replyToApp(e, { type, requestId, ...errorResult(error) })
  );
}

function onAppMessage(e) {
  const iframe = appFrameOfMessage(e);
  if (!iframe || !e.data) return;

  // Which app sent the message decides which actions it may take: an app acts
  // only on its own window, storage, files and fetches.
  if (e.data.type === 'app-storage-load' || e.data.type === 'app-storage-save') {
    handleAppStorage(e, iframe);
  }
  if (e.data.type === 'winamp-track-fetch' && iframe === winampFrame) {
    handleWinampTrackFetch(e);
  }
  // Winamp draws its own title-bar buttons; its minimize and close buttons
  // ask the shell to act on the Winamp window.
  if (e.data.type === 'winamp-minimize' && iframe === winampFrame) {
    WindoesApp.WindowManager.minimize('winamp');
  }
  if (e.data.type === 'winamp-close' && iframe === winampFrame) {
    WindoesApp.WindowManager.close('winamp');
  }
  if (
    e.data.type === 'winamp-resize' &&
    iframe === winampFrame &&
    e.data.width > 0 &&
    e.data.height > 0
  ) {
    setPreferredSize(winampConfig.el, e.data.width, e.data.height);
  }
  if (e.data.type === 'minesweeper-resize' && iframe === minesweeperFrame) {
    resizeWindowFromIframe(minesweeperConfig, e.data.width, e.data.height);
  }
  if (e.data.type === 'solitaire-resize' && iframe === solitaireFrame) {
    resizeWindowFromIframe(solitaireConfig, e.data.width, e.data.height);
  }
  if (e.data.type === 'paint-close' && iframe === paintFrame) {
    WindoesApp.WindowManager.close('paint');
  }
  if (e.data.type === 'paint-title' && iframe === paintFrame) {
    const title =
      typeof e.data.title === 'string' && e.data.title ? e.data.title : 'untitled - Paint';
    WindoesApp.state.dispatch({ type: 'PAINT_SET_TITLE', title });
  }
  if (e.data.type === 'paint-vfs-save' && isPaintFrameSource(e.source)) {
    const requestId = e.data.requestId;
    Promise.resolve()
      .then(async () => {
        const path = requirePaintGrant(e.data.path, 'save');
        await ensurePaintFs();
        const dataUrl = String(e.data.dataUrl || '');
        if (!dataUrl.startsWith('data:image/png;base64,')) {
          throw new Error('Paint only supports PNG data.');
        }
        const blob = await fetch(dataUrl).then((r) => r.blob());
        await paintFs.writeFile(path, blob);
        return { ok: true, path };
      })
      .catch(errorResult)
      .then((result) => {
        replyToApp(e, { type: 'paint-vfs-save-result', requestId, ...result });
      });
  }
  if (e.data.type === 'paint-request-file-path' && isPaintFrameSource(e.source)) {
    const requestId = e.data.requestId;
    Promise.resolve()
      .then(async () => {
        const openChooser = WindoesApp.fileChooser && WindoesApp.fileChooser.open;
        if (typeof openChooser !== 'function') {
          throw new Error('File chooser is not available.');
        }
        const mode = e.data.mode === 'open' ? 'open' : 'save';
        const path = await openChooser({
          mode,
          title: e.data.title || (mode === 'open' ? 'Open' : 'Save As'),
          confirmLabel: e.data.confirmLabel || (mode === 'open' ? 'Open' : 'Save'),
          startPath: e.data.defaultPath || '/C:/My Documents/untitled.png',
          extensions: ['.png'],
          defaultExtension: '.png',
          allowCreateFolder: mode !== 'open',
        });
        if (path) grantPaintFile(path, mode);
        return { ok: true, path: path || null };
      })
      .catch(errorResult)
      .then((result) => {
        replyToApp(e, { type: 'paint-request-file-path-result', requestId, ...result });
      });
  }
  if (e.data.type === 'paint-vfs-load' && isPaintFrameSource(e.source)) {
    const requestId = e.data.requestId;
    Promise.resolve()
      .then(async () => {
        const path = requirePaintGrant(e.data.path, 'open');
        await ensurePaintFs();
        const content = await paintFs.readFile(path);
        if (!(content instanceof Blob)) {
          throw new Error('Selected file is not an image blob.');
        }
        const dataUrl = await blobToDataUrl(content);
        return { ok: true, path, dataUrl };
      })
      .catch(errorResult)
      .then((result) => {
        replyToApp(e, { type: 'paint-vfs-load-result', requestId, ...result });
      });
  }
}

let appMessageListenerRefs = 0;

function retainAppMessageListener() {
  if (appMessageListenerRefs === 0) {
    window.addEventListener('message', onAppMessage);
  }
  appMessageListenerRefs += 1;

  return () => {
    appMessageListenerRefs = Math.max(0, appMessageListenerRefs - 1);
    if (appMessageListenerRefs === 0) {
      window.removeEventListener('message', onAppMessage);
    }
  };
}

// Register on shared namespace
WindoesApp.open.app = openApp;
WindoesApp.open.winamp = openWinamp;
WindoesApp.open.minesweeper = openMinesweeper;
WindoesApp.open.solitaire = openSolitaire;
WindoesApp.open.minecraft = openMinecraft;
WindoesApp.open.paint = openPaint;
WindoesApp.open.virtualboks = openVirtualBoks;

if (import.meta.hot) {
  import.meta.hot.dispose(() => {
    appMessageListenerRefs = 0;
    window.removeEventListener('message', onAppMessage);
  });
}
