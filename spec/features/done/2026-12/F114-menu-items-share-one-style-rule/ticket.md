---
opened: 2026-12-26
landed: 2026-12-26
---

# F114 · Menu items share one style rule

## Outcome

Start menu items, submenu items and context menu items share one style rule and one highlight rule, so a later change to how menu items look edits one place. Users see no change. Today `.menu-item`, `.submenu-item` and `.context-menu-item` each repeat the same seven declarations and the same highlight pair. Finding 7 in `spec/quality/2026-12-5.md`.

## Scope

- One grouped rule for the shared declarations and one for the highlight; each class keeps only its own size and padding.
- The `:focus-visible` selectors that add nothing to `:focus` go.
- Start at `.menu-item` in `windoes/styles/menus.css`.
- Stay inside `menus.css`.

## Out of scope

- Window menu bar items and toolbar buttons.
- Menu colours under the colour schemes (gap 32).

## Acceptance

- `git grep -c "text-align: left" windoes/styles/menus.css` gives 1.
- 1x captures at 800x600 of the Start menu with a submenu open, the desktop context menu and an Explorer item context menu are byte-identical before and after.
- `tests/test-start-menu.js`, `tests/test-popup-menus.js` and `tests/test-window-manager.js` pass.
