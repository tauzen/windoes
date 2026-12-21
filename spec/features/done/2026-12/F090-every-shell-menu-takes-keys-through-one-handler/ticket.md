---
opened: 2026-12-21
landed: 2026-12-21
---

# F090 · Every shell menu takes keys through one handler

## Outcome

The Start menu and the right-click menus move focus, open and close submenus, and take access letters through one key handler. Today Escape, arrow roving and access letters are written twice, and the two copies disagree: Down stops on the Start menu's greyed (Empty) row but skips the greyed Folder row in the desktop New submenu. After this change both menus behave the same way, as Windows 98 menus do.

## Scope

- Finding 5 in `spec/quality/2026-12-4.md` names both copies and the disagreement.
- One `menuKeyDown` in `windoes/shell/popup-menu.js`, called by `usePopupMenu`, `MenuBranch` and the Start menu panels and button; one item collector.
- One decision on greyed rows, the same in every menu: in Windows 98, Up and Down stop on a greyed item. Check this before you choose, and state the source in the PR.
- Start at `onMenuKeyDown` in `windoes/shell/StartMenu.jsx`.
- Stay inside `popup-menu.js`, `StartMenu.jsx`, `PopupMenuItems.jsx`, `tests/test-popup-menus.js` and `tests/test-start-menu.js`. Do not edit `ie-window.jsx`, `my-computer-toolbar.jsx`, the stylesheets, `FileChooserDialog.jsx` or `app-state-reducer.mjs`; other jobs own them.

## Out of scope

- Merging the two item renderers (`MenuItems.jsx` and `PopupMenuItems.jsx`).
- Window menu bar keys.

## Acceptance

- `grep -n "nextRovingIndex\|accessKeyTarget\|key === 'Escape'" windoes/shell/*.jsx` finds nothing outside `popup-menu.js`.
- Down treats greyed rows the same way in the Start Documents submenu and in the desktop New submenu; a check in `tests/test-popup-menus.js` or `tests/test-start-menu.js` shows this and fails on the old code.
- `tests/test-start-menu.js`, `tests/test-popup-menus.js`, `tests/test-access-keys.js`, `tests/test-taskbar-menu.js` and `tests/test-window-menus.js` pass.
