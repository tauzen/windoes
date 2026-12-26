---
opened: 2026-12-25
landed: 2026-12-26
---

# F110 · The Appearance tab recolours the shell with Windows 98 schemes

## Outcome

In Display Properties, the Appearance tab works: the user picks a colour scheme, sees it in the sample window, and Apply or OK recolours the whole shell — desktop, windows, captions, menus, dialogs, taskbar. The choice stays after a reload. This proves the shell palette has one home, which the cleanup direction in the vision asks for. It builds on the Display Properties sheet that lands first (F108).

## Scope

- A Scheme list with Windows Standard and a few other 98 schemes (for example Teal, Rainy Day, High Contrast Black); colours are values, not Microsoft art.
- A scheme sets the `base.css` palette variables; any shell surface that does not follow is fixed to read the palette.
- The sample (inactive window, active window, message box, menu) is drawn by the real shell components or classes, so it follows the scheme.
- The choice is shell store state, kept in local storage.
- Start at the Appearance tab page of the Display Properties sheet and the `:root` palette in `windoes/styles/base.css`.

## Out of scope

- Per-item colour, size and font editing, and Save As for schemes.
- Embedded apps, which keep their own colours.

## Acceptance

- Each scheme, after OK, recolours the desktop, a window caption, a menu, a dialog and the taskbar; a browser test reads their computed colours per scheme.
- 1x captures of the shell under each scheme are in the job folder, with no surface left in the Windows Standard colours.
- The sample in the tab changes with the selection before Apply.
- The choice survives a reload, and Windows Standard restores today's colours byte-identically in a 1x capture.
- Cancel after a change leaves the shell as it was.
