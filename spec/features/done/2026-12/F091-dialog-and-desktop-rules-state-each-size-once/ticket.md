---
opened: 2026-12-21
landed: 2026-12-21
---

# F091 · Dialog and desktop rules state each size once

## Outcome

Each shared size in the dialog and desktop styles has one home. Today every dialog overrides the base dialog width, the desktop padding restates the taskbar height plus 4 px in two places, and the 13 px line pitch is written twice. A later change to the taskbar height or the line pitch should edit one place. Nothing a user sees changes.

## Scope

- Finding 10 in `spec/quality/2026-12-4.md` lists each rule.
- Delete the base dialog widths that every dialog overrides, and the responsive taskbar height that restates `taskbar.css`.
- Set the desktop bottom padding once, from `--taskbar-height`.
- Add `--ui-line-height: 13px` next to `--ui-font` in `base.css` and read it in the desktop label and message box rules.
- Delete the unused `file-chooser-dialog` class.
- Start at `.dialog-box` in `windoes/styles/dialogs.css`.
- Stay inside `base.css`, `dialogs.css`, `desktop.css`, `responsive.css` and `FileChooserDialog.jsx`. Do not edit `window.css`, `windows-ie.css`, `taskbar.css`, `menus.css`, the shell menu files or any test; other jobs own them.

## Out of scope

- Other repeated values.
- Any change to a dialog's size or the desktop layout.

## Acceptance

- The message box, Run, Shut Down and the file chooser open at the same box as before at 800x600 and in the 600x800 touch layout; a probe saved in the job folder lists each box before and after.
- 1x captures of those dialogs and of the desktop are byte-identical before and after, or each difference is named with its cause.
- `grep -n "32px\|48px" windoes/styles/desktop.css windoes/styles/responsive.css` finds no desktop padding literal.
- `tests/test-message-box-text.js`, `tests/test-shutdown-dialog.js`, `tests/test-window-manager.js` and `tests/test-touch-layout-text.js` pass.
