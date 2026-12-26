---
opened: 2026-12-26
landed: 2026-12-26
---

# F113 · Escape cancels every dialog through the shared frame

## Outcome

Escape closes every shell dialog, as Cancel does in Windows 98. Today the message box, Shut Down and Log Off ignore Escape, while seven other dialogs each carry their own Escape handler. After this, the shared dialog frame handles Escape once. Finding 2 in `spec/quality/2026-12-5.md`.

## Scope

- In `Dialog.jsx`, an Escape that the dialog content has not already handled closes the dialog through its close action.
- The seven per-dialog Escape handlers go. The open drop-down list and the file dialog's new-folder field keep their own Escape, which closes only themselves.
- Start at the dialog box's key handler in `windoes/shell/Dialog.jsx`.
- Stay inside `Dialog.jsx`, `PatternDialog.jsx`, `DisplayProperties.jsx`, `RunDialog.jsx`, `FileChooserDialog.jsx`, `utility-windows.jsx` and `tests/test-dialog-focus.js`.

## Out of scope

- Enter and other dialog keys.
- Escape in windows that are not dialogs.

## Acceptance

- Escape closes the message box, Shut Down and Log Off; `tests/test-dialog-focus.js` checks these three and fails on the old code.
- Escape in an open drop-down list closes only the list; a second Escape closes the dialog.
- `git grep -n "key === 'Escape'" windoes/shell windoes/utility-windows.jsx` finds only `Dialog.jsx`, `DropDownList.jsx`, the new-folder field in `FileChooserDialog.jsx`, and `popup-menu.js`.
- `tests/test-display-properties.js`, `tests/test-desktop-background.js`, `tests/test-recycle-bin.js` and `tests/test-shell-text-fields.js` pass unchanged.
