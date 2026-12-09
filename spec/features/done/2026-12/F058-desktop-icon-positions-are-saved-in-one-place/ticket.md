---
opened: 2026-12-08
landed: 2026-12-09
---

# F058 · Desktop icon positions are saved in one place

## Outcome

The desktop store slice saves and restores its own icon positions, so a new action that moves icons is saved without extra wiring. Today `Desktop.jsx` calls the save after three separate dispatches and restores in its own effect, and Arrange Icons still goes through the event bus only to dispatch one action. Nothing a user sees changes. Evidence: `spec/quality/2026-12-2.md`, finding 4.

## Scope

- One module next to the store loads `windoes.desktopIconPositions` once at start and saves when `desktop.positions` changes.
- The desktop context menu dispatches Arrange directly; the event bus keeps only Line Up, which needs the measured grid.
- Starting seam: `saveIconPositions` and the restore effect in `windoes/shell/Desktop.jsx`.

## Out of scope

- Desktop selection, drag or placement behaviour.
- Other context menu items.

## Acceptance

- `tests/test-desktop-drag.js`, `tests/test-desktop-arrange.js` and `tests/test-desktop-responsive.js` pass unchanged.
- A grep for `saveIconPositions` and `localStorage` in `windoes/shell/` finds nothing.
- Positions saved before the change still load after it.
