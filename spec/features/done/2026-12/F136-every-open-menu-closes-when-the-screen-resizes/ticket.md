---
opened: 2026-12-28
landed: 2026-12-28
---

# F136 · Every open menu closes when the screen resizes

## Outcome

When the browser window or the phone screen changes size, every open menu closes, as in Windows 98. Today the desktop menu, the Start menu and IE's chevron menu stay where they were, partly or wholly off screen (December review, finding 2).

## Scope

- Start at `useMenuDismiss` in `windoes/shell/popup-menu.js`: it closes on a window `resize` too, and its header comment says so.
- Every pop-up menu, the Start menu and IE AutoComplete get the rule from it.

## Out of scope

- The Links band rule that closes the chevron menu when all links fit; it stays.

## Acceptance

- In `tests/test-popup-menus.js`, the desktop menu and the Start menu are open, the viewport changes size, and both are closed; the check fails on the old code.
- After that, a new right-click on the desktop opens the menu.

Detail and evidence: `spec/quality/2026-12-6.md`.
