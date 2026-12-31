---
opened: 2026-12-31
landed: 2026-12-31
---

# F164 · The Recycle Bin is an Explorer window with toolbar and address bands

## Outcome

The Recycle Bin opens as a Windows 98 folder window, with the Standard Buttons band and the Address band under its menu bar, like My Computer. Today it has only a menu bar.

## Scope

- Start at the Recycle Bin registration in `windoes/utility-windows.jsx`: it gets the same bands as My Computer, reusing the toolbar in `windoes/my-computer-toolbar.jsx`.
- The Address field shows the Recycle Bin; buttons that do nothing in the bin are greyed.

## Out of scope

- Restoring or emptying the bin from the toolbar, if the bin has no such action today.
- Changing My Computer's toolbar.

## Acceptance

- At 800x600 the Recycle Bin window shows the Standard Buttons and Address bands; a capture in the job folder shows it.
- Its Address field reads "Recycle Bin".
- A browser test checks both bands and fails on the old code.
- `tests/test-recycle-bin.js`, `tests/test-explorer-recycle.js` and `tests/test-explorer-toolbar.js` pass.

Detail and evidence: `spec/quality/2026-12-6.md`, gap 36.
