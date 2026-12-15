---
opened: 2026-12-13
landed: 2026-12-15
---

# F071 · Explorer items select on click as in Windows 98

## Outcome

In My Computer and Explorer folders, clicking an item selects it the Windows 98 way: its label turns navy and its icon gets the navy tint, and hovering does nothing. Today hovering paints the whole item navy and a click selects nothing. My Computer is the window most users open first, and the desktop icons already behave the 98 way. Evidence: `spec/quality/2026-12-3.md`, finding 10.

## Scope

- One selected item per folder view; a click on empty space clears it.
- The selected look reuses the desktop icon selection rules.
- The hover highlight goes.
- Starting seam: the item click handling in `windoes/my-computer-view.jsx` and `.folder-item:hover` in `windoes/styles/notepad-explorer.css`.

## Out of scope

- Keyboard selection and multiple selection.
- Double-click and right-click behaviour.

## Acceptance

- Clicking a drive in My Computer shows its label navy and its icon tinted; a 1x capture shows it.
- Hovering an unselected item leaves it unchanged.
- Clicking empty space in the view clears the selection.
- Double-click still opens the item; `tests/test-html-file-open.js` passes.
