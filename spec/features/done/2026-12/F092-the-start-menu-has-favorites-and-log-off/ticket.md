---
opened: 2026-12-21
landed: 2026-12-21
---

# F092 · The Start menu has Favorites and Log Off

## Outcome

The Start menu gains the last two Windows 98 SE root entries, as the owner decided on 2026-12-19. Favorites sits between Programs and Documents and cascades to the Internet Explorer favorites; choosing one opens it in Internet Explorer. Log Off sits above Shut Down, asks the 98 question, and on Yes returns to the boot screen as a fresh session. The Start menu then has every 98 SE root entry.

## Scope

- One favorites list that Internet Explorer's Favorites button and menu and the Start menu both read; move it out of `windoes/ie-window.jsx`. The Internet Explorer Favorites button keeps its current behaviour.
- Favorites submenu: one row per favorite with a 16 px page icon; the label is the site name.
- Log Off: label `Log Off User...` style as 98 shows it, adapted to Windoes (no real user name; pick a fitting label and state it in the PR). It opens a small 98 confirm dialog through the shared `Dialog` component, with Yes and No. Yes restarts through the boot screen, as Restart does; No closes the dialog.
- New 32 px pixel art in our own style for the Favorites and Log Off root icons in `windoes/icon-src/`.
- Start at `ROOT_ITEMS` in `windoes/shell/start-menu-config.js`; a new submenu is one config entry.
- Stay inside the Start menu files in `windoes/shell/`, `menus.css`, `ie-window.jsx`, a new favorites module, a new Log Off dialog component and its mount in `shell-app.jsx`, the reducer's `dialogs` slice and its unit test, the new icon sources and outputs, `tests/test-start-menu.js`, `tests/test-access-keys.js` and `tests/test-icons.js`. Do not edit `DesktopContextMenu.jsx`, `Desktop.jsx`, `tests/test-popup-menus.js` or `tests/test-desktop-arrange.js`; another job owns them. `tests/test-window-manager.js` must pass unchanged.

## Out of scope

- Adding, editing or organising favorites.
- A real user account or logon screen.

## Acceptance

- At 800x600 the Start menu shows Windoes Update, Programs, Favorites, Documents, Settings, Find, Help, Run..., Log Off..., Shut Down..., and still sits on the taskbar.
- Start > Favorites > a favorite opens it in Internet Explorer.
- Log Off > No closes the dialog and leaves every window as it was; Log Off > Yes shows the boot screen and then a fresh desktop.
- A 1x capture shows both new icons and the Log Off dialog in palette and art colours only.
- `tests/test-start-menu.js` checks the order, a favorite and both Log Off answers, and fails on the old code.
- The icon build check passes.
