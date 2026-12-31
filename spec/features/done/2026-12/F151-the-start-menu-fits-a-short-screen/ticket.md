---
opened: 2026-12-31
landed: 2026-12-31
---

# F151 · The Start menu fits a short screen

## Outcome

On a short screen the whole Start menu is on screen above the taskbar, and its list scrolls when it is taller than the screen. Today at 568x320 its top is 148 px above the screen, so Windoes Update, Programs and Favorites cannot be reached by touch; at 844x390 its top is 22 px above.

## Scope

- Start at `.start-menu` and `.menu-list` in `windoes/styles/menus.css`: the menu is no taller than the screen less `--taskbar-height`, and its list scrolls.
- The side band (the rail) keeps the menu's full height.
- The check goes in `tests/test-start-menu.js`.

## Out of scope

- Start submenus, which already open inside the screen.
- The Start menu's items or icons.

## Acceptance

- At 568x320 and 844x390 the Start menu's top edge is at 0 or below and its bottom edge on the taskbar; `tests/test-start-menu.js` checks both and fails on the old code.
- At 568x320, Programs opens on a click after its list is scrolled to it.
- At 800x600 the Start menu has no scroll bar and draws as before (capture in the job folder).

Detail and evidence: `spec/quality/2026-12-6.md`, gap 30.
