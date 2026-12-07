---
opened: 2026-12-06
landed: 2026-12-07
---

# F047 · Every menu renders items from data and closes the same way

## Outcome

The desktop, Explorer, taskbar and window-bar menus render their items from one item-list renderer, and the Start menu closes on the same outside press and app-iframe focus as every other menu. Today item markup is written three ways, and the Start menu uses its own click listener, so a click into an embedded app may leave it open (unverified). This finishes the shared menu work that landed earlier (F028).

## Scope

- One item-list renderer, used by the four pop-up menus.
- The Start menu closes through the shared pop-up behaviour's rules: capturing pointer press outside, and focus moving into an iframe.
- `nextRovingIndex` no longer imports Start menu data; `outside-click.js` goes if nothing else uses it.
- Evidence: `spec/quality/2026-12.md`, finding 3. Starting seam: `windoes/shell/WindowMenuBar.jsx`, which already renders from a list.

## Out of scope

- Start menu cascade timing and submenu layout.
- New menu items.

## Acceptance

- With the Start menu open, a click inside an embedded app's window closes it.
- `DesktopContextMenu.jsx` and `ExplorerContextMenu.jsx` contain no hand-written `context-menu-item` button.
- `windoes/shell/menu-keyboard.js` does not import `start-menu-config.js`.
- `tests/test-popup-menus.js`, `tests/test-start-menu.js` and `tests/test-window-menus.js` pass.

## Notes

Start after the Start menu icons (F040) and taskbar behaviour (F046) changes land; both edit the same menu files.
