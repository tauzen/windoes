---
opened: 2026-12-13
landed: 2026-12-15
---

# F073 · Taskbar bands have Windows 98 grips

## Outcome

The Quick Launch and task button bands start with the Windows 98 raised grip, drawn in the shell palette. Today the Quick Launch divider is a 2 px etched line, and another divider uses a CSS `groove` border, so the browser picks its colours and they differ between browsers. Evidence: `spec/quality/2026-12-3.md`, finding 15.

## Scope

- A 3 px raised grip at the left of each taskbar band, from the shared edge rules.
- No `groove` or browser-coloured border remains in the taskbar styles.
- Starting seam: the divider rules in `windoes/styles/taskbar.css`.

## Out of scope

- Band resizing or dragging.
- The tray and clock.

## Acceptance

- A 1x capture of the left of the taskbar shows a raised grip before Quick Launch and before the task buttons, in palette colours only.
- A grep of `windoes/styles/taskbar.css` finds no `groove`.
- `tests/test-start-menu.js` and `tests/test-touch-layout-text.js` pass.
