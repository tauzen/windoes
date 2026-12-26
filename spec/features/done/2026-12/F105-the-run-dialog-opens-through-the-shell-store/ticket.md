---
opened: 2026-12-24
landed: 2026-12-26
---

# F105 · The Run dialog opens through the shell store

## Outcome

The Run dialog opens and closes through shell store state, like the other shell dialogs, instead of through the `WindoesApp.runDialog` handle. Users see no change. This removes one more global handle, so later dialog work edits one place. Finding 6 in `spec/quality/2026-12-4.md`.

## Scope

- A store flag for the open Run dialog with open and close actions; opening also closes the Start menu.
- `RunDialog.jsx` reads the flag; the Start menu's Run entry, the tests and the capture script dispatch the open action.
- `WindoesApp.runDialog` goes from `app-state.ts`, and the ADR rows that list Run's local state are updated (`docs/adr-react-shell-state-contract.md`).
- Start at `windoes/shell/RunDialog.jsx`.
- Stay inside the store, `RunDialog.jsx`, `StartMenu.jsx`, the ADR, `tests/node/reducer.test.js`, the tests that call the handle (`test-window-manager.js`, `test-dialog-focus.js`, `test-shell-text-fields.js`, `test-icons.js`) and `spec/research/windoes-ui-fidelity/capture.mjs`. Two other jobs run beside this one on the IE and Explorer files.

## Out of scope

- Moving other dialogs or other `WindoesApp` handles.
- A Run command history.

## Acceptance

- `git grep -n "runDialog\." windoes tests spec/research` finds nothing.
- A reducer test checks that open sets the flag and closes the Start menu, and that close clears it.
- Start > Run opens the dialog with the Open field focused, and Cancel and Escape close it.
- `tests/test-window-manager.js`, `tests/test-dialog-focus.js`, `tests/test-shell-text-fields.js` and `tests/test-icons.js` pass, changed only where they open Run.
