---
opened: 2026-12-06
landed: 2026-12-06
---

# F046 · Taskbar behaviour lives in the taskbar

## Outcome

The clock tooltip, the tray volume message and Show Desktop are part of the taskbar component, so a taskbar change edits only taskbar code. Today they live in the desktop context menu component and reach the taskbar through a global handle, `WindoesApp.desktopContext`, of the kind the shell state ADR says to remove. Nothing a user sees changes.

## Scope

- Move the three behaviours into `windoes/shell/Taskbar.jsx`; the clock tooltip uses a class, not an inline style object.
- `Desktop.jsx` opens `DesktopContextMenu` through props or state, not the handle.
- Delete `WindoesApp.desktopContext` and its type.
- Evidence: `spec/quality/2026-12.md`, finding 2. Starting seam: `DesktopContextMenu.jsx`, the handle it publishes.

## Out of scope

- Menu item rendering (F047).
- The volume message wording.

## Acceptance

- Hovering the clock shows the date; the volume icon shows its message box; Show Desktop minimises all windows; right-clicking the desktop opens its menu.
- A grep for `desktopContext` in `windoes/` finds nothing.
- `tests/test-popup-menus.js` and `tests/test-window-manager.js` pass.
