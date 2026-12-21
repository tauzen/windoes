---
opened: 2026-12-21
landed: 2026-12-21
---

# F093 · Arrange Icons on the desktop is a Windows 98 submenu

## Outcome

On the desktop's right-click menu, Arrange Icons cascades to by Name, by Type, by Size, by Date and Auto Arrange, as in Windows 98. Today it is a plain item that arranges at once. Each entry either arranges the icons or says honestly that it cannot.

## Scope

- Finding 24 in `spec/quality/2026-12-4.md`.
- by Name sorts the desktop icons by label; by Type sorts system icons first, then programs, as 98 does for desktop items. Both reuse the existing arrange action and keep positions in the store, so they survive a reload.
- Today `DESKTOP_ICONS_ARRANGE` clears saved positions, so icons fall back to the default order, which is already the by Type order. by Name can compute grid positions in `Desktop.jsx` and store them with the existing position action, as Line Up Icons does; no new reducer action is needed.
- by Size and by Date have no meaning for desktop shortcuts in Windoes; show them greyed, as 98 greys entries that do not apply.
- Auto Arrange is a greyed checkable item, unchecked.
- Use the existing cascading submenu (Desktop New already uses it) and the shared menu key handler.
- Start at the Arrange Icons item in `windoes/shell/DesktopContextMenu.jsx`.
- Stay inside `DesktopContextMenu.jsx`, `Desktop.jsx`, `tests/test-popup-menus.js` and `tests/test-desktop-arrange.js`. Do not edit the reducer, the Start menu files, `menus.css`, `PopupMenuItems.jsx`, `popup-menu.js` or `tests/test-start-menu.js`; another job owns them. If the submenu needs a check mark the popup renderer cannot draw, leave Auto Arrange plain and greyed and say so in the PR.

## Out of scope

- Arranging icons in Explorer folders.
- A working Auto Arrange.

## Acceptance

- Right-click the desktop, point at Arrange Icons: the submenu shows by Name, by Type, by Size, by Date, a separator and Auto Arrange, with by Size, by Date and Auto Arrange greyed.
- by Name and by Type each put the icons in their order, and the order survives a reload.
- `tests/test-desktop-arrange.js` and `tests/test-popup-menus.js` check this and fail on the old code.
- A 1x capture of the open submenu shows palette colours only.
