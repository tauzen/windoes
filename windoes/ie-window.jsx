// ══════════════════════════════════════════════
// IE Window
// ══════════════════════════════════════════════
import { useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import WindoesApp from './app-state.js';
import { openWindowBoilerplate } from './launch-helpers.js';
import {
  isHtmlFilePath,
  normalizeBrowserUrl,
  vfsPathFromBrowserInput,
  windowsPathFromVfsPath,
} from './browser-url.mjs';
import { VirtualFS } from './virtual-fs.js';
import { once } from './once.mjs';
import { IE_TASK_LABEL_MAX_LEN, IE_TASK_LABEL_TRUNCATE_LEN } from './constants.js';
import { MENU_SEPARATOR } from './shell/PopupMenuItems.jsx';
import { usePopupMenu } from './shell/popup-menu.js';
import { CLOSE_ITEM, aboutItem } from './shell/WindowMenuBar.jsx';
import fontStylesUrl from './styles/fonts.css?url';

const FAVORITES = ['https://example.com', 'https://archive.org', 'https://wikipedia.org'];

// Title, status, and task-button label render reactively from the canonical
// `browser` slice instead of imperative `textContent` writes.
function IeTitleText() {
  return <>{WindoesApp.state.use((s) => s.browser.title)}</>;
}

function IeStatusText() {
  return <>{WindoesApp.state.use((s) => s.browser.status)}</>;
}

function IeTaskLabel() {
  return <>{WindoesApp.state.use((s) => s.browser.taskLabel)}</>;
}

// The brand box at the right end of the toolbar band: the still flag, waving
// while a page loads.
function IeBrandBox() {
  const loading = WindoesApp.state.use((s) => s.browser.loading);
  return (
    <div className={loading ? 'brand-box brand-box-loading' : 'brand-box'} aria-hidden="true" />
  );
}

// The pages this window has visited, newest first, each once. The blank start
// page is not a visited page.
function addressHistoryEntries(historyStack) {
  const entries = [];
  for (let i = historyStack.length - 1; i >= 0; i--) {
    const url = historyStack[i];
    if (url !== 'about:blank' && !entries.includes(url)) entries.push(url);
  }
  return entries;
}

function AddressHistoryList({ open, entries, onClose, onChoose, getAnchors }) {
  const listRef = usePopupMenu({
    open,
    x: open.left,
    y: open.top,
    onClose,
    getAnchors,
    focusFirst: open.viaKeyboard,
  });
  return (
    <div
      ref={listRef}
      className="ie-address-list"
      id="addressHistoryList"
      role="menu"
      aria-label="Address history"
      style={{ width: open.width }}
    >
      {entries.map((url) => (
        <button
          key={url}
          type="button"
          role="menuitem"
          className="ie-address-item"
          onClick={() => onChoose(url)}
        >
          {url}
        </button>
      ))}
    </div>
  );
}

// The Windows 98 address combo: page icon, the typed address, and a drop
// button that lists the pages this window has visited.
function IeAddressCombo() {
  const historyStack = WindoesApp.state.use((s) => s.browser.historyStack);
  const entries = useMemo(() => addressHistoryEntries(historyStack), [historyStack]);
  const [list, setList] = useState(null);
  const comboRef = useRef(null);
  const dropRef = useRef(null);

  function openList(viaKeyboard) {
    const rect = comboRef.current.getBoundingClientRect();
    setList({ left: rect.left, top: rect.bottom, width: rect.width, viaKeyboard });
  }

  function closeList() {
    setList(null);
  }

  function onDropClick() {
    if (list) closeList();
    else openList(false);
  }

  // F4 and Alt+Down open the list from the field, as in every 98 combo.
  function onInputKeyDown(event) {
    if (event.key === 'F4' || (event.altKey && event.key === 'ArrowDown')) {
      event.preventDefault();
      if (list) closeList();
      else openList(true);
    }
  }

  function choose(url) {
    closeList();
    navigate(url);
  }

  return (
    <div className="address-input-wrap ie-address-combo" ref={comboRef}>
      <span className="address-icon" aria-hidden="true"></span>
      <input
        id="addressInput"
        defaultValue="about:blank"
        aria-label="Address bar"
        aria-haspopup="menu"
        aria-expanded={list ? 'true' : 'false'}
        onKeyDown={onInputKeyDown}
      />
      <button
        ref={dropRef}
        type="button"
        className="ie-address-drop"
        id="addressDropBtn"
        tabIndex={-1}
        aria-label="Show address history"
        aria-expanded={list ? 'true' : 'false'}
        onClick={onDropClick}
      ></button>
      {list &&
        createPortal(
          <AddressHistoryList
            open={list}
            entries={entries}
            onClose={closeList}
            onChoose={choose}
            getAnchors={() => [dropRef.current]}
          />,
          document.body
        )}
    </div>
  );
}

// Register IE shell window with JSX-rendered chrome
const ieConfig = WindoesApp.WindowManager.register('ie', {
  template: {
    id: 'ieWindow',
    ariaLabel: 'Internet Explorer window',
    title: <IeTitleText />,
    app: 'internetExplorer',
    titleSpanId: 'windowTitle',
    titlebarId: 'titlebar',
    minimizeBtnId: 'minimizeBtn',
    maximizeBtnId: 'maximizeIeBtn',
    closeBtnId: 'closeWindowBtn',
    menubar: [
      {
        label: '&File',
        items: [
          { label: '&New' },
          { label: '&Open...' },
          { label: 'Save &As...' },
          MENU_SEPARATOR,
          { label: 'Page Set&up...' },
          { label: '&Print...' },
          MENU_SEPARATOR,
          { label: 'P&roperties' },
          { label: 'Wor&k Offline' },
          CLOSE_ITEM,
        ],
      },
      {
        label: '&Edit',
        items: [
          { label: 'Cu&t' },
          { label: '&Copy' },
          { label: '&Paste' },
          MENU_SEPARATOR,
          { label: 'Select &All' },
          MENU_SEPARATOR,
          { label: '&Find (on This Page)...' },
        ],
      },
      {
        label: '&View',
        items: [
          { label: '&Toolbars' },
          { label: 'Status &Bar' },
          MENU_SEPARATOR,
          { label: '&Back', onSelect: onBackClick, enabled: () => getHistory().historyIndex > 0 },
          {
            label: '&Forward',
            onSelect: onForwardClick,
            enabled: () => {
              const { historyStack, historyIndex } = getHistory();
              return historyIndex < historyStack.length - 1;
            },
          },
          { label: '&Home Page', onSelect: onHomeClick },
          MENU_SEPARATOR,
          { label: 'Sto&p', onSelect: onStopClick },
          { label: '&Refresh', onSelect: onRefreshClick },
          MENU_SEPARATOR,
          { label: 'Sour&ce' },
          { label: 'F&ull Screen' },
        ],
      },
      {
        label: 'F&avorites',
        items: [
          { label: '&Add to Favorites...' },
          { label: '&Organize Favorites...' },
          MENU_SEPARATOR,
          // A favorite is a shortcut: no access letter, as in 98; `&&` keeps a `&` in its URL.
          ...FAVORITES.map((url) => ({
            label: url.replaceAll('&', '&&'),
            onSelect: () => navigate(url),
          })),
        ],
      },
      {
        label: '&Tools',
        items: [
          { label: '&Mail and News' },
          { label: '&Synchronize...' },
          MENU_SEPARATOR,
          { label: 'Internet &Options...' },
        ],
      },
      {
        label: '&Help',
        items: [{ label: '&Contents and Index' }, MENU_SEPARATOR, aboutItem('Internet Explorer')],
      },
    ],
    toolbar: (
      <>
        <div className="toolbar-band">
          <div className="toolbar">
            <div className="toolbar-grip"></div>
            <button className="tb-btn" id="backBtn">
              <span className="tb-icon tb-icon-back"></span>Back
            </button>
            <button className="tb-btn" id="forwardBtn">
              <span className="tb-icon tb-icon-forward"></span>Forward
            </button>
            <button className="tb-btn" id="stopBtn">
              <span className="tb-icon tb-icon-stop"></span>Stop
            </button>
            <button className="tb-btn" id="refreshBtn">
              <span className="tb-icon tb-icon-refresh"></span>Refresh
            </button>
            <button className="tb-btn" id="homeBtn">
              <span className="tb-icon tb-icon-home"></span>Home
            </button>
            <div className="tb-sep"></div>
            <button className="tb-btn" id="searchBtn">
              <span className="tb-icon tb-icon-search"></span>Search
            </button>
            <button className="tb-btn" id="favoritesBtn">
              <span className="tb-icon tb-icon-favorites"></span>Favorites
            </button>
            <button className="tb-btn" id="historyBtn">
              <span className="tb-icon tb-icon-history"></span>History
            </button>
          </div>
          <IeBrandBox />
        </div>
        <div className="address-row">
          <div className="toolbar-grip"></div>
          <label htmlFor="addressInput">Address</label>
          <IeAddressCombo />
          <button className="go-btn" id="goBtn">
            <span className="ie-go-arrow" aria-hidden="true"></span>Go
          </button>
        </div>
      </>
    ),
    view: (
      <iframe
        id="browserFrame"
        title="Internet Explorer content"
        referrerPolicy="no-referrer"
        sandbox="allow-scripts"
      ></iframe>
    ),
    statusBar: (
      <>
        <span className="status-left" id="statusText">
          <IeStatusText />
        </span>
        <span className="ie-status-panel"></span>
        <span className="ie-status-panel"></span>
        <span className="status-right ie-status-zone">
          <span className="status-icon"></span>Internet
        </span>
      </>
    ),
  },
  taskButton: { id: 'taskButton', app: 'internetExplorer', label: <IeTaskLabel /> },
  setup: setupIEWindowListeners,
});

// Get references to elements within the generated window
const frame = ieConfig.el.querySelector('#browserFrame');
const addressInput = ieConfig.el.querySelector('#addressInput');

const homePage = 'https://example.com';

// Local VFS documents render via `srcdoc`, which would otherwise inherit the
// shell's origin, so they get an opaque origin (no allow-same-origin) to keep
// their scripts boxed in. Remote pages on another origin keep
// allow-same-origin so they can use their own storage; a page on the shell's
// own origin (or about:blank, which inherits it) gets the opaque sandbox too,
// because both flags on a same-origin document let it remove its sandbox.
const REMOTE_SANDBOX = 'allow-scripts allow-same-origin';
const LOCAL_SANDBOX = 'allow-scripts';

function sandboxForUrl(url) {
  let origin;
  try {
    origin = new URL(url).origin;
  } catch {
    return LOCAL_SANDBOX;
  }
  return origin === 'null' || origin === window.location.origin ? LOCAL_SANDBOX : REMOTE_SANDBOX;
}

const ieFs = new VirtualFS();
const ensureIeFs = once(() => ieFs.init());

function escapeHtml(text) {
  return String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function cannotDisplayPage(displayUrl) {
  const uiFont = escapeHtml(getComputedStyle(document.body).fontFamily).replace(/"/g, '&quot;');
  return [
    '<!doctype html><html><head><title>The page cannot be displayed</title>',
    `<link rel="stylesheet" href="${fontStylesUrl}"></head>`,
    `<body style="font-family: ${uiFont}; font-size: 11px; margin: 24px;">`,
    '<h2 style="font-size: 22px;">The page cannot be displayed</h2>',
    '<p>The page you are looking for is currently unavailable.</p>',
    '<hr style="border: 0; border-top: 1px solid #c0c0c0;">',
    `<p style="color: #808080;">Cannot find file: ${escapeHtml(displayUrl)}</p>`,
    '</body></html>',
  ].join('');
}

function plainTextPage(text) {
  const monoFont = escapeHtml(
    getComputedStyle(document.documentElement).getPropertyValue('--mono-font').trim()
  ).replace(/"/g, '&quot;');
  return [
    `<!doctype html><html><head><link rel="stylesheet" href="${fontStylesUrl}"></head><body>`,
    `<pre style="font-family: ${monoFont}; font-size: 11px; white-space: pre-wrap; margin: 8px;">`,
    `${escapeHtml(text)}</pre></body></html>`,
  ].join('');
}

// Browser history lives in the canonical store (`state.browser`), not in
// module-level variables. These helpers keep the call sites terse.
function getHistory() {
  return WindoesApp.state.get().browser;
}

function formatBrowserTitle(url) {
  return url + ' - Windoes Internet Explorer';
}

function setBrowserPage(finalUrl, pushHistory) {
  addressInput.value = finalUrl;
  const title = formatBrowserTitle(finalUrl);
  const shortTitle =
    title.length > IE_TASK_LABEL_MAX_LEN
      ? title.substring(0, IE_TASK_LABEL_TRUNCATE_LEN) + '...'
      : title;

  WindoesApp.state.dispatch({
    type: 'BROWSER_SET_PAGE',
    title,
    taskLabel: shortTitle,
    status: 'Opening page...',
  });

  if (pushHistory) {
    WindoesApp.state.dispatch({ type: 'BROWSER_NAVIGATE', url: finalUrl });
  }
}

function navigate(url, pushHistory = true) {
  const localPath = vfsPathFromBrowserInput(url);
  if (localPath) {
    navigateToLocalFile(localPath, pushHistory);
    return;
  }

  const finalUrl = normalizeBrowserUrl(url, homePage);
  WindoesApp.state.dispatch({ type: 'BUSY_CURSOR_SHOW' });

  frame.setAttribute('sandbox', sandboxForUrl(finalUrl));
  frame.removeAttribute('srcdoc');
  if (finalUrl === 'about:blank') {
    frame.src = '';
    frame.removeAttribute('src');
  } else {
    frame.src = finalUrl;
  }

  setBrowserPage(finalUrl, pushHistory);
}

// Local VFS documents: HTML renders as a page, anything else readable renders
// as plain text (like classic IE), and missing paths get the retro error page.
async function navigateToLocalFile(vfsPath, pushHistory = true) {
  const displayUrl = windowsPathFromVfsPath(vfsPath);
  WindoesApp.state.dispatch({ type: 'BUSY_CURSOR_SHOW' });
  setBrowserPage(displayUrl, pushHistory);

  let html;
  try {
    await ensureIeFs();
    const content = await ieFs.readFile(vfsPath);
    const text =
      typeof content === 'string'
        ? content
        : content instanceof Blob
          ? await content.text()
          : String(content);
    html = isHtmlFilePath(vfsPath) ? text : plainTextPage(text);
  } catch {
    html = cannotDisplayPage(displayUrl);
  }

  frame.setAttribute('sandbox', LOCAL_SANDBOX);
  frame.removeAttribute('src');
  frame.srcdoc = html;
}

function openInternetExplorer() {
  openWindowBoilerplate('ie');

  if (!frame.src || frame.src === 'about:blank' || frame.src === '') {
    if (getHistory().historyStack.length === 0) {
      navigate('about:blank');
    }
  }
}

function onGoClick() {
  navigate(addressInput.value);
}

function onAddressKeyDown(e) {
  if (e.key === 'Enter') navigate(addressInput.value);
}

function onHomeClick() {
  navigate(homePage);
}

// Refresh reloads through `navigate`, so the typed URL gets the same
// normalization and sandbox rule as Go; setting `frame.src` directly would keep
// the previous page's sandbox flags.
function onRefreshClick() {
  const url = addressInput.value;
  if (!url || url === 'about:blank') return;
  navigate(url, false);
  WindoesApp.state.dispatch({ type: 'BROWSER_SET_STATUS', status: 'Refreshing...' });
}

function onStopClick() {
  try {
    frame.contentWindow?.stop?.();
  } catch {
    // Ignore cross-origin stop errors.
  }
  WindoesApp.state.dispatch({ type: 'BROWSER_LOAD_END', status: 'Stopped' });
}

function onSearchClick() {
  navigate('https://www.google.com');
}

function onFavoritesClick() {
  WindoesApp.state.dispatch({
    type: 'MESSAGE_BOX_SHOW',
    title: 'Favorites',
    text: `Favorites\n\n${FAVORITES.map((url) => `• ${url}`).join('\n')}`,
    icon: 'info',
  });
}

function onHistoryClick() {
  const { historyStack, historyIndex } = getHistory();
  if (historyStack.length === 0) {
    WindoesApp.state.dispatch({
      type: 'MESSAGE_BOX_SHOW',
      title: 'History',
      text: 'History is empty.',
      icon: 'info',
    });
  } else {
    WindoesApp.state.dispatch({
      type: 'MESSAGE_BOX_SHOW',
      title: 'History',
      text:
        'History\n\n' +
        historyStack.map((u, i) => (i === historyIndex ? '▶ ' : '  ') + u).join('\n'),
      icon: 'info',
    });
  }
}

function onBackClick() {
  const { historyStack, historyIndex } = getHistory();
  if (historyIndex > 0) {
    const targetUrl = historyStack[historyIndex - 1];
    WindoesApp.state.dispatch({ type: 'BROWSER_BACK' });
    navigate(targetUrl, false);
  }
}

function onForwardClick() {
  const { historyStack, historyIndex } = getHistory();
  if (historyIndex < historyStack.length - 1) {
    const targetUrl = historyStack[historyIndex + 1];
    WindoesApp.state.dispatch({ type: 'BROWSER_FORWARD' });
    navigate(targetUrl, false);
  }
}

function onFrameLoad() {
  WindoesApp.state.dispatch({ type: 'BROWSER_LOAD_END', status: 'Done' });
  WindoesApp.state.dispatch({ type: 'BUSY_CURSOR_HIDE' });
}

const goBtn = ieConfig.el.querySelector('#goBtn');
const homeBtn = ieConfig.el.querySelector('#homeBtn');
const refreshBtn = ieConfig.el.querySelector('#refreshBtn');
const stopBtn = ieConfig.el.querySelector('#stopBtn');
const searchBtn = ieConfig.el.querySelector('#searchBtn');
const favoritesBtn = ieConfig.el.querySelector('#favoritesBtn');
const historyBtn = ieConfig.el.querySelector('#historyBtn');
const backBtn = ieConfig.el.querySelector('#backBtn');
const forwardBtn = ieConfig.el.querySelector('#forwardBtn');

function setupIEWindowListeners() {
  goBtn.addEventListener('click', onGoClick);
  addressInput.addEventListener('keydown', onAddressKeyDown);
  homeBtn.addEventListener('click', onHomeClick);
  refreshBtn.addEventListener('click', onRefreshClick);
  stopBtn.addEventListener('click', onStopClick);
  searchBtn.addEventListener('click', onSearchClick);
  favoritesBtn.addEventListener('click', onFavoritesClick);
  historyBtn.addEventListener('click', onHistoryClick);
  backBtn.addEventListener('click', onBackClick);
  forwardBtn.addEventListener('click', onForwardClick);
  frame.addEventListener('load', onFrameLoad);

  return cleanupIEWindowListeners;
}

function cleanupIEWindowListeners() {
  goBtn.removeEventListener('click', onGoClick);
  addressInput.removeEventListener('keydown', onAddressKeyDown);
  homeBtn.removeEventListener('click', onHomeClick);
  refreshBtn.removeEventListener('click', onRefreshClick);
  stopBtn.removeEventListener('click', onStopClick);
  searchBtn.removeEventListener('click', onSearchClick);
  favoritesBtn.removeEventListener('click', onFavoritesClick);
  historyBtn.removeEventListener('click', onHistoryClick);
  backBtn.removeEventListener('click', onBackClick);
  forwardBtn.removeEventListener('click', onForwardClick);
  frame.removeEventListener('load', onFrameLoad);
  WindoesApp.state.dispatch({ type: 'BUSY_CURSOR_HIDE' });
}

// Open a VFS file (typically .html) as a page in Internet Explorer.
function openHtmlFile(options = {}) {
  const { filePath = '' } = options;
  openWindowBoilerplate('ie');
  if (filePath) {
    navigate(windowsPathFromVfsPath(filePath));
  }
}

// Register on shared namespace
WindoesApp.open.internetExplorer = openInternetExplorer;
WindoesApp.open.htmlFile = openHtmlFile;
WindoesApp.browser.navigate = navigate;
