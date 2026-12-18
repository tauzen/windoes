---
opened: 2026-12-18
landed: 2026-12-18
---

# F079 · The message box has one name

## Outcome

The shell's one message box is called a message box everywhere: in the store, the component, its element ids, the docs and the tests. Today the store slice is `messageBox`, but the component is `ErrorDialog.jsx` and its ids start with `error`, although most of its uses are About, Help and information boxes. With two words for one thing, a search finds only half the hits. Nothing a user sees changes.

## Scope

- Rename `windoes/shell/ErrorDialog.jsx` to `MessageBox.jsx`, and its ids `errorDialog`, `errorDialogTitle`, `errorDialogText`, `errorDialogIcon`, `errorOkBtn` and `errorCloseBtn` to `messageBox…` names.
- Update every user: `shell-app.jsx`, the comments in `bsod.js` and `app-state-reducer.mjs`, `docs/adr-react-shell-state-contract.md`, and the tests that read the ids (`test-message-box-text.js`, `test-popup-menus.js`, `test-window-manager.js`).
- Start at `windoes/shell/ErrorDialog.jsx`.
- Stay inside those files. Do not edit `my-computer-toolbar.jsx`, `fs-explorer.jsx`, `window.css`, icon sources or `tests/test-icons.js`; another job owns those.

## Out of scope

- The other dialogs (Run, Shut Down, file chooser) and their ids.
- Any change to message box text, layout or behaviour.

## Acceptance

- A grep for `errorDialog|ErrorDialog|errorOkBtn|errorCloseBtn` in `windoes/`, `tests/` and `docs/` finds nothing.
- 1x captures of an information box and an error box are byte-identical before and after.
- `tests/test-message-box-text.js`, `tests/test-popup-menus.js`, `tests/test-window-manager.js` and `tests/test-bsod.js` pass.
