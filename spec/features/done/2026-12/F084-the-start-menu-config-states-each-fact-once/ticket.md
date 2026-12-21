---
opened: 2026-12-19
landed: 2026-12-21
---

# F084 · The Start menu config states each fact once

## Outcome

A Start submenu is declared once, as its items under the item that opens it, and the menu code derives everything else. Today each submenu restates its id, label, chain and parent by hand, every submenu carries the old `programs-submenu` class, and two action kinds both show a message box. Adding a Start item should edit one place. Nothing a user sees changes.

## Scope

- Finding 1 in `spec/quality/2026-12-4.md` lists each repeated fact and the change.
- Derive `id`, `parentKey`, `chain` and `ariaLabel` from the tree; one `start-submenu` class; one `kind: 'message'`; an unknown kind throws.
- Delete the dead `left: 222px` rule, the duplicate responsive block and the unused `accessLabelText` export, or give it its caller.
- Start at `SUBMENUS` in `windoes/shell/start-menu-config.js`.
- Edit only the Touches list of finding 1. Other jobs own the window templates, `fs-explorer.jsx`, `Taskbar.jsx`, the docs and the other test files.

## Out of scope

- New Start menu entries (Favorites, Log Off).
- Merging `MenuItem` with `PopupMenuItems`.

## Acceptance

- `grep -rnE "programs-submenu|games-submenu|chain:|parentKey:|kind: '(error|help)'" windoes/shell windoes/styles` finds nothing.
- `tests/test-start-menu.js`, `tests/test-access-keys.js` and the config unit test pass.
- 1x captures of the Start menu with each submenu open are unchanged.
- The survey capture script runs to the end.
