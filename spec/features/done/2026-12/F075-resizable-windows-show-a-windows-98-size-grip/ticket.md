---
opened: 2026-12-15
landed: 2026-12-15
---

# F075 · Resizable windows show a Windows 98 size grip

## Outcome

A resizable window shows the Windows 98 size grip in its bottom-right corner, drawn in the shell palette, and dragging that corner resizes the window as before. Today the shell uses the browser's native resizer (`resize: both`), so Chromium draws its own grey hatch in the frame corner and other browsers draw something else. The vision asks for the same pixels on every browser.

## Scope

- Hide the native resizer and draw a 12x12 grip in 98 style: three diagonal pairs of highlight and shadow lines from the palette, inside the frame's bottom-right corner.
- Resizing works by dragging that corner with mouse or touch, with the current minimum size, and keeps working for every window that is resizable today.
- A maximised window shows no grip and cannot be resized.
- Start at `.window.window-resizable` in `windoes/styles/window.css` and the resizable class in `windoes/window-manager/window-renderers.jsx`.
- Stay inside `window.css` and `windoes/window-manager/`. Do not edit `windows-ie.css`, `ie-window.jsx`, `responsive.css` or menu code; other jobs own those files. Put the new browser test in a new `tests/test-size-grip.js` rather than editing an existing test file.

## Out of scope

- Resizing from the other edges and corners.
- Status bar panels in individual apps.

## Acceptance

- A 1x capture of the bottom-right corner of Notepad shows only palette colours, and the grip pixels match the 98 pattern.
- A browser test drags the grip by 50x40 px and the window grows by 50x40 px; it fails on the old code.
- A window that is not resizable shows no grip.
- `getComputedStyle` reports `resize: none` on every window.
- The window manager browser tests pass.
