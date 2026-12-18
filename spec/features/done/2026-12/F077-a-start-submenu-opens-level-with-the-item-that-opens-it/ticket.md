---
opened: 2026-12-15
landed: 2026-12-18
---

# F077 · A Start submenu opens level with the item that opens it

## Outcome

When Programs or Games opens, the submenu's first item sits level with the item that opened it, as in Windows 98. Today the submenu's bottom lines up with that item, so a long submenu rises above it and the first entry is far from the pointer. The rule that keeps a submenu above the taskbar still moves it up when it would not fit.

## Scope

- Change the default top a Start submenu asks for: the opening item's top, less the panel's own top edge and padding, so the first item's row is level with the opening item.
- The shared placement rule (`placeSubmenu` in `windoes/shell/popup-menu.js`) still clamps it above the taskbar; do not change that rule or the right-click submenus.
- Start at `placeStartSubmenu` in `windoes/shell/StartMenu.jsx`.
- Stay inside `StartMenu.jsx`, `popup-menu.js`, the Start menu CSS in `menus.css` if needed, and `tests/test-start-menu.js`. Do not edit `window.css`, `windoes/window-manager/` or `tests/test-window-manager.js`; another job owns those.

## Out of scope

- Start menu content and icons.
- Right-click and Explorer submenus.

## Acceptance

- At 800x600, Games opened from Programs has its first item's top within 1 px of the Games item's top; a check in `tests/test-start-menu.js` fails on the old code.
- Programs, which is taller than the space above its item, still ends above the taskbar.
- The right-edge check in `tests/test-start-menu.js` still passes.
- A 1x capture of the Start menu with Programs and Games open shows Games level with its item.
