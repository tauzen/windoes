---
opened: 2026-12-21
landed: 2026-12-22
---

# F098 · Task buttons share the taskbar at one width

## Outcome

Every taskbar button has the same width, as in Windows 98: a fixed width while the buttons fit, and all of them narrower when the bar is crowded, each label ending in an ellipsis. Today each button is as wide as its label, between 140 and 180 px, so with five windows open at 800x600 the fifth button runs under the tray. Gap 21 in `spec/quality/2026-12-4.md`.

## Scope

- One width rule for task buttons in `taskbar.css`: the 98 width while all buttons fit in the task area, then an equal share of the task area, down to a minimum below which the icon and a short label still show. Measure the 98 width from a reference before choosing; state the source in the PR.
- Labels end in a CSS ellipsis when they do not fit. Internet Explorer's own 30-character cut (`IE_TASK_LABEL_MAX_LEN` and `IE_TASK_LABEL_TRUNCATE_LEN` in `constants.js`) goes, so the label has one truncation rule; the full title stays in the button's tooltip or accessible name.
- The touch layout below 700 px keeps buttons usable with the same rule.
- Start at `.task-button` in `windoes/styles/taskbar.css`.
- Stay inside `taskbar.css`, `Taskbar.jsx`, `ie-window.jsx` (the task label only), `constants.js`, `responsive.css` (task button rules only), `tests/test-taskbar-menu.js`, `tests/test-touch-layout-text.js`, `tests/test-html-file-open.js` and a new test file. Do not edit `fs-explorer.jsx`, `FileChooserDialog.jsx`, `utility-windows.jsx`, `recycle-bin.js`, `Desktop.jsx` or `tests/test-icons.js`; another job owns them.

## Out of scope

- Grouping task buttons, and taskbar resizing.
- Quick Launch and the tray.

## Acceptance

- With one to eight windows open at 800x600, all task buttons have the same width, and none reaches under the tray; a new browser test checks this and fails on the old code.
- A long Internet Explorer title ends in an ellipsis inside its button, and the full title is in its tooltip.
- With two windows open, buttons have the 98 width, not their label widths.
- The touch layout at 600x800 passes the same equal-width and no-overlap checks.
- A 1x capture of the taskbar with five windows shows palette colours only.
