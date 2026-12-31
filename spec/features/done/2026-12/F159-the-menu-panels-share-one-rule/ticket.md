---
opened: 2026-12-31
landed: 2026-12-31
---

# F159 · The menu panels share one rule

## Outcome

The Start menu, Start submenus and pop-up menus get their panel look (position, menu colours, window edge, hidden until open) from one rule, so a later fix to a menu panel edits one place. No visible change.

## Scope

- Start at `.start-menu`, `.start-submenu` and `.context-menu` in `windoes/styles/menus.css`: one grouped rule; each panel keeps its width, z-index and padding where it differs.

## Out of scope

- Menu rows, icons or timing.
- The Start menu height rule that keeps it on a short screen.

## Acceptance

- `grep -c "background: var(--menu)" windoes/styles/menus.css` gives 1.
- At 800x600, captures of the Start menu, a Start submenu and the desktop menu before and after match (job folder).
- `tests/test-start-menu.js`, `tests/test-popup-menus.js` and `tests/test-colour-schemes.js` pass.

Detail and evidence: `spec/quality/2026-12-6.md`, finding 14.
