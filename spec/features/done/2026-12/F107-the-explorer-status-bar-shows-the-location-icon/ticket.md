---
opened: 2026-12-24
landed: 2026-12-26
---

# F107 · The Explorer status bar shows the location icon

## Outcome

The right panel of the My Computer and Explorer status bar shows the 16 px My Computer icon before its text, as in Windows 98, and as Internet Explorer's zone panel already does. Today it shows the text alone. Gap 26 in `spec/quality/2026-12-4.md`.

## Scope

- Draw the existing 16 px My Computer icon before "My Computer" in the status bar's right panel, with the spacing of Internet Explorer's zone panel.
- One rule for a status panel icon, shared by IE's zone panel and this panel, in the shared chrome sheet (`window.css`); IE's own copy goes.
- Start at the status bar in `windoes/utility-windows.jsx`.
- Stay inside `utility-windows.jsx`, the stylesheets and a new test. Two other jobs run beside this one, on the Run dialog and `ie-window.jsx`; if a test outside these files fails, stop and say which.

## Out of scope

- Other panels or text of the status bar.
- Recycle Bin's status bar.

## Acceptance

- The Explorer status bar's right panel draws the 16x16 icon at its natural size, before the text, in a new browser test that fails on the old code.
- A 1x capture of the Internet Explorer status bar is byte-identical before and after.
- A 1x crop of the Explorer status bar before and after is attached to the job folder.
