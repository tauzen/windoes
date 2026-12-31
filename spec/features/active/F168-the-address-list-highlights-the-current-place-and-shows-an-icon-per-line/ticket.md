---
opened: 2026-12-31
---

# F168 · The address list highlights the current place and shows an icon per line

## Outcome

When the Address drop list opens in My Computer, Explorer or the Recycle Bin, the current place is highlighted and each line shows its small icon, as in Windows 98. Today the list opens with nothing highlighted and its lines are bare text, while the field above it shows the place's icon. Internet Explorer's list gets the page icon on each line too.

## Scope

- Start at the list in `windoes/shell/AddressBar.jsx`: each entry may carry an icon class, drawn before its text, and the list opens with the current entry highlighted.
- Explorer and the Recycle Bin (`windoes/my-computer-toolbar.jsx`) pass each entry the icon class they already compute for the field.
- Internet Explorer (`windoes/ie-window.jsx`) passes the page icon.
- The line layout goes in `windoes/styles/window.css`.

## Out of scope

- Which places the Explorer list holds (the desktop tree is a later ticket).
- IE's AutoComplete list.

## Acceptance

- At C:, opening the Address list shows the `C:` line with `aria-selected="true"` and the drive icon; each other line shows its own icon. `tests/test-explorer-address-combo.js` checks it and fails on the old code.
- In IE, each line of the Address list shows the page icon, and the current page's line is highlighted; `tests/test-ie-address-combo.js` checks it.
- Up, Down, Enter and Escape in the list work as before.
- A capture of the open Explorer list at 800x600 is in the job folder.

Detail and evidence: `spec/quality/2026-12-6.md`, gap 32.
