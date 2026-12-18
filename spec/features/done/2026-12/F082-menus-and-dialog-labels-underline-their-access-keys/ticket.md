---
opened: 2026-12-18
landed: 2026-12-18
---

# F082 · Menus and dialog labels underline their access keys

## Outcome

Every menu bar title, menu item and dialog label in the shell underlines one access letter, as Windows 98 SE always does (`F̲ile`, `O̲pen:`, `S̲hut Down...`). While a menu is open, pressing an item's letter chooses it, as in 98. Today no letter is underlined and letters do nothing.

## Scope

- One way to mark the letter in menu data (for example `&File` in the label, or an `accessKey` field), read by the three menu renderers: the window menu bar (`WindowMenuBar.jsx`), the Start menu (`MenuItems.jsx`) and the popup menus (`PopupMenuItems.jsx`).
- Mark the 98 letters in all shell menus: window menu bars, the Start menu config, and the desktop, Explorer and taskbar context menus.
- In an open menu, a letter key chooses the item with that letter (opens its submenu, or runs it); with two items on one letter, the first gets focus, as in 98.
- Dialog labels: Run's `Open:`, the file chooser's `File name:` and `Files of type:`, and the Shut Down choices; the letter moves focus to the field or choice.
- Start at the label render in `windoes/shell/WindowMenuBar.jsx`.
- The underline is drawn by CSS on a wrapper element, so the item's text content stays the same and existing tests that find items by name keep working.

## Out of scope

- Alt+letter opening a menu bar menu from the window, and F10.
- Menus inside embedded apps (`windoes/public/applications/`).
- Hiding underlines until Alt is pressed (Windows Me behaviour).

## Acceptance

- A 1x capture of the Notepad File menu, the Start menu and the Run dialog shows one underlined letter per item and label, matching 98.
- With the Notepad File menu open, pressing `x` closes Notepad; with the Start menu open, `p` opens Programs and `r` opens Run.
- In the Run dialog, Alt+O focuses the Open field.
- A new browser test checks the underlines and the letter keys, and fails on the old code.
- The existing menu tests pass unchanged.
