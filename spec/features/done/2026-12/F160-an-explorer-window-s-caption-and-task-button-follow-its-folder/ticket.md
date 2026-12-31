---
opened: 2026-12-31
landed: 2026-12-31
---

# F160 · An Explorer window's caption and task button follow its folder

## Outcome

When My Computer or Explorer opens a drive or folder, its caption icon and taskbar button show and name that folder, as in Windows 98. Today, at C:, the caption icon and the task button keep My Computer's icon, and the task button still says "My Computer".

## Scope

- Start at the location kept in module-level variables in `windoes/fs-explorer.jsx`: it becomes store state with actions, which also ends a styleguide break.
- The caption, the caption icon and the task button (`windoes/utility-windows.jsx`) read that state.
- The folder view and its toolbar (`windoes/my-computer-view.jsx`, `windoes/my-computer-toolbar.jsx`) read and set it.

## Out of scope

- The address list's contents.
- The Recycle Bin window.

## Acceptance

- Open My Computer, then C:: the caption, the caption icon and the task button name and show C:; a browser test checks all three and fails on the old code.
- Back at My Computer, all three show My Computer again.
- `grep -n "^let " windoes/fs-explorer.jsx` finds nothing.
- `tests/test-task-labels.js`, `tests/test-explorer-toolbar.js` and `tests/test-explorer-address-combo.js` pass.

Detail and evidence: `spec/quality/2026-12-6.md`, gap 35.
