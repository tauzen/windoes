---
opened: 2026-12-24
landed: 2026-12-25
---

# F104 · Quick Launch, task, caption and dialog buttons show the Windows 98 tooltip

## Outcome

Pointing at a Quick Launch button, a taskbar button, a window's caption button or the file dialog's Up and New Folder buttons shows the Windows 98 tooltip: a small pale-yellow box with a black border, after the 98 delay, near the pointer. Today these use the browser's own tooltip, which looks different on every browser and OS, while the clock already has a shell tooltip. Gap 25 in `spec/quality/2026-12-4.md`.

## Scope

- Make the clock tooltip a shared `Tooltip` component with one show delay and one hide rule, drawn from the palette's info-window colours; the clock uses it too.
- Use it for Quick Launch, every task button (its full window title), the minimize, maximize, restore and close caption buttons (Minimize, Maximize, Restore, Close), and the file dialog's Up One Level and Create New Folder buttons. Their native `title` attributes go, so the browser's tooltip never shows as well.
- One tooltip at a time; pressing a button or a key hides it.
- Start at the clock tooltip in `windoes/shell/Taskbar.jsx`.
- Stay inside `Taskbar.jsx`, `FileChooserDialog.jsx`, `window-renderers.jsx`, `taskbar.css`, a new `Tooltip.jsx`, `tests/test-task-labels.js` and a new test. Do not edit `RunDialog.jsx`, `ie-window.jsx`, `my-computer-toolbar.jsx`, `AddressBar.jsx`, `window.css`, `windows-ie.css`, `dialogs.css` or `responsive.css`; another open change touches them. The tooltip's own rules may go in `taskbar.css` beside the clock tooltip they replace.

## Out of scope

- Tooltips on toolbar buttons with text labels.
- Tooltips in embedded apps.

## Acceptance

- Hovering each listed button shows a box with the info-window colours and a black border after the delay, and no element has a native `title` for it.
- A long task button title shows whole in its tooltip.
- Only one tooltip shows at a time, and a click hides it.
- A 1x capture of the clock tooltip is unchanged, or the difference is named.
- A new browser test checks this and fails on the old code; `tests/test-task-labels.js` checks the tooltip text instead of the `title` attribute.
