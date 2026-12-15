---
opened: 2026-12-13
landed: 2026-12-15
---

# F070 · Text lines use the Windows 98 line pitch

## Outcome

Multi-line text sits at the same line spacing as in Windows 98. Message box lines are 13 px apart, desktop icon labels 13 px apart, and Notepad lines 15 px apart, as Fixedsys is. Today message box lines land 15 and 16 px apart in turn, labels 13 and 14 px apart, and Notepad lines 13 px apart, so two-line boxes and labels look loose and uneven. Evidence: `spec/quality/2026-12-3.md`, findings 9 and 17.

## Scope

- Message box text and desktop icon labels use a 13 px line height.
- The Notepad text area uses a 15 px line height.
- Starting seam: the `.dialog-text` rule in `windoes/styles/dialogs.css`.

## Out of scope

- Font sizes and fonts.
- Text in other windows and menus.

## Acceptance

- In a 1x capture of a two-line message box, the text rows start exactly 13 px apart.
- In a 1x capture of a two-line desktop label, the rows start exactly 13 px apart.
- In a 1x capture of three lines of Notepad text, the rows start exactly 15 px apart.
- A one-line message box keeps the same box height, or the change is named in the PR.
