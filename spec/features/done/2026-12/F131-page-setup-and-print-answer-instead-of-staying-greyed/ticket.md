---
opened: 2026-12-27
landed: 2026-12-28
---

# F131 · Page Setup and Print answer instead of staying greyed

## Outcome

In Notepad and Internet Explorer, File > Page Setup and File > Print are enabled, as in Windows 98, and each answers with a Windows 98 message box that says no printer is installed, with OK. Windoes has no printers, so this is the honest 98 answer. Today both items are greyed and do nothing. Gap 36 in `spec/quality/2026-12-5.md`.

## Scope

- The four menu items get an action that shows the shell message box: warning icon, title of the app ("Notepad", "Internet Explorer"), our own wording that no printer is installed and how 98 adds one (Start > Settings > Printers).
- Notepad's Ctrl+P, if Notepad has shortcuts for its File menu, opens the same message.
- Start at the File menu in `windoes/utility-windows.jsx`.
- Stay inside `utility-windows.jsx`, `ie-window.jsx`, the Notepad shortcut module and a new browser test.

## Out of scope

- A real Page Setup or Print dialog.
- Printing.
- The Start menu Printers entry.

## Acceptance

- File > Page Setup and File > Print are enabled in Notepad and Internet Explorer.
- Each opens the message box with the app's title, and OK or Escape closes it; a new browser test checks all four and fails on the old code.
- The message text is in the job folder's notes with a line on why it reads as it does.
- `tests/test-popup-menus.js`, `tests/test-window-menus.js` and `tests/test-access-keys.js` pass.
