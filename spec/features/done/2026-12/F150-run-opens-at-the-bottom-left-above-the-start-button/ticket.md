---
opened: 2026-12-29
landed: 2026-12-31
---

# F150 · Run opens at the bottom left above the Start button

## Outcome

On the desktop layout, Start > Run opens in the bottom-left corner of the screen, just above the Start button, as in Windows 98. Today it opens in the middle of the screen like every other dialog. On the touch layout it stays centred.

## Scope

- Start at the dialog overlay rules in `windoes/styles/dialogs.css`: the Run dialog's box aligns to the bottom left above `--taskbar-height`; other dialogs stay centred.
- The touch layout in `windoes/styles/responsive.css` keeps Run centred.
- The check goes in `tests/test-dialog-fits-screen.js`.

## Out of scope

- Other dialogs' positions.
- Run's contents or keyboard behaviour.

## Acceptance

- At 800x600 the Run dialog's left edge is at the screen's left edge and its bottom edge touches the taskbar's top edge; a capture in the job folder shows it. The test fails on the old code.
- At 320x568 and 568x320 the Run dialog is centred and wholly on screen.
- At 800x600 the other dialogs (Shut Down, the message box) are still centred.

Detail and evidence: `spec/quality/2026-12-6.md`, gap 33.
