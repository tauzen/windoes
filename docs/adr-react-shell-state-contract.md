# ADR: React shell state contract

_Status: Accepted (documents current state) · Last updated: 2026-12-26_

## Context

Windoes began as an imperative DOM application driven by a global
`window.WindoesApp.*` namespace. It is being migrated to a React 19 shell
backed by a single pure reducer. During the migration two state mechanisms
coexist, so this ADR defines the **canonical** state contract and the
**boundary** of the legacy compatibility layer, so new code lands on the
right side of the line.

## Decision

### 1. There is one canonical store

Shell state lives in a single store: `createStore` in `windoes/store.mjs`, made
once in `windoes/app-state.ts` and read through React's `useSyncExternalStore`.
The store is the only sanctioned long-term imperative surface, exposed as
`WindoesApp.state`:

| Member                         | Purpose                                           |
| ------------------------------ | ------------------------------------------------- |
| `WindoesApp.state.get()`       | Read the current immutable state snapshot.        |
| `WindoesApp.state.dispatch()`  | Send an action to the reducer.                    |
| `WindoesApp.state.subscribe()` | Subscribe to changes (returns an unsubscribe fn). |
| `WindoesApp.state.use(sel)`    | React hook with a selector for component reads.   |

`dispatch` short-circuits when the reducer returns the same reference
(`store.mjs:18-19`), so no-op actions don't re-render.

### 2. State is reduced, not mutated

State transitions happen only in the pure reducer `app-state-reducer.mjs`
(`reduce(state, action)`). The reducer:

- is a `switch` over `action.type`,
- returns new objects for changed slices and the **same reference** otherwise,
- contains no side effects (no DOM, no I/O, no timers).

It is unit-tested in isolation (`tests/node/reducer.test.js`).

### 3. Canonical state slices

`initialState` (`app-state-reducer.mjs`) defines the contract. New shell state
belongs in one of these slices, not in module-level variables or the DOM:

| Slice         | Owns                                                                                                                                                                                                                                                                                                             |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `boot`        | BIOS/splash boot phases and progress.                                                                                                                                                                                                                                                                            |
| `menus`       | Start menu open flag and the open submenus (`openSubmenus`).                                                                                                                                                                                                                                                     |
| `dialogs`     | Shut Down, Log Off, Run, Display Properties and Pattern dialogs; the Background, Appearance and Screen Saver tabs' drafts (`backgroundDraft`, `schemeDraft`, `screenSaverDraft`); Explorer's delete question (`deleteQuestion`); the Empty Recycle Bin question (`emptyBinQuestion`); "safe to turn off" screen. |
| `windows`     | `stack`, `focusedId`, and `byId` window records (the window model).                                                                                                                                                                                                                                              |
| `windowMenu`  | Window menu owner, index, position and keyboard-open flag.                                                                                                                                                                                                                                                       |
| `explorer`    | Explorer context-menu open flag, position and selected item.                                                                                                                                                                                                                                                     |
| `notepad`     | Current document path.                                                                                                                                                                                                                                                                                           |
| `browser`     | IE history, the address field text, the page-loading flag, plus the window title / status / task-button label.                                                                                                                                                                                                   |
| `app`         | Generic app window's title / status / task-button label.                                                                                                                                                                                                                                                         |
| `paint`       | Paint window title and task-button label.                                                                                                                                                                                                                                                                        |
| `bsod`        | Blue screen visibility, body text and footer prompt.                                                                                                                                                                                                                                                             |
| `messageBox`  | The shell message box: open flag, title, text, icon, random flag.                                                                                                                                                                                                                                                |
| `desktop`     | Desktop icon positions, the selected icon, the background (wallpaper and pattern) and the colour scheme (`scheme`).                                                                                                                                                                                              |
| `cursor`      | Busy-cursor flag, drawn on `body` by `shell/BusyCursor.jsx`.                                                                                                                                                                                                                                                     |
| `drag`        | Drag-overlay flag (`overlay`), set while a window drag moves and drawn by `shell/DragOverlay.jsx`.                                                                                                                                                                                                               |
| `screenSaver` | The chosen screensaver and wait (`choice`) and the screensaver that covers the screen now (`running`), drawn by `shell/ScreenSaver.jsx`.                                                                                                                                                                         |

Window focus and z-index are **derived** from `windows.stack` by
`recomputeWindowMeta` — they are never set directly.

Some shell state predates this rule and lives outside the store. It stays
where it is until a change moves it into a slice:

| State                             | Owner                                                                                                              |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------------ |
| Desktop context menu              | `useState` (`desktopMenuAt`) in `shell-app.jsx`, passed to `shell/Desktop.jsx` and `shell/DesktopContextMenu.jsx`. |
| Taskbar window menu               | `useState` (`menu`) in `shell/Taskbar.jsx`.                                                                        |
| File chooser and overwrite prompt | `useState` in `shell/FileChooserDialog.jsx`.                                                                       |
| Recycle Bin view                  | `createRecycleBinView()` in `utility-windows.jsx`: the bin's items and the selected item.                          |
| IE Links chevron menu             | `useState` (`menu`) in `ie-window.jsx`.                                                                            |
| Address drop-down list            | `useState` (`list`) in `shell/AddressBar.jsx`.                                                                     |
| Screensaver wake cover            | `useState` (`waking`) in `shell/ScreenSaver.jsx`.                                                                  |

The open state of one control's own pop-up, such as a drop-down list or a
chevron menu, may stay in that control's `useState`.

### 4. Action shape

Actions are `{ type: string, ...payload }`. The action union is a checked
discriminated `WindoesAction` union defined in `app-state-reducer.mjs`;
`app-state.ts` imports it as the `dispatch` parameter type, so action payloads
are type-checked at dispatch sites (the former `as never` cast is gone).

Action types in use today, grouped by slice:

- **boot**: `BOOT_RESET`, `BOOT_BIOS_PROGRESS`, `BOOT_BIOS_STATUS`,
  `BOOT_PHASE_SPLASH`, `BOOT_FINISH`
- **menus**: `START_MENU_TOGGLE`, `START_MENU_CLOSE`, `MENU_SUBMENUS_KEEP`
- **windows**: `WINDOW_REGISTER`, `WINDOW_OPEN`, `WINDOW_CLOSE`,
  `WINDOW_FOCUS`, `WINDOW_MINIMIZE`, `WINDOW_RESTORE`, `WINDOW_MAXIMIZE_TOGGLE`
- **dialogs**: `SHUTDOWN_DIALOG_OPEN`, `SHUTDOWN_DIALOG_CLOSE`,
  `SHUTDOWN_SCREEN_SHOW`, `SHUTDOWN_SCREEN_HIDE`, `LOG_OFF_DIALOG_OPEN`,
  `LOG_OFF_DIALOG_CLOSE`, `RUN_DIALOG_OPEN` (also closes the Start menu),
  `RUN_DIALOG_CLOSE`, `DISPLAY_PROPERTIES_OPEN` (starts the Background,
  Appearance and Screen Saver tabs' drafts from the desktop background, the
  colour scheme and the screensaver choice),
  `DISPLAY_PROPERTIES_CLOSE`, `DISPLAY_BACKGROUND_CHOOSE`,
  `DISPLAY_SCHEME_CHOOSE`, `DISPLAY_SCREEN_SAVER_CHOOSE`,
  `DISPLAY_PROPERTIES_APPLY` (puts the three drafts on the shell),
  `PATTERN_DIALOG_OPEN`, `PATTERN_DIALOG_CHOOSE`,
  `PATTERN_DIALOG_CLOSE`, `DELETE_QUESTION_SHOW`, `DELETE_QUESTION_HIDE`,
  `EMPTY_BIN_QUESTION_SHOW` (holds the item count and the first item's name),
  `EMPTY_BIN_QUESTION_HIDE`
- **bsod**: `BSOD_SHOW`, `BSOD_DISMISS`
- **messageBox**: `MESSAGE_BOX_SHOW`, `MESSAGE_BOX_DISMISS`. Any code shows a
  message box by dispatching `MESSAGE_BOX_SHOW`; `shell/MessageBox.jsx` draws
  it and beeps. Only the crash timers set `random`, and only closing a random
  box (or a blue screen) restarts them.
- **windowMenu**: `WINDOW_MENU_OPEN`, `WINDOW_MENU_CLOSE`
- **explorer**: `EXPLORER_CONTEXT_OPEN`, `EXPLORER_CONTEXT_CLOSE`,
  `EXPLORER_ITEM_SELECT`
- **notepad**: `NOTEPAD_SET_FILE_PATH`
- **browser**: `BROWSER_NAVIGATE`, `BROWSER_BACK`, `BROWSER_FORWARD`,
  `BROWSER_SET_PAGE` (also puts the page in the address field),
  `BROWSER_SET_ADDRESS` (the text typed or highlighted in the address field),
  `BROWSER_SET_STATUS`,
  `BROWSER_LOAD_END` (clears the loading flag that `BROWSER_SET_PAGE` sets)
- **app**: `APP_SET_PAGE`, `APP_SET_STATUS`
- **paint**: `PAINT_SET_TITLE`
- **desktop**: `DESKTOP_ICONS_RESTORE`, `DESKTOP_BACKGROUND_RESTORE`,
  `DESKTOP_SCHEME_RESTORE`, `DESKTOP_ICON_MOVE`, `DESKTOP_ICONS_LINE_UP`,
  `DESKTOP_ICONS_ARRANGE`, `DESKTOP_ICON_SELECT`. `desktop-storage.js`
  restores positions (`windoes.desktopIconPositions`), the background
  (`windoes.desktopBackground`), the colour scheme (`windoes.colourScheme`)
  and the screensaver choice (`windoes.screenSaver`)
  from `localStorage` once at start and saves each whenever it changes, so no
  action needs its own save call. `shell/ColourScheme.jsx` puts the scheme on
  the root element as `data-scheme`.
- **cursor**: `BUSY_CURSOR_SHOW`, `BUSY_CURSOR_HIDE`. `shell/BusyCursor.jsx`
  dispatches `BUSY_CURSOR_HIDE` after `BUSY_CURSOR_MS`; each new
  show restarts that time.
- **drag**: `DRAG_OVERLAY_SHOW`, `DRAG_OVERLAY_HIDE`; each returns the same
  state when unchanged. `dragging.js` shows the overlay on the first move of
  a title bar drag and hides it on release.
- **screenSaver**: `SCREEN_SAVER_RESTORE` (the saved choice, checked),
  `SCREEN_SAVER_START`, `SCREEN_SAVER_STOP`. `shell/ScreenSaver.jsx` starts
  the chosen screensaver after the wait with no input and stops it on the
  next input. Input in an app frame counts through the `windoes-activity`
  message (`public/applications/shared/activity.js`).

### 5. The `WindoesApp.*` bridge is legacy-only

Beyond `WindoesApp.state`, `WindoesApp.config`, and the typed `WindoesApp.events`
buses, the namespace carries runtime-filled service handles (`open`,
`browser`, `fileChooser`, `sound`, `WindowManager`) populated by
feature modules at import time. These exist **only as a compatibility bridge** and are
burned down one subsystem at a time — e.g. the former `WindoesApp.startMenu`
imperative handle was removed once the Start menu moved to the `menus` slice.

**Rule for new code:** implement new shell behavior as reducer actions plus
React component handlers. Do not add new global imperative handles, new
module-level `let` state, or new DOM-as-state writes (`textContent`,
`dataset`, cached `querySelector` results). The `WindoesApp.*` bridge is still
open work: each remaining runtime-filled handle should move to reducer actions
and React handlers, one subsystem at a time, until only `state`, `config` and
`events` remain.

## Consequences

- A single source of truth for shell state that is testable without a DOM.
- A clear, reviewable boundary: a PR adding a new `WindoesApp.<service>` handle
  is going the wrong way; a PR adding a reducer action + selector is going the
  right way.
- The compatibility layer can be burned down one subsystem at a time without a
  big-bang rewrite.

## References

- `windoes/app-state.ts` — store and namespace
- `windoes/app-state-reducer.mjs` — reducer and `initialState`
- `tests/node/reducer.test.js` — reducer unit tests
- `docs/architecture.md` — system overview
