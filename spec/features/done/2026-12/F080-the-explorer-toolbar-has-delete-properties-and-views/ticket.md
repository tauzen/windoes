---
opened: 2026-12-18
landed: 2026-12-18
---

# F080 · The Explorer toolbar has Delete, Properties and Views

## Outcome

The My Computer and Explorer toolbar ends with Delete, Properties and Views after Undo, as in Windows 98. Delete works: with a file or folder selected, it deletes it through the same path as the right-click Delete, and it is greyed out when nothing deletable is selected. Properties and Views are drawn but greyed out, as Cut, Copy and Paste are today, because Windoes has no property sheet and only one view.

## Scope

- Three 20 px toolbar icons drawn in our own art in the existing pixel sources (`windoes/icon-src/`), each with its greyed form, built by the existing icon build.
- Three buttons after Undo in `windoes/my-computer-toolbar.jsx`, with a separator before Delete; Views carries the small drop arrow.
- Delete is enabled only when the folder view has a selected item that the right-click menu would let you delete, and sends the existing delete command (`fs-explorer.jsx`).
- Start at the Undo button in `windoes/my-computer-toolbar.jsx`.
- Stay inside `my-computer-toolbar.jsx`, `fs-explorer.jsx` if needed, the toolbar rules in `window.css`, the new icon sources and outputs, and a new `tests/test-explorer-toolbar.js`. Do not edit `ErrorDialog.jsx`, `shell-app.jsx`, `bsod.js`, `app-state-reducer.mjs`, `tests/test-window-manager.js`, `tests/test-popup-menus.js` or `tests/test-message-box-text.js`; another job owns those.

## Out of scope

- A property sheet and other view modes.
- The Internet Explorer toolbar.

## Acceptance

- A 1x capture of the Explorer toolbar shows Delete, Properties and Views after Undo, in palette colours only.
- Selecting a file in My Documents and pressing Delete removes it; with nothing selected, Delete is disabled.
- Properties and Views are disabled.
- `tests/test-explorer-toolbar.js` checks the three buttons and Delete, and fails on the old code.
- The icon build check passes with the new sources.
