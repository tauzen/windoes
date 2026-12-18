---
opened: 2026-12-15
landed: 2026-12-18
---

# F078 · The size grip sits only in a status bar corner

## Outcome

As in Windows 98, a resizable window draws the size grip only in the right end of its status bar. A window without a status bar, such as Notepad, draws no grip and its content is not covered, but dragging its frame's bottom-right corner still resizes it, with the diagonal resize cursor. Today every resizable window draws the grip over the corner of its content.

## Scope

- With a status bar: the grip sits in the status bar's bottom-right corner, inside the bar, and the bar's last panel leaves room for it.
- Without a status bar: no grip is drawn; the frame's bottom-right corner (the frame border and a few pixels in) is an invisible resize handle with `nwse-resize`.
- Both keep the current drag behaviour: mouse and touch, the CSS minimum size, nothing on maximised windows.
- Start at the `SizeGrip` render in `windoes/window-manager/window-renderers.jsx`.
- Stay inside `windoes/window-manager/`, `window.css`, the status bar rules of the windows that have one, and the existing grip tests (`tests/test-size-grip.js`, `tests/test-window-manager.js`, `tests/test-notepad-font.js`). Do not edit `StartMenu.jsx`, `popup-menu.js`, `menus.css` or `tests/test-start-menu.js`; another job owns those.

## Out of scope

- Resizing from the other edges and corners.
- Adding status bars to windows that have none.

## Acceptance

- A 1x capture of Notepad's bottom-right corner shows the frame and the text area only, no grip pixels.
- Dragging Notepad's frame corner by 50x40 px grows it by 50x40 px.
- Internet Explorer shows the grip inside its status bar corner, and dragging it grows the window by 50x40 px.
- `tests/test-notepad-font.js` measures the whole text area again.
- `tests/test-size-grip.js` covers both cases and fails on the old code.
