# Outcome

One function, `placeSubmenu` in `windoes/shell/popup-menu.js`, keeps every cascading submenu on screen, for the Start menu and the right-click menus alike, and the Start menu's open submenus are one store list (`menus.openSubmenus`). A new Start submenu now edits one config entry. Start submenus still align their bottom with the opening item; 98 aligns the top, which is the next small fix. The owner merged PR #221 as `d7e13e9057f7a730e5bc29222de735befe07e864`.
