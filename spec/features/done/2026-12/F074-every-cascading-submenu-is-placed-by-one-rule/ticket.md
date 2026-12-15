---
opened: 2026-12-15
landed: 2026-12-15
---

# F074 · Every cascading submenu is placed by one rule

## Outcome

Start menu submenus and context-menu submenus are kept on screen by one placement rule, and the Start menu's open submenus are one list in the store. Today two functions keep a submenu on screen and agree only because they were written twice, and the Start menu names its two submenus in five places outside its config. Adding the Windows 98 Start items (Documents, Settings, Find) later must edit one config entry, not every one of those places.

## Scope

- One placement function in `windoes/shell/popup-menu.js`, used by the Start menu (`calcSubmenuStyle` in `StartMenu.jsx`) and by `MenuBranch` in `PopupMenuItems.jsx`: open to the right; flip left when there is no room; move up to stay above the taskbar.
- `menus.openSubmenus: string[]` in the reducer replaces `programsOpen` and `gamesOpen`.
- Refs, default styles and the inside-check list in `StartMenu.jsx` are keyed from the submenu config, not written per submenu.
- Stay inside the Start menu, popup menu and menu helper files in `windoes/shell/`, `app-state-reducer.mjs` and their tests. Do not edit `window.css`, `window-manager/`, `ie-window.jsx` or `windows-ie.css`; other jobs own those files.
- Start at `calcSubmenuStyle` in `windoes/shell/StartMenu.jsx`.

## Out of scope

- Merging `MenuItem` with `PopupMenuItems`, and the duplicate keyboard roving.
- Start menu content (new items or icons).
- The message box, desktop, taskbar and window code.

## Acceptance

- A grep for `programsOpen|gamesOpen|calcSubmenuStyle` in `windoes/` and `tests/` finds nothing.
- With the Start menu opened near the right edge in a narrow viewport, Programs and Games open to the left and stay above the taskbar; a browser test checks this and fails on the old code.
- The near-corner check for the desktop New submenu in `tests/test-popup-menus.js` still passes.
- `tests/test-start-menu.js`, `tests/test-popup-menus.js` and the reducer unit tests pass.
- 1x captures of the Start menu with Programs and Games open are unchanged at 800x600.
