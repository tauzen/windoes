---
opened: 2026-12-28
landed: 2026-12-28
---

# F138 · Notepad's task button shows its window title

## Outcome

Notepad's taskbar button shows the window's whole title, "Untitled - Notepad" or "Letter.txt - Notepad", as IE and Paint already do, and as `tests/test-task-labels.js` states for every window (December review, gap 26).

## Scope

- Start at Notepad's `taskButton` in `windoes/utility-windows.jsx`; it reads the one home of Notepad's title.

## Out of scope

- Other windows' task buttons.

## Acceptance

- `#notepadTaskBtn` reads "Untitled - Notepad" on a new file and follows the file name after Save As; its tooltip matches.
- `tests/test-task-labels.js` checks it and fails on the old code.

Detail and evidence: `spec/quality/2026-12-6.md`.
