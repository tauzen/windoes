// ══════════════════════════════════════════════
// IE Window
// ══════════════════════════════════════════════
import { useEffect, useMemo, useRef, useState } from 'react';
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
import { MENU_SEPARATOR } from './shell/PopupMenuItems.jsx';
import { useMenuDismiss, usePopupMenu } from './shell/popup-menu.js';
import { TextField } from './shell/TextField.jsx';
import { CLOSE_ITEM, aboutItem } from './shell/WindowMenuBar.jsx';
import fontStylesUrl from './styles/fonts.css?url';
import { FAVORITES, HOME_PAGE, SEARCH_PAGE } from './favorites.js';

// Title, status, and task-button label render reactively from the canonical
// `browser` slice instead of imperative `textContent` writes.
function IeTitleText() {
  return <>{WindoesApp.state.use((s) => s.browser.title)}</>;
}

function IeStatusText() {
  return <>{WindoesApp.state.use((s) => s.browser.status)}</>;
}

// The task button cuts the title with a CSS ellipsis; the tooltip keeps the
// full title.
function IeTaskLabel() {
  const label = WindoesApp.state.use((s) => s.browser.taskLabel);
  return <span title={label}>{label}</span>;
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

// The scheme an address may be typed without: `http://`, `file:///`, `about:`.
// Two letters at least, so a drive letter such as `C:` is not a scheme.
const ADDRESS_SCHEME = /^[a-z][a-z0-9+.-]+:(\/\/\/?)?/i;

// The visited pages that start with what the user typed, with or without the
// scheme, in the history list's order.
function addressMatches(entries, typed) {
  const text = typed.toLowerCase();
  if (!text) return [];
  return entries.filter((url) => {
    const lower = url.toLowerCase();
    return lower.startsWith(text) || lower.replace(ADDRESS_SCHEME, '').startsWith(text);
  });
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

// The AutoComplete list of Internet Explorer 5: it drops under the combo while
// the user types and lists the visited pages that start with the typed text.
// Focus stays in the field; the field's keys move the highlight.
function AddressSuggestList({ open, onChoose, listRef }) {
  useEffect(() => {
    listRef.current?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: 'nearest' });
  }, [listRef, open.index]);
  return (
    <div
      ref={listRef}
      className="ie-address-list"
      id="addressSuggestList"
      role="listbox"
      aria-label="AutoComplete"
      style={{ left: open.left, top: open.top, width: open.width }}
    >
      {open.matches.map((url, i) => (
        <button
          key={url}
          type="button"
          role="option"
          tabIndex={-1}
          id={`addressSuggest${i}`}
          className="ie-address-item"
          aria-selected={i === open.index}
          onMouseDown={(event) => event.preventDefault()}
          onClick={() => onChoose(url)}
        >
          {url}
        </button>
      ))}
    </div>
  );
}

// The Windows 98 address combo: page icon, the typed address, and a drop
// button that lists the pages this window has visited. Typing drops the
// AutoComplete list of the visited pages that start with the typed text.
function IeAddressCombo() {
  const historyStack = WindoesApp.state.use((s) => s.browser.historyStack);
  const entries = useMemo(() => addressHistoryEntries(historyStack), [historyStack]);
  const [list, setList] = useState(null);
  const comboRef = useRef(null);
  const dropRef = useRef(null);
  const inputRef = useRef(null);
  const suggestRef = useRef(null);
  // The AutoComplete list: the typed text, its matches, the highlighted row
  // (-1 for none) and the place under the combo.
  const [suggest, setSuggest] = useState(null);

  function closeSuggest() {
    setSuggest(null);
  }

  useMenuDismiss({
    open: suggest,
    getInside: () => [comboRef.current, suggestRef.current],
    onClose: closeSuggest,
  });

  function onInput(event) {
    const typed = event.target.value;
    const matches = addressMatches(entries, typed);
    if (matches.length === 0) {
      closeSuggest();
      return;
    }
    closeList();
    const rect = comboRef.current.getBoundingClientRect();
    setSuggest({ typed, matches, index: -1, left: rect.left, top: rect.bottom, width: rect.width });
  }

  // Up and Down move the highlight and put its address in the field; past
  // either end the field gets the typed text back, as in Internet Explorer 5.
  function moveSuggest(step) {
    const count = suggest.matches.length;
    const index = ((suggest.index + 1 + step + count + 1) % (count + 1)) - 1;
    inputRef.current.value = index < 0 ? suggest.typed : suggest.matches[index];
    setSuggest({ ...suggest, index });
  }

  function openList(viaKeyboard) {
    closeSuggest();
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
  // Enter opens the address in the field (the window's own key handler).
  function onInputKeyDown(event) {
    if (event.key === 'F4' || (event.altKey && event.key === 'ArrowDown')) {
      event.preventDefault();
      if (list) closeList();
      else openList(true);
      return;
    }
    if (!suggest) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      moveSuggest(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter' || event.key === 'Escape') {
      if (event.key === 'Escape') event.preventDefault();
      closeSuggest();
    }
  }

  function choose(url) {
    closeList();
    closeSuggest();
    navigate(url);
  }

  return (
    <div className="address-input-wrap ie-address-combo" ref={comboRef}>
      <span className="address-icon" aria-hidden="true"></span>
      <TextField
        ref={inputRef}
        id="addressInput"
        defaultValue="about:blank"
        aria-label="Address bar"
        aria-haspopup="menu"
        aria-expanded={list || suggest ? 'true' : 'false'}
        aria-autocomplete="list"
        aria-controls={suggest ? 'addressSuggestList' : undefined}
        aria-activedescendant={
          suggest && suggest.index >= 0 ? `addressSuggest${suggest.index}` : undefined
        }
        onInput={onInput}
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
      {suggest &&
        createPortal(
          <AddressSuggestList open={suggest} onChoose={choose} listRef={suggestRef} />,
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
          // A favorite is a shortcut: no access letter, as in 98; `&&` keeps a `&` in its name.
          ...FAVORITES.map(({ name, url }) => ({
            label: name.replaceAll('&', '&&'),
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

// A value from the shell's stylesheet for a `srcdoc` page, a separate document
// that cannot read the shell's variables. The page puts it in a `<style>`
// element, so it may not hold a `<`.
function shellStyleValue(value) {
  return value.trim().replace(/</g, '');
}

function rootStyleValue(name) {
  return shellStyleValue(getComputedStyle(document.documentElement).getPropertyValue(name));
}

// Hosts measured to refuse to be shown in another site's frame: they send
// `X-Frame-Options` or a CSP `frame-ancestors` rule (issue #246; measured
// 2026-12-22). The browser would show its own error page in the frame, so
// Internet Explorer shows its own page instead and does not load them.
const REFUSING_HOSTS = new Set([
  'google.com',
  'www.google.com',
  'bing.com',
  'www.bing.com',
  'duckduckgo.com',
  'html.duckduckgo.com',
  'youtube.com',
  'www.youtube.com',
  'github.com',
  'www.github.com',
  'bbc.co.uk',
  'www.bbc.co.uk',
  'bbc.com',
  'www.bbc.com',
  'cnn.com',
  'www.cnn.com',
  'edition.cnn.com',
  'news.ycombinator.com',
  'reddit.com',
  'www.reddit.com',
  'old.reddit.com',
  'openstreetmap.org',
  'www.openstreetmap.org',
  'neocities.org',
  'www.neocities.org',
  'spacejam.com',
  'www.spacejam.com',
]);

// YouTube's embedded player is the one page on a refusing host that frames.
function isKnownRefusal(url) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    return false;
  }
  if (!REFUSING_HOSTS.has(parsed.hostname)) return false;
  return !(parsed.hostname.endsWith('youtube.com') && parsed.pathname.startsWith('/embed/'));
}

// Two addresses are the same site when their hosts match, `www.` aside: a
// refusal report names the host the frame ended on after redirects.
function sameSite(a, b) {
  const host = (url) => {
    try {
      return new URL(url).hostname.replace(/^www\./, '');
    } catch {
      return null;
    }
  };
  const hostA = host(a);
  return hostA !== null && hostA === host(b);
}

// The Windows 98 "cannot be displayed" page. It holds text only: no link or
// control, so nothing on it can open a browser tab or window. Its lines are
// HTML; callers escape what they put in.
function errorPage({ explanation, tips, detail }) {
  const css = [
    'body {',
    `  font-family: ${shellStyleValue(getComputedStyle(document.body).fontFamily)};`,
    '  font-size: 11px;',
    '  margin: 24px;',
    `  color: ${rootStyleValue('--window-text')};`,
    `  background: ${rootStyleValue('--window')};`,
    '}',
    'h2 { font-size: 22px; }',
    `hr { border: 0; border-top: 1px solid ${rootStyleValue('--button-face')}; }`,
    'ul { list-style: square; }',
    `.detail { color: ${rootStyleValue('--button-shadow')}; }`,
  ].join('\n');
  return [
    '<!doctype html><html><head><title>The page cannot be displayed</title>',
    `<link rel="stylesheet" href="${fontStylesUrl}"><style>${css}</style></head><body>`,
    '<h2>The page cannot be displayed</h2>',
    `<p>${explanation}</p>`,
    '<hr>',
    ...(tips.length
      ? [
          '<p>Please try the following:</p>',
          '<ul>',
          ...tips.map((tip) => `<li>${tip}</li>`),
          '</ul>',
        ]
      : []),
    `<p class="detail">${detail}</p>`,
    '</body></html>',
  ].join('');
}

function cannotDisplayPage(displayUrl) {
  return errorPage({
    explanation: 'The page you are looking for is currently unavailable.',
    tips: [],
    detail: `Cannot find file: ${escapeHtml(displayUrl)}`,
  });
}

function refusedPage(url) {
  return errorPage({
    explanation:
      'The Web site you are trying to reach does not allow its pages to be shown ' +
      'inside another program, so Internet Explorer cannot display it.',
    tips: [
      'Check that the address in the Address bar is spelled correctly.',
      'Click the Refresh button to try the page again.',
      'Click the Back button to return to the previous page.',
    ],
    detail: `The site refused to be displayed: ${escapeHtml(url)}`,
  });
}

// Show a built-in page in the frame. It is `srcdoc` under the opaque sandbox,
// like a local file, and the address bar keeps the address the user asked for.
function showBuiltInPage(html) {
  frame.setAttribute('sandbox', LOCAL_SANDBOX);
  frame.removeAttribute('src');
  frame.srcdoc = html;
}

function plainTextPage(text) {
  return [
    `<!doctype html><html><head><link rel="stylesheet" href="${fontStylesUrl}"><style>`,
    `pre { font-family: ${rootStyleValue('--mono-font')}; font-size: 11px; white-space: pre-wrap; margin: 8px; }`,
    `</style></head><body><pre>${escapeHtml(text)}</pre></body></html>`,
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

  WindoesApp.state.dispatch({
    type: 'BROWSER_SET_PAGE',
    title,
    taskLabel: title,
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

  const finalUrl = normalizeBrowserUrl(url, HOME_PAGE);
  WindoesApp.state.dispatch({ type: 'BUSY_CURSOR_SHOW' });

  if (isKnownRefusal(finalUrl)) {
    showBuiltInPage(refusedPage(finalUrl));
  } else {
    frame.setAttribute('sandbox', sandboxForUrl(finalUrl));
    frame.removeAttribute('srcdoc');
    if (finalUrl === 'about:blank') {
      frame.src = '';
      frame.removeAttribute('src');
    } else {
      frame.src = finalUrl;
    }
  }

  setBrowserPage(finalUrl, pushHistory);
}

// A site not in the refusal list can still refuse. Chromium reports an
// enforced `frame-ancestors` refusal of a child frame to this page's
// ReportingObserver; on such a report for the page in the frame, show our page
// in place of the browser's. Refusals by `X-Frame-Options` send no report.
function watchFramingRefusals() {
  if (typeof ReportingObserver === 'undefined') return null;
  const observer = new ReportingObserver(
    (reports) => {
      const shownUrl = frame.getAttribute('src');
      if (!shownUrl) return;
      const refused = reports.some(
        ({ body }) =>
          body?.effectiveDirective === 'frame-ancestors' &&
          body.disposition === 'enforce' &&
          sameSite(body.blockedURL, shownUrl)
      );
      if (refused) showBuiltInPage(refusedPage(shownUrl));
    },
    { types: ['csp-violation'] }
  );
  observer.observe();
  return observer;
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

  showBuiltInPage(html);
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
  navigate(HOME_PAGE);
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

// IE5 opened a search page; Wiby searches the classic web and allows framing.
function onSearchClick() {
  navigate(SEARCH_PAGE);
}

function onFavoritesClick() {
  WindoesApp.state.dispatch({
    type: 'MESSAGE_BOX_SHOW',
    title: 'Favorites',
    text: `Favorites\n\n${FAVORITES.map(({ url }) => `• ${url}`).join('\n')}`,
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
  const refusals = watchFramingRefusals();

  return () => {
    refusals?.disconnect();
    cleanupIEWindowListeners();
  };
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
