---
opened: 2026-12-23
landed: 2026-12-24
---

# F101 · Task labels have one truncation rule, and the Recycle Bin window shows its full icon

## Outcome

Every taskbar button shortens its label the same way, with the CSS ellipsis that the equal-width buttons brought in, and shows its window's full title as a tooltip when you point anywhere on the button. Today Paint and embedded apps first cut their labels to 22 characters in code, and only Internet Explorer's label has a tooltip, on the text alone. The Recycle Bin window's title bar and task button also show the full-bin art while the bin holds items, as the desktop icon already does.

## Scope

- Remove the 22-character cut (`APP_TASK_LABEL_*` in `constants.js`, used in `app-windows.jsx`); task labels are the plain window title.
- `taskLabel` in the `browser`, `app` and `paint` store slices now always equals the title: remove it and read the title instead.
- The tooltip moves to the whole task button, for every window, in `windoes/window-manager/window-renderers.jsx`; Internet Explorer's label-only tooltip goes.
- The Recycle Bin window's title-bar and task-button icons use its 16 px full art while the bin holds items (`appIconStyle(id, 'small', full)` and `recycleBin.subscribe`, from the Recycle Bin work).
- Start at the task button render in `window-renderers.jsx`.
- Stay inside `window-renderers.jsx`, `app-windows.jsx`, `ie-window.jsx`, `utility-windows.jsx`, `constants.js`, `apps.js`, `app-state-reducer.mjs`, `tests/node/reducer.test.js`, `tests/test-task-button-width.js` and a new test. Do not edit any stylesheet, `WindowMenuBar.jsx`, `tests/test-taskbar-menu.js`, `tests/test-size-grip.js` or `tests/test-touch-layout-text.js`; another job owns them. `tests/test-window-manager.js` must pass unchanged.

## Out of scope

- Taskbar layout and widths.
- Window title text itself.

## Acceptance

- `git grep -nE "APP_TASK_LABEL|taskLabel" windoes tests` finds nothing.
- A long Paint or app title ends in the CSS ellipsis, not "...", and pointing anywhere on any task button shows the full title.
- After a delete, the Recycle Bin window's title bar and task button show the full bin; after Empty Recycle Bin, the empty bin.
- A browser test covers these and fails on the old code.
