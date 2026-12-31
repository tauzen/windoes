---
opened: 2026-12-31
landed: 2026-12-31
---

# F162 · The push button lives in the controls sheet

## Outcome

The shell's Windows 98 push button, used by every dialog and message box, is defined in the controls stylesheet with the other shared controls, and the Start button and task buttons share their common look from one rule. No visible change.

## Scope

- Start at the `.dialog-btn` block in `windoes/styles/dialogs.css`: it moves unchanged into `windoes/styles/controls.css`, and the controls sheet header names it.
- `.start-btn` and `.task-button` in `windoes/styles/taskbar.css` share their common declarations through one grouped rule.

## Out of scope

- The look of any button.
- Dialog layout rules that stay in `dialogs.css`.

## Acceptance

- `grep -n "^\.dialog-btn" windoes/styles/dialogs.css` finds only dialog-specific selectors.
- At 800x600, captures of a message box, the Start button and a task button before and after match (job folder).
- `tests/test-colour-schemes.js`, `tests/test-taskbar-menu.js` and `tests/test-dialog-focus.js` pass.

Detail and evidence: `spec/quality/2026-12-6.md`, finding 12.
