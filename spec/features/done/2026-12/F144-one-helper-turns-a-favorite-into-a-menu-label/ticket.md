---
opened: 2026-12-28
landed: 2026-12-29
---

# F144 · One helper turns a favorite into a menu label

## Outcome

The Favorites menu, the Start menu Favorites list and the Links band turn a favorite's name into a menu label through one function, so an `&` in a name shows the same everywhere. No visible change today.

## Scope

- `windoes/favorites.js` exports one label function with its comment once.
- The three callers in `windoes/ie-window.jsx` and `windoes/shell/start-menu-config.js` use it.

## Out of scope

- The favorites list itself.

## Acceptance

- `grep -rn "replaceAll('&', '&&')" windoes` finds one line.
- `tests/test-start-menu.js`, `tests/test-ie-links-band.js` and `tests/test-ie-pages.js` pass.

Detail and evidence: `spec/quality/2026-12-6.md`, finding 9.
