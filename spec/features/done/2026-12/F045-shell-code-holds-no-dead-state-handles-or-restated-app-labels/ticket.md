---
opened: 2026-12-06
landed: 2026-12-06
---

# F045 · Shell code holds no dead state, handles or restated app labels

## Outcome

The store, the `WindoesApp` handles and the window templates hold only what the shell uses, and an app's name lives only in the app table. Today a dead Notepad save-dialog slice, unused handles and a config value nobody sets remain, and window templates restate nine app labels that a rename in `windoes/apps.js` would miss. Nothing a user sees changes.

## Scope

- Dead state, handles, exports and the ADR table rows: `spec/quality/2026-12.md`, finding 1.
- Window template labels read from `appById(id).label`: finding 11.
- Starting seam: the `notepad` slice in `windoes/app-state-reducer.mjs`.

## Out of scope

- Moving component state into the store (F053 does the desktop).
- Removing `WindoesApp.desktopContext` (F046).

## Acceptance

- A grep for `NOTEPAD_SAVE_DIALOG`, `notepadDialogs`, `runDialog.close` and `errorDialog.hide` finds nothing.
- The ADR slice table has a `windowMenu` row, and its `notepad` row matches the reducer.
- A grep for each app label in `app-windows.jsx` and `utility-windows.jsx` finds no label that the app table owns.
- `npm run typecheck` and `npm test` pass.
