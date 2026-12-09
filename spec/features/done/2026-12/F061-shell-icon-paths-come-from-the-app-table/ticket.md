---
opened: 2026-12-08
landed: 2026-12-09
---

# F061 · Shell icon paths come from the app table

## Outcome

Every app icon the shell draws comes from the app table, so a redraw or a move of an icon file edits one place. Today Shut Down hard-codes the My Computer icon path, and the Windoes Explorer entry stores a 16 px file in its large-icon field, which any large-icon user would scale. Nothing a user sees changes. Evidence: `spec/quality/2026-12-2.md`, finding 11.

## Scope

- Shut Down reads the My Computer icon from the app table.
- Windoes Explorer keeps its 16 px file as its small icon and takes the generic program icon as its large icon.
- Starting seam: the computer image in `windoes/shell/ShutDown.jsx`.

## Out of scope

- Drawing a 32 px Explorer icon.

## Acceptance

- A grep for `icons/` in `windoes/shell/` finds nothing.
- `tests/test-app-table.js`, `tests/test-icons.js` and `tests/test-shutdown-dialog.js` pass.
- The production build test passes.
